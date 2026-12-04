'use strict';

const net = require('net');
const { EventEmitter } = require('events');

const HEADER_BYTES = 32;
const CHANNEL_LEVEL_BYTES = 16; // 4 x float32: maxPeak, peak, rms, maxRms
const MAX_SPEC_BUCKETS = 1025;  // Preserve full native 1025-bin FFT resolution
// Dynamic range tuned to match official HQPlayer Client's lush blue->cyan->green->yellow palette
const SPEC_MIN_DB = -132;
const SPEC_MAX_DB = -12;

function clampDb(v) {
  return Number.isFinite(v) ? Math.max(-120, Math.min(6, v)) : -120;
}

/**
 * Parse binary meter + split-complex FFT spectrum packets from HQPlayer TCP port 4322.
 * Verified exact packet layout on HQPlayer Embedded 6.0.0:
 *   Header (32 bytes): <IIIIffff
 *     [0] version (uint32 = 1)
 *     [1] channels (uint32, e.g. 2)
 *     [2] bins (uint32, e.g. 1025 -> 0..nyquistHz)
 *     [3] flags/bits (uint32, e.g. 16)
 *     [4] nyquistHz (float32, e.g. 22050.0)
 *     [5] frameDurationSec (float32)
 *     [6..7] scale, reserved (float32)
 *   Per channel block (channels x (16 + bins * 8) bytes):
 *     +0  maxPeak (float32, dBFS)
 *     +4  peak    (float32, dBFS)
 *     +8  rms     (float32, dBFS)
 *     +12 maxRms  (float32, dBFS)
 *     +16 split-complex FFT: re[0..bins-1] (bins x float32) followed by im[0..bins-1] (bins x float32)
 */
function parseMeterFrame(buf) {
  if (buf.length < HEADER_BYTES + CHANNEL_LEVEL_BYTES) return null;
  const version = buf.readUInt32LE(0);
  const channels = buf.readUInt32LE(4);
  const bins = buf.readUInt32LE(8);
  const flags = buf.readUInt32LE(12);

  if (version !== 1 || channels < 1 || channels > 16 || bins < 16 || bins > 65536) {
    return { invalid: true };
  }

  const chStride = CHANNEL_LEVEL_BYTES + bins * 8;
  const frameSize = HEADER_BYTES + channels * chStride;

  if (buf.length < frameSize) {
    return { incomplete: true, frameSize };
  }

  const nyquist = buf.readFloatLE(16);
  const frameSec = buf.readFloatLE(20);
  const outChannels = [];

  const maxCh = Math.min(channels, 2);
  const outBins = Math.min(bins, MAX_SPEC_BUCKETS);
  const invSpan = 255 / (SPEC_MAX_DB - SPEC_MIN_DB);

  for (let ch = 0; ch < maxCh; ch++) {
    const base = HEADER_BYTES + ch * chStride;
    const maxPeak = clampDb(buf.readFloatLE(base + 0));
    const peak = clampDb(buf.readFloatLE(base + 4));
    const rms = clampDb(buf.readFloatLE(base + 8));
    const maxRms = clampDb(buf.readFloatLE(base + 12));

    const reOffset = base + CHANNEL_LEVEL_BYTES;
    const imOffset = reOffset + bins * 4;
    const specBytes = Buffer.allocUnsafe(outBins);

    if (outBins === bins) {
      // Fast 1:1 full-resolution native FFT path (zero downsampling!)
      for (let b = 0; b < bins; b++) {
        const re = buf.readFloatLE(reOffset + b * 4);
        const im = buf.readFloatLE(imOffset + b * 4);
        const magSq = re * re + im * im;
        const db = magSq > 1e-26 ? 10 * Math.log10(magSq) : SPEC_MIN_DB;
        const v = (db - SPEC_MIN_DB) * invSpan;
        specBytes[b] = v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
      }
    } else {
      for (let row = 0; row < outBins; row++) {
        const bStart = Math.floor((row * bins) / outBins);
        const bEnd = Math.max(bStart + 1, Math.floor(((row + 1) * bins) / outBins));
        let maxMagSq = 0;
        for (let b = bStart; b < bEnd && b < bins; b++) {
          const re = buf.readFloatLE(reOffset + b * 4);
          const im = buf.readFloatLE(imOffset + b * 4);
          const magSq = re * re + im * im;
          if (magSq > maxMagSq) maxMagSq = magSq;
        }
        const db = maxMagSq > 1e-26 ? 10 * Math.log10(maxMagSq) : SPEC_MIN_DB;
        const v = (db - SPEC_MIN_DB) * invSpan;
        specBytes[row] = v <= 0 ? 0 : v >= 255 ? 255 : Math.round(v);
      }
    }

    outChannels.push({
      maxPeak: Math.round(maxPeak * 100) / 100,
      peak: Math.round(peak * 100) / 100,
      rms: Math.round(rms * 100) / 100,
      maxRms: Math.round(maxRms * 100) / 100,
      spec: specBytes.toString('base64'),
    });
  }

  return {
    frameSize,
    version,
    channels,
    bins: outBins,
    flags,
    nyquist: Number.isFinite(nyquist) && nyquist > 0 ? Math.round(nyquist) : 22050,
    frameSec,
    data: outChannels,
  };
}

/**
 * On-demand full-rate binary meter + spectrogram client for HQPlayer TCP port 4322.
 */
class HQPlayerMeter extends EventEmitter {
  constructor(options = {}) {
    super();
    this.host = options.host || '127.0.0.1';
    this.port = options.port || 4322;

    this.socket = null;
    this.active = false;
    this.reconnectTimer = null;
    this.buffer = Buffer.alloc(0);
  }

  updateTarget({ host, port }) {
    const changed = (host && host !== this.host) || (port && port !== this.port);
    if (host) this.host = host;
    if (port) this.port = port;
    if (changed && this.active) {
      this._disconnect();
      this._connect();
    }
  }

  start() {
    if (this.active) return;
    this.active = true;
    this._connect();
  }

  stop() {
    this.active = false;
    this._disconnect();
  }

  _connect() {
    if (!this.active || this.socket) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    this.buffer = Buffer.alloc(0);

    const sock = net.createConnection({ host: this.host, port: this.port });
    sock.setNoDelay(true);
    this.socket = sock;

    sock.on('data', (chunk) => {
      if (this.socket !== sock) return;
      this.buffer = this.buffer.length === 0 ? chunk : Buffer.concat([this.buffer, chunk]);
      this._drainBuffer();
    });

    sock.on('error', () => {
      // Handled by close + backoff reconnect
    });

    sock.on('close', () => {
      if (this.socket !== sock) return;
      this.socket = null;
      this.buffer = Buffer.alloc(0);
      if (this.active) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = setTimeout(() => this._connect(), 2500);
      }
    });
  }

  _disconnect() {
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    const oldSock = this.socket;
    this.socket = null;
    if (oldSock) {
      oldSock.removeAllListeners();
      oldSock.on('error', () => {});
      oldSock.destroy();
    }
    this.buffer = Buffer.alloc(0);
  }

  _drainBuffer() {
    let emitted = 0;
    while (this.buffer.length >= HEADER_BYTES + CHANNEL_LEVEL_BYTES) {
      const parsed = parseMeterFrame(this.buffer);
      if (!parsed || parsed.incomplete) break;
      if (parsed.invalid) {
        const resyncIdx = this.buffer.indexOf(Buffer.from([1, 0, 0, 0, 2, 0, 0, 0]), 1);
        if (resyncIdx === -1) {
          this.buffer = this.buffer.subarray(Math.max(0, this.buffer.length - 8));
          break;
        }
        this.buffer = this.buffer.subarray(resyncIdx);
        continue;
      }
      this.buffer = this.buffer.subarray(parsed.frameSize);

      // Emit every native frame (~43 FPS) without dropping time slices (cap burst to 4 per chunk)
      if (emitted < 4) {
        emitted++;
        this.emit('meter', {
          nyquist: parsed.nyquist,
          channels: parsed.data,
          ts: Date.now(),
        });
      }
    }

    if (this.buffer.length > 256 * 1024) {
      this.buffer = Buffer.alloc(0);
    }
  }
}

module.exports = {
  HQPlayerMeter,
  parseMeterFrame,
  MAX_SPEC_BUCKETS,
};

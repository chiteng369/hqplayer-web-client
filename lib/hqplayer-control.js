'use strict';

const net = require('net');
const http = require('http');
const { EventEmitter } = require('events');
const { XmlStreamFramer, parseWebDspOptions } = require('./xml-parser');

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>';

function toNum(v, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function normalizeStatus(doc) {
  const a = doc.attrs || {};
  const metaNode = (doc.children || []).find((c) => c.tag === 'metadata');
  const m = metaNode ? metaNode.attrs : {};

  const stateNum = toNum(a.state, 0);
  const stateLabel = stateNum === 2 ? 'Playing' : stateNum === 1 ? 'Paused' : 'Stopped';

  const activeRate = toNum(a.active_rate, 0);
  const activeBits = toNum(a.active_bits, 0);
  const activeChannels = toNum(a.active_channels, 0);
  const outBitrate = activeRate * activeBits * activeChannels;

  return {
    state: stateNum,
    stateLabel,
    track: toNum(a.track, 0),
    tracksTotal: toNum(a.tracks_total, 0),
    trackSerial: toNum(a.track_serial, 0),
    transportSerial: toNum(a.transport_serial, 0),
    position: toNum(a.display_position ?? a.position, 0),
    length: toNum(a.length, 0),
    min: toNum(a.min, 0),
    sec: toNum(a.sec, 0),
    totalMin: toNum(a.total_min, 0),
    totalSec: toNum(a.total_sec, 0),
    remainMin: toNum(a.remain_min, 0),
    remainSec: toNum(a.remain_sec, 0),
    processSpeed: toNum(a.process_speed, 0),
    clips: toNum(a.clips, 0),
    apod: toNum(a.apod, 0),
    correction: a.correction === '1' ? 'enabled' : a.correction && a.correction !== '0' ? a.correction : 'disabled',
    inputFill: toNum(a.input_fill, 0),
    outputFill: toNum(a.output_fill, 0),
    volume: toNum(a.volume, -30),
    activeMode: a.active_mode || '',
    activeFilter: a.active_filter || '',
    activeShaper: a.active_shaper || '',
    activeRate,
    activeBits,
    activeChannels,
    outBitrate,
    metadata: {
      artist: m.artist || '',
      album: m.album || '',
      song: m.song || '',
      composer: m.composer || '',
      performer: m.performer || '',
      samplerate: toNum(m.samplerate, 0),
      bits: toNum(m.bits, 0),
      channels: toNum(m.channels, 0),
      bitrate: toNum(m.bitrate, 0),
      mime: m.mime || '',
      sdm: toNum(m.sdm, 0),
      uri: m.uri || '',
    },
    timestamp: Date.now(),
  };
}

function normalizePlaylist(doc) {
  return (doc.children || [])
    .filter((c) => c.tag === 'PlaylistItem')
    .map((c) => ({
      index: toNum(c.attrs.index, 0),
      song: c.attrs.song || '',
      artist: c.attrs.artist || '',
      album: c.attrs.album || '',
      length: toNum(c.attrs.length, 0),
      cover: c.attrs.cover || '',
      mime: c.attrs.mime || '',
      uri: c.attrs.uri || '',
    }));
}

/**
 * Persistent TCP 4321 XML Control Client for HQPlayer Embedded / Desktop.
 */
class HQPlayerControl extends EventEmitter {
  constructor(options = {}) {
    super();
    this.host = options.host || '127.0.0.1';
    this.controlPort = options.controlPort || 4321;
    this.webPort = options.webPort || 8088;

    this.socket = null;
    this.connected = false;
    this.connecting = false;
    this.shouldMaintain = false;
    this.reconnectTimer = null;
    this.framer = new XmlStreamFramer();
    this.pending = []; // [{ tag, resolve, reject, timer }]

    this.cachedInfo = null;
    this.cachedStatus = null;
    this.cachedVolumeRange = { enabled: true, min: -60, max: -6, adaptive: false };
    this.cachedPlaylist = [];
  }

  updateTarget({ host, controlPort, webPort }) {
    const changed =
      (host && host !== this.host) ||
      (controlPort && controlPort !== this.controlPort) ||
      (webPort && webPort !== this.webPort);

    if (host) this.host = host;
    if (controlPort) this.controlPort = controlPort;
    if (webPort) this.webPort = webPort;

    if (changed) {
      this.cachedInfo = null;
      this.cachedStatus = null;
      this.cachedPlaylist = [];
      this.disconnect();
      if (this.shouldMaintain) {
        this.connect();
      }
    }
  }

  start() {
    this.shouldMaintain = true;
    this.connect();
  }

  stop() {
    this.shouldMaintain = false;
    this.disconnect();
  }

  connect() {
    if (this.connected || this.connecting) return;
    clearTimeout(this.reconnectTimer);
    this.connecting = true;
    this.framer.reset();

    const sock = net.createConnection({ host: this.host, port: this.controlPort });
    sock.setNoDelay(true);
    sock.setKeepAlive(true, 10000);
    this.socket = sock;

    const connectTimeout = setTimeout(() => {
      if (this.connecting && this.socket === sock) {
        sock.destroy(new Error('Connection timeout'));
      }
    }, 4000);

    sock.on('connect', () => {
      clearTimeout(connectTimeout);
      this.connecting = false;
      this.connected = true;
      this.emit('connection', { connected: true, host: this.host, port: this.controlPort });
    });

    sock.on('data', (chunk) => {
      const docs = this.framer.push(chunk);
      for (const doc of docs) {
        this._handleDocument(doc);
      }
    });

    sock.on('error', (err) => {
      clearTimeout(connectTimeout);
      this.emit('error_log', err.message);
    });

    sock.on('close', () => {
      clearTimeout(connectTimeout);
      const wasConnected = this.connected;
      this.connecting = false;
      this.connected = false;
      if (this.socket === sock) this.socket = null;
      this._rejectAllPending(new Error('HQPlayer control socket closed'));
      if (wasConnected) {
        this.emit('connection', { connected: false, host: this.host, port: this.controlPort });
      }
      if (this.shouldMaintain) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = setTimeout(() => this.connect(), 2000);
      }
    });
  }

  disconnect() {
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
    if (this.socket) {
      this.socket.destroy();
      this.socket = null;
    }
    this.connected = false;
    this.connecting = false;
    this._rejectAllPending(new Error('Disconnected'));
  }

  _handleDocument(doc) {
    // Always broadcast Status updates (whether solicited or unsolicited push)
    if (doc.tag === 'Status') {
      const normalized = normalizeStatus(doc);
      this.cachedStatus = normalized;
      this.emit('status', normalized);
    }

    // Resolve first pending command waiting for this tag
    const idx = this.pending.findIndex((p) => p.tag === doc.tag);
    if (idx !== -1) {
      const req = this.pending.splice(idx, 1)[0];
      clearTimeout(req.timer);
      req.resolve(doc);
    }
  }

  _rejectAllPending(err) {
    while (this.pending.length > 0) {
      const req = this.pending.shift();
      clearTimeout(req.timer);
      req.reject(err);
    }
  }

  async ensureConnected() {
    if (this.connected && this.socket) return;
    this.connect();
    await new Promise((resolve, reject) => {
      const onConn = (info) => {
        if (info.connected) {
          cleanup();
          resolve();
        }
      };
      const timer = setTimeout(() => {
        cleanup();
        reject(new Error(`Unable to connect to HQPlayer at ${this.host}:${this.controlPort}`));
      }, 4500);
      const cleanup = () => {
        clearTimeout(timer);
        this.off('connection', onConn);
      };
      this.on('connection', onConn);
    });
  }

  async sendCommand(tagName, attrsObj = null, timeoutMs = 3000) {
    await this.ensureConnected();

    let attrStr = '';
    if (attrsObj) {
      for (const [k, v] of Object.entries(attrsObj)) {
        const escaped = String(v).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
        attrStr += ` ${k}="${escaped}"`;
      }
    }
    const payload = `${XML_HEADER}<${tagName}${attrStr}/>`;

    return new Promise((resolve, reject) => {
      if (!this.socket || !this.connected) {
        reject(new Error('Not connected to HQPlayer'));
        return;
      }
      const timer = setTimeout(() => {
        const i = this.pending.findIndex((p) => p.timer === timer);
        if (i !== -1) this.pending.splice(i, 1);
        reject(new Error(`HQPlayer command <${tagName}/> timed out`));
      }, timeoutMs);

      this.pending.push({ tag: tagName, resolve, reject, timer });
      this.socket.write(payload, 'utf8');
    });
  }

  async getInfo() {
    const doc = await this.sendCommand('GetInfo');
    const info = {
      name: doc.attrs.name || 'HQPlayer',
      product: doc.attrs.product || 'Signalyst HQPlayer Embedded',
      platform: doc.attrs.platform || 'Linux',
      engine: doc.attrs.engine || '',
      version: doc.attrs.version || '',
      host: this.host,
    };
    this.cachedInfo = info;
    return info;
  }

  async getStatus() {
    const doc = await this.sendCommand('Status');
    return normalizeStatus(doc);
  }

  async getVolumeRange() {
    const doc = await this.sendCommand('VolumeRange');
    const range = {
      enabled: doc.attrs.enabled !== '0',
      min: toNum(doc.attrs.min, -60),
      max: toNum(doc.attrs.max, -6),
      adaptive: doc.attrs.adaptive === '1',
    };
    this.cachedVolumeRange = range;
    return range;
  }

  async getPlaylist() {
    const doc = await this.sendCommand('PlaylistGet');
    const items = normalizePlaylist(doc);
    this.cachedPlaylist = items;
    return items;
  }

  clampVolume(requestedDb) {
    const num = Number(requestedDb);
    if (!Number.isFinite(num)) {
      throw new Error('Invalid volume value');
    }
    const { min, max } = this.cachedVolumeRange;
    const clamped = Math.min(max, Math.max(min, num));
    // Round to 0.5 dB precision
    return Math.round(clamped * 2) / 2;
  }

  async setVolume(requestedDb) {
    // Refresh volume range if unknown
    const safeDb = this.clampVolume(requestedDb);
    const doc = await this.sendCommand('Volume', { value: safeDb.toFixed(1) });
    return {
      ok: doc.attrs.result === 'OK' || !doc.attrs.result,
      volume: safeDb,
      result: doc.attrs.result || 'OK',
    };
  }

  async transport(action) {
    const map = {
      play: 'Play',
      pause: 'Pause',
      stop: 'Stop',
      previous: 'Previous',
      next: 'Next',
    };
    const tag = map[String(action).toLowerCase()];
    if (!tag) {
      throw new Error(`Unsupported transport action: ${action}`);
    }
    const doc = await this.sendCommand(tag);
    return { ok: true, action, result: doc.attrs.result || 'OK' };
  }

  /**
   * Fetch DSP select options directly from HQPlayer Embedded Web UI (:8088)
   * so option IDs match HQPlayer's exact POST form values.
   */
  getWebDspOptions() {
    return new Promise((resolve, reject) => {
      const req = http.get(
        { host: this.host, port: this.webPort, path: '/', timeout: 3000 },
        (res) => {
          let body = '';
          res.setEncoding('utf8');
          res.on('data', (chunk) => { body += chunk; });
          res.on('end', () => resolve(parseWebDspOptions(body)));
        }
      );
      req.on('timeout', () => req.destroy(new Error('HQPlayer web timeout')));
      req.on('error', reject);
    });
  }

  /**
   * Update DSP settings via HQPlayer Embedded main page form POST (:8088).
   */
  async setWebDsp(updates) {
    const current = await this.getWebDspOptions();
    const fields = ['mode', 'filter1x', 'filterNx', 'shaper', 'samplerate'];
    const params = new URLSearchParams();
    for (const f of fields) {
      const val = updates[f] !== undefined && updates[f] !== null
        ? String(updates[f])
        : current[f]?.selected;
      if (val !== undefined && val !== null) {
        params.append(f, val);
      }
    }
    const body = params.toString();

    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          host: this.host,
          port: this.webPort,
          path: '/',
          method: 'POST',
          timeout: 5000,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            'Content-Length': Buffer.byteLength(body),
          },
        },
        (res) => {
          let respHtml = '';
          res.setEncoding('utf8');
          res.on('data', (c) => { respHtml += c; });
          res.on('end', () => resolve(parseWebDspOptions(respHtml)));
        }
      );
      req.on('timeout', () => req.destroy(new Error('HQPlayer DSP update timeout')));
      req.on('error', reject);
      req.write(body);
      req.end();
    });
  }
}

module.exports = {
  HQPlayerControl,
  normalizeStatus,
  normalizePlaylist,
};

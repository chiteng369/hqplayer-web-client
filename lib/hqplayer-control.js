'use strict';

const net = require('net');
const http = require('http');
const https = require('https');
const { URL } = require('url');
const { EventEmitter } = require('events');
const { XmlStreamFramer, parseWebDspOptions } = require('./xml-parser');

const XML_HEADER = '<?xml version="1.0" encoding="UTF-8"?>';

/**
 * Detect LMS HQPlayer Bridge stream URIs such as:
 *   http://192.168.1.100:9000/hqp/00-11-22-33-44-55/15.flac
 * Returns { origin, host, port, protocol, playerId } or null.
 */
function parseLmsBridgeUri(uri) {
  if (!uri || typeof uri !== 'string') return null;
  try {
    const u = new URL(uri);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    const m = u.pathname.match(/^\/hqp\/([0-9a-f]{2}(?:-[0-9a-f]{2}){5})\//i);
    if (!m) return null;
    return {
      origin: u.origin,
      host: u.hostname,
      port: u.port ? parseInt(u.port, 10) : (u.protocol === 'https:' ? 443 : 80),
      protocol: u.protocol,
      playerId: m[1].toLowerCase().replace(/-/g, ':'),
    };
  } catch {
    return null;
  }
}

function sendLmsJsonRpc(bridge, command, timeoutMs = 3500) {
  return new Promise((resolve, reject) => {
    const body = JSON.stringify({
      id: 1,
      method: 'slim.request',
      params: [bridge.playerId || '', command],
    });
    const client = bridge.protocol === 'https:' ? https : http;
    const req = client.request(
      {
        hostname: bridge.host,
        port: bridge.port,
        path: '/jsonrpc.js',
        method: 'POST',
        timeout: timeoutMs,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(body),
        },
      },
      (res) => {
        let raw = '';
        res.setEncoding('utf8');
        res.on('data', (c) => { raw += c; });
        res.on('end', () => {
          if (res.statusCode !== 200) {
            reject(new Error(`LMS RPC HTTP ${res.statusCode}`));
            return;
          }
          try {
            const parsed = JSON.parse(raw);
            if (parsed.error) {
              reject(new Error(parsed.error.message || 'LMS RPC error'));
            } else {
              resolve(parsed.result || {});
            }
          } catch {
            reject(new Error('Invalid LMS RPC response'));
          }
        });
      }
    );
    req.on('timeout', () => req.destroy(new Error('LMS RPC timeout')));
    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

/**
 * Detect missing or placeholder track titles emitted by HQPlayer / LMS Bridge
 * (e.g. "Loading..." during SpotOn / Spotify Connect / remote stream startup,
 * raw stream URLs, or numeric bridge filenames like "137.flac").
 */
function isPlaceholderTitle(title) {
  const raw = String(title || '').trim();
  if (!raw) return true;
  if (/^(?:loading|connecting|buffering)(?:\.{2,3}|…)?$/i.test(raw)) return true;
  if (/^https?:\/\//i.test(raw)) return true;
  if (/^\d+\.(?:flac|wav|pcm|dsf|dff|mp3|aac|ogg)$/i.test(raw)) return true;
  return false;
}

/**
 * Detect generic placeholder cover URLs served by LMS when track artwork is
 * not yet resolved (e.g. /html/images/cover.png or /html/images/radio.png).
 */
function isPlaceholderCoverUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return true;
  return /(?:^|\/)html\/images\/(?:cover|radio|albums|music|artists|playlists|favorites)\.(?:png|jpe?g|gif|webp|svg)(?:\?.*)?$/i.test(raw);
}

/**
 * Convert an LMS artwork_url / coverid into a full-resolution cover URL,
 * rejecting generic LMS placeholder paths.
 */
function buildLmsCoverUrl(artworkUrl, coverId, bridge) {
  const origin = bridge?.origin || '';
  if (artworkUrl && typeof artworkUrl === 'string') {
    const trimmed = artworkUrl.trim();
    if (trimmed && !isPlaceholderCoverUrl(trimmed)) {
      if (/^https?:\/\//i.test(trimmed)) return trimmed;
      if (trimmed.startsWith('/') && origin) return `${origin}${trimmed}`;
    }
  }
  if (coverId !== undefined && coverId !== null) {
    const cid = String(coverId).trim();
    if (cid && cid !== '0' && origin) {
      return `${origin}/music/${encodeURIComponent(cid)}/cover.jpg`;
    }
  }
  return '';
}

/**
 * Extract the authoritative currently playing track metadata from an LMS
 * JSON-RPC `status` result (combining remoteMeta, active playlist_loop entry,
 * and current_title).
 */
function extractLmsCurrentTrack(rpcResult, bridge, hqpUri = '') {
  const res = rpcResult || {};
  const loop = Array.isArray(res.playlist_loop) ? res.playlist_loop : [];
  const rawCur = res.playlist_cur_index;
  const activeIndex = rawCur !== undefined && rawCur !== null && rawCur !== ''
    ? Number(rawCur)
    : -1;

  let activeItem = null;
  if (Number.isFinite(activeIndex) && activeIndex >= 0) {
    activeItem = loop.find((t) => Number(t['playlist index']) === activeIndex) || null;
  }
  if (!activeItem && loop.length === 1) {
    activeItem = loop[0];
  }

  const rm = res.remoteMeta && typeof res.remoteMeta === 'object' ? res.remoteMeta : null;
  const rmTitle = String(rm?.title || '').trim();
  const itemTitle = String(activeItem?.title || '').trim();
  const curTitle = String(res.current_title || '').trim();

  let song = '';
  let artist = String(rm?.artist || activeItem?.artist || '').trim();
  const album = String(rm?.album || activeItem?.album || '').trim();

  if (rmTitle && !isPlaceholderTitle(rmTitle)) {
    song = rmTitle;
  } else if (itemTitle && !isPlaceholderTitle(itemTitle)) {
    song = itemTitle;
  } else if (curTitle && !isPlaceholderTitle(curTitle)) {
    if (!artist && curTitle.includes(' - ')) {
      const sepIdx = curTitle.indexOf(' - ');
      const maybeArtist = curTitle.slice(0, sepIdx).trim();
      const maybeSong = curTitle.slice(sepIdx + 3).trim();
      if (maybeArtist && maybeSong) {
        artist = maybeArtist;
        song = maybeSong;
      } else {
        song = curTitle;
      }
    } else {
      song = curTitle;
    }
  }

  const rawArtwork = String(rm?.artwork_url || activeItem?.artwork_url || '').trim();
  const rawCoverId = rm?.coverid ?? activeItem?.coverid ?? '';
  const coverIdStr = rawCoverId !== undefined && rawCoverId !== null ? String(rawCoverId).trim() : '';
  const coverUrl = buildLmsCoverUrl(rawArtwork, coverIdStr, bridge);
  const coverKey =
    (rawArtwork && !isPlaceholderCoverUrl(rawArtwork) ? rawArtwork : '') ||
    (coverIdStr && coverIdStr !== '0' ? `cid:${coverIdStr}` : '');

  const duration = Math.max(
    0,
    Math.floor(Number(rm?.duration ?? activeItem?.duration ?? res.duration) || 0)
  );
  const uri = String(rm?.url || activeItem?.url || '').trim();
  const isRemote = Number(res.remote) === 1 || !!rm;

  if (!song && !artist && !album && !coverKey && !duration) {
    return null;
  }

  return {
    song,
    artist,
    album,
    length: duration,
    coverUrl,
    coverKey,
    uri,
    isRemote,
    hqpUri: hqpUri || '',
  };
}

/**
 * Convert an LMS artwork_url / coverid into a lightweight 80x80 JPEG LMS path
 * (e.g. /imageproxy/.../image_80x80_o.jpg or /music/<coverid>/cover_80x80_o.jpg).
 */
function buildLmsThumbPath(artworkUrl, coverId) {
  let rawPath = '';
  if (artworkUrl && typeof artworkUrl === 'string') {
    const trimmed = artworkUrl.trim();
    if (trimmed && !isPlaceholderCoverUrl(trimmed)) {
      if (trimmed.startsWith('/')) {
        rawPath = trimmed;
      } else if (/^https?:\/\//i.test(trimmed)) {
        try {
          const u = new URL(trimmed);
          if (u.pathname.startsWith('/imageproxy/') || u.pathname.startsWith('/music/')) {
            rawPath = u.pathname;
          }
        } catch {
          rawPath = '';
        }
      }
    }
  }

  if (rawPath.startsWith('/imageproxy/')) {
    if (/\/image(?:_[^/]+)?\.(?:png|jpe?g|webp)$/i.test(rawPath)) {
      return rawPath.replace(/\/image(?:_[^/]+)?\.(?:png|jpe?g|webp)$/i, '/image_80x80_o.jpg');
    }
    return rawPath;
  }

  if (rawPath.startsWith('/music/')) {
    if (/\/cover(?:_[^/]+)?\.(?:png|jpe?g|webp)$/i.test(rawPath)) {
      return rawPath.replace(/\/cover(?:_[^/]+)?\.(?:png|jpe?g|webp)$/i, '/cover_80x80_o.jpg');
    }
    return rawPath;
  }

  if (coverId !== undefined && coverId !== null) {
    const cid = String(coverId).trim();
    if (cid && cid !== '0') {
      return `/music/${encodeURIComponent(cid)}/cover_80x80_o.jpg`;
    }
  }

  return '';
}

function normalizeLmsPlaylist(rpcResult, bridge, windowOffset = 0, hqpUri = '') {
  const res = rpcResult || {};
  const loop = Array.isArray(res.playlist_loop) ? res.playlist_loop : [];
  const items = loop.map((t, i) => {
    const idx = Number.isFinite(Number(t['playlist index']))
      ? Number(t['playlist index'])
      : windowOffset + i;
    return {
      index: idx,
      displayNumber: idx + 1,
      song: t.title || '',
      artist: t.artist || '',
      album: t.album || '',
      year: t.year && String(t.year) !== '0' ? String(t.year) : '',
      length: Math.max(0, Math.floor(Number(t.duration) || 0)),
      thumbPath: buildLmsThumbPath(t.artwork_url, t.coverid),
      uri: t.url || '',
    };
  });

  const rawCur = res.playlist_cur_index;
  const activeIndex = rawCur !== undefined && rawCur !== null && rawCur !== ''
    ? Number(rawCur)
    : -1;
  const totalTracks = Number.isFinite(Number(res.playlist_tracks))
    ? Number(res.playlist_tracks)
    : items.length;
  const currentTrack = extractLmsCurrentTrack(res, bridge, hqpUri);

  return {
    source: 'lms',
    playerName: res.player_name || 'LMS',
    playerId: bridge?.playerId || '',
    lmsOrigin: bridge?.origin || '',
    activeIndex: Number.isFinite(activeIndex) ? activeIndex : -1,
    totalTracks,
    timestamp: Number(res.playlist_timestamp) || 0,
    duration: Math.max(0, Math.floor(Number(res.duration) || 0)),
    time: Number.isFinite(Number(res.time)) && Number(res.time) >= 0 ? Number(res.time) : null,
    isRemote: Number(res.remote) === 1 || !!res.remoteMeta,
    currentTrack,
    fetchedAt: Date.now(),
    offset: windowOffset,
    items,
  };
}

/**
 * Enrich HQPlayer <Status> metadata and timing when streaming sources
 * (e.g. Spotify / SpotOn / Qobuz / Tidal / Radio via LMS chunked HTTP FLAC bridge)
 * report placeholder metadata ("Loading..."), length = 0, or reset stream position
 * after an LMS seek.
 */
function enrichStatusTiming(status, { lmsPlaylist = null, lmsTiming = null, hqpPlaylist = null, lmsSeekAnchor = null } = {}) {
  if (!status || status.state === 0) return status;

  let len = Number(status.length) || 0;
  let pos = Number(status.position) || 0;
  let changed = false;
  let metaChanged = false;

  const origMeta = status.metadata || {};
  const stUri = origMeta.uri || '';
  const rawSong = String(origMeta.song || '').trim();
  const rawArtist = String(origMeta.artist || '').trim();
  const rawAlbum = String(origMeta.album || '').trim();
  const rawCoverKey = String(origMeta.coverKey || '').trim();
  const rawIsPlaceholder = isPlaceholderTitle(rawSong);
  const isLmsStream = !!parseLmsBridgeUri(stUri) || ((status.tracksTotal || 0) <= 1 && lmsPlaylist?.source === 'lms');

  let song = rawSong;
  let artist = rawArtist;
  let album = rawAlbum;
  let coverKey = rawCoverKey;

  // 0. Resolve authoritative LMS current track metadata (crucial for SpotOn/Spotify "Loading..." streams)
  let lmsTrack = null;
  if (isLmsStream) {
    const timingTrack = lmsTiming?.currentTrack || null;
    const plTrack = lmsPlaylist?.currentTrack || null;
    const timingTs = Number(lmsTiming?.ts) || 0;
    const plTs = Number(lmsPlaylist?.fetchedAt) || 0;

    if (timingTrack && (!plTrack || timingTs >= plTs)) {
      lmsTrack = timingTrack;
    } else if (plTrack) {
      lmsTrack = plTrack;
    } else if (lmsPlaylist && Array.isArray(lmsPlaylist.items) && lmsPlaylist.activeIndex >= 0) {
      const byIdx = lmsPlaylist.items.find((it) => it.index === lmsPlaylist.activeIndex);
      if (byIdx) {
        lmsTrack = {
          song: byIdx.song || '',
          artist: byIdx.artist || '',
          album: byIdx.album || '',
          length: byIdx.length || 0,
          coverKey: byIdx.thumbPath || '',
          isRemote: !!lmsPlaylist.isRemote,
          hqpUri: '',
        };
      }
    }

    // Reject stale LMS track metadata captured for a previous HQPlayer bridge stream URI
    // unless HQPlayer itself already reports the same real song title.
    if (lmsTrack && lmsTrack.hqpUri && stUri && lmsTrack.hqpUri !== stUri) {
      const matchesNonPlaceholder = !rawIsPlaceholder && lmsTrack.song && lmsTrack.song === rawSong;
      if (!matchesNonPlaceholder) {
        lmsTrack = null;
      }
    }

    if (lmsTrack) {
      const lmsSong = String(lmsTrack.song || '').trim();
      const lmsArtist = String(lmsTrack.artist || '').trim();
      const lmsAlbum = String(lmsTrack.album || '').trim();
      const lmsCoverKey = String(lmsTrack.coverKey || '').trim();
      const lmsHasRealSong = !!lmsSong && !isPlaceholderTitle(lmsSong);

      const shouldAdoptLmsTrack =
        (rawIsPlaceholder && lmsHasRealSong) ||
        (lmsTrack.isRemote && lmsHasRealSong && (!lmsTrack.hqpUri || !stUri || lmsTrack.hqpUri === stUri));

      if (shouldAdoptLmsTrack) {
        song = lmsSong;
        artist = lmsArtist || artist;
        album = lmsAlbum || album;
      } else if (!rawIsPlaceholder && lmsHasRealSong && lmsSong === rawSong) {
        if (!artist && lmsArtist) artist = lmsArtist;
        if (!album && lmsAlbum) album = lmsAlbum;
      }

      if (
        lmsCoverKey &&
        (shouldAdoptLmsTrack || rawIsPlaceholder || !lmsHasRealSong || lmsSong === song)
      ) {
        coverKey = lmsCoverKey;
      }
    }
  }

  // 0b. Native HQPlayer playlist fallback when <Status> lacks title/artist/album
  if (Array.isArray(hqpPlaylist) && hqpPlaylist.length > 0 && (isPlaceholderTitle(song) || !artist || !album)) {
    const byUri = stUri ? hqpPlaylist.find((it) => it.uri === stUri) : null;
    const byIdx = !byUri && status.track > 0 ? hqpPlaylist.find((it) => it.index === status.track) : null;
    const hqpItem = byUri || byIdx;
    if (hqpItem) {
      const itemSong = String(hqpItem.song || '').trim();
      if (isPlaceholderTitle(song) && itemSong && !isPlaceholderTitle(itemSong)) {
        song = itemSong;
      }
      if (!artist && hqpItem.artist) artist = String(hqpItem.artist).trim();
      if (!album && hqpItem.album) album = String(hqpItem.album).trim();
    }
  }

  if (song !== rawSong || artist !== rawArtist || album !== rawAlbum || coverKey !== rawCoverKey) {
    metaChanged = true;
  }

  const effectiveSong = isPlaceholderTitle(song) ? '' : song;

  // 1. Resolve missing total duration (common on chunked HTTP FLAC transcodes like Spotify via LMS)
  if (!(len > 0)) {
    let resolved = 0;
    if (isLmsStream) {
      if (lmsTrack && lmsTrack.length > 0 && (!effectiveSong || !lmsTrack.song || lmsTrack.song === effectiveSong)) {
        resolved = lmsTrack.length;
      }
      if (!(resolved > 0) && lmsPlaylist && Array.isArray(lmsPlaylist.items)) {
        const byIdx = lmsPlaylist.activeIndex >= 0
          ? lmsPlaylist.items.find((it) => it.index === lmsPlaylist.activeIndex)
          : null;
        if (byIdx && byIdx.length > 0 && (!effectiveSong || !byIdx.song || byIdx.song === effectiveSong)) {
          resolved = byIdx.length;
        } else if (effectiveSong) {
          const bySong = lmsPlaylist.items.find((it) => it.song === effectiveSong && it.length > 0);
          if (bySong) resolved = bySong.length;
        }
      }
      if (!(resolved > 0) && lmsTiming && lmsTiming.duration > 0) {
        resolved = lmsTiming.duration;
      }
      if (!(resolved > 0) && lmsPlaylist && lmsPlaylist.duration > 0) {
        resolved = lmsPlaylist.duration;
      }
    }
    if (!(resolved > 0) && Array.isArray(hqpPlaylist) && hqpPlaylist.length > 0) {
      const byUri = stUri ? hqpPlaylist.find((it) => it.uri === stUri && it.length > 0) : null;
      const byIdx = !byUri && status.track > 0 ? hqpPlaylist.find((it) => it.index === status.track && it.length > 0) : null;
      resolved = byUri?.length || byIdx?.length || 0;
    }
    if (resolved > 0) {
      len = Math.floor(resolved);
      changed = true;
    }
  }

  // 2. Keep elapsed position accurate after seeking a chunked LMS stream (HQPlayer resets HTTP stream pos to 0)
  if (isLmsStream && !(Number(status.length) > 0)) {
    const now = status.timestamp || Date.now();
    if (
      lmsSeekAnchor &&
      (!lmsSeekAnchor.song || !effectiveSong || lmsSeekAnchor.song === effectiveSong) &&
      now - lmsSeekAnchor.ts < 3600 * 1000
    ) {
      const anchoredPos = Math.max(0, lmsSeekAnchor.targetSec + pos);
      if (Math.abs(anchoredPos - pos) >= 1) {
        pos = len > 0 ? Math.min(len, anchoredPos) : anchoredPos;
        changed = true;
      }
    } else if (
      lmsTiming &&
      Number.isFinite(lmsTiming.time) &&
      lmsTiming.time >= 0 &&
      now - lmsTiming.ts < 20000 &&
      Math.abs(lmsTiming.time - pos) >= 4
    ) {
      // External LMS seek (e.g. LMS Material Skin) where LMS time diverged from HQPlayer's HTTP stream counter
      const drift = status.state === 2 ? Math.max(0, (now - lmsTiming.ts) / 1000) : 0;
      const syncedPos = lmsTiming.time + drift;
      pos = len > 0 ? Math.min(len, syncedPos) : syncedPos;
      changed = true;
    }
  }

  if (!changed && !metaChanged) return status;
  const next = {
    ...status,
    ...(changed
      ? {
          position: pos,
          length: len,
          min: Math.floor(pos / 60),
          sec: Math.floor(pos % 60),
          totalMin: Math.floor(len / 60),
          totalSec: Math.floor(len % 60),
        }
      : {}),
  };
  if (metaChanged) {
    next.metadata = {
      ...origMeta,
      song,
      artist,
      album,
      ...(coverKey ? { coverKey } : {}),
    };
  }
  return next;
}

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

function cleanTrackTitle(song, uri) {
  const raw = String(song || '').trim();
  if (!raw) return '';
  // If untagged local file path (e.g. C:\foo\bar\track.mp3), display clean basename
  if (/^[A-Za-z]:\\/.test(raw) || raw.startsWith('file://')) {
    const parts = raw.replace(/^file:\/\//i, '').split(/[\\/]/).filter(Boolean);
    if (parts.length > 0) return parts[parts.length - 1];
  }
  return raw;
}

function normalizePlaylist(doc) {
  return (doc.children || [])
    .filter((c) => c.tag === 'PlaylistItem')
    .map((c) => ({
      index: toNum(c.attrs.index, 0),
      song: cleanTrackTitle(c.attrs.song, c.attrs.uri),
      artist: c.attrs.artist || '',
      album: c.attrs.album || '',
      year: c.attrs.date && c.attrs.date !== '0' ? String(c.attrs.date) : '',
      length: toNum(c.attrs.length, 0),
      cover: c.attrs.cover || '',
      picture: c.attrs.picture || '',
      mime: c.attrs.mime || '',
      uri: c.attrs.uri || '',
    }));
}

function formatRateLabel(rateHz) {
  const r = Number(rateHz);
  if (!Number.isFinite(r) || r <= 0) return 'Auto';
  const dsdMap = {
    2822400: 'DSD64 (2.82M)',
    3072000: 'DSD64x48 (3.07M)',
    5644800: 'DSD128 (5.64M)',
    6144000: 'DSD128x48 (6.14M)',
    11289600: 'DSD256 (11.29M)',
    12288000: 'DSD256x48 (12.29M)',
    22579200: 'DSD512 (22.58M)',
    24576000: 'DSD512x48 (24.58M)',
    45158400: 'DSD1024 (45.16M)',
    49152000: 'DSD1024x48 (49.15M)',
  };
  if (dsdMap[r]) return dsdMap[r];
  if (r >= 1000000) return `${(r / 1000000).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} MHz`;
  if (r >= 1000) return `${(r / 1000).toFixed(1).replace(/\.0$/, '')} kHz`;
  return `${r} Hz`;
}

function normalizeEngineState(doc) {
  const a = (doc && doc.attrs) || {};
  return {
    mode: toNum(a.mode, 0),
    activeMode: toNum(a.active_mode, 0),
    filter: toNum(a.filter, 0),
    filter1x: toNum(a.filter1x ?? a.filter, 0),
    filterNx: toNum(a.filterNx ?? a.filter, 0),
    shaper: toNum(a.shaper, 0),
    rate: toNum(a.rate, 0),
    activeRate: toNum(a.active_rate, 0),
    repeat: toNum(a.repeat, 0),
    random: a.random === '1',
    adaptive: a.adaptive === '1',
    invert: a.invert === '1',
    convolution: a.convolution === '1',
    filter20k: a.filter_20k === '1',
    filterJunk: a.filter_junk === '1',
    matrixProfile: a.matrix_profile || '',
    volume: toNum(a.volume, -30),
  };
}

/**
 * Persistent TCP 4321 XML Control Client for HQPlayer Embedded / Desktop.
 */
class HQPlayerControl extends EventEmitter {
  constructor(options = {}) {
    super();
    this.setMaxListeners(30);
    this.host = options.host || '127.0.0.1';
    this.controlPort = options.controlPort || 4321;
    this.webPort = options.webPort || 8088;

    this.socket = null;
    this.connected = false;
    this.connecting = false;
    this.shouldMaintain = false;
    this.reconnectTimer = null;
    this._connectWaitPromise = null;
    this.framer = new XmlStreamFramer();
    this.pending = []; // [{ tag, resolve, reject, timer }]

    this.cachedInfo = null;
    this.cachedStatus = null;
    this.cachedEngineState = null;
    this.cachedVolumeRange = { enabled: true, min: -60, max: -6, adaptive: false };
    this.cachedPlaylist = [];
    this.cachedLmsPlaylist = null;
    this.cachedLmsTiming = null;
    this.lmsSeekAnchor = null;
    this.lastLmsBridge = null;
    this.lmsBridgeByHost = new Map();
    this.knownLmsOrigins = new Set();
    this.lastStatusTs = 0;
  }

  _recordLmsBridge(bridge, host = this.host) {
    if (!bridge || !bridge.origin) return;
    this.lastLmsBridge = bridge;
    if (host) this.lmsBridgeByHost.set(host, bridge);
    this.knownLmsOrigins.add(bridge.origin);
  }

  isAllowedLmsOrigin(origin) {
    return typeof origin === 'string' && this.knownLmsOrigins.has(origin);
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
      this.cachedEngineState = null;
      this.cachedPlaylist = [];
      this.cachedLmsPlaylist = null;
      this.cachedLmsTiming = null;
      this.lmsSeekAnchor = null;
      this.lastLmsBridge = this.lmsBridgeByHost.get(this.host) || null;
      this.lastStatusTs = 0;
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
    if (this.connected || this.connecting || this.socket) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectTimer = null;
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
      if (this.socket !== sock) {
        sock.destroy();
        return;
      }
      clearTimeout(connectTimeout);
      this.connecting = false;
      this.connected = true;
      this.emit('connection', { connected: true, host: this.host, port: this.controlPort });
    });

    sock.on('data', (chunk) => {
      if (this.socket !== sock) return;
      const docs = this.framer.push(chunk);
      for (const doc of docs) {
        this._handleDocument(doc);
      }
    });

    sock.on('error', (err) => {
      if (this.socket !== sock) return;
      clearTimeout(connectTimeout);
      this.emit('error_log', err.message);
    });

    sock.on('close', () => {
      clearTimeout(connectTimeout);
      if (this.socket !== sock) return;
      const wasConnected = this.connected;
      this.connecting = false;
      this.connected = false;
      this.socket = null;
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
    const oldSock = this.socket;
    this.socket = null;
    if (oldSock) {
      oldSock.removeAllListeners();
      oldSock.on('error', () => {});
      oldSock.destroy();
    }
    this.framer.reset();
    this.connected = false;
    this.connecting = false;
    this._rejectAllPending(new Error('Disconnected'));
  }

  _handleDocument(doc) {
    // Always broadcast Status updates (whether solicited or unsolicited push)
    if (doc.tag === 'Status') {
      const prevSong = this.cachedStatus?.metadata?.song || '';
      const normalized = normalizeStatus(doc);
      // Clear LMS seek anchor when playback stops or changes song
      if (normalized.state === 0 || (prevSong && normalized.metadata?.song && normalized.metadata.song !== prevSong)) {
        this.lmsSeekAnchor = null;
      }
      this.cachedStatus = normalized;
      this.lastStatusTs = Date.now();
      const uri = normalized.metadata?.uri || '';
      const liveLms = uri ? parseLmsBridgeUri(uri) : null;
      if (liveLms) {
        this._recordLmsBridge(liveLms, this.host);
      } else if (uri || normalized.tracksTotal > 1) {
        // Non-LMS URI or native multi-track HQPlayer playlist -> cut off LMS bridge
        this.lastLmsBridge = null;
        this.lmsBridgeByHost.delete(this.host);
      }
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
    if (this._connectWaitPromise) return this._connectWaitPromise;

    this.connect();
    this._connectWaitPromise = new Promise((resolve, reject) => {
      if (this.connected && this.socket) {
        this._connectWaitPromise = null;
        resolve();
        return;
      }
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
        this._connectWaitPromise = null;
      };
      this.on('connection', onConn);
    });
    return this._connectWaitPromise;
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
    // HQPlayer Desktop local playlists with embedded base64 artwork can exceed 1-5 MB
    const doc = await this.sendCommand('PlaylistGet', null, 8000);
    const items = normalizePlaylist(doc);
    this.cachedPlaylist = items;
    return items;
  }

  async resolveLmsBridgeForCurrentHost() {
    const st = this.cachedStatus;
    const uri = st?.metadata?.uri || '';

    // 1. Active Status URI is always authoritative when present
    //    (Note: LMS Bridge gapless queueing can have tracksTotal >= 2 with /hqp/<mac>/... URIs!)
    if (uri) {
      const live = parseLmsBridgeUri(uri);
      if (live) {
        this._recordLmsBridge(live, this.host);
        return live;
      }
      // Playing, paused, or stopped on a local/non-LMS URI -> cut off LMS immediately
      this.lastLmsBridge = null;
      this.lmsBridgeByHost.delete(this.host);
      return null;
    }

    // 2. Inspect HQPlayer's own PlaylistGet items:
    //    - If any item is an LMS /hqp/ stream, pair with that LMS bridge.
    //    - If HQPlayer has local/non-LMS items loaded, DO NOT override with LMS!
    if (Array.isArray(this.cachedPlaylist) && this.cachedPlaylist.length > 0) {
      for (const item of this.cachedPlaylist) {
        const fromPl = parseLmsBridgeUri(item?.uri || '');
        if (fromPl) {
          this._recordLmsBridge(fromPl, this.host);
          return fromPl;
        }
      }
      // Non-empty local HQPlayer playlist -> strictly native HQPlayer, never LMS
      this.lastLmsBridge = null;
      this.lmsBridgeByHost.delete(this.host);
      return null;
    }

    // 3. Multi-track native HQPlayer queue with no LMS URIs is never an LMS bridge
    if (st && st.tracksTotal > 1) {
      this.lastLmsBridge = null;
      this.lmsBridgeByHost.delete(this.host);
      return null;
    }

    // 4. Only when HQPlayer is completely empty/stopped (0 tracks, empty URI),
    //    check remembered bridge or known LMS servers for stopped-player auto-pairing
    const remembered = this.lmsBridgeByHost.get(this.host);
    if (remembered) return remembered;

    // If this HQPlayer is currently stopped (empty URI) and we already know an LMS server on LAN,
    // match the LMS HQPlayer player whose IP matches this HQPlayer host.
    if (this.knownLmsOrigins.size > 0 && this.host) {
      for (const origin of this.knownLmsOrigins) {
        try {
          const u = new URL(origin);
          const probeBridge = {
            origin: u.origin,
            host: u.hostname,
            port: u.port ? parseInt(u.port, 10) : (u.protocol === 'https:' ? 443 : 80),
            protocol: u.protocol,
            playerId: '',
          };
          const res = await sendLmsJsonRpc(probeBridge, ['players', 0, 30], 2500);
          const list = Array.isArray(res.players_loop) ? res.players_loop : [];
          const matched = list.find((p) => {
            if (!p || String(p.model || '').toLowerCase() !== 'hqplayer') return false;
            const pIp = String(p.ip || '').split(':')[0];
            if (pIp && pIp === this.host) return true;
            if (this.cachedInfo?.name && String(p.name || '').includes(this.cachedInfo.name)) return true;
            return false;
          });
          if (matched && matched.playerid) {
            const found = { ...probeBridge, playerId: String(matched.playerid).toLowerCase() };
            this._recordLmsBridge(found, this.host);
            return found;
          }
        } catch {
          // ignore unreachable LMS origin
        }
      }
    }

    return null;
  }

  async getLmsPlaylist({ maxItems = 200 } = {}) {
    const bridge = await this.resolveLmsBridgeForCurrentHost();
    if (!bridge) {
      this.cachedLmsPlaylist = null;
      return null;
    }

    const first = await sendLmsJsonRpc(bridge, ['status', 0, maxItems, 'tags:adlcKuy'], 3500);
    const total = Number(first.playlist_tracks) || 0;
    const curIdx = Number(first.playlist_cur_index ?? 0);
    const hqpUri = this.cachedStatus?.metadata?.uri || '';

    let normalized;
    if (total > maxItems && Number.isFinite(curIdx) && curIdx >= maxItems - 20) {
      const start = Math.max(0, Math.min(curIdx - 50, total - maxItems));
      const windowed = await sendLmsJsonRpc(bridge, ['status', start, maxItems, 'tags:adlcKuy'], 3500);
      normalized = normalizeLmsPlaylist(windowed, bridge, start, hqpUri);
    } else {
      normalized = normalizeLmsPlaylist(first, bridge, 0, hqpUri);
    }

    this.cachedLmsPlaylist = normalized;
    this.cachedLmsTiming = {
      duration: normalized.duration || 0,
      time: normalized.time,
      activeIndex: normalized.activeIndex,
      mode: first.mode || '',
      isRemote: normalized.isRemote,
      currentTrack: normalized.currentTrack,
      ts: Date.now(),
    };
    return normalized;
  }

  async getLmsPlaylistSummary() {
    const bridge = await this.resolveLmsBridgeForCurrentHost();
    if (!bridge) return null;
    const res = await sendLmsJsonRpc(bridge, ['status', '-', 1, 'tags:adlcKuy'], 2500);
    const hqpUri = this.cachedStatus?.metadata?.uri || '';
    const currentTrack = extractLmsCurrentTrack(res, bridge, hqpUri);
    const isRemote = Number(res.remote) === 1 || !!res.remoteMeta;
    const summary = {
      timestamp: Number(res.playlist_timestamp) || 0,
      activeIndex: res.playlist_cur_index !== undefined && res.playlist_cur_index !== ''
        ? Number(res.playlist_cur_index)
        : -1,
      totalTracks: Number(res.playlist_tracks) || 0,
      mode: res.mode || '',
      duration: Math.max(0, Math.floor(Number(res.duration) || 0)),
      time: Number.isFinite(Number(res.time)) && Number(res.time) >= 0 ? Number(res.time) : null,
      isRemote,
      currentTrack,
    };
    this.cachedLmsTiming = {
      duration: summary.duration,
      time: summary.time,
      activeIndex: summary.activeIndex,
      mode: summary.mode,
      isRemote,
      currentTrack,
      ts: Date.now(),
    };
    return summary;
  }

  getLmsCurrentCoverUrl() {
    const timingTs = Number(this.cachedLmsTiming?.ts) || 0;
    const plTs = Number(this.cachedLmsPlaylist?.fetchedAt) || 0;
    const primary = timingTs >= plTs
      ? this.cachedLmsTiming?.currentTrack?.coverUrl
      : this.cachedLmsPlaylist?.currentTrack?.coverUrl;
    const secondary = timingTs >= plTs
      ? this.cachedLmsPlaylist?.currentTrack?.coverUrl
      : this.cachedLmsTiming?.currentTrack?.coverUrl;
    if (primary && !isPlaceholderCoverUrl(primary)) return primary;
    if (secondary && !isPlaceholderCoverUrl(secondary)) return secondary;
    return '';
  }

  getEnrichedStatus(rawStatus = this.cachedStatus) {
    return enrichStatusTiming(rawStatus, {
      lmsPlaylist: this.cachedLmsPlaylist,
      lmsTiming: this.cachedLmsTiming,
      hqpPlaylist: this.cachedPlaylist,
      lmsSeekAnchor: this.lmsSeekAnchor,
    });
  }

  async getEngineState() {
    const doc = await this.sendCommand('State');
    const st = normalizeEngineState(doc);
    this.cachedEngineState = st;
    return st;
  }

  async getDspCapabilities() {
    const safeCmd = async (tag) => {
      try {
        return await this.sendCommand(tag, null, 2500);
      } catch {
        return null;
      }
    };

    const [
      stateDoc,
      modesDoc,
      filtersDoc,
      shapersDoc,
      ratesDoc,
      inputsDoc,
      transportDoc,
      matrixDoc,
      configListDoc,
      configGetDoc,
    ] = await Promise.all([
      safeCmd('State'),
      safeCmd('GetModes'),
      safeCmd('GetFilters'),
      safeCmd('GetShapers'),
      safeCmd('GetRates'),
      safeCmd('GetInputs'),
      safeCmd('GetTransport'),
      safeCmd('MatrixListProfiles'),
      safeCmd('ConfigurationList'),
      safeCmd('ConfigurationGet'),
    ]);

    const engineState = normalizeEngineState(stateDoc);
    this.cachedEngineState = engineState;

    const modes = (modesDoc?.children || [])
      .filter((c) => c.tag === 'ModesItem')
      .map((c) => ({
        index: String(c.attrs.index ?? ''),
        value: String(c.attrs.value ?? c.attrs.index ?? ''),
        label: c.attrs.name || `Mode ${c.attrs.index}`,
      }));

    const filters = (filtersDoc?.children || [])
      .filter((c) => c.tag === 'FiltersItem')
      .map((c) => ({
        index: String(c.attrs.index ?? ''),
        value: String(c.attrs.value ?? c.attrs.index ?? ''),
        label: c.attrs.name || `Filter ${c.attrs.index}`,
        description: c.attrs.description || '',
      }));

    const shapers = (shapersDoc?.children || [])
      .filter((c) => c.tag === 'ShapersItem')
      .map((c) => ({
        index: String(c.attrs.index ?? ''),
        value: String(c.attrs.value ?? c.attrs.index ?? ''),
        label: c.attrs.name || `Shaper ${c.attrs.index}`,
      }));

    const rates = (ratesDoc?.children || [])
      .filter((c) => c.tag === 'RatesItem')
      .map((c) => {
        const rate = String(c.attrs.rate ?? '0');
        return {
          index: String(c.attrs.index ?? ''),
          value: rate,
          label: formatRateLabel(rate),
        };
      });

    const inputs = (inputsDoc?.children || [])
      .filter((c) => c.tag === 'InputsItem')
      .map((c) => ({
        value: c.attrs.name || '',
        label: c.attrs.name || '',
      }))
      .filter((x) => x.value);

    const transportValue = toNum(transportDoc?.attrs?.value, 240);
    const transportArg = transportDoc?.attrs?.arg || '';
    const activeInput = transportValue === 240 ? '' : transportArg;

    const matrixProfiles = (matrixDoc?.children || [])
      .filter((c) => c.tag === 'MatrixProfile')
      .map((c) => c.attrs.name || '')
      .filter(Boolean);

    const presets = (configListDoc?.children || [])
      .filter((c) => c.tag === 'ConfigurationItem' || c.tag === 'Configuration')
      .map((c) => c.attrs.name || c.attrs.value || '')
      .filter(Boolean);
    const activePreset = configListDoc?.attrs?.active || configGetDoc?.attrs?.value || '';

    const isEmbedded = /embedded/i.test(this.cachedInfo?.product || '');

    return {
      source: 'native-4321',
      supportsIndependentNx: isEmbedded,
      state: engineState,
      mode: {
        selected: String(engineState.mode),
        options: modes.map((m) => ({
          value: m.index,
          internalValue: m.value,
          label: m.label,
          selected: m.index === String(engineState.mode),
        })),
      },
      filter1x: {
        selected: String(engineState.filter1x),
        options: filters.map((f) => ({
          value: f.index,
          internalValue: f.value,
          label: f.label,
          description: f.description,
          selected: f.index === String(engineState.filter1x),
        })),
      },
      filterNx: {
        selected: String(engineState.filterNx),
        options: filters.map((f) => ({
          value: f.index,
          internalValue: f.value,
          label: f.label,
          description: f.description,
          selected: f.index === String(engineState.filterNx),
        })),
      },
      shaper: {
        selected: String(engineState.shaper),
        options: shapers.map((s) => ({
          value: s.index,
          internalValue: s.value,
          label: s.label,
          selected: s.index === String(engineState.shaper),
        })),
      },
      samplerate: {
        selected: String(engineState.rate),
        options: rates.map((r) => ({
          value: r.value,
          label: r.label,
          selected: r.value === String(engineState.rate),
        })),
      },
      input: {
        selected: activeInput,
        transportValue,
        options: inputs,
      },
      matrix: {
        selected: engineState.matrixProfile,
        options: matrixProfiles,
      },
      presets: {
        selected: activePreset,
        options: presets,
        supported: configListDoc?.attrs?.result === 'OK',
      },
    };
  }

  async applyNativeDsp(updates = {}) {
    const caps = await this.getDspCapabilities();
    const cur = caps.state;

    const targetMode = updates.mode !== undefined && updates.mode !== '' ? String(updates.mode) : String(cur.mode);
    const targetF1x = updates.filter1x !== undefined && updates.filter1x !== '' ? String(updates.filter1x) : String(cur.filter1x);
    const targetFNx = updates.filterNx !== undefined && updates.filterNx !== '' ? String(updates.filterNx) : String(cur.filterNx);
    const targetShaper = updates.shaper !== undefined && updates.shaper !== '' ? String(updates.shaper) : String(cur.shaper);
    const targetRate = updates.samplerate !== undefined && updates.samplerate !== '' ? String(updates.samplerate) : String(cur.rate);

    const modeChanged = targetMode !== String(cur.mode);
    const needIndependentNx = targetF1x !== targetFNx;

    // On HQPlayer Embedded, use :8088 form POST when independent 1x/Nx filters are requested
    // so both 1x and Nx filter slots update atomically without clobbering Nx.
    let appliedViaWeb = false;
    if (caps.supportsIndependentNx && needIndependentNx) {
      const modeOpt = caps.mode.options.find((o) => o.value === targetMode);
      const f1xOpt = caps.filter1x.options.find((o) => o.value === targetF1x);
      const fNxOpt = caps.filterNx.options.find((o) => o.value === targetFNx);
      const shaperOpt = caps.shaper.options.find((o) => o.value === targetShaper);
      if (modeOpt && f1xOpt && fNxOpt && shaperOpt) {
        try {
          await this.setWebDsp({
            mode: modeOpt.internalValue,
            filter1x: f1xOpt.internalValue,
            filterNx: fNxOpt.internalValue,
            shaper: shaperOpt.internalValue,
            samplerate: targetRate,
          });
          appliedViaWeb = true;
        } catch {
          appliedViaWeb = false;
        }
      }
    }

    if (!appliedViaWeb) {
      if (modeChanged) {
        await this.sendCommand('SetMode', { value: targetMode });
      }
      if (targetF1x !== String(cur.filter1x) || modeChanged) {
        await this.sendCommand('SetFilter', { value: targetF1x });
      }
      if (targetShaper !== String(cur.shaper) || modeChanged) {
        await this.sendCommand('SetShaping', { value: targetShaper });
      }
      if (targetRate !== String(cur.rate) || modeChanged) {
        await this.sendCommand('SetRate', { value: targetRate });
      }
    }

    if (updates.matrixProfile !== undefined && String(updates.matrixProfile) !== String(cur.matrixProfile)) {
      await this.setMatrixProfile(String(updates.matrixProfile));
    }

    if (updates.input !== undefined && String(updates.input) !== String(caps.input.selected)) {
      await this.setInputSource(String(updates.input));
    }

    return this.getDspCapabilities();
  }

  async setToggle(name, value) {
    const key = String(name || '').toLowerCase();
    if (key === 'repeat') {
      const v = Math.max(0, Math.min(2, parseInt(value, 10) || 0));
      await this.sendCommand('SetRepeat', { value: v });
    } else if (key === 'random' || key === 'shuffle') {
      await this.sendCommand('SetRandom', { value: value ? 1 : 0 });
    } else if (key === 'adaptive' || key === 'adaptivegain') {
      await this.sendCommand('SetAdaptiveVolume', { value: value ? 1 : 0 });
    } else if (key === 'invert' || key === 'polarity') {
      await this.sendCommand('SetInvert', { value: value ? 1 : 0 });
    } else if (key === 'convolution') {
      await this.sendCommand('SetConvolution', { value: value ? 1 : 0 });
    } else {
      throw new Error(`Unsupported toggle: ${name}`);
    }
    return this.getEngineState();
  }

  async setInputSource(inputName) {
    const name = String(inputName || '').trim();
    if (!name || name === '__playlist__') {
      const doc = await this.sendCommand('SetTransport', { value: 240, arg: '' });
      return { ok: doc.attrs.result !== 'Error', input: '', result: doc.attrs.result || 'OK' };
    }
    // CD input uses transport 2, audio capture inputs use transport 3
    const transportType = /^cd:/i.test(name) ? 2 : 3;
    const doc = await this.sendCommand('SetTransport', { value: transportType, arg: name });
    if (doc.attrs.result === 'Error') {
      throw new Error(doc.text || `Failed to switch input to ${name}`);
    }
    return { ok: true, input: name, result: doc.attrs.result || 'OK' };
  }

  async setMatrixProfile(profileName) {
    const name = String(profileName || '').trim();
    const doc = await this.sendCommand('MatrixSetProfile', { value: name });
    if (doc.attrs.result === 'Error') {
      throw new Error(doc.text || `Failed to apply matrix profile: ${name}`);
    }
    return { ok: true, matrixProfile: name, result: doc.attrs.result || 'OK' };
  }

  async loadConfigurationPreset(presetName) {
    const name = String(presetName || '').trim();
    if (!name) throw new Error('Preset name is required');
    const doc = await this.sendCommand('ConfigurationLoad', { value: name }, 5000);
    if (doc.attrs.result === 'Error') {
      throw new Error(doc.text || `Failed to load preset: ${name}`);
    }
    return { ok: true, preset: name, result: doc.attrs.result || 'OK' };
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

  async _transportViaLms(bridge, act) {
    if (act === 'play') {
      // Check LMS mode so resuming from pause continues from exact timestamp
      const modeRes = await sendLmsJsonRpc(bridge, ['mode', '?']);
      if (modeRes && modeRes._mode === 'pause') {
        await sendLmsJsonRpc(bridge, ['pause', '0']);
      } else {
        await sendLmsJsonRpc(bridge, ['play']);
      }
    } else if (act === 'pause') {
      // Idempotent strict pause (never accidentally unpauses)
      await sendLmsJsonRpc(bridge, ['pause', '1']);
    } else if (act === 'stop') {
      await sendLmsJsonRpc(bridge, ['stop']);
    } else if (act === 'next') {
      await sendLmsJsonRpc(bridge, ['playlist', 'index', '+1']);
    } else if (act === 'previous') {
      await sendLmsJsonRpc(bridge, ['playlist', 'index', '-1']);
    }
    return { ok: true, action: act, via: 'lms', result: 'OK' };
  }

  async transport(action) {
    const map = {
      play: 'Play',
      pause: 'Pause',
      stop: 'Stop',
      previous: 'Previous',
      next: 'Next',
    };
    const act = String(action || '').toLowerCase();
    const tag = map[act];
    if (!tag) {
      throw new Error(`Unsupported transport action: ${action}`);
    }

    const st = this.cachedStatus;
    const currentUri = st?.metadata?.uri || '';
    const liveBridge = parseLmsBridgeUri(currentUri);
    const tracksTotal = st?.tracksTotal || 0;
    const isStopped = !st || st.state === 0;

    // When HQPlayer is fed by LMS HQPlayer Bridge (1-track HTTP stream),
    // route transport through LMS JSON-RPC so Next/Prev/Pause/Play stay 100% in sync.
    const playlistBridge = Array.isArray(this.cachedPlaylist)
      ? this.cachedPlaylist.map((p) => parseLmsBridgeUri(p?.uri || '')).find(Boolean) || null
      : null;
    if (playlistBridge) this._recordLmsBridge(playlistBridge, this.host);
    const rememberedBridge = this.lastLmsBridge || this.lmsBridgeByHost.get(this.host) || playlistBridge || null;
    const activeBridge =
      liveBridge
        ? liveBridge
        : (isStopped && (tracksTotal <= 1 || !!playlistBridge) && rememberedBridge)
          ? rememberedBridge
          : null;

    if (activeBridge) {
      try {
        return await this._transportViaLms(activeBridge, act);
      } catch (err) {
        this.emit('error_log', `LMS bridge transport fallback (${act}): ${err.message}`);
      }
    }

    // Native HQPlayer TCP 4321 transport with idempotency & safety guards
    if (act === 'pause' && (st?.state === 1 || st?.state === 0)) {
      return { ok: true, action: act, via: 'hqplayer', result: 'OK' };
    }
    if (act === 'play' && st?.state === 2) {
      return { ok: true, action: act, via: 'hqplayer', result: 'OK' };
    }
    if ((act === 'next' || act === 'previous') && tracksTotal <= 1 && /^https?:\/\//i.test(currentUri)) {
      return {
        ok: false,
        action: act,
        via: 'hqplayer',
        result: 'Error',
        error: 'External stream has only 1 track in HQPlayer queue; switch tracks in the source app',
      };
    }

    const doc = await this.sendCommand(tag, null, 8000);
    const ok = doc.attrs.result !== 'Error';
    return {
      ok,
      action: act,
      via: 'hqplayer',
      result: doc.attrs.result || 'OK',
      error: ok ? undefined : (doc.text || `HQPlayer rejected <${tag}/>`),
    };
  }

  async jumpToTrack(index, sourceHint = '') {
    const idx = Number(index);
    if (!Number.isInteger(idx) || idx < 0) {
      throw new Error('Invalid track index');
    }

    const wantLms = String(sourceHint || '').toLowerCase() === 'lms';
    const bridge = await this.resolveLmsBridgeForCurrentHost();
    const isLiveLms = !!parseLmsBridgeUri(this.cachedStatus?.metadata?.uri || '');
    if (bridge && (wantLms || isLiveLms || (this.cachedStatus?.tracksTotal || 0) <= 1)) {
      const powerRes = await sendLmsJsonRpc(bridge, ['power', '?'], 2500);
      if (String(powerRes?._power) === '0' || powerRes?._power === 0) {
        await sendLmsJsonRpc(bridge, ['power', '1'], 2500);
      }
      await sendLmsJsonRpc(bridge, ['playlist', 'index', String(idx)], 4000);
      return { ok: true, index: idx, via: 'lms', result: 'OK' };
    }

    // Native HQPlayer TCP 4321 multi-track playlist jump
    const doc = await this.sendCommand('SelectTrack', { index: idx }, 8000);
    const ok = doc.attrs.result !== 'Error';
    if (ok && this.cachedStatus?.state !== 2) {
      await this.sendCommand('Play', null, 8000).catch(() => {});
    }
    return {
      ok,
      index: idx,
      via: 'hqplayer',
      result: doc.attrs.result || 'OK',
      error: ok ? undefined : (doc.text || `HQPlayer rejected <SelectTrack index="${idx}"/>`),
    };
  }

  async seek(seconds) {
    const sec = Number(seconds);
    if (!Number.isFinite(sec) || sec < 0) {
      throw new Error('Invalid seek position');
    }
    const targetSec = Math.max(0, Math.round(sec));

    const bridge = await this.resolveLmsBridgeForCurrentHost();
    const isLiveLms = !!parseLmsBridgeUri(this.cachedStatus?.metadata?.uri || '');
    if (bridge && (isLiveLms || (this.cachedStatus?.tracksTotal || 0) <= 1)) {
      const enrichedSong = this.getEnrichedStatus()?.metadata?.song || '';
      await sendLmsJsonRpc(bridge, ['time', String(targetSec)], 4000);
      this.lmsSeekAnchor = {
        targetSec,
        song: isPlaceholderTitle(enrichedSong) ? '' : enrichedSong,
        ts: Date.now(),
      };
      return { ok: true, seconds: targetSec, via: 'lms', result: 'OK' };
    }

    const doc = await this.sendCommand('Seek', { position: targetSec }, 8000);
    const ok = doc.attrs.result !== 'Error';
    return {
      ok,
      seconds: targetSec,
      via: 'hqplayer',
      result: doc.attrs.result || 'OK',
      error: ok ? undefined : (doc.text || `HQPlayer rejected <Seek position="${targetSec}"/>`),
    };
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
  enrichStatusTiming,
  normalizePlaylist,
  normalizeEngineState,
  formatRateLabel,
  parseLmsBridgeUri,
  isPlaceholderTitle,
  isPlaceholderCoverUrl,
  buildLmsCoverUrl,
  extractLmsCurrentTrack,
  buildLmsThumbPath,
  normalizeLmsPlaylist,
};

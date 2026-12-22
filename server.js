'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { URL } = require('url');
const {
  HQPlayerControl,
  parseLmsBridgeUri,
  isPlaceholderTitle,
  isPlaceholderCoverUrl,
} = require('./lib/hqplayer-control');
const { HQPlayerMeter } = require('./lib/hqplayer-meter');
const { discoverHQPlayerServers } = require('./lib/hqplayer-discovery');

const PORT = parseInt(process.env.PORT || '8089', 10);
const BIND_HOST = process.env.BIND_HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

const rawEnvHost = (process.env.HQP_HOST || '').trim();
const isAutoEnv = !rawEnvHost || rawEnvHost.toLowerCase() === 'auto';

const config = {
  mode: isAutoEnv ? 'auto' : 'manual',
  host: isAutoEnv ? '' : rawEnvHost,
  controlPort: parseInt(process.env.HQP_CONTROL_PORT || '4321', 10),
  meterPort: parseInt(process.env.HQP_METER_PORT || '4322', 10),
  webPort: parseInt(process.env.HQP_WEB_PORT || '8088', 10),
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

const control = new HQPlayerControl({
  host: config.host || '127.0.0.1',
  controlPort: config.controlPort,
  webPort: config.webPort,
});
const meter = new HQPlayerMeter({ host: config.host || '127.0.0.1', port: config.meterPort });

const sseClients = new Set();
let pollTimer = null;
let lastTrackKey = '';
let playlistRefreshPromise = null;
let lastPlaylistPayload = null;
let lastLmsCheckTs = 0;
let lmsCheckInFlight = false;
let isPolling = false;

const MAX_THUMB_CACHE = 200;
const thumbCache = new Map(); // key -> { ctype, buf }

function getTrackKey(st) {
  if (!st) return '';
  return [
    st.state === 0 ? 0 : 1,
    st.track || 0,
    st.trackSerial || 0,
    st.transportSerial || 0,
    st.metadata?.uri || '',
    st.metadata?.song || '',
    st.metadata?.album || '',
  ].join('|');
}

function extractEmbeddedPictureBuffer(pictureStr) {
  if (!pictureStr || typeof pictureStr !== 'string') return null;
  const clean = pictureStr.trim();
  if (clean.length < 32) return null;
  let ctype = '';
  if (clean.startsWith('/9j/')) ctype = 'image/jpeg';
  else if (clean.startsWith('iVBOR')) ctype = 'image/png';
  else if (clean.startsWith('R0lGOD')) ctype = 'image/gif';
  else if (clean.startsWith('UklGR')) ctype = 'image/webp';
  else return null;
  try {
    const buf = Buffer.from(clean, 'base64');
    return buf.length > 32 ? { ctype, buf } : null;
  } catch {
    return null;
  }
}

function sanitizeHqpItemForClient(item, idxFallback) {
  const hasEmbedded = !!extractEmbeddedPictureBuffer(item.picture);
  const rawPicUrl = !hasEmbedded ? extractItemCoverUrl(item) : '';
  const safeCover = item.cover && !isPlaceholderCoverUrl(item.cover) ? item.cover : '';
  const safePicUrl = rawPicUrl && !isPlaceholderCoverUrl(rawPicUrl) ? rawPicUrl : '';
  return {
    index: item.index,
    displayNumber: item.index || idxFallback + 1,
    song: item.song || '',
    artist: item.artist || '',
    album: item.album || '',
    year: item.year || '',
    length: item.length || 0,
    cover: safeCover || safePicUrl || '',
    hasEmbeddedPicture: hasEmbedded,
    thumbPath: '',
    thumbUrl: hasEmbedded
      ? `/api/hqp-thumb?i=${encodeURIComponent(item.index)}&h=${encodeURIComponent(config.host || '')}`
      : '',
    uri: item.uri || '',
  };
}

function buildPlaylistPayload(hqpItems, lmsData) {
  const safeHqp = Array.isArray(hqpItems) ? hqpItems : [];
  const lightHqp = safeHqp.map((item, i) => sanitizeHqpItemForClient(item, i));
  if (lmsData && lmsData.source === 'lms') {
    return {
      ...lmsData,
      hqplayerItems: lightHqp,
    };
  }
  return {
    source: 'hqplayer',
    playerName: control.cachedInfo?.name || 'HQPlayer',
    playerId: '',
    lmsOrigin: '',
    activeIndex: -1,
    totalTracks: lightHqp.length,
    timestamp: 0,
    offset: 0,
    items: lightHqp,
    hqplayerItems: lightHqp,
  };
}

function refreshPlaylistNow() {
  if (playlistRefreshPromise) return playlistRefreshPromise;
  playlistRefreshPromise = (async () => {
    const hqpItems = await control.getPlaylist();
    const lmsData = await control.getLmsPlaylist().catch(() => null);
    const payload = buildPlaylistPayload(hqpItems, lmsData);
    lastPlaylistPayload = payload;
    broadcast('playlist', payload);
    if (control.cachedStatus) {
      broadcast('status', control.getEnrichedStatus(control.cachedStatus));
    }
    return payload;
  })().finally(() => {
    playlistRefreshPromise = null;
  });
  return playlistRefreshPromise;
}

// LAN auto-discovery state
let discoveredServers = [];
let discoveryInFlight = null;
let lastDiscoveryTs = 0;
let disconnectedSince = 0;

function broadcast(event, data) {
  if (sseClients.size === 0) return;
  const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function broadcastServers() {
  broadcast('servers', {
    scanning: !!discoveryInFlight,
    servers: discoveredServers,
    ts: lastDiscoveryTs,
  });
}

function applyActiveTarget({ startIfClients = true } = {}) {
  if (!config.host) return;
  lastPlaylistPayload = null;
  lastTrackKey = '';
  lastLmsCheckTs = 0;
  control.updateTarget(config);
  meter.updateTarget({ host: config.host, port: config.meterPort });
  broadcast('config', config);
  // Immediately clear stale playlist (e.g. previous HQPE LMS queue) when switching servers
  broadcast('playlist', buildPlaylistPayload([], null));
  if (startIfClients && sseClients.size > 0) {
    control.start();
    meter.start();
  }
}

async function runDiscovery({ force = false, autoSelect = false } = {}) {
  const now = Date.now();
  if (discoveryInFlight) return discoveryInFlight;
  if (!force && discoveredServers.length > 0 && now - lastDiscoveryTs < 10000) {
    if (autoSelect && config.mode === 'auto' && !config.host && discoveredServers[0]) {
      selectServerFromDiscovery(discoveredServers[0]);
    }
    return discoveredServers;
  }

  discoveryInFlight = (async () => {
    broadcastServers();
    try {
      const extraHosts = config.host ? [config.host] : [];
      const found = await discoverHQPlayerServers({
        controlPort: config.controlPort,
        extraHosts,
      });
      discoveredServers = found;
      lastDiscoveryTs = Date.now();

      if (autoSelect && config.mode === 'auto' && found.length > 0) {
        const currentValid = config.host && found.some((s) => s.host === config.host && s.controlPort === config.controlPort);
        if (!config.host || (!control.connected && !currentValid)) {
          selectServerFromDiscovery(found[0]);
        }
      }
      return discoveredServers;
    } finally {
      discoveryInFlight = null;
      broadcastServers();
    }
  })();

  return discoveryInFlight;
}

function selectServerFromDiscovery(srv) {
  if (!srv || !srv.host) return;
  const changed =
    config.host !== srv.host ||
    config.controlPort !== srv.controlPort ||
    config.meterPort !== srv.meterPort;
  config.host = srv.host;
  config.controlPort = srv.controlPort || 4321;
  config.meterPort = srv.meterPort || 4322;
  config.webPort = srv.webPort || 8088;
  if (changed) {
    applyActiveTarget({ startIfClients: true });
  } else {
    broadcast('config', config);
  }
}

control.on('connection', async (info) => {
  broadcast('connection', info);
  if (info.connected) {
    disconnectedSince = 0;
    try {
      const [serverInfo, volumeRange, status, hqpPlaylist, engineState] = await Promise.all([
        control.getInfo(),
        control.getVolumeRange(),
        control.getStatus(),
        control.getPlaylist(),
        control.getEngineState().catch(() => null),
      ]);
      lastTrackKey = getTrackKey(status);
      broadcast('info', serverInfo);
      broadcast('volumeRange', volumeRange);
      broadcast('status', control.getEnrichedStatus(status));
      if (engineState) broadcast('engineState', engineState);

      // Resolve LMS playlist after status has populated cachedStatus & LMS bridge info
      const lmsData = await control.getLmsPlaylist().catch(() => null);
      const playlistPayload = buildPlaylistPayload(hqpPlaylist, lmsData);
      lastPlaylistPayload = playlistPayload;
      broadcast('playlist', playlistPayload);
      if (lmsData) {
        broadcast('status', control.getEnrichedStatus(status));
      }
    } catch (err) {
      broadcast('notice', { level: 'warn', message: err.message });
    }
  } else if (!disconnectedSince) {
    disconnectedSince = Date.now();
  }
});

control.on('status', (status) => {
  broadcast('status', control.getEnrichedStatus(status));
  // Automatically refresh playlist & volume range on any track, URI, song, or transport change
  const nextKey = getTrackKey(status);
  if (nextKey !== lastTrackKey) {
    lastTrackKey = nextKey;
    refreshPlaylistNow().catch(() => {});
    control.getVolumeRange().then((vr) => broadcast('volumeRange', vr)).catch(() => {});
  }
});

meter.on('meter', (frame) => {
  broadcast('meter', frame);
});

function startActivePolling() {
  if (pollTimer) return;
  if (config.host) {
    control.start();
    meter.start();
  }
  if (config.mode === 'auto' && (!config.host || discoveredServers.length === 0)) {
    runDiscovery({ force: false, autoSelect: true }).catch(() => {});
  }

  pollTimer = setInterval(async () => {
    if (sseClients.size === 0) return;

    // Auto-recover if HQPlayer changed DHCP IP while in auto mode
    if (
      config.mode === 'auto' &&
      !control.connected &&
      !discoveryInFlight &&
      Date.now() - lastDiscoveryTs > 30000 &&
      (!config.host || (disconnectedSince && Date.now() - disconnectedSince > 15000))
    ) {
      runDiscovery({ force: true, autoSelect: true }).catch(() => {});
      return;
    }

    // Adaptive LMS metadata & playlist change detection:
    // - 1.2s fast retry while HQPlayer still shows placeholder metadata ("Loading...")
    // - 2.5s sync for remote streams (SpotOn/Spotify/Radio where tracks can advance in-place)
    // - 6s lightweight check for regular LMS queues (captures external LMS UI edits)
    const isLmsActive =
      lastPlaylistPayload?.source === 'lms' ||
      control.lmsBridgeByHost.has(config.host) ||
      !!parseLmsBridgeUri(control.cachedStatus?.metadata?.uri || '');
    const stNow = control.cachedStatus;
    const isActivePlay = !!stNow && stNow.state !== 0;
    const enrichedNow = stNow ? control.getEnrichedStatus(stNow) : null;
    const metaUnresolved = isActivePlay && isPlaceholderTitle(enrichedNow?.metadata?.song || '');
    const isRemoteLms = !!(control.cachedLmsTiming?.isRemote || control.cachedLmsPlaylist?.isRemote);
    const lmsCheckInterval = metaUnresolved ? 1200 : (isActivePlay && isRemoteLms) ? 2500 : 6000;

    if (
      control.connected &&
      !lmsCheckInFlight &&
      isLmsActive &&
      Date.now() - lastLmsCheckTs >= lmsCheckInterval
    ) {
      lastLmsCheckTs = Date.now();
      lmsCheckInFlight = true;
      control
        .getLmsPlaylistSummary()
        .then((sum) => {
          if (!sum) return;
          const prev = lastPlaylistPayload;
          const prevTrack = prev?.currentTrack || null;
          const nextTrack = sum.currentTrack || null;
          const trackMetaChanged =
            (nextTrack?.song || '') !== (prevTrack?.song || '') ||
            (nextTrack?.artist || '') !== (prevTrack?.artist || '') ||
            (nextTrack?.album || '') !== (prevTrack?.album || '') ||
            (nextTrack?.coverKey || '') !== (prevTrack?.coverKey || '') ||
            (nextTrack?.length || 0) !== (prevTrack?.length || 0);

          if (
            !prev ||
            prev.source !== 'lms' ||
            sum.timestamp !== prev.timestamp ||
            sum.activeIndex !== prev.activeIndex ||
            sum.totalTracks !== prev.totalTracks ||
            trackMetaChanged
          ) {
            return refreshPlaylistNow();
          }
          if (control.cachedStatus) {
            broadcast('status', control.getEnrichedStatus(control.cachedStatus));
          }
        })
        .catch(() => {})
        .finally(() => {
          lmsCheckInFlight = false;
        });
    }

    if (isPolling || !control.connected) return;
    // HQPlayer pushes <Status> at ~5 Hz while active; only poll if no push arrived in >650ms
    if (Date.now() - control.lastStatusTs < 650) return;
    isPolling = true;
    try {
      await control.getStatus();
    } catch {
      // Handled by socket reconnect
    } finally {
      isPolling = false;
    }
  }, 450);
}

function stopActivePollingIfIdle() {
  if (sseClients.size > 0) return;
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
  meter.stop();
  control.stop();
}

function sendJson(res, statusCode, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 32 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        req.destroy();
        reject(new Error('Request body too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) return resolve({});
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8')));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function proxyUrlImage(targetUrl, res, redirectsLeft = 4, { rejectPlaceholder = false } = {}) {
  return new Promise((resolve) => {
    if (rejectPlaceholder && isPlaceholderCoverUrl(targetUrl)) {
      resolve(false);
      return;
    }
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch {
      resolve(false);
      return;
    }
    const client = parsed.protocol === 'https:' ? https : http;
    const req = client.get(
      parsed,
      {
        timeout: 5000,
        headers: { 'User-Agent': 'HQPlayer-Web-Client/1.2' },
      },
      (upstream) => {
        // Follow HTTP 301/302/303/307/308 redirects (HQPlayer /cover/current & LMS /music/current/cover.jpg)
        if (
          redirectsLeft > 0 &&
          [301, 302, 303, 307, 308].includes(upstream.statusCode) &&
          upstream.headers.location
        ) {
          upstream.resume();
          let nextUrl;
          try {
            nextUrl = new URL(upstream.headers.location, parsed).toString();
          } catch {
            resolve(false);
            return;
          }
          if (rejectPlaceholder && isPlaceholderCoverUrl(nextUrl)) {
            resolve(false);
            return;
          }
          proxyUrlImage(nextUrl, res, redirectsLeft - 1, { rejectPlaceholder }).then(resolve);
          return;
        }

        if (upstream.statusCode !== 200) {
          upstream.resume();
          resolve(false);
          return;
        }
        const ctype = String(upstream.headers['content-type'] || 'image/jpeg').trim();
        if (/^(?:text\/|application\/(?:json|xml|javascript))/i.test(ctype)) {
          upstream.resume();
          resolve(false);
          return;
        }
        const chunks = [];
        let total = 0;
        upstream.on('data', (c) => {
          total += c.length;
          if (total < 10 * 1024 * 1024) chunks.push(c);
        });
        upstream.on('end', () => {
          if (total === 0) {
            resolve(false);
            return;
          }
          const buf = Buffer.concat(chunks);
          res.writeHead(200, {
            'Content-Type': ctype,
            'Content-Length': buf.length,
            'Cache-Control': 'no-store, no-cache, must-revalidate',
          });
          res.end(buf);
          resolve(true);
        });
      }
    );
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

function findMatchingPlaylistItem(status, playlist) {
  if (!Array.isArray(playlist) || playlist.length === 0) return null;
  const stUri = status?.metadata?.uri || '';
  const stSong = status?.metadata?.song || '';
  const idx = status?.track || 1;

  if (stUri) {
    const byUri = playlist.find((p) => p.uri === stUri);
    if (byUri) return byUri;
  }

  const byIdx = playlist.find((p) => p.index === idx);
  if (byIdx) {
    // Reject stale cached item whose URI or song belongs to a previous track
    const uriMatches = !stUri || !byIdx.uri || byIdx.uri === stUri;
    const songMatches = !stSong || !byIdx.song || byIdx.song === stSong;
    if (uriMatches && songMatches) return byIdx;
  }
  return null;
}

function extractItemCoverUrl(item) {
  if (!item) return '';
  if (item.cover && /^https?:\/\//i.test(item.cover)) return item.cover;
  if (item.picture) {
    try {
      const decoded = Buffer.from(item.picture, 'base64').toString('utf8').trim();
      if (/^https?:\/\//i.test(decoded)) return decoded;
    } catch {
      // ignore non-URL base64 picture data
    }
  }
  return '';
}

async function handleCoverProxy(res) {
  let status = control.cachedStatus;
  const stUri = status?.metadata?.uri || '';
  const lms =
    parseLmsBridgeUri(stUri) ||
    (!stUri && (status?.tracksTotal || 0) <= 1 && lastPlaylistPayload?.source === 'lms'
      ? control.lastLmsBridge
      : null);

  // 1. When playing via LMS HQPlayer Bridge, query LMS's authoritative current artwork FIRST.
  //    (HQPlayer's PlaylistItem.cover is frozen at stream start and often holds LMS's generic
  //    /html/images/cover.png placeholder during SpotOn / Spotify Connect / remote streaming.)
  if (lms) {
    const lmsCoverUrl = `${lms.origin}/music/current/cover.jpg?player=${encodeURIComponent(lms.playerId)}`;
    const okCurrent = await proxyUrlImage(lmsCoverUrl, res, 4, { rejectPlaceholder: true });
    if (okCurrent) return;

    let cachedLmsArt = control.getLmsCurrentCoverUrl();
    if (!cachedLmsArt) {
      await control.getLmsPlaylistSummary().catch(() => null);
      cachedLmsArt = control.getLmsCurrentCoverUrl();
    }
    if (cachedLmsArt) {
      const okArt = await proxyUrlImage(cachedLmsArt, res, 4, { rejectPlaceholder: true });
      if (okArt) return;
    }
  }

  let item = findMatchingPlaylistItem(status, control.cachedPlaylist);

  // If cachedPlaylist is stale after a track change, force-refresh PlaylistGet before serving cover
  if (status && status.state !== 0 && !item && control.connected) {
    await refreshPlaylistNow().catch(() => {});
    status = control.cachedStatus;
    item = findMatchingPlaylistItem(status, control.cachedPlaylist);

    // HQPlayer occasionally updates PlaylistGet ~100-200ms after Status on network streams
    if (!item) {
      await new Promise((r) => setTimeout(r, 220));
      await refreshPlaylistNow().catch(() => {});
      status = control.cachedStatus;
      item = findMatchingPlaylistItem(status, control.cachedPlaylist);
    }
  }

  // 2. Try matched playlist item's direct high-res cover URL (skip generic LMS placeholders)
  const directCover = extractItemCoverUrl(item);
  if (directCover && !isPlaceholderCoverUrl(directCover)) {
    const ok = await proxyUrlImage(directCover, res, 4, { rejectPlaceholder: true });
    if (ok) return;
  }

  // 2b. Try matched playlist item's embedded base64 JPEG/PNG cover (HQPlayer Desktop local files)
  const embedded = extractEmbeddedPictureBuffer(item?.picture);
  if (embedded) {
    res.writeHead(200, {
      'Content-Type': embedded.ctype,
      'Content-Length': embedded.buf.length,
      'Cache-Control': 'no-store, no-cache, must-revalidate',
    });
    res.end(embedded.buf);
    return;
  }

  // 3. Fallback to HQPlayer Embedded's built-in /cover/current (skip generic LMS placeholders)
  if (config.host) {
    const hqpCoverUrl = `http://${config.host}:${config.webPort}/cover/current`;
    const ok = await proxyUrlImage(hqpCoverUrl, res, 4, { rejectPlaceholder: true });
    if (ok) return;
  }

  res.writeHead(404, {
    'Content-Type': 'text/plain',
    'Cache-Control': 'no-store',
  });
  res.end('No cover available');
}

function fetchBufferWithRedirects(targetUrl, redirectsLeft = 2, maxBytes = 1024 * 1024) {
  return new Promise((resolve) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch {
      resolve(null);
      return;
    }
    const client = parsed.protocol === 'https:' ? https : http;
    const req = client.get(parsed, { timeout: 3000 }, (upstream) => {
      if (
        redirectsLeft > 0 &&
        [301, 302, 303, 307, 308].includes(upstream.statusCode) &&
        upstream.headers.location
      ) {
        upstream.resume();
        let nextUrl;
        try {
          nextUrl = new URL(upstream.headers.location, parsed).toString();
        } catch {
          resolve(null);
          return;
        }
        fetchBufferWithRedirects(nextUrl, redirectsLeft - 1, maxBytes).then(resolve);
        return;
      }
      if (upstream.statusCode !== 200) {
        upstream.resume();
        resolve(null);
        return;
      }
      const ctype = upstream.headers['content-type'] || 'image/jpeg';
      const chunks = [];
      let total = 0;
      upstream.on('data', (c) => {
        total += c.length;
        if (total <= maxBytes) chunks.push(c);
      });
      upstream.on('end', () => {
        if (total === 0 || total > maxBytes) {
          resolve(null);
          return;
        }
        resolve({ ctype, buf: Buffer.concat(chunks) });
      });
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(null);
    });
    req.on('error', () => resolve(null));
  });
}

async function handleThumbProxy(urlObj, res) {
  const origin = (urlObj.searchParams.get('origin') || '').trim();
  const relPath = (urlObj.searchParams.get('p') || '').trim();

  // Strict SSRF whitelist: only allow active/known LMS server origins and image paths
  if (
    !origin ||
    !control.isAllowedLmsOrigin(origin) ||
    !relPath ||
    !(relPath.startsWith('/imageproxy/') || relPath.startsWith('/music/')) ||
    relPath.includes('..') ||
    /[\r\n]/.test(relPath)
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
    res.end('Forbidden thumbnail source');
    return;
  }

  const cacheKey = `${origin}${relPath}`;
  const cached = thumbCache.get(cacheKey);
  if (cached) {
    // Refresh LRU position
    thumbCache.delete(cacheKey);
    thumbCache.set(cacheKey, cached);
    res.writeHead(200, {
      'Content-Type': cached.ctype,
      'Content-Length': cached.buf.length,
      'Cache-Control': 'public, max-age=86400',
    });
    res.end(cached.buf);
    return;
  }

  const fetched = await fetchBufferWithRedirects(cacheKey, 2, 1024 * 1024);
  if (!fetched) {
    res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-cache' });
    res.end('Thumbnail not found');
    return;
  }

  thumbCache.set(cacheKey, fetched);
  if (thumbCache.size > MAX_THUMB_CACHE) {
    const oldestKey = thumbCache.keys().next().value;
    thumbCache.delete(oldestKey);
  }

  res.writeHead(200, {
    'Content-Type': fetched.ctype,
    'Content-Length': fetched.buf.length,
    'Cache-Control': 'public, max-age=86400',
  });
  res.end(fetched.buf);
}

function serveStatic(pathname, res) {
  const rel = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  const fullPath = path.resolve(PUBLIC_DIR, rel);
  if (!fullPath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }
  fs.readFile(fullPath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store, no-cache, must-revalidate, max-age=0',
      Pragma: 'no-cache',
      Expires: '0',
    });
    res.end(data);
  });
}

async function handleRequest(req, res) {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const { pathname } = urlObj;

  try {
    // SSE real-time stream
    if (req.method === 'GET' && pathname === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
        'X-Accel-Buffering': 'no',
      });
      res.write(': connected\n\n');
      sseClients.add(res);
      startActivePolling();

      // Send immediately cached state to the new client
      const sendToOne = (ev, data) => {
        if (data !== null && data !== undefined) {
          res.write(`event: ${ev}\ndata: ${JSON.stringify(data)}\n\n`);
        }
      };
      sendToOne('config', config);
      sendToOne('servers', {
        scanning: !!discoveryInFlight,
        servers: discoveredServers,
        ts: lastDiscoveryTs,
      });
      sendToOne('connection', { connected: control.connected, host: config.host, port: config.controlPort });
      if (control.cachedInfo) sendToOne('info', control.cachedInfo);
      if (control.cachedVolumeRange) sendToOne('volumeRange', control.cachedVolumeRange);
      if (control.cachedStatus) sendToOne('status', control.getEnrichedStatus(control.cachedStatus));
      if (lastPlaylistPayload) {
        sendToOne('playlist', lastPlaylistPayload);
      } else if (control.cachedPlaylist) {
        sendToOne('playlist', buildPlaylistPayload(control.cachedPlaylist, control.cachedLmsPlaylist));
      }
      if (control.cachedEngineState) sendToOne('engineState', control.cachedEngineState);

      // Trigger fresh snapshot if already connected
      if (control.connected) {
        Promise.all([
          control.cachedInfo ? Promise.resolve(control.cachedInfo) : control.getInfo(),
          control.getVolumeRange(),
          control.getStatus(),
          control.getPlaylist(),
          control.getEngineState().catch(() => null),
        ])
          .then(async ([info, vr, st, hqpPl, es]) => {
            sendToOne('info', info);
            sendToOne('volumeRange', vr);
            sendToOne('status', control.getEnrichedStatus(st));
            if (es) sendToOne('engineState', es);
            const lmsData = await control.getLmsPlaylist().catch(() => null);
            const plPayload = buildPlaylistPayload(hqpPl, lmsData);
            lastPlaylistPayload = plPayload;
            sendToOne('playlist', plPayload);
            if (lmsData) sendToOne('status', control.getEnrichedStatus(st));
          })
          .catch(() => {});
      }

      const heartbeat = setInterval(() => {
        try {
          res.write(': ping\n\n');
        } catch {
          clearInterval(heartbeat);
        }
      }, 15000);

      req.on('close', () => {
        clearInterval(heartbeat);
        sseClients.delete(res);
        setTimeout(stopActivePollingIfIdle, 3000);
      });
      return;
    }

    // Cover image proxy
    if (req.method === 'GET' && pathname === '/api/cover') {
      await handleCoverProxy(res);
      return;
    }

    // LMS playlist thumbnail proxy (whitelisted LMS origins + LRU cached)
    if (req.method === 'GET' && pathname === '/api/thumb') {
      await handleThumbProxy(urlObj, res);
      return;
    }

    // Native HQPlayer Desktop embedded local-file thumbnail endpoint
    if (req.method === 'GET' && pathname === '/api/hqp-thumb') {
      const idx = parseInt(urlObj.searchParams.get('i') || '0', 10);
      const item = control.cachedPlaylist.find((p) => p.index === idx);
      const embedded = extractEmbeddedPictureBuffer(item?.picture);
      if (embedded) {
        res.writeHead(200, {
          'Content-Type': embedded.ctype,
          'Content-Length': embedded.buf.length,
          'Cache-Control': 'public, max-age=3600',
        });
        res.end(embedded.buf);
        return;
      }
      res.writeHead(404, { 'Content-Type': 'text/plain', 'Cache-Control': 'no-store' });
      res.end('No embedded thumbnail');
      return;
    }

    // Playlist preview API (auto-resolves LMS queue when source is LMS)
    if (req.method === 'GET' && pathname === '/api/playlist') {
      const refresh = urlObj.searchParams.get('refresh') === '1';
      const playlist = refresh || !lastPlaylistPayload
        ? await refreshPlaylistNow()
        : lastPlaylistPayload;
      sendJson(res, 200, { ok: true, playlist });
      return;
    }

    // Click-to-play track jump API (LMS JSON-RPC or native HQPlayer playlist)
    if (req.method === 'POST' && pathname === '/api/playlist/play') {
      const body = await readJsonBody(req);
      const idx = Number(body.index);
      if (!Number.isInteger(idx) || idx < 0) {
        sendJson(res, 400, { ok: false, error: 'Invalid track index' });
        return;
      }
      const result = await control.jumpToTrack(idx, body.source || '');
      if (result.ok && control.connected) {
        const syncNow = () => {
          control.getStatus().catch(() => {});
          refreshPlaylistNow().catch(() => {});
        };
        setTimeout(syncNow, 150);
        setTimeout(syncNow, 650);
        setTimeout(syncNow, 1400);
      }
      sendJson(res, 200, result);
      return;
    }

    // Snapshot status API (useful for healthcheck & tests)
    if (req.method === 'GET' && pathname === '/api/status') {
      control.start();
      const [info, volumeRange, status, playlist] = await Promise.all([
        control.cachedInfo ? Promise.resolve(control.cachedInfo) : control.getInfo(),
        control.getVolumeRange(),
        control.getStatus(),
        control.getPlaylist(),
      ]);
      if (
        parseLmsBridgeUri(status?.metadata?.uri || '') &&
        (!control.cachedLmsPlaylist || isPlaceholderTitle(control.getEnrichedStatus(status)?.metadata?.song || ''))
      ) {
        await control.getLmsPlaylist().catch(() => null);
      }
      sendJson(res, 200, { ok: true, config, info, volumeRange, status: control.getEnrichedStatus(status), playlist });
      if (sseClients.size === 0) setTimeout(stopActivePollingIfIdle, 2000);
      return;
    }

    // Volume control API
    if (req.method === 'POST' && pathname === '/api/volume') {
      const body = await readJsonBody(req);
      const requested = Number(body.volume);
      if (!Number.isFinite(requested)) {
        sendJson(res, 400, { ok: false, error: 'Invalid numeric volume' });
        return;
      }
      // Ensure volume range is loaded before clamping
      if (!control.connected) {
        await control.ensureConnected();
        await control.getVolumeRange();
      }
      const result = await control.setVolume(requested);
      sendJson(res, 200, { ...result, range: control.cachedVolumeRange });
      return;
    }

    // Transport control API
    if (req.method === 'POST' && pathname === '/api/control') {
      const body = await readJsonBody(req);
      const result = await control.transport(body.action);
      if (result.ok && control.connected) {
        // Trigger immediate status & playlist sync so track/play state & cover update fast
        const syncNow = () => {
          control.getStatus().catch(() => {});
          refreshPlaylistNow().catch(() => {});
        };
        setTimeout(syncNow, 150);
        if (['next', 'previous', 'play'].includes(String(body.action || '').toLowerCase())) {
          setTimeout(syncNow, 650);
        }
      }
      sendJson(res, 200, result);
      return;
    }

    // Track seek API (LMS JSON-RPC time or native HQPlayer <Seek value="sec"/>)
    if (req.method === 'POST' && pathname === '/api/seek') {
      const body = await readJsonBody(req);
      const sec = Number(body.seconds);
      if (!Number.isFinite(sec) || sec < 0) {
        sendJson(res, 400, { ok: false, error: 'Invalid seek seconds' });
        return;
      }
      const result = await control.seek(sec);
      if (result.ok && control.connected) {
        const syncAfterSeek = () => {
          control.getStatus().catch(() => {});
          if (result.via === 'lms') {
            control
              .getLmsPlaylistSummary()
              .then(() => {
                if (control.cachedStatus) {
                  broadcast('status', control.getEnrichedStatus(control.cachedStatus));
                }
              })
              .catch(() => {});
          }
        };
        setTimeout(syncAfterSeek, 200);
        setTimeout(syncAfterSeek, 850);
      }
      sendJson(res, 200, result);
      return;
    }

    // DSP capabilities & options (native TCP 4321 — works on both Embedded & Desktop)
    if (req.method === 'GET' && pathname === '/api/dsp-options') {
      const options = await control.getDspCapabilities();
      if (options.state) broadcast('engineState', options.state);
      sendJson(res, 200, { ok: true, options });
      return;
    }

    // Update DSP, Input Source & Matrix Profile settings
    if (req.method === 'POST' && pathname === '/api/dsp') {
      const body = await readJsonBody(req);
      const updated = await control.applyNativeDsp(body);
      if (updated.state) broadcast('engineState', updated.state);
      sendJson(res, 200, { ok: true, options: updated });
      return;
    }

    // Toggle Repeat, Shuffle/Random, Adaptive Gain, Polarity Invert, Convolution
    if (req.method === 'POST' && pathname === '/api/toggle') {
      const body = await readJsonBody(req);
      const engineState = await control.setToggle(body.name, body.value);
      broadcast('engineState', engineState);
      sendJson(res, 200, { ok: true, state: engineState });
      return;
    }

    // Load complete configuration preset
    if (req.method === 'POST' && pathname === '/api/preset') {
      const body = await readJsonBody(req);
      await control.loadConfigurationPreset(body.name);
      const updated = await control.getDspCapabilities();
      if (updated.state) broadcast('engineState', updated.state);
      sendJson(res, 200, { ok: true, options: updated });
      return;
    }

    // Discover HQPlayer servers on LAN (SSDP + fast TCP 4321 <GetInfo/>)
    if (req.method === 'GET' && pathname === '/api/discover') {
      const refresh = urlObj.searchParams.get('refresh') === '1';
      const servers = await runDiscovery({ force: refresh, autoSelect: false });
      sendJson(res, 200, {
        ok: true,
        scanning: false,
        servers,
        config,
        ts: lastDiscoveryTs,
      });
      return;
    }

    // Update target HQPlayer mode/host/ports at runtime
    if (req.method === 'POST' && pathname === '/api/settings') {
      const body = await readJsonBody(req);
      const nextMode = body.mode === 'auto' ? 'auto' : body.mode === 'manual' ? 'manual' : config.mode;
      config.mode = nextMode;

      if (body.controlPort) config.controlPort = parseInt(body.controlPort, 10) || 4321;
      if (body.meterPort) config.meterPort = parseInt(body.meterPort, 10) || 4322;
      if (body.webPort) config.webPort = parseInt(body.webPort, 10) || 8088;

      const rawHost = typeof body.host === 'string' ? body.host.trim() : '';
      if (rawHost && /^[A-Za-z0-9._:-]+$/.test(rawHost)) {
        config.host = rawHost;
      } else if (nextMode === 'auto' && !rawHost) {
        config.host = '';
      }

      if (config.mode === 'auto' && !config.host) {
        const found = await runDiscovery({ force: discoveredServers.length === 0, autoSelect: true });
        if (!config.host && found.length > 0) {
          selectServerFromDiscovery(found[0]);
        } else {
          broadcast('config', config);
        }
      } else if (config.host) {
        applyActiveTarget({ startIfClients: true });
      } else {
        broadcast('config', config);
      }

      sendJson(res, 200, { ok: true, config, servers: discoveredServers });
      return;
    }

    // Static assets
    if (req.method === 'GET') {
      serveStatic(pathname, res);
      return;
    }

    sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    sendJson(res, 500, { ok: false, error: err.message || 'Internal error' });
  }
}

function getLanIps() {
  const ips = [];
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const item of list || []) {
      if (item.family === 'IPv4' && !item.internal) ips.push(item.address);
    }
  }
  return ips;
}

const server = http.createServer((req, res) => {
  handleRequest(req, res);
});

if (require.main === module) {
  server.listen(PORT, BIND_HOST, () => {
    console.log(`\nHQPlayer Dynamic Web Client listening on:`);
    console.log(`  Local:   http://localhost:${PORT}/`);
    for (const ip of getLanIps()) {
      console.log(`  Network: http://${ip}:${PORT}/`);
    }
    if (config.mode === 'auto') {
      console.log(`  Target:  AUTO-DISCOVER (control:${config.controlPort}, meter:${config.meterPort}, web:${config.webPort})\n`);
      runDiscovery({ force: true, autoSelect: true })
        .then((servers) => {
          if (servers.length > 0) {
            console.log(`  Discovered ${servers.length} HQPlayer server(s):`);
            for (const s of servers) {
              console.log(`    - ${s.name} (${s.product} ${s.engine}) @ ${s.host}:${s.controlPort} [${s.source}]`);
            }
          } else {
            console.log('  No HQPlayer servers discovered on LAN yet (you can scan again or set IP manually in Settings).');
          }
        })
        .catch(() => {});
    } else {
      console.log(`  Target:  ${config.host} [manual] (control:${config.controlPort}, meter:${config.meterPort}, web:${config.webPort})\n`);
    }
  });
}

module.exports = { server, control, meter, config, runDiscovery };

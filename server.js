'use strict';

const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { URL } = require('url');
const { HQPlayerControl } = require('./lib/hqplayer-control');
const { HQPlayerMeter } = require('./lib/hqplayer-meter');

const PORT = parseInt(process.env.PORT || '8089', 10);
const BIND_HOST = process.env.BIND_HOST || '0.0.0.0';
const PUBLIC_DIR = path.join(__dirname, 'public');

const config = {
  host: process.env.HQP_HOST || '127.0.0.1',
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

const control = new HQPlayerControl(config);
const meter = new HQPlayerMeter({ host: config.host, port: config.meterPort });

const sseClients = new Set();
let pollTimer = null;
let lastTrackSerial = -1;
let lastTransportSerial = -1;
let isPolling = false;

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

control.on('connection', async (info) => {
  broadcast('connection', info);
  if (info.connected) {
    try {
      const [serverInfo, volumeRange, status, playlist] = await Promise.all([
        control.getInfo(),
        control.getVolumeRange(),
        control.getStatus(),
        control.getPlaylist(),
      ]);
      lastTrackSerial = status.trackSerial;
      lastTransportSerial = status.transportSerial;
      broadcast('info', serverInfo);
      broadcast('volumeRange', volumeRange);
      broadcast('status', status);
      broadcast('playlist', playlist);
    } catch (err) {
      broadcast('notice', { level: 'warn', message: err.message });
    }
  }
});

control.on('status', (status) => {
  broadcast('status', status);
  // Automatically refresh playlist & volume range on track or transport changes
  if (status.trackSerial !== lastTrackSerial || status.transportSerial !== lastTransportSerial) {
    lastTrackSerial = status.trackSerial;
    lastTransportSerial = status.transportSerial;
    control.getPlaylist().then((pl) => broadcast('playlist', pl)).catch(() => {});
    control.getVolumeRange().then((vr) => broadcast('volumeRange', vr)).catch(() => {});
  }
});

meter.on('meter', (frame) => {
  broadcast('meter', frame);
});

function startActivePolling() {
  if (pollTimer) return;
  control.start();
  meter.start();

  pollTimer = setInterval(async () => {
    if (sseClients.size === 0 || isPolling || !control.connected) return;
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

function proxyUrlImage(targetUrl, res, redirectsLeft = 4) {
  return new Promise((resolve) => {
    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch {
      resolve(false);
      return;
    }
    const client = parsed.protocol === 'https:' ? https : http;
    const req = client.get(parsed, { timeout: 4000 }, (upstream) => {
      // Follow HTTP 301/302/303/307/308 redirects (HQPlayer /cover/current returns 307)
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
        proxyUrlImage(nextUrl, res, redirectsLeft - 1).then(resolve);
        return;
      }

      if (upstream.statusCode !== 200) {
        upstream.resume();
        resolve(false);
        return;
      }
      const ctype = upstream.headers['content-type'] || 'image/jpeg';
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
          'Cache-Control': 'no-cache',
        });
        res.end(buf);
        resolve(true);
      });
    });
    req.on('timeout', () => {
      req.destroy();
      resolve(false);
    });
    req.on('error', () => resolve(false));
  });
}

async function handleCoverProxy(res) {
  // 1. Try playlist item's direct high-res cover URL first (if present)
  const currentIdx = control.cachedStatus?.track || 1;
  const item =
    control.cachedPlaylist.find((p) => p.index === currentIdx) ||
    control.cachedPlaylist[0];
  if (item && item.cover && /^https?:\/\//i.test(item.cover)) {
    const ok = await proxyUrlImage(item.cover, res);
    if (ok) return;
  }

  // 2. Fallback to HQPlayer Embedded's built-in /cover/current
  const hqpCoverUrl = `http://${config.host}:${config.webPort}/cover/current`;
  const ok = await proxyUrlImage(hqpCoverUrl, res);
  if (ok) return;

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('No cover available');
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
      'Cache-Control': 'no-cache',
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
      sendToOne('connection', { connected: control.connected, host: config.host, port: config.controlPort });
      if (control.cachedInfo) sendToOne('info', control.cachedInfo);
      if (control.cachedVolumeRange) sendToOne('volumeRange', control.cachedVolumeRange);
      if (control.cachedStatus) sendToOne('status', control.cachedStatus);
      if (control.cachedPlaylist) sendToOne('playlist', control.cachedPlaylist);

      // Trigger fresh snapshot if already connected
      if (control.connected) {
        Promise.all([
          control.cachedInfo ? Promise.resolve(control.cachedInfo) : control.getInfo(),
          control.getVolumeRange(),
          control.getStatus(),
          control.getPlaylist(),
        ])
          .then(([info, vr, st, pl]) => {
            sendToOne('info', info);
            sendToOne('volumeRange', vr);
            sendToOne('status', st);
            sendToOne('playlist', pl);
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

    // Snapshot status API (useful for healthcheck & tests)
    if (req.method === 'GET' && pathname === '/api/status') {
      control.start();
      const [info, volumeRange, status, playlist] = await Promise.all([
        control.cachedInfo ? Promise.resolve(control.cachedInfo) : control.getInfo(),
        control.getVolumeRange(),
        control.getStatus(),
        control.getPlaylist(),
      ]);
      sendJson(res, 200, { ok: true, config, info, volumeRange, status, playlist });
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
      sendJson(res, 200, result);
      return;
    }

    // DSP options (read from HQPlayer :8088 main page)
    if (req.method === 'GET' && pathname === '/api/dsp-options') {
      const options = await control.getWebDspOptions();
      sendJson(res, 200, { ok: true, options });
      return;
    }

    // Update DSP settings
    if (req.method === 'POST' && pathname === '/api/dsp') {
      const body = await readJsonBody(req);
      const updated = await control.setWebDsp(body);
      sendJson(res, 200, { ok: true, options: updated });
      return;
    }

    // Update target HQPlayer host/ports at runtime
    if (req.method === 'POST' && pathname === '/api/settings') {
      const body = await readJsonBody(req);
      if (body.host && typeof body.host === 'string' && /^[A-Za-z0-9._-]+$/.test(body.host.trim())) {
        config.host = body.host.trim();
      }
      if (body.controlPort) config.controlPort = parseInt(body.controlPort, 10) || 4321;
      if (body.meterPort) config.meterPort = parseInt(body.meterPort, 10) || 4322;
      if (body.webPort) config.webPort = parseInt(body.webPort, 10) || 8088;

      control.updateTarget(config);
      meter.updateTarget({ host: config.host, port: config.meterPort });
      broadcast('config', config);
      sendJson(res, 200, { ok: true, config });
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
    console.log(`  Target:  ${config.host} (control:${config.controlPort}, meter:${config.meterPort}, web:${config.webPort})\n`);
  });
}

module.exports = { server, control, meter, config };

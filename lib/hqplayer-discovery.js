'use strict';

const dgram = require('dgram');
const net = require('net');
const os = require('os');
const { parseXmlDocument } = require('./xml-parser');

const SSDP_ADDR = '239.255.255.250';
const SSDP_PORT = 1900;
const GET_INFO_XML = '<?xml version="1.0" encoding="UTF-8"?><GetInfo/>';

function parseGetInfoResponse(xmlText) {
  if (!xmlText || typeof xmlText !== 'string') return null;
  const start = xmlText.indexOf('<GetInfo');
  if (start === -1) return null;
  const endSelf = xmlText.indexOf('/>', start);
  const endClose = xmlText.indexOf('</GetInfo>', start);
  let slice = '';
  if (endSelf !== -1 && (endClose === -1 || endSelf < endClose)) {
    slice = xmlText.slice(start, endSelf + 2);
  } else if (endClose !== -1) {
    slice = xmlText.slice(start, endClose + 10);
  } else {
    return null;
  }

  const doc = parseXmlDocument(slice);
  if (!doc || doc.tag !== 'GetInfo') return null;
  const a = doc.attrs || {};
  const product = String(a.product || '');
  const name = String(a.name || '');
  // Verify this is genuinely an HQPlayer / Signalyst control API response
  if (!/hqplayer|signalyst/i.test(`${product} ${name}`) && !a.engine && !a.version) {
    return null;
  }
  return {
    name: name || 'HQPlayer',
    product: product || 'Signalyst HQPlayer',
    engine: String(a.engine || ''),
    version: String(a.version || ''),
    platform: String(a.platform || ''),
  };
}

function probeHQPlayerHost(host, controlPort = 4321, timeoutMs = 300) {
  return new Promise((resolve) => {
    if (!host) {
      resolve(null);
      return;
    }
    const sock = net.createConnection({ host, port: controlPort });
    let buf = '';
    let done = false;

    const finish = (result) => {
      if (done) return;
      done = true;
      try {
        sock.destroy();
      } catch {}
      resolve(result);
    };

    sock.setTimeout(timeoutMs, () => finish(null));
    sock.on('error', () => finish(null));
    sock.on('close', () => finish(null));

    sock.on('connect', () => {
      sock.setTimeout(Math.max(timeoutMs, 900));
      sock.write(GET_INFO_XML);
    });

    sock.on('data', (chunk) => {
      buf += chunk.toString('utf8');
      if (buf.length > 8192) {
        finish(null);
        return;
      }
      const parsed = parseGetInfoResponse(buf);
      if (parsed) {
        finish({
          host,
          controlPort,
          meterPort: controlPort === 4321 ? 4322 : controlPort + 1,
          webPort: 8088,
          ...parsed,
        });
      }
    });
  });
}

function isPrivateLanIpv4(addr) {
  const parts = addr.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return false;
  }
  // 192.168.0.0/16
  if (parts[0] === 192 && parts[1] === 168) return true;
  // 10.0.0.0/8
  if (parts[0] === 10) return true;
  // 172.16.0.0/12
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  return false;
}

function getLocalPrivateSubnets(maxSubnets = 3) {
  const seen = new Set();
  const out = [];
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const item of list || []) {
      if (item.family !== 'IPv4' || item.internal) continue;
      if (!isPrivateLanIpv4(item.address)) continue;
      const prefix = item.address.split('.').slice(0, 3).join('.');
      if (seen.has(prefix)) continue;
      seen.add(prefix);
      out.push({ iface: item.address, prefix });
      if (out.length >= maxSubnets) return out;
    }
  }
  return out;
}

function discoverViaSsdp(timeoutMs = 700) {
  return new Promise((resolve) => {
    const foundIps = new Set();
    const subnets = getLocalPrivateSubnets(4);
    const bindAddrs = subnets.length > 0 ? subnets.map((s) => s.iface) : ['0.0.0.0'];
    const sockets = [];
    const req = Buffer.from(
      'M-SEARCH * HTTP/1.1\r\n' +
        `HOST: ${SSDP_ADDR}:${SSDP_PORT}\r\n` +
        'MAN: "ssdp:discover"\r\n' +
        'MX: 1\r\n' +
        'ST: ssdp:all\r\n\r\n'
    );

    const finish = () => {
      for (const s of sockets) {
        try {
          s.close();
        } catch {}
      }
      resolve(Array.from(foundIps));
    };

    const timer = setTimeout(finish, timeoutMs);

    for (const addr of bindAddrs) {
      try {
        const sock = dgram.createSocket({ type: 'udp4', reuseAddr: true });
        sockets.push(sock);
        sock.on('error', () => {});
        sock.on('message', (msg, rinfo) => {
          const text = msg.toString('utf8');
          if (/signalyst|hqplayer/i.test(text) && rinfo && rinfo.address) {
            foundIps.add(rinfo.address);
          }
        });
        sock.bind(0, addr === '0.0.0.0' ? undefined : addr, () => {
          try {
            if (addr !== '0.0.0.0') sock.setMulticastInterface(addr);
            sock.send(req, SSDP_PORT, SSDP_ADDR);
          } catch {}
        });
      } catch {}
    }

    if (sockets.length === 0) {
      clearTimeout(timer);
      resolve([]);
    }
  });
}

function ipSortKey(ip) {
  const parts = String(ip).split('.').map(Number);
  if (parts.length === 4 && parts.every((n) => Number.isInteger(n))) {
    return parts.map((n) => String(n).padStart(3, '0')).join('.');
  }
  return String(ip);
}

function getLocalIpv4Set() {
  const ips = new Set();
  for (const list of Object.values(os.networkInterfaces())) {
    for (const item of list || []) {
      if (item.family === 'IPv4' && !item.internal) ips.add(item.address);
    }
  }
  return ips;
}

function deduplicateLocalLoopback(servers, localIps = getLocalIpv4Set()) {
  const localSignatures = new Set();
  for (const s of servers) {
    if (s.host !== '127.0.0.1' && localIps.has(s.host)) {
      localSignatures.add(`${s.controlPort}|${s.name}|${s.product}|${s.engine}`);
    }
  }
  return servers.filter((s) => {
    if (s.host !== '127.0.0.1') return true;
    return !localSignatures.has(`${s.controlPort}|${s.name}|${s.product}|${s.engine}`);
  });
}

/**
 * Hybrid zero-dependency LAN HQPlayer discovery:
 *   1. SSDP multicast search (sub-100ms for HQPlayer Embedded with UPnP enabled)
 *   2. Parallel /24 TCP control-port + <GetInfo/> verification (works for HQPlayer Desktop,
 *      UPnP-disabled Embedded, and Docker bridge networks where multicast is dropped)
 */
async function discoverHQPlayerServers({
  controlPort = 4321,
  includeSubnetScan = true,
  extraHosts = [],
  ssdpTimeoutMs = 650,
  probeTimeoutMs = 280,
  concurrency = 64,
} = {}) {
  const port = parseInt(controlPort, 10) || 4321;
  const discoveredMap = new Map();

  const recordServer = (info, source) => {
    if (!info) return;
    const key = `${info.host}:${info.controlPort}`;
    const existing = discoveredMap.get(key);
    if (existing) {
      if (!existing.source.includes(source)) {
        existing.source = `${existing.source}+${source}`;
      }
      return;
    }
    discoveredMap.set(key, { ...info, source });
  };

  // Start SSDP multicast discovery in parallel
  const ssdpPromise = discoverViaSsdp(ssdpTimeoutMs).then(async (ips) => {
    const checks = ips.map(async (ip) => {
      const info = await probeHQPlayerHost(ip, port, Math.max(probeTimeoutMs, 600));
      recordServer(info, 'ssdp');
    });
    await Promise.all(checks);
  });

  // Build candidate host list for fast TCP <GetInfo/> scan
  const candidates = new Set(['127.0.0.1']);
  for (const h of extraHosts) {
    if (h && typeof h === 'string' && h.trim()) candidates.add(h.trim());
  }
  if (includeSubnetScan) {
    for (const sub of getLocalPrivateSubnets(3)) {
      for (let i = 1; i <= 254; i++) {
        candidates.add(`${sub.prefix}.${i}`);
      }
    }
  }

  const list = Array.from(candidates);
  let idx = 0;
  const workerCount = Math.min(concurrency, Math.max(1, list.length));

  async function worker() {
    while (idx < list.length) {
      const host = list[idx++];
      if (discoveredMap.has(`${host}:${port}`)) continue;
      const info = await probeHQPlayerHost(host, port, probeTimeoutMs);
      recordServer(info, 'tcp');
    }
  }

  await Promise.all([ssdpPromise, ...Array.from({ length: workerCount }, worker)]);

  // Deduplicate 127.0.0.1 if the exact same local HQPlayer instance already responded on a LAN IP
  const servers = deduplicateLocalLoopback(Array.from(discoveredMap.values())).sort((a, b) => {
    if (a.host === '127.0.0.1' && b.host !== '127.0.0.1') return 1;
    if (b.host === '127.0.0.1' && a.host !== '127.0.0.1') return -1;
    return ipSortKey(a.host).localeCompare(ipSortKey(b.host));
  });

  return servers;
}

module.exports = {
  parseGetInfoResponse,
  probeHQPlayerHost,
  discoverViaSsdp,
  getLocalPrivateSubnets,
  deduplicateLocalLoopback,
  discoverHQPlayerServers,
};

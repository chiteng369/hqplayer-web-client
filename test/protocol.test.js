'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const net = require('node:net');
const http = require('node:http');
const { XmlStreamFramer, parseXmlDocument, parseWebDspOptions } = require('../lib/xml-parser');
const {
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
  HQPlayerControl,
} = require('../lib/hqplayer-control');
const { parseMeterFrame } = require('../lib/hqplayer-meter');
const { parseGetInfoResponse, probeHQPlayerHost, deduplicateLocalLoopback } = require('../lib/hqplayer-discovery');
const palettes = require('../public/palettes');
const { detectTvEnvironment, findNextFocusable } = require('../public/tv-nav');

test('XmlStreamFramer handles concatenated and fragmented HQPlayer XML docs', () => {
  const framer = new XmlStreamFramer();
  const sample =
    '<?xml version="1.0" encoding="utf-8"?><Volume result="OK"/>' +
    '<?xml version="1.0" encoding="utf-8"?><Status active_bits="1" active_channels="2" active_filter="poly-sinc-gauss-long" active_mode="SDM (DSD)" active_rate="11289600" active_shaper="ASDM7EC-super" apod="12" clips="0" correction="0" display_position="65.5" length="253.0" process_speed="1.31" state="2" track="1" tracks_total="1" volume="-22.0"><metadata album="幻燈" artist="ヨルシカ &amp; Friends" bitrate="1411200" bits="16" channels="2" samplerate="44100" song="アルジャーノン"/></Status>';

  // Feed in tiny 19-byte chunks to simulate TCP fragmentation
  const docs = [];
  for (let i = 0; i < sample.length; i += 19) {
    docs.push(...framer.push(sample.slice(i, i + 19)));
  }

  assert.equal(docs.length, 2);
  assert.equal(docs[0].tag, 'Volume');
  assert.equal(docs[0].attrs.result, 'OK');

  const st = normalizeStatus(docs[1]);
  assert.equal(st.state, 2);
  assert.equal(st.stateLabel, 'Playing');
  assert.equal(st.activeRate, 11289600);
  assert.equal(st.outBitrate, 22579200);
  assert.equal(st.volume, -22);
  assert.equal(st.metadata.artist, 'ヨルシカ & Friends');
  assert.equal(st.metadata.song, 'アルジャーノン');
});

test('normalizePlaylist extracts PlaylistItem entries accurately', () => {
  const doc = parseXmlDocument(
    '<?xml version="1.0" encoding="utf-8"?><PlaylistGet album="0"><PlaylistItem index="1" song="Song A" artist="Artist A" album="Album A" length="240" cover="http://example/cover.png"/></PlaylistGet>'
  );
  const items = normalizePlaylist(doc);
  assert.equal(items.length, 1);
  assert.equal(items[0].song, 'Song A');
  assert.equal(items[0].length, 240);
  assert.equal(items[0].cover, 'http://example/cover.png');
});

test('parseMeterFrame decodes 16464-byte HQPlayer 4322 stereo levels and FFT spectrum', () => {
  const bins = 1025;
  const chStride = 16 + bins * 8;
  const frameSize = 32 + 2 * chStride;
  assert.equal(frameSize, 16464);

  const buf = Buffer.alloc(frameSize);
  buf.writeUInt32LE(1, 0);      // version
  buf.writeUInt32LE(2, 4);      // channels
  buf.writeUInt32LE(bins, 8);   // bins
  buf.writeUInt32LE(16, 12);    // flags
  buf.writeFloatLE(22050.0, 16);
  buf.writeFloatLE(0.0232, 20);

  // Channel 0 (offset 32): levels + split-complex re[0..1024] + im[0..1024]
  buf.writeFloatLE(-6.22, 32);              // maxPeak
  buf.writeFloatLE(-25.03, 36);             // peak
  buf.writeFloatLE(-36.99, 40);             // rms
  buf.writeFloatLE(-15.47, 44);             // maxRms
  buf.writeFloatLE(0.5, 48);                // re[0] = 0.5 -> -6 dB
  buf.writeFloatLE(0.0, 48 + bins * 4);     // im[0] = 0.0

  // Channel 1 (offset 8248)
  const ch1 = 32 + chStride;
  assert.equal(ch1, 8248);
  buf.writeFloatLE(-6.22, ch1 + 0);
  buf.writeFloatLE(-22.03, ch1 + 4);
  buf.writeFloatLE(-33.41, ch1 + 8);
  buf.writeFloatLE(-15.47, ch1 + 12);

  // Partial buffer must report incomplete
  const partial = parseMeterFrame(buf.subarray(0, 500));
  assert.equal(partial.incomplete, true);

  // Full buffer parses both stereo channels + 256-bucket base64 spectrum
  const parsed = parseMeterFrame(buf);
  assert.equal(parsed.frameSize, 16464);
  assert.equal(parsed.nyquist, 22050);
  assert.equal(parsed.data.length, 2);
  assert.equal(parsed.data[0].maxPeak, -6.22);
  assert.equal(parsed.data[0].peak, -25.03);
  assert.equal(parsed.data[0].rms, -36.99);
  assert.equal(parsed.data[0].maxRms, -15.47);
  assert.equal(parsed.data[1].peak, -22.03);
  assert.equal(parsed.data[1].rms, -33.41);

  const spec0 = Buffer.from(parsed.data[0].spec, 'base64');
  assert.equal(spec0.length, 1025);
  assert.ok(spec0[0] >= 250); // bin 0 at -6 dB should saturate bright
});

test('HQPlayerControl.clampVolume enforces min/max bounds and 0.5 dB step', () => {
  const ctrl = new HQPlayerControl();
  ctrl.cachedVolumeRange = { enabled: true, min: -60, max: -6 };

  assert.equal(ctrl.clampVolume(0), -6);
  assert.equal(ctrl.clampVolume(5), -6);
  assert.equal(ctrl.clampVolume(-80), -60);
  assert.equal(ctrl.clampVolume(-22.3), -22.5);
  assert.throws(() => ctrl.clampVolume('not-a-number'));
});

test('parseWebDspOptions parses select dropdowns from HQPlayer HTML', () => {
  const html = `
    <select name="mode"><option value="0">PCM</option><option value="1" selected>SDM (DSD)</option></select>
    <select name="shaper"><option value="20" selected>ASDM7EC-super</option></select>
  `;
  const parsed = parseWebDspOptions(html);
  assert.equal(parsed.mode.selected, '1');
  assert.equal(parsed.mode.options.length, 2);
  assert.equal(parsed.shaper.selected, '20');
  assert.equal(parsed.shaper.options[0].label, 'ASDM7EC-super');
});

test('HQPlayer spectrogram palettes expose all 11 official schemes with valid 256-entry RGB LUTs', () => {
  const expectedOrder = [
    'white-black',
    'hsv',
    'light',
    'temp',
    'black-white-red',
    'black-green-red',
    'black-green-white',
    'black-green-yellow',
    'black-green-red-yellow',
    'black-green',
    'black-white',
  ];
  assert.deepEqual(palettes.PALETTE_ORDER, expectedOrder);
  assert.equal(palettes.DEFAULT_PALETTE, 'temp');

  for (const name of expectedOrder) {
    const lut = palettes.buildPaletteLut(name);
    assert.equal(lut.length, 256 * 3, `LUT size for ${name}`);
    for (let i = 0; i < lut.length; i++) {
      assert.ok(lut[i] >= 0 && lut[i] <= 255);
    }
    const grad = palettes.paletteCssGradient(name);
    assert.ok(grad.startsWith('linear-gradient(to right,'));
    const bg = palettes.paletteBgColor(name);
    assert.ok(bg.startsWith('rgb('));
  }

  // Spot-check key color endpoints
  const wb = palettes.buildPaletteLut('white-black');
  assert.deepEqual([wb[0], wb[1], wb[2]], [255, 255, 255]);
  assert.deepEqual([wb[255 * 3], wb[255 * 3 + 1], wb[255 * 3 + 2]], [0, 0, 0]);

  const hsv = palettes.buildPaletteLut('hsv');
  assert.deepEqual([hsv[0], hsv[1], hsv[2]], [255, 0, 0]);
  assert.equal(hsv[255 * 3 + 2], 255); // peak ends in blue

  const bgry = palettes.buildPaletteLut('black-green-red-yellow');
  assert.deepEqual([bgry[0], bgry[1], bgry[2]], [0, 0, 0]);
  assert.ok(bgry[255 * 3] > 240 && bgry[255 * 3 + 1] > 230 && bgry[255 * 3 + 2] < 50); // peak yellow

  // Unknown name falls back safely to default 'temp'
  assert.equal(palettes.resolvePaletteName('non-existent'), 'temp');
  assert.deepEqual(palettes.buildPaletteLut('non-existent'), palettes.buildPaletteLut('temp'));
});

test('parseGetInfoResponse parses HQPlayer Embedded/Desktop XML and rejects non-HQPlayer payloads', () => {
  const embedded = parseGetInfoResponse(
    '<?xml version="1.0" encoding="utf-8"?><GetInfo engine="6.0.0" name="HQPlayerEmbedded" platform="Linux" product="Signalyst HQPlayer Embedded" version="6"/>'
  );
  assert.deepEqual(embedded, {
    name: 'HQPlayerEmbedded',
    product: 'Signalyst HQPlayer Embedded',
    engine: '6.0.0',
    version: '6',
    platform: 'Linux',
  });

  assert.equal(parseGetInfoResponse('HTTP/1.1 400 Bad Request'), null);
  assert.equal(parseGetInfoResponse('<GetInfo foo="bar"/>'), null);
  assert.equal(parseGetInfoResponse(''), null);
});

test('probeHQPlayerHost verifies a live mock HQPlayer TCP <GetInfo/> responder', async () => {
  const mockServer = net.createServer((socket) => {
    socket.on('data', (chunk) => {
      if (chunk.toString('utf8').includes('<GetInfo/>')) {
        socket.write(
          '<?xml version="1.0" encoding="utf-8"?><GetInfo engine="6.0.0" name="MockHQP" platform="Linux" product="Signalyst HQPlayer Embedded" version="6"/>'
        );
      }
    });
  });

  await new Promise((resolve) => mockServer.listen(0, '127.0.0.1', resolve));
  const { port } = mockServer.address();

  try {
    const found = await probeHQPlayerHost('127.0.0.1', port, 800);
    assert.ok(found);
    assert.equal(found.host, '127.0.0.1');
    assert.equal(found.controlPort, port);
    assert.equal(found.name, 'MockHQP');
    assert.equal(found.engine, '6.0.0');
  } finally {
    await new Promise((resolve) => mockServer.close(resolve));
  }

  // Closed port must return null cleanly without throwing
  const missing = await probeHQPlayerHost('127.0.0.1', port, 250);
  assert.equal(missing, null);
});

test('deduplicateLocalLoopback removes redundant 127.0.0.1 when same local HQPlayer responds on LAN IP', () => {
  const input = [
    { host: '192.0.2.10', controlPort: 4321, name: 'MyPC', product: 'Signalyst HQPlayer Desktop', engine: '6.0.3' },
    { host: '192.0.2.20', controlPort: 4321, name: 'HQPlayerEmbedded', product: 'Signalyst HQPlayer Embedded', engine: '6.0.0' },
    { host: '127.0.0.1', controlPort: 4321, name: 'MyPC', product: 'Signalyst HQPlayer Desktop', engine: '6.0.3' },
  ];
  const deduped = deduplicateLocalLoopback(input, new Set(['192.0.2.10']));
  assert.equal(deduped.length, 2);
  assert.deepEqual(deduped.map((s) => s.host), ['192.0.2.10', '192.0.2.20']);

  // Keep 127.0.0.1 if no matching local LAN IP responded
  const onlyLoopback = deduplicateLocalLoopback([input[2]], new Set(['192.0.2.10']));
  assert.equal(onlyLoopback.length, 1);
  assert.equal(onlyLoopback[0].host, '127.0.0.1');
});

test('HQPlayerControl.updateTarget cleanly isolates old socket so statuses never interleave', async () => {
  const mkMock = (trackSerial) =>
    net.createServer((sock) => {
      const iv = setInterval(() => {
        if (!sock.destroyed) {
          sock.write(`<?xml version="1.0" encoding="utf-8"?><Status state="2" track_serial="${trackSerial}" transport_serial="${trackSerial}"/>`);
        }
      }, 30);
      sock.on('close', () => clearInterval(iv));
      sock.on('error', () => clearInterval(iv));
    });

  const srvA = mkMock(101);
  const srvB = mkMock(202);
  await new Promise((r) => srvA.listen(0, '127.0.0.1', r));
  await new Promise((r) => srvB.listen(0, '127.0.0.1', r));
  const portA = srvA.address().port;
  const portB = srvB.address().port;

  const ctrl = new HQPlayerControl({ host: '127.0.0.1', controlPort: portA });
  const receivedAfterSwitch = [];
  let switched = false;
  ctrl.on('status', (st) => {
    if (switched) receivedAfterSwitch.push(st.trackSerial);
  });

  try {
    ctrl.start();
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(ctrl.connected, true);

    switched = true;
    ctrl.updateTarget({ host: '127.0.0.1', controlPort: portB });
    await new Promise((r) => setTimeout(r, 220));

    assert.equal(ctrl.connected, true);
    assert.ok(receivedAfterSwitch.length > 0, 'should receive status from Server B');
    assert.ok(
      receivedAfterSwitch.every((s) => s === 202),
      `expected only 202 after switching, got: ${JSON.stringify(receivedAfterSwitch)}`
    );
  } finally {
    ctrl.stop();
    await new Promise((r) => srvA.close(r));
    await new Promise((r) => srvB.close(r));
  }
});

test('normalizeEngineState and formatRateLabel parse State XML and PCM/DSD rates accurately', () => {
  const doc = parseXmlDocument(
    '<?xml version="1.0" encoding="utf-8"?><State active_mode="1" active_rate="11289600" adaptive="1" convolution="1" filter="48" filter1x="48" filterNx="51" invert="1" matrix_profile="Default" mode="2" random="1" rate="0" repeat="2" shaper="25" volume="-22.5"/>'
  );
  const st = normalizeEngineState(doc);
  assert.equal(st.mode, 2);
  assert.equal(st.filter1x, 48);
  assert.equal(st.filterNx, 51);
  assert.equal(st.shaper, 25);
  assert.equal(st.rate, 0);
  assert.equal(st.repeat, 2);
  assert.equal(st.random, true);
  assert.equal(st.adaptive, true);
  assert.equal(st.invert, true);
  assert.equal(st.convolution, true);
  assert.equal(st.matrixProfile, 'Default');

  assert.equal(formatRateLabel(0), 'Auto');
  assert.equal(formatRateLabel(44100), '44.1 kHz');
  assert.equal(formatRateLabel(352800), '352.8 kHz');
  assert.equal(formatRateLabel(11289600), 'DSD256 (11.29M)');
  assert.equal(formatRateLabel(22579200), 'DSD512 (22.58M)');
});

test('parseLmsBridgeUri parses LMS HQPlayer Bridge URLs and rejects non-LMS URLs', () => {
  const parsed = parseLmsBridgeUri('http://192.0.2.30:9000/hqp/00-11-22-33-44-55/15.flac');
  assert.deepEqual(parsed, {
    origin: 'http://192.0.2.30:9000',
    host: '192.0.2.30',
    port: 9000,
    protocol: 'http:',
    playerId: '00:11:22:33:44:55',
  });

  assert.equal(parseLmsBridgeUri('http://192.0.2.50:8000/stream/radio.flac'), null);
  assert.equal(parseLmsBridgeUri('file:///music/track.flac'), null);
  assert.equal(parseLmsBridgeUri(''), null);
});

test('HQPlayerControl.transport routes LMS-bridged 1-track streams via LMS JSON-RPC and enforces native guards', async () => {
  const lmsCommands = [];
  const mockLms = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const parsed = JSON.parse(body);
      lmsCommands.push(parsed.params);
      const cmd = parsed.params[1];
      const result = cmd[0] === 'mode' ? { _mode: 'pause' } : {};
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 1, result }));
    });
  });
  await new Promise((r) => mockLms.listen(0, '127.0.0.1', r));
  const lmsPort = mockLms.address().port;

  const ctrl = new HQPlayerControl({ host: '127.0.0.1', controlPort: 4321 });
  ctrl.cachedStatus = {
    state: 2,
    tracksTotal: 1,
    metadata: { uri: `http://127.0.0.1:${lmsPort}/hqp/00-11-22-33-44-66/42.flac` },
  };

  try {
    const rNext = await ctrl.transport('next');
    assert.equal(rNext.ok, true);
    assert.equal(rNext.via, 'lms');

    const rPrev = await ctrl.transport('previous');
    assert.equal(rPrev.ok, true);

    const rPause = await ctrl.transport('pause');
    assert.equal(rPause.ok, true);

    const rPlay = await ctrl.transport('play');
    assert.equal(rPlay.ok, true);

    assert.deepEqual(lmsCommands, [
      ['00:11:22:33:44:66', ['playlist', 'index', '+1']],
      ['00:11:22:33:44:66', ['playlist', 'index', '-1']],
      ['00:11:22:33:44:66', ['pause', '1']],
      ['00:11:22:33:44:66', ['mode', '?']],
      ['00:11:22:33:44:66', ['pause', '0']],
    ]);

    // Non-LMS 1-track HTTP stream must not crash HQPlayer on Previous/Next
    ctrl.lastLmsBridge = null;
    ctrl.cachedStatus = {
      state: 2,
      tracksTotal: 1,
      metadata: { uri: 'http://example.com/live/stream.flac' },
    };
    const rBlocked = await ctrl.transport('previous');
    assert.equal(rBlocked.ok, false);
    assert.equal(rBlocked.result, 'Error');

    // Native idempotency guard: Pause while already Paused returns OK without toggling
    ctrl.cachedStatus = { state: 1, tracksTotal: 5, metadata: { uri: '/local/a.flac' } };
    const rAlreadyPaused = await ctrl.transport('pause');
    assert.equal(rAlreadyPaused.ok, true);
    assert.equal(rAlreadyPaused.via, 'hqplayer');
  } finally {
    await new Promise((r) => mockLms.close(r));
  }
});

test('buildLmsThumbPath and normalizeLmsPlaylist optimize thumbnails and normalize LMS queues', () => {
  assert.equal(
    buildLmsThumbPath('/imageproxy/https%3A%2F%2Fi.scdn.co%2Fimage%2Fabc/image.png', '123'),
    '/imageproxy/https%3A%2F%2Fi.scdn.co%2Fimage%2Fabc/image_80x80_o.jpg'
  );
  assert.equal(
    buildLmsThumbPath('', '98765'),
    '/music/98765/cover_80x80_o.jpg'
  );
  assert.equal(buildLmsThumbPath('', ''), '');

  const normalized = normalizeLmsPlaylist(
    {
      player_name: 'HQPlayer (Desktop)',
      playlist_cur_index: '1',
      playlist_tracks: 2,
      playlist_timestamp: 1796305003.1,
      playlist_loop: [
        {
          'playlist index': 0,
          title: 'Trophy',
          artist: '上白石萌音',
          album: 'bouquet',
          year: '2024',
          duration: 241.874,
          artwork_url: '/imageproxy/https%3A%2F%2Fi.scdn.co%2Fimage%2Fxyz/image.png',
          coverid: '-100',
          url: 'spotify://track:1',
        },
        {
          'playlist index': 1,
          title: '成為祢的器皿',
          artist: 'The Hope Music',
          album: '成為祢的器皿',
          year: '0',
          duration: 368.9,
          coverid: '4567',
          url: 'file:///music/song.flac',
        },
      ],
    },
    { origin: 'http://192.0.2.30:9000', playerId: '00:11:22:33:44:55' },
    0
  );

  assert.equal(normalized.source, 'lms');
  assert.equal(normalized.activeIndex, 1);
  assert.equal(normalized.totalTracks, 2);
  assert.equal(normalized.items.length, 2);
  assert.equal(normalized.items[0].displayNumber, 1);
  assert.equal(normalized.items[0].length, 241); // Math.floor matches LMS Material Skin (4:01)
  assert.equal(normalized.items[0].year, '2024');
  assert.equal(
    normalized.items[0].thumbPath,
    '/imageproxy/https%3A%2F%2Fi.scdn.co%2Fimage%2Fxyz/image_80x80_o.jpg'
  );
  assert.equal(normalized.items[1].displayNumber, 2);
  assert.equal(normalized.items[1].length, 368);
  assert.equal(normalized.items[1].year, '');
  assert.equal(normalized.items[1].thumbPath, '/music/4567/cover_80x80_o.jpg');
});

test('HQPlayerControl.getLmsPlaylist auto-pairs a stopped HQPlayer host via known LMS server and enforces origin whitelist', async () => {
  const mockLms = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const { params } = JSON.parse(body);
      const [playerId, cmd] = params;
      let result = {};
      if (cmd[0] === 'players') {
        result = {
          players_loop: [
            { model: 'hqplayer', playerid: '00:11:22:33:44:66', ip: '192.0.2.20:37418', name: 'HQPlayer (HQPlayerEmbedded)' },
          ],
        };
      } else if (cmd[0] === 'status' && playerId === '00:11:22:33:44:66') {
        result = {
          player_name: 'HQPlayer (HQPlayerEmbedded)',
          playlist_cur_index: '0',
          playlist_tracks: 1,
          playlist_timestamp: 12345,
          playlist_loop: [
            { 'playlist index': 0, title: 'inside you', artist: 'milet', album: 'eyes', duration: 222, coverid: '555' },
          ],
        };
      }
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 1, result }));
    });
  });

  await new Promise((r) => mockLms.listen(0, '127.0.0.1', r));
  const lmsPort = mockLms.address().port;
  const lmsOrigin = `http://127.0.0.1:${lmsPort}`;

  const ctrl = new HQPlayerControl({ host: '192.0.2.20', controlPort: 4321 });
  // Simulate that another server already discovered this LMS origin
  ctrl.knownLmsOrigins.add(lmsOrigin);
  // Target HQPlayer is currently stopped with empty URI
  ctrl.cachedStatus = { state: 0, tracksTotal: 0, metadata: { uri: '' } };

  try {
    assert.equal(ctrl.isAllowedLmsOrigin(lmsOrigin), true);
    assert.equal(ctrl.isAllowedLmsOrigin('http://evil.example:9000'), false);

    const pl = await ctrl.getLmsPlaylist();
    assert.ok(pl);
    assert.equal(pl.source, 'lms');
    assert.equal(pl.playerName, 'HQPlayer (HQPlayerEmbedded)');
    assert.equal(pl.items.length, 1);
    assert.equal(pl.items[0].song, 'inside you');
    assert.equal(pl.items[0].thumbPath, '/music/555/cover_80x80_o.jpg');
  } finally {
    await new Promise((r) => mockLms.close(r));
  }
});

test('HQPlayerControl.jumpToTrack jumps LMS queue cleanly, wakes powered-off players, and validates index', async () => {
  let mockPower = 1;
  const cmds = [];
  const mockLms = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const { params } = JSON.parse(body);
      cmds.push(params);
      const cmd = params[1];
      let result = {};
      if (cmd[0] === 'power' && cmd[1] === '?') result = { _power: mockPower };
      if (cmd[0] === 'power' && cmd[1] === '1') mockPower = 1;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 1, result }));
    });
  });

  await new Promise((r) => mockLms.listen(0, '127.0.0.1', r));
  const lmsPort = mockLms.address().port;

  const ctrl = new HQPlayerControl({ host: '192.0.2.10', controlPort: 4321 });
  ctrl.cachedStatus = {
    state: 2,
    tracksTotal: 1,
    metadata: { uri: `http://127.0.0.1:${lmsPort}/hqp/00-11-22-33-44-55/20.flac` },
  };

  try {
    // Powered on -> checks power, jumps directly
    const r1 = await ctrl.jumpToTrack(16, 'lms');
    assert.equal(r1.ok, true);
    assert.equal(r1.via, 'lms');
    assert.equal(r1.index, 16);

    // Powered off -> wakes player first, then jumps
    mockPower = 0;
    const r2 = await ctrl.jumpToTrack(5, 'lms');
    assert.equal(r2.ok, true);

    assert.deepEqual(cmds, [
      ['00:11:22:33:44:55', ['power', '?']],
      ['00:11:22:33:44:55', ['playlist', 'index', '16']],
      ['00:11:22:33:44:55', ['power', '?']],
      ['00:11:22:33:44:55', ['power', '1']],
      ['00:11:22:33:44:55', ['playlist', 'index', '5']],
    ]);

    await assert.rejects(() => ctrl.jumpToTrack(-1, 'lms'), /Invalid track index/);
    await assert.rejects(() => ctrl.jumpToTrack('abc', 'lms'), /Invalid track index/);
  } finally {
    await new Promise((r) => mockLms.close(r));
  }
});

test('detectTvEnvironment recognizes query overrides, stored prefs, and Android TV user agents', () => {
  assert.equal(detectTvEnvironment({ search: '?tv=1', userAgent: 'Mozilla/5.0 Chrome/130' }), true);
  assert.equal(detectTvEnvironment({ search: '?tv=0', userAgent: 'Android TV / TV Bro' }), false);
  assert.equal(detectTvEnvironment({ storedPref: 'on', userAgent: 'Mozilla/5.0' }), true);
  assert.equal(detectTvEnvironment({ storedPref: 'off', userAgent: 'BRAVIA 4K GoogleTV' }), false);
  assert.equal(detectTvEnvironment({ userAgent: 'Mozilla/5.0 (Linux; Android 12; BRAVIA 4K) TV Bro' }), true);
  assert.equal(detectTvEnvironment({ userAgent: 'Mozilla/5.0 (Linux; Android 11; SHIELD Android TV)' }), true);
  assert.equal(detectTvEnvironment({ userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)' }), false);
});

test('findNextFocusable selects nearest aligned neighbor in 2D spatial D-Pad grid', () => {
  const mk = (id, left, top, w = 100, h = 40) => ({
    el: id,
    rect: { left, top, right: left + w, bottom: top + h, width: w, height: h },
  });
  const grid = [
    mk('topLeft', 100, 50),
    mk('topRight', 300, 50),
    mk('botLeft', 100, 150),
    mk('botRight', 300, 150),
  ];

  assert.equal(findNextFocusable(grid[0].rect, 'right', grid.slice(1)), 'topRight');
  assert.equal(findNextFocusable(grid[0].rect, 'down', grid.slice(1)), 'botLeft');
  assert.equal(findNextFocusable(grid[0].rect, 'up', grid.slice(1)), null);
  assert.equal(findNextFocusable(grid[3].rect, 'up', grid.slice(0, 3)), 'topRight');
  assert.equal(findNextFocusable(grid[3].rect, 'left', grid.slice(0, 3)), 'botLeft');
});

test('XmlStreamFramer handles >1MB HQPlayer Desktop PlaylistGet with embedded base64 covers', () => {
  const framer = new XmlStreamFramer();
  const fakeJpeg = '/9j/' + 'A'.repeat(650 * 1024); // ~650 KB per track -> >1.3 MB total
  const xml =
    `<?xml version="1.0" encoding="utf-8"?><PlaylistGet album="0">` +
    `<PlaylistItem index="1" song="Track One" artist="Sample Artist" length="320" picture="${fakeJpeg}" uri="file:///music/1.mp3"/>` +
    `<PlaylistItem index="2" song="Track Two" artist="Sample Artist" length="240" picture="${fakeJpeg}" uri="file:///music/2.mp3"/>` +
    `</PlaylistGet>`;

  assert.ok(xml.length > 1024 * 1024, 'test payload must exceed 1 MB');
  const docs = [];
  for (let i = 0; i < xml.length; i += 65536) {
    docs.push(...framer.push(xml.slice(i, i + 65536)));
  }
  assert.equal(docs.length, 1);
  assert.equal(docs[0].tag, 'PlaylistGet');
  assert.equal(docs[0].children.length, 2);
  assert.equal(docs[0].children[0].attrs.song, 'Track One');
  assert.equal(docs[0].children[1].attrs.song, 'Track Two');
});

test('HQPlayerControl cuts off LMS playlist immediately when switching from HQPE (LMS) to local HQPD', async () => {
  const ctrl = new HQPlayerControl({ host: '192.0.2.20', controlPort: 4321 });
  // Simulate HQPE playing via LMS
  ctrl._recordLmsBridge(
    { origin: 'http://192.0.2.30:9000', host: '192.0.2.30', port: 9000, protocol: 'http:', playerId: '00:11:22:33:44:66' },
    '192.0.2.20'
  );

  // Switch to local HQPD with local files (both playing and stopped scenarios)
  ctrl.updateTarget({ host: '192.0.2.10', controlPort: 4321 });
  ctrl.cachedStatus = { state: 2, tracksTotal: 19, metadata: { uri: 'file:///music/song.mp3' } };
  ctrl.cachedPlaylist = [
    { index: 1, song: 'Local Track', uri: 'file:///music/song.mp3' },
  ];
  assert.equal(await ctrl.resolveLmsBridgeForCurrentHost(), null);

  // Even if HQPD is stopped (state=0, empty uri) with a local playlist loaded, must NOT fall back to LMS!
  ctrl.cachedStatus = { state: 0, tracksTotal: 0, metadata: { uri: '' } };
  assert.equal(await ctrl.resolveLmsBridgeForCurrentHost(), null);
});

test('HQPlayerControl.seek routes LMS bridge via JSON-RPC time and native HQPlayer via <Seek/>', async () => {
  const lmsCommands = [];
  const mockLms = http.createServer((req, res) => {
    let body = '';
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      const parsed = JSON.parse(body);
      lmsCommands.push(parsed.params);
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: 1, result: {} }));
    });
  });
  await new Promise((r) => mockLms.listen(0, '127.0.0.1', r));
  const lmsPort = mockLms.address().port;

  try {
    const ctrl = new HQPlayerControl({ host: '127.0.0.1', controlPort: 4321 });
    ctrl.cachedStatus = {
      state: 2,
      tracksTotal: 1,
      metadata: { uri: `http://127.0.0.1:${lmsPort}/hqp/00-11-22-33-44-66/42.flac` },
    };
    const rLms = await ctrl.seek(125.4);
    assert.equal(rLms.ok, true);
    assert.equal(rLms.via, 'lms');
    assert.equal(rLms.seconds, 125);
    assert.deepEqual(lmsCommands, [['00:11:22:33:44:66', ['time', '125']]]);

    // Native HQPlayer multi-track queue seeks via TCP <Seek position="42"/>
    ctrl.cachedStatus = { state: 2, tracksTotal: 19, metadata: { uri: 'file:///music/1.mp3' } };
    const sent = [];
    ctrl.sendCommand = async (tag, attrs) => {
      sent.push({ tag, attrs });
      return { tag, attrs: { result: 'OK' } };
    };
    const rNative = await ctrl.seek(42);
    assert.equal(rNative.ok, true);
    assert.equal(rNative.via, 'hqplayer');
    assert.equal(rNative.seconds, 42);
    assert.deepEqual(sent, [{ tag: 'Seek', attrs: { position: 42 } }]);
  } finally {
    await new Promise((r) => mockLms.close(r));
  }
});

test('enrichStatusTiming resolves 0:00 duration and post-seek position for LMS Spotify chunked streams', () => {
  const now = Date.now();
  const baseLmsStatus = {
    state: 2,
    track: 1,
    tracksTotal: 1,
    position: 113,
    length: 0,
    min: 1,
    sec: 53,
    totalMin: 0,
    totalSec: 0,
    timestamp: now,
    metadata: {
      song: 'Reckoner',
      artist: 'Radiohead',
      album: 'In Rainbows',
      uri: 'http://192.0.2.30:9000/hqp/00-11-22-33-44-66/1.flac',
    },
  };

  // 1. Resolve missing duration from LMS active playlist item (4:50 = 290s)
  const enriched = enrichStatusTiming(baseLmsStatus, {
    lmsPlaylist: {
      source: 'lms',
      activeIndex: 0,
      duration: 290,
      items: [{ index: 0, song: 'Reckoner', length: 290 }],
    },
  });
  assert.equal(enriched.length, 290);
  assert.equal(enriched.totalMin, 4);
  assert.equal(enriched.totalSec, 50);
  assert.equal(enriched.position, 113);

  // 2. Post-seek anchor keeps elapsed position aligned when HQPlayer resets chunked HTTP stream counter to 0
  const postSeek = enrichStatusTiming(
    { ...baseLmsStatus, position: 8 },
    {
      lmsPlaylist: {
        source: 'lms',
        activeIndex: 0,
        items: [{ index: 0, song: 'Reckoner', length: 290 }],
      },
      lmsSeekAnchor: { targetSec: 150, song: 'Reckoner', ts: now - 8000 },
    }
  );
  assert.equal(postSeek.length, 290);
  assert.equal(postSeek.position, 158);
  assert.equal(postSeek.min, 2);
  assert.equal(postSeek.sec, 38);

  // 3. External LMS seek (e.g. Material Skin) syncs from lmsTiming.time
  const externalSeek = enrichStatusTiming(
    { ...baseLmsStatus, position: 5 },
    {
      lmsTiming: { duration: 290, time: 141, ts: now - 2000 },
    }
  );
  assert.equal(externalSeek.length, 290);
  assert.ok(externalSeek.position >= 142.5 && externalSeek.position <= 143.5);

  // 4. Native HQPlayer track with authoritative length > 0 stays untouched
  const nativeOk = {
    state: 2,
    track: 1,
    tracksTotal: 5,
    position: 45,
    length: 253,
    timestamp: now,
    metadata: { song: 'Local Song', uri: 'file:///music/local.flac' },
  };
  assert.equal(enrichStatusTiming(nativeOk, {}), nativeOk);

  // 5. Native HQPlayer track with length=0 falls back to matching PlaylistItem length
  const nativeZero = { ...nativeOk, length: 0 };
  const nativeFixed = enrichStatusTiming(nativeZero, {
    hqpPlaylist: [{ index: 1, uri: 'file:///music/local.flac', length: 253 }],
  });
  assert.equal(nativeFixed.length, 253);
});

test('isPlaceholderTitle, isPlaceholderCoverUrl, and buildLmsCoverUrl filter LMS/SpotOn placeholders', () => {
  assert.equal(isPlaceholderTitle(''), true);
  assert.equal(isPlaceholderTitle('Loading...'), true);
  assert.equal(isPlaceholderTitle('Loading…'), true);
  assert.equal(isPlaceholderTitle('Buffering...'), true);
  assert.equal(isPlaceholderTitle('http://192.0.2.30:9000/hqp/00-11-22-33-44-66/137.flac'), true);
  assert.equal(isPlaceholderTitle('137.flac'), true);
  assert.equal(isPlaceholderTitle('Sample Track'), false);

  assert.equal(isPlaceholderCoverUrl(''), true);
  assert.equal(isPlaceholderCoverUrl('http://192.0.2.30:9000/html/images/cover.png'), true);
  assert.equal(isPlaceholderCoverUrl('/html/images/radio.png'), true);
  assert.equal(isPlaceholderCoverUrl('html/images/cover.png'), true);
  assert.equal(isPlaceholderCoverUrl('https://cdn.example.com/image/sample-cover-art'), false);
  assert.equal(isPlaceholderCoverUrl('/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fabc/image.png'), false);

  const bridge = { origin: 'http://192.0.2.30:9000', playerId: '00:11:22:33:44:66' };
  assert.equal(
    buildLmsCoverUrl('/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fabc/image.png', '-99', bridge),
    'http://192.0.2.30:9000/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fabc/image.png'
  );
  assert.equal(
    buildLmsCoverUrl('/html/images/cover.png', '4567', bridge),
    'http://192.0.2.30:9000/music/4567/cover.jpg'
  );
  assert.equal(buildLmsCoverUrl('http://192.0.2.30:9000/html/images/cover.png', '0', bridge), '');
});

test('extractLmsCurrentTrack and enrichStatusTiming resolve SpotOn Loading... metadata and artwork', () => {
  const bridge = { origin: 'http://192.0.2.30:9000', playerId: '00:11:22:33:44:66' };
  const hqpUri = 'http://192.0.2.30:9000/hqp/00-11-22-33-44-66/137.flac';
  const lmsRpc = {
    player_name: 'HQPlayer (HQPlayerEmbedded)',
    playlist_cur_index: '0',
    playlist_tracks: 1,
    playlist_timestamp: 1700000000.25,
    duration: 178.942,
    time: 32.5,
    remote: 1,
    current_title: 'Sample Artist - Sample Track',
    remoteMeta: {
      id: '-1001',
      title: 'Sample Track',
      artist: 'Sample Artist',
      album: 'Sample Album',
      duration: 178.942,
      coverid: '-1001',
      artwork_url: '/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fsample001/image.png',
      url: 'spoton://track:sample001',
    },
    playlist_loop: [
      {
        'playlist index': 0,
        title: 'Sample Track',
        artist: 'Sample Artist',
        album: 'Sample Album',
        duration: 178.942,
        coverid: '-1001',
        artwork_url: '/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fsample001/image.png',
        url: 'spoton://track:sample001',
      },
    ],
  };

  const track = extractLmsCurrentTrack(lmsRpc, bridge, hqpUri);
  assert.ok(track);
  assert.equal(track.song, 'Sample Track');
  assert.equal(track.artist, 'Sample Artist');
  assert.equal(track.album, 'Sample Album');
  assert.equal(track.length, 178);
  assert.equal(track.isRemote, true);
  assert.equal(
    track.coverUrl,
    'http://192.0.2.30:9000/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fsample001/image.png'
  );
  assert.equal(
    track.coverKey,
    '/imageproxy/https%3A%2F%2Fcdn.example.com%2Fimage%2Fsample001/image.png'
  );

  // HQPlayer reports "Loading..." with empty artist/album and length=0
  const rawLoadingStatus = {
    state: 2,
    track: 1,
    tracksTotal: 1,
    position: 32,
    length: 0,
    min: 0,
    sec: 32,
    totalMin: 0,
    totalSec: 0,
    timestamp: Date.now(),
    metadata: {
      song: 'Loading...',
      artist: '',
      album: '',
      uri: hqpUri,
    },
  };

  const normalizedPl = normalizeLmsPlaylist(lmsRpc, bridge, 0, hqpUri);
  const enriched = enrichStatusTiming(rawLoadingStatus, { lmsPlaylist: normalizedPl });
  assert.equal(enriched.metadata.song, 'Sample Track');
  assert.equal(enriched.metadata.artist, 'Sample Artist');
  assert.equal(enriched.metadata.album, 'Sample Album');
  assert.equal(enriched.metadata.coverKey, track.coverKey);
  assert.equal(enriched.length, 178);
  assert.equal(enriched.totalMin, 2);
  assert.equal(enriched.totalSec, 58);

  // Stale LMS metadata from an older HQPlayer URI must NOT overwrite a newer bridge stream URI
  const nextUriStatus = {
    ...rawLoadingStatus,
    metadata: { ...rawLoadingStatus.metadata, uri: 'http://192.0.2.30:9000/hqp/00-11-22-33-44-66/138.flac' },
  };
  const notStale = enrichStatusTiming(nextUriStatus, { lmsPlaylist: normalizedPl });
  assert.equal(notStale.metadata.song, 'Loading...');

  // Radio stream fallback parses "Artist - Title" from current_title when remoteMeta has no artist
  const radioTrack = extractLmsCurrentTrack(
    { remote: 1, current_title: 'Miles Davis - So What', playlist_loop: [] },
    bridge
  );
  assert.equal(radioTrack.artist, 'Miles Davis');
  assert.equal(radioTrack.song, 'So What');
});

test('HQPlayerControl keeps LMS bridge active when gapless queueing raises tracksTotal to 2+', async () => {
  const ctrl = new HQPlayerControl({ host: '192.0.2.20', controlPort: 4321 });
  ctrl.cachedStatus = {
    state: 2,
    track: 2,
    tracksTotal: 2,
    metadata: {
      song: 'Track 2',
      uri: 'http://192.0.2.30:9000/hqp/00-11-22-33-44-66/138.flac',
    },
  };
  const bridge = await ctrl.resolveLmsBridgeForCurrentHost();
  assert.ok(bridge, 'should still resolve LMS bridge when tracksTotal === 2 with /hqp/ URI');
  assert.equal(bridge.origin, 'http://192.0.2.30:9000');
  assert.equal(bridge.playerId, '00:11:22:33:44:66');

  // Native multi-track non-LMS playlist must still cut off LMS immediately
  ctrl.cachedStatus = {
    state: 2,
    track: 2,
    tracksTotal: 12,
    metadata: { song: 'Local Track', uri: 'file:///music/2.flac' },
  };
  assert.equal(await ctrl.resolveLmsBridgeForCurrentHost(), null);
});

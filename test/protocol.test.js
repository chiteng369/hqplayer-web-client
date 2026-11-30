'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { XmlStreamFramer, parseXmlDocument, parseWebDspOptions } = require('../lib/xml-parser');
const { normalizeStatus, normalizePlaylist, HQPlayerControl } = require('../lib/hqplayer-control');
const { parseMeterFrame } = require('../lib/hqplayer-meter');
const palettes = require('../public/palettes');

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

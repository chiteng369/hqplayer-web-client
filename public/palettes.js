(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.HQP_PALETTES = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, () => {
  const DEFAULT_PALETTE = 'temp';

  // Exact official HQPlayer Client spectrogram palette order
  const PALETTE_ORDER = [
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

  // Linear RGB stops: [index 0..255, r, g, b]
  const PALETTE_STOPS = {
    'white-black': [
      [0, 255, 255, 255],
      [128, 128, 128, 128],
      [255, 0, 0, 0],
    ],
    // HQPlayer Client HSV: Red (0 deg, quietest) -> Orange -> Yellow -> Green -> Cyan -> Blue (240 deg, loudest)
    hsv: [
      [0, 255, 0, 0],
      [42, 255, 165, 0],
      [85, 255, 255, 0],
      [140, 0, 255, 0],
      [196, 0, 255, 255],
      [255, 0, 32, 255],
    ],
    // Vivid spectrum rising to bright white highlights
    light: [
      [0, 0, 0, 0],
      [34, 8, 16, 84],
      [78, 0, 72, 224],
      [124, 0, 190, 245],
      [168, 28, 238, 120],
      [212, 246, 244, 52],
      [255, 255, 255, 255],
    ],
    // Default HQPlayer-style vivid colormap (Black -> Deep Blue -> Cobalt -> Cyan -> Green -> Yellow -> Red)
    temp: [
      [0, 0, 0, 0],
      [26, 0, 6, 48],
      [68, 0, 38, 195],
      [112, 0, 145, 245],
      [152, 0, 230, 175],
      [192, 40, 248, 70],
      [228, 240, 242, 22],
      [255, 255, 55, 30],
    ],
    'black-white-red': [
      [0, 0, 0, 0],
      [96, 95, 95, 95],
      [192, 255, 255, 255],
      [255, 255, 24, 24],
    ],
    'black-green-red': [
      [0, 0, 0, 0],
      [128, 0, 220, 48],
      [255, 255, 28, 20],
    ],
    'black-green-white': [
      [0, 0, 0, 0],
      [148, 0, 225, 64],
      [255, 255, 255, 255],
    ],
    'black-green-yellow': [
      [0, 0, 0, 0],
      [148, 0, 225, 52],
      [255, 255, 248, 24],
    ],
    'black-green-red-yellow': [
      [0, 0, 0, 0],
      [92, 0, 210, 45],
      [182, 238, 24, 18],
      [255, 255, 246, 28],
    ],
    'black-green': [
      [0, 0, 0, 0],
      [128, 0, 142, 32],
      [255, 48, 255, 84],
    ],
    'black-white': [
      [0, 0, 0, 0],
      [128, 128, 128, 128],
      [255, 255, 255, 255],
    ],
  };

  function resolvePaletteName(name) {
    return Object.prototype.hasOwnProperty.call(PALETTE_STOPS, name) ? name : DEFAULT_PALETTE;
  }

  function buildPaletteLut(name) {
    const key = resolvePaletteName(name);
    const stops = PALETTE_STOPS[key];
    const lut = new Uint8Array(256 * 3);
    for (let i = 0; i < 256; i++) {
      let s0 = stops[0];
      let s1 = stops[stops.length - 1];
      for (let k = 0; k < stops.length - 1; k++) {
        if (i >= stops[k][0] && i <= stops[k + 1][0]) {
          s0 = stops[k];
          s1 = stops[k + 1];
          break;
        }
      }
      const span = Math.max(1, s1[0] - s0[0]);
      const t = (i - s0[0]) / span;
      lut[i * 3 + 0] = Math.round(s0[1] + (s1[1] - s0[1]) * t);
      lut[i * 3 + 1] = Math.round(s0[2] + (s1[2] - s0[2]) * t);
      lut[i * 3 + 2] = Math.round(s0[3] + (s1[3] - s0[3]) * t);
    }
    return lut;
  }

  function paletteCssGradient(name) {
    const key = resolvePaletteName(name);
    const stops = PALETTE_STOPS[key];
    const parts = stops.map(([idx, r, g, b]) => {
      const pct = ((idx / 255) * 100).toFixed(1);
      return `rgb(${r}, ${g}, ${b}) ${pct}%`;
    });
    return `linear-gradient(to right, ${parts.join(', ')})`;
  }

  function paletteBgColor(name) {
    const key = resolvePaletteName(name);
    const [, r, g, b] = PALETTE_STOPS[key][0];
    return `rgb(${r}, ${g}, ${b})`;
  }

  return {
    DEFAULT_PALETTE,
    PALETTE_ORDER,
    PALETTE_STOPS,
    resolvePaletteName,
    buildPaletteLut,
    paletteCssGradient,
    paletteBgColor,
  };
});

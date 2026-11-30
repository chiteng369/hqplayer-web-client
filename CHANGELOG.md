# Changelog

All notable changes to **HQPlayer Dynamic Web Client** are documented in this file.
This project follows [Semantic Versioning](https://semver.org/).

## [1.1.0] - 2026-11-30

### Added
- **11 Official HQPlayer Client Spectrogram Color Palettes** in Gear Settings (`white-black`, `hsv`, `light`, `temp` [default], `black-white-red`, `black-green-red`, `black-green-white`, `black-green-yellow`, `black-green-red-yellow`, `black-green`, `black-white`), complete with a live low-to-high dB gradient preview bar.
- **Instant Full-Waterfall Repaint**: Lightweight raw-FFT ring buffer (`520` columns/channel) repaints the entire visible stereo spectrogram immediately when switching palettes, with zero half-old/half-new seams.
- **Responsive Desktop Small / Medium / Large Tiers**: Automatically adapts desktop layout proportions (`sm` / `md` / `lg`) to browser window size, with manual override in Gear Settings (`Auto / Small / Medium / Large`).
- **Text Size & UI Scale Controls**: Independent `Small / Medium / Large` text sizing and `75%–130%` proportional UI scale slider (with one-click `Reset`) in Gear Settings, powered by pure CSS variables so spectrogram canvases stay razor-sharp.
- **Shared Palette LUT Unit Tests**: Added automated tests verifying all 11 official palettes, endpoint colors, and fallback behavior (`6/6` passing).

### Changed
- **Settings Modal Preview / Cancel / Save Workflow**: Changing display preferences now live-previews immediately without writing to `localStorage`; clicking **Cancel**, pressing `Esc`, or clicking outside reverts all previewed changes to their pre-open snapshot. Clicking **Save** commits preferences cleanly without reconnecting HQPlayer when host/port values are unchanged.

---

## [1.0.0] - 2026-11-29

### Added
- Zero-dependency Node.js backend bridging HQPlayer native TCP XML Control (`4321`), Binary Meter/FFT Stream (`4322`), and HTTP (`8088`) cover/DSP endpoints.
- Official HQPlayer Client-inspired glassmorphic UI with live telemetry, Input/Output buffer fill bars, dual-channel vertical dBFS meters, full 1025-bin ~43 FPS scrolling FFT spectrogram, and left-panel mini album cover when `Mtr` is enabled.
- Precision dB volume slider, `±1 dB` buttons, rotary wheel/drag dB dial, mute restore, and optional `+6 dB` jump safety confirmation.
- Bilingual **Traditional Chinese / English** UI switcher, responsive mobile layout (`≤ 780px`), and Synology NAS Docker Compose deployment support.

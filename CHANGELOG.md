# Changelog

All notable changes to **HQPlayer Dynamic Web Client** are documented in this file.
This project follows [Semantic Versioning](https://semver.org/).

## [1.2.0] - 2026-12-04

### Added
- **Zero-Config LAN Auto-Discovery (`lib/hqplayer-discovery.js`)**: Automatically discovers HQPlayer Embedded & Desktop servers on the LAN via SSDP + parallel `/24` TCP `4321` `<GetInfo/>` probing (`HQP_HOST=auto` default), with an instant top-bar server switcher and manual host override.
- **Full Native TCP `4321` DSP & Control Suite**: Supports both HQPlayer Embedded and Desktop — Processing Modes, `1x` / `Nx` Filters, Shapers / Dither, Output Rates, Input Sources, Matrix Profiles, Configuration Presets, and engine toggles (`Repeat`, `Shuffle`, `Adaptive Gain`, `Polarity Invert`, `Convolution`).
- **Auto-Detected LMS Bridge & Interactive Playlist**: Automatically detects LMS HQPlayer Bridge streams for synchronized transport (`Play / Pause / Stop / Next / Previous`), queue preview with `80×80` LRU-cached thumbnails, instant search filter, active track locator, and click-to-play track jumping.
- **Café TV Wall 3-Mode Full-Bleed Display Mode (`Display / Mtr / Fusion`)**: Edge-to-edge digital-signage layouts (`?display=cover|mtr|fusion`), unified symmetric 2×2 frosted Spec Grid (`Mode / Bitrate / Filter / Shaper`), `UP NEXT` preview card, minimalist Mtr footer bar, and 3.5s idle auto-hide floating toolbar.
- **Universal Android TV Mode & Dual-Layer Mobile/TV Keep-Awake**: 2D spatial D-Pad remote navigation (`?tv=1`), hardware media keys, OLED anti-burn-in pixel shift, PWA `manifest.json`, and dual-layer wake lock (native `Screen Wake Lock API` + HTTP LAN silent media fallback).
- **Fluid Wave Progress Bar, Dominant Album Color Extraction & Interactive Seek**:
  - HiDPI 60 FPS dual-harmonic fluid wave progress bar (`#prog-wave-canvas` & `#disp-wave-canvas`) with pointer drag scrubbing and `POST /api/seek` (LMS JSON-RPC `time` or native HQPlayer `<Seek/>`).
  - Zero-dependency offscreen Canvas dominant album color extractor dynamically setting `--theme-color`, `--theme-rgb`, `--theme-glow`, and `--theme-soft`.
  - Custom hollow white-bordered thumb and heavy Gaussian blur album cover backdrop (`blur(56px)`) with dark vignette scrim.

### Fixed
- **HQPlayer Desktop >1 MB Local Playlists**: Raised `XmlStreamFramer` buffer cap to `32 MB`, decoded embedded Base64 artwork via `/api/cover` and `/api/hqp-thumb`, stripped large blobs from SSE, and prevented stale LMS queues from leaking into local HQPlayer Desktop playback.
- **16:9 Cover Art Framing & Nest Hub Max (`1280×800`) Ergonomics**: Switched album art to `object-fit: contain`, added viewport-width guardrails for `sm/md/lg` tiers, sticky Settings modal footer actions, and strict `no-store` static cache headers.
- **Automated Unit Tests**: Expanded test suite to **21 / 21 passing tests**.

---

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

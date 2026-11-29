# HQPlayer Dynamic Web Client

A **zero-dependency**, real-time, responsive Web UI for **Signalyst HQPlayer Embedded / Desktop**, inspired by the official HQPlayer Client desktop app.

一個**零外部套件依賴**、仿原廠 **HQPlayer Client** 風格的即時動態網頁遙控介面，支援電腦、手機與平板跨裝置瀏覽，並可直接部署於 Docker / Synology NAS。

---

## Features / 主要功能

- **Real-Time Telemetry via Native TCP Control API (Port `4321`)**
  Live ticking track clock (elapsed / remaining toggle), smooth progress bar, processing speed (`1.xx` color-coded), `Limited / Apod` counters, input → output format & bitrate, active Mode / Filter / Shaper / Correction, and Input/Output buffer gauges.
- **Native Full-Rate `Mtr` Mode (Port `4322`)**
  Toggle `Mtr` to switch the center stage into **dual-channel (L/R) vertical dBFS meters** (`MaxP`, `Peak`, `MaxR`, `RMS` with yellow/cyan hold markers) + **full 1025-bin, ~43 FPS scrolling FFT spectrogram waterfalls** (`0` – `Nyquist Hz`), while moving the album cover neatly into the bottom of the left panel.
- **Zero Idle Audio Overhead**
  When no browser tab is open, the backend automatically disconnects from Port `4322` and pauses Port `4321` polling—imposing **0% idle CPU load** on HQPlayer.
- **Precision dB Volume Control & Safety Guard**
  Respects HQPlayer's `<VolumeRange/>` (`min` – `max` dBFS), featuring a precision slider, `±1 dB` micro-step buttons, HQPlayer-style rotary scroll/drag dB dial, Mute/Unmute, keyboard shortcuts (`↑`/`↓`/`M`/`Space`), and an optional **+6 dB jump safety confirmation**.
- **Cover Art Proxy & Dynamic Glassmorphic Backdrop**
  Proxies `/cover/current` (with HTTP 307 redirect support) and playlist artwork with blurred ambient background crossfading.
- **Playlist & Locked DSP Quick-Switch Panel**
  View the live playback queue or unlock the DSP tab to inspect/change `Mode`, `1x Filter`, `Nx Filter`, `Modulator / Shaper`, and `Output Rate`.
- **Responsive Mobile Layout & Bilingual UI (`繁體中文` / `English`)**
  Switch interface language anytime inside the gear Settings modal; phone viewports (`≤ 780px`) automatically re-order into a centered, thumb-friendly layout with side-by-side stereo `Mtr` meters.

---

## Architecture / 系統架構

```mermaid
flowchart LR
    Browser["Browser (Desktop / Phone / Tablet)"]
    Node["hqplayer-web-client (Node.js :8089)"]
    TCP4321["HQPlayer :4321 (XML Control API)"]
    TCP4322["HQPlayer :4322 (Binary Meter & 1025-bin FFT)"]
    HTTP8088["HQPlayer :8088 (Cover Art & DSP Form)"]

    Browser -- "HTTP GET / + Cover Proxy" --> Node
    Browser -- "POST /api/volume, /api/control, /api/dsp" --> Node
    Node -- "SSE Push (Status + ~43fps Meter/FFT)" --> Browser
    Node <-- "Persistent XML Socket" --> TCP4321
    Node <-- "On-Demand Binary Stream" --> TCP4322
    Node -- "Proxy /cover/current & DSP Options" --> HTTP8088
```

---

## Quick Start / 快速啟動

### Option 1: Docker Compose (Recommended for NAS / Linux)

1. Copy `.env.example` to `.env` and set `HQP_HOST` to your HQPlayer IP (or edit `docker-compose.yml`, or change it directly in the Web UI gear settings later):
   ```bash
   cp .env.example .env
   ```
2. Build and start:
   ```bash
   docker compose up -d --build
   ```
3. Open `http://<server-ip>:8089/` from any browser on your LAN.

### Option 2: Synology DSM Container Manager

1. Download `hqplayer-web-client-v1.0.0-docker.zip` from [GitHub Releases](https://github.com/chiteng369/hqplayer-web-client/releases).
2. Upload it to `/docker/hqplayer-web-client/` in **File Station** and extract it in place.
3. Open **Container Manager → Project → Create**, select `/docker/hqplayer-web-client` with the existing `docker-compose.yml`, and build/start.
4. Open `http://<NAS-IP>:8089/`, click the gear icon (⚙) in the top-right corner, and enter your HQPlayer IP address.

### Option 3: Local Node.js (Windows / macOS / Linux)

Requires **Node.js 18+** (zero `npm install` needed):

```bash
HQP_HOST=192.168.1.100 node server.js
```

On Windows, you can also double-click `start.bat` and set your HQPlayer IP inside the Web UI gear icon.

---

## Environment Variables / 環境變數

| Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8089` | Web server listen port |
| `BIND_HOST` | `0.0.0.0` | Network interface bind address |
| `HQP_HOST` | `127.0.0.1` | HQPlayer Embedded / Desktop IP or hostname |
| `HQP_CONTROL_PORT` | `4321` | HQPlayer XML Control API TCP port |
| `HQP_METER_PORT` | `4322` | HQPlayer binary meter & FFT TCP port |
| `HQP_WEB_PORT` | `8088` | HQPlayer Embedded web interface port (cover & DSP options) |

---

## Development & Tests / 測試

```bash
npm test
```

## License

[MIT](LICENSE)

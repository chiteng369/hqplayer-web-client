<div align="center">

# HQPlayer Dynamic Web Client

**A zero-dependency, real-time Web UI for Signalyst HQPlayer Embedded & Desktop — built for Desktop, Mobile, and 1080p/4K TVs**

[![Release](https://img.shields.io/github/v/release/chiteng369/hqplayer-web-client?style=flat-square&color=52d273)](https://github.com/chiteng369/hqplayer-web-client/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen?style=flat-square)](#)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](docker-compose.yml)

**English** | [繁體中文](README.zh-TW.md)

</div>

---

## Why HQPlayer Dynamic Web Client?

**HQPlayer Dynamic Web Client** transforms HQPlayer Embedded & Desktop control into a fluid, glassmorphic, live-updating web app inspired by the official **HQPlayer Client**—with zero external dependencies and zero idle overhead on your audio server.

### Core Highlights

- **Plug-and-Play LAN Auto-Discovery**: Automatically finds HQPlayer Embedded & Desktop servers on your network (`HQP_HOST=auto`) with a one-click top-bar server switcher.
- **Official-Style `Mtr` Visualization**: Live dual-channel vertical dBFS meters (`MaxP / Peak / MaxR / RMS`), real-time FFT spectrogram waterfalls, and **11 official HQPlayer color palettes** with instant repaint.
- **Dynamic Album Theme & Fluid-Wave Progress Bar**: Automatically extracts each album cover's dominant color for a silky animated fluid-wave progress bar (with drag-to-seek) over an atmospheric blurred backdrop.
- **Full Native DSP & Playlist Control**: Switch Modes, `1x`/`Nx` Filters, Modulators, Output Rates, Inputs, Matrix Profiles, Presets, and playback toggles; browse and click-to-play both **LMS Bridge queues** and **HQPlayer Desktop local playlists**.
- **3-Mode TV Wall Display & Android TV Ready**: Full-bleed **Display / Mtr / Fusion** signage modes for 1080p/4K TVs, Android TV D-Pad remote navigation, OLED anti-burn-in drift, GPU-lightweight TV rendering, and Mobile/TV Keep-Awake.
- **Precision dB Volume & Speaker Protection**: Strictly clamped to HQPlayer's volume range with a precision slider, `±1 dB` buttons, rotary dB dial, mute restore, and optional `+6 dB` jump safety guard.
- **Zero Idle Load & Bilingual UI**: Automatically disconnects meter/polling streams when no browser is open (**0% idle CPU**), with instant **English / 繁體中文** switching.

---

## Screenshots

### TV Wall Display Mode — Fusion (`?display=fusion`: Cover + Specs + Fluid Wave + Dual FFT)
![Display Fusion Mode](docs/screenshots/display-fusion.png)

### TV Wall Display Mode — Signage Cover (`?display=cover`)
![Display Cover Mode](docs/screenshots/display-cover.png)

### Desktop — `Mtr` Mode (Dual-Channel Meters + FFT Spectrogram)
![Desktop Mtr Mode](docs/screenshots/desktop-mtr.png)

### Desktop — Album Cover Mode
![Desktop Cover Mode](docs/screenshots/desktop-cover.png)

### Mobile Responsive (`390×844`)
<p align="center">
  <img src="docs/screenshots/mobile-mtr.png" alt="Mobile Responsive View" width="320" />
</p>

---

## Quick Start

### 1. Docker Compose (Linux / NAS — Recommended)

```bash
git clone https://github.com/chiteng369/hqplayer-web-client.git
cd hqplayer-web-client
cp .env.example .env
docker compose up -d --build
```

Open `http://<server-ip>:8089/` from any desktop, phone, tablet, or TV browser on your LAN.

### 2. Synology DSM (Container Manager)

1. Download `hqplayer-web-client-v1.2.1-docker.zip` from [Releases](https://github.com/chiteng369/hqplayer-web-client/releases).
2. Extract it into `/docker/hqplayer-web-client/` in **File Station**.
3. Open **Container Manager → Project → Create**, point to `/docker/hqplayer-web-client`, and build using `docker-compose.yml`.
4. Visit `http://<NAS-IP>:8089/` — your HQPlayer servers are discovered automatically.

### 3. Local Node.js (Windows / macOS / Linux)

Requires **Node.js 18+** (no `npm install` needed):

```bash
node server.js
```

> **Windows**: Double-click `start.bat` to launch and open `http://localhost:8089/`.

---

## URL Parameters (TV & Kiosk Bookmarks)

| Parameter | Values | Purpose |
| :--- | :--- | :--- |
| `tv` | `1` / `0` | Force Android TV D-Pad mode & TV performance layout on/off |
| `display` | `cover` / `mtr` / `fusion` / `1` | Launch directly into full-bleed **Display**, **Mtr**, or **Fusion** mode |

**Examples:**
- `http://<IP>:8089/?tv=1` — TV remote standard layout
- `http://<IP>:8089/?tv=1&display=fusion` — TV wall Fusion mode (Cover + Specs + Wave + Stereo Spectrogram)

---

## Configuration

| Environment Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8089` | Web server port |
| `BIND_HOST` | `0.0.0.0` | Listen address |
| `HQP_HOST` | `auto` | `auto` for LAN auto-discovery, or a fixed HQPlayer IP / hostname |
| `HQP_CONTROL_PORT` | `4321` | HQPlayer TCP XML Control port |
| `HQP_METER_PORT` | `4322` | HQPlayer TCP Binary Meter / FFT port |
| `HQP_WEB_PORT` | `8088` | HQPlayer Embedded HTTP port |

---

## Recent Updates / 近期更新摘要

### v1.2 — Auto-Discovery, TV Display Wall, Full DSP & Fluid-Wave UI
- **EN**: Added zero-config LAN auto-discovery, full native DSP & preset control for Embedded/Desktop, LMS & local playlist click-to-play, 3-mode Display Wall (`Display / Mtr / Fusion`), Android TV 1080p/4K smooth performance mode, Mobile/TV Keep-Awake, and album-themed fluid-wave progress bar with drag-to-seek.
- **中文**：新增區網免設定自動發現、Embedded／Desktop 完整原生 DSP 與預設集控制、LMS 與本地播放清單點擊切歌、3 模式全螢幕展示牆（展示／Mtr／融合）、Android TV 1080p/4K 流暢模式與防熄屏常亮，以及隨專輯配色變化的流體波浪進度條與拖曳快轉。

### v1.1 — 11 Official Spectrogram Palettes & Adaptive Scaling
- **EN**: Added all 11 official HQPlayer spectrogram color palettes with instant waterfall repaint, adaptive desktop Small/Medium/Large layouts, text & UI scaling, and live-preview settings.
- **中文**：新增 11 種原廠 HQPlayer 頻譜色盤與瀑布圖即時重繪、桌面大中小自適應版面、文字與介面比例縮放，以及設定即時預覽。

### v1.0 — Initial Release
- **EN**: Zero-dependency real-time HQPlayer web client featuring live telemetry, stereo `Mtr` meters & FFT spectrogram, precision dB volume with safety guard, bilingual UI, and Docker deployment.
- **中文**：零外部依賴之 HQPlayer 即時網頁介面，具備動態狀態遙測、雙聲道 `Mtr` 電平與頻譜、精準 dB 防暴衝音量、雙語介面與 Docker 部署支援。

> Full history: [CHANGELOG.md](CHANGELOG.md)

---

## Testing & License

```bash
npm test
```

Licensed under the [MIT License](LICENSE).

---

## Disclaimer

- **Unofficial Project**: This is an independent, community-driven open-source project and is not affiliated with, endorsed by, or associated with Signalyst or the official HQPlayer software in any way.
- **Trademarks**: "HQPlayer" and any related logos or terms are trademarks of Signalyst. All other trademarks and copyrights belong to their respective owners.
- **No Warranty**: This software is provided "as is", without warranty of any kind, express or implied. Use this software at your own risk. The author(s) shall not be liable for any damages or audio equipment issues arising from the use of this software.

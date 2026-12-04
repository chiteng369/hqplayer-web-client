<div align="center">

# HQPlayer Dynamic Web Client

**A zero-dependency, real-time, responsive Web UI for Signalyst HQPlayer Embedded & Desktop**

[![Release](https://img.shields.io/github/v/release/chiteng369/hqplayer-web-client?style=flat-square&color=52d273)](https://github.com/chiteng369/hqplayer-web-client/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen?style=flat-square)](#)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](docker-compose.yml)

**English** | [繁體中文](README.zh-TW.md)

</div>

---

## Overview

**HQPlayer Dynamic Web Client** replaces HQPlayer Embedded's static built-in web page (`:8088`) with a modern, glassmorphic, live-updating control interface inspired by the official **HQPlayer Client** desktop app.

It connects directly to HQPlayer's native **TCP XML Control API (`4321`)** and **TCP Binary Meter Stream (`4322`)** over a tiny zero-dependency Node.js backend—giving you live telemetry, full-resolution FFT spectrogram waterfalls, and precision dB volume control on any desktop, phone, or tablet browser.

---

## Screenshots

### Desktop — `Mtr` Mode (Dual-Channel Vertical Meters + 1025-bin FFT Spectrogram + Mini Cover)
![Desktop Mtr Mode](docs/screenshots/desktop-mtr.png)

### Desktop — Album Cover Mode (`Mtr` OFF)
![Desktop Cover Mode](docs/screenshots/desktop-cover.png)

### Mobile Responsive (`390×844` — Side-by-Side Stereo `Mtr` + Controls)
<p align="center">
  <img src="docs/screenshots/mobile-mtr.png" alt="Mobile Responsive Mtr View" width="320" />
</p>

---

## Key Features

- **Real-Time Engine Telemetry (`TCP 4321`)**
  - Smoothly ticking track time (click to toggle elapsed / remaining) and live progress bar
  - Color-coded processing speed (`≥ 1.2x` green, `1.0–1.2x` amber, `< 1.0x` red)
  - Live `Limited / Apod` counters, input → output format & bitrate, active Mode / Filter / Shaper / Correction
  - Top **Input & Output buffer fill bars** for instant audio-chain health diagnostics
- **Official-Style `Mtr` Mode (`TCP 4322`)**
  - Toggle **`Mtr`** to replace the center cover with **dual-channel (L/R) vertical dBFS meters** (`MaxP`, `Peak`, `MaxR`, `RMS` with yellow/cyan hold markers)
  - Native **full 1025-bin, ~43 FPS scrolling FFT spectrogram waterfalls** (`0` – `Nyquist Hz`)
  - **11 official HQPlayer Client spectrogram color palettes** (`white-black`, `hsv`, `light`, `temp`, `black-white-red`, `black-green-red`, `black-green-white`, `black-green-yellow`, `black-green-red-yellow`, `black-green`, `black-white`) with live gradient preview and instant full-waterfall repaint
  - Automatically docks a clickable mini album cover at the bottom of the left panel
- **Zero Idle Load on HQPlayer**
  - When no browser is connected, the backend automatically closes Port `4322` and pauses Port `4321` polling (**0% idle CPU overhead** on your audio server)
- **Precision dB Volume Control & Speaker Protection**
  - Strictly clamped to HQPlayer's `<VolumeRange/>` (`min` – `max` dBFS)
  - Precision slider, `±1 dB` buttons, rotary scroll/drag dB dial, Mute/Unmute, and keyboard shortcuts
  - Optional **`+6 dB` jump safety confirmation** to prevent accidental loud bursts on touchscreens
- **Zero-Config LAN Auto-Discovery & Top-Bar Server Switcher**
  - Defaults to `HQP_HOST=auto`: automatically finds all HQPlayer Embedded & Desktop servers on your LAN (SSDP + TCP `4321` `<GetInfo/>`) and lets you switch servers in one click
- **Dynamic Fluid-Wave Progress Bar & Album Dominant Color Theme**
  - 60 FPS HiDPI animated dual-harmonic fluid wave progress bar with interactive drag-to-seek (`POST /api/seek`), custom hollow white-bordered thumb, heavy Gaussian blur cover backdrop, and automatic `--theme-color` extraction from album art
- **Café TV Wall 3-Mode Display Mode & Universal Android TV Support**
  - Full-bleed **`Display` / `Mtr` / `Fusion`** showcase layouts (`?display=cover|mtr|fusion`) with digital-signage typography, 2×2 frosted Spec Grid, `UP NEXT` card, and auto-hiding toolbar
  - Android TV 2D D-Pad remote navigation (`?tv=1`), OLED anti-burn-in pixel shift, and dual-layer Mobile/TV screen Keep-Awake (works over both HTTPS and plain LAN HTTP)
- **Full Native TCP `4321` DSP Suite & LMS Bridge Playlist Integration**
  - Controls Modes, `1x`/`Nx` Filters, Shapers, Rates, Inputs, Matrix Profiles, Presets, and Repeat/Shuffle/Adaptive/Invert/Convolution toggles on both Embedded and Desktop
  - Auto-detects LMS HQPlayer Bridge streams for synchronized transport, thumbnail queue preview, quick filter, and click-to-play track jumping; also supports HQPlayer Desktop >1 MB local playlists with embedded artwork
- **Adaptive Desktop & Mobile Layouts, Display Scaling & Bilingual UI**
  - Desktop automatically adapts across **Small / Medium / Large** tiers as you resize the window, with Gear Settings controls for **Desktop Layout**, **Text Size** (`Small / Medium / Large`), and **UI Scale** (`75%–130%` + one-click Reset)
  - Mobile (`≤ 780px`) switches to a centered single-column layout with side-by-side stereo `Mtr` meters
  - Live-preview Settings modal (**Cancel / Esc** reverts previewed changes; **Save** commits cleanly without reconnecting HQPlayer unless host/ports changed)
  - Instant **English / 繁體中文** switcher inside the Settings gear icon (⚙)

---

## Architecture

```mermaid
flowchart LR
    Browser["Browser (PC / Phone / Tablet)"]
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

## Quick Start

### 1. Docker Compose (Linux / NAS — Recommended)

```bash
git clone https://github.com/chiteng369/hqplayer-web-client.git
cd hqplayer-web-client
cp .env.example .env
# Edit .env and set HQP_HOST to your HQPlayer IP (e.g. 192.168.1.100)
docker compose up -d --build
```

Open `http://<server-ip>:8089/` from any browser on your LAN.

### 2. Synology DSM (Container Manager)

1. Download `hqplayer-web-client-v1.2.0-docker.zip` from [Releases](https://github.com/chiteng369/hqplayer-web-client/releases).
2. In **File Station**, create `/docker/hqplayer-web-client/`, upload the ZIP, and choose **Extract → Extract Here**.
3. Open **Container Manager → Project → Create**:
   - **Path**: `/docker/hqplayer-web-client`
   - **Source**: Use existing `docker-compose.yml` → Build & Start
4. Open `http://<NAS-IP>:8089/` — HQPlayer servers on your LAN are discovered automatically (`HQP_HOST=auto`), or click the gear icon (**⚙**) to set a manual IP.

### 3. Local Node.js (Windows / macOS / Linux)

Requires **Node.js 18+** (no `npm install` required):

```bash
HQP_HOST=192.168.1.100 node server.js
```

> **Windows users**: Double-click `start.bat` to launch and open `http://localhost:8089/`, then set your HQPlayer IP in the gear icon (**⚙**).

---

## Configuration

| Environment Variable | Default | Description |
| :--- | :--- | :--- |
| `PORT` | `8089` | Web server listen port |
| `BIND_HOST` | `0.0.0.0` | Network interface bind address |
| `HQP_HOST` | `auto` | `auto` for LAN auto-discovery, or a fixed HQPlayer IP / hostname (also editable in Web UI) |
| `HQP_CONTROL_PORT` | `4321` | HQPlayer XML Control API TCP port |
| `HQP_METER_PORT` | `4322` | HQPlayer binary meter & FFT stream TCP port |
| `HQP_WEB_PORT` | `8088` | HQPlayer Embedded HTTP port (cover art & DSP options) |

---

## Controls & Buffer Guide

### Keyboard Shortcuts & Volume Controls

| Control / Shortcut | Action |
| :--- | :--- |
| `↑` / `↓` | Volume `+1 dB` / `-1 dB` |
| `M` | Mute / Unmute (restores previous dB level) |
| `Space` | Play / Pause |
| Rotary dB Dial (bottom-right) | Mouse wheel or vertical drag to fine-tune volume |
| Click **Time** row | Toggle Elapsed (`1:49 / 5:08`) ↔ Remaining (`-3:19 / 5:08`) |
| Click Left **Mini Cover** (`Mtr` ON) | Turn off `Mtr` and expand album cover |

### Reading the Input / Output Buffer Bars

- **Top bar (`Input`)**: Audio stream buffered from your source (e.g. LMS / Roon / UPnP). Normally `70–100%`; dropping to `0%` mid-track points to an upstream network or source bottleneck.
- **Bottom bar (`Output`)**: Processed audio ready for DAC / NAA output. Should stay near `95–100%`; dropping indicates CPU overload (`Speed < 1.0x`) or a downstream NAA issue.

---

## Development & Testing

```bash
npm test
```

## License

Licensed under the [MIT License](LICENSE).

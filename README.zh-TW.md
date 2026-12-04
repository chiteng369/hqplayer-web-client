<div align="center">

# HQPlayer Dynamic Web Client

**零外部依賴、即時動態、支援電腦／手機／1080p & 4K 電視的 Signalyst HQPlayer 網頁遙控與展示介面**

[![Release](https://img.shields.io/github/v/release/chiteng369/hqplayer-web-client?style=flat-square&color=52d273)](https://github.com/chiteng369/hqplayer-web-client/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen?style=flat-square)](#)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](docker-compose.yml)

[English](README.md) | **繁體中文**

</div>

---

## 專案特色

**HQPlayer Dynamic Web Client** 是為 **Signalyst HQPlayer Embedded / Desktop** 打造的現代化即時網頁介面，還原原廠桌面版 **HQPlayer Client** 的專業監看與操控體驗，免安裝第三方套件且不增加音訊主機負擔。

### 核心優點

- **免設定區網自動發現**：開箱預設自動探索區網內所有 HQPlayer Embedded 與 Desktop（`HQP_HOST=auto`），頂部選單一鍵切換伺服器。
- **原廠風格 `Mtr` 即時視覺化**：雙聲道直立 dBFS 電平表（`MaxP / Peak / MaxR / RMS`）、高密度即時 FFT 頻譜瀑布圖，內建 **11 種原廠頻譜色盤**並可瞬間重繪。
- **專輯主色氛圍 ＋ 動態流體波浪進度條**：自動擷取專輯封面主色調，搭配重度高斯模糊氛圍背景與支援拖曳快轉的流體波浪進度條。
- **完整原生 DSP 與播放清單整合**：完整切換模式、`1x`/`Nx` 濾波器、調變器、輸出取樣率、輸入來源、矩陣設定檔與預設集；同時支援 **LMS 串流清單** 與 **HQPlayer Desktop 本地清單** 縮圖預覽與點擊切歌。
- **3 模式全螢幕展示牆 ＋ Android TV 最佳化**：內建滿版 **展示／Mtr／融合** 三種模式，支援 1080p/4K 電視自適應、Android TV 遙控器方向鍵導覽、OLED 防烙印、電視輕量流暢渲染與手機／TV 防熄屏常亮。
- **精準 dB 音量與防炸喇叭保護**：嚴格遵循 HQPlayer 音量上下限，提供精密滑桿、`±1 dB` 微調、滾輪／拖曳圓形 dB 轉盤、靜音還原與 `+6 dB` 跳升確認保護。
- **零閒置負載與雙語介面**：無瀏覽器開啟時自動釋放串流與輪詢（**0% 閒置 CPU**），內建 **繁體中文 / English** 即時切換。

---

## 介面預覽

### 電視牆全螢幕展示模式 — 融合（`?display=fusion`：封面＋規格＋流體波浪＋雙聲道頻譜）
![展示融合模式](docs/screenshots/display-fusion.png)

### 電視牆全螢幕展示模式 — 封面看板（`?display=cover`）
![展示封面模式](docs/screenshots/display-cover.png)

### 電腦版 — `Mtr` 模式（雙聲道電平表 ＋ FFT 頻譜瀑布圖）
![電腦版 Mtr 模式](docs/screenshots/desktop-mtr.png)

### 電腦版 — 專輯封面模式
![電腦版專輯封面模式](docs/screenshots/desktop-cover.png)

### 手機響應式介面（`390×844`）
<p align="center">
  <img src="docs/screenshots/mobile-mtr.png" alt="手機響應式畫面" width="320" />
</p>

---

## 快速部署

### 方式一：Docker Compose（Linux / NAS 推薦）

```bash
git clone https://github.com/chiteng369/hqplayer-web-client.git
cd hqplayer-web-client
cp .env.example .env
docker compose up -d --build
```

啟動後，區網內的電腦、手機、平板或電視開啟 `http://<主機IP>:8089/` 即可使用。

### 方式二：Synology DSM（Container Manager）

1. 前往 [GitHub Releases](https://github.com/chiteng369/hqplayer-web-client/releases) 下載 `hqplayer-web-client-v1.2.2-docker.zip`。
2. 在 **File Station** 解壓縮至 `/docker/hqplayer-web-client/`。
3. 開啟 **Container Manager → 專案 → 新增**，選擇該路徑並使用 `docker-compose.yml` 建置啟動。
4. 開啟 `http://<NAS-IP>:8089/` 即可自動探索並連線區網內的 HQPlayer。

### 方式三：本機 Node.js（Windows / macOS / Linux）

僅需 **Node.js 18+**（免執行 `npm install`）：

```bash
node server.js
```

> **Windows 使用者**：直接雙擊 `start.bat` 即可啟動並開啟 `http://localhost:8089/`。

---

## 網址快捷參數（電視牆／書籤專用）

| 參數 | 可用值 | 功能說明 |
| :--- | :--- | :--- |
| `tv` | `1` / `0` | 強制開啟／關閉 Android TV 遙控器導覽與電視流暢排版模式 |
| `display` | `cover` / `mtr` / `fusion` / `1` | 直接啟動全螢幕 **展示**、**Mtr** 或 **融合** 模式 |

**常用組合範例：**
- `http://<IP>:8089/?tv=1` — 電視遙控器一般模式
- `http://<IP>:8089/?tv=1&display=fusion` — 電視牆融合模式（封面＋規格＋波浪進度＋雙頻譜）

---

## 環境變數

| 環境變數 | 預設值 | 說明 |
| :--- | :--- | :--- |
| `PORT` | `8089` | 網頁伺服器監聽埠號 |
| `BIND_HOST` | `0.0.0.0` | 綁定網卡位址 |
| `HQP_HOST` | `auto` | 預設 `auto` 自動探索區網，或指定固定 HQPlayer IP／主機名稱 |
| `HQP_CONTROL_PORT` | `4321` | HQPlayer XML 控制 API TCP 埠號 |
| `HQP_METER_PORT` | `4322` | HQPlayer 二進位電平與 FFT 串流 TCP 埠號 |
| `HQP_WEB_PORT` | `8088` | HQPlayer Embedded 內建網頁埠號 |

---

## 近期更新摘要 / Recent Updates

### v1.2 — 自動發現、電視牆展示模式、完整 DSP 與流體波浪介面
- **中文**：新增區網免設定自動發現、Embedded／Desktop 完整原生 DSP 與預設集控制、LMS 與本地播放清單點擊切歌、3 模式全螢幕展示牆（展示／Mtr／融合）、Android TV 1080p/4K 流暢模式與防熄屏常亮，以及隨專輯配色變化的流體波浪進度條與拖曳快轉。
- **EN**: Added zero-config LAN auto-discovery, full native DSP & preset control for Embedded/Desktop, LMS & local playlist click-to-play, 3-mode Display Wall (`Display / Mtr / Fusion`), Android TV 1080p/4K smooth performance mode, Mobile/TV Keep-Awake, and album-themed fluid-wave progress bar with drag-to-seek.

### v1.1 — 11 種原廠頻譜色盤與多螢幕縮放
- **中文**：新增 11 種原廠 HQPlayer 頻譜色盤與瀑布圖即時重繪、桌面大中小自適應版面、文字與介面比例縮放，以及設定即時預覽。
- **EN**: Added all 11 official HQPlayer spectrogram color palettes with instant waterfall repaint, adaptive desktop Small/Medium/Large layouts, text & UI scaling, and live-preview settings.

### v1.0 — 首次發布
- **中文**：零外部依賴之 HQPlayer 即時網頁介面，具備動態狀態遙測、雙聲道 `Mtr` 電平與頻譜、精準 dB 防暴衝音量、雙語介面與 Docker 部署支援。
- **EN**: Zero-dependency real-time HQPlayer web client featuring live telemetry, stereo `Mtr` meters & FFT spectrogram, precision dB volume with safety guard, bilingual UI, and Docker deployment.

> 完整更新記錄請見：[CHANGELOG.md](CHANGELOG.md)

---

## 測試與授權

```bash
npm test
```

本專案採用 [MIT License](LICENSE) 開源授權。

---

## 免責聲明 / Disclaimer

### 繁體中文
- **非官方專案**：本專案為獨立社群開發之開源軟體，與 Signalyst 官方及 HQPlayer 原廠無任何附屬、贊助或合作關係。
- **商標歸屬**："HQPlayer" 及相關標誌之商標權均屬 Signalyst 所有。專案內提及之其他商標與版權亦歸其各自所有者擁有。
- **免責條款**：本軟體依「現狀」提供，不附帶任何明示或暗示之擔保。使用者須自行承擔使用風險，原作者對使用本軟體所導致之任何損害或音響設備問題（如音量設定錯誤導致之損壞）概不負責。

### English
- **Unofficial Project**: This is an independent, community-driven open-source project and is not affiliated with, endorsed by, or associated with Signalyst or the official HQPlayer software in any way.
- **Trademarks**: "HQPlayer" and any related logos or terms are trademarks of Signalyst. All other trademarks and copyrights belong to their respective owners.
- **No Warranty**: This software is provided "as is", without warranty of any kind, express or implied. Use this software at your own risk. The author(s) shall not be liable for any damages or audio equipment issues arising from the use of this software.

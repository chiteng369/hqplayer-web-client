<div align="center">

# HQPlayer Dynamic Web Client

**零外部依賴、即時動態、支援手機與電腦的 Signalyst HQPlayer 網頁遙控介面**

[![Release](https://img.shields.io/github/v/release/chiteng369/hqplayer-web-client?style=flat-square&color=52d273)](https://github.com/chiteng369/hqplayer-web-client/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg?style=flat-square)](LICENSE)
[![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-brightgreen?style=flat-square)](#)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker&logoColor=white)](docker-compose.yml)

[English](README.md) | **繁體中文**

</div>

---

## 專案簡介

**HQPlayer Dynamic Web Client** 是為 **Signalyst HQPlayer Embedded / Desktop** 打造的現代化動態網頁介面，解決內建網頁（`:8088`）不會自動更新的問題，並高度還原原廠桌面版 **HQPlayer Client** 的操作體驗。

後端採用零外部套件的輕量 Node.js 服務，直接串接 HQPlayer 原生 **TCP XML 控制協定（Port `4321`）** 與 **TCP 二進位電平／頻譜串流（Port `4322`）**，讓你在區網內的電腦、手機或平板瀏覽器上都能即時監看音訊狀態、頻譜瀑布圖並精準調整 64-bit 數位音量。

---

## 介面預覽

### 電腦版 — `Mtr` 模式（雙聲道直立電平表 ＋ 1025-bin 高密度頻譜瀑布圖 ＋ 左欄迷你封面）
![電腦版 Mtr 模式](docs/screenshots/desktop-mtr.png)

### 電腦版 — 專輯封面模式（`Mtr` 關閉）
![電腦版專輯封面模式](docs/screenshots/desktop-cover.png)

### 手機響應式介面（`390×844` — 並排雙聲道 `Mtr` ＋ 居中播控音量）
<p align="center">
  <img src="docs/screenshots/mobile-mtr.png" alt="手機版 Mtr 畫面" width="320" />
</p>

---

## 核心特色

- **即時動態引擎遙測（`TCP 4321`）**
  - 即時平滑跳動的播放時間（點擊可切換已播／剩餘時間）與進度條
  - 處理速度（`Speed`）健康色碼提示（`≥ 1.2x` 綠、`1.0–1.2x` 黃、`< 1.0x` 紅）
  - 即時顯示 `削峰 / 混疊 (Limited / Apod)`、輸入 → 輸出格式與位元率、Mode / Filter / Shaper / DAC 校正狀態
  - 左欄頂部內建 **Input / Output 緩衝區水位條**，一眼判斷串流來源與 CPU 算力健康度
- **原廠風格 `Mtr` 模式（`TCP 4322`）**
  - 開啟底部 **`Mtr`** 開關即可切換為 **左／右雙聲道直立 dBFS 電平表**（含黃線 `MaxP`、青線 `MaxR`、深綠 `Peak`、亮綠 `RMS` 與兩位小數數值）
  - 原生全解析度 **`1025-bin`、~43 FPS 零丟幀連續捲動 FFT 頻譜瀑布圖**（`0` ～ `Nyquist Hz`）
  - 內建 **11 種原廠 HQPlayer Client 頻譜色盤**（`white-black`、`hsv`、`light`、`temp`、`black-white-red`、`black-green-red`、`black-green-white`、`black-green-yellow`、`black-green-red-yellow`、`black-green`、`black-white`），附即時色階預覽條與整張瀑布圖瞬間重繪
  - 開啟 `Mtr` 時自動將專輯封面縮圖移至左欄下方空白處，點擊即可放大回封面模式
- **對 HQPlayer 零閒置負擔**
  - 當沒有任何瀏覽器開啟網頁時，後端自動關閉 Port `4322` 串流並暫停 Port `4321` 輪詢，對音訊主機維持 **0% 額外 CPU 負載**
- **精準 dB 音量控制與防炸喇叭保護**
  - 嚴格遵守 HQPlayer 的 `<VolumeRange/>` 上下限（無法超過安全最大值）
  - 支援精密滑桿、`±1 dB` 微調鍵、仿原廠滾輪／拖曳式 dB 轉盤、靜音還原與鍵盤快捷鍵
  - 內建「**單次調升超過 `+6 dB` 跳出確認**」保護，避免手機誤觸滑桿突然暴衝
- **免設定區網自動發現與頂部一鍵切換伺服器**
  - 預設 `HQP_HOST=auto`，開箱即自動探索區網內所有 HQPlayer Embedded 與 Desktop（SSDP ＋ TCP `4321` `<GetInfo/>`），頂部清單可隨時切換或改用手動 IP
- **動態流體波浪進度條與專輯主色提取（`--theme-color`）**
  - 60 FPS HiDPI 雙諧波流體波浪進度條，支援滑鼠／觸控拖曳快轉（`POST /api/seek`）、白邊空心滑塊、重度高斯模糊專輯背景與自動擷取封面主色調
- **咖啡店電視牆 3 模式全螢幕展示 ＋ Android TV 遙控器支援**
  - 內建滿版「**展示／Mtr／融合**」三種展示模式（`?display=cover|mtr|fusion`），含電子布告欄大字排版、對稱 2×2 規格卡、`接下來 · UP NEXT` 預告與閒置自動隱藏工具列
  - 支援 Android TV 2D D-Pad 方向鍵導覽（`?tv=1`）、OLED 防烙印微位移與雙層手機／TV 防熄屏常亮（HTTPS 與區網純 HTTP 皆適用）
- **原生 TCP `4321` 完整 7 大 DSP 控制 ＋ LMS／本地播放清單整合**
  - 同時支援 Embedded 與 Desktop 的模式、`1x`/`Nx` 濾波器、調變器、輸出取樣率、輸入來源、矩陣設定檔、預設集與重複／隨機／自適應增益／反相／卷積開關
  - 自動偵測 LMS HQPlayer Bridge 串流，提供縮圖清單預覽、快速搜尋與點擊切歌；同步支援 HQPlayer Desktop 超過 1 MB 之本地清單與內嵌封面解碼
- **桌面大中小自適應、行動裝置最佳化與雙語介面**
  - 桌面版隨視窗大小自動切換 **小／中／大** 三段比例，亦可於右上角齒輪（**⚙**）手動設定 **桌面版面**、**文字大小（小／中／大）** 與 **介面比例（`75% ～ 130%`＋一鍵重設）**
  - 手機螢幕（`≤ 780px`）自動切為居中單欄排版，第一屏即可操作封面／並排雙聲道 `Mtr` 與完整播控音量
  - 齒輪設定支援「**即時預覽 ＋ 取消／Esc 還原 ＋ 儲存才寫入**」，僅改介面偏好時不會中斷 HQPlayer 連線
  - 內建 **繁體中文 / English** 即時切換並自動記憶

---

## 系統架構

```mermaid
flowchart LR
    Browser["瀏覽器 (電腦 / 手機 / 平板)"]
    Node["hqplayer-web-client (Node.js :8089)"]
    TCP4321["HQPlayer :4321 (XML 控制 API)"]
    TCP4322["HQPlayer :4322 (二進位電平與 1025-bin FFT)"]
    HTTP8088["HQPlayer :8088 (封面代理與 DSP 清單)"]

    Browser -- "HTTP GET / ＋ 封面代理" --> Node
    Browser -- "POST /api/volume, /api/control, /api/dsp" --> Node
    Node -- "SSE 即時推送 (狀態 ＋ ~43fps 電平/頻譜)" --> Browser
    Node <-- "長連線 XML 協定" --> TCP4321
    Node <-- "按需開啟之二進位串流" --> TCP4322
    Node -- "代理 /cover/current 與 DSP 設定" --> HTTP8088
```

---

## 快速安裝與部署

### 方式一：Docker Compose（Linux / NAS 推薦）

```bash
git clone https://github.com/chiteng369/hqplayer-web-client.git
cd hqplayer-web-client
cp .env.example .env
# 編輯 .env，將 HQP_HOST 改為你的 HQPlayer 主機 IP（例如 192.168.1.100）
docker compose up -d --build
```

啟動後，區網內任何裝置開啟 `http://<主機IP>:8089/` 即可使用。

### 方式二：Synology DSM（Container Manager 圖形化部署）

1. 前往 [GitHub Releases](https://github.com/chiteng369/hqplayer-web-client/releases) 下載 `hqplayer-web-client-v1.2.0-docker.zip`。
2. 打開 DSM **File Station**，在 `/docker` 下建立 `hqplayer-web-client` 資料夾，上傳 ZIP 後按右鍵選「**解壓縮 → 解壓縮到此處**」。
3. 打開 **Container Manager → 專案（Project）→ 新增（Create）**：
   - **路徑**：選擇 `/docker/hqplayer-web-client`
   - **來源**：選用現有的 `docker-compose.yml` → 下一步建置並啟動
4. 開啟 `http://<NAS-IP>:8089/` 即可自動探索並連線區網 HQPlayer（`HQP_HOST=auto`），亦可點右上角齒輪（**⚙**）改為手動主機 IP。

### 方式三：本機 Node.js 直接啟動（Windows / macOS / Linux）

只需安裝 **Node.js 18+**（**免執行 `npm install`**）：

```bash
HQP_HOST=192.168.1.100 node server.js
```

> **Windows 使用者**：直接雙擊 `start.bat` 即可啟動並自動開啟 `http://localhost:8089/`，接著在網頁右上角齒輪（**⚙**）填入你的 HQPlayer IP 即可連線。

---

## 環境變數說明

| 環境變數 | 預設值 | 說明 |
| :--- | :--- | :--- |
| `PORT` | `8089` | 網頁伺服器監聽埠號 |
| `BIND_HOST` | `0.0.0.0` | 綁定網卡位址 |
| `HQP_HOST` | `auto` | 預設 `auto` 自動發現區網伺服器，或指定固定 HQPlayer IP／主機名稱（亦可在網頁齒輪中修改） |
| `HQP_CONTROL_PORT` | `4321` | HQPlayer XML 控制 API TCP 埠號 |
| `HQP_METER_PORT` | `4322` | HQPlayer 二進位電平與 FFT 串流 TCP 埠號 |
| `HQP_WEB_PORT` | `8088` | HQPlayer Embedded 內建網頁埠號（用於封面代理與 DSP 清單） |

---

## 操作技巧與狀態判讀

### 快捷鍵與音量控制

| 操作 / 快捷鍵 | 功能說明 |
| :--- | :--- |
| `↑` / `↓` | 音量 `+1 dB` / `-1 dB` |
| `M` | 靜音／取消靜音（自動恢復靜音前音量） |
| `Space` | 播放／暫停 |
| 右下角圓形 dB 轉盤 | 滑鼠滾輪滾動或手指上下拖曳微調音量 |
| 點擊左欄「**時間**」列 | 切換顯示已播時間（`1:49 / 5:08`）或剩餘時間（`-3:19 / 5:08`） |
| 點擊左欄下方**迷你封面** | 關閉 `Mtr` 並放大回中央大封面 |

### 左欄頂部兩條綠色緩衝區水位條怎麼看？

- **上面那條（`Input` 輸入緩衝）**：上游來源（如 LMS / Roon / UPnP）預讀進 HQPlayer 的音訊存量。正常播放約 `70–100%`；若歌曲播到一半驟降至 `0%`，代表上游串流或區網讀取變慢。
- **下面那條（`Output` 輸出緩衝）**：HQPlayer 算完升頻與調變、準備送給 DAC / NAA 的成品存量。正常應維持 `95–100%` 滿格；若明顯往下掉，代表 CPU 算力不足（`處理速度 < 1.0x`）或後端 NAA 連線異常。

---

## 開發與測試

```bash
npm test
```

## 授權條款

本專案採用 [MIT License](LICENSE) 開源授權。

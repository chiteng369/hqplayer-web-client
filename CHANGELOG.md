# Changelog / 更新記錄

All notable changes to **HQPlayer Dynamic Web Client** are documented below in **English** and **繁體中文**.

---

## [1.2.3] - 2026-12-22

### English
- **LMS / SpotOn Metadata & Album Cover Fix**: Automatically resolves real track title, artist, album, and high-resolution cover art from LMS `remoteMeta` and `/music/current/cover.jpg` whenever HQPlayer receives placeholder metadata (`Loading...`) or generic placeholder artwork (`/html/images/cover.png`).
- **Gapless Multi-Track LMS Bridge Support**: Preserves LMS bridge pairing when gapless pre-queueing raises HQPlayer's `tracks_total` to `2+` with `/hqp/` URIs, keeping duration, playlist sync, transport, seek, and cover art intact.
- **Faster Remote Stream Sync**: Added adaptive LMS polling (`1.2s` while metadata is unresolved, `2.5s` for remote streams) and `coverKey`-aware frontend cover cache invalidation.

### 繁體中文
- **修復 LMS／SpotOn 專輯封面與播放資訊顯示異常**：當 HQPlayer 收到佔位曲名（如 `Loading...`）或 LMS 預設灰碟封面（`/html/images/cover.png`）時，自動優先由 LMS `remoteMeta` 與 `/music/current/cover.jpg` 補齊真實歌名、演出者、專輯與高解析度封面。
- **支援 LMS 無縫播放多曲目排隊（Gapless）**：當 LMS Bridge 預先排隊下一首導致 HQPlayer `tracks_total >= 2` 時，改以 `/hqp/` URI 精準維持 LMS 橋接，避免播放清單、總曲長、快轉與封面中斷。
- **加速遠端串流資訊同步**：新增自適應 LMS 狀態輪詢（佔位資訊未解析時 `1.2s` 快速重試、遠端串流 `2.5s` 偵測切歌與封面變更）與前端 `coverKey` 封面快取更新。

---

## [1.2.2] - 2026-12-04

### English
- **LMS Streaming Duration & Post-Seek Sync**: Automatically resolves total track duration (`duration`) and post-seek elapsed time from LMS for Spotify / Qobuz / Tidal chunked streams where HQPlayer reports `0:00`.
- **Native HQPlayer Desktop & Embedded Seek Fix**: Fixed native TCP `4321` seek XML attribute to `<Seek position="..."/>`, enabling instant drag-to-seek and arrow-key scrubbing on HQPlayer Desktop 6.x & Embedded local playlists.

### 繁體中文
- **LMS 串流總曲長與快轉時間同步**：針對 Spotify／Qobuz／Tidal 等即時轉檔串流在 HQPlayer 回報 `0:00` 的情境，自動由 LMS 補齊完整曲長與快轉後已播進度，讓流體波浪進度條與拖曳快轉完整運作。
- **修正原生 HQPlayer Desktop／Embedded 拖曳快轉**：修正 TCP `4321` 原生快轉 XML 屬性為 `<Seek position="..."/>`，完整支援 HQPlayer Desktop 6.x 與 Embedded 本地清單即時調整進度。

---

## [1.2.1] - 2026-12-04

### English
- **Zero-Overflow 1080p / 4K Android TV Layouts**: Refined single-viewport scaling across `540p` (`1080p@2x` / `4K@4x`), `720p`, `1080p`, and native `4K` across all standard and Display modes.
- **TV GPU Smoothness Boost**: Pre-baked seamless 16:9 mipmap PNG backdrops, disabled per-frame `backdrop-filter` stalls on TV, cached canvas dimensions, and lightweight TV spectrogram rendering.
- **Sleek Fluid-Wave Progress & Mobile Display Polish**: Slimmed fluid-wave progress bar & hollow thumb with seamless bleed padding, removed boxy title shadow in Display Mode, fixed portrait mobile Display layouts, and refreshed all 5 README screenshots.

### 繁體中文
- **1080p / 4K Android TV 全解析度合框最佳化**：全面支援 `540p`（`1080p@2x`／`4K@4x`）、`720p`、`1080p` 與原生 `4K`，確保所有一般與展示畫面零溢出。
- **電視 GPU 流暢度大幅加速**：改為換歌一次預烘焙 16:9 無縫漸層背景、關閉電視每幀毛玻璃回讀、快取畫布尺寸與輕量化電視頻譜渲染。
- **纖細流體波浪進度條與行動展示修整**：進度條與空心滑塊瘦身並加入無縫出血區、移除展示模式標題方塊陰影、修復手機直式展示排版，並全面重拍 5 張最新預覽圖與雙語文件。

---

## [1.2.0] - 2026-12-04

### English
- **Plug-and-Play LAN Auto-Discovery**: Automatically discovers HQPlayer Embedded & Desktop servers on the LAN (`HQP_HOST=auto`) with an instant top-bar server switcher.
- **Full Native DSP & Control Suite**: Unified Mode, `1x`/`Nx` Filters, Modulators, Output Rates, Input Sources, Matrix Profiles, Configuration Presets, and engine toggles for both Embedded and Desktop.
- **LMS & Local Playlist Integration**: Auto-detects LMS Bridge queues and supports HQPlayer Desktop local playlists with thumbnails, search filter, and click-to-play track jumping.
- **3-Mode Display Wall (`Display / Mtr / Fusion`)**: Full-bleed signage layouts for TV walls and mobile devices with symmetric spec cards, `UP NEXT` preview, and auto-hiding toolbar.
- **Android TV 1080p/4K & Mobile Keep-Awake**: 2D D-Pad remote navigation (`?tv=1`), zero-overflow 1080p/4K TV layouts, GPU-lightweight smooth TV rendering, OLED anti-burn-in drift, and Keep-Awake across HTTPS and LAN HTTP.
- **Dynamic Album Theme & Fluid-Wave Progress Bar**: Album cover dominant-color extraction, slender animated fluid-wave progress bar with drag-to-seek, hollow white-bordered thumb, and seamless atmospheric blurred backdrop.

### 繁體中文
- **區網免設定自動發現**：預設 `HQP_HOST=auto` 自動探索區網內所有 HQPlayer Embedded 與 Desktop，並提供頂部一鍵切換選單。
- **完整原生 DSP 與引擎控制**：同步支援 Embedded 與 Desktop 的模式、`1x`/`Nx` 濾波器、調變器、輸出取樣率、輸入來源、矩陣設定檔、預設集與各項開關。
- **LMS 與本地播放清單整合**：自動識別 LMS 串流清單並支援 HQPlayer Desktop 本地清單，提供封面縮圖預覽、即時搜尋與點擊切歌。
- **3 模式全螢幕展示牆（展示／Mtr／融合）**：適用電視牆與手機的滿版展示介面，附對稱規格卡、`接下來 · UP NEXT` 預告與自動隱藏工具列。
- **Android TV 1080p/4K 流暢模式與防熄屏**：支援 2D 遙控器方向鍵導覽（`?tv=1`）、全解析度合框排版、電視低負載流暢渲染、OLED 防烙印與手機／TV 常亮。
- **專輯主色與動態流體波浪進度條**：自動擷取專輯主色調，搭配纖細動態波浪進度條與拖曳快轉、空心白邊滑塊與無縫氛圍模糊背景。

---

## [1.1.0] - 2026-11-30

### English
- **11 Official Spectrogram Color Palettes**: Full suite of official HQPlayer Client palettes with live gradient preview and instant full-waterfall repaint.
- **Adaptive Desktop Tiers & Scaling**: Auto Small/Medium/Large desktop layouts, independent text size & UI scale (`75%–130%`), and live-preview settings with Cancel/Esc revert.

### 繁體中文
- **11 種原廠頻譜色盤**：完整收錄原廠 HQPlayer Client 色盤，附即時色階預覽與瀑布圖瞬間重繪。
- **桌面大中小自適應與縮放**：自動切換小／中／大三段版面，提供獨立文字大小與介面比例（`75%–130%`）調整與設定即時預覽／取消還原。

---

## [1.0.0] - 2026-11-29

### English
- **Initial Release**: Zero-dependency real-time HQPlayer web client with live engine telemetry, dual-channel `Mtr` meters & 1025-bin FFT spectrogram, precision dB volume control with `+6 dB` safety guard, zero idle load, bilingual UI, and Docker / Synology NAS support.

### 繁體中文
- **首次發布**：零外部依賴的 HQPlayer 即時網頁介面，提供引擎狀態遙測、雙聲道 `Mtr` 電平表與高密度 FFT 頻譜、精準 dB 音量與 `+6 dB` 防暴衝保護、零閒置負載、中英雙語介面與 Docker／Synology NAS 部署支援。

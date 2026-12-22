'use strict';

(() => {
  const $ = (id) => document.getElementById(id);

  // --- Internationalization (Traditional Chinese / English) ---
  const I18N = {
    zh: {
      connStatus: '連線狀態',
      connecting: '連線中…',
      reconnectingHost: (h, p) => `嘗試重連 ${h}:${p}…`,
      reconnectingServer: '與網頁後端重連中…',
      settingsTitle: '連線與偏好設定',
      settingsModalTitle: '連線與偏好設定',
      bufferTooltip: 'Input / Output 緩衝區水位',
      timeTooltip: '點擊切換已播時間／剩餘時間',
      lblTrack: '曲目:',
      lblTime: '時間:',
      lblSpeed: '處理速度:',
      lblArtist: '演出者:',
      lblAlbum: '專輯:',
      lblSong: '歌曲:',
      lblLimits: '削峰 / 混疊:',
      lblFormat: '格式:',
      lblBitrate: '位元率:',
      lblMode: '模式:',
      lblFilter: '濾波器:',
      lblShaper: '調變器:',
      lblCorrection: 'DAC 校正:',
      waitingPlayback: '等待播放中',
      loadingCover: '載入封面中…',
      noCover: '無專輯封面',
      notPlaying: '未播放',
      tabPlaylist: '播放清單',
      tabDsp: 'DSP 設定',
      playlistEmpty: '目前沒有曲目',
      plLocateTooltip: '點擊捲動定位目前播放曲目',
      plSearchTooltip: '篩選播放清單',
      plRefreshTooltip: '重新整理播放清單',
      plSearchPlaceholder: '篩選歌名、演出者、專輯…',
      plPreviewOnly: '僅供預覽',
      plClickToPlay: '點擊切歌',
      plNoMatches: '找不到符合條件的曲目',
      plSummaryCount: (n, dur) => (dur ? `共 ${n} 首 · ${dur}` : `共 ${n} 首`),
      plSummaryFiltered: (shown, total) => `顯示 ${shown} / ${total} 首`,
      toastPlaylistRefreshed: '已重新同步播放清單',
      dspLocked: '已鎖定防誤觸',
      dspUnlocked: '已解鎖（套用將重啟引擎）',
      dspUnlockBtn: '解鎖修改',
      dspLockBtn: '重新鎖定',
      dspMode: '模式 (Mode)',
      dspFilter1x: '1x 濾波器',
      dspFilterNx: 'Nx 濾波器',
      dspShaper: '調變器 / Dither',
      dspRate: '輸出取樣率',
      dspInput: '輸入來源 (Input)',
      dspMatrix: '矩陣 / 混音設定檔 (Matrix)',
      dspPreset: '完整設定檔預設集 (Presets)',
      btnLoadPreset: '載入',
      optInputPlaylist: '網路 / 播放清單（預設）',
      optMatrixNone: '停用（預設直通）',
      optPresetNone: '伺服器無已儲存預設集',
      tglRepeat: '重複',
      tglShuffle: '隨機',
      tglAdaptive: '自適應增益',
      tglInvert: '反相',
      tglConvolution: '卷積',
      repeatOff: 'OFF',
      repeatAll: 'ALL',
      repeatTrack: '1',
      toastPresetLoaded: (p) => `已載入設定預設集：${p}`,
      toastPresetFail: (e) => `載入預設集失敗：${e}`,
      toastToggleFail: (e) => `切換失敗：${e}`,
      dspRefresh: '重新讀取',
      dspApply: '套用 DSP',
      btnPrev: '上一首',
      btnPlay: '播放 (Space)',
      btnPause: '暫停',
      btnStop: '停止',
      btnNext: '下一首',
      mtrTooltip: '切換雙聲道電平表與即時頻譜瀑布圖 (Mtr)',
      miniCoverTooltip: '點擊放大專輯封面（關閉 Mtr）',
      btnMute: '靜音 / 恢復 (M)',
      volDownTooltip: '音量 -1 dB (↓)',
      volUpTooltip: '音量 +1 dB (↑)',
      dialTooltip: '滾動滑鼠滾輪或上下拖曳微調音量',
      volGuardTitle: '音量安全確認',
      volGuardBody: (cur, delta, target) =>
        `目前音量為 ${cur} dB，即將一次調升 +${delta} dB 至 ${target} dB，確認要調整嗎？`,
      btnCancel: '取消',
      btnConfirm: '確認調整',
      lblLanguage: '介面語言 / Language',
      lblSpecPalette: '頻譜色盤 / Spectrogram Palette',
      lblPaletteLow: '低 (-132 dB)',
      lblPaletteHigh: '高 (-12 dB)',
      lblLayoutSize: '桌面版面',
      lblFontSize: '文字大小',
      lblUiScale: '介面比例',
      optAuto: '自動（隨視窗）',
      optSmall: '小',
      optMedium: '中',
      optLarge: '大',
      btnReset: '重設',
      serverPickerTooltip: '點擊切換區網 HQPlayer 伺服器或重新掃描',
      discoveredServersTitle: '區網探索到的 HQPlayer',
      btnScanServers: '重新掃描',
      btnScanningServers: '掃描中…',
      btnManualSetup: '自訂主機…',
      lblConnMode: '伺服器連線方式',
      optConnAuto: '自動發現區網伺服器',
      optConnManual: '手動自訂主機 IP',
      lblDiscoveredSelect: '選擇已發現的 HQPlayer',
      scanningServers: '正在掃描區網…',
      noServersFound: '區網尚未發現 HQPlayer，可重掃或改用手動自訂',
      foundServersCount: (n) => `已發現 ${n} 台 HQPlayer 伺服器`,
      autoSearchingMeta: '正在自動搜尋區網 HQPlayer…',
      toastServerSwitched: (name, host) => `已切換伺服器：${name} (${host})`,
      toastScanDone: (n) => (n > 0 ? `掃描完成：找到 ${n} 台 HQPlayer` : '掃描完成：未找到區網 HQPlayer'),
      toastHostRequired: '手動模式請輸入 HQPlayer 主機 IP 或名稱',
      lblHost: 'HQPlayer 主機 IP / Hostname',
      lblVolGuard: '單次調升超過 +6 dB 時跳出防暴衝確認',
      displayModeTitle: '純展示大畫面模式（客廳 / TV）',
      dispModeCover: '展示',
      dispModeMtr: 'Mtr',
      dispModeFusion: '融合',
      dispNowPlaying: 'NOW PLAYING',
      dispPaused: 'PAUSED',
      dispStandby: 'STANDBY',
      dispUpNext: '接下來 · UP NEXT',
      btnExitDisplay: '退出 (Esc)',
      lblTvMode: 'TV 遙控器模式 (Android TV / D-Pad)',
      optTvAuto: '自動偵測',
      optTvOn: '開啟 (TV 遙控器導覽)',
      optTvOff: '關閉',
      lblKeepAwake: '預覽時保持螢幕常亮（防手機／TV 熄屏）',
      lblOledShift: 'TV 模式啟用 OLED 輕微防烙印像素位移',
      wlNative: '常亮中 (原生)',
      wlVideo: '常亮中 (HTTP)',
      wlArmed: '輕觸後啟用',
      wlOff: '已關閉',
      btnClose: '關閉',
      btnSave: '儲存設定',
      statePlaying: '播放中',
      statePaused: '已暫停',
      stateStopped: '已停止',
      corrDisabled: '停用',
      corrEnabled: '啟用',
      toastVolFail: (e) => `音量調整失敗：${e}`,
      toastBackendErr: '無法連線至後端伺服器',
      toastActionFail: (e) => `操作失敗：${e}`,
      toastTransportErr: '傳送播放指令失敗',
      toastDspLoadErr: (e) => `讀取 DSP 設定失敗：${e}`,
      toastDspRefreshed: '已重新讀取 HQPlayer DSP 設定',
      toastDspApplying: '套用 DSP 設定中…',
      toastDspApplied: 'DSP 設定已套用',
      toastDspApplyFail: (e) => `套用失敗：${e}`,
      toastDspConnErr: '套用 DSP 時連線失敗',
      toastSettingsSaved: (h) => `設定已儲存（主機：${h}）`,
      toastPrefsSaved: '偏好設定已儲存',
      toastSettingsErr: '儲存設定失敗',
    },
    en: {
      connStatus: 'Connection status',
      connecting: 'Connecting…',
      reconnectingHost: (h, p) => `Reconnecting to ${h}:${p}…`,
      reconnectingServer: 'Reconnecting to web server…',
      settingsTitle: 'Connection & Preferences',
      settingsModalTitle: 'Connection & Preferences',
      bufferTooltip: 'Input / Output Buffer Fill',
      timeTooltip: 'Click to toggle elapsed / remaining time',
      lblTrack: 'Track:',
      lblTime: 'Time:',
      lblSpeed: 'Speed:',
      lblArtist: 'Artist:',
      lblAlbum: 'Album:',
      lblSong: 'Song:',
      lblLimits: 'Limited / Apod:',
      lblFormat: 'Format:',
      lblBitrate: 'Bitrate:',
      lblMode: 'Mode:',
      lblFilter: 'Filter:',
      lblShaper: 'Shaper:',
      lblCorrection: 'Correction:',
      waitingPlayback: 'Waiting for playback',
      loadingCover: 'Loading cover…',
      noCover: 'No album cover',
      notPlaying: 'Not playing',
      tabPlaylist: 'Playlist',
      tabDsp: 'DSP',
      playlistEmpty: 'No tracks in queue',
      plLocateTooltip: 'Scroll to currently playing track',
      plSearchTooltip: 'Filter playlist',
      plRefreshTooltip: 'Refresh playlist',
      plSearchPlaceholder: 'Filter title, artist, album…',
      plPreviewOnly: 'Preview Only',
      plClickToPlay: 'Click to play',
      plNoMatches: 'No matching tracks',
      plSummaryCount: (n, dur) => (dur ? `${n} track${n === 1 ? '' : 's'} · ${dur}` : `${n} track${n === 1 ? '' : 's'}`),
      plSummaryFiltered: (shown, total) => `Showing ${shown} of ${total}`,
      toastPlaylistRefreshed: 'Playlist synced',
      dspLocked: 'Locked (safe mode)',
      dspUnlocked: 'Unlocked (applying restarts engine)',
      dspUnlockBtn: 'Unlock',
      dspLockBtn: 'Lock',
      dspMode: 'Mode',
      dspFilter1x: '1x Filter',
      dspFilterNx: 'Nx Filter',
      dspShaper: 'Shaper / Dither',
      dspRate: 'Output Rate',
      dspInput: 'Input Source',
      dspMatrix: 'Matrix / Upmixing Profile',
      dspPreset: 'Configuration Presets',
      btnLoadPreset: 'Load',
      optInputPlaylist: 'Network / Playlist (Default)',
      optMatrixNone: 'Disabled (Direct)',
      optPresetNone: 'No saved presets on server',
      tglRepeat: 'Repeat',
      tglShuffle: 'Shuffle',
      tglAdaptive: 'Adaptive',
      tglInvert: 'Invert',
      tglConvolution: 'Convolution',
      repeatOff: 'OFF',
      repeatAll: 'ALL',
      repeatTrack: '1',
      toastPresetLoaded: (p) => `Loaded preset: ${p}`,
      toastPresetFail: (e) => `Failed to load preset: ${e}`,
      toastToggleFail: (e) => `Toggle failed: ${e}`,
      dspRefresh: 'Refresh',
      dspApply: 'Apply DSP',
      btnPrev: 'Previous',
      btnPlay: 'Play (Space)',
      btnPause: 'Pause',
      btnStop: 'Stop',
      btnNext: 'Next',
      mtrTooltip: 'Toggle dual-channel VU meters & spectrogram (Mtr)',
      miniCoverTooltip: 'Click to expand album cover (turn off Mtr)',
      btnMute: 'Mute / Unmute (M)',
      volDownTooltip: 'Volume -1 dB (↓)',
      volUpTooltip: 'Volume +1 dB (↑)',
      dialTooltip: 'Scroll wheel or drag vertically to adjust volume',
      volGuardTitle: 'Volume Safety Check',
      volGuardBody: (cur, delta, target) =>
        `Current volume is ${cur} dB. Increase by +${delta} dB to ${target} dB?`,
      btnCancel: 'Cancel',
      btnConfirm: 'Confirm',
      lblLanguage: 'Language / 介面語言',
      lblSpecPalette: 'Spectrogram Palette',
      lblPaletteLow: 'Low (-132 dB)',
      lblPaletteHigh: 'High (-12 dB)',
      lblLayoutSize: 'Desktop Layout',
      lblFontSize: 'Text Size',
      lblUiScale: 'UI Scale',
      optAuto: 'Auto (Window)',
      optSmall: 'Small',
      optMedium: 'Medium',
      optLarge: 'Large',
      btnReset: 'Reset',
      serverPickerTooltip: 'Click to switch LAN HQPlayer server or rescan',
      discoveredServersTitle: 'Discovered LAN HQPlayer Servers',
      btnScanServers: 'Rescan',
      btnScanningServers: 'Scanning…',
      btnManualSetup: 'Custom Host…',
      lblConnMode: 'Server Connection Mode',
      optConnAuto: 'Auto-Discover LAN Servers',
      optConnManual: 'Manual Custom Host / IP',
      lblDiscoveredSelect: 'Select Discovered HQPlayer',
      scanningServers: 'Scanning local network…',
      noServersFound: 'No HQPlayer servers found on LAN — rescan or switch to Manual',
      foundServersCount: (n) => `Found ${n} HQPlayer server${n === 1 ? '' : 's'}`,
      autoSearchingMeta: 'Auto-discovering HQPlayer on LAN…',
      toastServerSwitched: (name, host) => `Switched server: ${name} (${host})`,
      toastScanDone: (n) => (n > 0 ? `Scan complete: ${n} server${n === 1 ? '' : 's'} found` : 'Scan complete: no HQPlayer found'),
      toastHostRequired: 'Please enter a valid HQPlayer host IP or hostname',
      lblHost: 'HQPlayer Host IP / Hostname',
      lblVolGuard: 'Confirm single volume jumps above +6 dB',
      displayModeTitle: 'Living-Room Display Mode (TV / Fullscreen)',
      dispModeCover: 'Display',
      dispModeMtr: 'Mtr',
      dispModeFusion: 'Fusion',
      dispNowPlaying: 'NOW PLAYING',
      dispPaused: 'PAUSED',
      dispStandby: 'STANDBY',
      dispUpNext: 'UP NEXT',
      btnExitDisplay: 'Exit (Esc)',
      lblTvMode: 'TV Remote Mode (Android TV / D-Pad)',
      optTvAuto: 'Auto-Detect',
      optTvOn: 'On (TV D-Pad Navigation)',
      optTvOff: 'Off',
      lblKeepAwake: 'Keep screen awake while viewing (Mobile / TV)',
      lblOledShift: 'Enable subtle OLED anti-burn-in pixel shift in TV mode',
      wlNative: 'Awake (Native)',
      wlVideo: 'Awake (HTTP)',
      wlArmed: 'Armed (Tap)',
      wlOff: 'Off',
      btnClose: 'Close',
      btnSave: 'Save',
      statePlaying: 'Playing',
      statePaused: 'Paused',
      stateStopped: 'Stopped',
      corrDisabled: 'disabled',
      corrEnabled: 'enabled',
      toastVolFail: (e) => `Volume update failed: ${e}`,
      toastBackendErr: 'Unable to reach backend server',
      toastActionFail: (e) => `Command failed: ${e}`,
      toastTransportErr: 'Failed to send transport command',
      toastDspLoadErr: (e) => `Failed to load DSP options: ${e}`,
      toastDspRefreshed: 'Reloaded HQPlayer DSP options',
      toastDspApplying: 'Applying DSP settings…',
      toastDspApplied: 'DSP settings applied',
      toastDspApplyFail: (e) => `Apply failed: ${e}`,
      toastDspConnErr: 'Connection error while applying DSP',
      toastSettingsSaved: (h) => `Settings saved (Host: ${h})`,
      toastPrefsSaved: 'Preferences saved',
      toastSettingsErr: 'Failed to save settings',
    },
  };

  // Official HQPlayer spectrogram color palettes (from /palettes.js)
  const PALETTES = window.HQP_PALETTES;
  const FONT_SCALE_MAP = { sm: 0.88, md: 1.0, lg: 1.16 };

  function loadStoredUiScale() {
    const stored = localStorage.getItem('hqp_ui_scale');
    if (stored === null || stored === '') return 100;
    const raw = Number(stored);
    if (!Number.isFinite(raw) || raw <= 0) return 100;
    return Math.max(75, Math.min(130, Math.round(raw / 5) * 5));
  }

  function loadStoredChoice(key, allowed, fallback) {
    const val = localStorage.getItem(key);
    return allowed.includes(val) ? val : fallback;
  }

  // App state
  const state = {
    lang: localStorage.getItem('hqp_lang') === 'en' ? 'en' : 'zh',
    specPalette: PALETTES.resolvePaletteName(localStorage.getItem('hqp_spec_palette') || PALETTES.DEFAULT_PALETTE),
    layoutSize: loadStoredChoice('hqp_layout_size', ['auto', 'sm', 'md', 'lg'], 'auto'),
    fontSize: loadStoredChoice('hqp_font_size', ['sm', 'md', 'lg'], 'md'),
    uiScale: loadStoredUiScale(),
    tvPref: loadStoredChoice('hqp_tv_mode', ['auto', 'on', 'off'], 'auto'),
    tvActive: false,
    displayMode: false,
    displayStyle: loadStoredChoice('hqp_display_style', ['cover', 'mtr', 'fusion'], 'fusion'),
    keepAwake: localStorage.getItem('hqp_keep_awake') !== '0',
    oledShift: localStorage.getItem('hqp_oled_shift') !== '0',
    connected: false,
    config: { mode: 'auto', host: '', controlPort: 4321, meterPort: 4322, webPort: 8088 },
    servers: [],
    scanningServers: false,
    info: null,
    status: null,
    volumeRange: { enabled: true, min: -60, max: -6 },
    playlist: [],
    hqplayerPlaylist: [],
    playlistMeta: { source: 'hqplayer', playerName: '', lmsOrigin: '', activeIndex: -1, totalTracks: 0, offset: 0 },
    playlistFilter: '',
    lastAutoScrolledKey: '',
    isHoveringPlaylist: false,
    showRemaining: false,
    mtrActive: false,
    volGuardEnabled: localStorage.getItem('hqp_vol_guard') !== '0',
    muted: false,
    preMuteVol: -30,
    isUserDraggingVol: false,
    pendingVolumeTimer: null,
    lastUserVolTs: 0,
    lastCoverKey: '',
    coverLoadSeq: 0,
    transportBusy: false,
    activeBackdrop: 'a',
    dspUnlocked: false,
    dspLoaded: false,
    dspCaps: null,
    engineState: {
      repeat: 0,
      random: false,
      adaptive: false,
      invert: false,
      convolution: false,
    },
    pendingJumpTarget: null,
    nyquist: 22050,
    lastAxisNyquist: 0,
    themeRgb: [82, 210, 115],
    themeRgbTarget: [82, 210, 115],
    progressPct: 0,
    isDraggingProgress: false,
    dragProgressPct: 0,
    lastSeekTs: 0,
    wavePhase: 0,
    waveAmp: 0,
    lastWaveTs: 0,
    channels: [
      { maxPeak: -120, peak: -120, rms: -120, maxRms: -120, dispPeak: -120, dispRms: -120 },
      { maxPeak: -120, peak: -120, rms: -120, maxRms: -120, dispPeak: -120, dispRms: -120 },
    ],
  };

  let activeLut = PALETTES.buildPaletteLut(state.specPalette);

  // --- Keep-Awake (Mobile + TV) & Universal Android TV Mode ---
  const wakeLockCtrl = window.HQP_WAKELOCK
    ? window.HQP_WAKELOCK.createWakeLockController()
    : { enable() {}, disable() {}, getStatus: () => 'off', onStatusChange: () => () => {} };

  let oledShiftTimer = null;
  let oledShiftStep = 0;
  const OLED_OFFSETS = [
    [0, 0],
    [2, 1],
    [3, -2],
    [-2, -2],
    [-3, 2],
    [1, 3],
  ];

  function updateWakeLockBadge(mode) {
    const pill = $('wakelock-status-pill');
    if (!pill) return;
    const map = {
      native: tr('wlNative'),
      video: tr('wlVideo'),
      armed: tr('wlArmed'),
      off: tr('wlOff'),
    };
    pill.textContent = map[mode] || tr('wlOff');
    pill.classList.toggle('active', mode === 'native' || mode === 'video');
  }

  wakeLockCtrl.onStatusChange((mode) => updateWakeLockBadge(mode));

  function updateOledShiftTimer() {
    const shouldRun = state.tvActive && state.oledShift;
    document.documentElement.dataset.oledShift = shouldRun ? '1' : '0';
    if (!shouldRun) {
      if (oledShiftTimer) {
        clearInterval(oledShiftTimer);
        oledShiftTimer = null;
      }
      document.documentElement.style.setProperty('--oled-x', '0px');
      document.documentElement.style.setProperty('--oled-y', '0px');
      return;
    }
    if (!oledShiftTimer) {
      oledShiftTimer = setInterval(() => {
        oledShiftStep = (oledShiftStep + 1) % OLED_OFFSETS.length;
        const [ox, oy] = OLED_OFFSETS[oledShiftStep];
        document.documentElement.style.setProperty('--oled-x', `${ox}px`);
        document.documentElement.style.setProperty('--oled-y', `${oy}px`);
      }, 90000);
    }
  }

  function isMtrVisible() {
    return state.displayMode
      ? state.displayStyle === 'mtr' || state.displayStyle === 'fusion'
      : state.mtrActive;
  }

  function syncCenterViews() {
    if (state.displayMode) {
      const showCover = state.displayStyle === 'cover' || state.displayStyle === 'fusion';
      const showMtr = state.displayStyle === 'mtr' || state.displayStyle === 'fusion';
      $('cover-view').classList.toggle('hidden', !showCover);
      $('mtr-view').classList.toggle('hidden', !showMtr);
    } else {
      $('cover-view').classList.toggle('hidden', state.mtrActive);
      $('mtr-view').classList.toggle('hidden', !state.mtrActive);
      $('mini-cover-wrap').classList.toggle('hidden', !state.mtrActive);
    }
    if (isMtrVisible()) {
      renderSpecAxis(state.nyquist);
      redrawAllSpectrograms();
      drawVerticalMeter('vmeter-ch0', state.channels[0]);
      drawVerticalMeter('vmeter-ch1', state.channels[1]);
    }
  }

  function setDisplayStyle(style, { persist = true } = {}) {
    const valid = ['cover', 'mtr', 'fusion'].includes(style) ? style : 'fusion';
    state.displayStyle = valid;
    document.documentElement.dataset.displayStyle = valid;
    if (persist) {
      localStorage.setItem('hqp_display_style', valid);
    }
    document.querySelectorAll('.disp-mode-btn[data-display-style]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.displayStyle === valid);
    });
    if (state.displayMode) {
      syncCenterViews();
    }
    invalidateWaveCanvasCache();
  }

  let displayIdleTimer = null;
  let isHoveringDisplayToolbar = false;

  function updateDisplayClock() {
    const el = $('disp-clock');
    if (!el) return;
    const now = new Date();
    el.textContent = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  }

  function armDisplayIdleTimer() {
    clearTimeout(displayIdleTimer);
    if (!state.displayMode) {
      document.documentElement.dataset.displayIdle = '0';
      return;
    }
    document.documentElement.dataset.displayIdle = '0';
    displayIdleTimer = setTimeout(() => {
      if (state.displayMode && !isHoveringDisplayToolbar) {
        // Blur any previously clicked toolbar button so :focus-within never pins the toolbar open
        const tb = $('display-toolbar');
        if (tb && tb.contains(document.activeElement)) {
          document.activeElement.blur();
        }
        document.documentElement.dataset.displayIdle = '1';
      }
    }, 3500);
  }

  function renderDisplayUpNext() {
    const box = $('display-upnext');
    if (!box) return;
    const meta = state.playlistMeta;
    const items = state.playlist || [];
    let nextItem = null;
    if (meta && meta.source === 'lms' && meta.activeIndex >= 0) {
      nextItem = items.find((it) => it.index === meta.activeIndex + 1) || null;
    } else if (state.status && items.length > 1) {
      const curIdx = state.status.track || 1;
      nextItem = items.find((it) => it.index === curIdx + 1) || null;
    }
    if (!nextItem) {
      box.classList.add('hidden');
      return;
    }
    $('disp-upnext-title').textContent = nextItem.song || '—';
    $('disp-upnext-artist').textContent = [nextItem.artist, nextItem.album].filter(Boolean).join(' · ');
    const thumbEl = $('disp-upnext-thumb');
    if (thumbEl) {
      if (meta?.source === 'lms' && nextItem.thumbPath && meta.lmsOrigin) {
        thumbEl.src = `/api/thumb?origin=${encodeURIComponent(meta.lmsOrigin)}&p=${encodeURIComponent(nextItem.thumbPath)}`;
        thumbEl.classList.remove('hidden');
        thumbEl.onerror = () => thumbEl.classList.add('hidden');
      } else {
        thumbEl.classList.add('hidden');
      }
    }
    box.classList.remove('hidden');
  }

  function setDisplayMode(active, styleOverride = null) {
    if (styleOverride && ['cover', 'mtr', 'fusion'].includes(styleOverride)) {
      setDisplayStyle(styleOverride, { persist: true });
    }
    state.displayMode = !!active;
    document.documentElement.dataset.displayMode = state.displayMode ? '1' : '0';
    document.documentElement.dataset.displayStyle = state.displayStyle;
    if ($('display-toolbar')) {
      $('display-toolbar').classList.toggle('hidden', !state.displayMode);
    }
    if ($('btn-display-mode')) {
      $('btn-display-mode').classList.toggle('is-active', state.displayMode);
    }
    document.querySelectorAll('.disp-mode-btn[data-display-style]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.displayStyle === state.displayStyle);
    });
    updateDisplayClock();
    armDisplayIdleTimer();
    if (state.status) renderStatus(state.status);
    renderDisplayUpNext();
    syncCenterViews();
    invalidateWaveCanvasCache();
    if (state.tvActive && state.displayMode) {
      const activeBtn = document.querySelector(`.disp-mode-btn[data-display-style="${state.displayStyle}"]`);
      if (activeBtn) setTimeout(() => activeBtn.focus(), 40);
    }
  }

  let tvNavCtrl = null;

  function applyTvAndAwakePrefs({ persist = true } = {}) {
    state.tvActive = window.HQP_TV_NAV
      ? window.HQP_TV_NAV.detectTvEnvironment({
          search: window.location.search,
          userAgent: navigator.userAgent,
          storedPref: state.tvPref,
        })
      : false;

    if (tvNavCtrl) tvNavCtrl.setActive(state.tvActive);
    syncSpectrogramCanvasResolution();
    invalidateWaveCanvasCache();
    if (state.keepAwake) {
      wakeLockCtrl.enable();
    } else {
      wakeLockCtrl.disable();
    }
    updateWakeLockBadge(wakeLockCtrl.getStatus());
    updateOledShiftTimer();

    if (persist) {
      localStorage.setItem('hqp_tv_mode', state.tvPref);
      localStorage.setItem('hqp_keep_awake', state.keepAwake ? '1' : '0');
      localStorage.setItem('hqp_oled_shift', state.oledShift ? '1' : '0');
    }

    if ($('set-tv-mode')) $('set-tv-mode').value = state.tvPref;
    if ($('set-keep-awake')) $('set-keep-awake').checked = state.keepAwake;
    if ($('set-oled-shift')) $('set-oled-shift').checked = state.oledShift;
  }

  function computeAutoDesktopTier() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    if (w >= 1560 && h >= 760) return 'lg';
    if (w < 1200 || h < 700) return 'sm';
    return 'md';
  }

  function applyDisplayPrefs({ persist = true } = {}) {
    const root = document.documentElement;
    const resolvedTier = state.layoutSize === 'auto' ? computeAutoDesktopTier() : state.layoutSize;
    root.dataset.desktopSize = resolvedTier;
    root.style.setProperty('--font-scale', String(FONT_SCALE_MAP[state.fontSize] || 1));
    root.style.setProperty('--ui-scale', String((state.uiScale / 100).toFixed(2)));

    if (persist) {
      localStorage.setItem('hqp_layout_size', state.layoutSize);
      localStorage.setItem('hqp_font_size', state.fontSize);
      localStorage.setItem('hqp_ui_scale', String(state.uiScale));
    }

    if ($('set-layout-size')) $('set-layout-size').value = state.layoutSize;
    if ($('set-font-size')) $('set-font-size').value = state.fontSize;
    if ($('set-ui-scale')) $('set-ui-scale').value = String(state.uiScale);
    if ($('ui-scale-val')) $('ui-scale-val').textContent = `${state.uiScale}%`;
    invalidateWaveCanvasCache();
  }

  function applySpecPalette(name, { redraw = true, persist = true } = {}) {
    const resolved = PALETTES.resolvePaletteName(name);
    state.specPalette = resolved;
    activeLut = PALETTES.buildPaletteLut(resolved);
    if (persist) {
      localStorage.setItem('hqp_spec_palette', resolved);
    }

    if ($('set-spec-palette')) $('set-spec-palette').value = resolved;
    const bar = $('palette-preview-bar');
    if (bar) bar.style.background = PALETTES.paletteCssGradient(resolved);

    if (redraw) redrawAllSpectrograms();
  }

  function tr(key, ...args) {
    const dict = I18N[state.lang] || I18N.zh;
    const val = dict[key] ?? I18N.zh[key] ?? key;
    return typeof val === 'function' ? val(...args) : val;
  }

  function applyLanguage(lang, { persist = true } = {}) {
    state.lang = lang === 'en' ? 'en' : 'zh';
    if (persist) {
      localStorage.setItem('hqp_lang', state.lang);
    }
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-Hant';
    $('set-lang').value = state.lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = tr(key);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      const key = el.getAttribute('data-i18n-title');
      el.title = tr(key);
    });

    // Re-render dynamic state texts in the chosen language
    setDspUnlocked(state.dspUnlocked);
    if (state.status) {
      renderStatus(state.status);
    } else {
      $('state-badge').textContent = tr('stateStopped');
    }
    if ($('playlist-filter-input')) {
      $('playlist-filter-input').placeholder = tr('plSearchPlaceholder');
    }
    renderPlaylist({ ...state.playlistMeta, items: state.playlist, hqplayerItems: state.hqplayerPlaylist });
    if (state.connected && state.info) {
      $('top-server-meta').textContent = `${state.info.product} ${state.info.engine} · ${state.info.host}`;
    } else if (!state.connected) {
      $('top-server-meta').textContent = state.config.host
        ? tr('reconnectingHost', state.config.host, state.config.controlPort)
        : state.config.mode === 'auto'
          ? tr('autoSearchingMeta')
          : tr('connecting');
    }
    renderDiscoveredServers();
    renderEngineState(state.engineState);
    if (state.dspCaps) populateDspOptions(state.dspCaps);
    updateWakeLockBadge(wakeLockCtrl.getStatus());
  }

  // --- Auto-Discovery & Server Switcher UI ---
  function syncConnModeUI(mode) {
    const isAuto = mode === 'auto';
    if ($('set-conn-mode')) $('set-conn-mode').value = isAuto ? 'auto' : 'manual';
    if ($('auto-discover-box')) $('auto-discover-box').classList.toggle('hidden', !isAuto);
    if ($('manual-host-box')) $('manual-host-box').classList.toggle('hidden', isAuto);
    if ($('set-host')) $('set-host').required = !isAuto;
  }

  function renderDiscoveredServers() {
    const modeTag = $('dropdown-mode-tag');
    if (modeTag) {
      const isManual = state.config.mode === 'manual';
      modeTag.textContent = isManual ? 'MANUAL' : 'AUTO';
      modeTag.classList.toggle('manual', isManual);
    }

    const scanBtnText = state.scanningServers ? tr('btnScanningServers') : tr('btnScanServers');
    for (const id of ['btn-dropdown-scan', 'btn-scan-servers']) {
      const btn = $(id);
      if (btn) {
        btn.disabled = state.scanningServers;
        btn.textContent = scanBtnText;
      }
    }

    // 1. Top-bar quick switcher dropdown
    const listEl = $('server-dropdown-list');
    if (listEl) {
      listEl.innerHTML = '';
      if (state.scanningServers && state.servers.length === 0) {
        const div = document.createElement('div');
        div.className = 'server-empty';
        div.textContent = tr('scanningServers');
        listEl.appendChild(div);
      } else if (state.servers.length === 0) {
        const div = document.createElement('div');
        div.className = 'server-empty';
        div.textContent = tr('noServersFound');
        listEl.appendChild(div);
      } else {
        for (const srv of state.servers) {
          const btn = document.createElement('button');
          btn.type = 'button';
          const isActive = srv.host === state.config.host && Number(srv.controlPort) === Number(state.config.controlPort);
          btn.className = `server-opt${isActive ? ' active' : ''}`;
          const mainSpan = document.createElement('span');
          mainSpan.className = 'server-opt-main';
          const nameSpan = document.createElement('span');
          nameSpan.className = 'server-opt-name';
          nameSpan.textContent = srv.name || 'HQPlayer';
          const subSpan = document.createElement('span');
          subSpan.className = 'server-opt-sub';
          subSpan.textContent = [srv.product, srv.engine].filter(Boolean).join(' ') || 'HQPlayer';
          mainSpan.appendChild(nameSpan);
          mainSpan.appendChild(subSpan);
          const ipSpan = document.createElement('span');
          ipSpan.className = 'server-opt-ip';
          ipSpan.textContent = `${srv.host}:${srv.controlPort}`;
          btn.appendChild(mainSpan);
          btn.appendChild(ipSpan);
          btn.addEventListener('click', () => {
            closeServerDropdown();
            switchServerNow(srv);
          });
          listEl.appendChild(btn);
        }
      }
    }

    // 2. Settings modal auto-discovered select
    const sel = $('set-discovered-host');
    const hint = $('discover-status-hint');
    if (sel) {
      const prevVal = sel.value || state.config.host;
      sel.innerHTML = '';
      if (state.servers.length === 0) {
        const opt = document.createElement('option');
        opt.value = '';
        opt.textContent = state.scanningServers ? tr('scanningServers') : tr('noServersFound');
        sel.appendChild(opt);
      } else {
        for (const srv of state.servers) {
          const opt = document.createElement('option');
          opt.value = srv.host;
          opt.dataset.controlPort = String(srv.controlPort || 4321);
          opt.dataset.meterPort = String(srv.meterPort || 4322);
          opt.dataset.webPort = String(srv.webPort || 8088);
          opt.textContent = `${srv.name || 'HQPlayer'} — ${srv.host}:${srv.controlPort}${srv.engine ? ` (v${srv.engine})` : ''}`;
          sel.appendChild(opt);
        }
        if (state.servers.some((s) => s.host === prevVal)) {
          sel.value = prevVal;
        } else if (state.servers[0]) {
          sel.value = state.servers[0].host;
        }
      }
    }
    if (hint) {
      hint.textContent = state.scanningServers
        ? tr('scanningServers')
        : state.servers.length > 0
          ? tr('foundServersCount', state.servers.length)
          : tr('noServersFound');
    }
  }

  function closeServerDropdown() {
    if ($('server-dropdown')) $('server-dropdown').classList.add('hidden');
    if ($('btn-server-picker')) $('btn-server-picker').setAttribute('aria-expanded', 'false');
  }

  async function triggerServerScan({ silent = false } = {}) {
    state.scanningServers = true;
    renderDiscoveredServers();
    try {
      const resp = await fetch('/api/discover?refresh=1');
      const data = await resp.json();
      if (data.ok) {
        state.servers = Array.isArray(data.servers) ? data.servers : [];
        if (!silent) showToast(tr('toastScanDone', state.servers.length));
      }
    } catch {
      if (!silent) showToast(tr('toastBackendErr'));
    } finally {
      state.scanningServers = false;
      renderDiscoveredServers();
    }
  }

  async function switchServerNow(srv) {
    try {
      const resp = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'auto',
          host: srv.host,
          controlPort: srv.controlPort || 4321,
          meterPort: srv.meterPort || 4322,
          webPort: srv.webPort || 8088,
        }),
      });
      const data = await resp.json();
      if (data.ok) {
        state.config = data.config;
        state.dspLoaded = false;
        renderDiscoveredServers();
        showToast(tr('toastServerSwitched', srv.name || 'HQPlayer', srv.host));
      }
    } catch {
      showToast(tr('toastSettingsErr'));
    }
  }

  // --- Formatting helpers ---
  function fmtSec(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function fmtRate(hz) {
    if (!hz) return '0';
    if (hz >= 1000000) return `${(hz / 1000000).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}M`;
    if (hz >= 1000) return `${(hz / 1000).toFixed(1).replace(/\.0$/, '')}k`;
    return `${hz}`;
  }

  function fmtBitrate(bps) {
    if (!bps) return '0 Mbps';
    if (bps >= 1000000) return `${(bps / 1000000).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')}Mbps`;
    if (bps >= 1000) return `${(bps / 1000).toFixed(1)}kbps`;
    return `${bps}bps`;
  }

  function fmtDb2(db) {
    return Number.isFinite(db) && db > -115 ? db.toFixed(2) : '-∞';
  }

  let toastTimer = null;
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // --- Mtr Mode: Vertical dBFS Meter Drawing ---
  const VMETER_MAX_DB = 5;
  const VMETER_MIN_DB = -65;

  function dbToY(db, topPad, barH) {
    const clamped = Math.max(VMETER_MIN_DB, Math.min(VMETER_MAX_DB, db));
    const ratio = (VMETER_MAX_DB - clamped) / (VMETER_MAX_DB - VMETER_MIN_DB);
    return topPad + ratio * barH;
  }

  function drawVerticalMeter(canvasId, ch) {
    const canvas = $(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const topPad = 10;
    const botPad = 10;
    const barH = H - topPad - botPad;
    const barX = 28;
    const barW = 34;

    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#0b120d';
    ctx.fillRect(barX, topPad, barW, barH);

    if (ch.dispPeak > VMETER_MIN_DB) {
      const yPeak = dbToY(ch.dispPeak, topPad, barH);
      const yBot = topPad + barH;
      const gradPeak = ctx.createLinearGradient(0, topPad, 0, yBot);
      gradPeak.addColorStop(0.0, '#c63434');
      gradPeak.addColorStop(0.09, '#b8a024');
      gradPeak.addColorStop(0.22, '#1f8a2a');
      gradPeak.addColorStop(1.0, '#146e1d');
      ctx.fillStyle = gradPeak;
      ctx.fillRect(barX, yPeak, barW, Math.max(0, yBot - yPeak));
    }

    if (ch.dispRms > VMETER_MIN_DB) {
      const yRms = dbToY(ch.dispRms, topPad, barH);
      const yBot = topPad + barH;
      ctx.fillStyle = '#29ff3a';
      ctx.fillRect(barX, yRms, barW, Math.max(0, yBot - yRms));
    }

    if (ch.maxPeak > VMETER_MIN_DB) {
      const yMaxP = dbToY(ch.maxPeak, topPad, barH);
      ctx.fillStyle = '#ffe838';
      ctx.fillRect(barX - 10, Math.round(yMaxP) - 1, barW + 12, 2);
    }

    if (ch.maxRms > VMETER_MIN_DB) {
      const yMaxR = dbToY(ch.maxRms, topPad, barH);
      ctx.fillStyle = '#4ef2ff';
      ctx.fillRect(barX - 10, Math.round(yMaxR) - 1, barW + 12, 2);
    }

    const ticks = [5, 0, -10, -20, -30, -40, -50, -60];
    ctx.font = '10px Consolas, monospace';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (const db of ticks) {
      const y = Math.round(dbToY(db, topPad, barH));
      ctx.fillStyle = db >= 0 ? '#ffffff' : 'rgba(230, 238, 247, 0.82)';
      ctx.fillText(String(db), barX - 6, y);
      ctx.fillStyle = db === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(255,255,255,0.28)';
      ctx.fillRect(barX - 4, y, barW + 6, 1);
    }
  }

  // --- Mtr Mode: Vertical Scrolling Spectrogram Waterfall ---
  function renderSpecAxis(nyquistHz) {
    if (state.lastAxisNyquist === nyquistHz) return;
    state.lastAxisNyquist = nyquistHz;

    const maxK = Math.floor(nyquistHz / 1000);
    const stepK = maxK <= 24 ? 1 : maxK <= 50 ? 2 : maxK <= 100 ? 5 : 10;

    for (const id of ['spec-axis-0', 'spec-axis-1']) {
      const axis = $(id);
      if (!axis) continue;
      axis.innerHTML = '';
      for (let k = 0; k <= maxK; k += stepK) {
        const pctFromBottom = (k * 1000 / nyquistHz) * 100;
        if (pctFromBottom > 98.5) continue;
        const tick = document.createElement('span');
        tick.className = 'spec-tick';
        tick.style.bottom = `${pctFromBottom.toFixed(2)}%`;
        tick.textContent = k === 0 ? '0' : `${k}k`;
        axis.appendChild(tick);
      }
    }
  }

  function decodeBase64Bytes(b64) {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  }

  // Reusable 1px-wide column buffers + raw FFT history ring buffer for instant full-waterfall palette repaint
  const specColCache = {};
  const specHistory = {};
  const specPendingCols = {};

  function syncSpectrogramCanvasResolution() {
    // TV SoC GPUs benefit massively (~4.6x less pixel blit bandwidth) from a crisp 300x384 waterfall buffer
    const targetW = state.tvActive ? 300 : 520;
    const targetH = state.tvActive ? 384 : 1025;
    let changed = false;
    for (const id of ['spec-ch0', 'spec-ch1']) {
      const c = $(id);
      if (!c) continue;
      if (c.width !== targetW || c.height !== targetH) {
        c.width = targetW;
        c.height = targetH;
        delete specColCache[id];
        delete specPendingCols[id];
        changed = true;
      }
    }
    if (changed) redrawAllSpectrograms();
  }

  function getSpecHistory(canvasId, width) {
    let hist = specHistory[canvasId];
    if (!hist || hist.cols.length !== width) {
      hist = { cols: new Array(width), head: 0, count: 0 };
      specHistory[canvasId] = hist;
    }
    return hist;
  }

  function paintColumnPixels(data, H, specBytes, lut, colIdx = 0, strideCols = 1) {
    const numBins = specBytes.length;
    if (numBins === H) {
      for (let y = 0; y < H; y++) {
        const v = specBytes[H - 1 - y];
        const p = (y * strideCols + colIdx) * 4;
        data[p] = lut[v * 3 + 0];
        data[p + 1] = lut[v * 3 + 1];
        data[p + 2] = lut[v * 3 + 2];
        data[p + 3] = 255;
      }
    } else {
      for (let y = 0; y < H; y++) {
        const binIdx = Math.min(numBins - 1, Math.floor(((H - 1 - y) / H) * numBins));
        const v = specBytes[binIdx];
        const p = (y * strideCols + colIdx) * 4;
        data[p] = lut[v * 3 + 0];
        data[p + 1] = lut[v * 3 + 1];
        data[p + 2] = lut[v * 3 + 2];
        data[p + 3] = 255;
      }
    }
  }

  function pushSpectrogramColumn(canvasId, specBytes) {
    const canvas = $(canvasId);
    if (!canvas || !specBytes || specBytes.length === 0) return;
    const W = canvas.width;
    const H = canvas.height;

    const hist = getSpecHistory(canvasId, W);
    hist.cols[hist.head] = specBytes;
    hist.head = (hist.head + 1) % W;
    if (hist.count < W) hist.count++;

    // On Android TV, batch 2 FFT columns per canvas shift (~21 blits/sec instead of 43) for silky smoothness
    if (state.tvActive) {
      let pending = specPendingCols[canvasId];
      if (!pending) {
        pending = [];
        specPendingCols[canvasId] = pending;
      }
      pending.push(specBytes);
      if (pending.length < 2) return;

      const batchN = pending.length;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(canvas, batchN, 0, W - batchN, H, 0, 0, W - batchN, H);
      let batchImg = specColCache[canvasId];
      if (!batchImg || batchImg.width !== batchN || batchImg.height !== H) {
        batchImg = ctx.createImageData(batchN, H);
        specColCache[canvasId] = batchImg;
      }
      for (let c = 0; c < batchN; c++) {
        paintColumnPixels(batchImg.data, H, pending[c], activeLut, c, batchN);
      }
      ctx.putImageData(batchImg, W - batchN, 0);
      pending.length = 0;
      return;
    }

    const ctx = canvas.getContext('2d');
    // Shift waterfall left by exactly 1 crisp pixel per native HQPlayer FFT frame
    ctx.drawImage(canvas, 1, 0, W - 1, H, 0, 0, W - 1, H);

    let colImg = specColCache[canvasId];
    if (!colImg || colImg.width !== 1 || colImg.height !== H) {
      colImg = ctx.createImageData(1, H);
      specColCache[canvasId] = colImg;
    }
    paintColumnPixels(colImg.data, H, specBytes, activeLut, 0, 1);
    ctx.putImageData(colImg, W - 1, 0);
  }

  function redrawAllSpectrograms() {
    const bg = PALETTES.paletteBgColor(state.specPalette);
    for (const id of ['spec-ch0', 'spec-ch1']) {
      const c = $(id);
      if (!c) continue;
      const ctx = c.getContext('2d');
      const W = c.width;
      const H = c.height;
      const hist = specHistory[id];

      if (!hist || hist.count === 0) {
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, W, H);
        continue;
      }

      const fullImg = ctx.createImageData(W, H);
      const out = fullImg.data;
      const bgR = activeLut[0];
      const bgG = activeLut[1];
      const bgB = activeLut[2];
      const padLeft = W - hist.count;

      if (padLeft > 0) {
        for (let y = 0; y < H; y++) {
          const rowOff = y * W * 4;
          for (let x = 0; x < padLeft; x++) {
            const p = rowOff + x * 4;
            out[p] = bgR;
            out[p + 1] = bgG;
            out[p + 2] = bgB;
            out[p + 3] = 255;
          }
        }
      }

      const startIdx = (hist.head - hist.count + W) % W;
      for (let i = 0; i < hist.count; i++) {
        const col = hist.cols[(startIdx + i) % W];
        const x = padLeft + i;
        if (!col) continue;
        const numBins = col.length;
        if (numBins === H) {
          for (let y = 0; y < H; y++) {
            const v = col[H - 1 - y];
            const p = (y * W + x) * 4;
            out[p] = activeLut[v * 3 + 0];
            out[p + 1] = activeLut[v * 3 + 1];
            out[p + 2] = activeLut[v * 3 + 2];
            out[p + 3] = 255;
          }
        } else {
          for (let y = 0; y < H; y++) {
            const binIdx = Math.min(numBins - 1, Math.floor(((H - 1 - y) / H) * numBins));
            const v = col[binIdx];
            const p = (y * W + x) * 4;
            out[p] = activeLut[v * 3 + 0];
            out[p + 1] = activeLut[v * 3 + 1];
            out[p + 2] = activeLut[v * 3 + 2];
            out[p + 3] = 255;
          }
        }
      }
      ctx.putImageData(fullImg, 0, 0);
    }
  }

  function clearSpectrograms() {
    const bg = PALETTES.paletteBgColor(state.specPalette);
    for (const id of ['spec-ch0', 'spec-ch1']) {
      delete specHistory[id];
      const c = $(id);
      if (!c) continue;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);
    }
  }

  function recordSpectrogramHistoryOnly(canvasId, specBytes) {
    const canvas = $(canvasId);
    if (!canvas || !specBytes || specBytes.length === 0) return;
    const hist = getSpecHistory(canvasId, canvas.width);
    hist.cols[hist.head] = specBytes;
    hist.head = (hist.head + 1) % canvas.width;
    if (hist.count < canvas.width) hist.count++;
  }

  function setMtrMode(active) {
    state.mtrActive = !!active;
    $('meter-toggle').checked = state.mtrActive;
    localStorage.setItem('hqp_mtr_active', state.mtrActive ? '1' : '0');
    syncCenterViews();
  }

  // --- Dynamic Album Theme Color Extraction & Fluid Wave Progress Bar ---
  const DEFAULT_THEME_RGB = [82, 210, 115];
  let colorSampleCanvas = null;
  let colorSampleCtx = null;

  function rgbToHsl(r, g, b) {
    const rn = r / 255;
    const gn = g / 255;
    const bn = b / 255;
    const max = Math.max(rn, gn, bn);
    const min = Math.min(rn, gn, bn);
    const l = (max + min) / 2;
    let h = 0;
    let s = 0;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === rn) h = ((gn - bn) / d + (gn < bn ? 6 : 0)) / 6;
      else if (max === gn) h = ((bn - rn) / d + 2) / 6;
      else h = ((rn - gn) / d + 4) / 6;
    }
    return [h, s, l];
  }

  function hslToRgb(h, s, l) {
    if (s === 0) {
      const v = Math.round(l * 255);
      return [v, v, v];
    }
    const hue2rgb = (p, q, t) => {
      let tt = t;
      if (tt < 0) tt += 1;
      if (tt > 1) tt -= 1;
      if (tt < 1 / 6) return p + (q - p) * 6 * tt;
      if (tt < 1 / 2) return q;
      if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    return [
      Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      Math.round(hue2rgb(p, q, h) * 255),
      Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
    ];
  }

  function extractDominantColor(img) {
    try {
      if (!img || !img.naturalWidth || !img.naturalHeight) return DEFAULT_THEME_RGB.slice();
      if (!colorSampleCanvas) {
        colorSampleCanvas = document.createElement('canvas');
        colorSampleCanvas.width = 32;
        colorSampleCanvas.height = 32;
        colorSampleCtx = colorSampleCanvas.getContext('2d', { willReadFrequently: true });
      }
      colorSampleCtx.clearRect(0, 0, 32, 32);
      colorSampleCtx.drawImage(img, 0, 0, 32, 32);
      const { data } = colorSampleCtx.getImageData(0, 0, 32, 32);

      const buckets = new Map();
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        if (a < 180) continue;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        if (max < 26 || min > 240) continue; // ignore near-black / near-white borders
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        let bucket = buckets.get(key);
        if (!bucket) {
          bucket = { r: 0, g: 0, b: 0, count: 0 };
          buckets.set(key, bucket);
        }
        bucket.r += r;
        bucket.g += g;
        bucket.b += b;
        bucket.count += 1;
      }

      if (buckets.size === 0) return DEFAULT_THEME_RGB.slice();

      let best = null;
      let bestScore = -1;
      for (const bucket of buckets.values()) {
        const avgR = bucket.r / bucket.count;
        const avgG = bucket.g / bucket.count;
        const avgB = bucket.b / bucket.count;
        const [, sat, light] = rgbToHsl(avgR, avgG, avgB);
        // Favor saturated, mid-luminance album tones over muddy dark gray or washed-out highlights
        const satWeight = 0.25 + Math.pow(sat, 1.55) * 2.4;
        const lightWeight = Math.max(0.18, 1 - Math.abs(light - 0.52) * 0.9);
        const score = bucket.count * satWeight * lightWeight;
        if (score > bestScore) {
          bestScore = score;
          best = [avgR, avgG, avgB];
        }
      }

      if (!best) return DEFAULT_THEME_RGB.slice();
      const [h, s, l] = rgbToHsl(best[0], best[1], best[2]);
      if (s < 0.08) return DEFAULT_THEME_RGB.slice(); // pure monochrome cover -> crisp default accent
      // Clamp into a vibrant, legible luminance band over dark blurred backdrops
      const adjS = Math.max(0.50, Math.min(0.88, s * 1.12));
      const adjL = Math.max(0.55, Math.min(0.70, l));
      return hslToRgb(h, adjS, adjL);
    } catch {
      return DEFAULT_THEME_RGB.slice();
    }
  }

  function applyThemeColor(rgb) {
    const [r, g, b] = Array.isArray(rgb) && rgb.length === 3
      ? rgb.map((v) => Math.max(0, Math.min(255, Math.round(v))))
      : DEFAULT_THEME_RGB;
    const hex = `#${[r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty('--theme-color', hex);
    rootStyle.setProperty('--theme-rgb', `${r}, ${g}, ${b}`);
    rootStyle.setProperty('--theme-glow', `rgba(${r}, ${g}, ${b}, 0.62)`);
    rootStyle.setProperty('--theme-soft', `rgba(${r}, ${g}, ${b}, 0.24)`);
    state.themeRgbTarget = [r, g, b];
  }

  // Cached logical dimensions for wave canvases (avoids forced layout reflow inside 60fps rAF)
  const waveCanvasSizeCache = {};
  let waveLastDrawTs = 0;
  let tvBackdropCanvas = null;
  let tvBackdropCtx = null;

  function invalidateWaveCanvasCache() {
    delete waveCanvasSizeCache['prog-wave-canvas'];
    delete waveCanvasSizeCache['disp-wave-canvas'];
  }

  function getWaveCanvasLogicalSize(canvasId, canvas) {
    let sz = waveCanvasSizeCache[canvasId];
    if (!sz || sz.w < 8 || sz.h < 4) {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 8 || rect.height < 4) return null;
      sz = { w: rect.width, h: rect.height };
      waveCanvasSizeCache[canvasId] = sz;
    }
    return sz;
  }

  let tvBackdropStageA = null;
  let tvBackdropStageB = null;

  function buildPreblurredBackdropUrl(img) {
    try {
      if (!img || !img.naturalWidth || !img.naturalHeight) return '';
      // Multi-stage mipmap downscale -> smooth upscale -> lossless 16:9 PNG:
      // Works on 100% of Android TV WebViews (even without ctx.filter), eliminates JPEG 8x8 blocks,
      // and dissolves album artwork completely into a silky edge-to-edge ambient wash with 0 hard edges!
      if (!tvBackdropStageA) {
        tvBackdropStageA = document.createElement('canvas');
        tvBackdropStageA.width = 16;
        tvBackdropStageA.height = 9;
      }
      if (!tvBackdropStageB) {
        tvBackdropStageB = document.createElement('canvas');
        tvBackdropStageB.width = 48;
        tvBackdropStageB.height = 27;
      }
      if (!tvBackdropCanvas) {
        tvBackdropCanvas = document.createElement('canvas');
        tvBackdropCanvas.width = 160;
        tvBackdropCanvas.height = 90;
        tvBackdropCtx = tvBackdropCanvas.getContext('2d');
      }
      const ctxA = tvBackdropStageA.getContext('2d');
      const ctxB = tvBackdropStageB.getContext('2d');
      if (!ctxA || !ctxB || !tvBackdropCtx) return '';

      // Cover-crop source image into 16:9 tiny mipmap (dissolves all sharp shapes/objects into soft light)
      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const targetRatio = 16 / 9;
      const srcRatio = iw / ih;
      let sx = 0, sy = 0, sw = iw, sh = ih;
      if (srcRatio > targetRatio) {
        sw = ih * targetRatio;
        sx = (iw - sw) / 2;
      } else {
        sh = iw / targetRatio;
        sy = (ih - sh) / 2;
      }

      ctxA.imageSmoothingEnabled = true;
      ctxA.imageSmoothingQuality = 'high';
      ctxA.clearRect(0, 0, 16, 9);
      ctxA.drawImage(img, sx, sy, sw, sh, 0, 0, 16, 9);

      ctxB.imageSmoothingEnabled = true;
      ctxB.imageSmoothingQuality = 'high';
      ctxB.clearRect(0, 0, 48, 27);
      ctxB.drawImage(tvBackdropStageA, 0, 0, 48, 27);

      tvBackdropCtx.save();
      tvBackdropCtx.imageSmoothingEnabled = true;
      tvBackdropCtx.imageSmoothingQuality = 'high';
      tvBackdropCtx.clearRect(0, 0, 160, 90);
      // Slight overscan + optional soft filter + darkened saturation for lush atmospheric glow
      if ('filter' in tvBackdropCtx) {
        tvBackdropCtx.filter = 'blur(8px) saturate(1.42) brightness(0.54)';
      }
      tvBackdropCtx.drawImage(tvBackdropStageB, -16, -9, 192, 108);
      tvBackdropCtx.restore();

      // Subtle dark ambient vignette baked in so corners blend seamlessly into the TV bezel
      const vig = tvBackdropCtx.createRadialGradient(80, 36, 12, 80, 45, 98);
      vig.addColorStop(0, 'rgba(6, 9, 14, 0.08)');
      vig.addColorStop(1, 'rgba(5, 8, 13, 0.56)');
      tvBackdropCtx.fillStyle = vig;
      tvBackdropCtx.fillRect(0, 0, 160, 90);

      return tvBackdropCanvas.toDataURL('image/png');
    } catch {
      return '';
    }
  }

  function drawWaveProgressBar(canvasId, pct, ampFactor, phase, isDisplay) {
    const canvas = $(canvasId);
    if (!canvas) return;
    const sz = getWaveCanvasLogicalSize(canvasId, canvas);
    if (!sz) return;

    const isTv = !!state.tvActive;
    const dpr = isTv ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(sz.w * dpr);
    const targetH = Math.round(sz.h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Canvas bleeds 8px left/right and 10px top/bottom outside the track (CSS inset: -10px -8px)
    // so glowing waves, crests, and rounded caps NEVER collide with a hard rectangular edge!
    const padX = 8;
    const padY = 10;
    const fullW = sz.w;
    const fullH = sz.h;
    const W = Math.max(8, fullW - padX * 2);
    const trackH = Math.max(8, fullH - padY * 2);
    const midY = fullH / 2;
    const clampedPct = Math.max(0, Math.min(100, pct));
    const thumbX = (clampedPct / 100) * W;

    ctx.clearRect(0, 0, fullW, fullH);

    const [r, g, b] = state.themeRgb.map((v) => Math.round(v));
    const baseLineW = isDisplay ? 2.2 : 2.0;

    // 1. Slim unplayed right track (thumbX -> W)
    if (thumbX < W - 1) {
      ctx.beginPath();
      ctx.moveTo(padX + Math.max(0, thumbX), midY);
      ctx.lineTo(padX + W, midY);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = baseLineW;
      ctx.lineCap = 'round';
      ctx.stroke();
    }

    // 2. Slim, refined played fluid wave track (0 -> thumbX)
    if (thumbX > 1.5) {
      const wavelength = isDisplay
        ? Math.max(40, Math.min(58, W * 0.08))
        : Math.max(34, Math.min(58, W * 0.045));
      const freq1 = (Math.PI * 2) / wavelength;
      const freq2 = freq1 * 1.92;
      const maxAmp = Math.min(isDisplay ? 4.0 : 3.4, Math.max(2.0, trackH * 0.26)) * ampFactor;
      const step = isTv ? 4 : 2.5;
      const pts = [];
      const counterPts = isTv ? null : [];

      for (let x = 0; x <= thumbX; x += step) {
        const px = Math.min(x, thumbX);
        const envLeft = Math.min(1, px / 18);
        const envRight = Math.min(1, (thumbX - px) / 14);
        const env = envLeft * envRight;
        const primary = Math.sin(px * freq1 - phase) + 0.28 * Math.sin(px * freq2 + phase * 0.65);
        pts.push([padX + px, midY + primary * maxAmp * env * 0.85]);
        if (counterPts) {
          const secondary = Math.sin(px * (freq1 * 1.15) - phase * 1.32 + 2.1);
          counterPts.push([padX + px, midY + secondary * maxAmp * env * 0.52]);
        }
        if (px === thumbX) break;
      }
      if (pts.length === 0 || pts[pts.length - 1][0] < padX + thumbX) {
        pts.push([padX + thumbX, midY]);
        if (counterPts) counterPts.push([padX + thumbX, midY]);
      }

      if (isTv) {
        // TV fast path: sleek 2-pass slim wave with zero gradient allocations for rock-solid smoothness
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.24)`;
        ctx.lineWidth = isDisplay ? 4.6 : 4.0;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.stroke();

        ctx.strokeStyle = `rgb(${r}, ${g}, ${b})`;
        ctx.lineWidth = isDisplay ? 2.3 : 2.0;
        ctx.stroke();
        return;
      }

      // Desktop & Mobile path: delicate translucent fluid ribbon + slim luminous wave
      if (ampFactor > 0.04 && counterPts && pts.length > 2) {
        ctx.beginPath();
        ctx.moveTo(pts[0][0], pts[0][1]);
        for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
        for (let i = counterPts.length - 1; i >= 0; i--) ctx.lineTo(counterPts[i][0], counterPts[i][1]);
        ctx.closePath();
        ctx.fillStyle = `rgba(${r}, ${g}, ${b}, 0.16)`;
        ctx.fill();
      }

      // Subtle slim halo
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, 0.22)`;
      ctx.lineWidth = isDisplay ? 5.0 : 4.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();

      // Main slender fluid wave stroke
      const waveGrad = ctx.createLinearGradient(padX, 0, padX + thumbX, 0);
      waveGrad.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.78)`);
      waveGrad.addColorStop(0.75, `rgb(${r}, ${g}, ${b})`);
      waveGrad.addColorStop(1, `rgb(${Math.min(255, r + 26)}, ${Math.min(255, g + 26)}, ${Math.min(255, b + 26)})`);
      ctx.strokeStyle = waveGrad;
      ctx.lineWidth = isDisplay ? 2.4 : 2.1;
      ctx.stroke();

      // Delicate liquid crest highlight
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1] - 0.65);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1] - 0.65);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 0.85;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
  }

  function updateWaveAnimations(nowTs) {
    // Pace TV wave rendering at smooth 30 FPS (60 FPS on PC/mobile)
    if (state.tvActive && !state.isDraggingProgress && nowTs - waveLastDrawTs < 32) {
      return;
    }
    waveLastDrawTs = nowTs;

    const dt = state.lastWaveTs ? Math.min(0.05, Math.max(0.001, (nowTs - state.lastWaveTs) / 1000)) : 0.016;
    state.lastWaveTs = nowTs;

    // Smoothly cross-fade Canvas wave color when track cover changes
    for (let i = 0; i < 3; i++) {
      state.themeRgb[i] += (state.themeRgbTarget[i] - state.themeRgb[i]) * Math.min(1, dt * 6);
    }

    const isPlaying = state.status?.state === 2;
    const isPaused = state.status?.state === 1;
    const targetAmp = state.isDraggingProgress ? 1.15 : isPlaying ? 1.0 : isPaused ? 0.14 : 0.0;
    state.waveAmp += (targetAmp - state.waveAmp) * Math.min(1, dt * 5.5);

    const speed = state.isDraggingProgress ? 5.6 : isPlaying ? 3.8 : isPaused ? 0.8 : 0.0;
    state.wavePhase = (state.wavePhase + dt * speed) % (Math.PI * 200);

    const pct = state.isDraggingProgress ? state.dragProgressPct : state.progressPct;
    if (!state.displayMode) {
      drawWaveProgressBar('prog-wave-canvas', pct, state.waveAmp, state.wavePhase, false);
    } else if (state.displayStyle !== 'mtr') {
      drawWaveProgressBar('disp-wave-canvas', pct, state.waveAmp, state.wavePhase, true);
    }
  }

  function resolveTrackLength(st) {
    if (!st || st.state === 0) return 0;
    if (st.length > 0) return st.length;

    const stSong = String(st.metadata?.song || '').trim();
    const stUri = st.metadata?.uri || '';

    // 1. LMS active track fallback (e.g. Spotify/Qobuz/Tidal chunked FLAC stream where HQPlayer reports length=0)
    if (state.playlistMeta?.source === 'lms' && Array.isArray(state.playlist) && state.playlist.length > 0) {
      const activeIdx = state.playlistMeta.activeIndex;
      const byIdx = activeIdx >= 0 ? state.playlist.find((it) => it.index === activeIdx) : null;
      if (byIdx && byIdx.length > 0 && (!stSong || !byIdx.song || byIdx.song === stSong)) {
        return byIdx.length;
      }
      if (stSong) {
        const bySong = state.playlist.find((it) => it.song === stSong && it.length > 0);
        if (bySong) return bySong.length;
      }
    }

    // 2. Native HQPlayer playlist fallback
    if (Array.isArray(state.hqplayerPlaylist) && state.hqplayerPlaylist.length > 0) {
      const byUri = stUri ? state.hqplayerPlaylist.find((it) => it.uri === stUri && it.length > 0) : null;
      if (byUri) return byUri.length;
      const byTrack = st.track > 0 ? state.hqplayerPlaylist.find((it) => it.index === st.track && it.length > 0) : null;
      if (byTrack) return byTrack.length;
    }

    return 0;
  }

  function applyProgressVisuals(pct, previewSec = null) {
    const clamped = Math.max(0, Math.min(100, pct));
    $('prog-fill').style.width = `${clamped}%`;
    $('prog-thumb').style.left = `${clamped}%`;
    if ($('prog-track')) $('prog-track').setAttribute('aria-valuenow', String(Math.round(clamped)));

    if ($('disp-prog-fill')) $('disp-prog-fill').style.width = `${clamped}%`;
    if ($('disp-prog-thumb')) $('disp-prog-thumb').style.left = `${clamped}%`;
    if ($('disp-prog-track')) $('disp-prog-track').setAttribute('aria-valuenow', String(Math.round(clamped)));

    if (previewSec !== null && state.status) {
      const len = resolveTrackLength(state.status);
      const elapsedStr = fmtSec(previewSec);
      const totalStr = fmtSec(len);
      const remainStr = `-${fmtSec(Math.max(0, len - previewSec))}`;
      $('val-time').textContent = state.showRemaining
        ? `${remainStr} / ${totalStr}`
        : `${elapsedStr} / ${totalStr}`;
      $('prog-elapsed').textContent = elapsedStr;
      if ($('disp-elapsed')) $('disp-elapsed').textContent = elapsedStr;
      if ($('disp-mtr-time')) $('disp-mtr-time').textContent = `${elapsedStr} / ${totalStr}`;
    }
  }

  async function commitSeek(pct) {
    const len = resolveTrackLength(state.status);
    if (!(len > 0)) return;
    const clampedPct = Math.max(0, Math.min(100, pct));
    const targetSec = Math.round((clampedPct / 100) * len);
    state.progressPct = clampedPct;
    state.lastSeekTs = Date.now();
    applyProgressVisuals(clampedPct, targetSec);

    try {
      const resp = await fetch('/api/seek', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ seconds: targetSec }),
      });
      const data = await resp.json();
      if (!data.ok && data.error) {
        showToast(tr('toastActionFail', data.error));
      }
    } catch {
      showToast(tr('toastTransportErr'));
    }
  }

  function bindProgressTrackScrub(trackEl) {
    if (!trackEl) return;
    const calcPct = (clientX) => {
      const rect = trackEl.getBoundingClientRect();
      if (rect.width <= 0) return 0;
      return Math.max(0, Math.min(100, ((clientX - rect.left) / rect.width) * 100));
    };

    trackEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const len = resolveTrackLength(state.status);
      if (!(len > 0)) return;
      e.preventDefault();
      trackEl.setPointerCapture(e.pointerId);
      trackEl.classList.add('dragging');
      state.isDraggingProgress = true;
      const pct = calcPct(e.clientX);
      state.dragProgressPct = pct;
      applyProgressVisuals(pct, (pct / 100) * len);
    });

    trackEl.addEventListener('pointermove', (e) => {
      if (!state.isDraggingProgress || !trackEl.classList.contains('dragging')) return;
      const len = resolveTrackLength(state.status);
      const pct = calcPct(e.clientX);
      state.dragProgressPct = pct;
      applyProgressVisuals(pct, (pct / 100) * len);
    });

    const finishDrag = (e, shouldCommit) => {
      if (!trackEl.classList.contains('dragging')) return;
      if (trackEl.hasPointerCapture && trackEl.hasPointerCapture(e.pointerId)) {
        trackEl.releasePointerCapture(e.pointerId);
      }
      trackEl.classList.remove('dragging');
      state.isDraggingProgress = false;
      const pct = calcPct(e.clientX);
      if (shouldCommit) {
        commitSeek(pct);
      } else {
        renderClock(state.status);
      }
    };

    trackEl.addEventListener('pointerup', (e) => finishDrag(e, true));
    trackEl.addEventListener('pointercancel', (e) => finishDrag(e, false));

    trackEl.addEventListener('keydown', (e) => {
      const len = resolveTrackLength(state.status);
      if (!(len > 0)) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault();
        const deltaPct = ((e.key === 'ArrowRight' ? 5 : -5) / len) * 100;
        commitSeek(state.progressPct + deltaPct);
      }
    });
  }

  // --- Cover Art & Blurred Backdrop ---
  function getCurrentTrackCoverUrl(status) {
    if (state.playlistMeta?.source === 'lms' && Array.isArray(state.playlist) && state.playlist.length > 0) {
      const activeIdx = state.playlistMeta.activeIndex;
      const byIdx = activeIdx >= 0 ? state.playlist.find((p) => p.index === activeIdx) : null;
      if (byIdx && byIdx.thumbPath) return byIdx.thumbPath;
    }
    const srcList = (Array.isArray(state.hqplayerPlaylist) && state.hqplayerPlaylist.length > 0)
      ? state.hqplayerPlaylist
      : state.playlist;
    if (!status || !Array.isArray(srcList) || srcList.length === 0) return '';
    const stUri = status.metadata?.uri || '';
    const stSong = status.metadata?.song || '';
    if (stUri) {
      const byUri = srcList.find((p) => p.uri === stUri);
      if (byUri) return byUri.cover || byUri.thumbUrl || (byUri.hasEmbeddedPicture ? `emb:${byUri.index}` : '') || byUri.picture || '';
    }
    const idx = status.track || 1;
    const byIdx = srcList.find((p) => p.index === idx);
    if (byIdx) {
      const uriOk = !stUri || !byIdx.uri || byIdx.uri === stUri;
      const songOk = !stSong || !byIdx.song || byIdx.song === stSong;
      if (uriOk && songOk) {
        return byIdx.cover || byIdx.thumbUrl || (byIdx.hasEmbeddedPicture ? `emb:${byIdx.index}` : '') || byIdx.picture || '';
      }
    }
    return '';
  }

  function clearBackdrop() {
    $('backdrop-a').classList.remove('visible');
    $('backdrop-b').classList.remove('visible');
  }

  function updateCover(status, forceReload = false) {
    if (!status || status.state === 0) {
      if (state.lastCoverKey !== 'stopped') {
        state.lastCoverKey = 'stopped';
        state.coverLoadSeq++;
        $('cover-img').classList.add('hidden');
        $('cover-img').classList.remove('loaded');
        $('cover-placeholder').classList.remove('hidden');
        $('mini-cover-img').classList.add('hidden');
        $('mini-cover-img').classList.remove('loaded');
        $('mini-cover-placeholder').classList.remove('hidden');
        clearBackdrop();
        applyThemeColor(DEFAULT_THEME_RGB);
      }
      $('cover-placeholder-text').textContent = tr('waitingPlayback');
      return;
    }

    const activeCoverUrl = getCurrentTrackCoverUrl(status);
    const key = [
      state.config.host || '',
      status.track || 0,
      status.trackSerial || 0,
      status.transportSerial || 0,
      status.metadata?.uri || '',
      status.metadata?.song || '',
      status.metadata?.album || '',
      status.metadata?.coverKey || '',
      activeCoverUrl,
    ].join('|');
    if (!forceReload && key === state.lastCoverKey) return;
    state.lastCoverKey = key;
    const seq = ++state.coverLoadSeq;
    $('cover-placeholder-text').textContent = status.metadata?.song || tr('loadingCover');

    const url = `/api/cover?s=${seq}&t=${Date.now()}`;
    const loader = new Image();
    loader.onload = () => {
      if (seq !== state.coverLoadSeq) return;
      const img = $('cover-img');
      img.src = url;
      img.classList.remove('hidden');
      requestAnimationFrame(() => img.classList.add('loaded'));
      $('cover-placeholder').classList.add('hidden');

      const miniImg = $('mini-cover-img');
      miniImg.src = url;
      miniImg.classList.remove('hidden');
      requestAnimationFrame(() => miniImg.classList.add('loaded'));
      $('mini-cover-placeholder').classList.add('hidden');

      const mtrCover = $('disp-mtr-cover');
      if (mtrCover) {
        mtrCover.src = url;
        mtrCover.classList.remove('hidden');
      }

      const nextId = state.activeBackdrop === 'a' ? 'backdrop-b' : 'backdrop-a';
      const prevId = state.activeBackdrop === 'a' ? 'backdrop-a' : 'backdrop-b';
      const preblurred = state.tvActive ? buildPreblurredBackdropUrl(loader) : '';
      if (preblurred) {
        document.documentElement.dataset.tvPreblur = '1';
        $(nextId).style.backgroundImage = `url("${preblurred}")`;
      } else {
        delete document.documentElement.dataset.tvPreblur;
        $(nextId).style.backgroundImage = `url("${url}")`;
      }
      $(nextId).classList.add('visible');
      $(prevId).classList.remove('visible');
      state.activeBackdrop = state.activeBackdrop === 'a' ? 'b' : 'a';

      // Dynamically extract dominant album color & apply to --theme-color / wave / thumb
      applyThemeColor(extractDominantColor(loader));
    };
    loader.onerror = () => {
      if (seq !== state.coverLoadSeq) return;
      $('cover-img').classList.add('hidden');
      $('cover-img').classList.remove('loaded');
      $('cover-placeholder').classList.remove('hidden');
      $('cover-placeholder-text').textContent = tr('noCover');
      $('mini-cover-img').classList.add('hidden');
      $('mini-cover-img').classList.remove('loaded');
      $('mini-cover-placeholder').classList.remove('hidden');
      if ($('disp-mtr-cover')) $('disp-mtr-cover').classList.add('hidden');
      clearBackdrop();
      applyThemeColor(DEFAULT_THEME_RGB);
    };
    loader.src = url;
  }

  // --- Render Status ---
  function renderStatus(st) {
    state.status = st;

    const badge = $('state-badge');
    const stateText =
      st.state === 2 ? tr('statePlaying') : st.state === 1 ? tr('statePaused') : tr('stateStopped');
    badge.textContent = stateText;
    badge.className = `state-badge ${st.stateLabel.toLowerCase()}`;
    $('btn-play').classList.toggle('is-active', st.state === 2);
    $('btn-pause').classList.toggle('is-active', st.state === 1);

    renderTrackCounter(st);
    const activeEq = document.querySelector('#playlist-list .eq-bars');
    if (activeEq) activeEq.classList.toggle('paused', st.state !== 2);
    const spdEl = $('val-speed');
    spdEl.textContent = `${st.processSpeed.toFixed(2)}x`;
    spdEl.className =
      'mono ' +
      (st.state !== 2
        ? ''
        : st.processSpeed >= 1.2
          ? 'speed-ok'
          : st.processSpeed >= 1.0
            ? 'speed-warn'
            : 'speed-bad');

    const m = st.metadata || {};
    $('val-artist').textContent = m.artist || '—';
    $('val-album').textContent = m.album || '—';
    $('val-song').textContent = m.song || '—';
    $('mobile-song').textContent = m.song || tr('notPlaying');
    if (state.displayMode) {
      $('mobile-artist').textContent = m.artist || '—';
      if ($('display-album')) $('display-album').textContent = m.album || '';
    } else {
      $('mobile-artist').textContent = [m.artist, m.album].filter(Boolean).join(' · ') || '—';
      if ($('display-album')) $('display-album').textContent = '';
    }

    // Café Display Eyebrow (live pulse dot + state label)
    const liveDot = $('disp-live-dot');
    const eyebrowTxt = $('disp-eyebrow-text');
    if (liveDot) {
      liveDot.className = `disp-live-dot${st.state === 1 ? ' paused' : st.state === 0 ? ' stopped' : ''}`;
    }
    if (eyebrowTxt) {
      eyebrowTxt.textContent =
        st.state === 2 ? tr('dispNowPlaying') : st.state === 1 ? tr('dispPaused') : tr('dispStandby');
    }

    const limEl = $('val-limits');
    limEl.textContent = `${st.clips} / ${st.apod}`;
    limEl.classList.toggle('clip-warn', st.clips > 0);

    if (m.samplerate && st.activeRate) {
      const inFmt = `${fmtRate(m.samplerate)} / ${m.bits} / ${m.channels}`;
      const outFmt = `${fmtRate(st.activeRate)} / ${st.activeBits} / ${st.activeChannels}`;
      $('val-format').textContent = `${inFmt} → ${outFmt}`;
    } else if (st.activeRate) {
      $('val-format').textContent = `${fmtRate(st.activeRate)} / ${st.activeBits} / ${st.activeChannels}`;
    } else {
      $('val-format').textContent = '—';
    }

    if (m.bitrate && st.outBitrate) {
      $('val-bitrate').textContent = `${fmtBitrate(m.bitrate)} → ${fmtBitrate(st.outBitrate)}`;
    } else {
      $('val-bitrate').textContent = '—';
    }

    $('val-mode').textContent = st.activeMode || '—';
    $('val-filter').textContent = st.activeFilter || '—';
    $('val-shaper').textContent = st.activeShaper || '—';

    // Café Display Unified 2x2 Spec Grid (Mode, Bitrate, Filter, Shaper) + Mtr Footer Bar
    const ratePair =
      m.samplerate && st.activeRate
        ? `${fmtRate(m.samplerate)} → ${fmtRate(st.activeRate)}`
        : st.activeRate
          ? fmtRate(st.activeRate)
          : '';
    const bitratePair =
      m.bitrate && st.outBitrate
        ? `${fmtBitrate(m.bitrate)} → ${fmtBitrate(st.outBitrate)}`
        : ratePair;
    const pillsWrap = $('display-signal-pills');
    if (pillsWrap) {
      pillsWrap.innerHTML = '';
      const specCards = [
        { label: tr('lblMode').replace(/[:：]\s*$/, ''), value: st.activeMode || '—' },
        { label: tr('lblBitrate').replace(/[:：]\s*$/, ''), value: bitratePair || '—' },
        { label: tr('lblFilter').replace(/[:：]\s*$/, ''), value: st.activeFilter || '—' },
        { label: tr('lblShaper').replace(/[:：]\s*$/, ''), value: st.activeShaper || '—' },
      ];
      for (const c of specCards) {
        const card = document.createElement('div');
        card.className = 'disp-sig-card';
        const lbl = document.createElement('span');
        lbl.className = 'disp-sig-lbl';
        lbl.textContent = c.label;
        const val = document.createElement('span');
        val.className = 'disp-sig-val';
        val.textContent = c.value;
        val.title = c.value;
        card.append(lbl, val);
        pillsWrap.appendChild(card);
      }
    }
    if ($('disp-mtr-title')) $('disp-mtr-title').textContent = m.song || tr('notPlaying');
    if ($('disp-mtr-artist')) {
      $('disp-mtr-artist').textContent = [m.artist, m.album].filter(Boolean).join(' · ') || '—';
    }
    if ($('disp-mtr-signal')) {
      const sigTxt = [st.activeMode, ratePair, st.activeFilter, st.activeShaper].filter(Boolean).join(' · ');
      $('disp-mtr-signal').textContent = sigTxt;
      $('disp-mtr-signal').classList.toggle('hidden', !sigTxt);
    }
    if ($('display-extra')) {
      const bits = [st.activeMode, st.activeFilter, st.activeShaper, $('val-format').textContent !== '—' ? $('val-format').textContent : ''].filter(Boolean);
      $('display-extra').textContent = bits.join(' · ') || '—';
    }
    $('val-correction').textContent =
      st.correction === 'disabled'
        ? tr('corrDisabled')
        : st.correction === 'enabled'
          ? tr('corrEnabled')
          : st.correction || tr('corrDisabled');

    $('buf-in').style.width = `${Math.round(Math.min(1, Math.max(0, st.inputFill)) * 100)}%`;
    $('buf-out').style.width = `${Math.round(Math.min(1, Math.max(0, st.outputFill)) * 100)}%`;

    if (!state.isUserDraggingVol && Date.now() - state.lastUserVolTs > 700) {
      renderVolumeDisplay(st.volume);
    }

    if (st.state !== 2) {
      for (const ch of state.channels) {
        ch.peak = -120;
        ch.rms = -120;
      }
    }

    renderClock(st);
    updateCover(st);
  }

  function renderClock(st) {
    if (!st) return;
    if (state.isDraggingProgress) return;
    if (Date.now() - state.lastSeekTs < 900) return;

    let pos = st.position || 0;
    const len = resolveTrackLength(st);
    if (st.state === 2 && st.timestamp) {
      const elapsedSinceTick = (Date.now() - st.timestamp) / 1000;
      pos = Math.min(len > 0 ? len : pos + elapsedSinceTick, pos + Math.min(elapsedSinceTick, 2.5));
    }

    const elapsedStr = fmtSec(pos);
    const totalStr = fmtSec(len);
    const remainStr = `-${fmtSec(Math.max(0, len - pos))}`;

    $('val-time').textContent = state.showRemaining
      ? `${remainStr} / ${totalStr}`
      : `${elapsedStr} / ${totalStr}`;
    $('prog-elapsed').textContent = elapsedStr;
    $('prog-total').textContent = totalStr;

    const pct = len > 0 ? Math.min(100, Math.max(0, (pos / len) * 100)) : 0;
    state.progressPct = pct;
    applyProgressVisuals(pct);

    if ($('disp-elapsed')) $('disp-elapsed').textContent = elapsedStr;
    if ($('disp-total')) $('disp-total').textContent = totalStr;
    if ($('disp-mtr-time')) $('disp-mtr-time').textContent = `${elapsedStr} / ${totalStr}`;
  }

  function renderTrackCounter(st) {
    const meta = state.playlistMeta;
    if (meta && meta.source === 'lms' && meta.totalTracks > 0) {
      const pos = meta.activeIndex >= 0 ? meta.activeIndex + 1 : '—';
      $('val-track').textContent = `${pos} / ${meta.totalTracks} (LMS)`;
    } else if (st) {
      $('val-track').textContent = `${st.track} / ${st.tracksTotal}`;
    }
  }

  function fmtTotalDuration(totalSec) {
    const s = Math.max(0, Math.floor(totalSec || 0));
    if (s <= 0) return '';
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
    return `${Math.max(1, m)}m`;
  }

  function locateActiveTrack({ pulse = false } = {}) {
    const container = $('playlist-scroll');
    const activeEl = $('playlist-list')?.querySelector('.playlist-item.active');
    if (!container || !activeEl) return;
    const cRect = container.getBoundingClientRect();
    const eRect = activeEl.getBoundingClientRect();
    const targetTop =
      container.scrollTop + (eRect.top - cRect.top) - (container.clientHeight - activeEl.offsetHeight) / 2;
    container.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
    if (pulse) {
      activeEl.classList.remove('pulse-locate');
      void activeEl.offsetWidth;
      activeEl.classList.add('pulse-locate');
      setTimeout(() => activeEl.classList.remove('pulse-locate'), 900);
    }
  }

  async function playPlaylistItem(item, isActive, liEl) {
    if (state.transportBusy) return;
    // Guard: clicking the currently playing track will not restart it from 0:00
    if (isActive && state.status?.state === 2) return;
    // If the active track is currently paused, resume cleanly without restarting
    if (isActive && state.status?.state === 1) {
      await sendTransport('play');
      return;
    }

    state.transportBusy = true;
    if (liEl) liEl.classList.add('is-jumping');
    try {
      const resp = await fetch('/api/playlist/play', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          index: item.index,
          source: state.playlistMeta?.source || 'hqplayer',
        }),
      });
      const data = await resp.json();
      if (!data.ok) {
        showToast(tr('toastActionFail', data.error || data.result || 'Error'));
      }
    } catch {
      showToast(tr('toastTransportErr'));
    } finally {
      state.transportBusy = false;
      if (liEl) liEl.classList.remove('is-jumping');
    }
  }

  function renderPlaylist(payload) {
    const isStructured = payload && !Array.isArray(payload) && Array.isArray(payload.items);
    if (isStructured) {
      state.playlist = payload.items;
      if (Array.isArray(payload.hqplayerItems)) {
        state.hqplayerPlaylist = payload.hqplayerItems;
      }
      state.playlistMeta = {
        source: payload.source || 'hqplayer',
        playerName: payload.playerName || '',
        lmsOrigin: payload.lmsOrigin || '',
        activeIndex: Number.isFinite(Number(payload.activeIndex)) ? Number(payload.activeIndex) : -1,
        totalTracks: Number.isFinite(Number(payload.totalTracks)) ? Number(payload.totalTracks) : payload.items.length,
        offset: Number(payload.offset) || 0,
      };
    } else {
      const arr = Array.isArray(payload) ? payload : [];
      state.playlist = arr;
      state.hqplayerPlaylist = arr;
      state.playlistMeta = {
        source: 'hqplayer',
        playerName: state.info?.name || 'HQPlayer',
        lmsOrigin: '',
        activeIndex: -1,
        totalTracks: arr.length,
        offset: 0,
      };
    }

    const meta = state.playlistMeta;
    const isLms = meta.source === 'lms';
    const metaBar = $('playlist-meta-bar');
    const footerEl = $('playlist-footer');
    const showMeta = isLms || state.playlist.length > 1;

    if (metaBar) {
      metaBar.classList.toggle('hidden', !showMeta);
      const badge = $('playlist-source-badge');
      if (badge) {
        badge.textContent = isLms ? 'LMS' : 'HQP';
        badge.classList.toggle('lms', isLms);
        badge.title = meta.playerName || (isLms ? 'LMS' : 'HQPlayer');
      }
      const nameEl = $('playlist-source-name');
      if (nameEl) {
        // Keep header tidy on narrow sidebars (full player name is on badge tooltip)
        const shortName = (meta.playerName || '')
          .replace(/^HQPlayer\s*\(([^)]+)\)$/i, '$1')
          .trim();
        nameEl.textContent = shortName && shortName !== state.info?.name ? shortName : '';
        nameEl.title = meta.playerName || '';
      }
      const countBtn = $('btn-playlist-locate');
      if (countBtn) {
        const curNum = isLms
          ? (meta.activeIndex >= 0 ? meta.activeIndex + 1 : '—')
          : (state.status?.track || 1);
        countBtn.textContent = `${curNum} / ${meta.totalTracks || state.playlist.length}`;
      }
    }

    renderTrackCounter(state.status);
    renderClock(state.status);
    renderDisplayUpNext();

    const ul = $('playlist-list');
    if (state.playlist.length === 0) {
      ul.innerHTML = `<li class="playlist-empty">${tr('playlistEmpty')}</li>`;
      if (footerEl) footerEl.classList.add('hidden');
      return;
    }

    const q = (state.playlistFilter || '').trim().toLowerCase();
    const filtered = q
      ? state.playlist.filter((item) => {
          const hay = `${item.song || ''} ${item.artist || ''} ${item.album || ''} ${item.year || ''}`.toLowerCase();
          return hay.includes(q);
        })
      : state.playlist;

    if (footerEl) {
      footerEl.classList.toggle('hidden', !showMeta);
      const sumEl = $('playlist-footer-summary');
      if (sumEl) {
        if (q) {
          sumEl.textContent = tr('plSummaryFiltered', filtered.length, meta.totalTracks || state.playlist.length);
        } else {
          const totalSec = state.playlist.reduce((acc, it) => acc + (Number(it.length) || 0), 0);
          sumEl.textContent = tr('plSummaryCount', meta.totalTracks || state.playlist.length, fmtTotalDuration(totalSec));
        }
      }
    }

    if (filtered.length === 0) {
      ul.innerHTML = `<li class="playlist-empty">${tr('plNoMatches')}</li>`;
      return;
    }

    const activeTrack = isLms ? meta.activeIndex : (state.status?.track || 1);
    const isPlaying = state.status?.state === 2;
    const hasAnyThumb = isLms || filtered.some((it) => Boolean(it.thumbUrl));
    const frag = document.createDocumentFragment();

    for (let i = 0; i < filtered.length; i++) {
      const item = filtered[i];
      const isActive = item.index === activeTrack;
      const li = document.createElement('li');
      li.className = `playlist-item${isActive ? ' active' : ''}${!hasAnyThumb ? ' no-thumb' : ''}`;
      li.setAttribute('role', 'button');
      li.tabIndex = 0;
      li.dataset.trackIndex = String(item.index);
      li.addEventListener('click', () => playPlaylistItem(item, isActive, li));
      li.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          playPlaylistItem(item, isActive, li);
        }
      });

      // Column 1: Track number (switches to ▶ on hover) or animated EQ indicator on active row
      const numCol = document.createElement('span');
      numCol.className = 'pl-num';
      if (isActive) {
        const eq = document.createElement('span');
        eq.className = `eq-bars${isPlaying ? '' : ' paused'}`;
        eq.innerHTML = '<i></i><i></i><i></i>';
        numCol.appendChild(eq);
      } else {
        const numText = document.createElement('span');
        numText.className = 'pl-num-text';
        numText.textContent = String(item.displayNumber || item.index + (isLms ? 1 : 0));
        const playGlyph = document.createElement('span');
        playGlyph.className = 'pl-play-glyph';
        playGlyph.textContent = '▶';
        numCol.append(numText, playGlyph);
      }
      li.appendChild(numCol);

      // Column 2: Lazy-loaded 36x36 album thumbnail (LMS proxy or native HQPlayer embedded artwork)
      if (hasAnyThumb) {
        const thumbWrap = document.createElement('div');
        thumbWrap.className = 'pl-thumb-wrap';
        const thumbSrc =
          isLms && item.thumbPath && meta.lmsOrigin
            ? `/api/thumb?origin=${encodeURIComponent(meta.lmsOrigin)}&p=${encodeURIComponent(item.thumbPath)}`
            : item.thumbUrl || '';
        if (thumbSrc) {
          const img = document.createElement('img');
          img.className = 'pl-thumb';
          img.loading = 'lazy';
          img.decoding = 'async';
          img.alt = '';
          img.src = thumbSrc;
          img.onerror = () => {
            img.remove();
            const fb = document.createElement('span');
            fb.className = 'pl-thumb-fallback';
            fb.textContent = '♪';
            thumbWrap.appendChild(fb);
          };
          thumbWrap.appendChild(img);
        } else {
          const fb = document.createElement('span');
          fb.className = 'pl-thumb-fallback';
          fb.textContent = '♪';
          thumbWrap.appendChild(fb);
        }
        li.appendChild(thumbWrap);
      }

      // Column 3: Song title (up to 2 lines) + Artist + Album (Year)
      const infoCol = document.createElement('div');
      infoCol.className = 'pl-info';
      const title = document.createElement('div');
      title.className = 'pl-title';
      title.textContent = item.song || item.uri || `Track ${item.displayNumber || item.index}`;
      title.title = title.textContent;
      infoCol.appendChild(title);

      if (item.artist) {
        const artist = document.createElement('div');
        artist.className = 'pl-artist';
        artist.textContent = item.artist;
        artist.title = item.artist;
        infoCol.appendChild(artist);
      }

      if (item.album) {
        const albumText =
          item.year && !item.album.includes(`(${item.year})`)
            ? `${item.album} (${item.year})`
            : item.album;
        const albumEl = document.createElement('div');
        albumEl.className = 'pl-album';
        albumEl.textContent = albumText;
        albumEl.title = albumText;
        infoCol.appendChild(albumEl);
      }
      li.appendChild(infoCol);

      // Column 4: Duration
      const dur = document.createElement('span');
      dur.className = 'pl-len';
      dur.textContent = fmtSec(item.length);
      li.appendChild(dur);

      frag.appendChild(li);
    }

    ul.innerHTML = '';
    ul.appendChild(frag);

    // Smooth auto-scroll to currently playing track when track/server changes (never fight user scrolling)
    const scrollKey = `${state.config.host}|${meta.source}|${activeTrack}`;
    if (!q && !state.isHoveringPlaylist && activeTrack >= 0 && scrollKey !== state.lastAutoScrolledKey) {
      state.lastAutoScrolledKey = scrollKey;
      requestAnimationFrame(() => locateActiveTrack({ pulse: false }));
    }
  }

  function renderVolumeRange(vr) {
    state.volumeRange = vr;
    const slider = $('vol-slider');
    slider.min = vr.min;
    slider.max = vr.max;
    $('vol-min-lbl').textContent = `${vr.min} dB`;
    $('vol-max-lbl').textContent = `${vr.max} dB`;
  }

  function renderVolumeDisplay(db) {
    const val = Math.round(Number(db) * 2) / 2;
    $('vol-slider').value = val;
    $('vol-cur-lbl').textContent = `${val.toFixed(1)} dB`;

    const rounded = Math.round(val);
    const { min, max } = state.volumeRange;
    $('dial-current').textContent = `${rounded}`;
    $('dial-above').textContent = rounded + 1 <= max ? `${rounded + 1}` : '·';
    $('dial-below').textContent = rounded - 1 >= min ? `${rounded - 1}` : '·';

    const isMinMute = val <= min;
    $('btn-mute').classList.toggle('muted', state.muted && isMinMute);
    $('icon-vol-on').classList.toggle('hidden', state.muted && isMinMute);
    $('icon-vol-mute').classList.toggle('hidden', !(state.muted && isMinMute));
  }

  // --- Volume Control ---
  async function commitVolume(targetDb, bypassGuard = false) {
    const { min, max } = state.volumeRange;
    const clamped = Math.round(Math.min(max, Math.max(min, targetDb)) * 2) / 2;
    const currentDb = state.status ? state.status.volume : Number($('vol-slider').value);

    if (!bypassGuard && state.volGuardEnabled && clamped - currentDb > 6) {
      state.pendingJumpTarget = clamped;
      $('vol-guard-text').textContent = tr(
        'volGuardBody',
        currentDb.toFixed(1),
        (clamped - currentDb).toFixed(1),
        clamped.toFixed(1)
      );
      $('vol-guard-modal').classList.remove('hidden');
      renderVolumeDisplay(currentDb);
      return;
    }

    state.lastUserVolTs = Date.now();
    if (clamped > min) state.muted = false;
    renderVolumeDisplay(clamped);

    try {
      const resp = await fetch('/api/volume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ volume: clamped }),
      });
      const data = await resp.json();
      if (!data.ok) {
        showToast(tr('toastVolFail', data.error || 'Error'));
      } else if (state.status) {
        state.status.volume = data.volume;
      }
    } catch {
      showToast(tr('toastBackendErr'));
    }
  }

  function scheduleVolume(targetDb) {
    const { min, max } = state.volumeRange;
    const clamped = Math.round(Math.min(max, Math.max(min, targetDb)) * 2) / 2;
    state.lastUserVolTs = Date.now();
    renderVolumeDisplay(clamped);

    clearTimeout(state.pendingVolumeTimer);
    state.pendingVolumeTimer = setTimeout(() => {
      commitVolume(clamped, false);
    }, 80);
  }

  function stepVolume(deltaDb) {
    const cur = Number($('vol-slider').value);
    commitVolume(cur + deltaDb, true);
  }

  // --- Transport Controls ---
  async function sendTransport(action) {
    if (state.transportBusy) return;
    state.transportBusy = true;
    const btns = document.querySelectorAll('[data-action]');
    btns.forEach((b) => { b.disabled = true; });
    try {
      const resp = await fetch('/api/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await resp.json();
      if (!data.ok) showToast(tr('toastActionFail', data.error || data.result || 'Error'));
    } catch {
      showToast(tr('toastTransportErr'));
    } finally {
      state.transportBusy = false;
      btns.forEach((b) => { b.disabled = false; });
    }
  }

  // --- DSP Options, Toggles, Input, Matrix & Configuration Presets ---
  function renderEngineState(es) {
    if (!es) return;
    state.engineState = { ...state.engineState, ...es };
    const r = Number(state.engineState.repeat) || 0;
    const repBtn = $('btn-toggle-repeat');
    if (repBtn) {
      repBtn.classList.toggle('active', r > 0);
      $('val-toggle-repeat').textContent = r === 2 ? tr('repeatTrack') : r === 1 ? tr('repeatAll') : tr('repeatOff');
    }
    const rndBtn = $('btn-toggle-random');
    if (rndBtn) {
      rndBtn.classList.toggle('active', !!state.engineState.random);
      $('val-toggle-random').textContent = state.engineState.random ? 'ON' : 'OFF';
    }
    if ($('btn-toggle-adaptive')) $('btn-toggle-adaptive').classList.toggle('active', !!state.engineState.adaptive);
    if ($('btn-toggle-invert')) $('btn-toggle-invert').classList.toggle('active', !!state.engineState.invert);
    if ($('btn-toggle-convolution')) $('btn-toggle-convolution').classList.toggle('active', !!state.engineState.convolution);
  }

  function populateDspOptions(opts) {
    if (!opts) return;
    state.dspCaps = opts;
    if (opts.state) renderEngineState(opts.state);

    const standardMap = {
      mode: $('dsp-mode'),
      filter1x: $('dsp-filter1x'),
      filterNx: $('dsp-filterNx'),
      shaper: $('dsp-shaper'),
      samplerate: $('dsp-samplerate'),
    };
    for (const [key, sel] of Object.entries(standardMap)) {
      if (!sel) continue;
      const group = opts[key];
      sel.innerHTML = '';
      for (const opt of group?.options || []) {
        const el = document.createElement('option');
        el.value = opt.value;
        el.textContent = opt.label;
        if (opt.selected) el.selected = true;
        sel.appendChild(el);
      }
    }

    // Input Source selector
    const inSel = $('dsp-input');
    if (inSel) {
      inSel.innerHTML = '';
      const defOpt = document.createElement('option');
      defOpt.value = '';
      defOpt.textContent = tr('optInputPlaylist');
      inSel.appendChild(defOpt);
      for (const opt of opts.input?.options || []) {
        const el = document.createElement('option');
        el.value = opt.value;
        el.textContent = opt.label;
        inSel.appendChild(el);
      }
      inSel.value = opts.input?.selected || '';
    }

    // Matrix & Upmixing Profiles
    const matSel = $('dsp-matrix');
    if (matSel) {
      matSel.innerHTML = '';
      const noneOpt = document.createElement('option');
      noneOpt.value = '';
      noneOpt.textContent = tr('optMatrixNone');
      matSel.appendChild(noneOpt);
      for (const name of opts.matrix?.options || []) {
        const el = document.createElement('option');
        el.value = name;
        el.textContent = name;
        matSel.appendChild(el);
      }
      matSel.value = opts.matrix?.selected || '';
    }

    // Complete Configuration Presets
    const preSel = $('dsp-preset');
    if (preSel) {
      const list = opts.presets?.options || [];
      preSel.innerHTML = '';
      if (list.length === 0) {
        const el = document.createElement('option');
        el.value = '';
        el.textContent = tr('optPresetNone');
        preSel.appendChild(el);
      } else {
        for (const name of list) {
          const el = document.createElement('option');
          el.value = name;
          el.textContent = name;
          preSel.appendChild(el);
        }
        if (opts.presets?.selected && list.includes(opts.presets.selected)) {
          preSel.value = opts.presets.selected;
        }
      }
    }

    state.dspLoaded = true;
    setDspUnlocked(state.dspUnlocked);
  }

  async function loadDspOptions() {
    try {
      const resp = await fetch('/api/dsp-options');
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error);
      populateDspOptions(data.options);
    } catch (err) {
      showToast(tr('toastDspLoadErr', err.message));
    }
  }

  async function sendToggle(name, value) {
    try {
      const resp = await fetch('/api/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, value }),
      });
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error || 'Error');
      renderEngineState(data.state);
    } catch (err) {
      showToast(tr('toastToggleFail', err.message));
    }
  }

  function setDspUnlocked(unlocked) {
    state.dspUnlocked = unlocked;
    const fields = ['dsp-mode', 'dsp-filter1x', 'dsp-filterNx', 'dsp-shaper', 'dsp-samplerate', 'dsp-input', 'dsp-matrix'];
    for (const id of fields) {
      if ($(id)) $(id).disabled = !unlocked;
    }
    const toggleBtns = ['btn-toggle-adaptive', 'btn-toggle-invert', 'btn-toggle-convolution'];
    for (const id of toggleBtns) {
      if ($(id)) $(id).disabled = !unlocked;
    }
    const hasPresets = (state.dspCaps?.presets?.options?.length || 0) > 0;
    if ($('dsp-preset')) $('dsp-preset').disabled = !unlocked || !hasPresets;
    if ($('btn-preset-load')) $('btn-preset-load').disabled = !unlocked || !hasPresets;
    $('btn-dsp-apply').disabled = !unlocked;
    $('dsp-lock-status').textContent = unlocked ? tr('dspUnlocked') : tr('dspLocked');
    $('btn-dsp-lock').textContent = unlocked ? tr('dspLockBtn') : tr('dspUnlockBtn');
  }

  // --- Smooth Vertical Meter & Fluid Progress Wave Animation Loop ---
  let lastMeterDrawTs = 0;
  let lastMeterTextTs = 0;

  function animateFrame(nowTs) {
    const ts = nowTs || performance.now();
    updateWaveAnimations(ts);

    if (isMtrVisible()) {
      const meterMinInterval = state.tvActive ? 32 : 0; // 30 FPS on TV, 60 FPS on PC/mobile
      if (ts - lastMeterDrawTs >= meterMinInterval) {
        lastMeterDrawTs = ts;
        const updateText = !state.tvActive || ts - lastMeterTextTs >= 80;
        if (updateText) lastMeterTextTs = ts;

        for (let i = 0; i < 2; i++) {
          const ch = state.channels[i];
          ch.dispPeak = ch.peak > ch.dispPeak
            ? ch.dispPeak + (ch.peak - ch.dispPeak) * 0.55
            : Math.max(-120, ch.dispPeak - 0.85);
          ch.dispRms = ch.rms > ch.dispRms
            ? ch.dispRms + (ch.rms - ch.dispRms) * 0.45
            : Math.max(-120, ch.dispRms - 0.7);

          drawVerticalMeter(`vmeter-ch${i}`, ch);
          if (updateText) {
            $(`ch${i}-maxp`).textContent = fmtDb2(ch.maxPeak);
            $(`ch${i}-peak`).textContent = fmtDb2(ch.peak);
            $(`ch${i}-maxr`).textContent = fmtDb2(ch.maxRms);
            $(`ch${i}-rms`).textContent = fmtDb2(ch.rms);
          }
        }
      }
    }
    requestAnimationFrame(animateFrame);
  }

  // Smooth clock ticker (every 200ms)
  setInterval(() => {
    if (state.status && state.status.state === 2) {
      renderClock(state.status);
    }
  }, 200);

  // --- SSE Connection ---
  function connectSSE() {
    const es = new EventSource('/api/events');

    es.addEventListener('config', (e) => {
      const prevHost = state.config.host;
      const prevPort = state.config.controlPort;
      state.config = JSON.parse(e.data);
      const targetSwitched = prevHost && (prevHost !== state.config.host || prevPort !== state.config.controlPort);
      if (targetSwitched) {
        state.lastCoverKey = '';
        state.lastAutoScrolledKey = '';
        state.playlistFilter = '';
        state.playlist = [];
        state.hqplayerPlaylist = [];
        state.playlistMeta = { source: 'hqplayer', playerName: '', lmsOrigin: '', activeIndex: -1, totalTracks: 0, offset: 0 };
        renderPlaylist([]);
        if ($('playlist-filter-input')) $('playlist-filter-input').value = '';
        if ($('playlist-search-wrap')) $('playlist-search-wrap').classList.add('hidden');
        if ($('btn-playlist-search')) $('btn-playlist-search').classList.remove('active');
        state.dspLoaded = false;
        state.dspCaps = null;
        clearSpectrograms();
        if ($('tab-dsp')?.classList.contains('active')) {
          setTimeout(() => loadDspOptions(), 450);
        }
      }
      const modalOpen = !$('settings-modal').classList.contains('hidden');
      if (!modalOpen) {
        $('set-host').value = state.config.host || '';
        syncConnModeUI(state.config.mode || 'auto');
      }
      renderDiscoveredServers();
    });

    es.addEventListener('servers', (e) => {
      const payload = JSON.parse(e.data);
      state.scanningServers = !!payload.scanning;
      if (Array.isArray(payload.servers)) {
        state.servers = payload.servers;
      }
      renderDiscoveredServers();
    });

    es.addEventListener('connection', (e) => {
      const info = JSON.parse(e.data);
      state.connected = !!info.connected;
      $('conn-dot').className = `status-dot ${state.connected ? 'online' : 'offline'}`;
      if (!state.connected) {
        $('top-server-meta').textContent = info.host
          ? tr('reconnectingHost', info.host, info.port)
          : tr('autoSearchingMeta');
      }
    });

    es.addEventListener('info', (e) => {
      const info = JSON.parse(e.data);
      state.info = info;
      $('top-server-name').textContent = info.name;
      $('top-server-meta').textContent = `${info.product} ${info.engine} · ${info.host}`;
      $('info-title').textContent = `${info.name}:`;
      $('info-subtitle').textContent = `${info.product} ${info.engine} / ${info.platform}`;
    });

    es.addEventListener('volumeRange', (e) => {
      renderVolumeRange(JSON.parse(e.data));
    });

    es.addEventListener('engineState', (e) => {
      renderEngineState(JSON.parse(e.data));
    });

    es.addEventListener('status', (e) => {
      renderStatus(JSON.parse(e.data));
    });

    es.addEventListener('playlist', (e) => {
      renderPlaylist(JSON.parse(e.data));
      if (state.status && state.status.state !== 0) {
        updateCover(state.status, false);
      }
    });

    es.addEventListener('meter', (e) => {
      const m = JSON.parse(e.data);
      const mtrVis = isMtrVisible();
      if (m.nyquist && m.nyquist > 0) {
        state.nyquist = m.nyquist;
        if (mtrVis) renderSpecAxis(state.nyquist);
      }
      if (Array.isArray(m.channels)) {
        for (let i = 0; i < Math.min(2, m.channels.length); i++) {
          const src = m.channels[i];
          const dst = state.channels[i];
          dst.maxPeak = src.maxPeak;
          dst.peak = src.peak;
          dst.rms = src.rms;
          dst.maxRms = src.maxRms;
          if (src.spec) {
            const bytes = decodeBase64Bytes(src.spec);
            if (mtrVis) {
              pushSpectrogramColumn(`spec-ch${i}`, bytes);
            } else {
              recordSpectrogramHistoryOnly(`spec-ch${i}`, bytes);
            }
          }
        }
      }
    });

    es.onerror = () => {
      $('conn-dot').className = 'status-dot offline';
      $('top-server-meta').textContent = tr('reconnectingServer');
    };
  }

  // --- Wire UI Events ---
  function bindEvents() {
    $('row-time').addEventListener('click', () => {
      state.showRemaining = !state.showRemaining;
      renderClock(state.status);
    });

    $('meter-toggle').addEventListener('change', (e) => {
      setMtrMode(e.target.checked);
    });

    $('mini-cover-wrap').addEventListener('click', () => {
      if (state.mtrActive) setMtrMode(false);
    });

    // Playlist Preview Toolbar: Locate active track, toggle quick filter, manual refresh
    const plScroll = $('playlist-scroll');
    if (plScroll) {
      plScroll.addEventListener('mouseenter', () => { state.isHoveringPlaylist = true; });
      plScroll.addEventListener('mouseleave', () => { state.isHoveringPlaylist = false; });
    }
    if ($('btn-playlist-locate')) {
      $('btn-playlist-locate').addEventListener('click', () => {
        if (state.playlistFilter) {
          state.playlistFilter = '';
          if ($('playlist-filter-input')) $('playlist-filter-input').value = '';
          renderPlaylist({ ...state.playlistMeta, items: state.playlist, hqplayerItems: state.hqplayerPlaylist });
        }
        locateActiveTrack({ pulse: true });
      });
    }
    if ($('btn-playlist-search')) {
      $('btn-playlist-search').addEventListener('click', () => {
        const wrap = $('playlist-search-wrap');
        const input = $('playlist-filter-input');
        const willOpen = wrap.classList.contains('hidden');
        wrap.classList.toggle('hidden', !willOpen);
        $('btn-playlist-search').classList.toggle('active', willOpen);
        if (willOpen) {
          input.focus();
        } else {
          state.playlistFilter = '';
          input.value = '';
          renderPlaylist({ ...state.playlistMeta, items: state.playlist, hqplayerItems: state.hqplayerPlaylist });
        }
      });
    }
    if ($('playlist-filter-input')) {
      $('playlist-filter-input').addEventListener('input', (e) => {
        state.playlistFilter = e.target.value || '';
        renderPlaylist({ ...state.playlistMeta, items: state.playlist, hqplayerItems: state.hqplayerPlaylist });
      });
      $('playlist-filter-input').addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          state.playlistFilter = '';
          e.target.value = '';
          $('playlist-search-wrap').classList.add('hidden');
          $('btn-playlist-search').classList.remove('active');
          renderPlaylist({ ...state.playlistMeta, items: state.playlist, hqplayerItems: state.hqplayerPlaylist });
        }
      });
    }
    if ($('btn-playlist-refresh')) {
      $('btn-playlist-refresh').addEventListener('click', async () => {
        try {
          const resp = await fetch('/api/playlist?refresh=1');
          const data = await resp.json();
          if (data.ok && data.playlist) {
            renderPlaylist(data.playlist);
            showToast(tr('toastPlaylistRefreshed'));
          }
        } catch {
          showToast(tr('toastBackendErr'));
        }
      });
    }

    // Right panel tabs
    document.querySelectorAll('.tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach((c) => c.classList.remove('active'));
        btn.classList.add('active');
        $(`tab-${btn.dataset.tab}`).classList.add('active');
        if (btn.dataset.tab === 'dsp' && !state.dspLoaded) {
          loadDspOptions();
        }
      });
    });

    // DSP lock & form
    $('btn-dsp-lock').addEventListener('click', () => setDspUnlocked(!state.dspUnlocked));
    $('btn-dsp-refresh').addEventListener('click', () => {
      loadDspOptions();
      showToast(tr('toastDspRefreshed'));
    });
    // Playback & Engine Signal Toggle Pills
    $('btn-toggle-repeat').addEventListener('click', () => {
      const next = ((Number(state.engineState.repeat) || 0) + 1) % 3;
      sendToggle('repeat', next);
    });
    $('btn-toggle-random').addEventListener('click', () => {
      sendToggle('random', !state.engineState.random);
    });
    $('btn-toggle-adaptive').addEventListener('click', () => {
      if (!state.dspUnlocked) return;
      sendToggle('adaptive', !state.engineState.adaptive);
    });
    $('btn-toggle-invert').addEventListener('click', () => {
      if (!state.dspUnlocked) return;
      sendToggle('invert', !state.engineState.invert);
    });
    $('btn-toggle-convolution').addEventListener('click', () => {
      if (!state.dspUnlocked) return;
      sendToggle('convolution', !state.engineState.convolution);
    });

    // Load Complete Configuration Preset
    $('btn-preset-load').addEventListener('click', async () => {
      if (!state.dspUnlocked) return;
      const presetName = $('dsp-preset').value;
      if (!presetName) return;
      try {
        const resp = await fetch('/api/preset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: presetName }),
        });
        const data = await resp.json();
        if (data.ok) {
          populateDspOptions(data.options);
          showToast(tr('toastPresetLoaded', presetName));
          setDspUnlocked(false);
        } else {
          showToast(tr('toastPresetFail', data.error));
        }
      } catch (err) {
        showToast(tr('toastPresetFail', err.message));
      }
    });

    $('dsp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.dspUnlocked) return;
      const payload = {
        mode: $('dsp-mode').value,
        filter1x: $('dsp-filter1x').value,
        filterNx: $('dsp-filterNx').value,
        shaper: $('dsp-shaper').value,
        samplerate: $('dsp-samplerate').value,
        input: $('dsp-input').value,
        matrixProfile: $('dsp-matrix').value,
      };
      showToast(tr('toastDspApplying'));
      try {
        const resp = await fetch('/api/dsp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (data.ok) {
          populateDspOptions(data.options);
          showToast(tr('toastDspApplied'));
          setDspUnlocked(false);
        } else {
          showToast(tr('toastDspApplyFail', data.error));
        }
      } catch {
        showToast(tr('toastDspConnErr'));
      }
    });

    // Transport buttons
    document.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => sendTransport(btn.dataset.action));
    });

    // Interactive fluid wave progress bar scrubbing (Dock & Display Mode)
    bindProgressTrackScrub($('prog-track'));
    bindProgressTrackScrub($('disp-prog-track'));

    // Volume slider
    const slider = $('vol-slider');
    slider.addEventListener('pointerdown', () => { state.isUserDraggingVol = true; });
    window.addEventListener('pointerup', () => { state.isUserDraggingVol = false; });
    slider.addEventListener('input', () => {
      renderVolumeDisplay(Number(slider.value));
    });
    slider.addEventListener('change', () => {
      state.isUserDraggingVol = false;
      commitVolume(Number(slider.value), false);
    });

    $('btn-vol-down').addEventListener('click', () => stepVolume(-1));
    $('btn-vol-up').addEventListener('click', () => stepVolume(1));

    $('btn-mute').addEventListener('click', () => {
      const { min } = state.volumeRange;
      const cur = Number($('vol-slider').value);
      if (!state.muted && cur > min) {
        state.preMuteVol = cur;
        state.muted = true;
        commitVolume(min, true);
      } else {
        state.muted = false;
        commitVolume(state.preMuteVol > min ? state.preMuteVol : min + 15, true);
      }
    });

    // Rotary dB Dial: Wheel + Vertical Drag
    const dial = $('vol-dial');
    dial.addEventListener('wheel', (e) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? 1 : -1;
      scheduleVolume(Number($('vol-slider').value) + delta);
    }, { passive: false });

    let dialDragStartY = 0;
    let dialDragStartVol = -30;
    dial.addEventListener('pointerdown', (e) => {
      dial.setPointerCapture(e.pointerId);
      dial.classList.add('dragging');
      state.isUserDraggingVol = true;
      dialDragStartY = e.clientY;
      dialDragStartVol = Number($('vol-slider').value);
    });
    dial.addEventListener('pointermove', (e) => {
      if (!dial.classList.contains('dragging')) return;
      const dy = dialDragStartY - e.clientY;
      const stepDb = Math.round(dy / 8);
      scheduleVolume(dialDragStartVol + stepDb);
    });
    dial.addEventListener('pointerup', (e) => {
      if (!dial.classList.contains('dragging')) return;
      dial.releasePointerCapture(e.pointerId);
      dial.classList.remove('dragging');
      state.isUserDraggingVol = false;
    });

    // Safety jump modal
    $('btn-guard-cancel').addEventListener('click', () => {
      state.pendingJumpTarget = null;
      $('vol-guard-modal').classList.add('hidden');
    });
    $('btn-guard-confirm').addEventListener('click', () => {
      const target = state.pendingJumpTarget;
      state.pendingJumpTarget = null;
      $('vol-guard-modal').classList.add('hidden');
      if (target !== null) commitVolume(target, true);
    });

    // Top-bar Server Switcher Dropdown
    $('btn-server-picker').addEventListener('click', (e) => {
      e.stopPropagation();
      const dd = $('server-dropdown');
      const willOpen = dd.classList.contains('hidden');
      dd.classList.toggle('hidden', !willOpen);
      $('btn-server-picker').setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      if (willOpen) {
        renderDiscoveredServers();
        if (state.servers.length === 0 && !state.scanningServers) {
          triggerServerScan({ silent: true });
        }
      }
    });
    $('btn-dropdown-scan').addEventListener('click', () => triggerServerScan());
    $('btn-dropdown-manual').addEventListener('click', () => {
      closeServerDropdown();
      openSettingsModal({ forceMode: 'manual' });
    });
    document.addEventListener('click', (e) => {
      const wrap = document.querySelector('.server-picker-wrap');
      if (wrap && !wrap.contains(e.target)) closeServerDropdown();
    });

    // Settings modal: Live Preview while open, Revert on Cancel/Close/Esc, Commit only on Save
    let settingsSnapshot = null;

    function openSettingsModal({ forceMode = null } = {}) {
      const currentMode = state.config.mode || 'auto';
      settingsSnapshot = {
        lang: state.lang,
        specPalette: state.specPalette,
        layoutSize: state.layoutSize,
        fontSize: state.fontSize,
        uiScale: state.uiScale,
        volGuardEnabled: state.volGuardEnabled,
        tvPref: state.tvPref,
        keepAwake: state.keepAwake,
        oledShift: state.oledShift,
        mode: currentMode,
        host: state.config.host || '',
      };
      $('set-lang').value = state.lang;
      $('set-vol-guard').checked = state.volGuardEnabled;
      $('set-host').value = state.config.host || '';
      const openMode = forceMode || currentMode;
      syncConnModeUI(openMode);
      applyDisplayPrefs({ persist: false });
      applySpecPalette(state.specPalette, { redraw: false, persist: false });
      applyTvAndAwakePrefs({ persist: false });
      renderDiscoveredServers();
      $('settings-modal').classList.remove('hidden');
      if (tvNavCtrl && state.tvActive) setTimeout(() => tvNavCtrl.focusScope(), 40);

      if (openMode === 'auto' && state.servers.length === 0 && !state.scanningServers) {
        triggerServerScan({ silent: true });
      }
    }

    function cancelSettingsModal() {
      if (settingsSnapshot) {
        const snap = settingsSnapshot;
        settingsSnapshot = null;
        const paletteChanged = state.specPalette !== snap.specPalette;
        state.layoutSize = snap.layoutSize;
        state.fontSize = snap.fontSize;
        state.uiScale = snap.uiScale;
        state.volGuardEnabled = snap.volGuardEnabled;
        state.tvPref = snap.tvPref;
        state.keepAwake = snap.keepAwake;
        state.oledShift = snap.oledShift;
        $('set-vol-guard').checked = snap.volGuardEnabled;
        $('set-host').value = snap.host;
        syncConnModeUI(snap.mode);
        if (state.lang !== snap.lang) {
          applyLanguage(snap.lang, { persist: false });
        }
        applyDisplayPrefs({ persist: false });
        applySpecPalette(snap.specPalette, { redraw: paletteChanged, persist: false });
        applyTvAndAwakePrefs({ persist: false });
      }
      $('settings-modal').classList.add('hidden');
    }

    $('set-vol-guard').checked = state.volGuardEnabled;
    $('set-conn-mode').addEventListener('change', (e) => {
      const m = e.target.value;
      syncConnModeUI(m);
      if (m === 'auto' && state.servers.length === 0 && !state.scanningServers) {
        triggerServerScan({ silent: true });
      }
    });
    $('set-discovered-host').addEventListener('change', (e) => {
      const sel = e.target;
      const opt = sel.options[sel.selectedIndex];
      if (opt && opt.value) {
        $('set-host').value = opt.value;
      }
    });
    $('btn-scan-servers').addEventListener('click', () => triggerServerScan());
    $('set-lang').addEventListener('change', (e) => {
      applyLanguage(e.target.value, { persist: false });
    });
    $('set-spec-palette').addEventListener('change', (e) => {
      applySpecPalette(e.target.value, { redraw: true, persist: false });
    });
    $('set-layout-size').addEventListener('change', (e) => {
      state.layoutSize = e.target.value;
      applyDisplayPrefs({ persist: false });
    });
    $('set-font-size').addEventListener('change', (e) => {
      state.fontSize = e.target.value;
      applyDisplayPrefs({ persist: false });
    });
    $('set-ui-scale').addEventListener('input', (e) => {
      state.uiScale = Number(e.target.value) || 100;
      applyDisplayPrefs({ persist: false });
    });
    $('btn-scale-reset').addEventListener('click', () => {
      state.uiScale = 100;
      applyDisplayPrefs({ persist: false });
    });
    if ($('set-tv-mode')) {
      $('set-tv-mode').addEventListener('change', (e) => {
        state.tvPref = e.target.value;
        applyTvAndAwakePrefs({ persist: false });
      });
    }
    if ($('set-keep-awake')) {
      $('set-keep-awake').addEventListener('change', (e) => {
        state.keepAwake = e.target.checked;
        applyTvAndAwakePrefs({ persist: false });
      });
    }
    if ($('set-oled-shift')) {
      $('set-oled-shift').addEventListener('change', (e) => {
        state.oledShift = e.target.checked;
        applyTvAndAwakePrefs({ persist: false });
      });
    }
    if ($('btn-display-mode')) {
      $('btn-display-mode').addEventListener('click', () => setDisplayMode(!state.displayMode));
    }
    if ($('btn-display-exit')) {
      $('btn-display-exit').addEventListener('click', () => setDisplayMode(false));
    }
    document.querySelectorAll('.disp-mode-btn[data-display-style]').forEach((btn) => {
      btn.addEventListener('click', () => {
        setDisplayStyle(btn.dataset.displayStyle, { persist: true });
        if (!state.tvActive) btn.blur();
        isHoveringDisplayToolbar = false;
        armDisplayIdleTimer();
      });
    });
    const dispToolbar = $('display-toolbar');
    if (dispToolbar) {
      dispToolbar.addEventListener('mouseenter', () => {
        isHoveringDisplayToolbar = true;
        if (state.displayMode) {
          clearTimeout(displayIdleTimer);
          document.documentElement.dataset.displayIdle = '0';
        }
      });
      dispToolbar.addEventListener('mouseleave', () => {
        isHoveringDisplayToolbar = false;
        if (state.displayMode) armDisplayIdleTimer();
      });
    }
    for (const ev of ['pointermove', 'pointerdown', 'touchstart', 'keydown']) {
      window.addEventListener(ev, () => {
        if (state.displayMode) armDisplayIdleTimer();
      }, { passive: true });
    }
    updateDisplayClock();
    setInterval(updateDisplayClock, 15000);

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      invalidateWaveCanvasCache();
      if (state.layoutSize !== 'auto') return;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        applyDisplayPrefs({ persist: false });
        invalidateWaveCanvasCache();
      });
    });

    $('btn-settings').addEventListener('click', () => openSettingsModal());
    $('btn-settings-close').addEventListener('click', cancelSettingsModal);
    $('settings-modal').addEventListener('click', (e) => {
      if (e.target === $('settings-modal')) cancelSettingsModal();
    });

    $('settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const chosenMode = $('set-conn-mode').value === 'manual' ? 'manual' : 'auto';
      const chosenHost =
        chosenMode === 'auto'
          ? ($('set-discovered-host').value || '').trim()
          : $('set-host').value.trim();

      if (chosenMode === 'manual' && !chosenHost) {
        showToast(tr('toastHostRequired'));
        $('set-host').focus();
        return;
      }

      // Commit and persist all UI preferences
      applyLanguage($('set-lang').value, { persist: true });
      applySpecPalette($('set-spec-palette').value, { redraw: true, persist: true });
      state.layoutSize = $('set-layout-size').value;
      state.fontSize = $('set-font-size').value;
      state.uiScale = Number($('set-ui-scale').value) || 100;
      applyDisplayPrefs({ persist: true });
      state.volGuardEnabled = $('set-vol-guard').checked;
      localStorage.setItem('hqp_vol_guard', state.volGuardEnabled ? '1' : '0');
      if ($('set-tv-mode')) state.tvPref = $('set-tv-mode').value;
      if ($('set-keep-awake')) state.keepAwake = $('set-keep-awake').checked;
      if ($('set-oled-shift')) state.oledShift = $('set-oled-shift').checked;
      applyTvAndAwakePrefs({ persist: true });

      const payload = {
        mode: chosenMode,
        host: chosenHost,
      };

      const connChanged =
        payload.mode !== (state.config.mode || 'auto') ||
        payload.host !== (state.config.host || '');

      if (!connChanged) {
        settingsSnapshot = null;
        $('settings-modal').classList.add('hidden');
        showToast(tr('toastPrefsSaved'));
        return;
      }

      try {
        const resp = await fetch('/api/settings', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await resp.json();
        if (data.ok) {
          state.config = data.config;
          if (Array.isArray(data.servers)) state.servers = data.servers;
          settingsSnapshot = null;
          $('settings-modal').classList.add('hidden');
          renderDiscoveredServers();
          showToast(tr('toastSettingsSaved', data.config.host || 'AUTO'));
          state.dspLoaded = false;
        }
      } catch {
        showToast(tr('toastSettingsErr'));
      }
    });

    // Shared Back-key handler for both TV remote Back and Desktop Escape
    function handleBackAction() {
      if (!$('vol-guard-modal').classList.contains('hidden')) {
        state.pendingJumpTarget = null;
        $('vol-guard-modal').classList.add('hidden');
        return true;
      }
      if (!$('server-dropdown').classList.contains('hidden')) {
        closeServerDropdown();
        return true;
      }
      if (!$('settings-modal').classList.contains('hidden')) {
        cancelSettingsModal();
        return true;
      }
      if ($('playlist-search-wrap') && !$('playlist-search-wrap').classList.contains('hidden')) {
        state.playlistFilter = '';
        if ($('playlist-filter-input')) $('playlist-filter-input').value = '';
        $('playlist-search-wrap').classList.add('hidden');
        if ($('btn-playlist-search')) $('btn-playlist-search').classList.remove('active');
        renderPlaylist({ ...state.playlistMeta, items: state.playlist, hqplayerItems: state.hqplayerPlaylist });
        return true;
      }
      if (state.displayMode) {
        setDisplayMode(false);
        return true;
      }
      return false;
    }

    if (window.HQP_TV_NAV) {
      tvNavCtrl = window.HQP_TV_NAV.createTvNavController({
        onBack: handleBackAction,
        onVolumeStep: (delta) => stepVolume(delta),
      });
    }

    // Keyboard & TV Remote Media Key Shortcuts
    window.addEventListener('keydown', (e) => {
      // Hardware Media Keys work in BOTH TV mode and Desktop mode
      if (e.key === 'MediaPlayPause') {
        e.preventDefault();
        sendTransport(state.status?.state === 2 ? 'pause' : 'play');
        return;
      }
      if (e.key === 'MediaPlay') {
        e.preventDefault();
        sendTransport('play');
        return;
      }
      if (e.key === 'MediaPause') {
        e.preventDefault();
        sendTransport('pause');
        return;
      }
      if (e.key === 'MediaStop') {
        e.preventDefault();
        sendTransport('stop');
        return;
      }
      if (e.key === 'MediaTrackNext') {
        e.preventDefault();
        sendTransport('next');
        return;
      }
      if (e.key === 'MediaTrackPrevious') {
        e.preventDefault();
        sendTransport('previous');
        return;
      }
      if (e.key === 'AudioVolumeMute') {
        e.preventDefault();
        $('btn-mute').click();
        return;
      }

      if (e.key === 'Escape') {
        if (handleBackAction()) {
          e.preventDefault();
          return;
        }
      }
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

      // In TV mode, ArrowUp/ArrowDown belong to 2D D-Pad spatial navigation (do not hijack volume!)
      if (!state.tvActive) {
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          stepVolume(1);
        } else if (e.key === 'ArrowDown') {
          e.preventDefault();
          stepVolume(-1);
        }
      }
      if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        $('btn-mute').click();
      } else if (e.key === ' ' && !state.tvActive) {
        e.preventDefault();
        sendTransport(state.status?.state === 2 ? 'pause' : 'play');
      }
    });
  }

  applyDisplayPrefs();
  applySpecPalette(state.specPalette, { redraw: false });
  clearSpectrograms();
  bindEvents();
  applyLanguage(state.lang);
  applyTvAndAwakePrefs({ persist: false });
  setMtrMode(localStorage.getItem('hqp_mtr_active') === '1');
  const urlDisplay = (new URLSearchParams(window.location.search).get('display') || '').toLowerCase();
  if (urlDisplay === '1' || urlDisplay === 'true') {
    setDisplayMode(true);
  } else if (['cover', 'mtr', 'fusion'].includes(urlDisplay)) {
    setDisplayMode(true, urlDisplay);
  }
  connectSSE();
  requestAnimationFrame(animateFrame);
})();

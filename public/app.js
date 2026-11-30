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
      dspLocked: '已鎖定防誤觸',
      dspUnlocked: '已解鎖（套用將重啟引擎）',
      dspUnlockBtn: '解鎖修改',
      dspLockBtn: '重新鎖定',
      dspMode: '模式 (Mode)',
      dspFilter1x: '1x 濾波器',
      dspFilterNx: 'Nx 濾波器',
      dspShaper: '調變器 (Modulator)',
      dspRate: '輸出取樣率',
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
      lblHost: 'HQPlayer 主機 IP / Hostname',
      lblVolGuard: '單次調升超過 +6 dB 時跳出防暴衝確認',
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
      dspLocked: 'Locked (safe mode)',
      dspUnlocked: 'Unlocked (applying restarts engine)',
      dspUnlockBtn: 'Unlock',
      dspLockBtn: 'Lock',
      dspMode: 'Mode',
      dspFilter1x: '1x Filter',
      dspFilterNx: 'Nx Filter',
      dspShaper: 'Modulator / Shaper',
      dspRate: 'Output Rate',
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
      lblHost: 'HQPlayer Host IP / Hostname',
      lblVolGuard: 'Confirm single volume jumps above +6 dB',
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
    connected: false,
    config: { host: '127.0.0.1', controlPort: 4321, meterPort: 4322, webPort: 8088 },
    info: null,
    status: null,
    volumeRange: { enabled: true, min: -60, max: -6 },
    playlist: [],
    showRemaining: false,
    mtrActive: false,
    volGuardEnabled: localStorage.getItem('hqp_vol_guard') !== '0',
    muted: false,
    preMuteVol: -30,
    isUserDraggingVol: false,
    pendingVolumeTimer: null,
    lastUserVolTs: 0,
    lastCoverKey: '',
    activeBackdrop: 'a',
    dspUnlocked: false,
    dspLoaded: false,
    pendingJumpTarget: null,
    nyquist: 22050,
    lastAxisNyquist: 0,
    channels: [
      { maxPeak: -120, peak: -120, rms: -120, maxRms: -120, dispPeak: -120, dispRms: -120 },
      { maxPeak: -120, peak: -120, rms: -120, maxRms: -120, dispPeak: -120, dispRms: -120 },
    ],
  };

  let activeLut = PALETTES.buildPaletteLut(state.specPalette);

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
    if (state.playlist.length === 0) {
      renderPlaylist([]);
    }
    if (state.connected && state.info) {
      $('top-server-meta').textContent = `${state.info.product} ${state.info.engine} · ${state.info.host}`;
    } else if (!state.connected) {
      $('top-server-meta').textContent = state.info
        ? tr('reconnectingHost', state.config.host, state.config.controlPort)
        : tr('connecting');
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

  function getSpecHistory(canvasId, width) {
    let hist = specHistory[canvasId];
    if (!hist || hist.cols.length !== width) {
      hist = { cols: new Array(width), head: 0, count: 0 };
      specHistory[canvasId] = hist;
    }
    return hist;
  }

  function paintColumnPixels(data, H, specBytes, lut) {
    const numBins = specBytes.length;
    if (numBins === H) {
      for (let y = 0; y < H; y++) {
        const v = specBytes[H - 1 - y];
        const p = y * 4;
        data[p] = lut[v * 3 + 0];
        data[p + 1] = lut[v * 3 + 1];
        data[p + 2] = lut[v * 3 + 2];
        data[p + 3] = 255;
      }
    } else {
      for (let y = 0; y < H; y++) {
        const binIdx = Math.min(numBins - 1, Math.floor(((H - 1 - y) / H) * numBins));
        const v = specBytes[binIdx];
        const p = y * 4;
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
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;

    const hist = getSpecHistory(canvasId, W);
    hist.cols[hist.head] = specBytes;
    hist.head = (hist.head + 1) % W;
    if (hist.count < W) hist.count++;

    // Shift waterfall left by exactly 1 crisp pixel per native HQPlayer FFT frame
    ctx.drawImage(canvas, 1, 0, W - 1, H, 0, 0, W - 1, H);

    let colImg = specColCache[canvasId];
    if (!colImg || colImg.height !== H) {
      colImg = ctx.createImageData(1, H);
      specColCache[canvasId] = colImg;
    }
    paintColumnPixels(colImg.data, H, specBytes, activeLut);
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

  function setMtrMode(active) {
    state.mtrActive = !!active;
    $('meter-toggle').checked = state.mtrActive;
    $('cover-view').classList.toggle('hidden', state.mtrActive);
    $('mtr-view').classList.toggle('hidden', !state.mtrActive);
    $('mini-cover-wrap').classList.toggle('hidden', !state.mtrActive);
    localStorage.setItem('hqp_mtr_active', state.mtrActive ? '1' : '0');
    if (state.mtrActive) {
      renderSpecAxis(state.nyquist);
      drawVerticalMeter('vmeter-ch0', state.channels[0]);
      drawVerticalMeter('vmeter-ch1', state.channels[1]);
    }
  }

  // --- Cover Art & Blurred Backdrop ---
  function updateCover(status, forceReload = false) {
    if (!status || status.state === 0) {
      if (state.lastCoverKey !== 'stopped') {
        state.lastCoverKey = 'stopped';
        $('cover-img').classList.add('hidden');
        $('cover-img').classList.remove('loaded');
        $('cover-placeholder').classList.remove('hidden');
        $('mini-cover-img').classList.add('hidden');
        $('mini-cover-img').classList.remove('loaded');
        $('mini-cover-placeholder').classList.remove('hidden');
      }
      $('cover-placeholder-text').textContent = tr('waitingPlayback');
      return;
    }

    const key = `${status.trackSerial}-${status.transportSerial}-${status.metadata?.song || ''}`;
    if (!forceReload && key === state.lastCoverKey) return;
    state.lastCoverKey = key;
    $('cover-placeholder-text').textContent = status.metadata?.song || tr('loadingCover');

    const url = `/api/cover?v=${encodeURIComponent(key)}&t=${Date.now()}`;
    const loader = new Image();
    loader.onload = () => {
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

      const nextId = state.activeBackdrop === 'a' ? 'backdrop-b' : 'backdrop-a';
      const prevId = state.activeBackdrop === 'a' ? 'backdrop-a' : 'backdrop-b';
      $(nextId).style.backgroundImage = `url("${url}")`;
      $(nextId).classList.add('visible');
      $(prevId).classList.remove('visible');
      state.activeBackdrop = state.activeBackdrop === 'a' ? 'b' : 'a';
    };
    loader.onerror = () => {
      $('cover-img').classList.add('hidden');
      $('cover-img').classList.remove('loaded');
      $('cover-placeholder').classList.remove('hidden');
      $('cover-placeholder-text').textContent = tr('noCover');
      $('mini-cover-img').classList.add('hidden');
      $('mini-cover-img').classList.remove('loaded');
      $('mini-cover-placeholder').classList.remove('hidden');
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

    $('val-track').textContent = `${st.track} / ${st.tracksTotal}`;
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
    $('mobile-artist').textContent = [m.artist, m.album].filter(Boolean).join(' · ') || '—';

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
    let pos = st.position || 0;
    const len = st.length || 0;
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
    $('prog-fill').style.width = `${pct}%`;
    $('prog-thumb').style.left = `${pct}%`;
  }

  function renderPlaylist(items) {
    state.playlist = items || [];
    const ul = $('playlist-list');
    if (state.playlist.length === 0) {
      ul.innerHTML = `<li class="playlist-empty">${tr('playlistEmpty')}</li>`;
      return;
    }
    const activeTrack = state.status?.track || 1;
    ul.innerHTML = '';
    for (const item of state.playlist) {
      const li = document.createElement('li');
      li.className = `playlist-item${item.index === activeTrack ? ' active' : ''}`;

      const left = document.createElement('div');
      left.style.minWidth = '0';
      const title = document.createElement('div');
      title.className = 'pl-title';
      title.textContent = item.song || item.uri || `Track ${item.index}`;
      const artist = document.createElement('div');
      artist.className = 'pl-artist';
      artist.textContent = [item.artist, item.album].filter(Boolean).join(' — ');
      left.append(title, artist);

      const dur = document.createElement('span');
      dur.className = 'pl-len';
      dur.textContent = fmtSec(item.length);

      li.append(left, dur);
      ul.appendChild(li);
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
    try {
      const resp = await fetch('/api/control', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });
      const data = await resp.json();
      if (!data.ok) showToast(tr('toastActionFail', data.error));
    } catch {
      showToast(tr('toastTransportErr'));
    }
  }

  // --- DSP Options Panel ---
  async function loadDspOptions() {
    try {
      const resp = await fetch('/api/dsp-options');
      const data = await resp.json();
      if (!data.ok) throw new Error(data.error);
      const map = {
        mode: $('dsp-mode'),
        filter1x: $('dsp-filter1x'),
        filterNx: $('dsp-filterNx'),
        shaper: $('dsp-shaper'),
        samplerate: $('dsp-samplerate'),
      };
      for (const [key, sel] of Object.entries(map)) {
        const group = data.options[key];
        sel.innerHTML = '';
        for (const opt of group?.options || []) {
          const el = document.createElement('option');
          el.value = opt.value;
          el.textContent = opt.label;
          if (opt.selected) el.selected = true;
          sel.appendChild(el);
        }
      }
      state.dspLoaded = true;
    } catch (err) {
      showToast(tr('toastDspLoadErr', err.message));
    }
  }

  function setDspUnlocked(unlocked) {
    state.dspUnlocked = unlocked;
    const fields = ['dsp-mode', 'dsp-filter1x', 'dsp-filterNx', 'dsp-shaper', 'dsp-samplerate'];
    for (const id of fields) $(id).disabled = !unlocked;
    $('btn-dsp-apply').disabled = !unlocked;
    $('dsp-lock-status').textContent = unlocked ? tr('dspUnlocked') : tr('dspLocked');
    $('btn-dsp-lock').textContent = unlocked ? tr('dspLockBtn') : tr('dspUnlockBtn');
  }

  // --- Smooth 60 FPS Vertical Meter Animation Loop ---
  function animateFrame() {
    if (state.mtrActive) {
      for (let i = 0; i < 2; i++) {
        const ch = state.channels[i];
        ch.dispPeak = ch.peak > ch.dispPeak
          ? ch.dispPeak + (ch.peak - ch.dispPeak) * 0.55
          : Math.max(-120, ch.dispPeak - 0.85);
        ch.dispRms = ch.rms > ch.dispRms
          ? ch.dispRms + (ch.rms - ch.dispRms) * 0.45
          : Math.max(-120, ch.dispRms - 0.7);

        drawVerticalMeter(`vmeter-ch${i}`, ch);
        $(`ch${i}-maxp`).textContent = fmtDb2(ch.maxPeak);
        $(`ch${i}-peak`).textContent = fmtDb2(ch.peak);
        $(`ch${i}-maxr`).textContent = fmtDb2(ch.maxRms);
        $(`ch${i}-rms`).textContent = fmtDb2(ch.rms);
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
      state.config = JSON.parse(e.data);
      $('set-host').value = state.config.host;
      $('set-control-port').value = state.config.controlPort;
      $('set-meter-port').value = state.config.meterPort;
      $('set-web-port').value = state.config.webPort;
    });

    es.addEventListener('connection', (e) => {
      const info = JSON.parse(e.data);
      state.connected = !!info.connected;
      $('conn-dot').className = `status-dot ${state.connected ? 'online' : 'offline'}`;
      if (!state.connected) {
        $('top-server-meta').textContent = tr('reconnectingHost', info.host, info.port);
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

    es.addEventListener('status', (e) => {
      renderStatus(JSON.parse(e.data));
    });

    es.addEventListener('playlist', (e) => {
      renderPlaylist(JSON.parse(e.data));
      if (state.status && state.status.state !== 0 && !$('cover-img').classList.contains('loaded')) {
        updateCover(state.status, true);
      }
    });

    es.addEventListener('meter', (e) => {
      const m = JSON.parse(e.data);
      if (m.nyquist && m.nyquist > 0) {
        state.nyquist = m.nyquist;
        if (state.mtrActive) renderSpecAxis(state.nyquist);
      }
      if (Array.isArray(m.channels)) {
        for (let i = 0; i < Math.min(2, m.channels.length); i++) {
          const src = m.channels[i];
          const dst = state.channels[i];
          dst.maxPeak = src.maxPeak;
          dst.peak = src.peak;
          dst.rms = src.rms;
          dst.maxRms = src.maxRms;
          if (state.mtrActive && src.spec) {
            pushSpectrogramColumn(`spec-ch${i}`, decodeBase64Bytes(src.spec));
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
    $('dsp-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.dspUnlocked) return;
      const payload = {
        mode: $('dsp-mode').value,
        filter1x: $('dsp-filter1x').value,
        filterNx: $('dsp-filterNx').value,
        shaper: $('dsp-shaper').value,
        samplerate: $('dsp-samplerate').value,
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

    // Settings modal: Live Preview while open, Revert on Cancel/Close/Esc, Commit only on Save
    let settingsSnapshot = null;

    function openSettingsModal() {
      settingsSnapshot = {
        lang: state.lang,
        specPalette: state.specPalette,
        layoutSize: state.layoutSize,
        fontSize: state.fontSize,
        uiScale: state.uiScale,
        volGuardEnabled: state.volGuardEnabled,
        host: state.config.host,
        controlPort: state.config.controlPort,
        meterPort: state.config.meterPort,
        webPort: state.config.webPort,
      };
      $('set-lang').value = state.lang;
      $('set-vol-guard').checked = state.volGuardEnabled;
      $('set-host').value = state.config.host;
      $('set-control-port').value = state.config.controlPort;
      $('set-meter-port').value = state.config.meterPort;
      $('set-web-port').value = state.config.webPort;
      applyDisplayPrefs({ persist: false });
      applySpecPalette(state.specPalette, { redraw: false, persist: false });
      $('settings-modal').classList.remove('hidden');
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
        $('set-vol-guard').checked = snap.volGuardEnabled;
        $('set-host').value = snap.host;
        $('set-control-port').value = snap.controlPort;
        $('set-meter-port').value = snap.meterPort;
        $('set-web-port').value = snap.webPort;
        if (state.lang !== snap.lang) {
          applyLanguage(snap.lang, { persist: false });
        }
        applyDisplayPrefs({ persist: false });
        applySpecPalette(snap.specPalette, { redraw: paletteChanged, persist: false });
      }
      $('settings-modal').classList.add('hidden');
    }

    $('set-vol-guard').checked = state.volGuardEnabled;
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

    let resizeRaf = 0;
    window.addEventListener('resize', () => {
      if (state.layoutSize !== 'auto') return;
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        applyDisplayPrefs({ persist: false });
      });
    });

    $('btn-settings').addEventListener('click', openSettingsModal);
    $('btn-settings-close').addEventListener('click', cancelSettingsModal);
    $('settings-modal').addEventListener('click', (e) => {
      if (e.target === $('settings-modal')) cancelSettingsModal();
    });

    $('settings-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      // Commit and persist all UI preferences
      applyLanguage($('set-lang').value, { persist: true });
      applySpecPalette($('set-spec-palette').value, { redraw: true, persist: true });
      state.layoutSize = $('set-layout-size').value;
      state.fontSize = $('set-font-size').value;
      state.uiScale = Number($('set-ui-scale').value) || 100;
      applyDisplayPrefs({ persist: true });
      state.volGuardEnabled = $('set-vol-guard').checked;
      localStorage.setItem('hqp_vol_guard', state.volGuardEnabled ? '1' : '0');

      const payload = {
        host: $('set-host').value.trim(),
        controlPort: Number($('set-control-port').value),
        meterPort: Number($('set-meter-port').value),
        webPort: Number($('set-web-port').value),
      };

      const connChanged =
        payload.host !== state.config.host ||
        payload.controlPort !== Number(state.config.controlPort) ||
        payload.meterPort !== Number(state.config.meterPort) ||
        payload.webPort !== Number(state.config.webPort);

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
          settingsSnapshot = null;
          $('settings-modal').classList.add('hidden');
          showToast(tr('toastSettingsSaved', data.config.host));
          state.dspLoaded = false;
        }
      } catch {
        showToast(tr('toastSettingsErr'));
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('settings-modal').classList.contains('hidden')) {
        e.preventDefault();
        cancelSettingsModal();
        return;
      }
      if (['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        stepVolume(1);
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        stepVolume(-1);
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        $('btn-mute').click();
      } else if (e.key === ' ') {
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
  setMtrMode(localStorage.getItem('hqp_mtr_active') === '1');
  connectSSE();
  requestAnimationFrame(animateFrame);
})();

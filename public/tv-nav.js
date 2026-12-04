'use strict';

/**
 * Universal Android TV / Google TV 2D D-Pad Spatial Navigation Engine (zero dependencies).
 * Works across TV Bro, Fully Kiosk Browser, Leanback WebView, Fire TV, Nvidia Shield,
 * Sony/TCL Google TV, and any keyboard-driven 10-foot display.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.HQP_TV_NAV = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const TV_UA_RE =
    /Android TV|GoogleTV|SMART-TV|SmartTV|AFT[A-Z0-9]+|BRAVIA|SHIELD|TV Bro|Tizen|Web0S|CrKey|Leanback/i;

  function detectTvEnvironment({ search = '', userAgent = '', storedPref = 'auto' } = {}) {
    if (search) {
      try {
        const params = new URLSearchParams(search.startsWith('?') ? search : `?${search}`);
        const q = (params.get('tv') || '').toLowerCase();
        if (q === '1' || q === 'true' || q === 'on') return true;
        if (q === '0' || q === 'false' || q === 'off') return false;
      } catch {
        // ignore malformed query string
      }
    }
    if (storedPref === 'on') return true;
    if (storedPref === 'off') return false;
    return TV_UA_RE.test(String(userAgent || ''));
  }

  /**
   * Pure 2D spatial focus finder.
   * @param {{left:number,top:number,right:number,bottom:number,width?:number,height?:number}} currentRect
   * @param {'up'|'down'|'left'|'right'} direction
   * @param {Array<{el:any,rect:{left:number,top:number,right:number,bottom:number,width?:number,height?:number}}>} candidates
   */
  function findNextFocusable(currentRect, direction, candidates) {
    if (!currentRect || !Array.isArray(candidates) || candidates.length === 0) return null;

    const cx = (currentRect.left + currentRect.right) / 2;
    const cy = (currentRect.top + currentRect.bottom) / 2;

    let best = null;
    let bestScore = Infinity;

    for (const item of candidates) {
      const r = item && item.rect;
      if (!r) continue;
      const tx = (r.left + r.right) / 2;
      const ty = (r.top + r.bottom) / 2;

      const dx = tx - cx;
      const dy = ty - cy;

      let primary = 0;
      let cross = 0;
      let overlap = false;

      if (direction === 'up') {
        if (dy >= -2) continue;
        primary = Math.max(0, currentRect.top - r.bottom) + Math.abs(dy) * 0.25;
        overlap = r.right > currentRect.left + 2 && r.left < currentRect.right - 2;
        cross = overlap ? Math.abs(dx) * 0.15 : Math.abs(dx);
      } else if (direction === 'down') {
        if (dy <= 2) continue;
        primary = Math.max(0, r.top - currentRect.bottom) + Math.abs(dy) * 0.25;
        overlap = r.right > currentRect.left + 2 && r.left < currentRect.right - 2;
        cross = overlap ? Math.abs(dx) * 0.15 : Math.abs(dx);
      } else if (direction === 'left') {
        if (dx >= -2) continue;
        primary = Math.max(0, currentRect.left - r.right) + Math.abs(dx) * 0.25;
        overlap = r.bottom > currentRect.top + 2 && r.top < currentRect.bottom - 2;
        cross = overlap ? Math.abs(dy) * 0.15 : Math.abs(dy);
      } else if (direction === 'right') {
        if (dx <= 2) continue;
        primary = Math.max(0, r.left - currentRect.right) + Math.abs(dx) * 0.25;
        overlap = r.bottom > currentRect.top + 2 && r.top < currentRect.bottom - 2;
        cross = overlap ? Math.abs(dy) * 0.15 : Math.abs(dy);
      } else {
        return null;
      }

      const score = primary + cross * 2.4;
      if (score < bestScore) {
        bestScore = score;
        best = item.el;
      }
    }

    return best;
  }

  function createTvNavController({ onBack, onVolumeStep } = {}) {
    let active = false;
    let lastFocusedEl = null;

    const FOCUS_SELECTOR = [
      'button:not(:disabled)',
      '[role="button"]',
      'input:not(:disabled)',
      'select:not(:disabled)',
      '[tabindex]:not([tabindex="-1"])',
    ].join(', ');

    function getActiveScope() {
      const guard = document.getElementById('vol-guard-modal');
      if (guard && !guard.classList.contains('hidden')) return guard;
      const settings = document.getElementById('settings-modal');
      if (settings && !settings.classList.contains('hidden')) return settings;
      const dd = document.getElementById('server-dropdown');
      if (dd && !dd.classList.contains('hidden')) return dd;
      return document.body;
    }

    function isElementVisible(el) {
      if (!el || el.disabled) return false;
      if (el.closest('.hidden')) return false;
      const tab = el.closest('.tab-content');
      if (tab && !tab.classList.contains('active')) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 1 && rect.height > 1;
    }

    function getVisibleFocusables(scope) {
      const nodes = scope.querySelectorAll(FOCUS_SELECTOR);
      const out = [];
      for (const el of nodes) {
        if (!isElementVisible(el)) continue;
        // Skip modal elements if scope is document.body
        if (scope === document.body && el.closest('.modal, .server-dropdown')) continue;
        out.push({ el, rect: el.getBoundingClientRect() });
      }
      return out;
    }

    function focusElement(el) {
      if (!el) return;
      if (lastFocusedEl && lastFocusedEl !== el) {
        lastFocusedEl.classList.remove('tv-focused');
      }
      lastFocusedEl = el;
      el.classList.add('tv-focused');
      try {
        el.focus({ preventScroll: true });
      } catch {
        el.focus();
      }
      // Keep focused item visible inside scrollable containers without moving outer window
      const scrollParent = el.closest('#playlist-scroll, #tab-dsp, .modal-card');
      if (scrollParent) {
        const cRect = scrollParent.getBoundingClientRect();
        const eRect = el.getBoundingClientRect();
        if (eRect.top < cRect.top + 8 || eRect.bottom > cRect.bottom - 8) {
          const targetTop =
            scrollParent.scrollTop +
            (eRect.top - cRect.top) -
            (scrollParent.clientHeight - el.offsetHeight) / 2;
          scrollParent.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
        }
      }
    }

    function ensureInitialFocus() {
      const scope = getActiveScope();
      if (scope === document.body) {
        const playBtn = document.getElementById('btn-play');
        if (playBtn && isElementVisible(playBtn)) {
          focusElement(playBtn);
          return;
        }
      }
      const list = getVisibleFocusables(scope);
      if (list.length > 0) focusElement(list[0].el);
    }

    function onKeyDown(e) {
      if (!active) return;

      const key = e.key;
      const cur = document.activeElement;
      const isTextInput =
        cur &&
        cur.tagName === 'INPUT' &&
        ['text', 'search', 'url', 'email', 'number', 'password'].includes((cur.type || '').toLowerCase());

      // Android TV Back button mappings
      if (
        key === 'Escape' ||
        key === 'GoBack' ||
        key === 'BrowserBack' ||
        (key === 'Backspace' && !isTextInput)
      ) {
        if (typeof onBack === 'function') {
          const handled = onBack();
          if (handled) {
            e.preventDefault();
            e.stopPropagation();
            setTimeout(() => {
              if (!isElementVisible(document.activeElement)) ensureInitialFocus();
            }, 30);
            return;
          }
        }
      }

      // Let <select> handle native Up/Down dropdown selection when opened, and text inputs handle Left/Right cursor
      if (isTextInput && (key === 'ArrowLeft' || key === 'ArrowRight')) return;

      // Volume slider / dial Left/Right steps volume cleanly in +/- 1 dB increments
      if (cur && (cur.id === 'vol-slider' || cur.id === 'vol-dial')) {
        if (key === 'ArrowLeft') {
          e.preventDefault();
          if (typeof onVolumeStep === 'function') onVolumeStep(-1);
          return;
        }
        if (key === 'ArrowRight') {
          e.preventDefault();
          if (typeof onVolumeStep === 'function') onVolumeStep(1);
          return;
        }
      }

      // Enter toggles checkboxes cleanly with TV remote OK button
      if (
        (key === 'Enter' || key === 'NumpadEnter') &&
        cur &&
        cur.tagName === 'INPUT' &&
        cur.type === 'checkbox'
      ) {
        e.preventDefault();
        cur.click();
        return;
      }

      const dirMap = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
      };
      const dir = dirMap[key];
      if (!dir) return;

      e.preventDefault();
      const scope = getActiveScope();
      const all = getVisibleFocusables(scope);
      if (all.length === 0) return;

      const curInScope = cur && cur !== document.body && scope.contains(cur) && isElementVisible(cur);
      if (!curInScope) {
        ensureInitialFocus();
        return;
      }

      const curRect = cur.getBoundingClientRect();
      const candidates = all.filter((item) => item.el !== cur);
      const next = findNextFocusable(curRect, dir, candidates);
      if (next) {
        focusElement(next);
      }
    }

    function onPointerDown() {
      if (lastFocusedEl) {
        lastFocusedEl.classList.remove('tv-focused');
        lastFocusedEl = null;
      }
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('keydown', onKeyDown, true);
      window.addEventListener('pointerdown', onPointerDown, true);
    }

    return {
      setActive(nextActive) {
        active = !!nextActive;
        if (typeof document !== 'undefined') {
          document.documentElement.dataset.tvMode = active ? '1' : '0';
          if (active && (!document.activeElement || document.activeElement === document.body)) {
            setTimeout(() => {
              if (active) ensureInitialFocus();
            }, 80);
          } else if (!active && lastFocusedEl) {
            lastFocusedEl.classList.remove('tv-focused');
            lastFocusedEl = null;
          }
        }
      },
      isActive() {
        return active;
      },
      focusScope() {
        if (active) ensureInitialFocus();
      },
    };
  }

  return {
    detectTvEnvironment,
    findNextFocusable,
    createTvNavController,
  };
});

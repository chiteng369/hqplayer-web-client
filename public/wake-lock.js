'use strict';

/**
 * Dual-layer Keep-Screen-Awake controller (zero dependencies):
 *  - Layer 1 (HTTPS / localhost): Native Screen Wake Lock API (navigator.wakeLock)
 *  - Layer 2 (LAN plain HTTP on Android Chrome / iOS Safari / Android TV):
 *    On-screen (>=20% viewport, opacity 0.01, pointer-events:none) <video playsinline>
 *    driven by a 64x64 2fps dark canvas MediaStream + pure digital-zero silent AudioContext
 *    track (unmuted after first user tap so Chromium's VideoWakeLock heuristic grants a
 *    real OS SCREEN_BRIGHT_WAKE_LOCK over plain HTTP without emitting any sound).
 * Automatically releases/pauses when the tab is hidden to save battery.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.HQP_WAKELOCK = factory();
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  function createWakeLockController() {
    let enabled = false;
    let mode = 'off'; // 'off' | 'native' | 'video' | 'armed'
    let sentinel = null;
    let videoEl = null;
    let canvasEl = null;
    let stream = null;
    let audioCtx = null;
    let tickTimer = null;
    let gestureArmed = false;
    const statusListeners = new Set();

    function notify() {
      for (const fn of statusListeners) {
        try {
          fn(mode);
        } catch {
          // ignore listener errors
        }
      }
    }

    function setMode(next) {
      if (mode === next) return;
      mode = next;
      notify();
    }

    function stopVideoFallback() {
      if (tickTimer) {
        clearInterval(tickTimer);
        tickTimer = null;
      }
      if (videoEl) {
        try {
          videoEl.pause();
          videoEl.srcObject = null;
          videoEl.remove();
        } catch {
          // ignore
        }
        videoEl = null;
      }
      if (stream) {
        try {
          stream.getTracks().forEach((t) => t.stop());
        } catch {
          // ignore
        }
        stream = null;
      }
      if (audioCtx) {
        try {
          audioCtx.close().catch(() => {});
        } catch {
          // ignore
        }
        audioCtx = null;
      }
      canvasEl = null;
    }

    async function releaseNative() {
      if (!sentinel) return;
      const s = sentinel;
      sentinel = null;
      try {
        await s.release();
      } catch {
        // ignore
      }
    }

    function disarmGesture() {
      if (!gestureArmed || typeof window === 'undefined') return;
      gestureArmed = false;
      window.removeEventListener('click', onFirstGesture, true);
      window.removeEventListener('touchend', onFirstGesture, true);
      window.removeEventListener('keydown', onFirstGesture, true);
    }

    function armGesture() {
      if (gestureArmed || typeof window === 'undefined') return;
      gestureArmed = true;
      window.addEventListener('click', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('touchend', onFirstGesture, { capture: true, passive: true });
      window.addEventListener('keydown', onFirstGesture, { capture: true, passive: true });
      setMode('armed');
    }

    function onFirstGesture() {
      disarmGesture();
      if (enabled && typeof document !== 'undefined' && document.visibilityState === 'visible') {
        acquireNow({ fromGesture: true });
      }
    }

    /**
     * Build a silent MediaStream audio track (pure digital 0.0 samples) so Android Chrome's
     * video_wake_lock.cc treats the playing video as active media without producing any sound.
     */
    function createSilentAudioTrack() {
      const AudioCtx =
        typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext);
      if (!AudioCtx) return null;
      try {
        const ctx = new AudioCtx();
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        // Pure zero-amplitude ConstantSource / Gain -> MediaStreamDestination
        const dest = ctx.createMediaStreamDestination();
        const gain = ctx.createGain();
        gain.gain.value = 0;
        const osc = ctx.createOscillator();
        osc.frequency.value = 20;
        osc.connect(gain);
        gain.connect(dest);
        osc.start();
        audioCtx = ctx;
        const tracks = dest.stream.getAudioTracks();
        return tracks[0] || null;
      } catch {
        return null;
      }
    }

    async function tryVideoFallback({ fromGesture = false } = {}) {
      if (typeof document === 'undefined') return false;
      if (videoEl && !videoEl.paused) {
        setMode('video');
        return true;
      }

      // On plain HTTP, wait for a real user gesture before creating an unmuted silent video
      // so mobile Chrome/Safari grants full SCREEN_BRIGHT_WAKE_LOCK cleanly.
      if (!fromGesture) {
        return false;
      }

      try {
        stopVideoFallback();
        canvasEl = document.createElement('canvas');
        canvasEl.width = 64;
        canvasEl.height = 64;
        const ctx = canvasEl.getContext('2d');
        if (!ctx || typeof canvasEl.captureStream !== 'function') {
          return false;
        }

        let toggle = false;
        const paint = () => {
          toggle = !toggle;
          // 1/255 delta dark fill matching #0b0f14 so frames decode continuously with zero visible flicker
          ctx.fillStyle = toggle ? '#0b0f14' : '#0c1015';
          ctx.fillRect(0, 0, 64, 64);
        };
        paint();

        const videoStream = canvasEl.captureStream(2);
        const silentAudioTrack = createSilentAudioTrack();
        const combinedTracks = [...videoStream.getVideoTracks()];
        if (silentAudioTrack) combinedTracks.push(silentAudioTrack);
        stream = new MediaStream(combinedTracks);

        videoEl = document.createElement('video');
        // Unmuted with pure digital-zero audio track satisfies Chromium video_wake_lock.cc;
        // falls back to muted if AudioContext is unavailable.
        videoEl.muted = !silentAudioTrack;
        videoEl.volume = 0.01;
        videoEl.playsInline = true;
        videoEl.loop = true;
        videoEl.disableRemotePlayback = true;
        videoEl.setAttribute('playsinline', '');
        videoEl.setAttribute('webkit-playsinline', '');
        videoEl.setAttribute('aria-hidden', 'true');
        // Must occupy >=20% of viewport area and be >=75% on-screen for Chromium VideoWakeLock
        videoEl.style.cssText =
          'position:fixed;top:0;left:0;width:60vw;height:60vh;opacity:0.008;pointer-events:none;z-index:1;object-fit:cover;';
        videoEl.srcObject = stream;
        document.body.appendChild(videoEl);

        await videoEl.play();
        tickTimer = setInterval(paint, 500);
        setMode('video');
        return true;
      } catch {
        stopVideoFallback();
        return false;
      }
    }

    async function acquireNow({ fromGesture = false } = {}) {
      if (!enabled) return;
      if (typeof document !== 'undefined' && document.visibilityState !== 'visible') {
        return;
      }

      // Layer 1: Native Screen Wake Lock API (HTTPS or localhost)
      if (
        typeof navigator !== 'undefined' &&
        navigator.wakeLock &&
        typeof navigator.wakeLock.request === 'function' &&
        (typeof window === 'undefined' || window.isSecureContext)
      ) {
        if (sentinel) {
          setMode('native');
          return;
        }
        try {
          const lock = await navigator.wakeLock.request('screen');
          if (!enabled) {
            lock.release().catch(() => {});
            return;
          }
          sentinel = lock;
          stopVideoFallback();
          disarmGesture();
          setMode('native');
          lock.addEventListener('release', () => {
            if (sentinel === lock) {
              sentinel = null;
              if (enabled && document.visibilityState === 'visible') {
                acquireNow({ fromGesture: false });
              } else if (!enabled) {
                setMode('off');
              }
            }
          });
          return;
        } catch {
          // Fall through to Layer 2
        }
      }

      // Layer 2: On-screen >=20% viewport silent video fallback (for LAN plain HTTP)
      const ok = await tryVideoFallback({ fromGesture });
      if (!ok && enabled) {
        armGesture();
      }
    }

    function onVisibilityChange() {
      if (typeof document === 'undefined') return;
      if (document.visibilityState === 'visible') {
        if (enabled) acquireNow({ fromGesture: false });
      } else {
        releaseNative();
        stopVideoFallback();
        if (enabled) setMode('armed');
      }
    }

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', onVisibilityChange);
    }

    return {
      enable() {
        enabled = true;
        acquireNow({ fromGesture: false });
      },
      disable() {
        enabled = false;
        disarmGesture();
        releaseNative();
        stopVideoFallback();
        setMode('off');
      },
      isEnabled() {
        return enabled;
      },
      getStatus() {
        return mode;
      },
      onStatusChange(fn) {
        statusListeners.add(fn);
        return () => statusListeners.delete(fn);
      },
    };
  }

  return { createWakeLockController };
});

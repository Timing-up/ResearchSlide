/**
 * ResearchSlide v2 — Continuous Spring & Canvas Motion Utilities
 * Provides crisp DPR-aware canvas setup, live CSS token reading,
 * exponential damping for silky parameter transitions, and reduced-motion support.
 */

export const REDUCED_MOTION = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function getPalette() {
  const cs = getComputedStyle(document.documentElement);
  const get = (name) => cs.getPropertyValue(name).trim();
  const isDark = document.documentElement.dataset.theme === 'dark';
  return {
    isDark,
    canvas: get('--canvas'),
    canvasTint: get('--canvas-tint'),
    ink: get('--ink'),
    ink2: get('--ink-2'),
    ink3: get('--ink-3'),
    ghost: get('--ink-ghost'),
    rule: get('--rule'),
    ruleFaint: get('--rule-faint'),
    signal: get('--signal'),
    signalRgb: get('--signal-rgb') || (isDark ? '235, 88, 68' : '200, 50, 31'),
    inkRgb: get('--ink-rgb') || (isDark ? '241, 239, 234' : '17, 17, 16'),
    fontSerif: get('--font-serif'),
    fontDisplay: get('--font-display') || get('--font-sans'),
    fontSans: get('--font-sans'),
    fontMono: get('--font-mono'),
  };
}

export function rgba(rgbStr, alpha) {
  return `rgba(${rgbStr}, ${Math.max(0, Math.min(1, alpha)).toFixed(3)})`;
}

export function damp(current, target, lambda, dt) {
  if (REDUCED_MOTION()) return target;
  return current + (target - current) * (1 - Math.exp(-lambda * dt));
}

/**
 * Sets up a HiDPI Canvas that tracks its container size cleanly
 * and runs a managed rAF loop ONLY when its parent slide is active!
 */
export function createSlideCanvas(canvas, slideIndex, onFrame) {
  let width = 0;
  let height = 0;
  let dpr = 1;
  const ctx = canvas.getContext('2d');

  const resize = () => {
    // Use logical layout dimensions (clientWidth/Height) so CSS stage scaling never distorts DPR
    const w = Math.max(200, Math.round(canvas.clientWidth || canvas.parentElement?.clientWidth || 1200));
    const h = Math.max(160, Math.round(canvas.clientHeight || canvas.parentElement?.clientHeight || 500));
    dpr = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    width = w;
    height = h;
  };

  let lastTs = performance.now();
  let rafId = null;
  let active = slideIndex === 0;

  const drawOnce = (ts = performance.now()) => {
    resize();
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    onFrame({ ctx, w: width, h: height, t: ts / 1000, dt, pal: getPalette() });
    ctx.restore();
  };

  const loop = (ts) => {
    drawOnce(ts);
    if (active && !REDUCED_MOTION()) {
      rafId = requestAnimationFrame(loop);
    } else {
      rafId = null;
    }
  };

  const start = () => {
    active = true;
    lastTs = performance.now();
    if (!rafId) {
      drawOnce(lastTs);
      if (!REDUCED_MOTION()) rafId = requestAnimationFrame(loop);
    }
  };

  const stop = () => {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  window.addEventListener('deck:slidechange', (e) => {
    if (e.detail.index === slideIndex) start();
    else stop();
  });

  window.addEventListener('deck:themechange', () => drawOnce());
  window.addEventListener('resize', () => {
    if (active) drawOnce();
  });

  // Initial synchronous frame so print/screenshot immediately renders crisp visuals
  drawOnce(performance.now());
  if (active && !REDUCED_MOTION()) {
    rafId = requestAnimationFrame(loop);
  }

  return {
    poke: () => {
      if (!rafId) drawOnce(performance.now());
    },
    getSize: () => ({ w: width, h: height }),
  };
}

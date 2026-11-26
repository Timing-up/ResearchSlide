/**
 * Slide 07 — Sinusoidal Positional Encoding: Wave Tapestry + 6 Swiss Phase Clocks
 * Note: Slide index = 6 in 12-slide deck! Upgraded legible >= 13px labels.
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';

const MAX_POS = 64;
const D_VIZ = 64;
const CLOCK_CHANNELS = [
  { i: 0, label: 'i = 0', period: 'λ = 6.3' },
  { i: 2, label: 'i = 2', period: 'λ = 11.2' },
  { i: 5, label: 'i = 5', period: 'λ = 26.5' },
  { i: 10, label: 'i = 10', period: 'λ = 112' },
  { i: 16, label: 'i = 16', period: 'λ = 628' },
  { i: 22, label: 'i = 22', period: 'λ = 3.5k' },
];

function omega(channelI) {
  return 1 / Math.pow(10000, (2 * channelI) / D_VIZ);
}

function peVal(pos, dim) {
  const angle = pos * omega(Math.floor(dim / 2));
  return dim % 2 === 0 ? Math.sin(angle) : Math.cos(angle);
}

export function mountPositionalViz() {
  const heatCanvas = document.getElementById('pe-heat-canvas');
  const clockCanvas = document.getElementById('pe-clock-canvas');
  const btnPlay = document.getElementById('btn-pe-play');
  const posSlider = document.getElementById('pe-pos-slider');
  const dkSlider = document.getElementById('pe-dk-slider');
  const posOut = document.getElementById('pe-pos-out');
  const dkOut = document.getElementById('pe-dk-out');
  if (!heatCanvas || !clockCanvas) return;

  let playing = true;
  let posTarget = 16;
  let posAnim = 16;
  let deltaK = 8;
  let deltaAnim = 8;

  const syncUi = () => {
    if (btnPlay) {
      btnPlay.textContent = playing ? '❚❚ 暂停' : '▶ 扫描 pos';
      btnPlay.classList.toggle('is-active', playing);
    }
    if (posOut) posOut.textContent = `pos = ${posAnim.toFixed(1)}`;
    if (dkOut) dkOut.textContent = `Δk = +${Math.round(deltaK)}`;
  };

  let cachedTheme = null;
  let offscreen = null;

  function buildHeatmapCache(isDark) {
    const oc = document.createElement('canvas');
    oc.width = D_VIZ;
    oc.height = MAX_POS;
    const octx = oc.getContext('2d');
    const img = octx.createImageData(D_VIZ, MAX_POS);
    const data = img.data;

    for (let p = 0; p < MAX_POS; p++) {
      for (let d = 0; d < D_VIZ; d++) {
        const v = peVal(p, d);
        let r, g, b;
        if (isDark) {
          if (v >= 0) {
            r = Math.round(24 + v * (224 - 24));
            g = Math.round(24 + v * (125 - 24));
            b = Math.round(22 + v * (90 - 22));
          } else {
            const t = -v;
            r = Math.round(24 + t * (205 - 24));
            g = Math.round(24 + t * (201 - 24));
            b = Math.round(22 + t * (192 - 22));
          }
        } else {
          if (v >= 0) {
            r = Math.round(250 + v * (193 - 250));
            g = Math.round(249 + v * (95 - 249));
            b = Math.round(245 + v * (60 - 245));
          } else {
            const t = -v;
            r = Math.round(250 + t * (34 - 250));
            g = Math.round(249 + t * (34 - 249));
            b = Math.round(245 + t * (32 - 245));
          }
        }
        const idx = (p * D_VIZ + d) * 4;
        data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = 255;
      }
    }
    octx.putImageData(img, 0, 0);
    cachedTheme = isDark;
    offscreen = oc;
  }

  // Slide index = 6 (Slide 07)
  const heatCtrl = createSlideCanvas(heatCanvas, 6, ({ ctx, w, h, dt, pal }) => {
    if (playing) {
      posTarget = (posTarget + dt * 3.4) % (MAX_POS - deltaK - 1);
      if (posSlider) posSlider.value = String(Math.round(posTarget));
    }
    posAnim = damp(posAnim, posTarget, 12, dt);
    deltaAnim = damp(deltaAnim, deltaK, 10, dt);

    if (posOut) posOut.textContent = `pos = ${posAnim.toFixed(1)}`;
    if (cachedTheme !== pal.isDark || !offscreen) buildHeatmapCache(pal.isDark);

    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(offscreen, 0, 0, w, h);
    ctx.imageSmoothingEnabled = true;

    const yPos = ((posAnim + 0.5) / MAX_POS) * h;
    const yShift = ((Math.min(MAX_POS - 1, posAnim + deltaAnim) + 0.5) / MAX_POS) * h;

    ctx.fillStyle = rgba(pal.signalRgb, 0.14);
    ctx.fillRect(0, yPos, w, Math.max(2, yShift - yPos));

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, yPos); ctx.lineTo(w, yPos); ctx.stroke();

    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(0, yShift); ctx.lineTo(w, yShift); ctx.stroke();

    ctx.fillStyle = pal.canvas;
    ctx.fillRect(10, Math.max(6, yPos - 24), 76, 20);
    ctx.font = `700 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`pos ${posAnim.toFixed(0)}`, 16, Math.max(16, yPos - 14));

    ctx.fillStyle = pal.signal;
    ctx.fillRect(10, Math.min(h - 26, yShift + 4), 102, 20);
    ctx.fillStyle = '#F5F4F0';
    ctx.fillText(`pos + ${Math.round(deltaAnim)}`, 16, Math.min(h - 16, yShift + 14));
  });

  const clockCtrl = createSlideCanvas(clockCanvas, 6, ({ ctx, w, h, pal }) => {
    ctx.clearRect(0, 0, w, h);

    const cols = 3, rows = 2;
    const cellW = w / cols;
    const cellH = (h - 22) / rows;
    const r = Math.min(cellW, cellH) * 0.32;

    CLOCK_CHANNELS.forEach((ch, idx) => {
      const col = idx % cols, row = Math.floor(idx / cols);
      const cx = (col + 0.5) * cellW;
      const cy = 10 + (row + 0.45) * cellH;

      const wFreq = omega(ch.i);
      const theta0 = posAnim * wFreq;
      const dTheta = deltaAnim * wFreq;
      const modDTheta = dTheta % (Math.PI * 2);
      const a0 = -theta0;
      const a1 = a0 - modDTheta;

      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx - r - 6, cy); ctx.lineTo(cx + r + 6, cy);
      ctx.moveTo(cx, cy - r - 6); ctx.lineTo(cx, cy + r + 6);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = pal.rule;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r * 0.94, a0, a1, true);
      ctx.closePath();
      ctx.fillStyle = rgba(pal.signalRgb, 0.22);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, r, a0, a1, true);
      ctx.strokeStyle = pal.signal;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      const x0 = cx + Math.cos(a0) * r, y0 = cy + Math.sin(a0) * r;
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x0, y0); ctx.stroke();
      ctx.beginPath(); ctx.arc(x0, y0, 4, 0, Math.PI * 2); ctx.fillStyle = pal.ink; ctx.fill();

      const x1 = cx + Math.cos(a1) * r, y1 = cy + Math.sin(a1) * r;
      ctx.strokeStyle = pal.signal;
      ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x1, y1); ctx.stroke();
      ctx.beginPath(); ctx.arc(x1, y1, 4.4, 0, Math.PI * 2); ctx.fillStyle = pal.signal; ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = pal.canvas;
      ctx.fill();
      ctx.strokeStyle = pal.ink;
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.font = `700 13.5px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(ch.label, cx, cy + r + 10);

      const deg = ((dTheta * 180) / Math.PI) % 360;
      ctx.font = `600 12.5px ${pal.fontMono}`;
      ctx.fillStyle = pal.signal;
      ctx.fillText(`Δθ = ${deg.toFixed(0)}° (${ch.period})`, cx, cy + r + 28);
    });
  });

  const scrubHeat = (e) => {
    const rect = heatCanvas.getBoundingClientRect();
    const ry = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
    playing = false;
    posTarget = Math.min(MAX_POS - deltaK - 1, ry * (MAX_POS - 1));
    if (posSlider) posSlider.value = String(Math.round(posTarget));
    syncUi();
    heatCtrl.poke();
    clockCtrl.poke();
  };

  let dragging = false;
  heatCanvas.addEventListener('pointerdown', (e) => { dragging = true; scrubHeat(e); });
  window.addEventListener('pointermove', (e) => { if (dragging) scrubHeat(e); });
  window.addEventListener('pointerup', () => { dragging = false; });

  btnPlay?.addEventListener('click', () => { playing = !playing; syncUi(); heatCtrl.poke(); clockCtrl.poke(); });
  posSlider?.addEventListener('input', (e) => { playing = false; posTarget = parseFloat(e.target.value); syncUi(); heatCtrl.poke(); clockCtrl.poke(); });
  dkSlider?.addEventListener('input', (e) => { deltaK = parseInt(e.target.value, 10); posTarget = Math.min(posTarget, MAX_POS - deltaK - 1); syncUi(); heatCtrl.poke(); clockCtrl.poke(); });

  syncUi();
}

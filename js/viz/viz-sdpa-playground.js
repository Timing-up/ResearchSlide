/**
 * Slide 04 — Visual Calculus of Scaled Dot-Product Attention (÷ √d_k)
 * Upgraded legible >= 13px canvas type alongside authentic Paper Fig. 2 (Left).
 */

import { SDPA_TOKENS, SDPA_BASE_Z } from '../../data/attention-paper.js';
import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

function softmax(arr) {
  const m = Math.max(...arr);
  const ex = arr.map((v) => Math.exp(Math.max(-60, Math.min(60, v - m))));
  const s = ex.reduce((a, b) => a + b, 0);
  return ex.map((v) => v / s);
}

export function mountSdpaPlayground() {
  const canvas = document.getElementById('viz-sdpa-canvas');
  const btnScaled = document.getElementById('btn-sdpa-scaled');
  const btnUnscaled = document.getElementById('btn-sdpa-unscaled');
  const dkSlider = document.getElementById('sdpa-dk-slider');
  const dkReadout = document.getElementById('sdpa-dk-readout');
  if (!canvas) return;

  const params = new URLSearchParams(window.location.search);
  let scaled = params.get('unscaled') !== '1';
  let targetDk = parseInt(params.get('dk') || '64', 10) || 64;
  let activeRow = 2;

  let animSigma = scaled ? 1.0 : Math.sqrt(targetDk);
  const animWeights = Array.from({ length: 6 }, (_, r) =>
    softmax(SDPA_BASE_Z[r].map((z) => z * animSigma))
  );

  const syncUi = () => {
    btnScaled?.classList.toggle('is-active', scaled);
    btnUnscaled?.classList.toggle('is-active', !scaled);
    btnScaled?.setAttribute('aria-pressed', String(scaled));
    btnUnscaled?.setAttribute('aria-pressed', String(!scaled));
    if (dkReadout) dkReadout.textContent = `d_k = ${targetDk}`;
    requestAnimationFrame(() => syncLiquidSegments(btnScaled?.closest('.lg-seg')?.parentElement || document));
  };

  let matrixGeom = null;

  const ctrl = createSlideCanvas(canvas, 4, ({ ctx, w, h, dt, pal }) => {
    const targetSigma = scaled ? 1.0 : Math.sqrt(targetDk);
    animSigma = damp(animSigma, targetSigma, 8.5, dt);

    for (let r = 0; r < 6; r++) {
      const targetW = softmax(SDPA_BASE_Z[r].map((z) => z * animSigma));
      for (let c = 0; c < 6; c++) {
        animWeights[r][c] = damp(animWeights[r][c], targetW[c], 10, dt);
      }
    }

    ctx.clearRect(0, 0, w, h);

    const col1End = w * 0.30;
    const col2End = w * 0.61;

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(col1End, 6);
    ctx.lineTo(col1End, h - 6);
    ctx.moveTo(col2End, 6);
    ctx.lineTo(col2End, h - 6);
    ctx.stroke();

    // =====================================================================
    // COL 1 — LOGIT GAUSSIAN SPREAD
    // =====================================================================
    const p1L = 4;
    const p1R = col1End - 22;
    const p1W = p1R - p1L;
    const zRange = 16;
    const zx = (z) => p1L + ((z + zRange) / (2 * zRange)) * p1W;
    const bellBase = h * 0.65;
    const bellTop = h * 0.17;
    const bellH = bellBase - bellTop;

    ctx.font = `600 13.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('① 点积分布  q · k', p1L, 20);

    const drawHatch = (x0, x1) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, bellTop, x1 - x0, bellH);
      ctx.clip();
      ctx.strokeStyle = rgba(pal.signalRgb, 0.14);
      ctx.lineWidth = 1;
      for (let x = x0 - bellH; x < x1 + bellH; x += 10) {
        ctx.beginPath();
        ctx.moveTo(x, bellBase);
        ctx.lineTo(x + bellH, bellTop);
        ctx.stroke();
      }
      ctx.restore();
    };
    drawHatch(p1L, zx(-4.5));
    drawHatch(zx(4.5), p1R);

    ctx.font = `600 12px ${pal.fontSans}`;
    ctx.fillStyle = rgba(pal.signalRgb, 0.85);
    ctx.textAlign = 'center';
    ctx.fillText('饱和区', (p1L + zx(-4.5)) / 2, bellTop + 18);
    ctx.fillText('饱和区', (zx(4.5) + p1R) / 2, bellTop + 18);

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(p1L, bellBase);
    ctx.lineTo(p1R, bellBase);
    ctx.moveTo(zx(0), bellTop);
    ctx.lineTo(zx(0), bellBase + 6);
    ctx.stroke();

    const sigmaDraw = Math.max(0.95, animSigma);
    const peakHeight = bellH * (0.28 + 0.68 / Math.pow(sigmaDraw, 0.42));

    ctx.beginPath();
    for (let i = 0; i <= 140; i++) {
      const z = -zRange + (i / 140) * (2 * zRange);
      const yVal = Math.exp(-0.5 * (z / sigmaDraw) * (z / sigmaDraw));
      const x = zx(z), y = bellBase - yVal * peakHeight;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    const isDanger = animSigma > 2.4;
    ctx.strokeStyle = isDanger ? pal.signal : pal.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    ctx.lineTo(p1R, bellBase);
    ctx.lineTo(p1L, bellBase);
    ctx.closePath();
    ctx.fillStyle = isDanger ? rgba(pal.signalRgb, 0.11) : rgba(pal.inkRgb, 0.06);
    ctx.fill();

    const rowScores = SDPA_BASE_Z[activeRow].map((z) => z * animSigma);
    rowScores.forEach((sc, idx) => {
      const px = zx(Math.max(-zRange + 0.5, Math.min(zRange - 0.5, sc)));
      const inSat = Math.abs(sc) > 4.5;
      ctx.beginPath();
      ctx.arc(px, bellBase, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = inSat ? pal.signal : pal.ink;
      ctx.fill();
      if (idx === 5) {
        ctx.font = `600 12.5px ${pal.fontMono}`;
        ctx.fillStyle = inSat ? pal.signal : pal.ink2;
        ctx.textAlign = 'center';
        ctx.fillText(sc.toFixed(1), px, bellBase + 20);
      }
    });

    ctx.textAlign = 'left';
    ctx.font = `500 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink3;
    ctx.fillText('标准差 σ', p1L, h * 0.80);
    ctx.fillText('方差 σ²', p1L + 132, h * 0.80);

    ctx.font = `500 36px ${pal.fontSerif}`;
    ctx.fillStyle = isDanger ? pal.signal : pal.ink;
    ctx.fillText(animSigma.toFixed(1), p1L, h * 0.92);
    ctx.fillText((animSigma * animSigma).toFixed(0), p1L + 132, h * 0.92);

    // =====================================================================
    // COL 2 — SOFTMAX CURVE & GRADIENT NEEDLE
    // =====================================================================
    const p2L = col1End + 24;
    const p2R = col2End - 24;
    const p2W = p2R - p2L;
    const sTop = h * 0.14;
    const sBot = h * 0.45;
    const dTop = h * 0.55;
    const dBot = h * 0.72;

    ctx.font = `600 13.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('② Softmax 切线与梯度', p2L, 20);

    const sx = (z) => p2L + ((z + 12) / 24) * p2W;
    const sig = (z) => 1 / (1 + Math.exp(-z));

    ctx.strokeStyle = pal.ruleFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(p2L, sBot); ctx.lineTo(p2R, sBot);
    ctx.moveTo(p2L, sTop); ctx.lineTo(p2R, sTop);
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const z = -12 + (i / 120) * 24;
      const x = sx(z), y = sBot - sig(z) * (sBot - sTop);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.1;
    ctx.stroke();

    const zClamped = Math.max(-11.2, Math.min(11.2, Math.max(...rowScores)));
    const pTop = sig(zClamped);
    const gradTop = pTop * (1 - pTop);
    const dotX = sx(zClamped);
    const dotY = sBot - pTop * (sBot - sTop);

    const slopePx = -(gradTop * (sBot - sTop)) / (p2W / 24);
    const angle = Math.atan(slopePx);
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(dotX - Math.cos(angle) * 40, dotY - Math.sin(angle) * 40);
    ctx.lineTo(dotX + Math.cos(angle) * 40, dotY + Math.sin(angle) * 40);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(dotX, dotY, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.signal;
    ctx.fill();

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(p2L, dBot); ctx.lineTo(p2R, dBot);
    ctx.stroke();

    ctx.beginPath();
    for (let i = 0; i <= 120; i++) {
      const z = -12 + (i / 120) * 24;
      const x = sx(z), y = dBot - sig(z) * (1 - sig(z)) * 4 * (dBot - dTop);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.ink2;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    const gDotY = dBot - gradTop * 4 * (dBot - dTop);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = rgba(pal.signalRgb, 0.7);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(dotX, dotY + 6);
    ctx.lineTo(dotX, gDotY);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(dotX, gDotY, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = pal.signal;
    ctx.fill();

    const rowW = animWeights[activeRow];
    const maxJac = Math.max(...rowW.map((p) => p * (1 - p)));
    const gaugeX = p2L + 44, gaugeY = h * 0.91, gaugeR = 34;

    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, gaugeR, Math.PI, 0);
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const needleTheta = -(maxJac / 0.25) * (Math.PI * 0.44);
    ctx.strokeStyle = maxJac < 0.03 ? pal.signal : pal.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(gaugeX, gaugeY);
    ctx.lineTo(gaugeX + Math.cos(needleTheta) * (gaugeR - 2), gaugeY + Math.sin(needleTheta) * (gaugeR - 2));
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(gaugeX, gaugeY, 3.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.ink;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `500 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink3;
    ctx.fillText('最大梯度  p(1−p)', p2L + 96, h * 0.80);

    ctx.font = `500 36px ${pal.fontSerif}`;
    ctx.fillStyle = maxJac < 0.03 ? pal.signal : pal.ink;
    ctx.fillText(maxJac < 0.001 ? '0.000' : maxJac.toFixed(3), p2L + 96, h * 0.92);

    // =====================================================================
    // COL 3 — PROPORTIONAL-CIRCLE ATTENTION MATRIX (Larger readable tokens!)
    // =====================================================================
    const p3L = col2End + 24;
    const p3W = w - p3L - 4;
    const gridX = p3L + 72;
    const gridY = 66;
    const cell = Math.min((p3W - 72) / 6, (h - 142) / 6);
    matrixGeom = { p3L, gridX, gridY, cell };

    ctx.font = `600 13.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('③ 注意力矩阵 α（点击切换行）', p3L, 20);

    ctx.font = `500 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    SDPA_TOKENS.forEach((tok, c) => {
      ctx.fillText(tok, gridX + (c + 0.5) * cell, gridY - 14);
    });

    for (let r = 0; r < 6; r++) {
      const cy = gridY + (r + 0.5) * cell;
      const isAct = r === activeRow;

      ctx.strokeStyle = isAct ? rgba(pal.signalRgb, 0.35) : pal.ruleFaint;
      ctx.lineWidth = isAct ? 1.2 : 0.8;
      ctx.beginPath();
      ctx.moveTo(gridX, cy);
      ctx.lineTo(gridX + 6 * cell, cy);
      ctx.stroke();

      ctx.font = `${isAct ? 'italic 700' : '500'} 15px ${pal.fontSerif}`;
      ctx.fillStyle = isAct ? pal.signal : pal.ink2;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(SDPA_TOKENS[r], gridX - 10, cy);

      for (let c = 0; c < 6; c++) {
        const cx = gridX + (c + 0.5) * cell;
        const wVal = animWeights[r][c];
        const radius = 2.6 + Math.sqrt(wVal) * (cell * 0.44);

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fillStyle = isAct
          ? rgba(pal.signalRgb, 0.18 + wVal * 0.82)
          : rgba(pal.inkRgb, 0.10 + wVal * 0.52);
        ctx.fill();

        if (isAct && wVal > 0.16) {
          ctx.font = `700 11.5px ${pal.fontMono}`;
          ctx.fillStyle = wVal > 0.42 ? '#F5F4F0' : pal.signal;
          ctx.textAlign = 'center';
          ctx.fillText((wVal * 100).toFixed(0), cx, cy + 0.5);
        }
      }
    }

    const barBaseY = h - 10;
    const barMaxH = 38;
    ctx.font = `600 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'left';
    ctx.fillText(`z("${SDPA_TOKENS[activeRow]}") = Σ α · V`, p3L, barBaseY - barMaxH - 10);

    rowW.forEach((wv, c) => {
      const bx = gridX + (c + 0.5) * cell;
      const bh = wv * barMaxH;
      ctx.fillStyle = pal.signal;
      ctx.fillRect(bx - 7, barBaseY - bh, 14, bh);
    });
  });

  canvas.addEventListener('pointerdown', (e) => {
    if (!matrixGeom) return;
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    if (mx >= matrixGeom.p3L && my >= matrixGeom.gridY && my <= matrixGeom.gridY + 6 * matrixGeom.cell) {
      const r = Math.floor((my - matrixGeom.gridY) / matrixGeom.cell);
      if (r >= 0 && r < 6) { activeRow = r; ctrl.poke(); }
    }
  });

  btnScaled?.addEventListener('click', () => { scaled = true; syncUi(); ctrl.poke(); });
  btnUnscaled?.addEventListener('click', () => { scaled = false; syncUi(); ctrl.poke(); });
  dkSlider?.addEventListener('input', (e) => { targetDk = parseInt(e.target.value, 10); syncUi(); ctrl.poke(); });

  syncUi();
}

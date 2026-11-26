/**
 * Slide 09 — Interactive Noam Learning Rate Schedule (Section 5.3)
 * lrate = d_model^(-0.5) * min(step^(-0.5), step * warmup^(-1.5))
 * Spring-damped continuous curve with live warmup_steps scrubber, Base (512) vs Big (1024)
 * comparison, and smoothly gliding training step indicator!
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

function noamLr(step, dModel, warmup) {
  const s = Math.max(1, step);
  return Math.pow(dModel, -0.5) * Math.min(Math.pow(s, -0.5), s * Math.pow(warmup, -1.5));
}

export function mountTrainingScheduleViz() {
  const canvas = document.getElementById('viz-noam-canvas');
  const warmSlider = document.getElementById('noam-warmup-slider');
  const warmOut = document.getElementById('noam-warmup-out');
  const btnBase = document.getElementById('btn-noam-base');
  const btnBig = document.getElementById('btn-noam-big');
  if (!canvas) return;

  let targetWarmup = 4000;
  let animWarmup = 4000;
  let dModel = 512;
  let animD = 512;
  const MAX_STEP = 100000;

  const syncUi = () => {
    if (warmOut) warmOut.textContent = `warmup = ${targetWarmup.toLocaleString()}`;
    btnBase?.classList.toggle('is-active', dModel === 512);
    btnBig?.classList.toggle('is-active', dModel === 1024);
    btnBase?.setAttribute('aria-pressed', String(dModel === 512));
    btnBig?.setAttribute('aria-pressed', String(dModel === 1024));
    requestAnimationFrame(() => syncLiquidSegments(btnBase?.closest('.lg-seg')?.parentElement || document));
  };

  const ctrl = createSlideCanvas(canvas, 8, ({ ctx, w, h, t, dt, pal }) => {
    animWarmup = damp(animWarmup, targetWarmup, 9, dt);
    animD = damp(animD, dModel, 9, dt);

    ctx.clearRect(0, 0, w, h);

    const padL = 68;
    const padR = 26;
    const padT = 34;
    const padB = 46;
    const plotW = w - padL - padR;
    const plotH = h - padT - padB;

    const maxLr = 0.0014; // Fixed clean vertical ceiling (1.4e-3) so changing warmup/d_model shows true magnitude!
    const xOf = (s) => padL + (s / MAX_STEP) * plotW;
    const yOf = (lr) => padT + plotH * (1 - Math.min(1, lr / maxLr));

    // Warmup shaded regime [0 .. animWarmup]
    const xWarm = xOf(animWarmup);
    ctx.fillStyle = rgba(pal.signalRgb, 0.07);
    ctx.fillRect(padL, padT, Math.max(2, xWarm - padL), plotH);

    // Horizontal gridlines (0, 0.5e-3, 1.0e-3)
    [0, 0.0004, 0.0008, 0.0012].forEach((val) => {
      const y = yOf(val);
      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();

      ctx.font = `500 13px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(val === 0 ? '0' : `${(val * 1e4).toFixed(0)}e-4`, padL - 10, y);
    });

    // Vertical step gridlines (20k, 40k, 60k, 80k, 100k)
    [0, 20000, 40000, 60000, 80000, 100000].forEach((st) => {
      const x = xOf(st);
      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, padT + plotH);
      ctx.stroke();

      ctx.font = `500 13px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(st === 0 ? '0' : `${st / 1000}k`, x, padT + plotH + 10);
    });

    // Axes
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();

    // Ghost reference curve for the OTHER model size (512 vs 1024)
    const refD = dModel === 512 ? 1024 : 512;
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    for (let i = 0; i <= 200; i++) {
      const st = (i / 200) * MAX_STEP;
      const x = xOf(st);
      const y = yOf(noamLr(st, refD, animWarmup));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.ghost;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();

    // Primary Noam Schedule Curve in Vermilion!
    ctx.beginPath();
    const N = 260;
    for (let i = 0; i <= N; i++) {
      // Extra sample density around warmup peak for razor-sharp corner!
      const frac = i / N;
      const st = frac < 0.25 ? (frac / 0.25) * (animWarmup * 2.5) : (animWarmup * 2.5) + ((frac - 0.25) / 0.75) * (MAX_STEP - animWarmup * 2.5);
      const sClamped = Math.min(MAX_STEP, Math.max(1, st));
      const x = xOf(sClamped);
      const y = yOf(noamLr(sClamped, animD, animWarmup));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 2.8;
    ctx.stroke();

    // Peak marker at step = warmup
    const peakLr = noamLr(animWarmup, animD, animWarmup);
    const yPeak = yOf(peakLr);
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(xWarm, yPeak);
    ctx.lineTo(xWarm, padT + plotH);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(xWarm, yPeak, 5.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.signal;
    ctx.fill();

    // Peak direct callout (Large legible 14px!)
    ctx.font = `600 14px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`PEAK  ${(peakLr * 1e4).toFixed(2)}×10⁻⁴  @ ${Math.round(animWarmup)} steps`, xWarm + 14, Math.max(padT + 14, yPeak - 4));

    // Regime annotations (14px clean sans)
    ctx.font = `600 13.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.fillText('线性预热 ↗', padL + 8, padT + plotH - 18);
    ctx.textAlign = 'right';
    ctx.fillText('逆平方根衰减  ∝ step⁻⁰·⁵  ↘', w - padR - 8, yOf(noamLr(68000, animD, animWarmup)) - 22);

    // Living training progress bead sweeping smoothly along curve!
    const liveStep = ((t * 14000) % MAX_STEP) + 1;
    const lx = xOf(liveStep);
    const ly = yOf(noamLr(liveStep, animD, animWarmup));
    ctx.beginPath();
    ctx.arc(lx, ly, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.ink;
    ctx.fill();

    // Bottom X-axis title
    ctx.font = `500 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('Training Steps（Base 训练至 100k 步 · Big 至 300k 步）', padL + plotW / 2, h - 2);
  });

  warmSlider?.addEventListener('input', (e) => {
    targetWarmup = parseInt(e.target.value, 10);
    syncUi();
    ctrl.poke();
  });

  btnBase?.addEventListener('click', () => { dModel = 512; syncUi(); ctrl.poke(); });
  btnBig?.addEventListener('click', () => { dModel = 1024; syncUi(); ctrl.poke(); });
  syncUi();
}

/**
 * Slide 08 — Complexity Regime: Proportional Area Morph + Log Crossover
 * Slide index = 7 in 12-slide deck. Upgraded legible >= 13px typography.
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';

export function mountComplexityViz() {
  const canvas = document.getElementById('viz-comp-canvas');
  const nSlider = document.getElementById('comp-n-slider');
  const nValEl = document.getElementById('comp-n-val');
  const btnSweep = document.getElementById('btn-comp-sweep');
  if (!canvas) return;

  const D = 512;
  let targetN = 128;
  let animN = 128;
  let sweeping = false;
  let sweepDir = 1;

  const syncUi = () => {
    if (nValEl) nValEl.textContent = `n = ${Math.round(animN)}（d = ${D}）`;
    if (btnSweep) {
      btnSweep.textContent = sweeping ? '❚❚ 停止' : '▶ 扫描 n';
      btnSweep.classList.toggle('is-active', sweeping);
    }
  };

  // Slide index = 7 (Slide 08)
  const ctrl = createSlideCanvas(canvas, 7, ({ ctx, w, h, dt, pal }) => {
    if (sweeping) {
      targetN += dt * 165 * sweepDir;
      if (targetN >= 960) { targetN = 960; sweepDir = -1; }
      if (targetN <= 48) { targetN = 48; sweepDir = 1; }
      if (nSlider) nSlider.value = String(Math.round(targetN));
    }
    animN = damp(animN, targetN, 10, dt);
    if (nValEl) nValEl.textContent = `n = ${Math.round(animN)}（d = ${D}）`;

    ctx.clearRect(0, 0, w, h);

    const areaTop = 32;
    const areaH = h * 0.38;
    const unitScale = Math.min((areaH * 0.88) / 700, (w * 0.36) / 512);
    const sideN = Math.min(areaH * 0.90, Math.max(20, animN * unitScale));
    const sideD = Math.min(w * 0.38, D * unitScale);
    const midX = w * 0.5;

    ctx.font = `600 13.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('单层算力面积对比（约去公共因子 d）', 0, 16);

    const ax = midX * 0.46 - sideN / 2;
    const ay = areaTop + (areaH - sideN) / 2;

    ctx.fillStyle = rgba(pal.signalRgb, 0.14);
    ctx.fillRect(ax, ay, sideN, sideN);
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 1.8;
    ctx.strokeRect(ax, ay, sideN, sideN);

    const cells = Math.min(8, Math.max(3, Math.round(animN / 96)));
    ctx.strokeStyle = rgba(pal.signalRgb, 0.28);
    ctx.lineWidth = 0.8;
    for (let k = 1; k < cells; k++) {
      const f = (k / cells) * sideN;
      ctx.beginPath();
      ctx.moveTo(ax + f, ay); ctx.lineTo(ax + f, ay + sideN);
      ctx.moveTo(ax, ay + f); ctx.lineTo(ax + sideN, ay + f);
      ctx.stroke();
    }

    ctx.font = `600 13.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'center';
    ctx.fillText(`n × n (${Math.round(animN)}²)`, midX * 0.46, areaTop + areaH + 16);

    const rx = midX + midX * 0.54 - sideD / 2;
    const ry = areaTop + (areaH - sideN) / 2;

    ctx.fillStyle = rgba(pal.inkRgb, 0.10);
    ctx.fillRect(rx, ry, sideD, sideN);
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(rx, ry, sideD, sideN);

    ctx.font = `600 13.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.fillText(`n × d (${Math.round(animN)} × ${D})`, midX + midX * 0.54, areaTop + areaH + 16);

    const ratio = D / animN;
    ctx.font = `600 30px ${pal.fontSerif}`;
    ctx.fillStyle = animN < D ? pal.signal : pal.ink;
    ctx.textAlign = 'center';
    ctx.fillText(animN < D - 8 ? '<' : animN > D + 8 ? '>' : '=', midX, areaTop + areaH / 2 + 4);

    ctx.font = `600 13px ${pal.fontMono}`;
    ctx.fillStyle = animN <= D ? pal.signal : pal.ink2;
    ctx.fillText(
      animN <= D ? `${ratio.toFixed(1)}× 更省` : `${(1 / ratio).toFixed(1)}× 开销`,
      midX,
      areaTop + areaH / 2 + 28
    );

    // Bottom Log Curve
    const cTop = h * 0.56;
    const cBot = h - 34;
    const cL = 52;
    const cR = w - 24;
    const cW = cR - cL;
    const cH = cBot - cTop;

    const xOf = (n) => cL + (n / 1024) * cW;
    const yLogMin = 6.0, yLogMax = 9.4;
    const yOf = (ops) => {
      const t = (Math.log10(Math.max(1e6, ops)) - yLogMin) / (yLogMax - yLogMin);
      return cBot - Math.max(0, Math.min(1, t)) * cH;
    };

    const xCross = xOf(D);
    ctx.fillStyle = rgba(pal.signalRgb, 0.055);
    ctx.fillRect(cL, cTop, xCross - cL, cH);

    const expLabels = ['10⁶', '10⁷', '10⁸', '10⁹'];
    [1e6, 1e7, 1e8, 1e9].forEach((val, idx) => {
      const y = yOf(val);
      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cL, y); ctx.lineTo(cR, y); ctx.stroke();

      ctx.font = `500 13px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.fillText(expLabels[idx], cL - 8, y + 4);
    });

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(cL, cBot); ctx.lineTo(cR, cBot); ctx.stroke();

    [64, 256, 512, 768, 1024].forEach((nv) => {
      ctx.font = `${nv === D ? '700' : '500'} 13px ${pal.fontMono}`;
      ctx.fillStyle = nv === D ? pal.ink : pal.ink3;
      ctx.textAlign = 'center';
      ctx.fillText(String(nv), xOf(nv), cBot + 18);
    });

    ctx.beginPath();
    for (let n = 24; n <= 1024; n += 16) {
      const x = xOf(n), y = yOf(n * D * D);
      if (n === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.ink2;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    for (let n = 24; n <= 1024; n += 16) {
      const x = xOf(n), y = yOf(n * n * D);
      if (n === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    const yCross = yOf(D * D * D);
    ctx.save();
    ctx.setLineDash([4, 3]);
    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(xCross, cTop); ctx.lineTo(xCross, cBot); ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(xCross, yCross, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = pal.canvas;
    ctx.fill();
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.font = `600 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'left';
    ctx.fillText('n < d 优势区', cL + 10, cTop + 18);

    ctx.font = `600 13px ${pal.fontMono}`;
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.signal;
    ctx.fillText('Self-Attn  O(n²d)', cR - 8, cBot - 28);
    ctx.fillStyle = pal.ink2;
    ctx.fillText('RNN  O(nd²)', cR - 8, cBot - 10);

    const xNow = xOf(animN);
    ctx.strokeStyle = rgba(pal.signalRgb, 0.45);
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(xNow, cTop); ctx.lineTo(xNow, cBot); ctx.stroke();

    ctx.beginPath(); ctx.arc(xNow, yOf(animN * animN * D), 5.2, 0, Math.PI * 2); ctx.fillStyle = pal.signal; ctx.fill();
    ctx.beginPath(); ctx.arc(xNow, yOf(animN * D * D), 4.4, 0, Math.PI * 2); ctx.fillStyle = pal.ink; ctx.fill();
  });

  nSlider?.addEventListener('input', (e) => { sweeping = false; targetN = parseInt(e.target.value, 10); syncUi(); ctrl.poke(); });
  btnSweep?.addEventListener('click', () => { sweeping = !sweeping; syncUi(); ctrl.poke(); });
  syncUi();
}

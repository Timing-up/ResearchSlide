/**
 * Slide 01 — Full-Bleed Kinetic Attention Filament Sculpture (Upgraded Legibility)
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';

const TOKENS = ['Attention', 'Is', 'All', 'You', 'Need'];
const WEIGHTS = [
  [0.44, 0.08, 0.22, 0.06, 0.20],
  [0.34, 0.14, 0.24, 0.10, 0.18],
  [0.48, 0.07, 0.19, 0.08, 0.18],
  [0.32, 0.09, 0.16, 0.13, 0.30],
  [0.42, 0.06, 0.20, 0.14, 0.18],
];

function evalCubic(x0, y0, x1, y1, x2, y2, x3, y3, u) {
  const m = 1 - u;
  return {
    x: m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3,
    y: m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3,
  };
}

export function mountCoverField(canvas) {
  if (!canvas) return;

  let focusIdx = 0;
  let autoCycle = true;
  const rowEnergy = [1, 0, 0, 0, 0];
  let lastPointerMove = 0;

  const ctrl = createSlideCanvas(canvas, 0, ({ ctx, w, h, t, dt, pal }) => {
    ctx.clearRect(0, 0, w, h);

    if (autoCycle && t - lastPointerMove > 6) {
      focusIdx = Math.floor(t / 4.2) % TOKENS.length;
    }

    for (let i = 0; i < TOKENS.length; i++) {
      rowEnergy[i] = damp(rowEnergy[i], i === focusIdx ? 1 : 0, 6.5, dt);
    }

    const xL = w * 0.56;
    const xR = w * 0.84;
    const yTop = h * 0.23;
    const yBot = h * 0.74;
    const yStep = (yBot - yTop) / (TOKENS.length - 1);

    ctx.strokeStyle = rgba(pal.inkRgb, 0.08);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xL, yTop - 38);
    ctx.lineTo(xL, yBot + 38);
    ctx.moveTo(xR, yTop - 38);
    ctx.lineTo(xR, yBot + 38);
    ctx.stroke();

    ctx.font = `600 13px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText('QUERY', xL - 18, yTop - 46);
    ctx.textAlign = 'left';
    ctx.fillText('KEY · α', xR + 18, yTop - 46);

    const cx1 = xL + (xR - xL) * 0.44;
    const cx2 = xR - (xR - xL) * 0.44;

    for (let i = 0; i < TOKENS.length; i++) {
      const e = rowEnergy[i];
      const y1 = yTop + i * yStep;
      for (let j = 0; j < TOKENS.length; j++) {
        const weight = WEIGHTS[i][j];
        const y2 = yTop + j * yStep;
        const sway = Math.sin(t * 0.9 + i * 1.1 + j * 0.7) * 5;

        ctx.beginPath();
        ctx.moveTo(xL, y1);
        ctx.bezierCurveTo(cx1, y1 + sway, cx2, y2 - sway, xR, y2);

        if (e > 0.04) {
          ctx.strokeStyle = rgba(pal.signalRgb, e * (0.16 + weight * 1.45));
          ctx.lineWidth = 0.8 + e * weight * 6.8;
          ctx.stroke();

          if (weight >= 0.14) {
            const u = (t * (0.32 + weight * 0.35) + j * 0.23) % 1;
            const p = evalCubic(xL, y1, cx1, y1 + sway, cx2, y2 - sway, xR, y2, u);
            const fade = Math.sin(u * Math.PI);
            ctx.beginPath();
            ctx.arc(p.x, p.y, 2.0 + weight * 4.6, 0, Math.PI * 2);
            ctx.fillStyle = rgba(pal.signalRgb, e * fade * 0.95);
            ctx.fill();
          }
        }

        ctx.beginPath();
        ctx.moveTo(xL, y1);
        ctx.bezierCurveTo(cx1, y1 + sway, cx2, y2 - sway, xR, y2);
        ctx.strokeStyle = rgba(pal.inkRgb, (1 - e * 0.7) * (0.05 + weight * 0.18));
        ctx.lineWidth = 0.8 + weight * 1.2;
        ctx.stroke();
      }
    }

    for (let i = 0; i < TOKENS.length; i++) {
      const y = yTop + i * yStep;
      const e = rowEnergy[i];

      ctx.beginPath();
      ctx.arc(xL, y, 3.6 + e * 3.0, 0, Math.PI * 2);
      ctx.fillStyle = e > 0.35 ? pal.signal : pal.canvas;
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = e > 0.35 ? pal.signal : pal.ink3;
      ctx.stroke();

      ctx.font = `${e > 0.4 ? 'italic 600' : '400'} ${21 + e * 2}px ${pal.fontSerif}`;
      ctx.fillStyle = e > 0.4 ? pal.signal : pal.ink2;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(TOKENS[i], xL - 18, y);

      let wSum = 0;
      for (let q = 0; q < TOKENS.length; q++) wSum += rowEnergy[q] * WEIGHTS[q][i];

      ctx.beginPath();
      ctx.arc(xR, y, 2.8 + wSum * 8.5, 0, Math.PI * 2);
      ctx.fillStyle = rgba(pal.signalRgb, 0.18 + wSum * 1.3);
      ctx.fill();
      ctx.strokeStyle = pal.signal;
      ctx.lineWidth = 1.2;
      ctx.stroke();

      ctx.font = `${wSum > 0.25 ? '600' : '400'} 19px ${pal.fontSerif}`;
      ctx.fillStyle = wSum > 0.25 ? pal.ink : pal.ink2;
      ctx.textAlign = 'left';
      ctx.fillText(TOKENS[i], xR + 18, y - 5);

      const barLen = wSum * 130;
      ctx.strokeStyle = pal.rule;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(xR + 18, y + 13);
      ctx.lineTo(xR + 18 + 100, y + 13);
      ctx.stroke();

      ctx.strokeStyle = pal.signal;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(xR + 18, y + 13);
      ctx.lineTo(xR + 18 + barLen, y + 13);
      ctx.stroke();

      ctx.font = `600 13.5px ${pal.fontMono}`;
      ctx.fillStyle = wSum > 0.25 ? pal.signal : pal.ink3;
      ctx.textAlign = 'right';
      ctx.fillText(`${Math.round(wSum * 100)}%`, xR + 152, y - 5);
    }
  });

  const handlePointer = (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const xL = w * 0.56;
    const yTop = h * 0.23;
    const yBot = h * 0.74;
    const yStep = (yBot - yTop) / (TOKENS.length - 1);

    if (mx > xL - 150 && mx < xL + 40 && my > yTop - 36 && my < yBot + 36) {
      focusIdx = Math.max(0, Math.min(TOKENS.length - 1, Math.round((my - yTop) / yStep)));
      autoCycle = false;
      lastPointerMove = performance.now() / 1000;
      ctrl.poke();
    }
  };

  canvas.addEventListener('pointermove', handlePointer);
  canvas.addEventListener('pointerdown', handlePointer);
}

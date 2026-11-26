/**
 * Slide 12 — Closing Animated Architectural Lineage Stream (slideIndex = 11)
 * Upgraded crisp 13px–22px legibility; mathematically seated curve nodes.
 */

import { createSlideCanvas, rgba } from '../motion.js';

function evalCubic(p0, p1, p2, p3, u) {
  const m = 1 - u;
  return {
    x: m * m * m * p0[0] + 3 * m * m * u * p1[0] + 3 * m * u * u * p2[0] + u * u * u * p3[0],
    y: m * m * m * p0[1] + 3 * m * m * u * p1[1] + 3 * m * u * u * p2[1] + u * u * u * p3[1],
  };
}

export function mountClosingLineage() {
  const canvas = document.getElementById('viz-lineage-canvas');
  if (!canvas) return;

  // Slide index = 11 (Slide 12)
  createSlideCanvas(canvas, 11, ({ ctx, w, h, t, pal }) => {
    ctx.clearRect(0, 0, w, h);

    const padL = 26;
    const padR = 190;
    const xAt = (frac) => padL + frac * (w - padL - padR);
    const yMid = h * 0.50;
    const yTop = h * 0.16;
    const yBot = h * 0.84;

    const origin = [xAt(0.02), yMid];
    const branches = [
      {
        signal: false,
        labelPos: 'above',
        pts: [origin, [xAt(0.16), yMid], [xAt(0.20), yTop], [xAt(0.98), yTop]],
        nodes: [
          { u: 0.36, year: '2018', name: 'BERT', sub: 'Encoder-only' },
          { u: 0.66, year: '2020', name: 'ViT', sub: 'Vision Patches' },
          { u: 0.96, year: '2025+', name: 'World & Vision', sub: '统一视觉感知' },
        ],
      },
      {
        signal: true,
        labelPos: 'split',
        pts: [origin, [xAt(0.32), yMid], [xAt(0.68), yMid], [xAt(0.98), yMid]],
        nodes: [
          { u: 0.25, year: '2018', name: 'GPT-1', sub: '自回归生成' },
          { u: 0.49, year: '2020', name: 'GPT-3', sub: 'Scaling Laws' },
          { u: 0.72, year: '2022–23', name: 'FlashAttn · LLaMA', sub: '长上下文演进' },
          { u: 0.96, year: '2024+', name: 'Multimodal Frontier', sub: '全模态基础模型' },
        ],
      },
      {
        signal: false,
        labelPos: 'below',
        pts: [origin, [xAt(0.16), yMid], [xAt(0.20), yBot], [xAt(0.98), yBot]],
        nodes: [
          { u: 0.38, year: '2019', name: 'T5', sub: 'Text-to-Text' },
          { u: 0.67, year: '2021', name: 'AlphaFold 2', sub: 'Evoformer · 蛋白质' },
          { u: 0.96, year: '2025+', name: 'AI for Science', sub: '生物 · 物理 · 数学' },
        ],
      },
    ];

    branches.forEach((br, bIdx) => {
      const [p0, p1, p2, p3] = br.pts;
      ctx.beginPath();
      ctx.moveTo(p0[0], p0[1]);
      ctx.bezierCurveTo(p1[0], p1[1], p2[0], p2[1], p3[0], p3[1]);
      ctx.strokeStyle = br.signal ? pal.signal : pal.rule;
      ctx.lineWidth = br.signal ? 2.2 : 1.4;
      ctx.stroke();

      const count = br.signal ? 4 : 2;
      for (let k = 0; k < count; k++) {
        const u = (t * (br.signal ? 0.13 : 0.09) + k / count + bIdx * 0.21) % 1;
        const pt = evalCubic(p0, p1, p2, p3, u);
        const fade = Math.sin(u * Math.PI);
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, br.signal ? 3.5 : 2.3, 0, Math.PI * 2);
        ctx.fillStyle = br.signal
          ? rgba(pal.signalRgb, fade * 0.92)
          : rgba(pal.inkRgb, fade * 0.45);
        ctx.fill();
      }

      br.nodes.forEach((nd) => {
        const { x: nx, y: ny } = evalCubic(p0, p1, p2, p3, nd.u);

        ctx.beginPath();
        ctx.arc(nx, ny, br.signal ? 5.5 : 4.5, 0, Math.PI * 2);
        ctx.fillStyle = pal.canvas;
        ctx.fill();
        ctx.strokeStyle = br.signal ? pal.signal : pal.ink2;
        ctx.lineWidth = br.signal ? 2.2 : 1.5;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';

        if (br.labelPos === 'split') {
          ctx.font = `700 12.5px ${pal.fontMono}`;
          ctx.fillStyle = pal.signal;
          ctx.fillText(nd.year, nx - 2, ny - 34);

          ctx.font = `600 18px ${pal.fontDisplay}`;
          ctx.fillStyle = pal.ink;
          ctx.fillText(nd.name, nx - 2, ny - 14);

          ctx.font = `500 13px ${pal.fontSans}`;
          ctx.fillStyle = pal.ink2;
          ctx.fillText(nd.sub, nx - 2, ny + 25);
        } else if (br.labelPos === 'above') {
          ctx.font = `600 12.5px ${pal.fontMono}`;
          ctx.fillStyle = pal.ink3;
          ctx.fillText(nd.year, nx - 2, ny - 34);

          ctx.font = `600 17px ${pal.fontDisplay}`;
          ctx.fillStyle = pal.ink;
          ctx.fillText(nd.name, nx - 2, ny - 14);

          ctx.font = `500 13px ${pal.fontSans}`;
          ctx.fillStyle = pal.ink2;
          ctx.fillText(nd.sub, nx - 2, ny + 22);
        } else {
          ctx.font = `600 12.5px ${pal.fontMono}`;
          ctx.fillStyle = pal.ink3;
          ctx.fillText(nd.year, nx - 2, ny - 14);

          ctx.font = `600 17px ${pal.fontDisplay}`;
          ctx.fillStyle = pal.ink;
          ctx.fillText(nd.name, nx - 2, ny + 24);

          ctx.font = `500 13px ${pal.fontSans}`;
          ctx.fillStyle = pal.ink2;
          ctx.fillText(nd.sub, nx - 2, ny + 43);
        }
      });
    });

    const [ox, oy] = origin;
    ctx.beginPath();
    ctx.arc(ox, oy, 13 + Math.sin(t * 2.4) * 3.5, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(pal.signalRgb, 0.32);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(ox, oy, 8, 0, Math.PI * 2);
    ctx.fillStyle = pal.signal;
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `700 13px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.fillText('2017', ox - 4, oy - 42);

    ctx.font = `600 22px ${pal.fontDisplay}`;
    ctx.fillStyle = pal.ink;
    ctx.fillText('Transformer', ox - 4, oy - 19);
  });
}

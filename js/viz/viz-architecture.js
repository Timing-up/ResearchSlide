/**
 * Slide 03 — Pure Living Signal-Flow Architectural Blueprint (Zero Static PDF Image!)
 * Continuous 60fps animated token streams, live 5x5 attention pulse matrix,
 * causal triangular mask sweep, trapezoidal 4x FFN breathing, and live Softmax bars.
 */

import { ARCH_MODULES } from '../../data/attention-paper.js';
import { createSlideCanvas, rgba } from '../motion.js';
import { renderTex } from '../math-katex.js';

const BLOCKS = [
  { id: 'enc_embed', x: 56, y: 492, w: 268, h: 52, title: 'Input Embed + PE', sub: '[L, 512]' },
  { id: 'enc_mha', x: 68, y: 344, w: 244, h: 78, title: 'Multi-Head Self-Attn', sub: 'h=8 · Q=K=V', kind: 'attn' },
  { id: 'enc_norm', x: 68, y: 282, w: 244, h: 34, title: 'Add & LayerNorm', sub: '' },
  { id: 'enc_ffn', x: 68, y: 158, w: 244, h: 86, title: 'Position-wise FFN', sub: '512→2048→512', kind: 'ffn' },

  { id: 'dec_masked', x: 516, y: 368, w: 256, h: 78, title: 'Masked Self-Attn', sub: 'Causal Mask (−∞)', kind: 'causal' },
  { id: 'dec_cross', x: 516, y: 252, w: 256, h: 72, title: 'Cross-Attention', sub: 'Q: Dec · K,V: Enc', kind: 'cross' },
  { id: 'dec_ffn', x: 516, y: 152, w: 256, h: 68, title: 'Position-wise FFN', sub: '512→2048→512', kind: 'ffn' },
  { id: 'output_head', x: 516, y: 40, w: 256, h: 66, title: 'Linear + Softmax', sub: 'P(y_t | y_<t, X)', kind: 'softmax' },
];

export function mountArchitectureViz() {
  const canvas = document.getElementById('viz-arch-canvas');
  const modTitleEl = document.getElementById('arch-mod-title');
  const modSideEl = document.getElementById('arch-mod-side');
  const modEqEl = document.getElementById('arch-mod-eq');
  const indexHost = document.getElementById('arch-index-list');
  if (!canvas) return;

  let selectedId = 'dec_cross';
  let hoveredId = null;

  const renderModuleSpec = () => {
    const m = ARCH_MODULES[selectedId];
    if (!m) return;
    if (modSideEl) modSideEl.textContent = `${m.side} · ${m.params}`;
    if (modTitleEl) modTitleEl.textContent = m.title;
    if (modEqEl) renderTex(modEqEl, m.tex, false);

    if (indexHost) {
      indexHost.querySelectorAll('.arch-index-btn').forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.id === selectedId);
      });
    }
  };

  if (indexHost) {
    const items = [
      ['enc_embed', 'Embed + PE'],
      ['enc_mha', 'Self-Attention'],
      ['enc_norm', 'Add & Norm'],
      ['enc_ffn', 'FFN (4× 扩维)'],
      ['dec_masked', 'Masked Attn'],
      ['dec_cross', 'Cross-Attention'],
      ['output_head', 'Linear + Softmax'],
    ];
    indexHost.innerHTML = items.map(([id, lbl]) => `
      <button type="button" class="arch-index-btn" data-id="${id}">
        <span>${lbl}</span><span>→</span>
      </button>
    `).join('');

    indexHost.querySelectorAll('.arch-index-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedId = btn.dataset.id;
        renderModuleSpec();
        ctrl.poke();
      });
    });
  }

  function drawFlowParticles(ctx, pts, t, count, color, radius = 3.0, speed = 0.24) {
    let total = 0;
    const segs = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const dx = pts[i + 1][0] - pts[i][0];
      const dy = pts[i + 1][1] - pts[i][1];
      const len = Math.hypot(dx, dy);
      segs.push({ x0: pts[i][0], y0: pts[i][1], dx, dy, len, start: total });
      total += len;
    }
    for (let k = 0; k < count; k++) {
      const d = ((t * speed + k / count) % 1) * total;
      for (const s of segs) {
        if (d >= s.start && d <= s.start + s.len) {
          const u = (d - s.start) / (s.len || 1);
          ctx.beginPath();
          ctx.arc(s.x0 + s.dx * u, s.y0 + s.dy * u, radius, 0, Math.PI * 2);
          ctx.fillStyle = color;
          ctx.fill();
          break;
        }
      }
    }
  }

  const LW = 840;
  const LH = 565;

  const ctrl = createSlideCanvas(canvas, 3, ({ ctx, w, h, t, pal }) => {
    ctx.clearRect(0, 0, w, h);
    const scale = Math.min(w / LW, h / LH);
    const ox = (w - LW * scale) / 2;
    const oy = (h - LH * scale) / 2;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.scale(scale, scale);

    const encX = 190;
    const decX = 644;

    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(48, 134, 284, 310);
    ctx.strokeRect(496, 134, 296, 330);
    ctx.restore();

    ctx.font = `700 13px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('ENCODER  × 6', 48, 121);
    ctx.fillText('DECODER  × 6', 496, 121);

    const drawPipe = (pts, highlight = false, dashed = false) => {
      ctx.save();
      if (dashed) ctx.setLineDash([4, 3]);
      ctx.strokeStyle = highlight ? pal.signal : pal.inkGhost;
      ctx.lineWidth = highlight ? 2.3 : 1.4;
      ctx.beginPath();
      pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
      ctx.stroke();
      ctx.restore();
    };

    const encPipe = [[encX, 492], [encX, 158]];
    const decPipe = [[decX, 514], [decX, 18]];
    const kvBridge = [[encX, 158], [encX, 88], [412, 88], [412, 288], [516, 288]];
    const encRes1 = [[encX, 434], [26, 434], [26, 298], [68, 298]];
    const encRes2 = [[encX, 264], [26, 264], [26, 146], [190, 146]];
    const decRes1 = [[decX, 456], [812, 456], [812, 344], [644, 344]];

    drawPipe(encPipe, selectedId.startsWith('enc'));
    drawPipe(decPipe, selectedId.startsWith('dec') || selectedId === 'output_head');
    drawPipe(kvBridge, selectedId === 'dec_cross' || hoveredId === 'dec_cross');
    drawPipe(encRes1, selectedId === 'enc_norm', true);
    drawPipe(encRes2, selectedId === 'enc_norm', true);
    drawPipe(decRes1, false, true);

    drawFlowParticles(ctx, encPipe, t, 5, pal.ink, 2.7, 0.22);
    drawFlowParticles(ctx, kvBridge, t, 4, pal.signal, 3.5, 0.25);
    drawFlowParticles(ctx, decPipe, t + 0.3, 6, pal.ink2, 2.7, 0.20);

    // K, V Floating Crystal Badge
    ctx.fillStyle = pal.canvas;
    ctx.beginPath();
    ctx.roundRect(380, 170, 64, 30, 15);
    ctx.fill();
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.font = `700 14px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('K , V', 412, 185);

    // Decoder bottom reference
    ctx.fillStyle = rgba(pal.inkRgb, pal.isDark ? 0.04 : 0.02);
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(504, 492, 280, 52, 10);
    ctx.fill();
    ctx.stroke();
    ctx.font = `600 14.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'center';
    ctx.fillText('Target Embed + PE', decX, 511);
    ctx.font = `500 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.fillText('Shifted Right', decX, 531);

    ctx.save();
    ctx.translate(14, 366);
    ctx.rotate(-Math.PI / 2);
    ctx.font = `600 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RESIDUAL + NORM', 0, 0);
    ctx.restore();

    BLOCKS.forEach((b) => {
      const isSel = b.id === selectedId;
      const isHov = b.id === hoveredId;

      ctx.beginPath();
      ctx.roundRect(b.x, b.y, b.w, b.h, 10);
      ctx.fillStyle = isSel
        ? (pal.isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.82)')
        : (pal.isDark ? 'rgba(255,255,255,0.035)' : 'rgba(255,255,255,0.58)');
      ctx.fill();
      ctx.strokeStyle = isSel ? pal.signal : isHov ? pal.ink : pal.rule;
      ctx.lineWidth = isSel ? 2.2 : 1.2;
      ctx.stroke();

      const tx = b.x + 15;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = `600 15px ${pal.fontSans}`;
      ctx.fillStyle = isSel ? pal.signal : pal.ink;
      ctx.fillText(b.title, tx, b.y + (b.h > 40 ? 25 : b.h / 2));

      if (b.h > 40 && b.sub) {
        ctx.font = `500 12.5px ${pal.fontMono}`;
        ctx.fillStyle = pal.ink3;
        ctx.fillText(b.sub, tx, b.y + 47);
      }

      if (b.kind) {
        const vw = 50, vh = b.h - 24;
        if (b.kind === 'attn' || b.kind === 'causal') {
          const g = 5;
          const cell = Math.min(vw, vh) / g;
          const gx = b.x + b.w - g * cell - 14;
          const gy = b.y + (b.h - g * cell) / 2;
          const scanRow = Math.floor(t * 1.4) % g;
          for (let r = 0; r < g; r++) {
            for (let c = 0; c < g; c++) {
              const masked = b.kind === 'causal' && c > r;
              const cx = gx + c * cell, cy = gy + r * cell;
              if (masked) {
                ctx.strokeStyle = rgba(pal.inkRgb, 0.22);
                ctx.lineWidth = 0.9;
                ctx.beginPath();
                ctx.moveTo(cx + 2, cy + cell - 2);
                ctx.lineTo(cx + cell - 2, cy + 2);
                ctx.stroke();
              } else {
                const wave = 0.25 + 0.75 * Math.abs(Math.sin(t * 2 + r * 1.3 + c * 0.9));
                ctx.fillStyle = r === scanRow
                  ? rgba(pal.signalRgb, 0.35 + wave * 0.65)
                  : rgba(pal.inkRgb, 0.14 + wave * 0.32);
                ctx.fillRect(cx + 1, cy + 1, cell - 2, cell - 2);
              }
            }
          }
        } else if (b.kind === 'ffn') {
          const fx = b.x + b.w - 64;
          const midY = b.y + b.h / 2;
          const pulse = (Math.sin(t * 3.2) + 1) / 2;
          ctx.beginPath();
          ctx.moveTo(fx + 10, b.y + b.h - 12);
          ctx.lineTo(fx, midY);
          ctx.lineTo(fx + 10, b.y + 12);
          ctx.lineTo(fx + 38, b.y + 12);
          ctx.lineTo(fx + 48, midY);
          ctx.lineTo(fx + 38, b.y + b.h - 12);
          ctx.closePath();
          ctx.fillStyle = rgba(isSel ? pal.signalRgb : pal.inkRgb, 0.10 + pulse * 0.08);
          ctx.fill();
          ctx.strokeStyle = isSel ? pal.signal : pal.ink2;
          ctx.lineWidth = 1.2;
          ctx.stroke();

          ctx.font = `700 12px ${pal.fontMono}`;
          ctx.fillStyle = isSel ? pal.signal : pal.ink;
          ctx.textAlign = 'center';
          ctx.fillText('4×', fx + 24, midY + 1);
        } else if (b.kind === 'cross') {
          const cx = b.x + b.w - 38, cy = b.y + b.h / 2;
          ctx.beginPath();
          ctx.arc(cx, cy, 10 + Math.sin(t * 3.5) * 2.5, 0, Math.PI * 2);
          ctx.strokeStyle = pal.signal;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(cx, cy, 4.2, 0, Math.PI * 2);
          ctx.fillStyle = pal.signal;
          ctx.fill();
        } else if (b.kind === 'softmax') {
          const bars = [0.12, 0.24, 0.86, 0.18, 0.35, 0.09];
          const peak = Math.floor(t * 0.8) % bars.length;
          const bx0 = b.x + b.w - 64, byBot = b.y + b.h - 14, maxH = b.h - 28;
          bars.forEach((bv, idx) => {
            const bh = (idx === peak ? 0.92 : bv * 0.55) * maxH;
            ctx.fillStyle = idx === peak ? pal.signal : rgba(pal.inkRgb, 0.28);
            ctx.fillRect(bx0 + idx * 9, byBot - bh, 6, bh);
          });
        }
      }
    });

    ctx.font = `700 13px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'center';
    ctx.fillText('OUTPUT  P(y_t)', decX, 14);
    ctx.restore();
  });

  const hitTest = (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const scale = Math.min(w / LW, h / LH);
    const ox = (w - LW * scale) / 2;
    const oy = (h - LH * scale) / 2;
    const lx = (((e.clientX - rect.left) / rect.width) * w - ox) / scale;
    const ly = (((e.clientY - rect.top) / rect.height) * h - oy) / scale;
    return BLOCKS.find((b) => lx >= b.x && lx <= b.x + b.w && ly >= b.y && ly <= b.y + b.h)?.id || null;
  };

  canvas.addEventListener('pointermove', (e) => {
    const hit = hitTest(e);
    canvas.style.cursor = hit ? 'pointer' : 'default';
    if (hit !== hoveredId) { hoveredId = hit; ctrl.poke(); }
  });
  canvas.addEventListener('pointerdown', (e) => {
    const hit = hitTest(e);
    if (hit) { selectedId = hit; renderModuleSpec(); ctrl.poke(); }
  });

  renderModuleSpec();
}

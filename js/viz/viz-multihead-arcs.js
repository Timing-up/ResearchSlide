/**
 * Slide 05 — Multi-Head Attention 3-Plane Subspace Prism (Beside Original Fig. 2 Right)
 * Upgraded legible >= 13px typography & clean dedicated left rail.
 */

import { MHA_SENTENCE, MHA_HEADS } from '../../data/attention-paper.js';
import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

function quadPoint(x0, y0, cx, cy, x1, y1, u) {
  const m = 1 - u;
  return {
    x: m * m * x0 + 2 * m * u * cx + u * u * x1,
    y: m * m * y0 + 2 * m * u * cy + u * u * y1,
  };
}

export function mountMultiHeadViz() {
  const canvas = document.getElementById('viz-mha-canvas');
  const tabsHost = document.getElementById('mha-tabs');
  if (!canvas || !tabsHost) return;

  let mode = 'prism';
  let activeToken = 7;
  let prismBlend = 1.0;
  const headAlpha = [1, 1, 1];

  const syncTabActive = () => {
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      const isAct = btn.dataset.mode === mode;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderTabs = () => {
    const items = [
      { id: 'prism', label: '三平面棱镜' },
      { id: 'coref', label: 'Head 1 · 指代' },
      { id: 'syntax', label: 'Head 2 · 句法' },
      { id: 'causal', label: 'Head 3 · 因果' },
    ];
    if (!tabsHost.querySelector('.lg-seg-btn')) {
      tabsHost.innerHTML = items.map((it) => `
        <button type="button" class="lg-seg-btn ${mode === it.id ? 'is-active' : ''}"
                aria-pressed="${mode === it.id}" data-mode="${it.id}">
          ${it.label}
        </button>
      `).join('');

      tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.mode;
          if (mode !== 'prism') {
            const h = MHA_HEADS.find((x) => x.id === mode);
            if (h) activeToken = h.focusIndex;
          }
          syncTabActive();
          ctrl.poke();
        });
      });
    }
    syncTabActive();
  };

  let tokenHitBoxes = [];

  const ctrl = createSlideCanvas(canvas, 5, ({ ctx, w, h, t, dt, pal }) => {
    prismBlend = damp(prismBlend, mode === 'prism' ? 1 : 0, 7.0, dt);

    MHA_HEADS.forEach((hd, idx) => {
      const want = mode === 'prism' ? 1 : mode === hd.id ? 1 : 0;
      headAlpha[idx] = damp(headAlpha[idx], want, 8.0, dt);
    });

    ctx.clearRect(0, 0, w, h);

    const n = MHA_SENTENCE.length;
    const baseY = h * 0.78;
    const padL = 134;
    const padR = 32;
    const spanW = w - padL - padR;
    const xs = MHA_SENTENCE.map((_, i) => padL + (i / (n - 1)) * spanW);

    if (prismBlend > 0.05) {
      for (let i = 0; i < n; i++) {
        const isFocus = i === activeToken;
        ctx.strokeStyle = isFocus
          ? rgba(pal.signalRgb, 0.25 * prismBlend)
          : rgba(pal.inkRgb, 0.05 * prismBlend);
        ctx.lineWidth = isFocus ? 1.2 : 0.8;
        ctx.beginPath();
        ctx.moveTo(xs[i], baseY - 12);
        ctx.lineTo(xs[i] + 38 * prismBlend, baseY - 255 * prismBlend);
        ctx.stroke();
      }
    }

    const shortNames = ['H1 · 指代', 'H2 · 句法', 'H3 · 因果'];

    for (let pIdx = 2; pIdx >= 0; pIdx--) {
      const alpha = headAlpha[pIdx];
      if (alpha < 0.02) continue;

      const head = MHA_HEADS[pIdx];
      const ox = pIdx * 18 * prismBlend;
      const oy = -pIdx * 108 * prismBlend;
      const planeY = baseY - 22 + oy;

      ctx.strokeStyle = rgba(pal.inkRgb, (pIdx === 0 ? 0.36 : 0.22) * alpha);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(xs[0] - 14 + ox, planeY);
      ctx.lineTo(xs[n - 1] + 14 + ox, planeY);
      ctx.stroke();

      const isSignalPlane = (mode === 'prism' && pIdx === 0) || mode === head.id;
      ctx.font = `600 13.5px ${pal.fontSans}`;
      ctx.fillStyle = isSignalPlane ? rgba(pal.signalRgb, alpha) : rgba(pal.inkRgb, 0.68 * alpha);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(shortNames[pIdx], 4, planeY);

      const planeQuery = mode === 'prism' ? head.focusIndex : activeToken;
      const arcScale = prismBlend > 0.5 ? 0.42 : 0.72;

      head.edges.forEach(([src, tgt, weight], eIdx) => {
        if (src === tgt) return;
        const x1 = xs[src] + ox, x2 = xs[tgt] + ox;
        const arcH = Math.min(prismBlend > 0.5 ? 92 : 240, 28 + Math.abs(x2 - x1) * arcScale);
        const midX = (x1 + x2) / 2;
        const ctrlY = planeY - arcH;
        const isPrimary = src === planeQuery;

        ctx.beginPath();
        ctx.moveTo(x1, planeY);
        ctx.quadraticCurveTo(midX, ctrlY, x2, planeY);

        if (isPrimary) {
          ctx.strokeStyle = isSignalPlane
            ? rgba(pal.signalRgb, (0.30 + weight * 1.2) * alpha)
            : rgba(pal.inkRgb, (0.28 + weight * 1.1) * alpha);
          ctx.lineWidth = (1.3 + weight * 6.5) * (prismBlend > 0.5 ? 0.88 : 1.05);
          ctx.stroke();

          const u = (t * (0.35 + weight * 0.45) + eIdx * 0.19) % 1;
          const pt = quadPoint(x1, planeY, midX, ctrlY, x2, planeY, u);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.0 + weight * 4.0, 0, Math.PI * 2);
          ctx.fillStyle = isSignalPlane
            ? rgba(pal.signalRgb, Math.sin(u * Math.PI) * alpha)
            : rgba(pal.inkRgb, Math.sin(u * Math.PI) * 0.85 * alpha);
          ctx.fill();

          if (weight >= 0.24) {
            const peakY = (planeY + ctrlY) / 2 - 10;
            ctx.font = `600 12.5px ${pal.fontMono}`;
            ctx.fillStyle = isSignalPlane ? rgba(pal.signalRgb, alpha) : rgba(pal.inkRgb, 0.85 * alpha);
            ctx.textAlign = 'center';
            ctx.fillText(`${Math.round(weight * 100)}%`, midX, peakY);
          }
        } else {
          ctx.strokeStyle = rgba(pal.inkRgb, (0.045 + weight * 0.12) * alpha);
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      });

      const qx = xs[planeQuery] + ox;
      ctx.beginPath();
      ctx.arc(qx, planeY, 4.6, 0, Math.PI * 2);
      ctx.fillStyle = isSignalPlane ? rgba(pal.signalRgb, alpha) : rgba(pal.inkRgb, alpha);
      ctx.fill();
    }

    tokenHitBoxes = [];
    for (let i = 0; i < n; i++) {
      const x = xs[i];
      const isFocus = i === activeToken;
      tokenHitBoxes.push({ idx: i, x0: x - 28, x1: x + 28, y0: baseY - 26, y1: baseY + 30 });

      ctx.font = `${isFocus ? 'italic 700' : '500'} ${isFocus ? 20 : 17.5}px ${pal.fontSerif}`;
      ctx.fillStyle = isFocus ? pal.signal : pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(MHA_SENTENCE[i], x, baseY + 10);
    }

    // Bottom clean projection strip (13.5px legible!)
    const geomY = h - 34;
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, geomY - 22);
    ctx.lineTo(w, geomY - 22);
    ctx.stroke();

    const gx0 = 6;
    const gxMid = w * 0.34;
    const gxEnd = w * 0.72;

    ctx.fillStyle = pal.ink;
    ctx.fillRect(gx0, geomY - 5, 94, 10);
    ctx.font = `600 13px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('512 维输入', gx0, geomY + 20);

    for (let k = 0; k < 8; k++) {
      ctx.fillStyle = k === 0 ? pal.signal : k < 3 ? pal.ink : pal.ghost;
      ctx.fillRect(gxMid + k * 25, geomY - 5, 16, 10);
    }
    ctx.fillStyle = pal.ink2;
    ctx.fillText('h = 8 × 64 维并行', gxMid, geomY + 20);

    ctx.strokeStyle = pal.ink3;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(gx0 + 106, geomY);
    ctx.lineTo(gxMid - 14, geomY);
    ctx.moveTo(gxMid + 8 * 25 + 6, geomY);
    ctx.lineTo(gxEnd - 14, geomY);
    ctx.stroke();

    ctx.fillStyle = pal.signal;
    ctx.fillRect(gxEnd, geomY - 5, 94, 10);
    ctx.fillStyle = pal.signal;
    ctx.fillText('Concat · Wᴼ → 512', gxEnd, geomY + 20);
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = tokenHitBoxes.find((b) => mx >= b.x0 && mx <= b.x1 && my >= b.y0 && my <= b.y1);
    if (hit) {
      activeToken = hit.idx;
      if (mode === 'prism') { mode = 'coref'; renderTabs(); }
      ctrl.poke();
    }
  });

  renderTabs();
}

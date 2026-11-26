/**
 * Slide 11 — Act VI: Critical Reflections & Future Ideas (局限审视与我对这个方向的延伸设想)
 * Interactive Bottleneck → Frontier Direction Trajectory Bridge Canvas
 * + Apple Liquid Glass Researcher Hypothesis Bar.
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

const DIRECTIONS = [
  {
    id: 'length',
    tab: '方向 1 · 突破 O(n²) 长度墙',
    bottleneckTitle: 'O(n²) 计算与显存墙',
    bottleneckSub: 'n > d 时长文档/视频退化；自回归 KV Cache 线性膨胀',
    ideaTitle: '稀疏/线性注意力 + 硬件 IO 融合',
    ideaSub: '局部滑动窗口 × 全局锚点 · 分块在线 Softmax (Flash) · 状态空间混合',
    hypothesis: '既然 Table 1 暴露了 n > d 拐点，可将“全连接精确注意力”与“低秩/递归状态压缩”分层混合，同时按 GPU SRAM 块大小重排访存，打破长上下文显存瓶颈。',
    experiment: '切入实验：在 n = 4k → 64k 长序列基准上绘制「精度 × 显存带宽」前沿曲线。',
  },
  {
    id: 'geometry',
    tab: '方向 2 · 相对几何与条件计算',
    bottleneckTitle: '绝对位置外推 & 静态全算',
    bottleneckSub: '加性 PE 外推易衰减；每个词元强行消耗同等 FFN/注意力算力',
    ideaTitle: '相对旋转几何 + 稀疏动态路由',
    ideaSub: '把相对位置直接编码进 Q/K 旋转内积 (RoPE) · 按词元难度动态激活专家 (MoE)',
    hypothesis: '原论文已发现位置偏移等价于旋转矩阵 R(Δk)，可直接把旋转作用于 Q/K 向量本身；再引入条件路由，让简单虚词跳过深层 FFN，把算力留给关键推理节点。',
    experiment: '切入实验：测试训练长度 2×–8× 外推困惑度，并统计不同词性层的计算稀疏率。',
  },
  {
    id: 'multimodal',
    tab: '方向 3 · 跨模态统一 Token 化',
    bottleneckTitle: '局限于 1D 文本翻译范式',
    bottleneckSub: '原论文只在机器翻译与英文句法验证，未触及非序列结构与物理世界',
    ideaTitle: '万物皆 Token 的统一注意力底座',
    ideaSub: '图像块、频谱帧、分子图与具身动作统一映射至共享 Q/K/V 语义空间',
    hypothesis: '自注意力本质是“集合上的全连接动态图神经网络”，天然不绑定 1D 文本！只要定义合适的 Patch/Graph Tokenizer 与拓扑位置编码，就能跨模态共享统一架构。',
    experiment: '切入实验：对比单模态专用架构 vs 统一 Token-Attention 在跨模态对齐与少样本迁移上的增益。',
  },
];

function evalCubic(x0, y0, x1, y1, x2, y2, x3, y3, u) {
  const m = 1 - u;
  return {
    x: m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3,
    y: m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3,
  };
}

export function mountFutureIdeasViz() {
  const tabsHost = document.getElementById('ideas-tabs');
  const canvas = document.getElementById('viz-ideas-canvas');
  const barHost = document.getElementById('ideas-hypothesis-bar');
  if (!tabsHost || !canvas || !barHost) return;

  let activeIdx = 0;
  const weights = [1, 0, 0];

  const syncTabActive = () => {
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      const isAct = parseInt(btn.dataset.dir, 10) === activeIdx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderTabs = () => {
    if (!tabsHost.querySelector('.lg-seg-btn')) {
      tabsHost.innerHTML = DIRECTIONS.map((d, idx) => `
        <button type="button" class="lg-seg-btn ${idx === activeIdx ? 'is-active' : ''}"
                aria-pressed="${idx === activeIdx}" data-dir="${idx}">
          ${d.tab}
        </button>
      `).join('');

      tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = parseInt(btn.dataset.dir, 10);
          syncTabActive();
          renderBar();
          ctrl.poke();
        });
      });
    }
    syncTabActive();
  };

  const renderBar = () => {
    const d = DIRECTIONS[activeIdx];
    barHost.innerHTML = `
      <div class="idea-hyp-col">
        <span class="mono-kicker" style="color:var(--signal);">我的延伸假说 · ${d.tab}</span>
        <div style="margin-top:6px; font-size:15px; font-weight:500; color:var(--ink); line-height:1.55;">
          ${d.hypothesis}
        </div>
      </div>
      <div class="idea-exp-col">
        <span class="mono-kicker">可落地验证思路</span>
        <div style="margin-top:6px; font-size:14px; color:var(--ink-2); line-height:1.55;">
          ${d.experiment}
        </div>
      </div>
    `;
  };

  let rowHits = [];

  // Slide index = 10 (Slide 11)
  const ctrl = createSlideCanvas(canvas, 10, ({ ctx, w, h, t, dt, pal }) => {
    for (let i = 0; i < 3; i++) {
      weights[i] = damp(weights[i], i === activeIdx ? 1 : 0, 8.5, dt);
    }

    ctx.clearRect(0, 0, w, h);

    const xLeft = w * 0.25;
    const xPrism = w * 0.50;
    const xRight = w * 0.75;
    const cardW = Math.min(w * 0.34, 410);
    const cardH = Math.min(h * 0.23, 84);
    const ys = [h * 0.22, h * 0.52, h * 0.82];

    // Column Headers
    ctx.font = `700 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('原论文暴露的结构性局限', xLeft, 22);
    ctx.fillStyle = pal.signal;
    ctx.fillText('延伸演进方向（MY IDEAS）', xRight, 22);

    // Center Optical Prism Vertical Line + Lens Diamond
    ctx.strokeStyle = pal.ruleFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(xPrism, 36);
    ctx.lineTo(xPrism, h - 18);
    ctx.stroke();

    rowHits = [];

    // Draw flowing bezier bridges from Bottleneck -> Prism -> Future Idea
    DIRECTIONS.forEach((d, i) => {
      const y = ys[i];
      const e = weights[i];
      const sx = xLeft + cardW * 0.5 + 4;
      const ex = xRight - cardW * 0.5 - 4;
      const midY = h * 0.52;

      rowHits.push({ idx: i, y0: y - cardH * 0.62, y1: y + cardH * 0.62 });

      // Curve passes smoothly toward central prism then fans to right
      const c1x = sx + (xPrism - sx) * 0.65;
      const c2x = ex - (ex - xPrism) * 0.65;
      const prismY = y * 0.72 + midY * 0.28;

      ctx.beginPath();
      ctx.moveTo(sx, y);
      ctx.bezierCurveTo(c1x, y, c2x, prismY, ex, y);
      ctx.strokeStyle = e > 0.25 ? rgba(pal.signalRgb, 0.25 + e * 0.70) : rgba(pal.inkRgb, 0.14);
      ctx.lineWidth = 1.6 + e * 3.0;
      ctx.stroke();

      // Traveling optical particle on active bridge
      if (e > 0.1) {
        for (let k = 0; k < 2; k++) {
          const u = (t * 0.42 + k * 0.5 + i * 0.17) % 1;
          const pt = evalCubic(sx, y, c1x, y, c2x, prismY, ex, y, u);
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.8 + e * 3.2, 0, Math.PI * 2);
          ctx.fillStyle = rgba(pal.signalRgb, e * Math.sin(u * Math.PI) * 0.95);
          ctx.fill();
        }
      }

      // Left Bottleneck Pill Plate
      drawGlassNode(ctx, xLeft - cardW / 2, y - cardH / 2, cardW, cardH, e, false, d.bottleneckTitle, d.bottleneckSub, `0${i + 1}`, pal);

      // Right Future Idea Pill Plate
      drawGlassNode(ctx, xRight - cardW / 2, y - cardH / 2, cardW, cardH, e, true, d.ideaTitle, d.ideaSub, `→`, pal);
    });

    // Central Prism Badge
    ctx.beginPath();
    ctx.roundRect(xPrism - 38, h * 0.52 - 18, 76, 36, 18);
    ctx.fillStyle = pal.canvas;
    ctx.fill();
    ctx.strokeStyle = rgba(pal.signalRgb, 0.6);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.font = `700 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('破局演进', xPrism, h * 0.52 + 0.5);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { h } = ctrl.getSize();
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = rowHits.find((r) => my >= r.y0 && my <= r.y1);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { h } = ctrl.getSize();
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = rowHits.find((r) => my >= r.y0 && my <= r.y1);
    if (hit) {
      activeIdx = hit.idx;
      renderTabs();
      renderBar();
      ctrl.poke();
    }
  });

  renderTabs();
  renderBar();
}

function drawGlassNode(ctx, x, y, w, h, energy, isIdea, title, sub, badge, pal) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 20);

  if (pal.isDark) {
    ctx.fillStyle = isIdea
      ? rgba(pal.signalRgb, 0.08 + energy * 0.14)
      : `rgba(255, 255, 255, ${(0.04 + energy * 0.07).toFixed(3)})`;
  } else {
    ctx.fillStyle = isIdea
      ? `rgba(255, 255, 255, ${(0.52 + energy * 0.34).toFixed(3)})`
      : `rgba(255, 255, 255, ${(0.44 + energy * 0.28).toFixed(3)})`;
  }
  ctx.fill();

  ctx.lineWidth = 1.2 + energy * 1.1;
  ctx.strokeStyle = energy > 0.35
    ? rgba(pal.signalRgb, isIdea ? 0.82 : 0.48)
    : pal.rule;
  ctx.stroke();

  // Badge chip
  ctx.font = `700 12px ${pal.fontMono}`;
  ctx.fillStyle = energy > 0.35 || isIdea ? pal.signal : pal.ink3;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(badge, x + 18, y + 16);

  // Title
  ctx.font = `700 16px ${pal.fontDisplay}`;
  ctx.fillStyle = energy > 0.35 ? (isIdea ? pal.signal : pal.ink) : pal.ink2;
  ctx.fillText(title, x + 46, y + 14);

  // Concise visual sub-line truncated with exact pixel width measurement
  ctx.font = `400 12.5px ${pal.fontSans}`;
  ctx.fillStyle = energy > 0.35 ? pal.ink2 : pal.ink3;
  const maxW = w - 66;
  let clipped = sub;
  if (ctx.measureText(clipped).width > maxW) {
    while (clipped.length > 2 && ctx.measureText(`${clipped}…`).width > maxW) {
      clipped = clipped.slice(0, -1);
    }
    clipped = `${clipped}…`;
  }
  ctx.fillText(clipped, x + 46, y + 44);
  ctx.restore();
}

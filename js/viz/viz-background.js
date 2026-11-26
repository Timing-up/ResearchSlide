/**
 * Slide 02 — Act I: Literature Research Background (2014–2017 Sequence Modeling Trilemma)
 * Interactive Historical Evolution Timeline + Live 3-Axis Trade-off Radar Canvas
 * + Apple Liquid Glass Research Context Inspector.
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

const ERAS = [
  {
    id: 'rnn',
    year: '2014',
    tab: '2014 · Seq2Seq RNN',
    label: 'Sutskever et al. · LSTM / GRU',
    role: '主流基石 · 顺序压缩瓶颈',
    // Radar scores [0..1]: Parallelism, Long-Range Directness, GPU Efficiency, Inductive Simplicity
    scores: [0.16, 0.22, 0.24, 0.56],
    pathLabel: 'O(n) 逐步串行',
    parallelLabel: '无法跨时间步并行',
    strength: '天然刻画序列先后顺序与可变长输入，成为机器翻译事实标准。',
    bottleneck: '隐状态 h_t 强依赖 h_{t-1}，GPU 并行算力严重闲置；长句首尾梯度迅速衰减。',
    gap: '能否保留全局序列建模能力，同时彻底打破时间步串行锁死？',
    isTarget: false,
  },
  {
    id: 'bahdanau',
    year: '2015',
    tab: '2015 · 外挂注意力',
    label: 'Bahdanau / Luong Attention',
    role: 'RNN 补丁 · 仍受递归束缚',
    scores: [0.22, 0.64, 0.30, 0.42],
    pathLabel: '编码端仍 O(n)',
    parallelLabel: '仅解码端软对齐',
    strength: '打破固定长度上下文向量瓶颈，证明“按需动态对齐”极大提升长句翻译质量。',
    bottleneck: '学界普遍将注意力视为 RNN 的附属外挂，主体仍套在多层双向 LSTM 壳内。',
    gap: '注意力本身已能跨步检索，为何还要背负笨重的循环骨架？',
    isTarget: false,
  },
  {
    id: 'cnn',
    year: '2016–17',
    tab: '2016–17 · ConvS2S',
    label: 'ByteNet · Gehring ConvS2S',
    role: '并行探索 · 局部感受野制约',
    scores: [0.84, 0.46, 0.72, 0.48],
    pathLabel: 'O(log_k n) / O(n/k)',
    parallelLabel: '卷积可完全并行',
    strength: '首次验证抛弃循环后可用卷积实现全序列并行训练，大幅压缩单步耗时。',
    bottleneck: '卷积核偏置偏向局部邻域，相距遥远的词元需要层层堆叠才能交换信息。',
    gap: '有没有一种算子既像 CNN 一样完全并行，又能在单层内 O(1) 直连任意词对？',
    isTarget: false,
  },
  {
    id: 'transformer',
    year: '2017',
    tab: '2017 · 本文破局',
    label: 'Vaswani et al. · Transformer',
    role: '本文核心假说 · 纯注意力范式',
    scores: [0.96, 0.96, 0.94, 0.92],
    pathLabel: 'O(1) 任意词对直连',
    parallelLabel: '全序列稠密矩阵并行',
    strength: '彻底删除 RNN 与 CNN，仅以自注意力 + FFN 同构堆叠，兼得 O(1) 路径与高并行。',
    bottleneck: '新代价：自注意力计算与显存随长度呈 O(n²) 增长，且需显式注入位置先验。',
    gap: '核心问题：在 n < d 的真实翻译场景中，纯注意力能否以更低算力刷新 SOTA？',
    isTarget: true,
  },
];

const AXES = [
  { name: '训练并行度', sub: 'Parallelism', angle: -Math.PI / 2 },
  { name: '长程直连力', sub: 'O(1) Direct Path', angle: 0 },
  { name: 'GPU 算力效率', sub: 'Hardware Fit', angle: Math.PI / 2 },
  { name: '架构极简度', sub: 'Simplicity', angle: Math.PI },
];

export function mountBackgroundViz() {
  const tabsHost = document.getElementById('bg-era-tabs');
  const canvas = document.getElementById('viz-bg-canvas');
  const cardHost = document.getElementById('bg-context-panel');
  if (!tabsHost || !canvas || !cardHost) return;

  let activeIdx = 3; // Default highlight 2017 break-through framing (clickable back to 2014-2016)
  const animScores = [...ERAS[activeIdx].scores];
  let animEraPos = activeIdx;

  const syncTabActive = () => {
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      const isAct = parseInt(btn.dataset.era, 10) === activeIdx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderTabs = () => {
    if (!tabsHost.querySelector('.lg-seg-btn')) {
      tabsHost.innerHTML = ERAS.map((era, idx) => `
        <button type="button" class="lg-seg-btn ${idx === activeIdx ? 'is-active' : ''}"
                aria-pressed="${idx === activeIdx}" data-era="${idx}">
          ${era.tab}
        </button>
      `).join('');

      tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = parseInt(btn.dataset.era, 10);
          syncTabActive();
          renderPanel();
          ctrl.poke();
        });
      });
    }
    syncTabActive();
  };

  const renderPanel = () => {
    const era = ERAS[activeIdx];
    cardHost.innerHTML = `
      <div>
        <div class="mono-kicker" style="color:var(--signal);">${era.year} · ${era.role}</div>
        <h3 style="margin:8px 0 4px; font-family:var(--font-display); font-size:23px; font-weight:700; letter-spacing:-0.025em; color:var(--ink);">
          ${era.label}
        </h3>
        <div style="display:flex; gap:10px; margin-top:12px; flex-wrap:wrap;">
          <span class="apple-chip">${era.pathLabel}</span>
          <span class="apple-chip">${era.parallelLabel}</span>
        </div>
      </div>

      <div class="bg-detail-rows">
        <div class="bg-detail-item">
          <span class="mono-kicker">核心优势</span>
          <p>${era.strength}</p>
        </div>
        <div class="bg-detail-item">
          <span class="mono-kicker">${era.isTarget ? '引入的新权衡' : '核心痛点'}</span>
          <p>${era.bottleneck}</p>
        </div>
      </div>

      <div class="bg-gap-box">
        <span class="mono-kicker" style="color:var(--signal);">${era.isTarget ? '本文研究主问题 (RQ)' : '留给后人的研究缺口'}</span>
        <div style="margin-top:6px; font-size:15px; font-weight:600; color:var(--ink); line-height:1.48;">
          ${era.gap}
        </div>
      </div>
    `;
  };

  let eraHitZones = [];

  // Slide index = 1 (Slide 02)
  const ctrl = createSlideCanvas(canvas, 1, ({ ctx, w, h, t, dt, pal }) => {
    const era = ERAS[activeIdx];
    for (let i = 0; i < 4; i++) {
      animScores[i] = damp(animScores[i], era.scores[i], 9, dt);
    }
    animEraPos = damp(animEraPos, activeIdx, 9, dt);

    ctx.clearRect(0, 0, w, h);

    // ------------------------------------------------------------------
    // TOP BAND: 2014 -> 2017 Paradigm Evolution Arc Timeline (Interactive)
    // ------------------------------------------------------------------
    const tlY = h * 0.16;
    const tlL = 62;
    const tlR = w - 62;
    const tlStep = (tlR - tlL) / (ERAS.length - 1);

    // Track line
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tlL, tlY);
    ctx.lineTo(tlR, tlY);
    ctx.stroke();

    // Active progress line with subtle glow
    const activeX = tlL + animEraPos * tlStep;
    const progGrad = ctx.createLinearGradient(tlL, tlY, activeX, tlY);
    progGrad.addColorStop(0, rgba(pal.signalRgb, 0.25));
    progGrad.addColorStop(1, pal.signal);
    ctx.strokeStyle = progGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(tlL, tlY);
    ctx.lineTo(activeX, tlY);
    ctx.stroke();

    // Flowing light pulse traveling along the historical evolution spine
    const uPulse = (t * 0.34) % 1;
    const px = tlL + uPulse * (tlR - tlL);
    ctx.beginPath();
    ctx.arc(px, tlY, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = rgba(pal.signalRgb, Math.sin(uPulse * Math.PI) * 0.72);
    ctx.fill();

    eraHitZones = [];
    ERAS.forEach((e, idx) => {
      const x = tlL + idx * tlStep;
      const isAct = idx === activeIdx;
      eraHitZones.push({ idx, x0: x - 64, x1: x + 64, y0: tlY - 38, y1: tlY + 46 });

      if (isAct) {
        const ring = 14 + Math.sin(t * 2.6) * 2.5;
        ctx.beginPath();
        ctx.arc(x, tlY, ring, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.signalRgb, 0.13);
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(x, tlY, isAct ? 7.5 : 5, 0, Math.PI * 2);
      ctx.fillStyle = isAct ? pal.signal : pal.canvas;
      ctx.fill();
      ctx.lineWidth = isAct ? 2.5 : 1.8;
      ctx.strokeStyle = isAct ? pal.signal : pal.ink3;
      ctx.stroke();

      ctx.font = `700 13px ${pal.fontMono}`;
      ctx.fillStyle = isAct ? pal.signal : pal.ink3;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(e.year, x, tlY - 16);

      ctx.font = `${isAct ? '700' : '500'} 13.5px ${pal.fontSans}`;
      ctx.fillStyle = isAct ? pal.ink : pal.ink2;
      ctx.textBaseline = 'top';
      ctx.fillText(e.tab.split('·')[1].trim(), x, tlY + 16);
    });

    // ------------------------------------------------------------------
    // MAIN STAGE: 4-Axis Trade-off Radar Comparing RNN / CNN vs Transformer
    // ------------------------------------------------------------------
    const cx = w * 0.50;
    const cy = h * 0.62;
    const R = Math.min(w * 0.25, h * 0.28);

    // Concentric optical guide rings
    [0.25, 0.5, 0.75, 1.0].forEach((frac, rIdx) => {
      ctx.beginPath();
      ctx.arc(cx, cy, R * frac, 0, Math.PI * 2);
      ctx.strokeStyle = rIdx === 3 ? pal.rule : pal.ruleFaint;
      ctx.lineWidth = rIdx === 3 ? 1.2 : 1;
      ctx.stroke();
    });

    // Cross axes + Labels
    AXES.forEach((ax) => {
      const ex = cx + Math.cos(ax.angle) * R;
      const ey = cy + Math.sin(ax.angle) * R;
      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      const lx = cx + Math.cos(ax.angle) * (R + 28);
      const ly = cy + Math.sin(ax.angle) * (R + 24);
      ctx.textAlign = Math.abs(Math.cos(ax.angle)) < 0.1 ? 'center' : Math.cos(ax.angle) > 0 ? 'left' : 'right';
      ctx.textBaseline = 'middle';
      ctx.font = `600 14.5px ${pal.fontSans}`;
      ctx.fillStyle = pal.ink;
      ctx.fillText(ax.name, lx, ly - 7);
      ctx.font = `500 11.5px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink3;
      ctx.fillText(ax.sub, lx, ly + 10);
    });

    // Ghost comparison polygon of 2014 RNN (dashed reference when viewing others)
    if (activeIdx !== 0) {
      ctx.beginPath();
      ERAS[0].scores.forEach((s, i) => {
        const x = cx + Math.cos(AXES[i].angle) * R * s;
        const y = cy + Math.sin(AXES[i].angle) * R * s;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = rgba(pal.inkRgb, 0.24);
      ctx.lineWidth = 1.3;
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Active Paradigm Luminous Glass Polygon
    ctx.beginPath();
    animScores.forEach((s, i) => {
      const x = cx + Math.cos(AXES[i].angle) * R * s;
      const y = cy + Math.sin(AXES[i].angle) * R * s;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    const polyGrad = ctx.createRadialGradient(cx, cy - R * 0.2, 10, cx, cy, R);
    polyGrad.addColorStop(0, rgba(pal.signalRgb, era.isTarget ? 0.34 : 0.22));
    polyGrad.addColorStop(1, rgba(pal.signalRgb, era.isTarget ? 0.08 : 0.05));
    ctx.fillStyle = polyGrad;
    ctx.fill();

    ctx.strokeStyle = era.isTarget ? pal.signal : rgba(pal.signalRgb, 0.78);
    ctx.lineWidth = era.isTarget ? 2.8 : 2.2;
    ctx.stroke();

    // Vertex nodes + score readouts
    animScores.forEach((s, i) => {
      const x = cx + Math.cos(AXES[i].angle) * R * s;
      const y = cy + Math.sin(AXES[i].angle) * R * s;
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fillStyle = pal.signal;
      ctx.fill();
      ctx.strokeStyle = pal.canvas;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Subtle legend footer
    ctx.font = `500 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('虚线参考：2014 Seq2Seq RNN 基线 · 点击时间轴或上方胶囊对比范式权衡', 26, h - 10);
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = eraHitZones.find((z) => mx >= z.x0 && mx <= z.x1 && my >= z.y0 && my <= z.y1);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = eraHitZones.find((z) => mx >= z.x0 && mx <= z.x1 && my >= z.y0 && my <= z.y1);
    if (hit) {
      activeIdx = hit.idx;
      renderTabs();
      renderPanel();
      ctrl.poke();
    }
  });

  renderTabs();
  renderPanel();
}

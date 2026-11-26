/**
 * Slide 09 — Act IV: Research Taste Exploration (好 Taste 的探索)
 * Deconstructs 4 hallmark "Research Tastes" of Vaswani et al. (2017), each backed
 * by a LIVE interactive visual proof inside the unified optical canvas:
 *   1) Subtraction Aesthetics + Layer-5 Empirical Attention Ribbons (Figs. 3–4)
 *   2) First-Principles Framing: Table 1 n < d Complexity Crossover Area Proof
 *   3) Honest Ablation Discipline: Table 3 Deviation Spectrum (A–E highlights)
 *   4) Numerical Guardrail Intuition: Noam Warmup + Inverse-Sqrt Decay & Label Smoothing
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';
import { ABLATION_BASE } from '../../data/attention-paper.js';

const TASTES = [
  {
    id: 'subtraction',
    tab: '① 减法美学 · 实证探针',
    kicker: 'TASTE 01 · SUBTRACTION OVER ADDITION',
    title: '反直觉做减法：敢删掉递归，用实证自证',
    conventional: '常规思路：在 LSTM 之上不断叠加深层残差、注意力补丁与手工句法先验。',
    authorTaste: '彻底剥离循环与卷积，仅靠纯自注意力同构堆叠；并用附录 Layer 5 注意力图展示“无监督自发涌现”的长程动词补全与指代消解。',
    takeaway: '顶尖研究品味往往不是“做加法堆模块”，而是识别冗余先验并敢于彻底简化。',
    metricLabel: 'Layer 5 实证',
    metricVal: 'making → difficult (42%) · more (31%)',
  },
  {
    id: 'framing',
    tab: '② 问题重构 · Table 1',
    kicker: 'TASTE 02 · FIRST-PRINCIPLES FRAMING',
    title: '先用第一性原理立靶，再做实验',
    conventional: '常规思路：直接展示模型结构和刷榜数字，靠经验直觉解释为什么有效。',
    authorTaste: '在 Section 4 用 3 维理论尺度（单层复杂度、顺序步数、最大路径）一针见血锚定 n < d 黄金算力区——在 WMT 句长 (30–120 < 512) 下，自注意力不仅并行、连总计算量都比 RNN 更小。',
    takeaway: '把“工程有效”上升为清晰的理论工作区界定（Regime Analysis），论文说服力直接跃升一个量级。',
    metricLabel: '黄金工作区',
    metricVal: 'n < d (512) → n²·d < n·d²',
  },
  {
    id: 'ablation',
    tab: '③ 诚实消融 · Table 3',
    kicker: 'TASTE 03 · HONEST ABLATION TASTE',
    title: '不回避“打平”的诚实消融与美学取舍',
    conventional: '常规思路：只挑涨点最漂亮的消融放进正文，隐藏无显著差异的设计对比。',
    authorTaste: 'Table 3 如实披露 Learned PE (25.7) 与 Sinusoidal PE (25.8) 几乎打平，却坚持选择更具外推美学与零参数的解析式；同时完整排查 h=1..32、d_k=16..64 的性能拐点。',
    takeaway: '高质量消融不是为了凑表格，而是向读者交代“每个超参到底敏感在哪里、为何敢做这个取舍”。',
    metricLabel: '诚实对照 (E 组)',
    metricVal: 'Sinusoidal 25.8 vs Learned 25.7',
  },
  {
    id: 'guardrails',
    tab: '④ 细节直觉 · 稳态配方',
    kicker: 'TASTE 04 · MICRO-DESIGN INTUITION',
    title: '魔鬼在细节：数值护栏决定范式生死',
    conventional: '常规思路：忽视学习率曲线与正则化细节，把训练不收敛误判为新架构不行。',
    authorTaste: '精准组合 ÷√d_k 方差守恒、Noam 4,000 步线性预热 + 逆平方根衰减、以及 Label Smoothing (ε=0.1)——并坦诚指出“困惑度变差但 BLEU 反而更高”。',
    takeaway: '好点子常死于数值细节；对梯度尺度、预热动力学与校准误差的敏锐直觉是决定性 Taste。',
    metricLabel: '稳态核心组合',
    metricVal: 'Warmup 4k · ε_ls=0.1 · ÷√d_k',
  },
];

// Data for Mode 1: Layer 5 Empirical Ribbons ("making ... more difficult")
const EMP_TOKENS = [
  'governments', 'have', 'passed', 'new', 'laws', 'since',
  'making', 'the', 'registration', 'or', 'voting', 'process',
  'more', 'difficult', '.',
];
const EMP_LINKS = [
  { t: 13, w: 0.42, primary: true },
  { t: 12, w: 0.31, primary: true },
  { t: 6,  w: 0.14, primary: false },
  { t: 4,  w: 0.08, primary: false },
  { t: 11, w: 0.05, primary: false },
];

// Data for Mode 3: Curated Table 3 Signature Ablations
const ABLATION_HIGHLIGHTS = [
  { label: 'Big (d=1024, h=16)', bleu: 26.4, tag: '规模扩展 +0.6' },
  { label: 'Base (Sinusoidal PE)', bleu: 25.8, isBase: true, tag: '基线 25.8' },
  { label: 'Learned Pos. Emb.', bleu: 25.7, tag: '近乎打平 −0.1' },
  { label: 'h = 32 (过细切分)', bleu: 25.4, tag: '单头维度不足 −0.4' },
  { label: 'h = 1 (单头坍缩)', bleu: 24.9, tag: '丧失多子空间 −0.9' },
  { label: 'Dropout = 0.0', bleu: 24.6, tag: '明显过拟合 −1.2' },
];

function evalQuad(x0, y0, cx, cy, x1, y1, u) {
  const m = 1 - u;
  return {
    x: m * m * x0 + 2 * m * u * cx + u * u * x1,
    y: m * m * y0 + 2 * m * u * cy + u * u * y1,
  };
}

function noamLr(step, dModel = 512, warmup = 4000) {
  const s = Math.max(1, step);
  return Math.pow(dModel, -0.5) * Math.min(Math.pow(s, -0.5), s * Math.pow(warmup, -1.5));
}

export function mountResearchTasteViz() {
  const tabsHost = document.getElementById('taste-tabs');
  const canvas = document.getElementById('viz-taste-canvas');
  const panelHost = document.getElementById('taste-panel');
  if (!tabsHost || !canvas || !panelHost) return;

  let activeIdx = 0;
  let animPhase = 0;

  const syncTabActive = () => {
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      const isAct = parseInt(btn.dataset.taste, 10) === activeIdx;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderTabs = () => {
    if (!tabsHost.querySelector('.lg-seg-btn')) {
      tabsHost.innerHTML = TASTES.map((item, idx) => `
        <button type="button" class="lg-seg-btn ${idx === activeIdx ? 'is-active' : ''}"
                aria-pressed="${idx === activeIdx}" data-taste="${idx}">
          ${item.tab}
        </button>
      `).join('');

      tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          activeIdx = parseInt(btn.dataset.taste, 10);
          animPhase = 0;
          syncTabActive();
          renderPanel();
          ctrl.poke();
        });
      });
    }
    syncTabActive();
  };

  const renderPanel = () => {
    const item = TASTES[activeIdx];
    panelHost.innerHTML = `
      <div>
        <div class="mono-kicker" style="color:var(--signal);">${item.kicker}</div>
        <h3 style="margin:8px 0 6px; font-family:var(--font-display); font-size:22px; font-weight:700; letter-spacing:-0.025em; color:var(--ink); line-height:1.25;">
          ${item.title}
        </h3>
        <div class="apple-chip" style="margin-top:8px;">${item.metricLabel}：${item.metricVal}</div>
      </div>

      <div class="bg-detail-rows">
        <div class="bg-detail-item">
          <span class="mono-kicker">常规做法 vs. 惯性思维</span>
          <p>${item.conventional}</p>
        </div>
        <div class="bg-detail-item">
          <span class="mono-kicker" style="color:var(--signal);">作者展现的好 Taste</span>
          <p style="color:var(--ink);">${item.authorTaste}</p>
        </div>
      </div>

      <div class="bg-gap-box">
        <span class="mono-kicker" style="color:var(--signal);">读论文的 Taste 启发</span>
        <div style="margin-top:6px; font-size:14.5px; font-weight:600; color:var(--ink); line-height:1.5;">
          ${item.takeaway}
        </div>
      </div>
    `;
  };

  // Slide index = 8 (Slide 09)
  const ctrl = createSlideCanvas(canvas, 8, ({ ctx, w, h, t, dt, pal }) => {
    animPhase = damp(animPhase, 1, 7.5, dt);
    ctx.clearRect(0, 0, w, h);

    const mode = TASTES[activeIdx].id;

    if (mode === 'subtraction') {
      drawEmpiricalRibbons(ctx, w, h, t, animPhase, pal);
    } else if (mode === 'framing') {
      drawComplexityCrossover(ctx, w, h, t, animPhase, pal);
    } else if (mode === 'ablation') {
      drawAblationSpectrum(ctx, w, h, animPhase, pal);
    } else {
      drawNoamGuardrail(ctx, w, h, t, animPhase, pal);
    }
  });

  renderTabs();
  renderPanel();
}

function drawEmpiricalRibbons(ctx, w, h, t, ease, pal) {
  const n = EMP_TOKENS.length;
  const padL = 28;
  const padR = 46;
  const stepX = (w - padL - padR) / (n - 1);
  const xs = EMP_TOKENS.map((_, i) => padL + i * stepX);
  const yTop = h * 0.24;
  const yBot = h * 0.62;
  const yBarBase = h * 0.90;
  const qIdx = 6; // "making"
  const qx = xs[qIdx];

  ctx.font = `600 12.5px ${pal.fontMono}`;
  ctx.fillStyle = pal.ink3;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('LIVE PROOF · APPENDIX FIG. 3 (ENCODER LAYER 5 · PURE SELF-ATTENTION)', padL - 6, 20);
  ctx.fillText('ATTENDED KEYS · WEIGHT α', padL - 6, yBarBase + 22);

  ctx.strokeStyle = pal.ruleFaint;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL - 10, yTop + 18); ctx.lineTo(w - padR + 10, yTop + 18);
  ctx.moveTo(padL - 10, yBot - 18); ctx.lineTo(w - padR + 10, yBot - 18);
  ctx.stroke();

  const badges = [];
  EMP_LINKS.forEach((l, idx) => {
    const tx = xs[l.t];
    const wa = l.w * ease;
    const midX = (qx + tx) / 2;
    const midY = (yTop + yBot) / 2;
    const bend = (tx - qx) * 0.12;

    ctx.beginPath();
    ctx.moveTo(qx, yTop + 20);
    ctx.quadraticCurveTo(midX - bend, midY, tx, yBot - 20);
    ctx.strokeStyle = l.primary ? rgba(pal.signalRgb, 0.30 + wa * 1.45) : rgba(pal.inkRgb, 0.22 + wa * 1.0);
    ctx.lineWidth = 1.6 + wa * 11;
    ctx.lineCap = 'round';
    ctx.stroke();

    const u = (t * (0.38 + l.w * 0.45) + idx * 0.25) % 1;
    const pt = evalQuad(qx, yTop + 20, midX - bend, midY, tx, yBot - 20, u);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 2.5 + wa * 5.8, 0, Math.PI * 2);
    ctx.fillStyle = l.primary ? rgba(pal.signalRgb, Math.sin(u * Math.PI) * 0.96) : rgba(pal.inkRgb, Math.sin(u * Math.PI) * 0.75);
    ctx.fill();

    if (l.w > 0.2) {
      const uPos = idx === 0 ? 0.36 : 0.68;
      const lp = evalQuad(qx, yTop + 20, midX - bend, midY, tx, yBot - 20, uPos);
      badges.push({ x: lp.x, y: lp.y, pct: Math.round(l.w * 100) });
    }
  });

  badges.forEach((b) => {
    ctx.beginPath();
    ctx.roundRect(b.x - 23, b.y - 11, 46, 22, 11);
    ctx.fillStyle = pal.canvas;
    ctx.fill();
    ctx.strokeStyle = rgba(pal.signalRgb, 0.75);
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.font = `700 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${b.pct}%`, b.x, b.y + 0.5);
  });

  for (let i = 0; i < n; i++) {
    const x = xs[i];
    const isQ = i === qIdx;
    const link = EMP_LINKS.find((l) => l.t === i);
    const wa = link ? link.w * ease : 0;

    ctx.save();
    ctx.translate(x, yTop + 4);
    ctx.rotate(-Math.PI / 5.5);
    ctx.font = `${isQ ? '700' : '400'} ${isQ ? 16 : 13.5}px ${pal.fontSans}`;
    ctx.fillStyle = isQ ? pal.signal : pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(EMP_TOKENS[i], 4, 0);
    ctx.restore();

    ctx.beginPath();
    ctx.arc(x, yTop + 18, isQ ? 6 : 2.2, 0, Math.PI * 2);
    ctx.fillStyle = isQ ? pal.signal : pal.ghost;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, yBot - 18, 2.5 + wa * 8, 0, Math.PI * 2);
    ctx.fillStyle = link?.primary ? pal.signal : wa > 0.03 ? pal.ink2 : pal.ghost;
    ctx.fill();

    ctx.save();
    ctx.translate(x, yBot - 4);
    ctx.rotate(Math.PI / 5.5);
    ctx.font = `${link?.primary ? '700' : '400'} ${link?.primary ? 15.5 : 13.5}px ${pal.fontSans}`;
    ctx.fillStyle = link?.primary ? pal.signal : wa > 0.04 ? pal.ink : pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(EMP_TOKENS[i], 4, 0);
    ctx.restore();

    if (wa > 0.01) {
      const bh = wa * 62;
      ctx.fillStyle = link?.primary ? pal.signal : pal.ink2;
      ctx.fillRect(x - 7, yBarBase - bh, 14, bh);
    }
  }

  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL - 10, yBarBase); ctx.lineTo(w - padR + 10, yBarBase);
  ctx.stroke();
}

function drawComplexityCrossover(ctx, w, h, t, ease, pal) {
  const padL = 62;
  const padR = 34;
  const padT = 46;
  const padB = 56;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const d = 512;

  // Sweep live n marker gently inside WMT golden regime [40..360]
  const nLive = 80 + (Math.sin(t * 0.75) * 0.5 + 0.5) * 260;

  ctx.font = `600 12.5px ${pal.fontMono}`;
  ctx.fillStyle = pal.ink3;
  ctx.textAlign = 'left';
  ctx.fillText('LIVE PROOF · TABLE 1 REGIME ANALYSIS (d = 512 · LOG COMPUTE COST)', padL, 22);

  const mapX = (nVal) => padL + ((Math.log2(nVal) - 5) / (10 - 5)) * pw; // n in [32..1024]
  const minLog = Math.log10(32 * 32 * d);
  const maxLog = Math.log10(1024 * 1024 * d);
  const mapY = (ops) => padT + ph - ((Math.log10(ops) - minLog) / (maxLog - minLog)) * ph;

  // Highlight Golden Regime n < d (x <= mapX(512))
  const xCross = mapX(512);
  ctx.fillStyle = rgba(pal.signalRgb, 0.075 * ease);
  ctx.fillRect(padL, padT, xCross - padL, ph);

  ctx.font = `600 13px ${pal.fontSans}`;
  ctx.fillStyle = pal.signal;
  ctx.textAlign = 'left';
  ctx.fillText('✓ 黄金优势区 (n < d = 512)：自注意力更快且 O(1) 并行', padL + 14, padT + 22);

  // Grid & axes
  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  // Vertical crossover guide at n = 512
  ctx.save();
  ctx.setLineDash([5, 5]);
  ctx.strokeStyle = rgba(pal.signalRgb, 0.55);
  ctx.beginPath();
  ctx.moveTo(xCross, padT); ctx.lineTo(xCross, padT + ph);
  ctx.stroke();
  ctx.restore();

  // Curves: RNN O(n·d²) vs Self-Attention O(n²·d)
  const plotCurve = (fn, color, width, label, labelN) => {
    ctx.beginPath();
    for (let i = 0; i <= 100; i++) {
      const nVal = Math.pow(2, 5 + (i / 100) * 5);
      const x = mapX(nVal);
      const y = mapY(fn(nVal));
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();

    const lx = mapX(labelN);
    const ly = mapY(fn(labelN));
    ctx.font = `600 13.5px ${pal.fontMono}`;
    ctx.fillStyle = color;
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 8, ly - 8);
  };

  plotCurve((n) => n * d * d, pal.ink2, 2.2, 'RNN: O(n·d²)', 64);
  plotCurve((n) => n * n * d, pal.signal, 3.0, 'Self-Attn: O(n²·d)', 220);

  // Live scanning bead comparing RNN vs Self-Attention at nLive
  const lx = mapX(nLive);
  const yAttn = mapY(nLive * nLive * d);
  const yRnn = mapY(nLive * d * d);

  ctx.strokeStyle = rgba(pal.signalRgb, 0.35);
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(lx, yRnn); ctx.lineTo(lx, yAttn);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(lx, yAttn, 6.5, 0, Math.PI * 2);
  ctx.fillStyle = pal.signal;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(lx, yRnn, 5, 0, Math.PI * 2);
  ctx.fillStyle = pal.ink2;
  ctx.fill();

  const ratio = (d / nLive).toFixed(1);
  ctx.font = `700 13px ${pal.fontMono}`;
  ctx.fillStyle = pal.signal;
  ctx.textAlign = 'center';
  ctx.fillText(`n=${Math.round(nLive)} · 省算力 ${ratio}×`, lx, yAttn + 24);

  // X ticks
  [32, 64, 128, 256, 512, 1024].forEach((nv) => {
    const x = mapX(nv);
    ctx.font = `${nv === 512 ? '700' : '500'} 12.5px ${pal.fontMono}`;
    ctx.fillStyle = nv === 512 ? pal.signal : pal.ink3;
    ctx.textAlign = 'center';
    ctx.fillText(nv === 512 ? 'n=d=512' : `${nv}`, x, padT + ph + 24);
  });
}

function drawAblationSpectrum(ctx, w, h, ease, pal) {
  const padL = 215;
  const padR = 148;
  const padT = 56;
  const padB = 34;
  const plotW = w - padL - padR;
  const rowH = (h - padT - padB) / ABLATION_HIGHLIGHTS.length;
  const zeroX = padL + plotW * 0.62;
  const pxPerBleu = plotW / 2.2;

  ctx.font = `600 12.5px ${pal.fontMono}`;
  ctx.fillStyle = pal.ink3;
  ctx.textAlign = 'left';
  ctx.fillText('LIVE PROOF · TABLE 3 ABLATION DEVIATION vs. BASE (25.8 BLEU)', 12, 22);

  // Zero baseline
  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(zeroX, padT - 12); ctx.lineTo(zeroX, h - padB + 4);
  ctx.stroke();

  ctx.font = `700 12px ${pal.fontMono}`;
  ctx.fillStyle = pal.signal;
  ctx.textAlign = 'center';
  ctx.fillText('BASE 25.8', zeroX, padT - 20);

  ABLATION_HIGHLIGHTS.forEach((r, idx) => {
    const y = padT + (idx + 0.5) * rowH;
    const delta = (r.bleu - ABLATION_BASE.bleu) * ease;
    const x = zeroX + delta * pxPerBleu;

    ctx.strokeStyle = pal.ruleFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(12, y + rowH * 0.45); ctx.lineTo(w - 12, y + rowH * 0.45);
    ctx.stroke();

    ctx.font = `${r.isBase ? '700' : '500'} 14.5px ${pal.fontSans}`;
    ctx.fillStyle = r.isBase ? pal.signal : pal.ink;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(r.label, padL - 18, y);

    // Lollipop stem
    ctx.strokeStyle = r.isBase ? pal.signal : delta >= 0 ? pal.signal : rgba(pal.inkRgb, 0.45);
    ctx.lineWidth = r.isBase ? 3 : 2.6;
    ctx.beginPath();
    ctx.moveTo(zeroX, y);
    ctx.lineTo(x, y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y, r.isBase ? 7.5 : 6, 0, Math.PI * 2);
    ctx.fillStyle = r.isBase || delta > 0 ? pal.signal : pal.ink2;
    ctx.fill();

    // Right commentary tag
    ctx.font = `600 12.5px ${pal.fontMono}`;
    ctx.fillStyle = r.isBase || delta > 0 ? pal.signal : pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText(r.tag, w - padR + 14, y);
  });
}

function drawNoamGuardrail(ctx, w, h, t, ease, pal) {
  const padL = 66;
  const padR = 32;
  const padT = 50;
  const padB = 54;
  const pw = w - padL - padR;
  const ph = h - padT - padB;
  const maxSteps = 100000;
  const maxLr = 0.0008;

  const mapX = (s) => padL + (s / maxSteps) * pw;
  const mapY = (lr) => padT + ph - (lr / maxLr) * ph;

  ctx.font = `600 12.5px ${pal.fontMono}`;
  ctx.fillStyle = pal.ink3;
  ctx.textAlign = 'left';
  ctx.fillText('LIVE PROOF · SECTION 5.3 NOAM WARMUP + INVERSE-SQRT SCHEDULE', padL, 22);

  // Warmup zone tint
  const xWarm = mapX(4000);
  ctx.fillStyle = rgba(pal.signalRgb, 0.09 * ease);
  ctx.fillRect(padL, padT, xWarm - padL, ph);

  ctx.strokeStyle = pal.rule;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + ph); ctx.lineTo(padL + pw, padT + ph);
  ctx.stroke();

  // Plot Base (d=512) & Big (d=1024)
  const plot = (dModel, color, width) => {
    ctx.beginPath();
    for (let i = 0; i <= 160; i++) {
      const s = (i / 160) * maxSteps;
      const x = mapX(s);
      const y = mapY(noamLr(s, dModel, 4000) * ease);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  };

  plot(1024, rgba(pal.inkRgb, 0.35), 2);
  plot(512, pal.signal, 3);

  // Peak marker
  const peakLr = noamLr(4000, 512, 4000);
  const py = mapY(peakLr * ease);
  ctx.beginPath();
  ctx.arc(xWarm, py, 6, 0, Math.PI * 2);
  ctx.fillStyle = pal.signal;
  ctx.fill();

  ctx.font = `600 13px ${pal.fontMono}`;
  ctx.fillStyle = pal.signal;
  ctx.textAlign = 'left';
  ctx.fillText('Peak @ 4,000 steps (6.98e-4)', xWarm + 14, py + 4);
  ctx.fillStyle = pal.ink3;
  ctx.fillText('Big (d=1024) 衰减曲线', mapX(38000), mapY(noamLr(38000, 1024, 4000)) + 24);

  // Live training bead sliding smoothly across curve
  const u = (t * 0.14) % 1;
  const sLive = 400 + u * (maxSteps - 400);
  const bx = mapX(sLive);
  const by = mapY(noamLr(sLive, 512, 4000) * ease);
  ctx.beginPath();
  ctx.arc(bx, by, 7, 0, Math.PI * 2);
  ctx.fillStyle = pal.signal;
  ctx.fill();
  ctx.strokeStyle = pal.canvas;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Axis ticks
  [0, 20000, 40000, 60000, 80000, 100000].forEach((s) => {
    ctx.font = `500 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.fillText(s === 0 ? '0' : `${s / 1000}k`, mapX(s), padT + ph + 24);
  });
}

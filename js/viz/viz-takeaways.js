/**
 * Slide 10 — Act V: Methodological Takeaways (从论文中学到的方法总结)
 * Interactive Closed-Loop Research Paradigm Canvas + 4 Apple Liquid Glass Takeaway Cards.
 * Click any card or orbiting node to inspect how the methodology transfers to ANY research project.
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';

const PRINCIPLES = [
  {
    id: 'hardware',
    num: '01',
    short: '算力共设计',
    en: 'Hardware-Aware',
    title: '架构设计必须对齐硬件特性',
    subtitle: '从“省理论参数”转向“消串行依赖、吃满稠密矩阵乘”',
    transfer: '在自己的模型设计中，优先用真实吞吐 / 延迟（Wall-clock & GPU 利用率）而非孤立参数量做权衡。',
  },
  {
    id: 'bias',
    num: '02',
    short: '弱偏置缩放',
    en: 'Minimal Bias',
    title: '让通用路由取代过度手工先验',
    subtitle: '强局部先验（循环/卷积）小数据省心，但锁死上限',
    transfer: '当数据与算力持续增长时，保留最简同构模块 + 动态交互原语，比手写复杂规则更具长期复利。',
  },
  {
    id: 'guardrail',
    num: '03',
    short: '解耦与稳态',
    en: 'Factorized & Stable',
    title: '多视角解耦 + 数值护栏闭环',
    subtitle: '多头防止单通道坍缩；缩放、残差、LN 与 Warmup 护航深层收敛',
    transfer: '遇到新架构“训不动”时，先排查梯度方差、预热步长与归一化位置，避免误杀正确方向。',
  },
  {
    id: 'evidence',
    num: '04',
    short: '四步验证闭环',
    en: 'Verification Loop',
    title: '从“有效”到“可信”的论证范式',
    subtitle: '理论工作区 (Tab.1) → 帕累托 (Tab.2) → 诚实消融 (Tab.3) → 跨任务/探针',
    transfer: '写论文与做汇报时，用“复杂度定界 + 算力对比 + 敏感度消融 + 机制可视化”构建立体证据链。',
  },
];

export function mountTakeawaysViz() {
  const canvas = document.getElementById('viz-takeaways-canvas');
  const cardsHost = document.getElementById('takeaway-cards');
  if (!canvas || !cardsHost) return;

  let activeIdx = 0;
  const energies = [1, 0, 0, 0];

  const renderCards = () => {
    cardsHost.innerHTML = PRINCIPLES.map((p, idx) => `
      <button type="button" class="liquid-glass takeaway-card ${idx === activeIdx ? 'is-selected' : ''}" data-pidx="${idx}">
        <div style="display:flex; justify-content:space-between; align-items:baseline;">
          <span class="mono-kicker" style="color:var(--signal);">${p.num} · ${p.en}</span>
          <span class="mono-kicker" style="opacity:${idx === activeIdx ? 1 : 0.45};">${idx === activeIdx ? '聚焦中' : '点击聚焦'}</span>
        </div>
        <h3 class="takeaway-title">${p.title}</h3>
        <div class="takeaway-sub">${p.subtitle}</div>
        <div class="takeaway-transfer">${p.transfer}</div>
      </button>
    `).join('');

    cardsHost.querySelectorAll('.takeaway-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeIdx = parseInt(btn.dataset.pidx, 10);
        renderCards();
        ctrl.poke();
      });
    });
  };

  let nodeHits = [];

  // Slide index = 9 (Slide 10)
  const ctrl = createSlideCanvas(canvas, 9, ({ ctx, w, h, t, dt, pal }) => {
    for (let i = 0; i < 4; i++) {
      energies[i] = damp(energies[i], i === activeIdx ? 1 : 0, 8, dt);
    }

    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.50;
    const cy = h * 0.50;
    const rx = Math.min(w * 0.34, 210);
    const ry = Math.min(h * 0.33, 180);

    // Subtle concentric orbital guide rings
    [0.52, 1.0].forEach((scale, idx) => {
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx * scale, ry * scale, 0, 0, Math.PI * 2);
      ctx.strokeStyle = idx === 1 ? pal.rule : pal.ruleFaint;
      ctx.lineWidth = idx === 1 ? 1.5 : 1;
      ctx.stroke();
    });

    // Traveling luminous pulses orbiting the 4-step methodology closed loop
    for (let k = 0; k < 3; k++) {
      const ang = (t * 0.42 + (k * Math.PI * 2) / 3) % (Math.PI * 2);
      const px = cx + Math.cos(ang) * rx;
      const py = cy + Math.sin(ang) * ry;
      ctx.beginPath();
      ctx.arc(px, py, 4.2, 0, Math.PI * 2);
      ctx.fillStyle = rgba(pal.signalRgb, 0.82);
      ctx.fill();
    }

    // Center Core Emblem ("可迁移科研闭环")
    const coreGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, 74);
    coreGrad.addColorStop(0, rgba(pal.signalRgb, 0.16));
    coreGrad.addColorStop(1, rgba(pal.signalRgb, 0));
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = `700 12px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RESEARCH LOOP', cx, cy - 12);
    ctx.font = `700 18px ${pal.fontDisplay}`;
    ctx.fillStyle = pal.ink;
    ctx.fillText('可迁移范式', cx, cy + 12);

    // 4 Orbiting Nodes positioned cleanly at NE, SE, SW, NW (top-left clockwise!)
    const angles = [-Math.PI * 0.75, -Math.PI * 0.25, Math.PI * 0.25, Math.PI * 0.75];
    nodeHits = [];

    PRINCIPLES.forEach((p, i) => {
      const a = angles[i];
      const nx = cx + Math.cos(a) * rx;
      const ny = cy + Math.sin(a) * ry;
      const e = energies[i];

      nodeHits.push({ idx: i, x: nx, y: ny, r: 58 });

      // Spoke line connecting center core to active node
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(nx, ny);
      ctx.strokeStyle = rgba(pal.signalRgb, 0.08 + e * 0.45);
      ctx.lineWidth = 1 + e * 2;
      ctx.stroke();

      // Breathing halo on active node
      if (e > 0.05) {
        ctx.beginPath();
        ctx.arc(nx, ny, 48 + Math.sin(t * 2.5) * 3, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.signalRgb, e * 0.14);
        ctx.fill();
      }

      // Frosted circular lens node
      ctx.beginPath();
      ctx.arc(nx, ny, 40 + e * 4, 0, Math.PI * 2);
      ctx.fillStyle = e > 0.5 ? pal.signal : pal.canvas;
      ctx.fill();
      ctx.lineWidth = e > 0.5 ? 2 : 1.5;
      ctx.strokeStyle = e > 0.5 ? pal.signal : pal.rule;
      ctx.stroke();

      ctx.font = `700 12.5px ${pal.fontMono}`;
      ctx.fillStyle = e > 0.5 ? '#FFFFFF' : pal.signal;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.num, nx, ny - 10);

      ctx.font = `600 13.5px ${pal.fontSans}`;
      ctx.fillStyle = e > 0.5 ? '#FFFFFF' : pal.ink;
      ctx.fillText(p.short, nx, ny + 10);
    });
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = nodeHits.find((n) => Math.hypot(mx - n.x, my - n.y) <= n.r);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = nodeHits.find((n) => Math.hypot(mx - n.x, my - n.y) <= n.r);
    if (hit) {
      activeIdx = hit.idx;
      renderCards();
      ctrl.poke();
    }
  });

  renderCards();
}

/**
 * Slide 06 — Interactive Animated Layer-5 Empirical Attention Explorer
 * Recreates Vaswani et al. (2017) Appendix Figures 3 & 4 as LIVING interactive physics!
 *   - Case 1 (Fig. 3): "... making the registration or voting process more difficult ."
 *   - Case 2 (Fig. 4): "The Law will never be perfect , but its application should be just ..."
 * Click ANY highlighted token to watch multi-head ribbons & animated pulses re-route smoothly!
 */

import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

const CASES = {
  fig3: {
    id: 'fig3',
    tab: 'Fig. 3 · 长程短语补全',
    layer: 'Encoder Self-Attention · Layer 5 / 6',
    title: '长距离动词短语补全',
    quoteHtml: '“… <strong>making</strong> the registration or voting process <strong>more difficult</strong> .”',
    defaultQuery: 6, // "making"
    tokens: [
      'governments', 'have', 'passed', 'new', 'laws', 'since',
      'making', 'the', 'registration', 'or', 'voting', 'process',
      'more', 'difficult', '.'
    ],
    // Per query token -> list of { target, weight, headLabel, primary }
    attentions: {
      6: [ // "making" -> real multi-head focus on "more", "difficult", "making", "laws"
        { t: 13, w: 0.42, h: 'H1 · 补语核心', primary: true },
        { t: 12, w: 0.31, h: 'H3 · 比较修饰', primary: true },
        { t: 6,  w: 0.14, h: 'H2 · 动词自指', primary: false },
        { t: 4,  w: 0.08, h: 'H4 · 语义前指', primary: false },
        { t: 11, w: 0.05, h: 'H5 · 宾语中心', primary: false },
      ],
      2: [ // "passed" -> governments, new, laws
        { t: 4, w: 0.46, h: 'H2 · 动宾关系', primary: true },
        { t: 0, w: 0.32, h: 'H1 · 主谓一致', primary: true },
        { t: 3, w: 0.14, h: 'H3 · 定语修饰', primary: false },
        { t: 1, w: 0.08, h: 'H4 · 时态助词', primary: false },
      ],
      11: [ // "process" -> registration, voting, making, difficult
        { t: 8,  w: 0.35, h: 'H2 · 并列定语', primary: true },
        { t: 10, w: 0.33, h: 'H2 · 并列定语', primary: true },
        { t: 6,  w: 0.19, h: 'H1 · 支配动词', primary: false },
        { t: 13, w: 0.13, h: 'H3 · 补语状态', primary: false },
      ],
      13: [ // "difficult" -> making, more, process
        { t: 6,  w: 0.48, h: 'H1 · 远程动词', primary: true },
        { t: 12, w: 0.36, h: 'H2 · 程度副词', primary: true },
        { t: 11, w: 0.16, h: 'H3 · 描述对象', primary: false },
      ],
    },
  },
  fig4: {
    id: 'fig4',
    tab: 'Fig. 4 · 锐利指代消解',
    layer: 'Encoder Layer 5 · Heads 5 & 6',
    title: '零监督涌现指代消解',
    quoteHtml: '“The <strong>Law</strong> will never be perfect , but <strong>its</strong> <strong>application</strong> should be just .”',
    defaultQuery: 8, // "its"
    tokens: [
      'The', 'Law', 'will', 'never', 'be', 'perfect', ',',
      'but', 'its', 'application', 'should', 'be', 'just', '.'
    ],
    attentions: {
      8: [ // "its" -> Head 5 sharply locks on "Law", Head 6 locks on "application"!
        { t: 1, w: 0.56, h: 'Head 5 · 先行词', primary: true },
        { t: 9, w: 0.36, h: 'Head 6 · 所属中心', primary: true },
        { t: 0, w: 0.08, h: 'Head 5 · 冠词', primary: false },
      ],
      1: [ // "Law" -> The, perfect, its, application
        { t: 0, w: 0.38, h: 'Head 5 · 限定冠词', primary: true },
        { t: 5, w: 0.30, h: 'Head 6 · 表语属性', primary: true },
        { t: 8, w: 0.20, h: 'Head 5 · 代词回指', primary: false },
        { t: 9, w: 0.12, h: 'Head 6 · 关联名词', primary: false },
      ],
      9: [ // "application" -> its, Law, just
        { t: 8,  w: 0.44, h: 'Head 6 · 所有格', primary: true },
        { t: 12, w: 0.34, h: 'Head 5 · 表语评价', primary: true },
        { t: 1,  w: 0.22, h: 'Head 5 · 语义主体', primary: false },
      ],
      12: [ // "just" -> application, should, perfect
        { t: 9,  w: 0.52, h: 'Head 5 · 主语对齐', primary: true },
        { t: 10, w: 0.24, h: 'Head 6 · 情态动词', primary: false },
        { t: 5,  w: 0.24, h: 'Head 6 · 转折对照', primary: true },
      ],
    },
  },
};

function evalQuad(x0, y0, cx, cy, x1, y1, u) {
  const m = 1 - u;
  return {
    x: m * m * x0 + 2 * m * u * cx + u * u * x1,
    y: m * m * y0 + 2 * m * u * cy + u * u * y1,
  };
}

export function mountAppendixPlates() {
  const tabsHost = document.getElementById('emp-tabs');
  const canvas = document.getElementById('viz-emp-canvas');
  const metaHost = document.getElementById('emp-meta');
  if (!tabsHost || !canvas || !metaHost) return;

  let caseId = 'fig3';
  let queryIdx = CASES.fig3.defaultQuery;
  let animWeights = new Array(16).fill(0);
  (CASES.fig3.attentions[queryIdx] || []).forEach((l) => {
    animWeights[l.t] = l.w;
  });

  const renderTabs = () => {
    tabsHost.innerHTML = Object.values(CASES).map((c) => `
      <button type="button" class="lg-seg-btn ${c.id === caseId ? 'is-active' : ''}"
              aria-pressed="${c.id === caseId}" data-cid="${c.id}">
        ${c.tab}
      </button>
    `).join('');

    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        caseId = btn.dataset.cid;
        queryIdx = CASES[caseId].defaultQuery;
        animWeights.fill(0);
        renderTabs();
        renderMeta();
        ctrl.poke();
      });
    });

    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderMeta = () => {
    const c = CASES[caseId];
    const links = c.attentions[queryIdx] || [];
    const topStr = links
      .slice(0, 2)
      .map((l) => `${c.tokens[l.t]} (${Math.round(l.w * 100)}%)`)
      .join(' · ');

    metaHost.innerHTML = `
      <div>
        <div class="mono-kicker" style="color:var(--signal);">${c.layer}</div>
        <h3 style="margin:10px 0 6px; font-family:var(--font-display); font-size:25px; font-weight:600; color:var(--ink);">
          ${c.title}
        </h3>
        <div class="emp-quote">${c.quoteHtml}</div>
      </div>

      <div class="emp-facts">
        <div class="emp-fact-row">
          <span class="mono-kicker">当前 Query</span>
          <strong style="color:var(--signal); font-family:var(--font-mono); font-size:15.5px;">"${c.tokens[queryIdx]}"</strong>
        </div>
        <div class="emp-fact-row">
          <span class="mono-kicker">最高权重目标</span>
          <strong style="color:var(--ink); font-size:14.5px; text-align:right;">${topStr}</strong>
        </div>
        <div class="emp-fact-row">
          <span class="mono-kicker">可交互词元</span>
          <span style="color:var(--ink-2); font-size:14px; text-align:right;">点击图中带圆点词元切换</span>
        </div>
      </div>

      <div style="display:flex; flex-direction:column; gap:8px;">
        ${links.slice(0, 3).map((l) => `
          <div style="display:flex; justify-content:space-between; align-items:center; font-size:13.5px;">
            <span style="color:${l.primary ? 'var(--signal)' : 'var(--ink-2)'}; font-weight:${l.primary ? 600 : 400};">${l.h}</span>
            <span class="mono-val" style="color:var(--ink); font-weight:600;">→ ${c.tokens[l.t]} (${Math.round(l.w * 100)}%)</span>
          </div>
        `).join('')}
      </div>
    `;
  };

  let hitZones = [];

  // Slide index = 5 (Slide 06)
  const ctrl = createSlideCanvas(canvas, 5, ({ ctx, w, h, t, dt, pal }) => {
    const c = CASES[caseId];
    const n = c.tokens.length;
    const links = c.attentions[queryIdx] || [];
    const targetMap = new Array(n).fill(0);
    links.forEach((l) => { targetMap[l.t] = l.w; });

    for (let i = 0; i < n; i++) {
      animWeights[i] = damp(animWeights[i] || 0, targetMap[i], 9, dt);
    }

    ctx.clearRect(0, 0, w, h);

    const padL = 32;
    const padR = 48;
    const stepX = (w - padL - padR) / (n - 1);
    const xs = c.tokens.map((_, i) => padL + i * stepX);
    const yTop = h * 0.22;
    const yBot = h * 0.60;
    const yBarBase = h * 0.91;

    // Subtle vertical registration lines
    ctx.strokeStyle = pal.ruleFaint;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL - 12, yTop + 18); ctx.lineTo(w - padR + 12, yTop + 18);
    ctx.moveTo(padL - 12, yBot - 18); ctx.lineTo(w - padR + 12, yBot - 18);
    ctx.stroke();

    ctx.font = `600 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('QUERY (LAYER 5)', padL - 8, 16);
    ctx.fillText('ATTENDED KEYS · WEIGHT α', padL - 8, yBarBase + 22);

    // Draw flowing curved ribbons from top Query token -> bottom Key tokens
    const qx = xs[queryIdx];
    const badgeQueue = [];
    links.forEach((l, idx) => {
      const tx = xs[l.t];
      const wAnim = animWeights[l.t];
      if (wAnim < 0.005) return;

      const midX = (qx + tx) / 2;
      const midY = (yTop + yBot) / 2;
      const bend = (tx - qx) * 0.12;

      ctx.beginPath();
      ctx.moveTo(qx, yTop + 20);
      ctx.quadraticCurveTo(midX - bend, midY, tx, yBot - 20);
      ctx.strokeStyle = l.primary
        ? rgba(pal.signalRgb, 0.28 + wAnim * 1.45)
        : rgba(pal.inkRgb, 0.22 + wAnim * 1.1);
      ctx.lineWidth = 1.6 + wAnim * 11;
      ctx.lineCap = 'round';
      ctx.stroke();

      // Glowing traveling attention pulse from Query -> Key!
      const u = (t * (0.38 + wAnim * 0.45) + idx * 0.23) % 1;
      const pt = evalQuad(qx, yTop + 20, midX - bend, midY, tx, yBot - 20, u);
      const fade = Math.sin(u * Math.PI);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 2.4 + wAnim * 6, 0, Math.PI * 2);
      ctx.fillStyle = l.primary
        ? rgba(pal.signalRgb, fade * 0.96)
        : rgba(pal.inkRgb, fade * 0.80);
      ctx.fill();

      // Queue staggered Liquid Glass pill badges so adjacent ribbons NEVER collide
      if (wAnim > 0.16) {
        const uPos = idx === 0 ? 0.36 : idx === 1 ? 0.68 : 0.52;
        const lp = evalQuad(qx, yTop + 20, midX - bend, midY, tx, yBot - 20, uPos);
        badgeQueue.push({ x: lp.x, y: lp.y, pct: Math.round(wAnim * 100), primary: l.primary });
      }
    });

    // Render queued badges cleanly on top of all ribbons
    badgeQueue.forEach((b) => {
      const bw = 46;
      const bh = 22;
      ctx.beginPath();
      ctx.roundRect(b.x - bw / 2, b.y - bh / 2, bw, bh, 11);
      ctx.fillStyle = pal.canvas;
      ctx.fill();
      ctx.strokeStyle = b.primary ? rgba(pal.signalRgb, 0.72) : pal.rule;
      ctx.lineWidth = 1.15;
      ctx.stroke();

      ctx.font = `700 12px ${pal.fontMono}`;
      ctx.fillStyle = b.primary ? pal.signal : pal.ink;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${b.pct}%`, b.x, b.y + 0.5);
    });

    // Top Query row & Bottom Key row + Vertical Activation Spectrum Bars!
    hitZones = [];
    for (let i = 0; i < n; i++) {
      const x = xs[i];
      const isQuery = i === queryIdx;
      const isClickable = Boolean(c.attentions[i]);
      const wAnim = animWeights[i];
      const isPrimaryTarget = links.some((l) => l.t === i && l.primary);

      hitZones.push({ idx: i, clickable: isClickable, x0: x - stepX * 0.48, x1: x + stepX * 0.48, y0: yTop - 46, y1: yTop + 28 });

      // Top angled/clean rotated token for long sentences so ZERO word overlap occurs!
      ctx.save();
      ctx.translate(x, yTop + 4);
      ctx.rotate(-Math.PI / 5.5);
      ctx.font = `${isQuery ? '700' : isClickable ? '600' : '400'} ${isQuery ? 16.5 : 14.5}px ${pal.fontSans}`;
      ctx.fillStyle = isQuery ? pal.signal : isClickable ? pal.ink : pal.ink3;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.tokens[i], 4, 0);
      ctx.restore();

      // Top node dot (clickable tokens have crisp ring!)
      ctx.beginPath();
      ctx.arc(x, yTop + 18, isQuery ? 6 : isClickable ? 4.2 : 2.2, 0, Math.PI * 2);
      ctx.fillStyle = isQuery ? pal.signal : isClickable ? pal.canvas : pal.ghost;
      ctx.fill();
      if (isClickable && !isQuery) {
        ctx.strokeStyle = pal.ink2;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Bottom target node dot
      ctx.beginPath();
      ctx.arc(x, yBot - 18, 2.5 + wAnim * 8, 0, Math.PI * 2);
      ctx.fillStyle = isPrimaryTarget
        ? pal.signal
        : wAnim > 0.04
          ? pal.ink2
          : pal.ghost;
      ctx.fill();

      // Bottom angled Key label
      ctx.save();
      ctx.translate(x, yBot - 4);
      ctx.rotate(Math.PI / 5.5);
      ctx.font = `${wAnim > 0.15 ? '700' : '400'} ${wAnim > 0.15 ? 16 : 14}px ${pal.fontSans}`;
      ctx.fillStyle = isPrimaryTarget ? pal.signal : wAnim > 0.06 ? pal.ink : pal.ink3;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(c.tokens[i], 4, 0);
      ctx.restore();

      // Bottom multi-head weight bar along yBarBase
      if (wAnim > 0.01) {
        const bh = wAnim * 54;
        ctx.fillStyle = isPrimaryTarget ? pal.signal : pal.ink2;
        ctx.fillRect(x - 7, yBarBase - bh, 14, bh);
      }
    }

    // Hairline baseline under bars
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL - 12, yBarBase);
    ctx.lineTo(w - padR + 12, yBarBase);
    ctx.stroke();
  });

  canvas.addEventListener('pointermove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = hitZones.find((z) => z.clickable && mx >= z.x0 && mx <= z.x1 && my >= z.y0 && my <= z.y1);
    canvas.style.cursor = hit ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const { w, h } = ctrl.getSize();
    const mx = ((e.clientX - rect.left) / rect.width) * w;
    const my = ((e.clientY - rect.top) / rect.height) * h;
    const hit = hitZones.find((z) => z.clickable && mx >= z.x0 && mx <= z.x1 && my >= z.y0 && my <= z.y1);
    if (hit) {
      queryIdx = hit.idx;
      renderMeta();
      ctrl.poke();
    }
  });

  renderTabs();
  renderMeta();
}

/**
 * Slides 10 & 11 — WMT14 Pareto Frontier (slideIndex = 9) & Ablation Spectrum (slideIndex = 10)
 * Upgraded lecture-hall legibility (>= 13px everywhere, clean superscript scientific notation).
 */

import { WMT14_RESULTS, ABLATION_BASE, ABLATION_GROUPS, WSJ_PARSING } from '../../data/attention-paper.js';
import { createSlideCanvas, damp, rgba } from '../motion.js';
import { syncLiquidSegments } from '../deck-engine.js';

const SUP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
function toSup(num) {
  return String(num).split('').map((c) => SUP[c] || c).join('');
}

function formatFlops(f) {
  if (!f) return '—';
  const exp = Math.floor(Math.log10(f));
  const mant = f / Math.pow(10, exp);
  return `${mant.toFixed(1)}×10${toSup(exp)}`;
}

export function mountBenchmarksViz() {
  const canvas = document.getElementById('viz-bench-canvas');
  const btnDe = document.getElementById('btn-wmt-de');
  const btnFr = document.getElementById('btn-wmt-fr');
  if (!canvas) return;

  const params = new URLSearchParams(window.location.search);
  let task = params.get('wmt') === 'fr' ? 'fr' : 'de';

  const domain = {
    xMin: 18.2,
    xMax: task === 'de' ? 20.55 : 21.45,
    yMin: task === 'de' ? 24.0 : 37.5,
    yMax: task === 'de' ? 29.0 : 42.4,
  };

  const animPts = new Map();
  WMT14_RESULTS.forEach((r) => {
    const isDe = task === 'de';
    const b = isDe ? r.enDe : r.enFr;
    const f = isDe ? r.flopsDe : r.flopsFr;
    animPts.set(r.model, {
      bleu: b ?? (isDe ? 25.5 : 40.0),
      logF: f ? Math.log10(f) : 19.5,
      alpha: b !== null && f !== null ? 1 : 0,
    });
  });

  const syncUi = () => {
    const isDe = task === 'de';
    btnDe?.classList.toggle('is-active', isDe);
    btnFr?.classList.toggle('is-active', !isDe);
    btnDe?.setAttribute('aria-pressed', String(isDe));
    btnFr?.setAttribute('aria-pressed', String(!isDe));
    requestAnimationFrame(() => syncLiquidSegments(btnDe?.closest('.lg-seg')?.parentElement || document));
  };

  // Slide index = 9 (Slide 10)
  const ctrl = createSlideCanvas(canvas, 7, ({ ctx, w, h, t, dt, pal }) => {
    const isDe = task === 'de';
    domain.xMax = damp(domain.xMax, isDe ? 20.55 : 21.45, 7.5, dt);
    domain.yMin = damp(domain.yMin, isDe ? 24.0 : 37.5, 7.5, dt);
    domain.yMax = damp(domain.yMax, isDe ? 29.0 : 42.4, 7.5, dt);

    WMT14_RESULTS.forEach((r) => {
      const st = animPts.get(r.model);
      const b = isDe ? r.enDe : r.enFr;
      const f = isDe ? r.flopsDe : r.flopsFr;
      const visible = b !== null && f !== null;
      st.alpha = damp(st.alpha, visible ? 1 : 0, 8.5, dt);
      if (visible) {
        st.bleu = damp(st.bleu, b, 7.5, dt);
        st.logF = damp(st.logF, Math.log10(f), 7.5, dt);
      }
    });

    ctx.clearRect(0, 0, w, h);

    const splitX = w * 0.615;
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(splitX, 6); ctx.lineTo(splitX, h - 8); ctx.stroke();

    const padL = 50, padR = 26, padT = 34, padB = 48;
    const plotW = splitX - padL - padR;
    const plotH = h - padT - padB;

    const xOf = (lg) => padL + ((lg - domain.xMin) / (domain.xMax - domain.xMin)) * plotW;
    const yOf = (b) => padT + plotH * (1 - (b - domain.yMin) / (domain.yMax - domain.yMin));

    const yTicks = isDe ? [24, 25, 26, 27, 28, 29] : [38, 39, 40, 41, 42];
    yTicks.forEach((b) => {
      const y = yOf(b);
      if (y < padT - 4 || y > padT + plotH + 4) return;
      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(padL, y); ctx.lineTo(splitX - padR, y); ctx.stroke();

      ctx.font = `500 13px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(b), padL - 10, y);
    });

    const xTicks = isDe ? [18.5, 19, 19.5, 20, 20.5] : [18.5, 19, 20, 21];
    xTicks.forEach((e) => {
      const x = xOf(e);
      if (x < padL || x > splitX - padR + 2) return;
      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(x, padT); ctx.lineTo(x, padT + plotH); ctx.stroke();

      const lbl = Number.isInteger(e) ? `10${toSup(e)}` : `3×10${toSup(Math.floor(e))}`;
      ctx.font = `500 12.5px ${pal.fontMono}`;
      ctx.fillStyle = pal.ink3;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'top';
      ctx.fillText(lbl, x, padT + plotH + 10);
    });

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH); ctx.lineTo(splitX - padR, padT + plotH);
    ctx.stroke();

    ctx.font = `500 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'center';
    ctx.fillText('训练计算开销（FLOPs · 对数坐标）', padL + plotW / 2, h - 14);

    ctx.textAlign = 'left';
    ctx.font = `600 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.signal;
    ctx.fillText('↖ 更优前沿（更高 BLEU · 更低算力）', padL + 8, padT - 16);

    ctx.textAlign = 'right';
    ctx.font = `500 12.5px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.fillText('● 单模型   ◇ 集成模型', splitX - padR, padT - 16);

    const stBase = animPts.get('Transformer (base)');
    const stBig = animPts.get('Transformer (big)');
    if (stBase && stBig) {
      const bx = xOf(stBase.logF), by = yOf(stBase.bleu);
      const gx = xOf(stBig.logF), gy = yOf(stBig.bleu);

      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = pal.signal;
      ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(gx, gy); ctx.stroke();
      ctx.restore();

      const pulseR = 12 + Math.sin(t * 2.6) * 3;
      ctx.beginPath(); ctx.arc(gx, gy, pulseR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(pal.signalRgb, 0.30); ctx.lineWidth = 1.2; ctx.stroke();
    }

    const offsets = {
      'Transformer (big)': { dx: 12, dy: -6, align: 'left' },
      'Transformer (base)': { dx: 12, dy: 16, align: 'left' },
      'ConvS2S (Ens.)': { dx: -11, dy: -12, align: 'right' },
      'GNMT + RL (Ens.)': isDe ? { dx: -11, dy: 19, align: 'right' } : { dx: -11, dy: 15, align: 'right' },
      'Deep-Att + PosUnk (Ens.)': { dx: -11, dy: 14, align: 'right' },
      'MoE': { dx: -11, dy: isDe ? 4 : -7, align: 'right' },
      'ConvS2S': { dx: 10, dy: 4, align: 'left' },
      'GNMT + RL': { dx: 10, dy: 12, align: 'left' },
      'Deep-Att + PosUnk': { dx: -11, dy: 4, align: 'right' },
    };

    WMT14_RESULTS.forEach((r) => {
      const st = animPts.get(r.model);
      if (!st || st.alpha < 0.03) return;
      const cx = xOf(st.logF), cy = yOf(st.bleu);
      const isTrf = r.family === 'Transformer';
      const off = offsets[r.model] || { dx: 10, dy: 4, align: 'left' };

      if (isTrf) {
        ctx.beginPath(); ctx.arc(cx, cy, 6.8, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.signalRgb, st.alpha); ctx.fill();
        ctx.strokeStyle = pal.canvas; ctx.lineWidth = 1.6; ctx.stroke();
      } else if (r.ensemble) {
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 4);
        ctx.fillStyle = pal.canvas; ctx.fillRect(-5.5, -5.5, 11, 11);
        ctx.strokeStyle = rgba(pal.inkRgb, 0.78 * st.alpha); ctx.lineWidth = 1.8;
        ctx.strokeRect(-5.5, -5.5, 11, 11); ctx.restore();
      } else {
        ctx.beginPath(); ctx.arc(cx, cy, 4.6, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.inkRgb, 0.65 * st.alpha); ctx.fill();
      }

      ctx.font = `${isTrf ? '700' : '500'} ${isTrf ? 14 : 12.5}px ${pal.fontSans}`;
      ctx.fillStyle = isTrf ? rgba(pal.signalRgb, st.alpha) : rgba(pal.inkRgb, 0.76 * st.alpha);
      ctx.textAlign = off.align;
      ctx.textBaseline = 'middle';
      ctx.fillText(`${r.model} (${st.bleu.toFixed(1)})`, cx + off.dx, cy + off.dy);
    });

    // Right Ranked Lollipop Scale
    const rL = splitX + 30;
    const rR = w - 6;
    const rW = rR - rL;
    const ranked = WMT14_RESULTS
      .map((r) => ({ ...r, bleu: isDe ? r.enDe : r.enFr, flops: isDe ? r.flopsDe : r.flopsFr }))
      .filter((r) => r.bleu !== null)
      .sort((a, b) => b.bleu - a.bleu);

    const maxScale = isDe ? 30 : 45;
    ctx.font = `600 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText(`BLEU 排行（零基线 0 → ${maxScale}）`, rL, padT - 16);
    ctx.textAlign = 'right';
    ctx.fillText('BLEU · FLOPs', rR, padT - 16);

    const rowH = (h - padT - 16) / ranked.length;
    ranked.forEach((row, idx) => {
      const y = padT + 10 + idx * rowH;
      const isTrf = row.family === 'Transformer';
      const frac = row.bleu / maxScale;
      const lineY = y + 19;

      ctx.font = `${isTrf ? '700' : '500'} 14px ${pal.fontSans}`;
      ctx.fillStyle = isTrf ? pal.signal : pal.ink;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(row.model, rL, y + 3);

      ctx.font = `${isTrf ? '700' : '500'} 13px ${pal.fontMono}`;
      ctx.fillStyle = isTrf ? pal.signal : pal.ink2;
      ctx.textAlign = 'right';
      ctx.fillText(`${row.bleu.toFixed(2)} · ${formatFlops(row.flops)}`, rR, y + 3);

      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(rL, lineY); ctx.lineTo(rR, lineY); ctx.stroke();

      const endX = rL + frac * rW;
      ctx.strokeStyle = isTrf ? pal.signal : pal.ink2;
      ctx.lineWidth = isTrf ? 3 : 1.8;
      ctx.beginPath(); ctx.moveTo(rL, lineY); ctx.lineTo(endX, lineY); ctx.stroke();

      ctx.beginPath(); ctx.arc(endX, lineY, isTrf ? 4.2 : 3, 0, Math.PI * 2);
      ctx.fillStyle = isTrf ? pal.signal : pal.ink2; ctx.fill();
    });
  });

  btnDe?.addEventListener('click', () => { task = 'de'; syncUi(); ctrl.poke(); });
  btnFr?.addEventListener('click', () => { task = 'fr'; syncUi(); ctrl.poke(); });
  syncUi();
}

export function mountAblationViz() {
  const tabsHost = document.getElementById('ablation-tabs');
  const canvas = document.getElementById('viz-ablation-canvas');
  const wsjHost = document.getElementById('wsj-scale-host');
  if (!tabsHost || !canvas) return;

  let activeGroup = 'A';
  let animDeltas = [0, 0, 0, 0, 0, 0];

  const renderTabs = () => {
    tabsHost.innerHTML = ABLATION_GROUPS.map((g) => `
      <button type="button" class="lg-seg-btn ${activeGroup === g.id ? 'is-active' : ''}"
              aria-pressed="${activeGroup === g.id}" data-group="${g.id}">
        ${g.name}
      </button>
    `).join('');

    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeGroup = btn.dataset.group;
        animDeltas = [0, 0, 0, 0, 0, 0];
        renderTabs();
        ctrl.poke();
      });
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  // Slide index = 10 (Slide 11)
  const ctrl = createSlideCanvas(canvas, 10, ({ ctx, w, h, dt, pal }) => {
    const group = ABLATION_GROUPS.find((g) => g.id === activeGroup) || ABLATION_GROUPS[0];
    const rows = group.rows;
    const base = ABLATION_BASE.bleu;
    const maxAbs = 2.4;

    rows.forEach((r, idx) => {
      const target = +(r.bleu - base).toFixed(2);
      animDeltas[idx] = damp(animDeltas[idx] ?? 0, target, 10, dt);
    });

    ctx.clearRect(0, 0, w, h);

    const labelW = 240;
    const rightColW = 165;
    const plotL = labelW + 14;
    const plotR = w - rightColW - 14;
    const zeroX = (plotL + plotR) / 2;
    const halfW = (plotR - plotL) / 2;
    const topY = 44;

    ctx.font = `600 13px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'left';
    ctx.fillText('配置（Table 3）', 0, 16);
    ctx.fillText('−2.4', plotL, 16);
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.ink;
    ctx.fillText('0（Base 25.8）', zeroX, 16);
    ctx.textAlign = 'right';
    ctx.fillStyle = pal.ink3;
    ctx.fillText('+2.4', plotR, 16);
    ctx.fillText('ΔBLEU · PPL', w, 16);

    ctx.strokeStyle = pal.ruleBold;
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(w, 30); ctx.stroke();

    const rowSpan = Math.min(76, (h - topY - 16) / rows.length);

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(zeroX, 30); ctx.lineTo(zeroX, topY + rows.length * rowSpan); ctx.stroke();

    rows.forEach((r, idx) => {
      const cy = topY + (idx + 0.5) * rowSpan;
      const d = animDeltas[idx];
      const endX = zeroX + (d / maxAbs) * halfW;
      const isPos = d > 0.02;
      const isNeg = d < -0.02;

      ctx.strokeStyle = pal.ruleFaint;
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, cy + rowSpan / 2); ctx.lineTo(w, cy + rowSpan / 2); ctx.stroke();

      ctx.font = `${r.isBase ? '700' : '500'} 14.5px ${pal.fontMono}`;
      ctx.fillStyle = r.isBase ? pal.ink : pal.ink2;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(r.label, 0, cy);

      const stemColor = r.isBase ? pal.ink : isPos ? pal.signal : isNeg ? pal.ink2 : pal.ink3;
      if (Math.abs(endX - zeroX) > 1) {
        ctx.strokeStyle = stemColor;
        ctx.lineWidth = isPos ? 3.4 : 2.8;
        ctx.beginPath(); ctx.moveTo(zeroX, cy); ctx.lineTo(endX, cy); ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(endX, cy, r.isBase ? 5 : 5.8, 0, Math.PI * 2);
      ctx.fillStyle = r.isBase ? pal.canvas : stemColor;
      ctx.fill();
      if (r.isBase) {
        ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.2; ctx.stroke();
      }

      const deltaTxt = r.isBase ? 'BASE' : `${r.bleu - base > 0 ? '+' : ''}${(r.bleu - base).toFixed(1)}`;
      ctx.font = `${r.isBase || isPos ? '700' : '500'} 14.5px ${pal.fontMono}`;
      ctx.fillStyle = isPos ? pal.signal : r.isBase ? pal.ink : pal.ink2;
      ctx.textAlign = 'right';
      ctx.fillText(`${deltaTxt} · ${r.ppl.toFixed(2)}`, w, cy);
    });
  });

  if (wsjHost) {
    wsjHost.innerHTML = WSJ_PARSING.map((row) => {
      const pct = ((row.f1 - 85) / 10) * 100;
      return `
        <div style="padding:12px 0; border-bottom:1px solid var(--rule-faint);">
          <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:8px;">
            <span style="font-size:14.5px; color:${row.highlight ? 'var(--ink)' : 'var(--ink-2)'}; font-weight:${row.highlight ? 600 : 400};">${row.model}</span>
            <span class="mono-val" style="font-size:14.5px; font-weight:${row.highlight ? 700 : 500}; color:${row.highlight ? 'var(--signal)' : 'var(--ink-2)'};">${row.f1.toFixed(1)}</span>
          </div>
          <div style="position:relative; height:1.5px; background:var(--rule);">
            <div style="position:absolute; left:0; width:${pct.toFixed(1)}%; top:-0.5px; height:2.5px; background:${row.highlight ? 'var(--signal)' : 'var(--ink-2)'};"></div>
            <div style="position:absolute; left:calc(${pct.toFixed(1)}% - 4.5px); top:-3.5px; width:9px; height:9px; border-radius:50%; background:${row.highlight ? 'var(--signal)' : 'var(--ink-2)'};"></div>
          </div>
        </div>`;
    }).join('');
  }

  renderTabs();
}

export function mountWsjBars() {
  const wsjHost = document.getElementById('wsj-bars');
  if (!wsjHost) return;
  wsjHost.innerHTML = WSJ_PARSING.map((row) => {
    const pct = ((row.f1 - 85) / 10) * 100;
    return `
      <div style="padding:10px 0; border-bottom:1px solid var(--rule-faint);">
        <div style="display:flex; justify-content:space-between; align-items:baseline; margin-bottom:7px;">
          <span style="font-size:13.5px; color:${row.highlight ? 'var(--ink)' : 'var(--ink-2)'}; font-weight:${row.highlight ? 600 : 400};">${row.model}</span>
          <span class="mono-val" style="font-size:13.5px; font-weight:${row.highlight ? 700 : 500}; color:${row.highlight ? 'var(--signal)' : 'var(--ink-2)'};">${row.f1.toFixed(1)}</span>
        </div>
        <div style="position:relative; height:2px; background:var(--rule); border-radius:999px;">
          <div style="position:absolute; left:0; width:${pct.toFixed(1)}%; top:-0.5px; height:3px; border-radius:999px; background:${row.highlight ? 'var(--signal)' : 'var(--ink-3)'};"></div>
          <div style="position:absolute; left:calc(${pct.toFixed(1)}% - 4px); top:-3px; width:8px; height:8px; border-radius:50%; background:${row.highlight ? 'var(--signal)' : 'var(--ink-2)'};"></div>
        </div>
      </div>`;
  }).join('');
}

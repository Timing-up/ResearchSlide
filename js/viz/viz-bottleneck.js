/**
 * Slide 02 — Sequential Decay (RNN) vs Instant Global Field (Self-Attention)
 * Upgraded lecture-hall legibility floor (>= 13px everywhere).
 */

import { createSlideCanvas, rgba } from '../motion.js';

const TOKENS = ['The', 'animal', 'crossed', 'the', 'wide', 'street'];
const N = TOKENS.length;

export function mountBottleneckViz() {
  const canvas = document.getElementById('viz-bottleneck-canvas');
  const btnMode = document.getElementById('btn-bneck-toggle');
  const btnStep = document.getElementById('btn-bneck-step');
  const clockReadout = document.getElementById('bneck-clock');
  if (!canvas) return;

  let isPlaying = true;
  let simTime = 5.4;
  const CYCLE = 7.2;

  const syncButtons = () => {
    if (btnMode) {
      btnMode.textContent = isPlaying ? '❚❚ 暂停' : '▶ 播放';
      btnMode.classList.toggle('is-active', isPlaying);
    }
  };

  const ctrl = createSlideCanvas(canvas, 2, ({ ctx, w, h, dt, pal }) => {
    if (isPlaying) simTime = (simTime + dt * 1.15) % CYCLE;

    const hopProgress = Math.min(N - 1, Math.max(0, simTime));
    const currentStep = Math.min(N, Math.floor(hopProgress) + 1);
    if (clockReadout) clockReadout.textContent = `时间步 t = ${currentStep} / ${N}`;

    ctx.clearRect(0, 0, w, h);

    const midX = w / 2;
    const padX = 50;

    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, 8);
    ctx.lineTo(midX, h - 10);
    ctx.stroke();

    // =====================================================================
    // LEFT — RECURRENT CHAIN
    // =====================================================================
    const lx0 = padX;
    const lx1 = midX - padX;
    const lxs = TOKENS.map((_, i) => lx0 + (i / (N - 1)) * (lx1 - lx0));
    const yHidden = h * 0.37;
    const yToken = h * 0.57;
    const yOscTop = h * 0.70;
    const yOscBot = h * 0.91;

    ctx.font = `600 22px ${pal.fontDisplay}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('Recurrence（RNN / LSTM）', lx0 - 16, 32);

    ctx.font = `500 13.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'right';
    ctx.fillText('串行 O(n) · 路径 O(n)', lx1 + 16, 31);

    for (let i = 0; i < N - 1; i++) {
      const segProgress = Math.max(0, Math.min(1, hopProgress - i));
      const xA = lxs[i] + 24;
      const xB = lxs[i + 1] - 24;
      const amp = Math.exp(-0.42 * (i + segProgress));

      ctx.strokeStyle = segProgress > 0 ? rgba(pal.inkRgb, 0.28 + amp * 0.65) : pal.ruleFaint;
      ctx.lineWidth = segProgress > 0 ? 2 : 1.1;
      ctx.beginPath();
      ctx.moveTo(xA, yHidden);
      ctx.lineTo(xB, yHidden);
      ctx.stroke();

      ctx.fillStyle = segProgress > 0 ? pal.ink2 : pal.ghost;
      ctx.beginPath();
      ctx.moveTo(xB, yHidden);
      ctx.lineTo(xB - 7, yHidden - 4);
      ctx.lineTo(xB - 7, yHidden + 4);
      ctx.closePath();
      ctx.fill();

      if (segProgress > 0 && segProgress < 1) {
        const px = xA + (xB - xA) * segProgress;
        ctx.beginPath();
        ctx.arc(px, yHidden, 3.5 + amp * 7, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.inkRgb, 0.25 + amp * 0.75);
        ctx.fill();
      }
    }

    if (hopProgress > 1) {
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = rgba(pal.inkRgb, 0.34);
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(lxs[0], yHidden - 28);
      ctx.quadraticCurveTo((lxs[0] + lxs[N - 1]) / 2, yHidden - 108, lxs[N - 1], yHidden - 28);
      ctx.stroke();
      ctx.restore();

      ctx.font = `600 13px ${pal.fontSans}`;
      ctx.fillStyle = pal.ink2;
      ctx.textAlign = 'center';
      ctx.fillText('5 步串行传递 · 首词信号衰减至 12%', (lxs[0] + lxs[N - 1]) / 2, yHidden - 78);
    }

    for (let i = 0; i < N; i++) {
      const reached = hopProgress >= i - 0.01;
      const amp = Math.exp(-0.42 * i);
      const isHead = Math.abs(hopProgress - i) < 0.55;

      ctx.strokeStyle = reached ? pal.rule : pal.ruleFaint;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(lxs[i], yToken - 20);
      ctx.lineTo(lxs[i], yHidden + 23);
      ctx.stroke();

      const r = 20;
      ctx.beginPath();
      ctx.arc(lxs[i], yHidden, r, 0, Math.PI * 2);
      ctx.fillStyle = pal.canvas;
      ctx.fill();
      ctx.strokeStyle = reached ? pal.ink : pal.ghost;
      ctx.lineWidth = isHead ? 2 : 1.2;
      ctx.stroke();

      if (reached) {
        ctx.beginPath();
        ctx.arc(lxs[i], yHidden, r * Math.sqrt(amp) * 0.88, 0, Math.PI * 2);
        ctx.fillStyle = rgba(pal.inkRgb, 0.16 + amp * 0.72);
        ctx.fill();
      }

      ctx.font = `600 13px ${pal.fontMono}`;
      ctx.fillStyle = reached ? pal.ink2 : pal.ghost;
      ctx.textAlign = 'center';
      ctx.fillText(`t=${i + 1}`, lxs[i], yHidden - 30);

      ctx.font = `500 17px ${pal.fontSerif}`;
      ctx.fillStyle = reached ? pal.ink : pal.ink3;
      ctx.fillText(TOKENS[i], lxs[i], yToken + 4);
    }

    // Left Oscilloscope
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(lx0 - 12, yOscBot);
    ctx.lineTo(lx1 + 12, yOscBot);
    ctx.moveTo(lx0 - 12, yOscTop);
    ctx.lineTo(lx0 - 12, yOscBot);
    ctx.stroke();

    ctx.font = `500 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.ink2;
    ctx.textAlign = 'left';
    ctx.fillText('首词信号留存率', lx0 - 2, yOscTop - 8);
    ctx.font = `500 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText('1.0', lx0 - 18, yOscTop + 5);
    ctx.fillText('0.0', lx0 - 18, yOscBot + 3);

    ctx.beginPath();
    for (let s = 0; s <= 60; s++) {
      const u = (s / 60) * hopProgress;
      const x = lx0 + (u / (N - 1)) * (lx1 - lx0);
      const y = yOscBot - Math.exp(-0.42 * u) * (yOscBot - yOscTop);
      if (s === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 2.4;
    ctx.stroke();

    const curLX = lx0 + (hopProgress / (N - 1)) * (lx1 - lx0);
    const curAmp = Math.exp(-0.42 * hopProgress);
    const curLY = yOscBot - curAmp * (yOscBot - yOscTop);
    ctx.beginPath();
    ctx.arc(curLX, curLY, 4.8, 0, Math.PI * 2);
    ctx.fillStyle = pal.ink;
    ctx.fill();

    ctx.font = `600 14px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.fillText(`${Math.round(curAmp * 100)}%`, Math.min(lx1 - 36, curLX + 10), curLY - 8);

    // =====================================================================
    // RIGHT — SELF-ATTENTION
    // =====================================================================
    const rx0 = midX + padX;
    const rx1 = w - padX;
    const rxs = TOKENS.map((_, i) => rx0 + (i / (N - 1)) * (rx1 - rx0));
    const yTopNode = h * 0.29;
    const trfProgress = Math.min(1, hopProgress / 0.85);

    ctx.font = `600 22px ${pal.fontDisplay}`;
    ctx.fillStyle = pal.ink;
    ctx.textAlign = 'left';
    ctx.fillText('Self-Attention（Transformer）', rx0 - 16, 32);

    ctx.font = `600 13.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'right';
    ctx.fillText('并行 O(1) · 路径 O(1)', rx1 + 16, 31);

    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const isSpan = (i === 0 && j === N - 1) || (i === N - 1 && j === 0);
        const x1 = rxs[i], y1 = yToken - 20;
        const x2 = rxs[j], y2 = yTopNode + 21;
        const xe = x1 + (x2 - x1) * trfProgress;
        const ye = y1 + (y2 - y1) * trfProgress;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(xe, ye);
        if (isSpan) {
          ctx.strokeStyle = rgba(pal.signalRgb, 0.28 + trfProgress * 0.72);
          ctx.lineWidth = 2.4;
        } else {
          ctx.strokeStyle = rgba(pal.inkRgb, 0.05 + trfProgress * 0.10);
          ctx.lineWidth = 0.9;
        }
        ctx.stroke();

        if (isSpan && trfProgress >= 1) {
          const u = (simTime * 0.55) % 1;
          ctx.beginPath();
          ctx.arc(x1 + (x2 - x1) * u, y1 + (y2 - y1) * u, 3.6, 0, Math.PI * 2);
          ctx.fillStyle = pal.signal;
          ctx.fill();
        }
      }
    }

    if (trfProgress > 0.7) {
      ctx.font = `600 13px ${pal.fontSans}`;
      ctx.fillStyle = pal.signal;
      ctx.textAlign = 'center';
      ctx.fillText('一步直连 · t = 1 同步计算全部词对', (rxs[0] + rxs[N - 1]) / 2, yTopNode - 46);
    }

    for (let i = 0; i < N; i++) {
      const isEnd = i === 0 || i === N - 1;
      const r = 19;
      ctx.beginPath();
      ctx.arc(rxs[i], yTopNode, r, 0, Math.PI * 2);
      ctx.fillStyle = pal.canvas;
      ctx.fill();
      ctx.strokeStyle = isEnd ? pal.signal : pal.ink;
      ctx.lineWidth = isEnd ? 2 : 1.2;
      ctx.stroke();

      if (trfProgress > 0.1) {
        const pulse = trfProgress >= 1 ? 0.85 + Math.sin(simTime * 3 + i) * 0.04 : trfProgress * 0.85;
        ctx.beginPath();
        ctx.arc(rxs[i], yTopNode, r * pulse, 0, Math.PI * 2);
        ctx.fillStyle = isEnd ? rgba(pal.signalRgb, 0.88) : rgba(pal.inkRgb, 0.15);
        ctx.fill();
      }

      ctx.font = `600 13px ${pal.fontMono}`;
      ctx.fillStyle = isEnd ? pal.signal : pal.ink3;
      ctx.textAlign = 'center';
      ctx.fillText('t=1', rxs[i], yTopNode - 26);

      ctx.font = `500 17px ${pal.fontSerif}`;
      ctx.fillStyle = isEnd ? pal.signal : pal.ink;
      ctx.fillText(TOKENS[i], rxs[i], yToken + 4);
    }

    // Right Oscilloscope
    ctx.strokeStyle = pal.rule;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(rx0 - 12, yOscBot);
    ctx.lineTo(rx1 + 12, yOscBot);
    ctx.moveTo(rx0 - 12, yOscTop);
    ctx.lineTo(rx0 - 12, yOscBot);
    ctx.stroke();

    ctx.font = `600 13px ${pal.fontSans}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'left';
    ctx.fillText('远距词对直达保真度', rx0 - 2, yOscTop - 8);
    ctx.font = `500 12.5px ${pal.fontMono}`;
    ctx.fillStyle = pal.ink3;
    ctx.textAlign = 'right';
    ctx.fillText('1.0', rx0 - 18, yOscTop + 5);
    ctx.fillText('0.0', rx0 - 18, yOscBot + 3);

    const rCurX = rx0 + (hopProgress / (N - 1)) * (rx1 - rx0);
    ctx.beginPath();
    ctx.moveTo(rx0, yOscTop + 3);
    ctx.lineTo(Math.max(rx0 + 4, rCurX), yOscTop + 3);
    ctx.strokeStyle = pal.signal;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(Math.max(rx0 + 4, rCurX), yOscTop + 3, 5, 0, Math.PI * 2);
    ctx.fillStyle = pal.signal;
    ctx.fill();

    ctx.font = `600 14px ${pal.fontMono}`;
    ctx.fillStyle = pal.signal;
    ctx.textAlign = 'left';
    ctx.fillText('100%', Math.min(rx1 - 42, Math.max(rx0 + 12, rCurX + 10)), yOscTop + 22);
  });

  btnMode?.addEventListener('click', () => { isPlaying = !isPlaying; syncButtons(); ctrl.poke(); });
  btnStep?.addEventListener('click', () => {
    isPlaying = false;
    syncButtons();
    simTime = (Math.floor(simTime) + 1) % N;
    ctrl.poke();
  });
  syncButtons();
}

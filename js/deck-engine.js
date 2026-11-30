/**
 * ResearchSlide v4 — Modern Web Presentation Engine
 * Features:
 *   - Floating Vertical Navigation Rail (悬浮导览线条) with magnetic hover tooltips
 *   - Smooth vertical depth-glide transitions via Wheel/Trackpad, ↑/↓/←/→, Rail click, or Touch
 *   - Sliding Liquid Glass segmented pill thumbs (.lg-seg) + cursor specular shimmer
 *   - Speaker Notes drawer ('N'), Overview grid ('G'), Light/Dark Smoked Crystal ('T')
 */

export function syncLiquidSegments(root = document) {
  root.querySelectorAll('.lg-seg').forEach((seg) => {
    let thumb = seg.querySelector('.lg-seg-thumb');
    if (!thumb) {
      thumb = document.createElement('span');
      thumb.className = 'lg-seg-thumb';
      thumb.setAttribute('aria-hidden', 'true');
      seg.prepend(thumb);
    }
    const active = seg.querySelector('.lg-seg-btn.is-active, .lg-seg-btn[aria-pressed="true"]');
    if (!active) {
      thumb.style.opacity = '0';
      return;
    }
    // Use offsetLeft / offsetWidth (immune to parent stage CSS transform scale!)
    thumb.style.opacity = '1';
    thumb.style.width = `${active.offsetWidth}px`;
    thumb.style.transform = `translate3d(${active.offsetLeft - 4}px, 0, 0)`;
  });
}

export class ResearchDeck {
  constructor({ slidesMeta = [], onSlideChange = null } = {}) {
    this.slides = Array.from(document.querySelectorAll('.slide:not(.is-hidden)'));
    this.slidesMeta = slidesMeta;
    this.onSlideChange = onSlideChange;
    this.current = 0;
    this.notesOpen = false;
    this.overviewOpen = false;
    this.lastFocusTrigger = null;
    this.timerStart = Date.now();
    this.wheelLockUntil = 0;
    this.touchStartY = null;
    this.touchStartX = null;

    this.stageWrap = document.getElementById('stage-wrap');
    this.railTicksHost = document.getElementById('rail-ticks');
    this.railUpBtn = document.getElementById('rail-up');
    this.railDownBtn = document.getElementById('rail-down');
    this.railCounter = document.getElementById('rail-counter');

    this.notesBtn = document.getElementById('btn-notes');
    this.themeBtn = document.getElementById('btn-theme');
    this.overviewBtn = document.getElementById('btn-overview');
    this.fsBtn = document.getElementById('btn-fullscreen');

    this.notesDrawer = document.getElementById('notes-drawer');
    this.notesBody = document.getElementById('notes-body');
    this.notesSlideTag = document.getElementById('notes-slide-tag');
    this.notesClock = document.getElementById('notes-clock');

    this.overviewModal = document.getElementById('overview-modal');
    this.overviewGrid = document.getElementById('overview-grid');
    this.liveRegion = document.getElementById('deck-live');

    this.initTheme();
    this.buildFloatingRail();
    this.buildOverviewCards();
    this.bindEvents();
    this.bindGlassRefraction();
    this.fitStage();
    this.goTo(this.getInitialSlideFromHash(), { immediate: true });
    this.startTimer();

    // Sync all sliding Liquid Glass segmented thumbs once fonts/layout settle
    requestAnimationFrame(() => syncLiquidSegments(document));
    document.fonts?.ready?.then(() => syncLiquidSegments(document));
  }

  initTheme() {
    const params = new URLSearchParams(window.location.search);
    const qp = params.get('theme');
    const saved = localStorage.getItem('researchslide-theme');
    const stage = document.querySelector('.deck-stage');
    stage?.classList.add('is-instant');
    if (qp === 'dark' || qp === 'light') {
      document.documentElement.dataset.theme = qp;
    } else if (saved === 'dark' || saved === 'light') {
      document.documentElement.dataset.theme = saved;
    } else {
      document.documentElement.dataset.theme = 'light';
    }
    this.syncThemeButton();
    window.dispatchEvent(new CustomEvent('deck:themechange', { detail: { theme: document.documentElement.dataset.theme } }));
  }

  toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    localStorage.setItem('researchslide-theme', next);
    this.syncThemeButton();
    window.dispatchEvent(new CustomEvent('deck:themechange', { detail: { theme: next } }));
  }

  syncThemeButton() {
    const isDark = document.documentElement.dataset.theme === 'dark';
    if (this.themeBtn) {
      this.themeBtn.setAttribute('aria-pressed', String(isDark));
      this.themeBtn.title = isDark ? '切换浅色琉璃主题 (T)' : '切换暗色曜石主题 (T)';
      this.themeBtn.innerHTML = isDark
        ? '<svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="3.4"/><path d="M9 2.2v1.6M9 14.2v1.6M2.2 9h1.6M14.2 9h1.6M4.2 4.2l1.1 1.1M12.7 12.7l1.1 1.1M13.8 4.2l-1.1 1.1M5.3 12.7l-1.1 1.1"/></svg>'
        : '<svg viewBox="0 0 18 18" aria-hidden="true"><path d="M13.8 11.2A5.8 5.8 0 0 1 6.8 4.2a5.8 5.8 0 1 0 7 7z"/></svg>';
    }
  }

  getInitialSlideFromHash() {
    const match = window.location.hash.match(/#?slide-(\d+)/i) || window.location.hash.match(/#(\d+)/);
    if (match) {
      const idx = parseInt(match[1], 10) - 1;
      if (idx >= 0 && idx < this.slides.length) return idx;
    }
    return 0;
  }

  fitStage() {
    if (!this.stageWrap) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const pad = vw < 800 ? 10 : 24;
    const scale = Math.min((vw - pad) / 1440, (vh - pad) / 810);
    this.stageWrap.style.transform = `scale(${Math.max(0.25, scale)})`;
  }

  buildFloatingRail() {
    if (!this.railTicksHost) return;
    this.railTicksHost.innerHTML = '';

    // Gliding iOS 26 liquid crystal active droplet inside the vertical glass spine
    this.railActiveDrop = document.createElement('span');
    this.railActiveDrop.className = 'rail-active-drop';
    this.railActiveDrop.setAttribute('aria-hidden', 'true');
    this.railTicksHost.appendChild(this.railActiveDrop);

    this.slidesMeta.forEach((meta, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'rail-tick';
      btn.setAttribute('aria-label', `跳转第 ${num} 页：${meta.title}`);
      btn.innerHTML = `
        <span class="rail-tip"><span class="rail-tip-num">${num}</span>${meta.shortTitle || meta.title}</span>
        <span class="rail-line" aria-hidden="true"></span>
      `;
      btn.addEventListener('click', () => this.goTo(idx));
      this.railTicksHost.appendChild(btn);
    });
  }

  goTo(index, { immediate = false } = {}) {
    const clamped = Math.max(0, Math.min(this.slides.length - 1, index));
    this.current = clamped;

    const stage = document.querySelector('.deck-stage');
    if (immediate && stage) stage.classList.add('is-instant');

    this.slides.forEach((el, idx) => {
      el.classList.remove('is-active', 'is-prev');
      el.setAttribute('aria-hidden', idx === clamped ? 'false' : 'true');
      if (idx < clamped) el.classList.add('is-prev');
      if (idx === clamped) el.classList.add('is-active');
    });

    if (immediate && stage) {
      void stage.offsetWidth;
      requestAnimationFrame(() => stage.classList.remove('is-instant'));
    }

    const num = clamped + 1;
    const total = this.slides.length;
    const padded = String(num).padStart(2, '0');
    const totalPadded = String(total).padStart(2, '0');

    if (this.railCounter) this.railCounter.textContent = `${padded}/${totalPadded}`;
    if (this.railUpBtn) this.railUpBtn.disabled = clamped === 0;
    if (this.railDownBtn) this.railDownBtn.disabled = clamped === total - 1;

    const ticks = this.railTicksHost?.querySelectorAll('.rail-tick');
    ticks?.forEach((tick, idx) => {
      tick.classList.toggle('is-active', idx === clamped);
      tick.setAttribute('aria-current', idx === clamped ? 'step' : 'false');
    });
    if (this.railActiveDrop && ticks && ticks[clamped]) {
      this.railActiveDrop.style.transform = `translate3d(0, ${ticks[clamped].offsetTop}px, 0)`;
    }

    history.replaceState(null, '', `#slide-${num}`);

    this.updateNotes();
    this.updateOverviewActive();

    const activeSlide = this.slides[clamped];
    requestAnimationFrame(() => syncLiquidSegments(activeSlide || document));

    const meta = this.slidesMeta[clamped];
    if (this.liveRegion && meta) {
      this.liveRegion.textContent = `第 ${num} 页，共 ${total} 页：${meta.title}`;
    }

    if (typeof this.onSlideChange === 'function') this.onSlideChange(clamped, meta);
    window.dispatchEvent(new CustomEvent('deck:slidechange', { detail: { index: clamped, meta } }));
  }

  next() {
    if (this.current < this.slides.length - 1) this.goTo(this.current + 1);
  }

  prev() {
    if (this.current > 0) this.goTo(this.current - 1);
  }

  refreshSlides(nextMeta = null) {
    document.querySelectorAll('.slide.is-hidden').forEach((el) => {
      el.classList.remove('is-active', 'is-prev');
      el.setAttribute('aria-hidden', 'true');
    });
    this.slides = Array.from(document.querySelectorAll('.slide:not(.is-hidden)'));
    if (Array.isArray(nextMeta)) this.slidesMeta = nextMeta;
    this.buildFloatingRail();
    this.buildOverviewCards();
    const clamped = Math.max(0, Math.min(this.slides.length - 1, this.current));
    this.goTo(clamped, { immediate: true });
  }

  updateNotes() {
    const meta = this.slidesMeta[this.current];
    if (!meta || !this.notesBody) return;
    if (this.notesSlideTag) {
      this.notesSlideTag.textContent = `Slide ${String(this.current + 1).padStart(2, '0')} · ${meta.section}`;
    }
    this.notesBody.textContent = `[${meta.duration || '1.5 min'}]  ${meta.notes || ''}`;
  }

  toggleNotes(force) {
    this.notesOpen = typeof force === 'boolean' ? force : !this.notesOpen;
    this.notesDrawer?.classList.toggle('is-open', this.notesOpen);
    this.notesBtn?.setAttribute('aria-pressed', String(this.notesOpen));
  }

  toggleOverview(force) {
    const nextState = typeof force === 'boolean' ? force : !this.overviewOpen;
    if (nextState) this.lastFocusTrigger = document.activeElement;
    this.overviewOpen = nextState;
    this.overviewModal?.classList.toggle('is-open', this.overviewOpen);
    this.overviewModal?.setAttribute('aria-hidden', String(!this.overviewOpen));
    this.overviewBtn?.setAttribute('aria-pressed', String(this.overviewOpen));
    if (this.overviewOpen) {
      this.overviewGrid?.querySelector('.overview-card.is-current')?.focus();
    } else if (this.lastFocusTrigger instanceof HTMLElement) {
      this.lastFocusTrigger.focus();
    }
  }

  toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  buildOverviewCards() {
    if (!this.overviewGrid) return;
    this.overviewGrid.innerHTML = '';
    this.slidesMeta.forEach((meta, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'overview-card';
      btn.innerHTML = `
        <div style="display:flex; justify-content:space-between; font-family:var(--font-mono); font-size:12px; color:var(--ink-3);">
          <span style="color:var(--signal); font-weight:700;">${String(idx + 1).padStart(2, '0')} · ${meta.section}</span>
          <span>${meta.duration || ''}</span>
        </div>
        <div>
          <div style="font-family:var(--font-display); font-size:18px; font-weight:600; color:var(--ink); line-height:1.25;">${meta.title}</div>
          <div style="font-size:13px; color:var(--ink-2); margin-top:5px;">${meta.summary || ''}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        this.goTo(idx);
        this.toggleOverview(false);
      });
      this.overviewGrid.appendChild(btn);
    });
  }

  updateOverviewActive() {
    if (!this.overviewGrid) return;
    this.overviewGrid.querySelectorAll('.overview-card').forEach((card, idx) => {
      card.classList.toggle('is-current', idx === this.current);
    });
  }

  bindGlassRefraction() {
    document.addEventListener('pointermove', (e) => {
      const glass = e.target.closest?.('.liquid-glass');
      if (!glass) return;
      const rect = glass.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const x = ((e.clientX - rect.left) / rect.width) * 100;
      const y = ((e.clientY - rect.top) / rect.height) * 100;
      glass.style.setProperty('--mx', `${x.toFixed(1)}%`);
      glass.style.setProperty('--my', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  startTimer() {
    const render = () => {
      const sec = Math.floor((Date.now() - this.timerStart) / 1000);
      const mm = String(Math.floor(sec / 60)).padStart(2, '0');
      const ss = String(sec % 60).padStart(2, '0');
      if (this.notesClock) this.notesClock.textContent = `${mm}:${ss}`;
    };
    render();
    window.setInterval(render, 1000);
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      this.fitStage();
      syncLiquidSegments(document);
    });
    window.addEventListener('hashchange', () => {
      const target = this.getInitialSlideFromHash();
      if (target !== this.current) this.goTo(target, { immediate: true });
    });

    this.railUpBtn?.addEventListener('click', () => this.prev());
    this.railDownBtn?.addEventListener('click', () => this.next());
    this.notesBtn?.addEventListener('click', () => this.toggleNotes());
    this.themeBtn?.addEventListener('click', () => this.toggleTheme());
    this.overviewBtn?.addEventListener('click', () => this.toggleOverview());
    this.fsBtn?.addEventListener('click', () => this.toggleFullscreen());

    document.getElementById('btn-close-notes')?.addEventListener('click', () => this.toggleNotes(false));
    document.getElementById('btn-close-overview')?.addEventListener('click', () => this.toggleOverview(false));
    document.getElementById('btn-reset-timer')?.addEventListener('click', () => {
      this.timerStart = Date.now();
    });

    document.querySelectorAll('[data-jump-slide]').forEach((el) => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.jumpSlide, 10);
        if (!Number.isNaN(idx)) this.goTo(idx);
      });
    });

    // Modern smooth mouse wheel / trackpad vertical slide navigation!
    window.addEventListener('wheel', (e) => {
      if (this.overviewOpen) return;
      if (document.activeElement?.isContentEditable) return;
      if (e.target.closest?.('.notes-drawer')) return;
      const absY = Math.abs(e.deltaY);
      const absX = Math.abs(e.deltaX);
      if (absY < 26 || absY < absX) return;
      const now = Date.now();
      if (now < this.wheelLockUntil) return;
      this.wheelLockUntil = now + 560;
      if (e.deltaY > 0) this.next();
      else this.prev();
    }, { passive: true });

    // Keyboard navigation (Primary Up/Down + Left/Right + Space)
    window.addEventListener('keydown', (e) => {
      const activeEl = document.activeElement;
      const tag = activeEl?.tagName;
      const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || Boolean(activeEl?.isContentEditable);

      if (e.key === 'Escape') {
        if (activeEl?.isContentEditable) {
          activeEl.blur();
          e.preventDefault();
          return;
        }
        if (this.overviewOpen) { this.toggleOverview(false); e.preventDefault(); return; }
        if (this.notesOpen) { this.toggleNotes(false); e.preventDefault(); return; }
        return;
      }
      if (isInput) return;

      if (this.overviewOpen) {
        if (e.key.toLowerCase() === 'g') { this.toggleOverview(false); e.preventDefault(); }
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
        case 'ArrowRight':
        case 'PageDown':
          e.preventDefault();
          this.next();
          break;
        case ' ':
          if (tag !== 'BUTTON') {
            e.preventDefault();
            e.shiftKey ? this.prev() : this.next();
          }
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
        case 'PageUp':
          e.preventDefault();
          this.prev();
          break;
        case 'Home':
          e.preventDefault();
          this.goTo(0);
          break;
        case 'End':
          e.preventDefault();
          this.goTo(this.slides.length - 1);
          break;
        case 'g':
        case 'G':
          e.preventDefault();
          this.toggleOverview();
          break;
        case 'n':
        case 'N':
          e.preventDefault();
          this.toggleNotes();
          break;
        case 't':
        case 'T':
          e.preventDefault();
          this.toggleTheme();
          break;
        case 'f':
        case 'F':
          e.preventDefault();
          this.toggleFullscreen();
          break;
        default:
          if (/^[1-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
            const target = parseInt(e.key, 10) - 1;
            if (target < this.slides.length) {
              e.preventDefault();
              this.goTo(target);
            }
          }
      }
    });

    // Vertical + Horizontal touch swipe
    const vp = document.querySelector('.deck-viewport');
    vp?.addEventListener('touchstart', (e) => {
      if (e.touches.length === 1) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
      }
    }, { passive: true });

    vp?.addEventListener('touchend', (e) => {
      if (this.touchStartY === null) return;
      const dx = e.changedTouches[0].clientX - this.touchStartX;
      const dy = e.changedTouches[0].clientY - this.touchStartY;
      this.touchStartX = null;
      this.touchStartY = null;
      if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx) * 1.2) {
        if (dy < 0) this.next(); else this.prev();
      } else if (Math.abs(dx) > 65 && Math.abs(dx) > Math.abs(dy) * 1.4) {
        if (dx < 0) this.next(); else this.prev();
      }
    }, { passive: true });
  }
}

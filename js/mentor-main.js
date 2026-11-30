/**
 * ResearchSlide — 演示与内联编辑轻量入口
 * 驱动演示引擎、页面内两个分段标签页、液态玻璃滑块，以及点击即改的可编辑模式。
 */

import {
  MENTOR_SLIDES_META,
  EXTERNAL_CONTROL_GROUPS,
  PRIORITY_DIRECTIONS,
} from '../data/narrative-mentor.js?v=5';
import { ResearchDeck, syncLiquidSegments } from './deck-engine.js?v=9';
import { initLiquidGlassOptics } from './liquid-glass-optics.js?v=7';
import { initLiquidLoupe } from './liquid-loupe.js?v=7';
import {
  initSlideEditor,
  getEditedValue,
  refreshEditableRegion,
} from './slide-editor.js?v=5';

function venueClass(type) {
  if (type === 'top') return 'is-top';
  if (type === 'journal') return 'is-journal';
  return 'is-preprint';
}

function mountGenPart1Tabs() {
  const tabsHost = document.getElementById('gen-p1-tabs');
  const leadEl = document.getElementById('gen-p1-lead');
  const gridEl = document.getElementById('gen-p1-grid');
  const takeawayEl = document.getElementById('gen-p1-takeaway');
  const slideEl = tabsHost?.closest('.slide');
  if (!tabsHost || !gridEl) return;

  let activeId = EXTERNAL_CONTROL_GROUPS[0].id;

  const syncButtons = () => {
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      const isAct = btn.dataset.gid === activeId;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderContent = () => {
    const group = EXTERNAL_CONTROL_GROUPS.find((g) => g.id === activeId) || EXTERNAL_CONTROL_GROUPS[0];
    const leadKey = `gen-${group.id}-lead`;
    const takeKey = `gen-${group.id}-takeaway`;

    if (leadEl) {
      leadEl.dataset.editKey = leadKey;
      leadEl.innerHTML = getEditedValue(leadKey, group.lead);
    }
    if (takeawayEl) {
      takeawayEl.dataset.editKey = takeKey;
      takeawayEl.innerHTML = getEditedValue(takeKey, group.takeaway);
    }

    gridEl.innerHTML = group.papers
      .map((p, idx) => {
        const base = `gen-${group.id}-p${idx}`;
        return `
      <article class="liquid-glass ed-card">
        <div class="paper-head">
          <div class="paper-name" data-edit-key="${base}-name">${getEditedValue(`${base}-name`, p.name)}</div>
          <span class="venue-pill ${venueClass(p.venueType)}" data-edit-key="${base}-venue">${getEditedValue(`${base}-venue`, p.venue)}</span>
        </div>
        <div class="paper-authors" data-edit-key="${base}-authors">${getEditedValue(`${base}-authors`, p.authors)}</div>
        <dl class="paper-pmrd">
          <div class="pmrd-row"><dt>问题</dt><dd data-edit-key="${base}-prob">${getEditedValue(`${base}-prob`, p.problem)}</dd></div>
          <div class="pmrd-row"><dt>方法</dt><dd data-edit-key="${base}-meth">${getEditedValue(`${base}-meth`, p.method)}</dd></div>
          <div class="pmrd-row"><dt>结果</dt><dd data-edit-key="${base}-res">${getEditedValue(`${base}-res`, p.result)}</dd></div>
          <div class="pmrd-row is-dataset"><dt>数据集</dt><dd data-edit-key="${base}-data">${getEditedValue(`${base}-data`, p.dataset)}</dd></div>
        </dl>
      </article>
    `;
      })
      .join('');

    if (slideEl) refreshEditableRegion(slideEl);
  };

  if (!tabsHost.querySelector('.lg-seg-btn')) {
    tabsHost.innerHTML = EXTERNAL_CONTROL_GROUPS.map(
      (g) => `
      <button type="button" class="lg-seg-btn ${g.id === activeId ? 'is-active' : ''}"
              aria-pressed="${g.id === activeId}" data-gid="${g.id}">
        ${g.tab}
      </button>
    `
    ).join('');

    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.gid;
        syncButtons();
        renderContent();
      });
    });
  }

  renderContent();
  syncButtons();
}

function mountPriorityDirectionTabs() {
  const tabsHost = document.getElementById('dir-tabs');
  const storyHost = document.getElementById('dir-story');
  const asideHost = document.getElementById('dir-aside');
  const slideEl = tabsHost?.closest('.slide');
  if (!tabsHost || !storyHost || !asideHost) return;

  let activeId = PRIORITY_DIRECTIONS[0].id;

  const syncButtons = () => {
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      const isAct = btn.dataset.did === activeId;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', String(isAct));
    });
    requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
  };

  const renderContent = () => {
    const d = PRIORITY_DIRECTIONS.find((x) => x.id === activeId) || PRIORITY_DIRECTIONS[0];
    const p = `dir-${d.id}`;

    storyHost.innerHTML = `
      <div>
        <div class="ed-label" data-edit-key="${p}-kicker">${getEditedValue(`${p}-kicker`, d.kicker)}</div>
        <h3 class="ed-heading" style="margin-top:4px; font-size:21px;" data-edit-key="${p}-headline">${getEditedValue(`${p}-headline`, d.headline)}</h3>
      </div>

      <div class="dir-block">
        <div class="dir-block-label">背景与待解决的难题</div>
        <p class="ed-prose" data-edit-key="${p}-bg">${getEditedValue(`${p}-bg`, d.background)}</p>
      </div>

      <div class="dir-block">
        <div class="dir-block-label">现有做法与不足</div>
        <p class="ed-prose" data-edit-key="${p}-gap">${getEditedValue(`${p}-gap`, d.gap)}</p>
      </div>

      <div class="dir-block">
        <div class="dir-block-label">拟议验证思路</div>
        <p class="ed-prose" data-edit-key="${p}-plan">${getEditedValue(`${p}-plan`, d.plan)}</p>
      </div>
    `;

    asideHost.innerHTML = `
      <div class="dir-status-bar" data-edit-key="${p}-status">${getEditedValue(`${p}-status`, d.status)}</div>

      <div class="ed-callout">
        <strong>预期结果与止损条件</strong>
        <div style="margin-top:6px;" data-edit-key="${p}-outcome">${getEditedValue(`${p}-outcome`, d.outcomeAndStop)}</div>
      </div>

      <div class="ed-muted-box">
        <div style="font-weight:650; color:var(--ink); margin-bottom:4px;">主要对照文献</div>
        <div data-edit-key="${p}-comp">${getEditedValue(`${p}-comp`, d.competitors)}</div>
      </div>

      <div class="ed-muted-box">
        <div style="font-weight:650; color:var(--ink); margin-bottom:4px;">可复用公开资源</div>
        <div data-edit-key="${p}-res">${getEditedValue(`${p}-res`, d.resources)}</div>
      </div>
    `;

    if (slideEl) refreshEditableRegion(slideEl);
  };

  if (!tabsHost.querySelector('.lg-seg-btn')) {
    tabsHost.innerHTML = PRIORITY_DIRECTIONS.map(
      (d) => `
      <button type="button" class="lg-seg-btn ${d.id === activeId ? 'is-active' : ''}"
              aria-pressed="${d.id === activeId}" data-did="${d.id}">
        ${d.tab}
      </button>
    `
    ).join('');

    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeId = btn.dataset.did;
        syncButtons();
        renderContent();
      });
    });
  }

  renderContent();
  syncButtons();
}

const APPENDIX_SESSION_KEY = 'researchslide-show-appendix';

function getInitialAppendixVisible() {
  const params = new URLSearchParams(window.location.search);
  const qp = params.get('all') || params.get('appendix');
  if (qp === '1' || qp === 'true') return true;
  if (qp === '0' || qp === 'false') return false;
  try {
    return sessionStorage.getItem(APPENDIX_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

function getVisibleSlidesMeta(showAppendix) {
  return showAppendix ? MENTOR_SLIDES_META : MENTOR_SLIDES_META.filter((m) => m.id <= 10);
}

function syncAppendixUI(showAppendix) {
  document.querySelectorAll('.slide[data-appendix="true"]').forEach((el) => {
    el.classList.toggle('is-hidden', !showAppendix);
  });

  const totalCount = showAppendix ? 12 : 10;
  const overviewTitle = document.getElementById('overview-title');
  if (overviewTitle) overviewTitle.textContent = `大语言模型叙事研究地图（共 ${totalCount} 页）`;

  const btnText = showAppendix ? '隐藏 11–12 页' : '显示隐藏页 (11–12)';
  const editToggle = document.getElementById('btn-toggle-appendix-edit');
  const ovToggle = document.getElementById('btn-toggle-appendix-overview');
  if (editToggle) editToggle.textContent = btnText;
  if (ovToggle) ovToggle.textContent = btnText;

  // Keep cover 4th agenda card aligned with actual visible slide count
  const aStep = document.getElementById('agenda-4-step');
  const aTitle = document.getElementById('agenda-4-title');
  const aDesc = document.getElementById('agenda-4-desc');
  if (aStep && aTitle && aDesc) {
    if (showAppendix) {
      aStep.textContent = '第 10 至 12 页';
      aTitle.textContent = '理论基础与可研究问题';
      aDesc.textContent = '五门支撑学科、两篇最新综述，以及六个可继续研究的问题。';
    } else {
      aStep.textContent = '第 10 页';
      aTitle.textContent = '共同理论基础';
      aDesc.textContent = '五门跨学科理论支撑与两篇 2026 年最新领域综述。';
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initLiquidGlassOptics();
  mountGenPart1Tabs();
  mountPriorityDirectionTabs();

  let showAppendix = getInitialAppendixVisible();
  syncAppendixUI(showAppendix);

  const deck = new ResearchDeck({
    slidesMeta: getVisibleSlidesMeta(showAppendix),
    onSlideChange: () => {
      requestAnimationFrame(() => syncLiquidSegments(document));
    },
  });
  window.__RESEARCH_DECK__ = deck;

  const setAppendixVisible = (next) => {
    showAppendix = Boolean(next);
    try {
      sessionStorage.setItem(APPENDIX_SESSION_KEY, showAppendix ? '1' : '0');
    } catch {
      // ignore storage errors
    }
    syncAppendixUI(showAppendix);
    deck.refreshSlides(getVisibleSlidesMeta(showAppendix));
  };

  window.__TOGGLE_APPENDIX__ = () => setAppendixVisible(!showAppendix);

  document.getElementById('btn-toggle-appendix-edit')?.addEventListener('click', () => {
    setAppendixVisible(!showAppendix);
  });
  document.getElementById('btn-toggle-appendix-overview')?.addEventListener('click', () => {
    setAppendixVisible(!showAppendix);
  });
  document.getElementById('rail-counter')?.addEventListener('dblclick', () => {
    setAppendixVisible(!showAppendix);
  });

  // Hidden keyboard shortcut 'H' toggles slides 11–12 when not editing text
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const activeEl = document.activeElement;
    const tag = activeEl?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) return;
    if (e.key.toLowerCase() === 'h') {
      e.preventDefault();
      setAppendixVisible(!showAppendix);
    }
  });

  initLiquidLoupe();
  initSlideEditor(deck);
});

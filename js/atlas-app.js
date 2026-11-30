/**
 * ResearchSlide Atlas — 结构图、超链接与子页面交互汇报应用
 * 路由规则：
 *   #/                          研究地图总览（可点击结构图 + 三列导航树 + 理论基础）
 *   #/branch/<gen|eval|reader>  三大主线子页面（可附 /<subbranchId> 定位具体分支）
 *   #/foundation                共同理论基础与两篇综述子页面
 *   #/questions                 后续可研究的六个具体问题（默认隐藏，按 H 或双击 39 篇徽章展开）
 *   #/paper/<slug>              直接打开某篇代表论文详情抽屉
 */

import {
  ATLAS_BRANCHES,
  ATLAS_PAPERS,
  FOUNDATION_DISCIPLINES,
  FUTURE_QUESTIONS,
} from '../data/narrative-atlas.js?v=1';

const QUESTIONS_SESSION_KEY = 'researchslide-atlas-show-questions';

const rootEl = document.getElementById('atlas-root');
const crumbsEl = document.getElementById('atlas-crumbs');
const searchInput = document.getElementById('atlas-search');
const searchDropdown = document.getElementById('search-dropdown');
const sheetBackdrop = document.getElementById('sheet-backdrop');
const paperSheet = document.getElementById('paper-sheet');
const sheetCrumb = document.getElementById('sheet-crumb');
const sheetBody = document.getElementById('sheet-body');
const themeBtn = document.getElementById('btn-atlas-theme');

const paperBySlug = new Map(ATLAS_PAPERS.map((p) => [p.slug, p]));
const branchById = new Map(ATLAS_BRANCHES.map((b) => [b.id, b]));

function getInitialQuestionsVisible() {
  const params = new URLSearchParams(window.location.search);
  const qp = params.get('all') || params.get('appendix');
  if (qp === '1' || qp === 'true') return true;
  if (qp === '0' || qp === 'false') return false;
  try {
    return sessionStorage.getItem(QUESTIONS_SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

let showQuestions = getInitialQuestionsVisible();
let currentSheetSlug = null;

function venueClass(type) {
  if (type === 'top') return 'is-top';
  if (type === 'journal') return 'is-journal';
  return 'is-preprint';
}

function getBranchLabel(paper) {
  if (paper.branch === 'foundation') return { title: '共同理论基础', href: '#/foundation', subTitle: '领域综述' };
  const b = branchById.get(paper.branch);
  const sb = b?.subbranches.find((s) => s.id === paper.subbranch);
  return {
    title: b ? `${b.num} ${b.title}` : '研究地图',
    href: b ? `#/branch/${b.id}` : '#/',
    subTitle: sb ? `${sb.code} ${sb.title}` : '',
    subHref: b && sb ? `#/branch/${b.id}/${sb.id}` : '#/',
  };
}

function renderRushesMiniBars() {
  return `
    <div class="pmrd-mini-bars">
      <div class="pmrd-mini-row"><span>矩阵分解 (SVD)</span><div class="stat-track"><div class="stat-fill is-muted" style="width:37.7%;"></div></div><span class="pmrd-mini-val">37.70%</span></div>
      <div class="pmrd-mini-row"><span>热门基线</span><div class="stat-track"><div class="stat-fill is-muted" style="width:36.4%;"></div></div><span class="pmrd-mini-val">36.40%</span></div>
      <div class="pmrd-mini-row"><span>前沿大模型</span><div class="stat-track"><div class="stat-fill" style="width:34.2%;"></div></div><span class="pmrd-mini-val">34.23%</span></div>
    </div>
  `;
}

function renderPaperCard(p) {
  const relHtml = (p.related || [])
    .map((slug) => paperBySlug.get(slug))
    .filter(Boolean)
    .map((rp) => `<button type="button" class="rel-link" data-open-paper="${rp.slug}">${rp.name}</button>`)
    .join('');

  return `
    <article class="atlas-paper-card" id="card-${p.slug}">
      <div class="card-top-row">
        <button type="button" class="card-paper-title" data-open-paper="${p.slug}">${p.name}</button>
        <span class="venue-pill ${venueClass(p.venueType)}">${p.venue}</span>
      </div>
      <div class="card-authors">${p.authors}</div>

      <dl class="paper-pmrd">
        <div class="pmrd-row"><dt>问题</dt><dd>${p.problem}</dd></div>
        <div class="pmrd-row"><dt>方法</dt><dd>${p.method}</dd></div>
        <div class="pmrd-row">
          <dt>结果</dt>
          <dd>${p.result}${p.hasRushesBars ? renderRushesMiniBars() : ''}</dd>
        </div>
        <div class="pmrd-row is-dataset"><dt>数据集</dt><dd>${p.dataset}</dd></div>
      </dl>

      <div class="card-footer-links">
        <div class="related-chips">
          ${relHtml ? `<span>关联：</span>${relHtml}` : ''}
        </div>
        <div class="card-actions">
          <button type="button" class="detail-btn" data-open-paper="${p.slug}">详情与局限</button>
          <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="ext-link">原文 ↗</a>
        </div>
      </div>
    </article>
  `;
}

function setBreadcrumbs(items) {
  const parts = [
    `<a href="#/" class="crumb-home"><span class="crumb-dot"></span><span>大语言模型叙事研究地图</span></a>`,
  ];
  items.forEach((item, idx) => {
    parts.push(`<span class="crumb-sep">›</span>`);
    if (item.href && idx < items.length - 1) {
      parts.push(`<a href="${item.href}" class="crumb-link">${item.label}</a>`);
    } else {
      parts.push(`<span class="crumb-current">${item.label}</span>`);
    }
  });
  crumbsEl.innerHTML = parts.join('');
}

/* ============================================================================
   VIEW 1 — Hub Page (#/)
   ============================================================================ */
function renderHub() {
  setBreadcrumbs([]);

  const columnsHtml = ATLAS_BRANCHES.map((b) => {
    const subsHtml = b.subbranches
      .map((sb) => {
        const papers = ATLAS_PAPERS.filter((p) => p.subbranch === sb.id);
        const chips = papers
          .map(
            (p) => `
          <button type="button" class="paper-chip ${p.venueType === 'top' ? 'is-top' : ''}" data-open-paper="${p.slug}">
            <span class="chip-dot"></span>
            <span>${p.name}</span>
          </button>
        `
          )
          .join('');
        return `
          <div class="subbranch-block">
            <a href="#/branch/${b.id}/${sb.id}" class="subbranch-link">
              <span>${sb.code} ${sb.title}</span>
              <span class="arrow">进入专题 ›</span>
            </a>
            <div class="paper-chip-list">${chips}</div>
          </div>
        `;
      })
      .join('');

    return `
      <section class="map-col">
        <a href="#/branch/${b.id}" class="map-col-head is-${b.tone}">
          <div class="map-col-num">
            <span>主线 ${b.num}</span>
            <span>${b.count} 篇 · 查看全部 ›</span>
          </div>
          <div class="map-col-title">${b.title}</div>
          <div class="map-col-q">${b.question}</div>
        </a>
        <div class="map-col-body">${subsHtml}</div>
        <div class="map-col-foot">${b.keyNote}</div>
      </section>
    `;
  }).join('');

  const disciplinesHtml = FOUNDATION_DISCIPLINES.map(
    (d) => `<a href="#/foundation" class="discipline-pill">${d.name}<span>${d.tags.join(' · ')}</span></a>`
  ).join('');

  rootEl.innerHTML = `
    <section class="hub-hero">
      <div>
        <h1 class="hub-title">大语言模型<span class="accent">叙事研究地图</span></h1>
        <p class="hub-lead">
          从讲好故事，到衡量故事质量，再到理解读者为何被故事吸引。点击下方结构图模块、细分方向或任意论文标签，可直接进入对应子页面或查看「问题、方法、结果、数据集」与论文原文。
        </p>
      </div>
      <div class="hub-stats">
        <span id="hub-count-badge" class="hub-stat-chip" title="双击可切换显示或隐藏后续研究问题"><strong>39 篇</strong>相关文献（2014–2026）</span>
        <span class="hub-stat-chip"><strong>21 篇</strong>顶会/期刊 · 18 篇预印本</span>
      </div>
    </section>

    <section class="hub-map-section">
      <div class="atlas-surface">
        <div class="section-kicker">核心结构关系图（点击任意框进入对应专题子页）</div>
        <div id="hub-diagram" class="hub-diagram">
          <svg class="hub-svg" viewBox="0 0 640 420" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <marker id="atlas-arrow" viewBox="0 0 12 12" refX="9.5" refY="6" markerWidth="8.5" markerHeight="8.5" orient="auto-start-reverse">
                <path d="M 1.5 1.8 L 10.5 6 L 1.5 10.2 z" fill="currentColor" />
              </marker>
            </defs>
            <line class="edge-gen edge-eval" x1="192" y1="112" x2="108" y2="286" stroke="currentColor" stroke-width="2.2" marker-end="url(#atlas-arrow)" />
            <line class="edge-gen edge-eval" x1="194" y1="292" x2="274" y2="118" stroke="currentColor" stroke-width="2.2" marker-end="url(#atlas-arrow)" />
            <line class="edge-gen edge-reader" x1="446" y1="292" x2="366" y2="118" stroke="currentColor" stroke-width="2.2" marker-end="url(#atlas-arrow)" />
            <line class="edge-gen edge-reader" x1="448" y1="112" x2="532" y2="286" stroke="currentColor" stroke-width="2.2" marker-end="url(#atlas-arrow)" />
            <line class="edge-eval edge-reader" x1="350" y1="322" x2="295" y2="322" stroke="currentColor" stroke-width="2.2" marker-end="url(#atlas-arrow)" />
            <line class="edge-eval edge-reader" x1="290" y1="356" x2="345" y2="356" stroke="currentColor" stroke-width="2.2" marker-end="url(#atlas-arrow)" />
          </svg>

          <a href="#/branch/gen" class="hub-node is-gen" data-hover-node="gen">
            <div class="hub-node-title">01 叙事生成与优化</div>
            <div class="hub-node-sub">内部机制 · 模型训练 · 外部规划与控制（20 篇）</div>
            <div class="hub-node-cta">进入子页面 ›</div>
          </a>

          <a href="#/foundation" class="hub-center" data-hover-node="foundation">
            <div class="hub-node-title" style="font-size:15px;">理论基础</div>
            <div class="hub-node-sub" style="font-size:11.5px;">五门学科 · 2 综述</div>
          </a>

          <a href="#/branch/eval" class="hub-node is-eval" data-hover-node="eval">
            <div class="hub-node-title">02 叙事评价与评测</div>
            <div class="hub-node-sub">文本 · 过程 · 读者 · 元评价（9 篇）</div>
            <div class="hub-node-cta">进入子页面 ›</div>
          </a>

          <a href="#/branch/reader" class="hub-node is-reader" data-hover-node="reader">
            <div class="hub-node-title">03 读者感知与建模</div>
            <div class="hub-node-sub">情感 · 悬念 · 偏好 · 行为（8 篇）</div>
            <div class="hub-node-cta">进入子页面 ›</div>
          </a>

          <span class="hub-edge-tag" style="left:14.5%; top:47%;">生成文本</span>
          <span class="hub-edge-tag" style="left:38.2%; top:53%;">奖励</span>
          <span class="hub-edge-tag" style="left:61.8%; top:53%;">反馈</span>
          <span class="hub-edge-tag" style="left:85.5%; top:47%;">叙事体验</span>
        </div>
        <div class="hub-caption">人类感知指导评价，评价反向指导生成</div>
      </div>

      <div class="atlas-surface hub-side">
        <div>
          <div class="section-kicker">文献分类构成与分布</div>
          <div class="stat-bars">
            <div class="stat-row">
              <div class="stat-row-top"><span class="stat-row-name">01 叙事生成与优化</span><span class="stat-row-val">20 篇（51%）</span></div>
              <div class="stat-track"><div class="stat-fill" style="width:100%;"></div></div>
            </div>
            <div class="stat-row">
              <div class="stat-row-top"><span class="stat-row-name">02 叙事评价与评测</span><span class="stat-row-val">9 篇（23%）</span></div>
              <div class="stat-track"><div class="stat-fill" style="width:45%;"></div></div>
            </div>
            <div class="stat-row">
              <div class="stat-row-top"><span class="stat-row-name">03 读者感知与建模</span><span class="stat-row-val">8 篇（21%）</span></div>
              <div class="stat-track"><div class="stat-fill" style="width:40%;"></div></div>
            </div>
            <div class="stat-row">
              <div class="stat-row-top"><span class="stat-row-name">跨学科理论与综述</span><span class="stat-row-val">2 篇（5%）</span></div>
              <div class="stat-track"><div class="stat-fill is-muted" style="width:12%;"></div></div>
            </div>
          </div>
        </div>

        <div style="font-size:14px; color:var(--ink-2); line-height:1.68;">
          <strong style="color:var(--ink);">24 篇集中在 2026 年</strong>，长篇一致性、模拟读者控制、创造力评价分歧与大模型叙事趋同是近一年最活跃的议题。下方带<span style="color:var(--signal); font-weight:700;">橙色圆点</span>的论文标签代表已发表在 ACL、EMNLP、COLING、AACL、LREC、AIIDE 等顶会的工作。
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <a href="#/branch/gen" class="atlas-pill-btn">01 生成子页 ›</a>
          <a href="#/branch/eval" class="atlas-pill-btn">02 评价子页 ›</a>
          <a href="#/branch/reader" class="atlas-pill-btn">03 读者子页 ›</a>
          <a href="#/foundation" class="atlas-pill-btn">理论与综述 ›</a>
        </div>
      </div>
    </section>

    <section class="map-columns" aria-label="三大主线论文索引树">
      ${columnsHtml}
    </section>

    <section class="atlas-surface hub-foundation-strip">
      <div>
        <div class="section-kicker" style="margin-bottom:4px;">共同理论基础（五门支撑学科与两篇 2026 综述）</div>
        <div class="discipline-pills">${disciplinesHtml}</div>
      </div>
      <a href="#/foundation" class="atlas-pill-btn">查看理论与综述详情 ›</a>
    </section>

    <section id="hub-questions-banner" class="atlas-surface hidden-questions-banner ${showQuestions ? '' : 'is-hidden'}">
      <div>
        <div class="section-kicker" style="margin-bottom:4px;">隐藏扩展板块（已开启，按 H 键可再次隐藏）</div>
        <div style="font-family:var(--font-display); font-size:20px; font-weight:700; color:var(--ink);">后续可以继续研究的六个具体问题与三个优先方案</div>
      </div>
      <a href="#/questions" class="atlas-pill-btn" style="border-color:var(--signal); color:var(--signal);">进入研究问题子页 ›</a>
    </section>
  `;

  // Wire diagram hover highlights
  const diagram = document.getElementById('hub-diagram');
  diagram?.querySelectorAll('[data-hover-node]').forEach((node) => {
    node.addEventListener('mouseenter', () => {
      diagram.dataset.hover = node.dataset.hoverNode;
    });
    node.addEventListener('mouseleave', () => {
      delete diagram.dataset.hover;
    });
  });

  // Double-click count chip toggles hidden questions section discreetly
  document.getElementById('hub-count-badge')?.addEventListener('dblclick', toggleHiddenQuestions);
}

/* ============================================================================
   VIEW 2 — Branch Sub-Page (#/branch/<id>[/<subId>])
   ============================================================================ */
function renderBranch(branchId, activeSubId = 'all') {
  const b = branchById.get(branchId);
  if (!b) {
    renderHub();
    return;
  }

  const activeSub = b.subbranches.find((s) => s.id === activeSubId);
  setBreadcrumbs(
    activeSub
      ? [
          { label: `${b.num} ${b.title}`, href: `#/branch/${b.id}` },
          { label: `${activeSub.code} ${activeSub.title}` },
        ]
      : [{ label: `${b.num} ${b.title}` }]
  );

  const switchPills = [
    ...ATLAS_BRANCHES.map(
      (item) => `<a href="#/branch/${item.id}" class="branch-pill ${item.id === b.id ? 'is-active' : ''}">${item.num} ${item.title}</a>`
    ),
    `<a href="#/foundation" class="branch-pill">理论基础</a>`,
    ...(showQuestions ? [`<a href="#/questions" class="branch-pill">六个研究问题</a>`] : []),
  ].join('');

  const filterTabs = [
    `<a href="#/branch/${b.id}" class="filter-tab ${!activeSub ? 'is-active' : ''}">全部子方向</a>`,
    ...b.subbranches.map(
      (sb) => `<a href="#/branch/${b.id}/${sb.id}" class="filter-tab ${activeSub?.id === sb.id ? 'is-active' : ''}">${sb.code} ${sb.title}</a>`
    ),
  ].join('');

  const groupsToShow = activeSub ? [activeSub] : b.subbranches;
  const groupsHtml = groupsToShow
    .map((sb) => {
      const papers = ATLAS_PAPERS.filter((p) => p.subbranch === sb.id);
      return `
        <section class="subbranch-group">
          <div class="subbranch-group-head">
            <h2 class="subbranch-group-title">${sb.code} ${sb.title}</h2>
            <span class="subbranch-group-sub">${sb.subtitle}</span>
          </div>
          <div class="papers-grid-2">
            ${papers.map(renderPaperCard).join('')}
          </div>
        </section>
      `;
    })
    .join('');

  rootEl.innerHTML = `
    <div class="branch-hero">
      <div>
        <div class="section-kicker" style="margin-bottom:4px;">主线 ${b.num} · 共 ${b.count} 篇文献（${b.ratio}）</div>
        <h1 class="branch-hero-title">${b.title}：${b.question}</h1>
      </div>
      <div class="branch-switch-pills">${switchPills}</div>
    </div>

    <div class="atlas-surface" style="margin-bottom:18px; display:flex; flex-direction:column; gap:12px;">
      <p style="margin:0; color:var(--ink-2); font-size:15px;">${b.overview}</p>
      <div class="callout-box">${b.keyNote}</div>
    </div>

    <div class="subbranch-filter-bar">${filterTabs}</div>

    ${groupsHtml}
  `;
}

/* ============================================================================
   VIEW 3 — Foundation Sub-Page (#/foundation)
   ============================================================================ */
function renderFoundation() {
  setBreadcrumbs([{ label: '共同理论基础与领域综述' }]);

  const surveys = ATLAS_PAPERS.filter((p) => p.branch === 'foundation');

  const switchPills = [
    ...ATLAS_BRANCHES.map((item) => `<a href="#/branch/${item.id}" class="branch-pill">${item.num} ${item.title}</a>`),
    `<a href="#/foundation" class="branch-pill is-active">理论基础</a>`,
    ...(showQuestions ? [`<a href="#/questions" class="branch-pill">六个研究问题</a>`] : []),
  ].join('');

  const discCards = FOUNDATION_DISCIPLINES.map((d) => {
    const links = d.papers
      .map((slug) => paperBySlug.get(slug))
      .filter(Boolean)
      .map((p) => `<button type="button" class="rel-link" data-open-paper="${p.slug}">${p.name}</button>`)
      .join('');
    return `
      <article class="atlas-surface" style="display:flex; flex-direction:column; gap:10px;">
        <div class="section-kicker" style="margin-bottom:0;">支撑学科 ${d.num}</div>
        <h2 style="margin:0; font-family:var(--font-display); font-size:20px; color:var(--ink);">${d.name}</h2>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${d.tags.map((t) => `<span class="venue-pill is-top">${t}</span>`).join('')}
        </div>
        <p style="margin:0; font-size:14px; color:var(--ink-2); flex:1;">${d.desc}</p>
        <div class="related-chips" style="padding-top:10px; border-top:1px solid var(--rule);">
          <span>关联文献：</span>${links}
        </div>
      </article>
    `;
  }).join('');

  rootEl.innerHTML = `
    <div class="branch-hero">
      <div>
        <div class="section-kicker" style="margin-bottom:4px;">共同理论基础 · 跨学科支撑</div>
        <h1 class="branch-hero-title">五门支撑学科与两篇 2026 年最新综述</h1>
      </div>
      <div class="branch-switch-pills">${switchPills}</div>
    </div>

    <div class="callout-box" style="margin-bottom:22px;">
      跨学科理论在研究地图里不是孤立的技术分支，而是给叙事生成、评价与读者建模提供概念定义和实验问题来源；反过来，也可以用大模型实验检验或细化既有叙事理论。
    </div>

    <section class="foundation-grid">${discCards}</section>

    <section class="subbranch-group">
      <div class="subbranch-group-head">
        <h2 class="subbranch-group-title">两篇 2026 年领域综述代表作</h2>
        <span class="subbranch-group-sub">适合作为理论概念梳理与经典数据集查漏的系统入口</span>
      </div>
      <div class="papers-grid-2">
        ${surveys.map(renderPaperCard).join('')}
      </div>
    </section>
  `;
}

/* ============================================================================
   VIEW 4 — Future Questions Sub-Page (#/questions — Hidden by Default)
   ============================================================================ */
function renderQuestions() {
  setBreadcrumbs([{ label: '后续可研究的六个具体问题' }]);

  const switchPills = [
    ...ATLAS_BRANCHES.map((item) => `<a href="#/branch/${item.id}" class="branch-pill">${item.num} ${item.title}</a>`),
    `<a href="#/foundation" class="branch-pill">理论基础</a>`,
    `<a href="#/questions" class="branch-pill is-active">六个研究问题</a>`,
  ].join('');

  const cardsHtml = FUTURE_QUESTIONS.map((q, idx) => {
    const isPri = q.priority === '优先深入';
    const relLinks = q.papers
      .map((slug) => paperBySlug.get(slug))
      .filter(Boolean)
      .map((p) => `<button type="button" class="rel-link" data-open-paper="${p.slug}">${p.name}</button>`)
      .join('');

    const detailHtml = q.detail
      ? `
      <details class="question-detail-box" ${idx === 0 ? 'open' : ''}>
        <summary style="cursor:pointer; font-weight:700; font-size:13.5px; color:var(--signal);">展开具体研究思路与止损条件</summary>
        <div style="margin-top:12px; display:flex; flex-direction:column; gap:10px; font-size:13.8px; color:var(--ink-2);">
          <div style="padding:6px 10px; border-radius:8px; background:var(--canvas-2); font-size:12.5px;">${q.detail.status}</div>
          <div><div class="detail-sub-label">背景与待解决的难题</div><div>${q.detail.background}</div></div>
          <div><div class="detail-sub-label">现有做法与不足</div><div>${q.detail.gap}</div></div>
          <div><div class="detail-sub-label">拟议验证思路</div><div>${q.detail.plan}</div></div>
          <div class="callout-box" style="font-size:13.2px; padding:10px 13px;"><strong>预期与止损条件：</strong>${q.detail.stop}</div>
        </div>
      </details>
    `
      : '';

    return `
      <article class="question-card ${isPri ? 'is-priority' : ''}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
          <span class="section-kicker" style="margin-bottom:0;">方向 ${idx + 1} · ${q.priority}</span>
          <span class="venue-pill ${isPri ? 'is-top' : 'is-journal'}">${q.cross}</span>
        </div>
        <h2 style="margin:0; font-family:var(--font-display); font-size:20px; color:var(--ink); line-height:1.3;">${q.title}</h2>
        <p style="margin:0; font-size:14px; color:var(--ink-2);">${q.summary}</p>
        <div class="related-chips"><span>关联基础：</span>${relLinks}</div>
        ${detailHtml}
      </article>
    `;
  }).join('');

  rootEl.innerHTML = `
    <div class="branch-hero">
      <div>
        <div class="section-kicker" style="margin-bottom:4px;">隐藏扩展页 · 按 H 键可重新隐藏</div>
        <h1 class="branch-hero-title">后续可以继续研究的六个具体问题</h1>
      </div>
      <div class="branch-switch-pills">${switchPills}</div>
    </div>

    <div class="callout-box" style="margin-bottom:22px;">
      以下六个问题均处于文献梳理与方案设计阶段，尚未运行实验。前三项门槛较低、公开数据较清晰，可点击卡片展开拟议验证思路与止损条件；点击任意关联论文标签可直接查看对应文献卡片。
    </div>

    <section class="question-grid">${cardsHtml}</section>
  `;
}

/* ============================================================================
   LEVEL 3 — Slide-Over Paper Detail Sheet
   ============================================================================ */
function openPaperSheet(slug) {
  const p = paperBySlug.get(slug);
  if (!p) return;
  currentSheetSlug = slug;

  const loc = getBranchLabel(p);
  sheetCrumb.innerHTML = `
    <a href="${loc.href}" class="crumb-link" data-close-sheet="1">${loc.title}</a>
    ${loc.subTitle ? `<span class="crumb-sep">›</span><a href="${loc.subHref || loc.href}" class="crumb-link" data-close-sheet="1">${loc.subTitle}</a>` : ''}
  `;

  const relCards = (p.related || [])
    .map((s) => paperBySlug.get(s))
    .filter(Boolean)
    .map(
      (rp) => `
      <button type="button" class="sheet-rel-card" data-open-paper="${rp.slug}">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
          <strong style="font-size:14px; color:var(--ink);">${rp.name}</strong>
          <span class="venue-pill ${venueClass(rp.venueType)}" style="font-size:10.5px;">${rp.year}</span>
        </div>
        <span style="font-size:12.5px; color:var(--ink-2); line-height:1.4;">${rp.problem}</span>
      </button>
    `
    )
    .join('');

  sheetBody.innerHTML = `
    <div>
      <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">
        <h2 style="margin:0; font-family:var(--font-display); font-size:26px; font-weight:700; color:var(--ink); line-height:1.2;">${p.name}</h2>
        <span class="venue-pill ${venueClass(p.venueType)}">${p.venue}</span>
      </div>
      <p class="sheet-full-title" style="margin-top:8px;">${p.fullTitle}</p>
      <div style="margin-top:6px; font-size:13.2px; color:var(--ink-2);">${p.authors}（${p.year}）</div>
      <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
        <a href="${p.url}" target="_blank" rel="noopener noreferrer" class="ext-link" style="padding:6px 14px; font-size:13.2px;">打开论文原文入口 ↗</a>
        <a href="${loc.subHref || loc.href}" class="detail-btn" data-close-sheet="1" style="padding:6px 14px; font-size:13.2px;">前往所属专题页 ›</a>
      </div>
    </div>

    <div class="atlas-surface" style="padding:18px 20px;">
      <dl class="paper-pmrd" style="margin-top:0; gap:11px;">
        <div class="pmrd-row"><dt>问题</dt><dd>${p.problem}</dd></div>
        <div class="pmrd-row"><dt>方法</dt><dd>${p.method}</dd></div>
        <div class="pmrd-row">
          <dt>结果</dt>
          <dd>${p.result}${p.hasRushesBars ? renderRushesMiniBars() : ''}</dd>
        </div>
        <div class="pmrd-row is-dataset"><dt>数据集</dt><dd>${p.dataset}</dd></div>
      </dl>
    </div>

    <div class="callout-box">
      <strong>现存局限与边界：</strong>${p.limit}
    </div>

    ${
      relCards
        ? `
      <div>
        <div class="section-kicker" style="margin-bottom:8px;">直接关联论文（点击跳转对比）</div>
        <div class="sheet-rel-grid">${relCards}</div>
      </div>
    `
        : ''
    }
  `;

  sheetBackdrop.classList.add('is-open');
  paperSheet.classList.add('is-open');
  sheetBackdrop.setAttribute('aria-hidden', 'false');
  paperSheet.setAttribute('aria-hidden', 'false');
}

function closePaperSheet() {
  currentSheetSlug = null;
  sheetBackdrop.classList.remove('is-open');
  paperSheet.classList.remove('is-open');
  sheetBackdrop.setAttribute('aria-hidden', 'true');
  paperSheet.setAttribute('aria-hidden', 'true');
}

/* ============================================================================
   Router, Hidden Toggle, Search & Theme
   ============================================================================ */
function handleRoute() {
  const hash = (window.location.hash || '#/').replace(/^#/, '');
  const parts = hash.split('/').filter(Boolean);

  if (parts[0] === 'paper' && parts[1]) {
    if (!rootEl.innerHTML.trim()) renderHub();
    openPaperSheet(parts[1]);
    return;
  }

  closePaperSheet();

  if (parts[0] === 'branch' && parts[1]) {
    renderBranch(parts[1], parts[2] || 'all');
  } else if (parts[0] === 'foundation') {
    renderFoundation();
  } else if (parts[0] === 'questions') {
    if (!showQuestions) {
      showQuestions = true;
      try { sessionStorage.setItem(QUESTIONS_SESSION_KEY, '1'); } catch {}
    }
    renderQuestions();
  } else {
    renderHub();
  }

  window.scrollTo({ top: 0, behavior: 'instant' });
}

function toggleHiddenQuestions() {
  showQuestions = !showQuestions;
  try {
    sessionStorage.setItem(QUESTIONS_SESSION_KEY, showQuestions ? '1' : '0');
  } catch {
    // ignore
  }
  const hash = window.location.hash || '#/';
  if (!showQuestions && hash.startsWith('#/questions')) {
    window.location.hash = '#/';
    return;
  }
  handleRoute();
}

function syncThemeIcon() {
  const isDark = document.documentElement.dataset.theme === 'dark';
  const icon = document.getElementById('theme-icon');
  if (!icon) return;
  icon.innerHTML = isDark
    ? '<circle cx="9" cy="9" r="3.4"/><path d="M9 2.2v1.6M9 14.2v1.6M2.2 9h1.6M14.2 9h1.6M4.2 4.2l1.1 1.1M12.7 12.7l1.1 1.1M13.8 4.2l-1.1 1.1M5.3 12.7l-1.1 1.1"/>'
    : '<path d="M13.8 11.2A5.8 5.8 0 0 1 6.8 4.2a5.8 5.8 0 1 0 7 7z"/>';
}

function toggleTheme() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next;
  try { localStorage.setItem('researchslide-theme', next); } catch {}
  syncThemeIcon();
}

function bindSearch() {
  const renderResults = (q) => {
    const term = q.trim().toLowerCase();
    if (!term) {
      searchDropdown.classList.remove('is-open');
      return;
    }
    const matches = ATLAS_PAPERS.filter((p) => {
      const hay = `${p.name} ${p.fullTitle} ${p.authors} ${p.venue} ${p.problem} ${p.method} ${p.result} ${p.dataset}`.toLowerCase();
      return hay.includes(term);
    }).slice(0, 8);

    if (!matches.length) {
      searchDropdown.innerHTML = `<div style="padding:12px; font-size:13px; color:var(--ink-3);">未找到匹配“${q}”的论文</div>`;
    } else {
      searchDropdown.innerHTML = matches
        .map(
          (p) => `
        <button type="button" class="search-item" data-open-paper="${p.slug}">
          <div class="search-item-head">
            <span class="search-item-name">${p.name}</span>
            <span class="venue-pill ${venueClass(p.venueType)}">${p.venue}</span>
          </div>
          <span class="search-item-sub">${p.problem}</span>
        </button>
      `
        )
        .join('');
    }
    searchDropdown.classList.add('is-open');
  };

  searchInput?.addEventListener('input', (e) => renderResults(e.target.value));
  searchInput?.addEventListener('focus', (e) => {
    if (e.target.value.trim()) renderResults(e.target.value);
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest?.('.atlas-search-wrap')) {
      searchDropdown.classList.remove('is-open');
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  syncThemeIcon();
  bindSearch();
  handleRoute();

  window.addEventListener('hashchange', handleRoute);
  themeBtn?.addEventListener('click', toggleTheme);
  sheetBackdrop?.addEventListener('click', closePaperSheet);
  document.getElementById('btn-close-sheet')?.addEventListener('click', closePaperSheet);

  // Global delegated click handler for paper detail buttons & close-sheet links
  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest?.('[data-open-paper]');
    if (openBtn) {
      const slug = openBtn.dataset.openPaper;
      searchDropdown.classList.remove('is-open');
      openPaperSheet(slug);
      return;
    }
    if (e.target.closest?.('[data-close-sheet]')) {
      closePaperSheet();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (currentSheetSlug) {
        closePaperSheet();
        e.preventDefault();
        return;
      }
      searchDropdown.classList.remove('is-open');
      return;
    }
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key.toLowerCase() === 't') {
      e.preventDefault();
      toggleTheme();
    } else if (e.key.toLowerCase() === 'h') {
      e.preventDefault();
      toggleHiddenQuestions();
    }
  });
});

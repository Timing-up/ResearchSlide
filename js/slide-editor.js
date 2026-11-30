/**
 * ResearchSlide — Inline Slide Editor (可编辑模式)
 * 支持：
 * - 点击底部「编辑」按钮或按 E 键进入/退出编辑模式
 * - 任意文字直接点击修改（包含静态页、第 03/09 页动态标签页内容、以及演讲者备注）
 * - 自动保存至 localStorage，刷新页面不丢失；粘贴自动清洗为纯文本
 * - 一键导出带全部修改的独立 HTML，或一键恢复默认内容
 */

const STORAGE_KEY = 'researchslide-narrative-map-edits-v3';

const STATIC_EDITABLE_SELECTOR = [
  '.mentor-cover-top span',
  '.mentor-kicker-pill',
  '.mentor-cover-title',
  '.mentor-cover-lead',
  '.mentor-agenda-step',
  '.mentor-agenda-title',
  '.mentor-agenda-desc',
  '.folio span',
  '.mentor-title',
  '.mentor-subtitle',
  '.ed-label',
  '.ed-heading',
  '.ed-prose',
  '.ed-callout',
  '.ed-muted-box',
  '.stat-row-name',
  '.stat-row-val',
  '.stat-row-sub',
  '.paper-name',
  '.paper-authors',
  '.paper-summary',
  '.paper-limit',
  '.pmrd-row dd',
  '.deep-section-tag',
  '.paper-row-title',
  '.paper-row-desc',
  '.venue-pill',
  '.pitfall-title',
  '.crowded-name',
  '.crowded-refs',
  '.crowded-desc',
  '.backup-title',
  '.backup-tag',
  '.pilot-step > div > div',
  '.mentor-questions > div',
  '.mentor-table th',
  '.mentor-table td',
  '.struct-node-title',
  '.struct-node-sub',
  '.struct-edge-label',
  '.struct-caption',
  '.foundation-tag',
  '.intersect-cross',
  '.intersect-foot',
  '.subbranch-num',
].join(', ');

const DYNAMIC_CONTAINERS = '#gen-p1-grid, #gen-p1-lead, #gen-p1-takeaway, #dir-story, #dir-aside';

function loadEmbeddedEdits() {
  const el = document.getElementById('embedded-slide-edits');
  if (!el) return {};
  try {
    const parsed = JSON.parse(el.textContent || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadStoredEdits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

const editsStore = {
  ...loadEmbeddedEdits(),
  ...loadStoredEdits(),
};

let isEditing = false;
let saveTimer = null;
let deckRef = null;
let statusEl = null;
let editBtnEl = null;
let toolbarEl = null;

function persistEdits() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(editsStore));
  } catch {
    // Ignore quota / privacy mode errors cleanly
  }
  if (statusEl) {
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    const ss = String(now.getSeconds()).padStart(2, '0');
    statusEl.textContent = `已自动保存 · ${hh}:${mm}:${ss}`;
  }
}

function schedulePersist() {
  if (saveTimer) window.clearTimeout(saveTimer);
  saveTimer = window.setTimeout(persistEdits, 180);
}

/**
 * Retrieve edited HTML/text for dynamic rendered slots (Slide 03 / Slide 09 / Notes)
 */
export function getEditedValue(key, fallback) {
  return Object.prototype.hasOwnProperty.call(editsStore, key) ? editsStore[key] : fallback;
}

/**
 * Strip pasted external rich formatting so typography stays uniform
 */
function handlePlainPaste(e) {
  if (!e.currentTarget?.isContentEditable) return;
  e.preventDefault();
  const text = (e.clipboardData || window.clipboardData)?.getData('text/plain') || '';
  if (document.queryCommandSupported?.('insertText')) {
    document.execCommand('insertText', false, text);
  } else {
    const sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    sel.deleteFromDocument();
    sel.getRangeAt(0).insertNode(document.createTextNode(text));
    sel.collapseToEnd();
  }
}

function bindEditableElement(el) {
  if (!el || el.dataset.editBound === '1') return;
  el.dataset.editBound = '1';

  el.addEventListener('paste', handlePlainPaste);
  el.addEventListener('input', () => {
    const key = el.dataset.editKey;
    if (!key) return;
    if (key === '__active_note__') {
      if (deckRef) {
        const slideNum = deckRef.current + 1;
        const noteKey = `notes-slide-${slideNum}`;
        editsStore[noteKey] = el.textContent || '';
        if (deckRef.slidesMeta[deckRef.current]) {
          deckRef.slidesMeta[deckRef.current].notes = el.textContent || '';
        }
      }
    } else {
      editsStore[key] = el.innerHTML;
    }
    schedulePersist();
  });
}

function tagStaticElements() {
  document.querySelectorAll('.slide').forEach((slide, sIdx) => {
    let counter = 0;
    const candidates = Array.from(slide.querySelectorAll(STATIC_EDITABLE_SELECTOR));
    candidates.forEach((el) => {
      if (el.closest(DYNAMIC_CONTAINERS) || el.matches(DYNAMIC_CONTAINERS)) return;
      if (el.closest('.lg-seg')) return;
      // Avoid making both a parent container and its child editable at once
      if (el.querySelector(STATIC_EDITABLE_SELECTOR)) return;

      const key = `s${sIdx + 1}-t${counter++}`;
      el.dataset.editKey = key;
      if (Object.prototype.hasOwnProperty.call(editsStore, key)) {
        el.innerHTML = editsStore[key];
      }
      bindEditableElement(el);
    });
  });

  // Also restore any saved speaker notes into deckRef.slidesMeta
  if (deckRef?.slidesMeta) {
    deckRef.slidesMeta.forEach((meta, idx) => {
      const noteKey = `notes-slide-${idx + 1}`;
      if (Object.prototype.hasOwnProperty.call(editsStore, noteKey)) {
        meta.notes = editsStore[noteKey];
      }
    });
    const notesBody = document.getElementById('notes-body');
    if (notesBody) {
      notesBody.dataset.editKey = '__active_note__';
      notesBody.textContent = deckRef.slidesMeta[deckRef.current]?.notes || '';
      bindEditableElement(notesBody);
    }
  }
}

/**
 * Call whenever dynamic tab content (Slide 03 / Slide 09) re-renders
 */
export function refreshEditableRegion(container = document) {
  container.querySelectorAll('[data-edit-key]').forEach((el) => {
    const key = el.dataset.editKey;
    if (key && key !== '__active_note__' && Object.prototype.hasOwnProperty.call(editsStore, key)) {
      if (document.activeElement !== el) {
        el.innerHTML = editsStore[key];
      }
    }
    bindEditableElement(el);
    el.setAttribute('contenteditable', isEditing ? 'true' : 'false');
    el.setAttribute('spellcheck', 'false');
  });
}

function setEditMode(next) {
  isEditing = Boolean(next);
  document.documentElement.classList.toggle('is-editing', isEditing);

  if (editBtnEl) {
    editBtnEl.setAttribute('aria-pressed', String(isEditing));
    editBtnEl.title = isEditing ? '退出编辑模式 (E)' : '进入页面编辑模式 (E)';
  }
  if (toolbarEl) {
    toolbarEl.classList.toggle('is-open', isEditing);
    toolbarEl.setAttribute('aria-hidden', String(!isEditing));
  }
  if (statusEl && isEditing) {
    const count = Object.keys(editsStore).length;
    statusEl.textContent = count > 0 ? `编辑模式 · 已有 ${count} 处保存` : '编辑模式 · 点击任意文字即可修改';
  }

  refreshEditableRegion(document);

  if (!isEditing && document.activeElement?.isContentEditable) {
    document.activeElement.blur();
  }
}

function exportEditedHtml() {
  persistEdits();

  const clone = document.documentElement.cloneNode(true);
  clone.classList.remove('is-editing');

  clone.querySelectorAll('[contenteditable]').forEach((el) => {
    el.removeAttribute('contenteditable');
    el.removeAttribute('spellcheck');
    el.removeAttribute('data-edit-bound');
  });

  const tb = clone.querySelector('#edit-toolbar');
  if (tb) {
    tb.classList.remove('is-open');
    tb.setAttribute('aria-hidden', 'true');
  }
  const btn = clone.querySelector('#btn-edit');
  if (btn) btn.setAttribute('aria-pressed', 'false');

  // Embed edits map so dynamic tab views and speaker notes also restore offline
  let embed = clone.querySelector('#embedded-slide-edits');
  if (!embed) {
    embed = document.createElement('script');
    embed.id = 'embedded-slide-edits';
    embed.type = 'application/json';
    clone.querySelector('head')?.appendChild(embed);
  }
  embed.textContent = JSON.stringify(editsStore, null, 2);

  const html = '<!DOCTYPE html>\n' + clone.outerHTML;
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'llm-narrative-slides-edited.html';
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);

  if (statusEl) statusEl.textContent = '已导出 HTML 文件';
}

function resetAllEdits() {
  const ok = window.confirm('确定撤销全部手动修改并恢复默认内容吗？');
  if (!ok) return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  window.location.reload();
}

export function initSlideEditor(deck) {
  deckRef = deck;
  editBtnEl = document.getElementById('btn-edit');
  toolbarEl = document.getElementById('edit-toolbar');
  statusEl = document.getElementById('edit-status');

  tagStaticElements();
  refreshEditableRegion(document);

  editBtnEl?.addEventListener('click', () => setEditMode(!isEditing));
  document.getElementById('btn-done-edit')?.addEventListener('click', () => setEditMode(false));
  document.getElementById('btn-export-html')?.addEventListener('click', exportEditedHtml);
  document.getElementById('btn-reset-edits')?.addEventListener('click', resetAllEdits);

  // Keyboard shortcut 'E' toggles edit mode when not typing inside an editable field
  window.addEventListener('keydown', (e) => {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const activeEl = document.activeElement;
    const tag = activeEl?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || activeEl?.isContentEditable) return;
    if (deckRef?.overviewOpen) return;
    if (e.key.toLowerCase() === 'e') {
      e.preventDefault();
      setEditMode(!isEditing);
    }
  });

  // Allow optional ?edit=1 query parameter to launch directly into edit mode
  if (new URLSearchParams(window.location.search).get('edit') === '1') {
    setEditMode(true);
  }
}

/**
 * ResearchSlide v3 — Offline Theme-Aware KaTeX Renderer Helper
 */

function resolveThemeColor(tex) {
  const sig = getComputedStyle(document.documentElement).getPropertyValue('--signal').trim() || '#C15F3C';
  return tex.replace(/#C4301D|#0071E3|#C15F3C/gi, sig);
}

export function renderTex(el, tex, displayMode = false) {
  if (!el) return;
  if (window.katex) {
    window.katex.render(resolveThemeColor(tex), el, {
      displayMode,
      throwOnError: false,
      strict: false,
    });
  } else {
    el.textContent = tex;
  }
}

export function renderAllMath(root = document) {
  if (!window.katex) return;
  root.querySelectorAll('[data-tex]').forEach((el) => {
    renderTex(el, el.dataset.tex, false);
  });
  root.querySelectorAll('[data-tex-block]').forEach((el) => {
    renderTex(el, el.dataset.texBlock, true);
  });
}

window.addEventListener('deck:themechange', () => renderAllMath(document));

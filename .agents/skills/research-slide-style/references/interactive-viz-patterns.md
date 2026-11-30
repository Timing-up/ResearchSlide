# Interactive Visualization, KaTeX & QA Engineering Patterns

## 1. Stage-Scale-Safe HiDPI Canvas (`js/motion.js`)

The 16:9 stage (`1440 × 810`) scales to any viewport via CSS `transform: scale(...)` on `.deck-stage-wrap`.

- **Canvas Resizing**: Always measure logical dimensions with `canvas.clientWidth` / `canvas.clientHeight` (NEVER `getBoundingClientRect()`, which returns scaled screen pixels and corrupts DPR). Clamp `dpr = Math.min(2, window.devicePixelRatio || 1)`.
- **Pointer Hit-Testing**: Always normalize pointer coordinates against the live bounding box:
  ```js
  const rect = canvas.getBoundingClientRect();
  const { w, h } = ctrl.getSize();
  const mx = ((e.clientX - rect.left) / rect.width) * w;
  const my = ((e.clientY - rect.top) / rect.height) * h;
  ```
- **Slide-Scoped rAF Lifecycle**: `createSlideCanvas(canvas, slideIndex, onFrame)` runs `requestAnimationFrame` ONLY while `slideIndex` matches the active slide (pausing cleanly on `deck:slidechange`), draws an immediate synchronous frame on mount/theme change for crisp screenshots/PDF export, and honors `prefers-reduced-motion`.
- **Smooth Motion**: Use frame-rate-independent exponential damping `damp(cur, target, lambda, dt)` everywhere (`weights`, radar polygons, Pareto scatter morphs, clock angles). Seed initial state directly to the default selection so frame 0 reads accurate final values instead of mid-ramp zeroes.

## 2. Non-Destructive Tab & Segmented Control Pattern

**CRITICAL RULE**: Never replace a `.lg-seg` container's `innerHTML` inside a click handler! Doing so destroys `.lg-seg-thumb` and `.lg-seg-loupe`, breaking both spring-sliding active transitions and the magnifying loupe.

Always use the create-once + toggle-state pattern:
```js
const syncTabActive = () => {
  tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
    const isAct = btn.dataset.key === activeKey;
    btn.classList.toggle('is-active', isAct);
    btn.setAttribute('aria-pressed', String(isAct));
  });
  requestAnimationFrame(() => syncLiquidSegments(tabsHost.parentElement || document));
};

const renderTabs = () => {
  if (!tabsHost.querySelector('.lg-seg-btn')) {
    tabsHost.innerHTML = ITEMS.map(/* buttons */).join('');
    tabsHost.querySelectorAll('.lg-seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKey = btn.dataset.key;
        syncTabActive();
        updateView();
      });
    });
  }
  syncTabActive();
};
```

## 3. Offline Theme-Aware KaTeX (`js/math-katex.js`)

- Vendor `katex.min.css`, `katex.min.js`, and `fonts/*.woff2` locally under `vendor/katex/`.
- In LaTeX markup, always use scoped `\textcolor{#C15F3C}{...}` (NEVER `\color{...}`, which bleeds across all subsequent tokens).
- `resolveThemeColor(tex)` swaps the placeholder hex with live CSS `--signal` and re-renders automatically on `deck:themechange`.

## 4. Canvas Layout & Typography Hygiene

- **Minimum Font Size**: Keep canvas labels `>= 12px` mono / `>= 13.5px` sans; primary titles `16px–22px`.
- **Exact Text Truncation**: For CJK + Latin strings inside fixed-width canvas cards, never guess width by character count; always measure with `ctx.measureText(str).width` and trim cleanly with `…`.
- **Badge De-Collision**: When drawing percentage badges along adjacent curves/ribbons, stagger curve parameter `u` (e.g., `0.36`, `0.68`, `0.52`), queue badges, and render them in a top pass using rounded pill `ctx.roundRect()` so labels never overlap curves or each other.
- **Flex Kicker Integrity**: Add `flex-shrink: 0; white-space: nowrap;` to left labels in key-value rows, and allow `.apple-chip` inside narrow side panels to wrap cleanly (`max-width: 100%; white-space: normal;`).

## 5. Pre-Handoff Verification Checklist

1. Run `for f in js/*.js js/viz/*.js data/*.js; do node --check "$f"; done` — zero syntax errors.
2. Verify every `createSlideCanvas(canvas, slideIndex, ...)` index matches its 0-based `.slide` order and every `<canvas id="...">` matches its JS selector.
3. Capture and inspect headless Chrome screenshots (`1480 × 850`) across:
   - All 12 slides in Light mode (`?theme=light#slide-N`)
   - Key glass-heavy slides in Dark mode (`?theme=dark#slide-N`) — verify kicker readability and bottom-right dock icon/label contrast
   - Active magnifying loupe mid-glide (`?demoLoupe=0.38#slide-9`) — verify crisp alignment, zero double-letter ghosting, and balanced pill proportions.
4. Keep local static preview server running and bump `?v=N` query params on `styles/*.css` and `js/main.js` whenever updating assets under a simple static HTTP server.


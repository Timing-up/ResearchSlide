# Design Tokens, Liquid Glass Materiality & Magnifying Loupe Specs

## 1. Anthropic Claude Dual-Theme Palette (`styles/tokens.css`)

Keep the entire deck strictly anchored to warm monochrome ink + a single terracotta-clay accent.

| Token | Light Mode (Warm Parchment) | Dark Mode (Warm Charcoal) | Usage |
| :--- | :--- | :--- | :--- |
| `--canvas` | `#FAF9F5` | `#171715` | Slide stage primary surface |
| `--canvas-2` | `#F2EFE9` | `#21201D` | Subtle radial paper falloff |
| `--backdrop` | `#E7E3DA` | `#0E0E0D` | Outer viewport surround |
| `--ink` | `#141413` | `#F4F2EC` | Primary headings & data |
| `--ink-2` | `#4A4945` | `#BDB9B0` | Secondary body & labels |
| `--ink-3` | `#7A7770` | `#8C887F` | Mono kickers, axes, footnotes |
| `--ink-ghost` | `#CFCAC0` | `#3F3E3A` | Inactive rail ticks & ghost dots |
| `--signal` | `#C15F3C` | `#E07D5A` | Single focal accent (active curves, emphasis, active tabs) |
| `--signal-rgb` | `193, 95, 60` | `224, 125, 90` | Canvas `rgba()` & subtle glass tints |
| `--rule` | `rgba(20, 20, 19, 0.105)` | `rgba(244, 242, 236, 0.12)` | Precision hairline dividers |

### Typography & Concentric Radii
- **Display**: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "PingFang SC", "Helvetica Neue", sans-serif` (headlines `38px`, weight `600`, tracking `-0.032em`; cover `84px`, weight `700`, tracking `-0.042em`).
- **Body**: `-apple-system, BlinkMacSystemFont, "SF Pro Text", "PingFang SC", "Helvetica Neue", sans-serif` (`>= 13.5px`).
- **Serif (quotes only)**: `"New York", "Iowan Old Style", Georgia, serif`.
- **Mono**: `"SF Mono", "JetBrainsMono NF", Menlo, monospace` (always `font-variant-numeric: tabular-nums`).
- **Concentric Radii**: Stage `--r-stage: 20px`, Major Glass Panels `--r-panel: 24px`, Cards `--r-card: 20px`, Inner Highlight Boxes `--r-inner: 13px`, Capsules/Rails/Pills `--r-pill: 999px`.

## 2. iOS 26 Liquid Glass Optical Stack (`.liquid-glass`)

Build every glass surface from 4 layered physical cues instead of a flat translucent white box:

1. **Translucent Quartz Body**: directional gradient `--glass-bg` + `backdrop-filter: blur(20px) saturate(165%) brightness(1.02)` (dark mode uses deeper warm charcoal body `rgba(46,45,42,0.62) → rgba(30,29,27,0.46)` so foreground text always maintains high contrast).
2. **Progressive Snell Bevel Refraction**: `js/liquid-glass-optics.js` synthesizes a rounded-rect surface-normal PNG data URL (`R=dx`, `G=dy`, flat neutral `(128,128)` center so text never distorts, smooth curved rim) injected into `<feImage id="ios-panel-lens-map">` for Chromium (`html.has-svg-refraction`). Safari gracefully uses native `backdrop-filter` blur/saturate.
3. **Curved Dome Gloss + Cursor Caustic (`::before`)**: combines a static upper dome sheen (`--glass-dome`) with a live `radial-gradient(320px circle at var(--mx) var(--my), var(--glass-glint), transparent 62%)` tracked on `pointermove`.
4. **Dual-Diagonal Specular Bevel Rim (`::after`)**: `1.5px` padding masked with `-webkit-mask-composite: xor` / `mask-composite: exclude` over `--glass-rim-grad` (135° bright white + 315° warm quartz-clay reflection).

### Critical CSS Compositing Caveat
- Never apply `backdrop-filter: url(#svg-filter)` to a child inside an ancestor that also has `backdrop-filter`, or on `position: fixed` utility docks (causes Chromium backdrop-root clipping or dark-text compositing glitches). Keep `.lg-seg` track free of `backdrop-filter` and keep `.deck-dock` on pure CSS `backdrop-filter`.

## 3. Floating Vertical Navigation Spine (`.nav-rail-capsule`)

- Anchored at `right: 22px; top: 50%; transform: translateY(-50%)` inside `.deck-stage` (reserve `--mx-right: 98px` slide padding so content never collides).
- Contains chevron up/down buttons, `N` precision hairline ticks, and a gliding `.rail-active-drop` crystal indicator whose `translate3d(0, activeTick.offsetTop, 0)` springs smoothly on slide change.
- Hovering any tick creates a magnetic width wave on neighboring ticks (`:has(+ .rail-tick:hover)`) and pops out a rounded Liquid Glass `.rail-tip` pill showing `<page-num> <shortTitle>`.

## 4. Cursor-Tracking Liquid Glass Magnifying Loupe (`.lg-seg-loupe`)

Implemented in `js/liquid-loupe.js` + `styles/deck.css` for all `.lg-seg` segmented tab bars:
- **Compact Jewel Proportions**: `top: 2px; bottom: 2px;` (sleekly nested inside the pill track), width `button.offsetWidth - 2px` smoothly interpolated across neighbor widths as the cursor crosses tab boundaries.
- **True Cross-Browser Optical Magnification (`1.065×`)**:
  - `.lg-seg-loupe` (`z-index: 5; overflow: hidden`) carries a frosted crystal backing (`rgba(255,255,255,0.94)` light / `rgba(66,64,59,0.94)` dark) that cleanly masks the `1.0×` text directly underneath (preventing double-letter ghosting).
  - Inside sits `.lg-seg-loupe-zoom` (`top: -2px` to cancel the loupe's `top: 2px` offset) cloning each tab's exact `offsetLeft / offsetWidth / innerHTML` and projecting it via:
    ```js
    zoom.style.transformOrigin = `${(x + w * 0.5).toFixed(2)}px ${(segH * 0.5).toFixed(2)}px`;
    zoom.style.transform = `translate3d(${(-x).toFixed(2)}px, 0, 0) scale(1.065)`;
    ```
- **Fluid Motion Physics**: rAF exponential damping (`kPos`, `kWidth`, `kAlpha`), 80% direct cursor tracking + 20% soft tab-center magnetism, subtle velocity stretch (`<= 5.5%`), velocity-driven top dome glint (`--glint-x`), and tactile click press rebound (`pressBoost`). Idle loop stops cleanly at 0% CPU.


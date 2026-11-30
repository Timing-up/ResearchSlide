---
name: research-slide-style
description: >-
  Build interactive, offline-ready web academic presentation decks ("ResearchSlide")
  combining Anthropic Claude warm minimalist palette, Apple UI concentric geometry,
  iOS 26 Liquid Glass materiality (specular bevels, floating vertical guide rail,
  and cursor-tracking optical magnifying loupe tabs), and a reusable 12-slide
  "管中窥豹" literature seminar structure. Use when the user asks to create or
  restyle an academic paper reading PPT, research group seminar deck, or technical
  web slide presentation in this aesthetic.
---

# ResearchSlide Style — Academic Literature Seminar Deck Skill

Create high-craft, 100% offline-ready HTML/CSS/JS academic presentations that fuse:
1. **Anthropic Claude Visual Restraint**: calm warm parchment / deep warm charcoal monochrome with a single terracotta-clay accent (`#C15F3C` light / `#E07D5A` dark) and a clean, wave-free static studio background.
2. **Apple UI & iOS 26 Liquid Glass Craft**: concentric corner geometry, native SF Pro / PingFang SC typography, 135°/315° dual-diagonal masked specular rims, cursor-tracking glass glint, a right-edge floating glass vertical navigation spine, and a continuous spring-damped **Liquid Glass Magnifying Loupe** across segmented sub-tabs.
3. **Visual-First "管中窥豹" Paper Reading Narrative**: a reusable 12-slide seminar arc covering *Background → Core Method → Evidence → Research Taste → Transferable Takeaways → Critical Reflections & Future Ideas*, replacing static paper screenshots and prose walls with 60fps interactive canvases and offline KaTeX math.

## Reference Modules (Read On Demand)

- **Color tokens, Liquid Glass CSS, and Loupe specs**: [design-tokens-and-glass.md](./references/design-tokens-and-glass.md)
- **Reusable 12-slide literature seminar outline**: [seminar-narrative-blueprint.md](./references/seminar-narrative-blueprint.md)
- **Interactive Canvas, KaTeX, motion physics, and QA guardrails**: [interactive-viz-patterns.md](./references/interactive-viz-patterns.md)

## Non-Negotiable Aesthetic Rules

- **Zero AI Design Slop**: Never use rainbow neon gradients, multi-color dashboard boxes, moving wavy background ribbons, or walls of explanatory text. Let whitespace, typography, and live interactive diagrams explain the concepts visually.
- **Zero Static Paper Crops**: Do not paste cropped screenshots of paper figures. Rebuild key diagrams, curves, attention flows, and ablations as living, interactive HiDPI Canvas animations.
- **Calm Background + Crisp Glass Contrast**: Keep `.deck-stage` on a quiet, static warm paper / charcoal surface (`#FAF9F5` light / `#171715` dark). Reserve Liquid Glass strictly for purposeful optical surfaces: floating formula bars, right-hand inspector panels, KPI lenses, the vertical navigation rail, segmented tab controls, and the utility dock.
- **High Lecture-Hall Legibility**: Enforce a `>= 13px` floor across CSS and Canvas labels, bold tight-tracked `38px–40px` sans display headlines, `tabular-nums` on every live number, and offline vendored KaTeX for every equation.

## Standard Build Workflow

1. **Extract & Structure Paper Data (`data/<paper>.js`)**
   - Define the 12-slide `SLIDES_META` (`id`, `section`, `shortTitle`, `title`, `summary`, `duration`, `notes`) following the 6-act blueprint in [seminar-narrative-blueprint.md](./references/seminar-narrative-blueprint.md).
   - Store all verified benchmark tables, ablation deltas, architecture specs, and LaTeX equation strings cleanly in data modules.
2. **Scaffold the Core Shell & Design System**
   - Load offline `vendor/katex/`, `styles/tokens.css`, `styles/deck.css`, and `styles/slides.css` (using cache-busting query versions when iterating locally).
   - Wire `js/deck-engine.js` (vertical depth-glide transitions, wheel/trackpad/keyboard/touch navigation, right-edge `.nav-rail-capsule` with gliding `.rail-active-drop`, SF-icon `.deck-dock`, Speaker Notes `N`, Overview `G`, Light/Dark `T`, Print PDF).
   - Wire `js/liquid-glass-optics.js` (Snell bevel SVG displacement maps) and `js/liquid-loupe.js` (cursor-following `1.065×` optical magnifying loupe on all `.lg-seg` tab bars).
3. **Author Interactive Visualizations (`js/viz/`)**
   - Every visualization uses `createSlideCanvas(canvas, slideIndex, onFrame)` from `js/motion.js` so animations run ONLY on the active slide, read live CSS theme tokens via `getPalette()`, and respect `prefers-reduced-motion`.
   - Follow the DOM persistence and pointer-normalization rules in [interactive-viz-patterns.md](./references/interactive-viz-patterns.md) — specifically, **never overwrite `.lg-seg` via `innerHTML` on click** so the sliding thumb and magnifying loupe stay intact.
4. **Verify Syntax, Visual Craft, and Both Themes**
   - Syntax-check every ES module with `node --check`.
   - Serve locally (`python3 -m http.server <port> --bind 127.0.0.1`) and visually inspect rendered screenshots across **Light mode, Dark mode, and mid-glide magnifying loupe (`?demoLoupe=0.38`)** to verify zero text overflow, zero badge collisions, crisp KaTeX formulas, high dark-mode dock/kicker contrast, and balanced spacing before delivery.


/**
 * ResearchSlide v6 — Anthropic Claude × iOS 26 Liquid Glass & Magnifier Loupe Entrypoint
 */

import { SLIDES_META } from '../data/attention-paper.js?v=6';
import { ResearchDeck } from './deck-engine.js?v=6';
import { renderAllMath } from './math-katex.js?v=6';
import { initLiquidGlassOptics } from './liquid-glass-optics.js?v=6';
import { initLiquidLoupe } from './liquid-loupe.js?v=7';
import { mountCoverField } from './viz/viz-cover-field.js?v=6';
import { mountBackgroundViz } from './viz/viz-background.js?v=6';
import { mountBottleneckViz } from './viz/viz-bottleneck.js?v=6';
import { mountArchitectureViz } from './viz/viz-architecture.js?v=6';
import { mountSdpaPlayground } from './viz/viz-sdpa-playground.js?v=6';
import { mountMultiHeadViz } from './viz/viz-multihead-arcs.js?v=6';
import { mountPositionalViz } from './viz/viz-positional-encoding.js?v=6';
import { mountBenchmarksViz, mountWsjBars } from './viz/viz-benchmarks.js?v=6';
import { mountResearchTasteViz } from './viz/viz-research-taste.js?v=6';
import { mountTakeawaysViz } from './viz/viz-takeaways.js?v=6';
import { mountFutureIdeasViz } from './viz/viz-future-ideas.js?v=6';
import { mountClosingLineage } from './viz/viz-closing-lineage.js?v=6';

document.addEventListener('DOMContentLoaded', () => {
  initLiquidGlassOptics();
  renderAllMath(document);

  mountCoverField(document.getElementById('viz-cover-canvas'));
  mountBackgroundViz();
  mountBottleneckViz();
  mountArchitectureViz();
  mountSdpaPlayground();
  mountMultiHeadViz();
  mountPositionalViz();
  mountBenchmarksViz();
  mountWsjBars();
  mountResearchTasteViz();
  mountTakeawaysViz();
  mountFutureIdeasViz();
  mountClosingLineage();

  window.__RESEARCH_DECK__ = new ResearchDeck({ slidesMeta: SLIDES_META });
  initLiquidLoupe();
});

/**
 * ResearchSlide v5.2 — Real iOS 26 Liquid Glass Optical Bevel & Magnifier Lens Generator
 * Procedurally synthesizes 3 physical optical displacement maps into inline SVG <feImage>:
 *   1) #ios-panel-lens-map : flat distortion-free center + curved Snell bevel rim (for cards/panels)
 *   2) #ios-pill-lens-map  : pill capsule bevel refraction (for floating rails/thumbs)
 *   3) #ios-loupe-lens-map : TRUE convex magnifying-glass dome (gentle optical magnification
 *      across interior + strong Snell perimeter curvature) for the cursor-tracking tab loupe!
 */

function buildBevelDisplacementDataUrl(width, height, borderRadiusRatio, bevelRatio) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const minDim = Math.min(width, height);
  const r = Math.min(minDim * borderRadiusRatio, halfW, halfH);
  const bevel = Math.max(4, minDim * bevelRatio);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const px = Math.abs(x + 0.5 - halfW) - (halfW - r);
      const py = Math.abs(y + 0.5 - halfH) - (halfH - r);
      const qx = Math.max(px, 0);
      const qy = Math.max(py, 0);
      const outside = Math.hypot(qx, qy);
      const inside = Math.min(Math.max(px, py), 0);
      const sdf = outside + inside - r;
      const distIn = Math.max(0, -sdf);

      let dx = 0;
      let dy = 0;

      if (distIn < bevel) {
        let nx = 0;
        let ny = 0;
        if (px > 0 || py > 0) {
          const len = Math.hypot(qx, qy) || 1;
          nx = (qx / len) * (x + 0.5 >= halfW ? 1 : -1);
          ny = (qy / len) * (y + 0.5 >= halfH ? 1 : -1);
        } else if (px > py) {
          nx = x + 0.5 >= halfW ? 1 : -1;
        } else {
          ny = y + 0.5 >= halfH ? 1 : -1;
        }

        const u = 1 - distIn / bevel;
        const curve = Math.sin(u * Math.PI * 0.5);
        const mag = curve * curve;
        dx = -nx * mag;
        dy = -ny * mag;
      }

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(128 + dx * 120);
      data[idx + 1] = Math.round(128 + dy * 120);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

/**
 * Generates a real physical convex magnifying-glass pill displacement map:
 * - Inside the dome: gentle inward sample offset -> enlarges background content cleanly
 * - Along the curved rim: pronounced convex glass edge refraction (Snell rim bend!)
 */
function buildMagnifierLoupeDataUrl(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const img = ctx.createImageData(width, height);
  const data = img.data;
  const halfW = width * 0.5;
  const halfH = height * 0.5;
  const r = halfH; // Full capsule pill ends
  const rimWidth = height * 0.32;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const ux = (x + 0.5 - halfW) / halfW; // [-1, 1]
      const uy = (y + 0.5 - halfH) / halfH; // [-1, 1]

      // Signed distance to pill boundary
      const px = Math.abs(x + 0.5 - halfW) - (halfW - r);
      const py = Math.abs(y + 0.5 - halfH) - (halfH - r);
      const qx = Math.max(px, 0);
      const qy = Math.max(py, 0);
      const sdf = Math.hypot(qx, qy) + Math.min(Math.max(px, py), 0) - r;
      const distIn = Math.max(0, -sdf);

      // Gentle optical magnification field across entire dome (pulls samples slightly toward center)
      let dx = -ux * 0.24;
      let dy = -uy * 0.30;

      // Strong convex Snell glass edge lensing near the perimeter rim
      if (distIn < rimWidth) {
        let nx = 0;
        let ny = 0;
        if (px > 0 || py > 0) {
          const len = Math.hypot(qx, qy) || 1;
          nx = (qx / len) * (x + 0.5 >= halfW ? 1 : -1);
          ny = (qy / len) * (y + 0.5 >= halfH ? 1 : -1);
        } else if (px > py) {
          nx = x + 0.5 >= halfW ? 1 : -1;
        } else {
          ny = y + 0.5 >= halfH ? 1 : -1;
        }

        const edge = 1 - distIn / rimWidth; // 0 inside -> 1 at rim
        const rimCurve = Math.pow(Math.sin(edge * Math.PI * 0.5), 1.8);
        dx += -nx * rimCurve * 0.72;
        dy += -ny * rimCurve * 0.72;
      }

      dx = Math.max(-1, Math.min(1, dx));
      dy = Math.max(-1, Math.min(1, dy));

      const idx = (y * width + x) * 4;
      data[idx] = Math.round(128 + dx * 124);
      data[idx + 1] = Math.round(128 + dy * 124);
      data[idx + 2] = 128;
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL('image/png');
}

export function initLiquidGlassOptics() {
  const panelMapEl = document.getElementById('ios-panel-lens-map');
  const pillMapEl = document.getElementById('ios-pill-lens-map');
  const loupeMapEl = document.getElementById('ios-loupe-lens-map');

  if (panelMapEl) {
    const panelUrl = buildBevelDisplacementDataUrl(220, 140, 0.20, 0.17);
    panelMapEl.setAttribute('href', panelUrl);
    panelMapEl.setAttributeNS('http://www.w3.org/1999/xlink', 'href', panelUrl);
  }
  if (pillMapEl) {
    const pillUrl = buildBevelDisplacementDataUrl(220, 64, 0.50, 0.34);
    pillMapEl.setAttribute('href', pillUrl);
    pillMapEl.setAttributeNS('http://www.w3.org/1999/xlink', 'href', pillUrl);
  }
  if (loupeMapEl) {
    const loupeUrl = buildMagnifierLoupeDataUrl(240, 68);
    loupeMapEl.setAttribute('href', loupeUrl);
    loupeMapEl.setAttributeNS('http://www.w3.org/1999/xlink', 'href', loupeUrl);
  }

  const isChromium = Boolean(window.chrome) || /Chrome|Chromium|Edg\//.test(navigator.userAgent);
  const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
  if (isChromium && !isSafari) {
    document.documentElement.classList.add('has-svg-refraction');
  }
}

import * as THREE from 'three';

/**
 * Loads an SVG/PNG illustration onto a Mesh, automatically matching
 * its aspect ratio so artwork never stretches.
 */
export function loadArtworkIntoMesh(mesh, url, { targetHeight, targetWidth } = {}) {
  if (!url) return;
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => {
    // Rasterize SVGs cleanly via offscreen canvas so SVGs without width/height attrs render in WebGL
    const rawW = img.naturalWidth || img.width || 512;
    const rawH = img.naturalHeight || img.height || 512;
    const aspect = rawW / rawH || 1;

    const canvas = document.createElement('canvas');
    const maxDim = 1024;
    if (aspect >= 1) {
      canvas.width = maxDim;
      canvas.height = Math.round(maxDim / aspect);
    } else {
      canvas.height = maxDim;
      canvas.width = Math.round(maxDim * aspect);
    }
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    mesh.material.map = texture;
    mesh.material.alphaTest = 0.04;
    mesh.material.needsUpdate = true;

    if (targetHeight) {
      mesh.scale.set(targetHeight * aspect, targetHeight, 1);
    } else if (targetWidth) {
      mesh.scale.set(targetWidth, targetWidth / aspect, 1);
    }
  };
  img.onerror = () => {
    // Keep fallback silently if absent.
  };
  img.src = url;
}

/**
 * Generates Heirloom Pichwai scalloped signboard textures for clickable 3D placards.
 */
export function createSignTexture({
  title,
  subtitle,
  extraLine = '',
  cta,
  bgTop = '#fcf8f0',
  bgBottom = '#f0e5d1',
  textColor = '#162936',
  subColor = '#4a3321',
  accentTextColor = '#9e333e',
  border = '#c89d4c',
  ctaBg = '#9e333e',
  ctaText = '#f6efe2',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 480;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Double gold scalloped-corner heirloom frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.72;
  ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;

  // Corner sindoor rosettes
  [
    [36, 36],
    [canvas.width - 36, 36],
    [36, canvas.height - 36],
    [canvas.width - 36, canvas.height - 36],
  ].forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = ctaBg;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  });

  // Top ornamental divider
  ctx.fillStyle = border;
  ctx.font = '400 26px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦   ─   ✦', canvas.width / 2, 88);

  // Main Serif Title
  ctx.fillStyle = textColor;
  ctx.font = '600 62px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, canvas.width / 2, extraLine ? 158 : 176);

  // Subtitle
  ctx.fillStyle = subColor;
  ctx.font = '600 27px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, extraLine ? 210 : 234);

  // Optional Barat / Venue highlight line
  if (extraLine) {
    ctx.fillStyle = accentTextColor;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(extraLine, canvas.width / 2, 256);
  }

  // Rule
  const ruleY = extraLine ? 290 : 276;
  ctx.strokeStyle = border;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(185, ruleY);
  ctx.lineTo(canvas.width - 185, ruleY);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Sindoor / Paper Pill CTA
  const btnY = extraLine ? 328 : 318;
  ctx.fillStyle = ctaBg;
  roundRect(ctx, 206, btnY, 356, 74, 37);
  ctx.fill();

  ctx.fillStyle = ctaText;
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(cta.toUpperCase(), canvas.width / 2, btnY + 46);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createTransparentPlaceholder() {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  return new THREE.CanvasTexture(canvas);
}

function roundRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

import * as THREE from 'three';

/**
 * Loads a transparent PNG illustration onto a Mesh, automatically adjusting
 * the mesh's aspect ratio to match the image dimensions so artwork never stretches.
 */
export function loadArtworkIntoMesh(mesh, url, { targetHeight, targetWidth } = {}) {
  if (!url) return;
  const loader = new THREE.TextureLoader();
  loader.load(
    url,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      mesh.material.map = texture;
      mesh.material.alphaTest = 0.04;
      mesh.material.needsUpdate = true;

      const img = texture.image;
      if (img && img.width && img.height) {
        const aspect = img.width / img.height;
        if (targetHeight) {
          mesh.scale.set(targetHeight * aspect, targetHeight, 1);
        } else if (targetWidth) {
          mesh.scale.set(targetWidth, targetWidth / aspect, 1);
        }
      }
    },
    undefined,
    () => {
      // Keep fallback texture silently if image is absent.
    },
  );
}

/**
 * Generates ornate high-DPI signboard textures for clickable 3D placards.
 */
export function createSignTexture({
  title,
  subtitle,
  cta,
  bgTop = '#18244f',
  bgBottom = '#0b122b',
  border = '#e6c373',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 400;
  const ctx = canvas.getContext('2d');

  // Rich vertical gradient background
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Double gold scalloped-corner frame
  ctx.strokeStyle = border;
  ctx.lineWidth = 9;
  ctx.strokeRect(16, 16, canvas.width - 32, canvas.height - 32);
  ctx.lineWidth = 2;
  ctx.globalAlpha = 0.65;
  ctx.strokeRect(30, 30, canvas.width - 60, canvas.height - 60);
  ctx.globalAlpha = 1;

  // Corner diamond rosettes
  [
    [30, 30],
    [canvas.width - 30, 30],
    [30, canvas.height - 30],
    [canvas.width - 30, canvas.height - 30],
  ].forEach(([cx, cy]) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = border;
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
  });

  // Top ornamental divider
  ctx.fillStyle = border;
  ctx.font = '400 22px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('✦   ─   ✦', canvas.width / 2, 82);

  // Main Serif Title
  ctx.fillStyle = '#fcf6eb';
  ctx.font = '600 54px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, canvas.width / 2, 152);

  // Subtitle
  ctx.fillStyle = border;
  ctx.font = '500 26px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 208);

  // Subtle horizontal rule
  ctx.strokeStyle = border;
  ctx.globalAlpha = 0.45;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(150, 238);
  ctx.lineTo(canvas.width - 150, 238);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Gilded Pill CTA button
  const btnGrad = ctx.createLinearGradient(170, 268, 470, 326);
  btnGrad.addColorStop(0, '#efd189');
  btnGrad.addColorStop(1, '#cfa14b');
  ctx.fillStyle = btnGrad;
  roundRect(ctx, 166, 266, 308, 62, 31);
  ctx.fill();

  ctx.fillStyle = '#1b1105';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(cta.toUpperCase(), canvas.width / 2, 305);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

/**
 * Generates an empty transparent placeholder texture so meshes wait cleanly
 * until the PNG artwork loads.
 */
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

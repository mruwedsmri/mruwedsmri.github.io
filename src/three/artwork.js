import * as THREE from 'three';

/**
 * Loads an optional transparent PNG from `public/images/` into a material;
 * if the file hasn't been added yet, keeps the procedural fallback texture.
 */
export function applyCustomImageFallback(material, url) {
  if (!url) return;
  const loader = new THREE.TextureLoader();
  loader.load(
    url,
    (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      material.map = texture;
      material.needsUpdate = true;
    },
    undefined,
    () => {
      // File not present yet — keep procedural illustration silently.
    },
  );
}

/**
 * Generates crisp hanging signboard textures for clickable 3D markers.
 */
export function createSignTexture({ title, subtitle, cta, bg = '#131d42', border = '#e5c377' }) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 320;
  const ctx = canvas.getContext('2d');

  // Card background
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Double gold border
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
  ctx.lineWidth = 2;
  ctx.strokeRect(26, 26, canvas.width - 52, canvas.height - 52);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbf6ec';
  ctx.font = '600 46px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, canvas.width / 2, 112);

  ctx.fillStyle = border;
  ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(subtitle, canvas.width / 2, 166);

  // Pill CTA
  ctx.fillStyle = border;
  roundRect(ctx, 136, 206, 240, 52, 26);
  ctx.fill();

  ctx.fillStyle = '#1b1206';
  ctx.font = '700 21px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(cta.toUpperCase(), canvas.width / 2, 239);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Generates transparent 2.5D placeholder illustrations for each celebration
 * until Mrunal drops final PNG artwork into `public/images/`.
 */
export function createCoupleIllustrationTexture(variant) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 760;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const paletteMap = {
    sangeet: {
      leftOutfit: '#1d2d66',
      rightOutfit: '#b8294c',
      accent: '#f0c975',
      aura: 'rgba(240, 201, 117, 0.22)',
    },
    wedding: {
      leftOutfit: '#f6ead4',
      rightOutfit: '#b82836',
      accent: '#f2a93b',
      aura: 'rgba(242, 169, 59, 0.24)',
    },
    reception: {
      leftOutfit: '#181c2e',
      rightOutfit: '#d8b46e',
      accent: '#f7e5bd',
      aura: 'rgba(216, 180, 110, 0.22)',
    },
  };

  const theme = paletteMap[variant] || paletteMap.wedding;

  // Soft golden halo behind couple
  const grad = ctx.createRadialGradient(320, 340, 30, 320, 340, 250);
  grad.addColorStop(0, theme.aura);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(40, 60, 560, 560);

  // Decorative arch halo line
  ctx.strokeStyle = theme.accent;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(320, 340, 205, Math.PI, 0);
  ctx.stroke();

  // Partner 1 silhouette (left)
  drawStylizedFigure(ctx, {
    x: 248,
    baseY: 690,
    outfit: theme.leftOutfit,
    accent: theme.accent,
    flared: false,
    raisedArm: variant === 'sangeet',
  });

  // Partner 2 silhouette (right)
  drawStylizedFigure(ctx, {
    x: 388,
    baseY: 690,
    outfit: theme.rightOutfit,
    accent: theme.accent,
    flared: true,
    raisedArm: variant === 'sangeet',
  });

  // Joined hands / ring sparkle
  ctx.fillStyle = '#fff5d6';
  ctx.beginPath();
  ctx.arc(318, 412, 9, 0, Math.PI * 2);
  ctx.fill();

  if (variant === 'wedding') {
    // Stylized marigold garland connecting both
    ctx.strokeStyle = '#ff9c33';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(248, 355);
    ctx.quadraticCurveTo(318, 420, 388, 355);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createGateFloralTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const colors = ['#f29f3d', '#e55b6f', '#f9d776', '#45875f'];
  for (let i = 0; i < 34; i += 1) {
    const t = i / 33;
    const x = 64 + t * 640;
    const y = 130 - Math.sin(t * Math.PI) * 84 + Math.sin(i * 1.9) * 8;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.arc(x, y, 16 + (i % 3) * 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function drawStylizedFigure(ctx, { x, baseY, outfit, accent, flared, raisedArm }) {
  // Head
  ctx.fillStyle = '#e7be9c';
  ctx.beginPath();
  ctx.arc(x, baseY - 395, 32, 0, Math.PI * 2);
  ctx.fill();

  // Hair / crown
  ctx.fillStyle = '#24181a';
  ctx.beginPath();
  ctx.arc(x, baseY - 404, 33, Math.PI, 0);
  ctx.fill();

  // Torso & skirt/sherwani
  ctx.fillStyle = outfit;
  ctx.beginPath();
  ctx.moveTo(x - 36, baseY - 350);
  ctx.lineTo(x + 36, baseY - 350);
  ctx.lineTo(x + (flared ? 92 : 44), baseY);
  ctx.lineTo(x - (flared ? 92 : 44), baseY);
  ctx.closePath();
  ctx.fill();

  // Gold border trim
  ctx.strokeStyle = accent;
  ctx.lineWidth = 4;
  ctx.stroke();

  // Raised celebratory arm for Sangeet
  if (raisedArm) {
    ctx.strokeStyle = outfit;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + (flared ? -30 : 30), baseY - 332);
    ctx.lineTo(flared ? x - 62 : x + 62, baseY - 420);
    ctx.stroke();
  }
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

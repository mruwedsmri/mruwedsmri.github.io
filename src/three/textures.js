import * as THREE from 'three';

/**
 * Generates reusable procedural textures for soft bokeh particles,
 * painterly clouds, veined marble, water shimmer streaks, and celestial halos.
 */
export function createSoftGlowTexture(innerRgba = 'rgba(255,244,214,1)', midRgba = 'rgba(255,220,145,0.38)') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.32, midRgba);
  grad.addColorStop(0.7, 'rgba(255,220,145,0.08)');
  grad.addColorStop(1, 'rgba(255,220,145,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCloudTexture(seed = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  let s = seed * 16807;
  const rand = () => {
    s = (s * 48271) % 2147483647;
    return s / 2147483647;
  };

  for (let i = 0; i < 16; i += 1) {
    const cx = 80 + rand() * 352;
    const cy = 96 + (rand() - 0.5) * 44;
    const rx = 46 + rand() * 58;
    const ry = 22 + rand() * 28;
    const grad = ctx.createRadialGradient(cx, cy - ry * 0.2, 4, cx, cy, rx);
    grad.addColorStop(0, 'rgba(255, 252, 246, 0.34)');
    grad.addColorStop(0.55, 'rgba(255, 248, 238, 0.16)');
    grad.addColorStop(1, 'rgba(255, 248, 238, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMarbleTexture({ base = '#f3eadb', vein = 'rgba(182, 162, 134, 0.24)' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Delicate diagonal marble veining
  ctx.strokeStyle = vein;
  for (let i = 0; i < 20; i += 1) {
    ctx.lineWidth = 1 + (i % 3) * 0.9;
    ctx.beginPath();
    let x = Math.random() * 512;
    let y = Math.random() * 512;
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s += 1) {
      x += 40 + Math.random() * 50;
      y += (Math.random() - 0.5) * 60;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createCheckeredDanceFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  const cells = 8;
  const size = canvas.width / cells;

  for (let r = 0; r < cells; r += 1) {
    for (let c = 0; c < cells; c += 1) {
      const light = (r + c) % 2 === 0;
      ctx.fillStyle = light ? '#f4ebdb' : '#19234a';
      ctx.fillRect(c * size, r * size, size, size);

      // Subtle glossy grout inset
      ctx.strokeStyle = light ? 'rgba(195,165,112,0.28)' : 'rgba(229,195,119,0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c * size + 1, r * size + 1, size - 2, size - 2);
    }
  }

  // Outer brass frame border
  ctx.strokeStyle = '#dfb864';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 502);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function createWaterShimmerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  for (let i = 0; i < 180; i += 1) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const w = 14 + Math.random() * 48;
    const h = 1.5 + Math.random() * 2.5;
    const alpha = 0.08 + Math.random() * 0.24;
    ctx.fillStyle = `rgba(255, 244, 214, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.5, h * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 5);
  return tex;
}

/**
 * Generates a subtle translucent rippling water surface overlay that softens
 * planar reflections so the lake reads like calm water instead of a mirror.
 */
export function createWaterRippleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Uniform base lake tone
  ctx.fillStyle = '#d8e6f2';
  ctx.fillRect(0, 0, 512, 512);

  // Soft horizontal wave troughs & crests (tileable vertically & horizontally)
  for (let i = 0; i < 64; i += 1) {
    const y = (i / 64) * 512;
    const bandH = 6 + (i % 4) * 3;
    const isCrest = i % 2 === 0;
    ctx.fillStyle = isCrest ? 'rgba(255, 255, 255, 0.16)' : 'rgba(20, 40, 72, 0.12)';
    for (let k = -1; k <= 1; k += 1) {
      const x = ((i * 89) % 512) + k * 512;
      ctx.beginPath();
      ctx.ellipse(x, y, 68 + (i % 5) * 20, bandH, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  return tex;
}

export function createCrescentMoonTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  // Soft outer halo
  const halo = ctx.createRadialGradient(128, 128, 22, 128, 128, 124);
  halo.addColorStop(0, 'rgba(244, 246, 255, 0.55)');
  halo.addColorStop(0.42, 'rgba(205, 218, 255, 0.16)');
  halo.addColorStop(1, 'rgba(205, 218, 255, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 256);

  // Crisp glowing crescent using offscreen cutout
  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = 256;
  moonCanvas.height = 256;
  const mctx = moonCanvas.getContext('2d');
  mctx.fillStyle = '#f8f6ee';
  mctx.beginPath();
  mctx.arc(128, 128, 52, 0, Math.PI * 2);
  mctx.fill();
  mctx.globalCompositeOperation = 'destination-out';
  mctx.beginPath();
  mctx.arc(150, 114, 45, 0, Math.PI * 2);
  mctx.fill();

  ctx.drawImage(moonCanvas, 0, 0);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFoliageClusterTexture(palette = ['#2f6e52', '#4c8e69', '#77b387', '#1e4a38']) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 256, 256);

  for (let i = 0; i < 42; i += 1) {
    const angle = (i / 42) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
    const dist = Math.random() * 68;
    const x = 128 + Math.cos(angle) * dist;
    const y = 128 + Math.sin(angle) * dist;
    const rx = 18 + Math.random() * 18;
    const ry = 10 + Math.random() * 10;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = palette[i % palette.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Tiny warm jasmine specks
  ctx.fillStyle = '#fff5d9';
  for (let j = 0; j < 14; j += 1) {
    const x = 66 + Math.random() * 124;
    const y = 66 + Math.random() * 124;
    ctx.beginPath();
    ctx.arc(x, y, 2.5 + Math.random() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

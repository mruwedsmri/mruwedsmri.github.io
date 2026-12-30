import * as THREE from 'three';

/**
 * Procedural master-craftsman textures for Heirloom Pichwai 3D architecture,
 * carved stone jaali screens, lotus rangoli floors, pleated silks, and lake surface.
 */

export function createSoftGlowTexture(
  innerRgba = 'rgba(255,244,214,1)',
  midRgba = 'rgba(232,184,96,0.38)',
) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, innerRgba);
  grad.addColorStop(0.32, midRgba);
  grad.addColorStop(0.7, 'rgba(232,184,96,0.08)');
  grad.addColorStop(1, 'rgba(232,184,96,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Crisp circular star texture: solid non-blurry circular core + soft outer circular halo.
 */
export function createStarTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 128, 128);

  const halo = ctx.createRadialGradient(64, 64, 16, 64, 64, 60);
  halo.addColorStop(0, 'rgba(248, 236, 196, 0.72)');
  halo.addColorStop(0.45, 'rgba(200, 157, 76, 0.24)');
  halo.addColorStop(1, 'rgba(200, 157, 76, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(64, 64, 60, 0, Math.PI * 2);
  ctx.fill();

  // Sharp, non-blurry perfect-circle core
  ctx.fillStyle = '#fff9e8';
  ctx.beginPath();
  ctx.arc(64, 64, 20, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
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
    grad.addColorStop(0, 'rgba(252, 246, 235, 0.36)');
    grad.addColorStop(0.55, 'rgba(246, 239, 226, 0.16)');
    grad.addColorStop(1, 'rgba(246, 239, 226, 0)');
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

export function createMarbleTexture({ base = '#f6efe2', vein = 'rgba(154, 122, 82, 0.2)' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle cotton-paper / travertine stipple
  ctx.fillStyle = 'rgba(74, 51, 33, 0.025)';
  for (let i = 0; i < 700; i += 1) {
    ctx.fillRect((i * 73) % 512, (i * 137) % 512, 2, 2);
  }

  ctx.strokeStyle = vein;
  for (let i = 0; i < 20; i += 1) {
    ctx.lineWidth = 0.8 + (i % 3) * 0.7;
    ctx.beginPath();
    let x = ((i * 67) % 512);
    let y = ((i * 113) % 512);
    ctx.moveTo(x, y);
    for (let s = 0; s < 5; s += 1) {
      x += 45 + ((i * s * 17) % 36);
      y += (((i + s) % 2 === 0 ? 1 : -1) * 28);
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

/**
 * Perforated Rajasthani Carved Stone Jaali Lattice Texture (transparent cutouts!).
 */
export function createJaaliTexture({
  stoneColor = '#e7d5b8',
  borderColor = '#c89d4c',
  inkColor = '#4a3321',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Solid stone slab first
  ctx.fillStyle = stoneColor;
  ctx.fillRect(0, 0, 512, 512);

  // Outer carved molding
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 492, 492);
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 24, 464, 464);

  // Punch perforated star-lotus lattice openings cleanly using destination-out
  const cols = 5;
  const rows = 5;
  const stepX = 432 / cols;
  const stepY = 432 / rows;
  const startX = 40 + stepX * 0.5;
  const startY = 40 + stepY * 0.5;

  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const cx = startX + c * stepX;
      const cy = startY + r * stepY;
      // 8-petal Mughal jaali rosette hole
      ctx.beginPath();
      for (let p = 0; p < 8; p += 1) {
        const a = (p / 8) * Math.PI * 2;
        const aMid = a + Math.PI / 8;
        const rx = cx + Math.cos(a) * 24;
        const ry = cy + Math.sin(a) * 24;
        const mx = cx + Math.cos(aMid) * 14;
        const my = cy + Math.sin(aMid) * 14;
        if (p === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
        ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Delicate ink & gold contour around every carved jaali opening
  ctx.strokeStyle = inkColor;
  ctx.lineWidth = 1.6;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const cx = startX + c * stepX;
      const cy = startY + r * stepY;
      ctx.beginPath();
      for (let p = 0; p < 8; p += 1) {
        const a = (p / 8) * Math.PI * 2;
        const aMid = a + Math.PI / 8;
        const rx = cx + Math.cos(a) * 24;
        const ry = cy + Math.sin(a) * 24;
        const mx = cx + Math.cos(aMid) * 14;
        const my = cy + Math.sin(aMid) * 14;
        if (p === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
        ctx.lineTo(mx, my);
      }
      ctx.closePath();
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Radial Pichwai Lotus-Mandala Rangoli Floor Texture for Sangeet & Mandap decks.
 */
export function createMandapFloorTexture({
  bg = '#162936',
  ring = '#f6efe2',
  accent = '#9e333e',
  gold = '#c89d4c',
} = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  // Outer brass rings
  ctx.strokeStyle = gold;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(256, 256, 240, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ring;
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.arc(256, 256, 218, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  // 16-petal lotus mandala inlay
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    ctx.save();
    ctx.translate(256, 256);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? accent : ring;
    ctx.globalAlpha = i % 2 === 0 ? 0.55 : 0.28;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.quadraticCurveTo(24, -120, 0, -188);
    ctx.quadraticCurveTo(-24, -120, 0, -40);
    ctx.fill();
    ctx.strokeStyle = gold;
    ctx.globalAlpha = 0.7;
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = gold;
  ctx.beginPath();
  ctx.arc(256, 256, 36, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Rich pleated heritage silk fabric texture with gold zari border for canopies & curtains.
 */
export function createPleatedSilkTexture(base = '#9e333e', fold = '#6e1c26', gold = '#d8b061') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  for (let x = 0; x < 512; x += 32) {
    const grad = ctx.createLinearGradient(x, 0, x + 32, 0);
    grad.addColorStop(0, fold);
    grad.addColorStop(0.45, base);
    grad.addColorStop(0.7, base);
    grad.addColorStop(1, fold);
    ctx.fillStyle = grad;
    ctx.fillRect(x, 0, 32, 512);
  }

  // Zari gold bottom & top borders
  ctx.fillStyle = gold;
  ctx.fillRect(0, 0, 512, 18);
  ctx.fillRect(0, 468, 512, 24);
  ctx.fillStyle = fold;
  ctx.fillRect(0, 492, 512, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createMumbaiTerraceFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep South-Mumbai peacock-jade & slate stone deck
  ctx.fillStyle = '#182b2e';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle inlaid diamond tile grid
  ctx.strokeStyle = 'rgba(200, 157, 76, 0.14)';
  ctx.lineWidth = 1.5;
  const step = 64;
  for (let i = -512; i < 1024; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 512, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 512, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
  }

  // Art-Deco Marine Drive Sunburst Medallion
  ctx.save();
  ctx.translate(256, 256);
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    ctx.save();
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(246, 239, 226, 0.14)' : 'rgba(200, 157, 76, 0.18)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-14, -205);
    ctx.lineTo(14, -205);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Concentric brass & ivory Art-Deco rings
  [208, 186, 134, 72].forEach((r, idx) => {
    ctx.strokeStyle = idx % 2 === 0 ? '#c89d4c' : 'rgba(246, 239, 226, 0.72)';
    ctx.lineWidth = idx === 0 ? 5 : 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  ctx.fillStyle = 'rgba(200, 157, 76, 0.3)';
  ctx.beginPath();
  ctx.arc(0, 0, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Art-Deco stepped corner borders
  ctx.strokeStyle = '#c89d4c';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 496);
  ctx.strokeStyle = 'rgba(246, 239, 226, 0.45)';
  ctx.lineWidth = 2;
  ctx.strokeRect(22, 22, 468, 468);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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
      ctx.fillStyle = light ? '#f6efe2' : '#162936';
      ctx.fillRect(c * size, r * size, size, size);

      ctx.strokeStyle = light ? 'rgba(200,157,76,0.34)' : 'rgba(200,157,76,0.22)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c * size + 1, r * size + 1, size - 2, size - 2);
    }
  }

  ctx.strokeStyle = '#c89d4c';
  ctx.lineWidth = 12;
  ctx.strokeRect(6, 6, 500, 500);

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
    ctx.fillStyle = `rgba(255, 240, 200, ${alpha.toFixed(3)})`;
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

export function createWaterRippleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dce5e4';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 64; i += 1) {
    const y = (i / 64) * 512;
    const bandH = 6 + (i % 4) * 3;
    const isCrest = i % 2 === 0;
    ctx.fillStyle = isCrest ? 'rgba(255, 248, 232, 0.16)' : 'rgba(22, 41, 54, 0.14)';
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

  const halo = ctx.createRadialGradient(128, 128, 22, 128, 128, 124);
  halo.addColorStop(0, 'rgba(233, 207, 138, 0.52)');
  halo.addColorStop(0.45, 'rgba(200, 157, 76, 0.16)');
  halo.addColorStop(1, 'rgba(200, 157, 76, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, 256, 256);

  const moonCanvas = document.createElement('canvas');
  moonCanvas.width = 256;
  moonCanvas.height = 256;
  const mctx = moonCanvas.getContext('2d');
  mctx.fillStyle = '#f6e7c1';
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

export function createFoliageClusterTexture(palette = ['#3f6851', '#527d62', '#2d513e', '#6f9674']) {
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

  ctx.fillStyle = '#f6efe2';
  for (let j = 0; j < 14; j += 1) {
    const x = 66 + Math.random() * 124;
    const y = 66 + Math.random() * 124;
    ctx.beginPath();
    ctx.arc(x, y, 2.8 + Math.random() * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPetalTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 64, 64);

  // Soft pink lotus & sindoor rose petal floret for drifting ambient blossoms
  const petals = [
    'rgba(246, 206, 214, 0.94)',
    'rgba(232, 148, 168, 0.92)',
    'rgba(252, 248, 240, 0.92)',
    'rgba(176, 56, 70, 0.9)',
  ];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.save();
    ctx.translate(32 + Math.cos(a) * 9, 32 + Math.sin(a) * 9);
    ctx.fillStyle = petals[i % petals.length];
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#f2c86b';
  ctx.beginPath();
  ctx.arc(32, 32, 7.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Pink, white, and sindoor-red South Indian floral Pookalam floor mandala texture.
 */
export function createPookalamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;

  // Outer crimson rose petal ring
  for (let i = 0; i < 36; i += 1) {
    const a = (i / 36) * Math.PI * 2;
    ctx.save();
    ctx.translate(cx + Math.cos(a) * 226, cy + Math.sin(a) * 226);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? '#9e333e' : '#b83c4a';
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Scalloped white jasmine (malli) perimeter ring
  for (let i = 0; i < 32; i += 1) {
    const a = (i / 32) * Math.PI * 2;
    ctx.fillStyle = '#fcf8f0';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 198, cy + Math.sin(a) * 198, 13, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft blush pink and deep rose lotus star petals
  const layers = [
    { count: 16, rInner: 112, rOuter: 186, width: 32, fill: '#f3bac4', stroke: '#d67c90' },
    { count: 12, rInner: 68, rOuter: 146, width: 26, fill: '#e58aa0', stroke: '#b84f69' },
    { count: 8, rInner: 36, rOuter: 102, width: 22, fill: '#fcf8f0', stroke: '#c89d4c' },
  ];

  layers.forEach((layer) => {
    for (let i = 0; i < layer.count; i += 1) {
      const a = (i / layer.count) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.fillStyle = layer.fill;
      ctx.strokeStyle = layer.stroke;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, -layer.rInner);
      ctx.quadraticCurveTo(layer.width, -(layer.rInner + layer.rOuter) * 0.52, 0, -layer.rOuter);
      ctx.quadraticCurveTo(-layer.width, -(layer.rInner + layer.rOuter) * 0.52, 0, -layer.rInner);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  });

  // Inner red rose & pink lotus heart
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.fillStyle = '#9e333e';
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44, 11, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#f6ccd4';
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e2ba62';
  ctx.beginPath();
  ctx.arc(cx, cy, 10, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

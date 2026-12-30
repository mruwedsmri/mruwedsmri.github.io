import * as THREE from 'three';

const textureCache = new Map();

/**
 * Loads and caches an SVG/PNG illustration texture with proper aspect metadata.
 * SVGs are rasterized natively at 2048px vector resolution; PNGs up to 1536px.
 * Supports `nightShade: true` to grade daylight watercolor artwork for moonlit/lanternlit venues.
 */
export function loadCachedArtworkTexture(url, { nightShade = false } = {}) {
  if (!url) return Promise.resolve(null);
  const cacheKey = `${url}::${nightShade ? 'night' : 'day'}`;
  if (textureCache.has(cacheKey)) return textureCache.get(cacheKey);

  const isSvg = /\.svg(\?|#|$)/i.test(url);

  const renderImg = (img, forcedAspect) => {
    const rawW = img.naturalWidth || img.width || 1024;
    const rawH = img.naturalHeight || img.height || 1024;
    const aspect = forcedAspect || rawW / rawH || 1;

    const canvas = document.createElement('canvas');
    const maxDim = isSvg ? 2048 : Math.max(1024, Math.min(1536, Math.max(rawW, rawH)));
    if (aspect >= 1) {
      canvas.width = maxDim;
      canvas.height = Math.round(maxDim / aspect);
    } else {
      canvas.height = maxDim;
      canvas.width = Math.round(maxDim * aspect);
    }
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    if (nightShade) {
      // Grade only non-transparent pixels in-place so alpha transparency stays 100% intact
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const w = canvas.width;
      const h = canvas.height;
      for (let y = 0; y < h; y += 1) {
        const t = y / Math.max(1, h - 1);
        // Smooth transition from cool twilight canopy shadow (top) to warm brass-lamp amber light (bottom)
        const rMul = 0.64 + 0.34 * t;
        const gMul = 0.66 + 0.22 * t;
        const bMul = 0.76 - 0.10 * t;
        for (let x = 0; x < w; x += 1) {
          const i = (y * w + x) * 4;
          if (data[i + 3] === 0) continue;
          data[i] = Math.min(255, Math.round(data[i] * rMul));
          data[i + 1] = Math.min(255, Math.round(data[i + 1] * gMul));
          data[i + 2] = Math.min(255, Math.round(data[i + 2] * bMul));
        }
      }
      ctx.putImageData(imgData, 0, 0);
    }

    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 16;
    texture.generateMipmaps = true;
    texture.minFilter = THREE.LinearMipmapLinearFilter;
    texture.magFilter = THREE.LinearFilter;
    return { texture, aspect, isSvg };
  };

  const promise = isSvg
    ? fetch(url)
        .then((r) => r.text())
        .then(
          (svgText) =>
            new Promise((resolve, reject) => {
              const vbMatch = svgText.match(
                /viewBox=["']\s*([\d.\-]+)\s+([\d.\-]+)\s+([\d.\-]+)\s+([\d.\-]+)\s*["']/i,
              );
              const aspect = vbMatch ? Number(vbMatch[3]) / Number(vbMatch[4]) : 1;
              const targetW = aspect >= 1 ? 2048 : Math.round(2048 * aspect);
              const targetH = aspect >= 1 ? Math.round(2048 / aspect) : 2048;
              const sizedSvg = svgText.replace(/<svg\b([^>]*)>/i, (_, attrs) => {
                const cleanAttrs = attrs.replace(/\s+(width|height)=["'][^"']*["']/gi, '');
                return `<svg${cleanAttrs} width="${targetW}" height="${targetH}">`;
              });
              const blob = new Blob([sizedSvg], { type: 'image/svg+xml;charset=utf-8' });
              const blobUrl = URL.createObjectURL(blob);
              const img = new Image();
              img.onload = () => {
                const result = renderImg(img, aspect);
                URL.revokeObjectURL(blobUrl);
                resolve(result);
              };
              img.onerror = (err) => {
                URL.revokeObjectURL(blobUrl);
                reject(err);
              };
              img.src = blobUrl;
            }),
        )
        .catch(
          () =>
            new Promise((resolve) => {
              const img = new Image();
              img.crossOrigin = 'anonymous';
              img.onload = () => resolve(renderImg(img));
              img.onerror = () => resolve(null);
              img.src = url;
            }),
        )
    : new Promise((resolve) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(renderImg(img));
        img.onerror = () => resolve(null);
        img.src = url;
      });

  textureCache.set(cacheKey, promise);
  return promise;
}

/**
 * Loads an SVG/PNG illustration onto a Mesh, automatically matching
 * its aspect ratio so artwork never stretches.
 */
export function loadArtworkIntoMesh(mesh, url, { targetHeight, targetWidth, nightShade = false, onLoaded } = {}) {
  if (!url) return;
  loadCachedArtworkTexture(url, { nightShade }).then((res) => {
    if (!res) return;
    mesh.material.map = res.texture;
    if (mesh.material.isMeshStandardMaterial) {
      mesh.material.emissiveMap = res.texture;
    }
    mesh.material.alphaTest = res.isSvg ? 0.005 : 0.06;
    mesh.material.needsUpdate = true;

    if (targetHeight) {
      mesh.scale.set(targetHeight * res.aspect, targetHeight, 1);
    } else if (targetWidth) {
      mesh.scale.set(targetWidth, targetWidth / res.aspect, 1);
    }
    if (onLoaded) onLoaded(res.aspect);
  });
}

/**
 * Creates a transparent watercolor plane Mesh backed by the cached high-res texture loader.
 */
export function createWatercolorPlane({
  url,
  targetWidth,
  targetHeight,
  tint = '#ffffff',
  nightShade = false,
  alphaTest = 0.08,
  depthWrite = true,
  doubleSide = true,
  initialWidth = targetWidth || 1,
  initialHeight = targetHeight || 1,
  onLoaded,
} = {}) {
  const placeholder = createTransparentPlaceholder();
  const mat = nightShade
    ? new THREE.MeshStandardMaterial({
        map: placeholder,
        emissiveMap: placeholder,
        emissive: new THREE.Color('#ffca7a'),
        emissiveIntensity: 0.24,
        color: tint,
        roughness: 0.8,
        metalness: 0.03,
        transparent: true,
        alphaTest,
        depthWrite,
        side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
      })
    : new THREE.MeshBasicMaterial({
        map: placeholder,
        color: tint,
        transparent: true,
        alphaTest,
        depthWrite,
        side: doubleSide ? THREE.DoubleSide : THREE.FrontSide,
      });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  mesh.scale.set(initialWidth, initialHeight, 1);
  loadArtworkIntoMesh(mesh, url, { targetWidth, targetHeight, nightShade, onLoaded });
  return mesh;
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

  // Top ornamental divider (crisp vector diamonds & rule — no OS glyph fallback)
  const midX = canvas.width / 2;
  ctx.strokeStyle = border;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(midX - 42, 79);
  ctx.lineTo(midX + 42, 79);
  ctx.stroke();
  [-62, 62].forEach((offsetX) => {
    ctx.save();
    ctx.translate(midX + offsetX, 79);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = border;
    ctx.fillRect(-5.5, -5.5, 11, 11);
    ctx.restore();
  });

  // Main Serif Title
  ctx.textAlign = 'center';
  ctx.fillStyle = textColor;
  ctx.font = '600 68px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, midX, extraLine ? 162 : 178);

  // Subtitle
  ctx.fillStyle = subColor;
  ctx.font = '600 30px "Instrument Sans", sans-serif';
  ctx.fillText(subtitle, midX, extraLine ? 214 : 236);

  // Optional Barat / Venue highlight line
  if (extraLine) {
    ctx.fillStyle = accentTextColor;
    ctx.font = '600 25px "Instrument Sans", sans-serif';
    ctx.fillText(extraLine, midX, 260);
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
  ctx.font = '700 24px "Instrument Sans", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '2.5px';
  ctx.fillText(cta.toUpperCase(), canvas.width / 2, btnY + 46);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createArchivePortraitTexture({
  bg = '#162936',
  border = '#c89d4c',
  title = 'Sangeet',
  subtitle = 'Feb 27 · Nagpur',
}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 700;
  const ctx = canvas.getContext('2d');

  // Deep Pichwai pigment backdrop with subtle radial spotlight behind couple
  const grad = ctx.createRadialGradient(256, 260, 20, 256, 290, 360);
  grad.addColorStop(0, lightenHex(bg, 22));
  grad.addColorStop(1, bg);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 700);

  // Fine gold archival frame & cusped inner arch border
  ctx.strokeStyle = border;
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, 484, 672);

  ctx.strokeStyle = 'rgba(246, 239, 226, 0.42)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, 545);
  ctx.lineTo(36, 175);
  ctx.quadraticCurveTo(36, 54, 256, 38);
  ctx.quadraticCurveTo(476, 54, 476, 175);
  ctx.lineTo(476, 545);
  ctx.closePath();
  ctx.stroke();

  // Museum brass & ivory title plaque at the bottom of the portrait
  ctx.fillStyle = '#fcf8f0';
  roundRect(ctx, 44, 562, 424, 102, 12);
  ctx.fill();
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  roundRect(ctx, 44, 562, 424, 102, 12);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#162936';
  ctx.font = '600 38px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(title, 256, 610);

  ctx.fillStyle = '#9e333e';
  ctx.font = '700 20px "Instrument Sans", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
  ctx.fillText(subtitle.toUpperCase(), 256, 644);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function lightenHex(hex, amount) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, ((num >> 16) & 255) + amount);
  const g = Math.min(255, ((num >> 8) & 255) + amount);
  const b = Math.min(255, (num & 255) + amount);
  return `rgb(${r}, ${g}, ${b})`;
}

export function createRsvpEnvelopeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Warm cotton paper gradient
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#fcf8f0');
  grad.addColorStop(1, '#efe2cb');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 768, 512);

  // Double gold foil border
  ctx.strokeStyle = '#c89d4c';
  ctx.lineWidth = 10;
  ctx.strokeRect(18, 18, 732, 476);
  ctx.lineWidth = 2;
  ctx.strokeRect(34, 34, 700, 444);

  // Envelope diagonal fold seams in lower half
  ctx.strokeStyle = 'rgba(200, 157, 76, 0.48)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(34, 478);
  ctx.lineTo(384, 248);
  ctx.lineTo(734, 478);
  ctx.stroke();

  // Top monogram & large crisp RSVP typography
  ctx.textAlign = 'center';
  ctx.fillStyle = '#9e333e';
  ctx.font = '600 26px "Instrument Sans", sans-serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '6px';
  ctx.fillText('M & M · 2027', 384, 96);

  ctx.fillStyle = '#162936';
  ctx.font = '600 94px "Cormorant Garamond", Georgia, serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '12px';
  ctx.fillText('R.S.V.P.', 384, 198);
  if ('letterSpacing' in ctx) ctx.letterSpacing = '0px';

  // Decorative calligraphy reply lines
  ctx.strokeStyle = 'rgba(74, 51, 33, 0.25)';
  ctx.lineWidth = 2;
  [330, 376, 422].forEach((y, idx) => {
    const halfW = idx === 2 ? 120 : 180;
    ctx.beginPath();
    ctx.moveTo(384 - halfW, y);
    ctx.lineTo(384 + halfW, y);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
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

import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uBottomColor;
  varying vec3 vWorldPosition;
  void main() {
    float h = normalize(vWorldPosition).y;
    float factor = pow(max(h, 0.0), 0.55);
    vec3 col = mix(uBottomColor, uTopColor, factor);
    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Creates the sky dome, reflective water plane, stars, sun/moon, floating
 * lotuses, ambient particles, and dynamic scene lighting.
 */
export function createEnvironment(scene) {
  scene.fog = new THREE.FogExp2('#b7d9ee', 0.0085);

  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#3e86c2') },
    uBottomColor: { value: new THREE.Color('#d8ebf7') },
  };

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(140, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  scene.add(sky);

  // Planar reflective water surface
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const waterGeo = new THREE.PlaneGeometry(240, 240);
  const water = new Reflector(waterGeo, {
    clipBias: 0.003,
    textureWidth: Math.floor(window.innerWidth * dpr * 0.75),
    textureHeight: Math.floor(window.innerHeight * dpr * 0.75),
    color: 0x3b6f9c,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0;
  scene.add(water);

  // Lighting
  const ambientLight = new THREE.AmbientLight('#dfeeff', 1.35);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight('#fff4de', '#1e3557', 0.7);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#fff1d0', 1.6);
  keyLight.position.set(16, 28, 18);
  scene.add(keyLight);

  // Celestial sun / moon disc with soft radial glow
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = 128;
  glowCanvas.height = 128;
  const glowCtx = glowCanvas.getContext('2d');
  const glowGrad = glowCtx.createRadialGradient(64, 64, 14, 64, 64, 64);
  glowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  glowGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.16)');
  glowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  glowCtx.fillStyle = glowGrad;
  glowCtx.fillRect(0, 0, 128, 128);
  const glowTex = new THREE.CanvasTexture(glowCanvas);

  const celestialGroup = new THREE.Group();
  const celestialDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.8, 40),
    new THREE.MeshBasicMaterial({ color: '#fff4d8', fog: false }),
  );
  const celestialGlow = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 18),
    new THREE.MeshBasicMaterial({
      map: glowTex,
      color: '#fff4d8',
      transparent: true,
      depthWrite: false,
      fog: false,
    }),
  );
  celestialGlow.position.z = -0.1;
  celestialGroup.add(celestialDisc, celestialGlow);
  celestialGroup.position.set(-18, 16, -75);
  scene.add(celestialGroup);

  // Twinkling stars
  const starCount = 420;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const radius = 110 + Math.random() * 18;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi) + 4;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    color: '#fff9e6',
    size: 0.55,
    transparent: true,
    opacity: 0,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Drifting golden fireflies / marigold dust
  const particleCount = 260;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 46;
    particlePositions[i * 3 + 1] = 0.6 + Math.random() * 10;
    particlePositions[i * 3 + 2] = 10 - Math.random() * 135;
    particleSeeds[i] = Math.random() * Math.PI * 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    color: '#ffe099',
    size: 0.16,
    transparent: true,
    opacity: 0.72,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Floating 3D lotus pads & blooms along the water journey
  const lotuses = [];
  const padMat = new THREE.MeshStandardMaterial({ color: '#3b7d5c', roughness: 0.75 });
  const petalMat = new THREE.MeshStandardMaterial({
    color: '#f4a4b8',
    emissive: '#4d1b28',
    emissiveIntensity: 0.25,
    roughness: 0.5,
  });

  for (let i = 0; i < 24; i += 1) {
    const lotus = new THREE.Group();
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.04, 18), padMat);
    lotus.add(pad);

    for (let p = 0; p < 6; p += 1) {
      const angle = (p / 6) * Math.PI * 2;
      const petal = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 5), petalMat);
      petal.position.set(Math.cos(angle) * 0.18, 0.14, Math.sin(angle) * 0.18);
      petal.rotation.z = -Math.cos(angle) * 0.45;
      petal.rotation.x = Math.sin(angle) * 0.45;
      lotus.add(petal);
    }

    const side = i % 2 === 0 ? -1 : 1;
    lotus.position.set(
      side * (4.8 + Math.random() * 6.5),
      0.03,
      4 - i * 4.8 + (Math.random() - 0.5) * 1.8,
    );
    lotus.scale.setScalar(0.75 + Math.random() * 0.55);
    lotus.userData = { baseY: 0.03, phase: Math.random() * Math.PI * 2 };
    scene.add(lotus);
    lotuses.push(lotus);
  }

  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();

  /**
   * Smoothly blends sky, fog, water tint, lighting, and star visibility
   * between two adjacent chapter atmospheres (`t` in [0, 1]).
   */
  function blendAtmosphere(atmA, atmB, t, cameraPos) {
    skyUniforms.uTopColor.value
      .copy(tmpColorA.set(atmA.skyTop))
      .lerp(tmpColorB.set(atmB.skyTop), t);
    skyUniforms.uBottomColor.value
      .copy(tmpColorA.set(atmA.skyBottom))
      .lerp(tmpColorB.set(atmB.skyBottom), t);

    scene.fog.color
      .copy(tmpColorA.set(atmA.fogColor))
      .lerp(tmpColorB.set(atmB.fogColor), t);

    if (water.material?.uniforms?.color) {
      water.material.uniforms.color.value
        .copy(tmpColorA.set(atmA.waterTint))
        .lerp(tmpColorB.set(atmB.waterTint), t);
    }

    ambientLight.color
      .copy(tmpColorA.set(atmA.ambientColor))
      .lerp(tmpColorB.set(atmB.ambientColor), t);
    ambientLight.intensity = THREE.MathUtils.lerp(
      atmA.ambientIntensity,
      atmB.ambientIntensity,
      t,
    );

    keyLight.color
      .copy(tmpColorA.set(atmA.keyColor))
      .lerp(tmpColorB.set(atmB.keyColor), t);
    keyLight.intensity = THREE.MathUtils.lerp(atmA.keyIntensity, atmB.keyIntensity, t);

    celestialDisc.material.color
      .copy(tmpColorA.set(atmA.sunColor))
      .lerp(tmpColorB.set(atmB.sunColor), t);
    celestialGlow.material.color.copy(celestialDisc.material.color);

    const moonBlend = THREE.MathUtils.lerp(atmA.isMoon ? 1 : 0, atmB.isMoon ? 1 : 0, t);
    celestialGroup.position.set(
      THREE.MathUtils.lerp(-18, 15, moonBlend),
      THREE.MathUtils.lerp(13, 21, moonBlend),
      cameraPos.z - 82,
    );
    celestialGroup.lookAt(cameraPos);

    sky.position.copy(cameraPos);
    stars.position.copy(cameraPos);
    starMat.opacity = THREE.MathUtils.lerp(atmA.starOpacity, atmB.starOpacity, t);
  }

  function update(elapsed) {
    const pos = particleGeo.attributes.position;
    for (let i = 0; i < particleCount; i += 1) {
      const seed = particleSeeds[i];
      const y = pos.getY(i) + Math.sin(elapsed * 0.9 + seed) * 0.004;
      pos.setY(i, y > 11 ? 0.8 : y);
    }
    pos.needsUpdate = true;
    stars.rotation.y = elapsed * 0.008;

    for (const lotus of lotuses) {
      const { baseY, phase } = lotus.userData;
      lotus.position.y = baseY + Math.sin(elapsed * 1.2 + phase) * 0.025;
      lotus.rotation.y = Math.sin(elapsed * 0.35 + phase) * 0.08;
    }
  }

  function onResize() {
    const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
    water.getRenderTarget().setSize(
      Math.floor(window.innerWidth * nextDpr * 0.75),
      Math.floor(window.innerHeight * nextDpr * 0.75),
    );
  }

  return { blendAtmosphere, update, onResize };
}

import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import {
  createCloudTexture,
  createCrescentMoonTexture,
  createPetalTexture,
  createSoftGlowTexture,
  createStarTexture,
  createWaterRippleTexture,
  createWaterShimmerTexture,
} from './textures.js';

const SKY_VERTEX_SHADER = /* glsl */ `
  varying vec3 vLocalDir;
  void main() {
    vLocalDir = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const SKY_FRAGMENT_SHADER = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uBottomColor;
  varying vec3 vLocalDir;
  void main() {
    float h = vLocalDir.y;
    float factor = pow(max(h, 0.0), 0.52);
    vec3 col = mix(uBottomColor, uTopColor, factor);
    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Heirloom Pichwai Reflective Lake Environment:
 * Seamless cotton-paper dawn, starlit peacock-slate night, sunlit courtyard ivory,
 * and peacock-jade dusk — with floating lotuses, flickering brass diyas, carved stone
 * lantern bollards along the winding path, fireflies, and drifting marigold petals.
 */
export function createEnvironment(scene) {
  scene.background = new THREE.Color('#eee3cf');
  scene.fog = new THREE.FogExp2('#eee3cf', 0.0165);

  const skyUniforms = {
    uTopColor: { value: new THREE.Color('#d7cab3') },
    uBottomColor: { value: new THREE.Color('#f6efe2') },
  };

  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(320, 32, 20),
    new THREE.ShaderMaterial({
      uniforms: skyUniforms,
      vertexShader: SKY_VERTEX_SHADER,
      fragmentShader: SKY_FRAGMENT_SHADER,
      side: THREE.BackSide,
      depthWrite: false,
    }),
  );
  scene.add(sky);

  const isMobile = window.innerWidth < 768;
  const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.2 : 1.4);
  const waterSize = 420;
  const waterGeo = new THREE.PlaneGeometry(waterSize, waterSize);
  const water = new Reflector(waterGeo, {
    clipBias: 0.004,
    textureWidth: Math.floor(window.innerWidth * dpr * (isMobile ? 0.34 : 0.42)),
    textureHeight: Math.floor(window.innerHeight * dpr * (isMobile ? 0.34 : 0.42)),
    color: 0x3b5861,
  });
  water.rotation.x = -Math.PI / 2;
  water.position.set(0, 0, 0);
  scene.add(water);

  const rippleTex = createWaterRippleTexture();
  const waterGlazeMat = new THREE.MeshBasicMaterial({
    map: rippleTex,
    color: '#3b5861',
    transparent: true,
    opacity: 0.56,
    depthWrite: false,
  });
  const waterGlazePlane = new THREE.Mesh(new THREE.PlaneGeometry(waterSize, waterSize), waterGlazeMat);
  waterGlazePlane.rotation.x = -Math.PI / 2;
  waterGlazePlane.position.y = 0.012;
  scene.add(waterGlazePlane);

  const shimmerTex = createWaterShimmerTexture();
  shimmerTex.repeat.set(6, 6);
  const shimmerMat = new THREE.MeshBasicMaterial({
    map: shimmerTex,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    color: '#f6e7c1',
  });
  const shimmerPlane = new THREE.Mesh(new THREE.PlaneGeometry(waterSize, waterSize), shimmerMat);
  shimmerPlane.rotation.x = -Math.PI / 2;
  shimmerPlane.position.y = 0.022;
  scene.add(shimmerPlane);

  // Lighting tuned for cotton-ivory stone, burnished brass, and warm silk
  const ambientLight = new THREE.AmbientLight('#f7ebd5', 1.45);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight('#fcf4e4', '#1b2e3a', 0.85);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#ffe6b8', 1.7);
  keyLight.position.set(16, 28, 18);
  scene.add(keyLight);

  // Soft painterly clouds orbiting sky dome
  const cloudMats = [];
  const clouds = [];
  const cloudGroup = new THREE.Group();
  for (let i = 0; i < 12; i += 1) {
    const mat = new THREE.MeshBasicMaterial({
      map: createCloudTexture(i + 1),
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
      fog: false,
      color: '#fcf6ea',
    });
    cloudMats.push(mat);
    const w = 34 + (i % 3) * 16;
    const h = w * 0.36;
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    const angle = (i / 12) * Math.PI * 2;
    const dist = 105 + (i % 3) * 18;
    mesh.position.set(Math.cos(angle) * dist, 16 + (i % 4) * 5, Math.sin(angle) * dist);
    mesh.lookAt(0, 14, 0);
    mesh.userData = { baseAngle: angle, dist, speed: 0.008 + (i % 3) * 0.003 };
    cloudGroup.add(mesh);
    clouds.push(mesh);
  }
  scene.add(cloudGroup);

  // Soft Sun halo + Crescent Moon sprite
  const sunGlowTex = createSoftGlowTexture('rgba(255,244,212,1)', 'rgba(229,188,108,0.45)');
  const sunGroup = new THREE.Group();
  const sunDisc = new THREE.Mesh(
    new THREE.CircleGeometry(3.6, 40),
    new THREE.MeshBasicMaterial({ color: '#fff1cc', transparent: true, opacity: 1, fog: false }),
  );
  const sunHalo = new THREE.Mesh(
    new THREE.PlaneGeometry(25, 25),
    new THREE.MeshBasicMaterial({
      map: sunGlowTex,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
    }),
  );
  sunHalo.position.z = -0.08;
  sunGroup.add(sunDisc, sunHalo);
  scene.add(sunGroup);

  const moonMat = new THREE.MeshBasicMaterial({
    map: createCrescentMoonTexture(),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    fog: false,
  });
  const moonMesh = new THREE.Mesh(new THREE.PlaneGeometry(13, 13), moonMat);
  scene.add(moonMesh);

  // Crisp circular stars with soft outer halo
  const starTex = createStarTexture();
  const starCount = 460;
  const starPositions = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.random() * Math.PI * 0.44;
    const radius = 135 + Math.random() * 26;
    starPositions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = radius * Math.cos(phi) + 6;
    starPositions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  const starMat = new THREE.PointsMaterial({
    map: starTex,
    color: '#f6e7c1',
    size: 1.75,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Warm ambient fireflies (also circular core + soft halo)
  const fireflyTex = createStarTexture();
  const particleCount = 160;
  const particlePositions = new Float32Array(particleCount * 3);
  const particleSeeds = new Float32Array(particleCount);
  for (let i = 0; i < particleCount; i += 1) {
    particlePositions[i * 3] = (Math.random() - 0.5) * 56;
    particlePositions[i * 3 + 1] = 0.6 + Math.random() * 10.5;
    particlePositions[i * 3 + 2] = (Math.random() - 0.5) * 56;
    particleSeeds[i] = Math.random() * Math.PI * 2;
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
  const particleMat = new THREE.PointsMaterial({
    map: fireflyTex,
    color: '#f3cb72',
    size: 0.42,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // Gently drifting pink lotus & white jasmine petals framing the courtyard lake
  const petalTex = createPetalTexture();
  const petalCount = 72;
  const petalPositions = new Float32Array(petalCount * 3);
  const petalSeeds = new Float32Array(petalCount);
  for (let i = 0; i < petalCount; i += 1) {
    petalPositions[i * 3] = (Math.random() - 0.5) * 44;
    petalPositions[i * 3 + 1] = 0.5 + Math.random() * 11;
    petalPositions[i * 3 + 2] = (Math.random() - 0.5) * 44;
    petalSeeds[i] = Math.random() * Math.PI * 2;
  }
  const petalGeo = new THREE.BufferGeometry();
  petalGeo.setAttribute('position', new THREE.BufferAttribute(petalPositions, 3));
  const petalMat = new THREE.PointsMaterial({
    map: petalTex,
    color: '#ffffff',
    size: 0.36,
    transparent: true,
    opacity: 0.78,
    depthWrite: false,
  });
  const petals = new THREE.Points(petalGeo, petalMat);
  scene.add(petals);

  const lotuses = [];
  const waterDiyas = [];

  /**
   * Populates carved water-side heritage lantern pillars, multi-petal pink lotuses,
   * and flickering brass water diyas guiding the wavy S-curve path.
   */
  function populatePathDecor(curve) {
    const padMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.72 });
    const outerPetalMat = new THREE.MeshStandardMaterial({
      color: '#e39ba4',
      emissive: '#59202a',
      emissiveIntensity: 0.2,
      roughness: 0.48,
    });
    const innerPetalMat = new THREE.MeshStandardMaterial({
      color: '#f5d1d4',
      emissive: '#6e2835',
      emissiveIntensity: 0.22,
      roughness: 0.45,
    });
    const stamenMat = new THREE.MeshBasicMaterial({ color: '#e9c770' });
    const stoneMat = new THREE.MeshStandardMaterial({ color: '#eadcc5', roughness: 0.58 });
    const diyaBowlMat = new THREE.MeshStandardMaterial({
      color: '#c89d4c',
      metalness: 0.72,
      roughness: 0.28,
    });
    const flameSpriteMat = new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255,244,196,1)', 'rgba(232,146,48,0.65)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const up = new THREE.Vector3(0, 1, 0);
    const totalSamples = 64;
    for (let i = 0; i < totalSamples; i += 1) {
      const t = i / (totalSamples - 1);
      const pt = curve.getPointAt(t);
      const tan = curve.getTangentAt(t);
      const right = new THREE.Vector3().crossVectors(tan, up).normalize();
      const side = i % 2 === 0 ? -1 : 1;
      const lateral = 6.2 + (i % 4) * 2.1;

      const worldPos = pt.clone().addScaledVector(right, side * lateral);

      // Multi-petal lotus
      const lotus = new THREE.Group();
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.75, 0.75, 0.04, 20, 1, false, 0.18, Math.PI * 1.92),
        padMat,
      );
      lotus.add(pad);
      for (let p = 0; p < 8; p += 1) {
        const a = (p / 8) * Math.PI * 2;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.44, 6), outerPetalMat);
        petal.position.set(Math.cos(a) * 0.22, 0.13, Math.sin(a) * 0.22);
        petal.rotation.z = -Math.cos(a) * 0.72;
        petal.rotation.x = Math.sin(a) * 0.72;
        lotus.add(petal);
      }
      for (let p = 0; p < 6; p += 1) {
        const a = (p / 6) * Math.PI * 2 + 0.3;
        const petal = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 6), innerPetalMat);
        petal.position.set(Math.cos(a) * 0.12, 0.18, Math.sin(a) * 0.12);
        petal.rotation.z = -Math.cos(a) * 0.38;
        petal.rotation.x = Math.sin(a) * 0.38;
        lotus.add(petal);
      }
      const core = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 8), stamenMat);
      core.position.y = 0.2;
      lotus.add(core);

      lotus.position.set(worldPos.x, 0.03, worldPos.z);
      lotus.scale.setScalar(0.75 + (i % 3) * 0.22);
      lotus.userData = { baseY: 0.03, phase: i * 0.7 };
      scene.add(lotus);
      lotuses.push(lotus);

      // South Indian carved stone & brass Kalash lamp pillar every 6th waypoint along the bends
      if (i % 6 === 3) {
        const bollardPos = pt.clone().addScaledVector(right, -side * 7.8);
        const bollard = new THREE.Group();
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.36, 0.58), stoneMat);
        plinth.position.y = 0.18;
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.88, 8), stoneMat);
        shaft.position.y = 0.8;
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.12, 0.12, 12), diyaBowlMat);
        bowl.position.y = 1.28;
        const cap = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.24, 8), diyaBowlMat);
        cap.position.y = 1.66;
        const finial = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), diyaBowlMat);
        finial.position.y = 1.8;
        const lanternGlow = new THREE.Sprite(flameSpriteMat);
        lanternGlow.position.y = 1.44;
        lanternGlow.scale.set(0.84, 0.94, 1);
        bollard.add(plinth, shaft, bowl, cap, finial, lanternGlow);
        bollard.position.set(bollardPos.x, 0, bollardPos.z);
        scene.add(bollard);
      }

      // Flickering brass water diya guiding the wavy trail
      if (i % 2 === 0) {
        const diyaPos = pt.clone().addScaledVector(right, -side * (4.4 + (i % 3) * 1.4));
        const diya = new THREE.Group();
        const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.13, 0.1, 12), diyaBowlMat);
        bowl.position.y = 0.04;
        const flame = new THREE.Sprite(flameSpriteMat);
        flame.position.y = 0.24;
        flame.scale.set(0.55, 0.65, 1);
        diya.add(bowl, flame);
        diya.position.set(diyaPos.x, 0.02, diyaPos.z);
        diya.userData = { baseY: 0.02, phase: i * 1.1, flame };
        scene.add(diya);
        waterDiyas.push(diya);
      }
    }
  }

  const tmpColorA = new THREE.Color();
  const tmpColorB = new THREE.Color();
  const tmpForward = new THREE.Vector3();
  const tmpRight = new THREE.Vector3();
  const upVec = new THREE.Vector3(0, 1, 0);

  function blendAtmosphere(atmA, atmB, t, camera, elapsed = 0) {
    const camPos = camera.position;

    skyUniforms.uTopColor.value
      .copy(tmpColorA.set(atmA.skyTop))
      .lerp(tmpColorB.set(atmB.skyTop), t);
    skyUniforms.uBottomColor.value
      .copy(tmpColorA.set(atmA.skyBottom))
      .lerp(tmpColorB.set(atmB.skyBottom), t);

    scene.fog.color
      .copy(tmpColorA.set(atmA.fogColor))
      .lerp(tmpColorB.set(atmB.fogColor), t);
    scene.background.copy(skyUniforms.uBottomColor.value);

    water.position.x = camPos.x;
    water.position.z = camPos.z;
    waterGlazePlane.position.x = camPos.x;
    waterGlazePlane.position.z = camPos.z;
    rippleTex.offset.x = camPos.x * (10 / waterSize) + Math.sin(elapsed * 0.14) * 0.05;
    rippleTex.offset.y = -camPos.z * (10 / waterSize) + elapsed * 0.018;

    shimmerPlane.position.x = camPos.x;
    shimmerPlane.position.z = camPos.z;
    shimmerTex.offset.x = camPos.x * (6 / waterSize) + Math.sin(elapsed * 0.1) * 0.03;
    shimmerTex.offset.y = -camPos.z * (6 / waterSize) + elapsed * 0.015;

    const blendedWater = tmpColorA.set(atmA.waterTint).lerp(tmpColorB.set(atmB.waterTint), t);
    if (water.material?.uniforms?.color) {
      water.material.uniforms.color.value.copy(blendedWater);
    }
    waterGlazeMat.color.copy(blendedWater);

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

    camera.getWorldDirection(tmpForward);
    tmpForward.y = 0;
    tmpForward.normalize();
    tmpRight.crossVectors(tmpForward, upVec).normalize();

    const moonBlend = THREE.MathUtils.lerp(atmA.isMoon ? 1 : 0, atmB.isMoon ? 1 : 0, t);
    sunDisc.material.color
      .copy(tmpColorA.set(atmA.sunColor))
      .lerp(tmpColorB.set(atmB.sunColor), t);
    sunDisc.material.opacity = 1 - moonBlend;
    sunHalo.material.opacity = (1 - moonBlend) * 0.85;
    sunGroup.position
      .copy(camPos)
      .addScaledVector(tmpForward, 108)
      .addScaledVector(tmpRight, -24);
    sunGroup.position.y = 19;
    sunGroup.lookAt(camPos);

    moonMat.opacity = moonBlend;
    moonMesh.position
      .copy(camPos)
      .addScaledVector(tmpForward, 104)
      .addScaledVector(tmpRight, 20);
    moonMesh.position.y = 24;
    moonMesh.lookAt(camPos);

    sky.position.copy(camPos);
    cloudGroup.position.set(camPos.x, 0, camPos.z);
    stars.position.copy(camPos);
    particles.position.set(camPos.x, 0, camPos.z);
    petals.position.set(camPos.x, 0, camPos.z);

    const cloudTint = tmpColorA.set(atmA.skyBottom).lerp(tmpColorB.set(atmB.skyBottom), t);
    for (const mat of cloudMats) {
      mat.color.copy(cloudTint).lerp(new THREE.Color('#fcf6ea'), 0.45);
      mat.opacity = THREE.MathUtils.lerp(0.55, 0.2, moonBlend);
    }

    shimmerMat.color.copy(sunDisc.material.color);
    shimmerMat.opacity = THREE.MathUtils.lerp(0.22, 0.36, moonBlend);
    starMat.opacity = THREE.MathUtils.lerp(atmA.starOpacity, atmB.starOpacity, t);
    petalMat.opacity = THREE.MathUtils.lerp(atmA.petalOpacity ?? 0.6, atmB.petalOpacity ?? 0.6, t);
  }

  function update(elapsed) {
    const pos = particleGeo.attributes.position;
    for (let i = 0; i < particleCount; i += 1) {
      const seed = particleSeeds[i];
      const y = pos.getY(i) + Math.sin(elapsed * 0.9 + seed) * 0.0045;
      pos.setY(i, y > 10.8 ? 0.65 : y);
    }
    pos.needsUpdate = true;

    const pPos = petalGeo.attributes.position;
    for (let i = 0; i < petalCount; i += 1) {
      const seed = petalSeeds[i];
      let y = pPos.getY(i) - 0.0085;
      const x = pPos.getX(i) + Math.sin(elapsed * 0.8 + seed) * 0.007;
      if (y < 0.25) y = 10.8;
      pPos.setY(i, y);
      pPos.setX(i, x);
    }
    pPos.needsUpdate = true;

    stars.rotation.y = elapsed * 0.005;

    for (const c of clouds) {
      const a = c.userData.baseAngle + elapsed * c.userData.speed;
      c.position.x = Math.cos(a) * c.userData.dist;
      c.position.z = Math.sin(a) * c.userData.dist;
      c.lookAt(0, 14, 0);
    }

    for (const lotus of lotuses) {
      const { baseY, phase } = lotus.userData;
      lotus.position.y = baseY + Math.sin(elapsed * 1.15 + phase) * 0.025;
      lotus.rotation.y = Math.sin(elapsed * 0.35 + phase) * 0.09;
    }

    for (const d of waterDiyas) {
      const { baseY, phase, flame } = d.userData;
      d.position.y = baseY + Math.sin(elapsed * 1.4 + phase) * 0.022;
      const flicker = 0.9 + Math.sin(elapsed * 7.5 + phase) * 0.12;
      flame.scale.set(0.55 * flicker, 0.65 * flicker, 1);
    }
  }

  function onResize() {
    const mobile = window.innerWidth < 768;
    const nextDpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.2 : 1.4);
    water.getRenderTarget().setSize(
      Math.floor(window.innerWidth * nextDpr * (mobile ? 0.34 : 0.42)),
      Math.floor(window.innerHeight * nextDpr * (mobile ? 0.34 : 0.42)),
    );
  }

  return { populatePathDecor, blendAtmosphere, update, onResize };
}

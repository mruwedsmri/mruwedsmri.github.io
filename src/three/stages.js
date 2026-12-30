import * as THREE from 'three';
import {
  createArchivePortraitTexture,
  createRsvpEnvelopeTexture,
  createTransparentPlaceholder,
  createWatercolorPlane,
  loadArtworkIntoMesh,
} from './artwork.js';
import {
  createJaaliTexture,
  createMandapFloorTexture,
  createMarbleTexture,
  createMumbaiTerraceFloorTexture,
  createPleatedSilkTexture,
  createSoftGlowTexture,
} from './textures.js';

/**
 * Master-Craftsman 3D Venue Builder — Heirloom Pichwai Edition.
 * Every material, architectural relief, lighting cue, and illustration lives strictly
 * inside the locked 5-pigment Pichwai palette (#F6EFE2, #162936, #C89D4C, #9E333E, #3F6851).
 */
export function createStages(scene, { config, events, scenicAtmospheres }) {
  const clickableMeshes = [];
  const signboardGroups = [];
  const animatedObjects = [];
  const isArchiveMode = config.mode === 'archive';

  // Shared Craftsman Materials
  const ivoryMarbleTex = createMarbleTexture({
    base: '#f6efe2',
    vein: 'rgba(154, 122, 82, 0.22)',
  });
  const warmSandstoneTex = createMarbleTexture({
    base: '#e8d7bc',
    vein: 'rgba(138, 98, 62, 0.24)',
  });
  const peacockSlateTex = createMarbleTexture({
    base: '#162936',
    vein: 'rgba(200, 157, 76, 0.16)',
  });
  const peacockJadeTex = createMarbleTexture({
    base: '#1e3230',
    vein: 'rgba(200, 157, 76, 0.16)',
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#c89d4c',
    metalness: 0.76,
    roughness: 0.26,
  });
  const antiqueBrassMat = new THREE.MeshStandardMaterial({
    color: '#a67c33',
    metalness: 0.72,
    roughness: 0.34,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    map: ivoryMarbleTex,
    roughness: 0.44,
    metalness: 0.04,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: warmSandstoneTex,
    roughness: 0.52,
  });
  const slateMat = new THREE.MeshStandardMaterial({
    map: peacockSlateTex,
    roughness: 0.38,
    metalness: 0.1,
  });
  const jadeMat = new THREE.MeshStandardMaterial({
    map: peacockJadeTex,
    roughness: 0.38,
    metalness: 0.1,
  });
  const sindoorSilkMat = new THREE.MeshStandardMaterial({
    map: createPleatedSilkTexture('#9e333e', '#691b24', '#d8b061'),
    roughness: 0.65,
    metalness: 0.08,
  });
  const jadeSilkMat = new THREE.MeshStandardMaterial({
    map: createPleatedSilkTexture('#1e3230', '#12211f', '#c89d4c'),
    roughness: 0.62,
    metalness: 0.1,
  });
  const jaaliTex = createJaaliTexture({
    stoneColor: '#eadbc2',
    borderColor: '#c89d4c',
    inkColor: '#4a3321',
  });
  const jaaliMat = new THREE.MeshStandardMaterial({
    map: jaaliTex,
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.52,
  });
  const slateJaaliMat = new THREE.MeshStandardMaterial({
    map: createJaaliTexture({
      stoneColor: '#1d3647',
      borderColor: '#c89d4c',
      inkColor: '#c89d4c',
    }),
    transparent: true,
    alphaTest: 0.25,
    side: THREE.DoubleSide,
    roughness: 0.42,
  });

  const bulbGlowTex = createSoftGlowTexture('rgba(255,244,212,1)', 'rgba(232,172,72,0.55)');
  const lanternGlowMat = new THREE.SpriteMaterial({
    map: bulbGlowTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stops = [];

  // -------------------------------------------------------
  // 1. Welcome Gate — South Indian Lotus & Malli Canopy Ghat
  // -------------------------------------------------------
  const gatePos = { x: 0, z: 0, rotY: 0 };
  const gateGroup = buildGateStage({
    config,
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    sindoorSilkMat,
    lanternGlowMat,
    animatedObjects,
  });
  gateGroup.position.set(gatePos.x, 0, gatePos.z);
  gateGroup.rotation.y = gatePos.rotY;
  scene.add(gateGroup);

  stops.push({
    id: 'gate',
    kind: 'venue',
    tone: 'light',
    navLabel: 'Gate',
    eyebrow: config.couple.invocation,
    title: `${config.couple.partnerOne} & ${config.couple.partnerTwo}`,
    meta: config.couple.dateSummary,
    ...gatePos,
    atmosphere: scenicAtmospheres.gate,
    actions: [
      { label: 'Begin Journey →', type: 'nextStop', solid: true },
      { label: 'Quick Schedule', type: 'schedule', solid: false },
    ],
  });

  // -------------------------------------------------------
  // 2. Sangeet & Ring Ceremony — Pure Unobstructed Venue Showcase
  // -------------------------------------------------------
  const sangeetEvent = events.find((e) => e.id === 'sangeet');
  const sangeetPos = { x: -34, z: -76, rotY: 0.24 };
  const sangeetGroup = buildSangeetStage({
    goldMat,
    antiqueBrassMat,
    slateMat,
    slateJaaliMat,
    lanternGlowMat,
    customArtUrl: config.customArtwork?.sangeet,
    animatedObjects,
  });
  sangeetGroup.position.set(sangeetPos.x, 0, sangeetPos.z);
  sangeetGroup.rotation.y = sangeetPos.rotY;
  scene.add(sangeetGroup);

  stops.push({
    id: sangeetEvent.id,
    kind: 'venue',
    tone: sangeetEvent.tone,
    navLabel: sangeetEvent.navLabel,
    eyebrow: sangeetEvent.eyebrow,
    title: sangeetEvent.title,
    meta: `${sangeetEvent.dateDisplay} · ${sangeetEvent.timeDisplay} · ${sangeetEvent.venueName}, ${sangeetEvent.city}`,
    ...sangeetPos,
    atmosphere: sangeetEvent.atmosphere,
    actions: [
      { label: 'Details', type: 'event', eventId: sangeetEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 3. Wedding Ceremony — Pure Unobstructed Royal Mandap Showcase
  // -------------------------------------------------------
  const weddingEvent = events.find((e) => e.id === 'wedding');
  const weddingPos = { x: 36, z: -186, rotY: -0.22 };
  const weddingGroup = buildWeddingStage({
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    sindoorSilkMat,
    jaaliMat,
    lanternGlowMat,
    customArtUrl: config.customArtwork?.wedding,
    animatedObjects,
  });
  weddingGroup.position.set(weddingPos.x, 0, weddingPos.z);
  weddingGroup.rotation.y = weddingPos.rotY;
  scene.add(weddingGroup);

  stops.push({
    id: weddingEvent.id,
    kind: 'venue',
    tone: weddingEvent.tone,
    navLabel: weddingEvent.navLabel,
    eyebrow: weddingEvent.eyebrow,
    title: weddingEvent.title,
    meta: `${weddingEvent.dateDisplay} · Mrinal ki Barat 9:30am (Nirvana Residency) · Varmala 11:00am & Saat Phere 3pm (Naivedhyam Estoria)`,
    ...weddingPos,
    atmosphere: weddingEvent.atmosphere,
    actions: [
      { label: 'Details', type: 'event', eventId: weddingEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 4. Wedding Reception — Pure Unobstructed Gateway Terrace Showcase
  // -------------------------------------------------------
  const receptionEvent = events.find((e) => e.id === 'reception');
  const receptionPos = { x: -34, z: -282, rotY: 0.22 };
  const receptionGroup = buildReceptionStage({
    goldMat,
    antiqueBrassMat,
    jadeMat,
    sandstoneMat,
    jadeSilkMat,
    lanternGlowMat,
    customArtUrl: config.customArtwork?.reception,
    animatedObjects,
  });
  receptionGroup.position.set(receptionPos.x, 0, receptionPos.z);
  receptionGroup.rotation.y = receptionPos.rotY;
  scene.add(receptionGroup);

  stops.push({
    id: receptionEvent.id,
    kind: 'venue',
    tone: receptionEvent.tone,
    navLabel: receptionEvent.navLabel,
    eyebrow: receptionEvent.eyebrow,
    title: receptionEvent.title,
    meta: `${receptionEvent.dateDisplay} · ${receptionEvent.timeDisplay} · ${receptionEvent.venueName}, ${receptionEvent.city}`,
    ...receptionPos,
    atmosphere: receptionEvent.atmosphere,
    actions: [
      { label: 'Details', type: 'event', eventId: receptionEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 5. RSVP Pavilion — Heirloom Open Gazebo
  // -------------------------------------------------------
  let nextPos = { x: 30, z: -378, rotY: -0.18 };
  if (!isArchiveMode) {
    const rsvpGroup = buildRsvpPavilion({
      goldMat,
      antiqueBrassMat,
      ivoryMat,
      sandstoneMat,
      sindoorSilkMat,
      lanternGlowMat,
      clickableMeshes,
      animatedObjects,
    });
    rsvpGroup.position.set(nextPos.x, 0, nextPos.z);
    rsvpGroup.rotation.y = nextPos.rotY;
    scene.add(rsvpGroup);

    stops.push({
      id: 'rsvp',
      kind: 'venue',
      tone: 'light',
      navLabel: 'RSVP',
      eyebrow: 'Awaiting Your Presence',
      title: 'Confirm Your Attendance',
      meta: 'Let us know which celebrations in Nagpur & Mumbai you will attend.',
      ...nextPos,
      atmosphere: scenicAtmospheres.rsvp,
      actions: [
        { label: 'Open RSVP Form', type: 'rsvp', solid: true },
        { label: 'Full Schedule', type: 'schedule', solid: false },
      ],
    });
    nextPos = { x: -6, z: -470, rotY: 0.08 };
  }

  // -------------------------------------------------------
  // 6. Archive Rotunda — Gilded Lotus Memory Gallery
  // -------------------------------------------------------
  const archiveGroup = buildArchiveStage({
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    sindoorSilkMat,
    jaaliMat,
    lanternGlowMat,
    customArtwork: config.customArtwork,
    clickableMeshes,
    animatedObjects,
  });
  archiveGroup.position.set(nextPos.x, 0, nextPos.z);
  archiveGroup.rotation.y = nextPos.rotY;
  scene.add(archiveGroup);

  stops.push({
    id: 'archive',
    kind: 'venue',
    tone: 'light',
    navLabel: 'Archive',
    eyebrow: isArchiveMode ? 'Wedding Memories' : 'Post-Wedding Gallery',
    title: isArchiveMode ? 'Relive the Celebrations' : 'Captured Moments Archive',
    meta: isArchiveMode
      ? 'Browse curated photographs from Sangeet, Wedding, and Wedding Reception.'
      : 'This very link unlocks our full wedding photo album after March 2027.',
    ...nextPos,
    atmosphere: scenicAtmospheres.archive,
    actions: [
      {
        label: isArchiveMode ? 'Open Photo Gallery' : 'Preview Archive',
        type: 'archive',
        solid: true,
      },
    ],
  });

  function update(elapsed) {
    for (const item of animatedObjects) {
      if (item.kind === 'bob') {
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.25 + item.phase) * item.amp;
      } else if (item.kind === 'flicker') {
        const s = item.baseScale * (0.9 + Math.sin(elapsed * 6.5 + item.phase) * 0.12);
        item.mesh.scale.set(s, s * 1.12, 1);
      } else if (item.kind === 'sway') {
        item.mesh.rotation.z = Math.sin(elapsed * 0.75 + item.phase) * 0.024;
      }
    }
  }

  function setSignboardsVisible(visible) {
    for (const grp of signboardGroups) {
      grp.visible = visible;
    }
  }

  return { stops, clickableMeshes, setSignboardsVisible, update };
}

/* ================================================================
 * 1. Welcome Gate — South Indian Pink, White & Red Lotus Canopy Ghat
 * ================================================================ */
function buildGateStage({
  config,
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  sindoorSilkMat,
  lanternGlowMat,
  animatedObjects,
}) {
  const group = new THREE.Group();

  // Stepped ivory ghat platform descending into reflective water
  const dais = createGhatPlatform({
    radius: 6.2,
    baseMat: ivoryMat,
    stepMat: sandstoneMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 8,
    animatedObjects,
  });
  group.add(dais);

  // Sindoor crimson silk runner with antique gold trim leading through the portico
  const runner = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.05, 5.4), sindoorSilkMat);
  runner.position.set(0, 0.54, 0.55);
  group.add(runner);

  // Pink, white, and red watercolor lotus Pookalam mandala on the front ghat landing (clear of runner)
  const pookalam = createWatercolorPlane({
    url: config.stageArtwork?.pookalam || '/images/stage-pookalam.png',
    targetWidth: 2.7,
    alphaTest: 0.14,
    depthWrite: true,
  });
  pookalam.rotation.x = -Math.PI / 2;
  pookalam.position.set(0, 0.576, 4.02);
  group.add(pookalam);

  // Four slim ivory mandapam columns wrapped in helical white jasmine & green leaf spirals
  // Positioned within ±2.55m so Mobile portrait (FOV 55°) frames the entire portico cleanly
  const porticoCols = [
    [-2.55, 0.45],
    [2.55, 0.45],
    [-2.55, -1.15],
    [2.55, -1.15],
  ];
  porticoCols.forEach(([px, pz]) => {
    const col = createJasmineWrappedPillar({
      height: 5.05,
      radius: 0.24,
      shaftMat: ivoryMat,
      goldMat,
    });
    col.position.set(px, 0.52, pz);
    group.add(col);
  });

  // Clean flat-lintel mandapam entablature & antique gold fascia bands
  const lintel = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.36, 2.25), ivoryMat);
  lintel.position.set(0, 5.74, -0.35);
  const lintelGoldTop = new THREE.Mesh(new THREE.BoxGeometry(6.15, 0.09, 2.42), goldMat);
  lintelGoldTop.position.set(0, 5.95, -0.35);
  const lintelGoldBot = new THREE.Mesh(new THREE.BoxGeometry(6.1, 0.08, 2.38), goldMat);
  lintelGoldBot.position.set(0, 5.54, -0.35);
  group.add(lintel, lintelGoldTop, lintelGoldBot);

  // Lush overhead South Indian watercolor canopy & arch-framing garlands (matching homepage florals)
  const canopy = createLotusCanopyCrown({
    width: 6.7,
    baseY: 5.95,
    centerZ: -0.08,
    url: config.stageArtwork?.canopySwag,
  });
  group.add(canopy);

  // Foreground floral crown arch hugging the Gate lintel with malli drops & brass bells
  const gateFloralFront = createWatercolorPlane({
    url: config.stageArtwork?.gateArch || '/images/gate-floral.png',
    targetWidth: 6.65,
    onLoaded: (aspect) => {
      const h = 6.65 / aspect;
      gateFloralFront.position.y = 6.45 - h * 0.34;
    },
  });
  gateFloralFront.position.set(0, 4.82, 0.62);
  group.add(gateFloralFront);

  // Subtle swaying brass shimmer accents inside the portico bay
  const malliDrops = createMalliLotusCurtain({
    width: 4.5,
    topY: 5.5,
    z: 0.52,
    goldMat,
    count: 9,
    animatedObjects,
    withBeads: false,
  });
  group.add(malliDrops);

  // Gilded M&M monogram crest suspended gracefully in the open center arch
  const crestHalo = new THREE.Sprite(lanternGlowMat.clone());
  crestHalo.position.set(0, 2.95, -0.25);
  crestHalo.scale.set(3.6, 3.6, 1);
  group.add(crestHalo);

  const crestMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  crestMesh.position.set(0, 3.0, 0.08);
  crestMesh.scale.set(2.05, 1.75, 1);
  loadArtworkIntoMesh(crestMesh, config.customArtwork?.monogram, { targetWidth: 2.25 });
  group.add(crestMesh);
  animatedObjects.push({ kind: 'bob', mesh: crestMesh, baseY: 3.0, amp: 0.07, phase: 0.2 });

  // Flanking South Indian Vaazhai (banana trees), slender Nilavilakku brass lamps, and lotus urlis
  // Offset horizontally so banana trunks, lamps, and urlis read as three clean silhouettes on all screens
  [-1, 1].forEach((side, idx) => {
    const banana = createBananaTree({ side, goldMat });
    banana.position.set(side * 3.88, 0.52, -0.75);
    group.add(banana);

    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.24,
      phase: idx * 1.4,
      animatedObjects,
    });
    lamp.position.set(side * 2.86, 0.52, 2.05);
    group.add(lamp);

    const urli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.position.set(side * 3.45, 0.52, 3.15);
    group.add(urli);
  });

  return group;
}

/**
 * Sleek fluted South Indian mandapam column accented with delicate jasmine & antique-gold floral collars.
 */
function createJasmineWrappedPillar({ height, radius, shaftMat, goldMat }) {
  const group = createCarvedPillar({ height, radius, shaftMat, goldMat });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.72 });
  const jasmineMat = new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.55 });
  const roseMat = new THREE.MeshStandardMaterial({ color: '#9e333e', roughness: 0.65 });

  // Delicate slim floral capital collar ring near top & fluted mid-shaft gold molding
  const topCollar = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.12, 0.022, 8, 20),
    jasmineMat,
  );
  topCollar.rotation.x = Math.PI / 2;
  topCollar.position.y = height - 0.56;
  const accentRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.09, 0.016, 8, 20),
    goldMat,
  );
  accentRing.rotation.x = Math.PI / 2;
  accentRing.position.y = height * 0.52;
  const leafRing = new THREE.Mesh(
    new THREE.TorusGeometry(radius * 1.11, 0.015, 8, 20),
    leafMat,
  );
  leafRing.rotation.x = Math.PI / 2;
  leafRing.position.y = height - 0.62;
  group.add(topCollar, accentRing, leafRing);

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.028, 7, 5),
      i % 2 === 0 ? roseMat : jasmineMat,
    );
    petal.position.set(Math.cos(a) * (radius * 1.14), height - 0.58, Math.sin(a) * (radius * 1.14));
    group.add(petal);
  }
  return group;
}

/**
 * Sculpted 3D blooming pink or white lotus flower with layered petals and golden center.
 */
function createLotusBloomMesh({ palette = 'pink', scale = 1 }) {
  const group = new THREE.Group();
  const outerColor = palette === 'white' ? '#f6efe2' : '#e5889d';
  const innerColor = palette === 'white' ? '#ffffff' : '#f7cbd4';
  const outerMat = new THREE.MeshStandardMaterial({ color: outerColor, roughness: 0.62 });
  const innerMat = new THREE.MeshStandardMaterial({ color: innerColor, roughness: 0.58 });
  const stamenMat = new THREE.MeshStandardMaterial({ color: '#e2ba62', roughness: 0.45 });

  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 5), outerMat);
    petal.position.set(Math.cos(a) * 0.12, 0.06, Math.sin(a) * 0.12);
    petal.rotation.z = -Math.cos(a) * 0.85;
    petal.rotation.x = Math.sin(a) * 0.85;
    group.add(petal);
  }
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2 + 0.3;
    const petal = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.2, 5), innerMat);
    petal.position.set(Math.cos(a) * 0.07, 0.11, Math.sin(a) * 0.07);
    petal.rotation.z = -Math.cos(a) * 0.48;
    petal.rotation.x = Math.sin(a) * 0.48;
    group.add(petal);
  }
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), stamenMat);
  core.position.y = 0.12;
  group.add(core);

  group.scale.setScalar(scale);
  return group;
}

/**
 * Lush overhead South Indian canopy of pink & white lotuses, crimson roses, and banana leaves
 * rendered using layered transparent studio watercolor PNG planes for parallax depth.
 */
function createLotusCanopyCrown({
  width,
  baseY,
  centerZ,
  tint = '#ffffff',
  nightShade = false,
  url = '/images/stage-canopy-swag.png',
}) {
  const group = new THREE.Group();

  const frontPlane = createWatercolorPlane({
    url,
    targetWidth: width * 1.06,
    tint,
    nightShade,
    onLoaded: (aspect) => {
      const h = (width * 1.06) / aspect;
      frontPlane.position.y = baseY + 0.52 - h * 0.34;
    },
  });
  frontPlane.position.set(0, baseY - 0.32, centerZ + 0.52);

  const backPlane = createWatercolorPlane({
    url,
    targetWidth: width * 1.08,
    tint: nightShade ? tint : tint === '#ffffff' ? '#f2e8da' : tint,
    nightShade,
    onLoaded: (aspect) => {
      const h = (width * 1.08) / aspect;
      backPlane.position.y = baseY + 0.58 - h * 0.34;
    },
  });
  backPlane.position.set(0, baseY - 0.28, centerZ - 0.14);

  group.add(backPlane, frontPlane);
  return group;
}

/**
 * Watercolor curtain drapes & delicate antique brass bell drops framing mandapam openings.
 */
function createMalliLotusCurtain({
  width,
  topY,
  z,
  goldMat,
  count,
  animatedObjects,
  archedWindow = true,
  withBeads = true,
  tint = '#ffffff',
  nightShade = false,
}) {
  const group = new THREE.Group();

  if (withBeads) {
    const curtainPlane = createWatercolorPlane({
      url: '/images/stage-garland-drape.png',
      targetWidth: width * 1.02,
      tint,
      nightShade,
      onLoaded: (aspect) => {
        const h = (width * 1.02) / aspect;
        curtainPlane.position.y = topY - h * 0.4;
      },
    });
    curtainPlane.position.set(0, topY - 0.72, z);
    group.add(curtainPlane);
  }

  // Delicate brass temple bells hanging along outer columns with gentle sway
  const bellIndices = [1, count - 2];
  bellIndices.forEach((idx, i) => {
    const t = count <= 1 ? 0.5 : idx / (count - 1);
    const x = -width / 2 + t * width;
    const centerDist = Math.abs(t - 0.5) * 2;
    const dropLen = archedWindow ? 0.55 + centerDist * 0.75 : 0.75;
    const strand = new THREE.Group();
    strand.position.set(x, topY, z + 0.04);

    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, dropLen, 6), goldMat);
    cord.position.y = -dropLen / 2;
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.16, 12), goldMat);
    bell.position.y = -dropLen - 0.07;
    strand.add(cord, bell);
    group.add(strand);
    if (animatedObjects) {
      animatedObjects.push({ kind: 'sway', mesh: strand, phase: i * 0.95 });
    }
  });

  return group;
}

/**
 * South Indian Vaazhai Maram (banana tree) rendered via crossed dual watercolor PNG planes
 * for lush branching volume from all 3D camera angles.
 */
function createBananaTree({ side }) {
  const group = new THREE.Group();
  const h = 3.85;
  const yawBase = side * 0.18;

  [yawBase, yawBase + Math.PI * 0.38].forEach((rotY) => {
    const treePlane = createWatercolorPlane({
      url: '/images/stage-banana-tree.png',
      targetHeight: h,
    });
    treePlane.position.y = h / 2;
    treePlane.rotation.y = rotY;
    group.add(treePlane);
  });

  return group;
}

/**
 * Slender South Indian Nilavilakku / Kuthuvilakku standing brass oil lamp.
 */
function createNilavilakkuLamp({
  antiqueBrassMat,
  goldMat,
  lanternGlowMat,
  height,
  phase,
  animatedObjects,
}) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 0.18, 16), antiqueBrassMat);
  base.position.y = 0.09;
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.09, height - 0.35, 12),
    antiqueBrassMat,
  );
  stem.position.y = 0.18 + (height - 0.35) / 2;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.08, 0.12, 14), goldMat);
  bowl.position.y = height - 0.22;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 10), goldMat);
  spire.position.y = height - 0.05;
  group.add(base, stem, bowl, spire);

  [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach((a, idx) => {
    const wickGlow = new THREE.Sprite(lanternGlowMat.clone());
    wickGlow.position.set(Math.cos(a) * 0.21, height - 0.1, Math.sin(a) * 0.21);
    wickGlow.scale.set(0.36, 0.44, 1);
    group.add(wickGlow);
    animatedObjects.push({ kind: 'flicker', mesh: wickGlow, baseScale: 0.35, phase: phase + idx });
  });

  const crownGlow = new THREE.Sprite(lanternGlowMat.clone());
  crownGlow.position.y = height + 0.12;
  crownGlow.scale.set(0.62, 0.72, 1);
  group.add(crownGlow);
  animatedObjects.push({ kind: 'flicker', mesh: crownGlow, baseScale: 0.6, phase });

  return group;
}

/**
 * Wide hammered antique brass Urli bowl crowned with crossed watercolor lotus & lily-pad PNGs.
 */
function createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat, nightShade = false }) {
  const group = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 0.16, 16), antiqueBrassMat);
  stand.position.y = 0.08;
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.6, 20, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
    goldMat,
  );
  bowl.position.y = 0.46;
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.54, 24),
    new THREE.MeshStandardMaterial({ color: '#1b3a44', roughness: 0.12, metalness: 0.35 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.45;
  group.add(stand, bowl, water);

  [-0.45, 0.45].forEach((rotY) => {
    const lotusCluster = createWatercolorPlane({
      url: '/images/stage-lotus-cluster.png',
      targetWidth: 1.12,
      nightShade,
      onLoaded: (aspect) => {
        const h = 1.12 / aspect;
        lotusCluster.position.y = 0.36 + h * 0.44;
      },
    });
    lotusCluster.position.set(0, 0.76, 0);
    lotusCluster.rotation.y = rotY;
    group.add(lotusCluster);
  });

  const glow = new THREE.Sprite(lanternGlowMat.clone());
  glow.position.set(0, 0.68, 0.12);
  glow.scale.set(0.56, 0.56, 1);
  group.add(glow);
  return group;
}

/* ================================================================
 * 2. Sangeet & Ring Ceremony — Starlit South Indian Natya Mandapam
 * ================================================================ */
function buildSangeetStage({
  goldMat,
  antiqueBrassMat,
  slateMat,
  slateJaaliMat,
  lanternGlowMat,
  customArtUrl,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createGhatPlatform({
    radius: 6.6,
    baseMat: slateMat,
    stepMat: slateMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 10,
    animatedObjects,
  });
  group.add(dais);

  // Radial Peacock-Slate, Ivory & Sindoor Lotus Rangoli Dance Floor
  const rangoliTex = createMandapFloorTexture({
    bg: '#162936',
    ring: '#f6efe2',
    accent: '#9e333e',
    gold: '#c89d4c',
  });
  const rangoliDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.8, 3.8, 0.07, 48),
    new THREE.MeshStandardMaterial({ map: rangoliTex, roughness: 0.24, metalness: 0.16 }),
  );
  rangoliDisc.position.set(0, 0.56, 0.25);
  group.add(rangoliDisc);

  // Triple-bay South Indian Mandapam back colonnade with backlit slate panels & lotus swags
  [-3.85, -1.35, 1.35, 3.85].forEach((bx) => {
    const backCol = createJasmineWrappedPillar({
      height: 4.45,
      radius: 0.17,
      shaftMat: slateMat,
      goldMat,
    });
    backCol.position.set(bx, 0.56, -2.05);
    group.add(backCol);
  });

  const backLintel = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.28, 0.42), slateMat);
  backLintel.position.set(0, 5.15, -2.05);
  const backLintelGold = new THREE.Mesh(new THREE.BoxGeometry(8.35, 0.08, 0.48), goldMat);
  backLintelGold.position.set(0, 5.32, -2.05);
  group.add(backLintel, backLintelGold);

  [-2.6, 2.6].forEach((sx) => {
    const jaali = createJaaliWing({
      width: 2.0,
      height: 3.4,
      jaaliMat: slateJaaliMat,
      goldMat,
      glowColor: '#f5c266',
    });
    jaali.position.set(sx, 0.6, -2.18);
    group.add(jaali);
  });

  // Back floral lotus & jasmine swags framing the couple backdrop (night-shaded)
  group.add(
    createLotusGarlandDrape({
      start: new THREE.Vector3(-3.85, 5.0, -1.85),
      end: new THREE.Vector3(-1.35, 5.0, -1.85),
      sag: 0.34,
      nightShade: true,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(-1.35, 5.0, -1.85),
      end: new THREE.Vector3(1.35, 5.0, -1.85),
      sag: 0.36,
      nightShade: true,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(1.35, 5.0, -1.85),
      end: new THREE.Vector3(3.85, 5.0, -1.85),
      sag: 0.34,
      nightShade: true,
    }),
  );

  // Overhead Courtyard Pergola Pillars wrapped in white jasmine & crimson roses
  const pergolaCols = [
    [-4.55, -2.85],
    [4.55, -2.85],
    [-4.55, 2.45],
    [4.55, 2.45],
  ];
  pergolaCols.forEach(([x, z]) => {
    const col = createJasmineWrappedPillar({
      height: 5.4,
      radius: 0.2,
      shaftMat: slateMat,
      goldMat,
    });
    col.position.set(x, 0.52, z);
    group.add(col);
  });

  for (let i = -4.55; i <= 4.65; i += 2.275) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 5.8), antiqueBrassMat);
    beam.position.set(i, 6.0, -0.2);
    group.add(beam);
  }
  for (let z = -2.85; z <= 2.55; z += 1.76) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(9.5, 0.16, 0.12), antiqueBrassMat);
    cross.position.set(0, 6.0, z);
    group.add(cross);
  }

  // Peacock-slate & gold-trimmed pergola fascia + lush Starlit Pink/White/Red Lotus Crown
  const slateSilkMat = new THREE.MeshStandardMaterial({
    map: createPleatedSilkTexture('#162936', '#0d1923', '#d8b061'),
    roughness: 0.56,
    metalness: 0.14,
  });

  [2.48, -2.88].forEach((z) => {
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(9.55, 0.24, 0.22), slateMat);
    fascia.position.set(0, 6.14, z);
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(9.68, 0.06, 0.28), goldMat);
    trimTop.position.set(0, 6.28, z);
    const trimBot = new THREE.Mesh(new THREE.BoxGeometry(9.68, 0.06, 0.28), goldMat);
    trimBot.position.set(0, 6.0, z);
    const valance = new THREE.Mesh(new THREE.BoxGeometry(8.95, 0.24, 0.08), slateSilkMat);
    valance.position.set(0, 5.86, z > 0 ? z - 0.06 : z + 0.06);
    group.add(fascia, trimTop, trimBot, valance);
  });

  [-4.58, 4.58].forEach((x) => {
    const sideFascia = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 5.55), slateMat);
    sideFascia.position.set(x, 6.14, -0.2);
    const sideTrimTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 5.65), goldMat);
    sideTrimTop.position.set(x, 6.28, -0.2);
    const sideTrimBot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 5.65), goldMat);
    sideTrimBot.position.set(x, 6.0, -0.2);
    group.add(sideFascia, sideTrimTop, sideTrimBot);
  });

  // Four corner South Indian stepped Kalasham finials atop pergola columns
  pergolaCols.forEach(([x, z]) => {
    const finial = createMandapKalashSpire({ ivoryMat: slateMat, goldMat, scale: 0.56 });
    finial.position.set(x, 6.3, z);
    group.add(finial);
  });

  // Starlit pink, white, and red lotus canopy shaded naturally for nocturnal chandelier warmth
  const frontLotusCrown = createLotusCanopyCrown({
    width: 8.6,
    baseY: 6.22,
    centerZ: 1.9,
    nightShade: true,
  });
  group.add(frontLotusCrown);

  // Warm chandelier canopy fill light so upper florals catch real amber illumination
  const canopyLight = new THREE.PointLight('#ffca78', 2.4, 15, 1.35);
  canopyLight.position.set(0, 5.0, 2.35);
  group.add(canopyLight);

  // Delicate brass temple bells swaying from the front archway
  const curtain = createMalliLotusCurtain({
    width: 8.2,
    topY: 5.82,
    z: 2.34,
    goldMat,
    count: 13,
    animatedObjects,
    archedWindow: true,
    withBeads: false,
    nightShade: true,
  });
  group.add(curtain);

  // Three swaying antique brass chandeliers
  [
    [-2.5, 5.0, 0.2],
    [0, 5.25, 0.6],
    [2.5, 5.0, 0.2],
  ].forEach(([x, y, z], idx) => {
    const chand = createChandelier({ goldMat, lanternGlowMat, scale: idx === 1 ? 1.15 : 0.88 });
    chand.position.set(x, y, z);
    group.add(chand);
    animatedObjects.push({ kind: 'sway', mesh: chand, phase: idx * 1.1 });
  });

  // Fairy bulb arc
  for (let i = 0; i < 14; i += 1) {
    const glow = new THREE.Sprite(lanternGlowMat.clone());
    const x = -4.0 + (i / 13) * 8.0;
    const sag = Math.sin((i / 13) * Math.PI) * 0.45;
    glow.position.set(x, 5.6 - sag, 2.38);
    glow.scale.set(0.55, 0.55, 1);
    group.add(glow);
    animatedObjects.push({ kind: 'flicker', mesh: glow, baseScale: 0.52, phase: i * 0.55 });
  }

  // Twin brass lotus Urlis & slender Nilavilakku lamps flanking the dance floor (night-shaded)
  [-1, 1].forEach((side, idx) => {
    const urli = createLotusUrliBowl({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      nightShade: true,
    });
    urli.position.set(side * 3.75, 0.52, 2.55);
    group.add(urli);

    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.15,
      phase: idx * 1.2,
      animatedObjects,
    });
    lamp.position.set(side * 4.55, 0.52, 1.55);
    group.add(lamp);
  });

  // Transparent Couple Cutout standing INSIDE the Natya Mandapam courtyard!
  const coupleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    }),
  );
  coupleMesh.position.set(0, 2.46, 0.35);
  coupleMesh.scale.set(3.14, 3.85, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 3.85 });
  group.add(coupleMesh);

  // Nagpur-by-Night Iconic Horizon: Zero Mile (left), Futala Lake Fountains (center-back), Deekshabhoomi (right)
  const zeroMile = createZeroMileStone({ goldMat, sandstoneMat: slateMat, lanternGlowMat });
  zeroMile.scale.setScalar(0.86);
  zeroMile.position.set(-14.6, 0, -16.2);
  zeroMile.rotation.y = 0.34;
  group.add(zeroMile);

  const futalaFountains = createFutalaFountainArcs({ goldMat, lanternGlowMat, animatedObjects });
  futalaFountains.position.set(0, 0, -15.5);
  group.add(futalaFountains);

  const deekshabhoomi = createDeekshabhoomiStupa({
    ivoryMat: new THREE.MeshStandardMaterial({
      color: '#ddd2bf',
      emissive: '#cbb58c',
      emissiveIntensity: 0.12,
      roughness: 0.56,
    }),
    goldMat,
    lanternGlowMat,
  });
  deekshabhoomi.scale.setScalar(0.76);
  deekshabhoomi.position.set(15.2, 0, -18.2);
  deekshabhoomi.rotation.y = -0.35;
  group.add(deekshabhoomi);

  return group;
}

/* ================================================================
 * 3. Wedding Ceremony — Grand South Indian Kalyana Mandapam
 * ================================================================ */
function buildWeddingStage({
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  sindoorSilkMat,
  jaaliMat,
  lanternGlowMat,
  customArtUrl,
  animatedObjects,
}) {
  const group = new THREE.Group();

  // Grand royal two-tier South Indian Vedi platform — ivory marble decks with recessed gold cornice rims
  const lower = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.42, 10.6), ivoryMat);
  lower.position.set(0, 0.21, 0.4);
  const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(12.36, 0.08, 10.76), goldMat);
  lowerTrim.position.set(0, 0.36, 0.4);
  const upper = new THREE.Mesh(new THREE.BoxGeometry(9.4, 0.48, 7.2), ivoryMat);
  upper.position.y = 0.66;
  const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(9.58, 0.08, 7.38), goldMat);
  upperTrim.position.y = 0.84;
  group.add(lower, lowerTrim, upper, upperTrim);

  // Carved marble & crimson-gold inlaid wedding Vedi mandala medallion beneath the couple
  const vediMandala = new THREE.Mesh(
    new THREE.CircleGeometry(3.3, 48),
    new THREE.MeshStandardMaterial({
      map: createMandapFloorTexture({
        bg: '#fcf6ea',
        ring: '#9e333e',
        accent: '#c89d4c',
        gold: '#c89d4c',
      }),
      roughness: 0.26,
      metalness: 0.14,
    }),
  );
  vediMandala.rotation.x = -Math.PI / 2;
  vediMandala.position.set(0, 0.916, 0.15);
  group.add(vediMandala);

  // Grand ceremonial center stairs & flanking ivory/brass balustrade Kalash plinths (non-coplanar treads)
  [
    { y: 0.50, z: 3.85, w: 3.3, d: 0.55 },
    { y: 0.66, z: 3.62, w: 2.95, d: 0.42 },
  ].forEach(({ y, z, w, d }) => {
    const step = new THREE.Mesh(new THREE.BoxGeometry(w, 0.16, d), ivoryMat);
    step.position.set(0, y, z);
    const stepTrim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.08, 0.04, d + 0.06), goldMat);
    stepTrim.position.set(0, y + 0.04, z);
    group.add(step, stepTrim);
  });
  [-1.95, 1.95].forEach((bx) => {
    const newel = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.54, 0.48), ivoryMat);
    newel.position.set(bx, 0.69, 3.85);
    const newelCap = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.07, 0.56), goldMat);
    newelCap.position.set(bx, 0.995, 3.85);
    const stairKalash = createKalashPot({ antiqueBrassMat });
    stairKalash.scale.setScalar(0.88);
    stairKalash.position.set(bx, 1.03, 3.85);
    group.add(newel, newelCap, stairKalash);
  });

  // Grand circular watercolor Pookalam rug atop a crisp gold-trimmed medallion plinth (zero Z-fighting!)
  const pookalamPlinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.12, 1.16, 0.024, 64),
    goldMat,
  );
  pookalamPlinth.position.set(0, 0.432, 4.78);
  const pookalam = createWatercolorPlane({
    url: '/images/stage-pookalam.png',
    targetWidth: 2.16,
    alphaTest: 0.15,
    depthWrite: true,
  });
  pookalam.rotation.x = -Math.PI / 2;
  pookalam.position.set(0, 0.448, 4.78);
  group.add(pookalamPlinth, pookalam);

  // Sculpted Kalyana Mandapam pillars topped with 4 gilded Chhatri domes & outer Nilavilakku lamps
  const pillarCoords = [
    [-3.55, -2.55],
    [3.55, -2.55],
    [-3.55, 2.55],
    [3.55, 2.55],
  ];
  pillarCoords.forEach(([x, z], idx) => {
    const pillar = createJasmineWrappedPillar({
      height: 4.55,
      radius: 0.26,
      shaftMat: ivoryMat,
      goldMat,
    });
    pillar.position.set(x, 0.92, z);
    group.add(pillar);

    // Sculpted gilded corner Chhatri Kalash cupola above each main mandap column
    const cornerChhatri = createMiniChhatri({ ivoryMat, goldMat, scale: 0.62 });
    cornerChhatri.position.set(x, 5.78, z);
    group.add(cornerChhatri);

    // Corner brass Kalash pot w/ mango leaves & coconut
    const kalash = createKalashPot({ antiqueBrassMat });
    kalash.position.set(x * 0.88, 0.92, z * 0.88);
    group.add(kalash);

    // Slender Nilavilakku brass oil lamps flanking outer Vedi corners
    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.16,
      phase: idx * 0.9,
      animatedObjects,
    });
    lamp.position.set(x * 1.28, 0.44, z * 1.28);
    group.add(lamp);
  });

  // Flanking Vaazhai Maram (banana trees) & lotus-filled brass urlis on outer Vedi wings
  [-1, 1].forEach((side) => {
    const banana = createBananaTree({ side });
    banana.position.set(side * 5.05, 0.44, -0.45);
    group.add(banana);

    const urli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.position.set(side * 4.85, 0.44, 1.85);
    group.add(urli);
  });

  // Catenary watercolor lotus & jasmine garlands draping side bays
  group.add(
    createLotusGarlandDrape({
      start: new THREE.Vector3(-3.55, 5.25, -2.55),
      end: new THREE.Vector3(-3.55, 5.25, 2.55),
      sag: 0.42,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(3.55, 5.25, -2.55),
      end: new THREE.Vector3(3.55, 5.25, 2.55),
      sag: 0.42,
    }),
  );

  // Carved South Indian stone back mandapam frame + pleated sindoor corner curtains + jaali wings
  [-2.45, 2.45].forEach((bx) => {
    const innerCol = createJasmineWrappedPillar({
      height: 4.15,
      radius: 0.18,
      shaftMat: ivoryMat,
      goldMat,
    });
    innerCol.position.set(bx, 0.92, -2.42);
    group.add(innerCol);
  });

  [-3.28, 3.28].forEach((dx) => {
    const silkParda = new THREE.Mesh(new THREE.BoxGeometry(0.68, 4.15, 0.16), sindoorSilkMat);
    silkParda.position.set(dx, 3.0, -2.35);
    group.add(silkParda);

    // Subtle Vidarbha Karvat Kathi / Paithani antique-gold diamond border motifs along drape center
    [1.65, 2.35, 3.05, 3.75, 4.45].forEach((dy) => {
      const diamond = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.03), goldMat);
      diamond.position.set(dx, dy, -2.255);
      diamond.rotation.z = Math.PI / 4;
      group.add(diamond);
    });
  });

  // Misty Nagpur / Vidarbha Morning Horizon: Ramtek Hill & Temple Shikhara spires
  const ramtekHorizon = createRamtekHillHorizon({ ivoryMat, sandstoneMat, goldMat });
  ramtekHorizon.position.set(0, 0, -21.5);
  group.add(ramtekHorizon);

  const backLintel = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.28, 0.36), ivoryMat);
  backLintel.position.set(0, 5.12, -2.42);
  const backLintelGold = new THREE.Mesh(new THREE.BoxGeometry(5.95, 0.08, 0.42), goldMat);
  backLintelGold.position.set(0, 5.28, -2.42);
  group.add(backLintel, backLintelGold);

  [-2.95, 2.95].forEach((x) => {
    const jaali = createJaaliWing({
      width: 1.15,
      height: 3.55,
      jaaliMat,
      goldMat,
      glowColor: '#ffe9b8',
    });
    jaali.position.set(x, 0.94, -2.58);
    group.add(jaali);
  });

  // Back floral curtain framing inner arch + front swaying temple bell accents
  const backCurtain = createMalliLotusCurtain({
    width: 4.6,
    topY: 4.95,
    z: -2.18,
    goldMat,
    count: 9,
    animatedObjects,
    archedWindow: true,
  });
  const frontCurtain = createMalliLotusCurtain({
    width: 6.4,
    topY: 5.34,
    z: 2.55,
    goldMat,
    count: 13,
    animatedObjects,
    archedWindow: true,
    withBeads: false,
  });
  group.add(backCurtain, frontCurtain);

  // Grand Three-Tier South Indian Temple Vimana Roof + Gold Cornices + Monumental Kalasham Spire
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.15, 0.36, 6.05), sindoorSilkMat);
  canopy.position.set(0, 5.56, 0);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.45, 0.14, 6.35), goldMat);
  cornice.position.set(0, 5.36, 0);

  const vimanaTier1 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.26, 4.9), ivoryMat);
  vimanaTier1.position.set(0, 5.86, 0);
  const vimanaRim1 = new THREE.Mesh(new THREE.BoxGeometry(7.05, 0.07, 5.15), goldMat);
  vimanaRim1.position.set(0, 6.02, 0);

  const vimanaTier2 = new THREE.Mesh(new THREE.BoxGeometry(5.1, 0.26, 3.6), sindoorSilkMat);
  vimanaTier2.position.set(0, 6.18, 0);
  const vimanaRim2 = new THREE.Mesh(new THREE.BoxGeometry(5.32, 0.07, 3.82), goldMat);
  vimanaRim2.position.set(0, 6.32, 0);

  group.add(canopy, cornice, vimanaTier1, vimanaRim1, vimanaTier2, vimanaRim2);

  // Uncropped front floral canopy crowning the mandapam beam cleanly beneath the Vimana crest
  const mandapLotusCrown = createLotusCanopyCrown({ width: 8.35, baseY: 5.56, centerZ: 2.38 });
  group.add(mandapLotusCrown);

  const kalashSpire = createMandapKalashSpire({ ivoryMat, goldMat, scale: 1.55 });
  kalashSpire.position.set(0, 6.35, 0);
  group.add(kalashSpire);

  // Sacred Brass Havan Kund atop sculpted ivory-and-gold Vedi altar pedestal
  const havanBase = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.14, 1.18), ivoryMat);
  havanBase.position.set(0, 1.0, 2.22);
  const havanTrim = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.04, 1.24), goldMat);
  havanTrim.position.set(0, 1.08, 2.22);
  const kundOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.24, 4), antiqueBrassMat);
  kundOuter.position.set(0, 1.2, 2.22);
  kundOuter.rotation.y = Math.PI / 4;
  const kundFlame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255,244,186,1)', 'rgba(232,126,34,0.78)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  kundFlame.position.set(0, 1.56, 2.22);
  kundFlame.scale.set(0.78, 0.98, 1);
  const havanLight = new THREE.PointLight('#ffa74a', 1.6, 8, 1.4);
  havanLight.position.set(0, 1.65, 2.25);
  group.add(havanBase, havanTrim, kundOuter, kundFlame, havanLight);
  animatedObjects.push({ kind: 'flicker', mesh: kundFlame, baseScale: 0.76, phase: 0.4 });

  // Transparent Couple Cutout
  const coupleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    }),
  );
  coupleMesh.position.set(0, 2.95, 0.05);
  coupleMesh.scale.set(2.48, 4.15, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 4.15 });
  group.add(coupleMesh);

  return group;
}

/* ================================================================
 * 4. Wedding Reception — Mumbai Gateway & Marine Drive Terrace
 * ================================================================ */
function buildReceptionStage({
  goldMat,
  antiqueBrassMat,
  jadeMat,
  sandstoneMat,
  jadeSilkMat,
  lanternGlowMat,
  customArtUrl,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createGhatPlatform({
    radius: 6.5,
    baseMat: jadeMat,
    stepMat: jadeMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 10,
    animatedObjects,
  });
  group.add(dais);

  // Mumbai Art-Deco Sunburst & Jade Stone Terrace Deck
  const terraceFloor = new THREE.Mesh(
    new THREE.BoxGeometry(7.6, 0.08, 5.6),
    new THREE.MeshStandardMaterial({
      map: createMumbaiTerraceFloorTexture(),
      roughness: 0.26,
      metalness: 0.18,
    }),
  );
  terraceFloor.position.set(0, 0.56, 0.25);
  group.add(terraceFloor);

  // Sleek 3D Art-Deco Jade-Marble & Brushed-Gold Open Reception Pavilion Colonade
  // Keeps a clean open central frame so Marine Drive's glowing Queen's Necklace shines behind the couple
  [-3.85, -1.95, 1.95, 3.85].forEach((px) => {
    const col = createJasmineWrappedPillar({
      height: 5.05,
      radius: 0.2,
      shaftMat: jadeMat,
      goldMat,
    });
    col.position.set(px, 0.56, -2.05);
    group.add(col);
  });

  const pavilionEntablature = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.34, 0.85), jadeMat);
  pavilionEntablature.position.set(0, 5.75, -2.05);
  const entabTop = new THREE.Mesh(new THREE.BoxGeometry(8.75, 0.1, 0.96), goldMat);
  entabTop.position.set(0, 5.95, -2.05);
  const entabBot = new THREE.Mesh(new THREE.BoxGeometry(8.65, 0.08, 0.92), goldMat);
  entabBot.position.set(0, 5.56, -2.05);
  const jadeValance = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.24, 0.1), jadeSilkMat);
  jadeValance.position.set(0, 5.42, -1.68);
  group.add(pavilionEntablature, entabTop, entabBot, jadeValance);

  // Flanking Art-Deco backlit gold filigree screens inside outer side bays
  [-2.9, 2.9].forEach((sx) => {
    const wingJaali = createJaaliWing({
      width: 1.55,
      height: 3.7,
      jaaliMat: new THREE.MeshStandardMaterial({
        map: createJaaliTexture({
          stoneColor: '#132a27',
          borderColor: '#c89d4c',
          inkColor: '#c89d4c',
        }),
        transparent: true,
        alphaTest: 0.25,
        side: THREE.DoubleSide,
        roughness: 0.42,
      }),
      goldMat,
      glowColor: '#ffe0a0',
    });
    wingJaali.position.set(sx, 0.6, -2.18);
    group.add(wingJaali);
  });

  // Top Art-Deco champagne-gold crescent finials & night-lit lotus floral crown
  [-3.85, 3.85].forEach((fx) => {
    const finial = createMandapKalashSpire({ ivoryMat: jadeMat, goldMat, scale: 0.72 });
    finial.position.set(fx, 6.0, -2.05);
    group.add(finial);
  });

  const centerCrown = createLotusCanopyCrown({
    width: 7.4,
    baseY: 5.84,
    centerZ: -1.85,
    nightShade: true,
  });
  group.add(centerCrown);

  // Warm overhead evening chandelier & night-lit floral light
  const recLight = new THREE.PointLight('#ffd084', 2.4, 15, 1.35);
  recLight.position.set(0, 5.1, -0.8);
  group.add(recLight);
  const recChand = createChandelier({ goldMat, lanternGlowMat, scale: 1.05 });
  recChand.position.set(0, 5.05, -0.45);
  group.add(recChand);
  animatedObjects.push({ kind: 'sway', mesh: recChand, phase: 0.5 });

  // Marine Drive "Queen's Necklace" curved Art-Deco promenade globe lamps on the terrace
  const necklaceSpecs = [
    { x: -5.35, z: -0.75, h: 2.35 },
    { x: -4.95, z: 0.75, h: 2.35 },
    { x: -4.15, z: 2.15, h: 2.45 },
    { x: 4.15, z: 2.15, h: 2.45 },
    { x: 4.95, z: 0.75, h: 2.35 },
    { x: 5.35, z: -0.75, h: 2.35 },
  ];
  necklaceSpecs.forEach(({ x, z, h }, idx) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.1, h, 10), antiqueBrassMat);
    post.position.set(x, 0.52 + h / 2, z);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 16), goldMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(x, 0.52 + h, z);
    const globe = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 16, 14),
      new THREE.MeshBasicMaterial({ color: '#ffefc4' }),
    );
    globe.position.set(x, 0.72 + h, z);
    const halo = new THREE.Sprite(lanternGlowMat.clone());
    halo.position.set(x, 0.72 + h, z);
    halo.scale.set(1.2, 1.2, 1);
    group.add(post, collar, globe, halo);
    animatedObjects.push({ kind: 'flicker', mesh: halo, baseScale: 1.15, phase: idx * 0.75 });
  });

  // Nocturnal Mumbai Background: Crisp 3D Marine Drive "Queen's Necklace" + Nariman Point & Coastal Road
  const marineDrive = createMarineDrivePanorama({ jadeMat, goldMat, lanternGlowMat, animatedObjects });
  marineDrive.position.set(0, 0, -14.5);
  group.add(marineDrive);

  const coastalRoad = createCoastalRoadSpan({ jadeMat, goldMat, lanternGlowMat, animatedObjects });
  coastalRoad.position.set(-9.5, 0, -15.5);
  coastalRoad.rotation.y = 0.24;
  group.add(coastalRoad);

  // Night-shaded floral lotus urns, lotus urlis & slender Nilavilakku brass lamps
  [-2.65, 2.65].forEach((x) => {
    const urn = createFloralUrn({ goldMat, antiqueBrassMat, nightShade: true });
    urn.position.set(x, 0.52, -0.55);
    group.add(urn);
  });

  [-1, 1].forEach((side, idx) => {
    const urli = createLotusUrliBowl({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      nightShade: true,
    });
    urli.position.set(side * 3.15, 0.52, 2.65);
    group.add(urli);

    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.08,
      phase: idx * 1.1,
      animatedObjects,
    });
    lamp.position.set(side * 2.45, 0.52, 2.35);
    group.add(lamp);
  });

  // Transparent Couple Cutout
  const coupleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      toneMapped: false,
      side: THREE.DoubleSide,
    }),
  );
  coupleMesh.position.set(0, 2.46, 0.35);
  coupleMesh.scale.set(2.54, 3.85, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 3.85 });
  group.add(coupleMesh);

  return group;
}

/* ================================================================
 * 5. RSVP Pavilion — Royal Lagna Patrika Dome & Wish-Lantern Conservatory
 * ================================================================ */
function buildRsvpPavilion({
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  sindoorSilkMat,
  lanternGlowMat,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createGhatPlatform({
    radius: 5.4,
    baseMat: ivoryMat,
    stepMat: sandstoneMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 6,
    animatedObjects,
  });
  group.add(dais);

  // Warm ceremonial Pichwai lotus inlay floor medallion
  const rsvpFloorTex = createMandapFloorTexture({
    bg: '#f6efe2',
    ring: '#9e333e',
    accent: '#c89d4c',
    gold: '#c89d4c',
  });
  const floorDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.65, 3.65, 0.06, 48),
    new THREE.MeshStandardMaterial({ map: rsvpFloorTex, roughness: 0.28, metalness: 0.12 }),
  );
  floorDisc.position.set(0, 0.55, 0.1);
  group.add(floorDisc);

  // Six-column fluted octagonal conservatory with mini column Kalash finials
  const rsvpCols = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 3.18;
    const z = Math.sin(a) * 3.18;
    rsvpCols.push([x, z]);
    const col = createJasmineWrappedPillar({
      height: 5.1,
      radius: 0.2,
      shaftMat: ivoryMat,
      goldMat,
    });
    col.position.set(x, 0.52, z);
    group.add(col);

    const miniFinial = createMandapKalashSpire({ ivoryMat, goldMat, scale: 0.45 });
    miniFinial.position.set(x, 5.76, z);
    group.add(miniFinial);
  }

  // Catenary lotus & jasmine garlands draping between gazebo bays
  for (let i = 0; i < 6; i += 1) {
    const [x1, z1] = rsvpCols[i];
    const [x2, z2] = rsvpCols[(i + 1) % 6];
    group.add(
      createLotusGarlandDrape({
        start: new THREE.Vector3(x1, 5.25, z1),
        end: new THREE.Vector3(x2, 5.25, z2),
        sag: 0.34,
      }),
    );
  }

  // Sculpted Royal Chhatri Conservatory Dome (tiered cornice + ribbed crimson dome + gold spire)
  const valance = new THREE.Mesh(new THREE.CylinderGeometry(3.48, 3.65, 0.34, 6), sindoorSilkMat);
  valance.position.set(0, 5.56, 0);
  const roofRing = new THREE.Mesh(new THREE.TorusGeometry(3.52, 0.08, 12, 36), goldMat);
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 5.36;
  const domeDrum = new THREE.Mesh(new THREE.CylinderGeometry(2.65, 2.95, 0.22, 24), ivoryMat);
  domeDrum.position.set(0, 5.8, 0);
  const chhatriDome = new THREE.Mesh(
    new THREE.SphereGeometry(2.55, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.44),
    sindoorSilkMat,
  );
  chhatriDome.scale.set(1, 0.56, 1);
  chhatriDome.position.set(0, 5.82, 0);
  const kalashSpire = createMandapKalashSpire({ ivoryMat, goldMat, scale: 1.38 });
  kalashSpire.position.set(0, 6.9, 0);

  // Uncropped front lotus canopy hugging the conservatory cornice
  const rsvpCrown = createLotusCanopyCrown({ width: 5.3, baseY: 5.45, centerZ: 2.38 });
  group.add(valance, roofRing, domeDrum, chhatriDome, kalashSpire, rsvpCrown);

  // Creative centerpiece: Ivory & Brass Scribe's Pedestal flanked by silk-tied Royal Invitation Scrolls
  const deskEnsemble = createRsvpWritingPedestal({
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    clickableMeshes,
  });
  deskEnsemble.position.set(0, 0.56, 0.45);
  group.add(deskEnsemble);

  [-1.22, 1.22].forEach((sx, sIdx) => {
    const scrollPedestal = new THREE.Group();
    scrollPedestal.position.set(sx, 0.56, 0.65);
    scrollPedestal.rotation.y = sx < 0 ? 0.28 : -0.28;
    const baseCol = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.85, 10), ivoryMat);
    baseCol.position.y = 0.425;
    const cradle = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.06, 0.26), goldMat);
    cradle.position.y = 0.88;
    const scrollRoll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.08, 0.52, 16),
      new THREE.MeshStandardMaterial({ color: '#fcf6ea', roughness: 0.48 }),
    );
    scrollRoll.rotation.z = Math.PI / 2;
    scrollRoll.position.y = 0.98;
    const ribbon = new THREE.Mesh(new THREE.TorusGeometry(0.084, 0.018, 8, 18), sindoorSilkMat);
    ribbon.rotation.y = Math.PI / 2;
    ribbon.position.y = 0.98;
    [-0.27, 0.27].forEach((ex) => {
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.1, 10), goldMat);
      cap.rotation.z = ex < 0 ? Math.PI / 2 : -Math.PI / 2;
      cap.position.set(ex, 0.98, 0);
      scrollPedestal.add(cap);
    });
    scrollRoll.userData.action = { type: 'rsvp' };
    clickableMeshes.push(scrollRoll);
    scrollPedestal.add(baseCol, cradle, scrollRoll, ribbon);
    group.add(scrollPedestal);
  });

  // Right companion: Heritage Sindoor & Gold Royal Reply Postbox w/ watercolor lotus cap accent
  const postbox = createRsvpPostbox({
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    clickableMeshes,
  });
  postbox.position.set(2.42, 0.56, 1.15);
  postbox.rotation.y = -0.22;
  const postboxFlorals = createWatercolorPlane({
    url: '/images/stage-lotus-cluster.png',
    targetWidth: 0.72,
  });
  postboxFlorals.position.set(0, 1.62, 0.18);
  postbox.add(postboxFlorals);
  group.add(postbox);

  // Left companion: Balanced Brass Lotus Urli framed in the left bay
  const leftUrli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
  leftUrli.scale.setScalar(1.06);
  leftUrli.position.set(-2.42, 0.56, 1.15);
  group.add(leftUrli);

  // Creative floating warm golden paper wish sky-lanterns drifting around the RSVP gazebo
  const wishLanternSpecs = [
    { x: -3.45, y: 3.65, z: 1.65, s: 0.85, ph: 0.2 },
    { x: 3.55, y: 3.95, z: 1.35, s: 0.78, ph: 1.7 },
    { x: -2.4, y: 4.55, z: -2.1, s: 0.72, ph: 2.8 },
    { x: 2.45, y: 4.45, z: -1.95, s: 0.82, ph: 4.1 },
  ];
  wishLanternSpecs.forEach(({ x, y, z, s, ph }) => {
    const lantern = new THREE.Group();
    const shade = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18 * s, 0.13 * s, 0.36 * s, 8),
      new THREE.MeshBasicMaterial({ color: '#ffdf9e', transparent: true, opacity: 0.92 }),
    );
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.13 * s, 0.015, 6, 12), antiqueBrassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.18 * s;
    const halo = new THREE.Sprite(lanternGlowMat.clone());
    halo.scale.set(1.15 * s, 1.15 * s, 1);
    lantern.position.set(x, y, z);
    lantern.add(shade, rim, halo);
    group.add(lantern);
    animatedObjects.push({ kind: 'bob', mesh: lantern, baseY: y, amp: 0.16, phase: ph });
  });

  const chand = createChandelier({ goldMat, lanternGlowMat, scale: 1.02 });
  chand.position.set(0, 4.72, 0);
  group.add(chand);
  animatedObjects.push({ kind: 'sway', mesh: chand, phase: 0.4 });

  [-3.85, 3.85].forEach((x, idx) => {
    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.08,
      phase: idx,
      animatedObjects,
    });
    lamp.position.set(x, 0.52, 2.15);
    group.add(lamp);
  });

  return group;
}

/* ================================================================
 * 6. Archive Rotunda — Gilded Lotus Memory Gallery
 * ================================================================ */
function buildArchiveStage({
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  sindoorSilkMat,
  jaaliMat,
  lanternGlowMat,
  customArtwork,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createGhatPlatform({
    radius: 5.9,
    baseMat: ivoryMat,
    stepMat: sandstoneMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 8,
    animatedObjects,
  });
  group.add(dais);

  // Lotus-Mandala Gallery Floor Medallion
  const floorTex = createMandapFloorTexture({
    bg: '#f6efe2',
    ring: '#162936',
    accent: '#c89d4c',
    gold: '#9e333e',
  });
  const floorMedallion = new THREE.Mesh(
    new THREE.CylinderGeometry(3.95, 3.95, 0.06, 48),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.28, metalness: 0.12 }),
  );
  floorMedallion.position.set(0, 0.56, 0.15);
  group.add(floorMedallion);

  // Curved semi-circular colonnade of 5 jasmine-wrapped South Indian pillars + lotus crown
  const colRadius = 4.35;
  const colAngles = [-1.18, -0.59, 0, 0.59, 1.18];
  const archiveCols = [];
  colAngles.forEach((a) => {
    const x = Math.sin(a) * colRadius;
    const z = -Math.cos(a) * colRadius + 0.6;
    archiveCols.push([x, z]);
    const col = createJasmineWrappedPillar({
      height: 5.35,
      radius: 0.19,
      shaftMat: ivoryMat,
      goldMat,
    });
    col.position.set(x, 0.52, z);
    group.add(col);
  });

  for (let i = 0; i < archiveCols.length - 1; i += 1) {
    const [x1, z1] = archiveCols[i];
    const [x2, z2] = archiveCols[i + 1];
    group.add(
      createLotusGarlandDrape({
        start: new THREE.Vector3(x1, 5.55, z1),
        end: new THREE.Vector3(x2, 5.55, z2),
        sag: 0.34,
        count: 14,
      }),
    );
  }

  // Curved gallery architrave beam, sindoor canopy & stepped South Indian Kalasham finial
  const crownArch = new THREE.Mesh(
    new THREE.TorusGeometry(colRadius, 0.16, 10, 40, Math.PI * 0.76),
    ivoryMat,
  );
  crownArch.rotation.x = Math.PI / 2;
  crownArch.rotation.z = Math.PI * 1.12;
  crownArch.position.set(0, 5.88, 0.6);

  const crownGoldRim = new THREE.Mesh(
    new THREE.TorusGeometry(colRadius + 0.13, 0.055, 10, 40, Math.PI * 0.76),
    goldMat,
  );
  crownGoldRim.rotation.x = Math.PI / 2;
  crownGoldRim.rotation.z = Math.PI * 1.12;
  crownGoldRim.position.set(0, 5.78, 0.6);

  const galleryCanopy = new THREE.Mesh(
    new THREE.CylinderGeometry(colRadius - 0.15, colRadius + 0.1, 0.28, 32, 1, false, -1.2, 2.4),
    sindoorSilkMat,
  );
  galleryCanopy.rotation.y = Math.PI;
  galleryCanopy.position.set(0, 6.06, 0.6);

  const gallerySpire = createMandapKalashSpire({ ivoryMat, goldMat, scale: 1.5 });
  gallerySpire.position.set(0, 6.2, -1.95);
  const archiveLotusCrown = createLotusCanopyCrown({ width: 5.2, baseY: 5.95, centerZ: -2.4 });
  group.add(crownArch, crownGoldRim, galleryCanopy, gallerySpire, archiveLotusCrown);

  // Swaying brass chandelier illuminating the gallery portraits
  const chand = createChandelier({ goldMat, lanternGlowMat, scale: 1.05 });
  chand.position.set(0, 5.55, -0.2);
  group.add(chand);
  animatedObjects.push({ kind: 'sway', mesh: chand, phase: 0.7 });

  // Flanking carved backlit Jaali gallery screens
  [-4.15, 4.15].forEach((x) => {
    const jaali = createJaaliWing({
      width: 1.45,
      height: 3.6,
      jaaliMat,
      goldMat,
      glowColor: '#ffe7ba',
    });
    jaali.position.set(x, 0.55, -0.85);
    jaali.rotation.y = x < 0 ? 0.44 : -0.44;
    group.add(jaali);
  });

  // Three illustrated Heirloom Portrait Frames showcasing Sangeet, Wedding & Reception!
  const portraitSpecs = [
    {
      x: -2.45,
      z: -0.95,
      rot: 0.24,
      bg: '#162936',
      title: 'Sangeet & Ring',
      subtitle: 'Feb 27 · Nagpur',
      artUrl: customArtwork?.sangeet,
    },
    {
      x: 0,
      z: -1.65,
      rot: 0,
      bg: '#9e333e',
      title: 'Wedding',
      subtitle: 'Feb 28 · Nagpur',
      artUrl: customArtwork?.wedding,
    },
    {
      x: 2.45,
      z: -0.95,
      rot: -0.24,
      bg: '#1e3230',
      title: 'Reception',
      subtitle: 'Mar 7 · Mumbai',
      artUrl: customArtwork?.reception,
    },
  ];

  portraitSpecs.forEach((spec, idx) => {
    const frameGroup = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.BoxGeometry(1.96, 2.58, 0.14), goldMat);
    const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.74, 2.34), ivoryMat);
    matBoard.position.z = 0.075;

    const portraitTex = createArchivePortraitTexture({
      bg: spec.bg,
      title: spec.title,
      subtitle: spec.subtitle,
    });
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.52, 2.08),
      new THREE.MeshBasicMaterial({ map: portraitTex }),
    );
    canvas.position.z = 0.085;
    canvas.userData.action = { type: 'archive' };
    clickableMeshes.push(canvas);
    frameGroup.add(outer, matBoard, canvas);

    if (spec.artUrl) {
      const coupleArt = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1),
        new THREE.MeshBasicMaterial({
          map: createTransparentPlaceholder(),
          transparent: true,
          side: THREE.DoubleSide,
        }),
      );
      coupleArt.position.set(0, 0.18, 0.105);
      coupleArt.scale.set(1.15, 1.4, 1);
      loadArtworkIntoMesh(coupleArt, spec.artUrl, { targetHeight: 1.42 });
      coupleArt.userData.action = { type: 'archive' };
      clickableMeshes.push(coupleArt);
      frameGroup.add(coupleArt);
    }

    const baseY = 3.15 + (idx === 1 ? 0.38 : 0);
    frameGroup.position.set(spec.x, baseY, spec.z);
    frameGroup.rotation.y = spec.rot;
    group.add(frameGroup);
    animatedObjects.push({ kind: 'bob', mesh: frameGroup, baseY, amp: 0.07, phase: idx * 1.15 });
  });

  // Flanking brass lotus Urlis, pink/white/red floral urns, banana plants & Nilavilakku lamps
  [-2.25, 2.25].forEach((x) => {
    const urli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.scale.setScalar(0.95);
    urli.position.set(x, 0.52, 1.55);
    group.add(urli);
  });

  [-1, 1].forEach((side, idx) => {
    const urn = createFloralUrn({ goldMat, antiqueBrassMat });
    urn.position.set(side * 3.35, 0.52, 0.45);
    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.05,
      phase: idx * 1.2,
      animatedObjects,
    });
    lamp.position.set(side * 4.18, 0.52, 2.2);
    const banana = createBananaTree({ side, goldMat });
    banana.position.set(side * 4.45, 0.52, -1.65);
    group.add(urn, lamp, banana);
  });

  return group;
}

/* ================================================================
 * Reusable Master-Craftsman Architectural Primitives
 * ================================================================ */

function createGhatPlatform({
  radius,
  baseMat,
  stepMat,
  goldMat,
  lanternGlowMat,
  lanternCount,
  animatedObjects,
}) {
  const group = new THREE.Group();
  const lowerStep = new THREE.Mesh(
    new THREE.CylinderGeometry(radius + 0.55, radius + 0.85, 0.24, 48),
    stepMat,
  );
  lowerStep.position.y = 0.12;
  const upperBase = new THREE.Mesh(
    new THREE.CylinderGeometry(radius, radius + 0.28, 0.3, 48),
    baseMat,
  );
  upperBase.position.y = 0.38;

  const trimTop = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.02, 0.07, 12, 60), goldMat);
  trimTop.rotation.x = Math.PI / 2;
  trimTop.position.y = 0.53;

  const trimBottom = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.55, 0.055, 12, 60), goldMat);
  trimBottom.rotation.x = Math.PI / 2;
  trimBottom.position.y = 0.24;

  group.add(lowerStep, upperBase, trimTop, trimBottom);

  for (let i = 0; i < lanternCount; i += 1) {
    const angle = ((i + 0.5) / lanternCount) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.65, 8), goldMat);
    post.position.set(Math.cos(angle) * (radius - 0.18), 0.85, Math.sin(angle) * (radius - 0.18));
    const glow = new THREE.Sprite(lanternGlowMat.clone());
    glow.position.set(post.position.x, 1.24, post.position.z);
    glow.scale.set(0.55, 0.55, 1);
    group.add(post, glow);
    animatedObjects.push({ kind: 'flicker', mesh: glow, baseScale: 0.52, phase: i * 0.8 });
  }
  return group;
}

function createJaaliWing({ width, height, jaaliMat, goldMat, glowColor = '#ffe4a8' }) {
  const group = new THREE.Group();
  const frameTop = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.14, 0.18), goldMat);
  frameTop.position.y = height + 0.07;
  const frameBot = new THREE.Mesh(new THREE.BoxGeometry(width + 0.16, 0.14, 0.18), goldMat);
  frameBot.position.y = 0.07;
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(width, height), jaaliMat);
  screen.position.y = height * 0.5 + 0.08;
  const backlight = new THREE.Mesh(
    new THREE.PlaneGeometry(width * 0.9, height * 0.9),
    new THREE.MeshBasicMaterial({ color: glowColor, transparent: true, opacity: 0.35 }),
  );
  backlight.position.set(0, height * 0.5 + 0.08, -0.06);
  group.add(frameTop, frameBot, backlight, screen);
  return group;
}

function createCuspedArchMesh({ outerWidth, outerHeight, openingWidth, openingHeight, depth, material }) {
  const shape = new THREE.Shape();
  const hw = outerWidth / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerHeight);
  shape.lineTo(-hw, outerHeight);
  shape.closePath();

  const hole = new THREE.Path();
  const ow = openingWidth / 2;
  const springY = openingHeight * 0.58;
  hole.moveTo(-ow, 0);
  hole.lineTo(ow, 0);
  hole.lineTo(ow, springY);
  hole.quadraticCurveTo(ow * 0.92, openingHeight * 0.72, ow * 0.62, openingHeight * 0.78);
  hole.quadraticCurveTo(ow * 0.36, openingHeight * 0.92, 0, openingHeight);
  hole.quadraticCurveTo(-ow * 0.36, openingHeight * 0.92, -ow * 0.62, openingHeight * 0.78);
  hole.quadraticCurveTo(-ow * 0.92, openingHeight * 0.72, -ow, springY);
  hole.closePath();
  shape.holes.push(hole);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  return new THREE.Mesh(geo, material);
}

function createCarvedPillar({ height, radius, shaftMat, goldMat }) {
  const group = new THREE.Group();
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(radius * 2.9, 0.34, radius * 2.9), shaftMat);
  plinth.position.y = 0.17;
  const baseRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.15, radius * 0.22, 10, 24), goldMat);
  baseRing.rotation.x = Math.PI / 2;
  baseRing.position.y = 0.38;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.88, radius * 1.02, height - 0.85, 16),
    shaftMat,
  );
  shaft.position.y = 0.36 + (height - 0.85) / 2;
  const neckRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.08, radius * 0.16, 10, 24), goldMat);
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = height - 0.48;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.48, radius * 0.95, 0.36, 12), goldMat);
  capital.position.y = height - 0.2;
  group.add(plinth, baseRing, shaft, neckRing, capital);
  return group;
}

/**
 * Tiered South Indian Mandapam Kalasham spire crowning wedding canopies & pavilions.
 */
function createMandapKalashSpire({ ivoryMat, goldMat, scale = 1 }) {
  const group = new THREE.Group();
  const tier1 = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 1.42), ivoryMat);
  tier1.position.y = 0.12;
  const trim1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.06, 1.5), goldMat);
  trim1.position.y = 0.26;
  const tier2 = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.22, 0.96), ivoryMat);
  tier2.position.y = 0.39;
  const trim2 = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.06, 1.04), goldMat);
  trim2.position.y = 0.52;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.42, 0.18, 12), goldMat);
  neck.position.y = 0.64;
  const kalashBody = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12), goldMat);
  kalashBody.position.y = 0.82;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.38, 12), goldMat);
  spire.position.y = 1.14;
  group.add(tier1, trim1, tier2, trim2, neck, kalashBody, spire);
  group.scale.setScalar(scale);
  return group;
}

function createMiniChhatri({ ivoryMat, goldMat, scale = 1 }) {
  const group = new THREE.Group();
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.22, 12), goldMat);
  neck.position.y = 0.11;
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.68, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.56),
    ivoryMat,
  );
  dome.position.y = 0.22;
  const lotusCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.18, 12), goldMat);
  lotusCap.position.y = 0.88;
  const kalash = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), goldMat);
  kalash.position.y = 1.0;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.28, 10), goldMat);
  spire.position.y = 1.2;
  group.add(neck, dome, lotusCap, kalash, spire);
  group.scale.setScalar(scale);
  return group;
}

/**
 * Catenary South Indian lotus, crimson rose & white jasmine (malli) garland drape.
 */
function createLotusGarlandDrape({ start, end, sag = 0.35, tint = '#ffffff', nightShade = false }) {
  const group = new THREE.Group();
  const dx = end.x - start.x;
  const dz = end.z - start.z;
  const len = Math.max(1.2, Math.hypot(dx, dz));
  const midX = (start.x + end.x) / 2;
  const midY = (start.y + end.y) / 2;
  const midZ = (start.z + end.z) / 2;
  const yaw = Math.atan2(dx, dz) + Math.PI / 2;

  const swag = createWatercolorPlane({
    url: '/images/stage-garland-drape.png',
    targetWidth: len * 1.04,
    tint,
    nightShade,
    onLoaded: (aspect) => {
      const h = (len * 1.04) / aspect;
      swag.position.y = midY - h * 0.38 - sag * 0.12;
    },
  });
  swag.position.set(midX, midY - 0.35, midZ);
  swag.rotation.y = yaw;
  group.add(swag);
  return group;
}

function createChandelier({ goldMat, lanternGlowMat, scale = 1 }) {
  const group = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.0, 8), goldMat);
  rod.position.y = 0.65;
  group.add(rod);

  [
    { y: 0.15, r: 0.78, count: 10 },
    { y: -0.22, r: 0.48, count: 7 },
  ].forEach((tier) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(tier.r, 0.035, 10, 28), goldMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = tier.y;
    group.add(ring);

    for (let i = 0; i < tier.count; i += 1) {
      const a = (i / tier.count) * Math.PI * 2;
      const glow = new THREE.Sprite(lanternGlowMat.clone());
      glow.position.set(Math.cos(a) * tier.r, tier.y - 0.12, Math.sin(a) * tier.r);
      glow.scale.set(0.45, 0.55, 1);
      group.add(glow);
    }
  });

  group.scale.setScalar(scale);
  return group;
}

function createKalashPot({ antiqueBrassMat }) {
  const group = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 12), antiqueBrassMat);
  body.position.y = 0.22;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.12, 12), antiqueBrassMat);
  neck.position.y = 0.42;
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.72 });
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.24, 5), leafMat);
    leaf.position.set(Math.cos(a) * 0.12, 0.5, Math.sin(a) * 0.12);
    leaf.rotation.z = -Math.cos(a) * 0.65;
    leaf.rotation.x = Math.sin(a) * 0.65;
    group.add(leaf);
  }
  const coconut = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#6b4528', roughness: 0.85 }),
  );
  coconut.position.y = 0.56;
  group.add(body, neck, coconut);
  return group;
}

function createFloralUrn({ goldMat, antiqueBrassMat, nightShade = false }) {
  const group = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.72, 12), antiqueBrassMat);
  stand.position.y = 0.36;
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    goldMat,
  );
  bowl.position.y = 0.96;
  group.add(stand, bowl);

  [-0.52, 0.52].forEach((rotY) => {
    const bouquet = createWatercolorPlane({
      url: '/images/stage-lotus-cluster.png',
      targetWidth: 1.05,
      nightShade,
      onLoaded: (aspect) => {
        const h = 1.05 / aspect;
        bouquet.position.y = 0.9 + h * 0.42;
      },
    });
    bouquet.position.set(0, 1.25, 0);
    bouquet.rotation.y = rotY;
    group.add(bouquet);
  });

  return group;
}

/**
 * Crisp 1024px high-resolution night skyscraper window grid texture for Marine Drive / Nariman Point towers.
 */
function createSkylineWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0c1c26';
  ctx.fillRect(0, 0, 512, 1024);

  for (let row = 4; row < 54; row += 1) {
    for (let col = 2; col < 14; col += 1) {
      const hash = ((row * 37 + col * 19) * 2654435761) >>> 0;
      if (hash % 11 < 4) continue;
      ctx.fillStyle = hash % 7 === 0 ? '#8ad0c5' : hash % 3 === 0 ? '#ffd784' : '#f4e0ad';
      ctx.fillRect(col * 32 + 6, row * 18 + 5, 18, 9);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Mumbai Marine Drive "Queen's Necklace" curved bay promenade seawall, warm amber lamps & Art-Deco skyline.
 */
function createMarineDrivePanorama({ jadeMat, goldMat, lanternGlowMat, animatedObjects }) {
  const group = new THREE.Group();
  const windowTex = createSkylineWindowTexture();
  const towerMat = new THREE.MeshBasicMaterial({ map: windowTex });
  const darkTowerMat = new THREE.MeshStandardMaterial({
    color: '#0e202b',
    roughness: 0.6,
    metalness: 0.15,
  });

  // Curved Queen's Necklace crescent seawall & 28 glowing amber promenade lamps
  const arcRadius = 28;
  const arcCount = 28;
  for (let i = 0; i < arcCount; i += 1) {
    const a = (-0.38 + (i / (arcCount - 1)) * 0.88) * Math.PI;
    const x = Math.sin(a) * arcRadius;
    const z = arcRadius - Math.cos(a) * arcRadius - 2;

    const lampPost = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.08, 1.35, 6),
      darkTowerMat,
    );
    lampPost.position.set(x, 0.72, z);
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 10, 8),
      new THREE.MeshBasicMaterial({ color: '#ffeaaf' }),
    );
    bulb.position.set(x, 1.48, z);
    const halo = new THREE.Sprite(lanternGlowMat.clone());
    halo.position.set(x, 1.48, z);
    halo.scale.set(1.55, 1.55, 1);

    // Subtle vertical light reflection streak right at the waterline
    const streak = new THREE.Sprite(lanternGlowMat.clone());
    streak.position.set(x, 0.12, z + 0.3);
    streak.scale.set(0.85, 2.2, 1);

    group.add(lampPost, bulb, halo, streak);
    if (i % 3 === 0) {
      animatedObjects.push({ kind: 'flicker', mesh: halo, baseScale: 1.5, phase: i * 0.45 });
    }
  }

  // Curved promenade promenade quay base along the crescent
  const quay = new THREE.Mesh(
    new THREE.TorusGeometry(arcRadius, 0.42, 8, 64, Math.PI * 0.92),
    jadeMat,
  );
  quay.rotation.x = Math.PI / 2;
  quay.rotation.z = Math.PI * 1.04;
  quay.position.set(0, 0.14, arcRadius - 2);
  group.add(quay);

  // Crisp Art-Deco Marine Drive & Nariman Point towers arcing behind the Queen's Necklace
  const towerSpecs = [
    { x: -16.5, z: -12, w: 3.1, h: 6.8, d: 2.2 },
    { x: -12.4, z: -14, w: 3.6, h: 9.2, d: 2.4 },
    { x: -7.8, z: -15.5, w: 3.4, h: 8.4, d: 2.2 },
    { x: -3.2, z: -16, w: 2.8, h: 6.4, d: 2.0 },
    { x: 3.8, z: -15, w: 3.4, h: 8.8, d: 2.4 },
    { x: 8.4, z: -13.5, w: 3.8, h: 11.4, d: 2.5 },
    { x: 13.2, z: -11.5, w: 3.6, h: 10.2, d: 2.4 },
    { x: 17.6, z: -9.5, w: 3.2, h: 8.2, d: 2.2 },
  ];
  towerSpecs.forEach(({ x, z, w, h, d }, idx) => {
    const bldg = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), towerMat);
    bldg.position.set(x, h / 2, z);
    const crown = new THREE.Mesh(new THREE.BoxGeometry(w * 0.72, 0.75, d * 0.72), darkTowerMat);
    crown.position.set(x, h + 0.35, z);
    const crownRim = new THREE.Mesh(new THREE.BoxGeometry(w * 0.76, 0.1, d * 0.76), goldMat);
    crownRim.position.set(x, h + 0.74, z);
    group.add(bldg, crown, crownRim);

    if (idx >= 5) {
      const beacon = new THREE.Sprite(lanternGlowMat.clone());
      beacon.position.set(x, h + 1.1, z);
      beacon.scale.set(1.2, 1.2, 1);
      group.add(beacon);
    }
  });

  return group;
}

/**
 * Illuminated Mumbai Coastal Road marine viaduct & twin architectural bowstring arches.
 */
function createCoastalRoadSpan({ jadeMat, goldMat, lanternGlowMat }) {
  const group = new THREE.Group();
  const bridgeDarkMat = new THREE.MeshStandardMaterial({
    color: '#152b36',
    roughness: 0.44,
    metalness: 0.2,
  });

  // Curved viaduct deck spanning the western bay water
  const deckLen = 22;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(deckLen, 0.28, 0.9), jadeMat);
  deck.position.set(0, 1.45, 0);
  const deckTrim = new THREE.Mesh(new THREE.BoxGeometry(deckLen, 0.08, 0.96), goldMat);
  deckTrim.position.set(0, 1.62, 0);
  group.add(deck, deckTrim);

  for (let px = -9; px <= 9; px += 3.0) {
    const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.24, 1.5, 8), bridgeDarkMat);
    pier.position.set(px, 0.75, 0);
    const light = new THREE.Sprite(lanternGlowMat.clone());
    light.position.set(px + 0.6, 2.05, 0.25);
    light.scale.set(1.1, 1.1, 1);
    group.add(pier, light);
  }

  // Twin Coastal Road luminous gold bowstring arches rising over the bridge span
  [-2.6, 2.6].forEach((ax) => {
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(2.35, 0.09, 10, 32, Math.PI),
      goldMat,
    );
    arch.position.set(ax, 1.55, 0);
    group.add(arch);

    for (let s = -3; s <= 3; s += 1) {
      const hx = ax + s * 0.56;
      const dx = s * 0.56;
      const archH = Math.sqrt(Math.max(0.2, 2.35 * 2.35 - dx * dx));
      const cable = new THREE.Mesh(
        new THREE.CylinderGeometry(0.014, 0.014, archH, 4),
        new THREE.MeshBasicMaterial({ color: '#f7dca0', transparent: true, opacity: 0.72 }),
      );
      cable.position.set(hx, 1.55 + archH / 2, 0);
      group.add(cable);
    }
  });

  return group;
}

/**
 * Nagpur's Zero Mile Stone Obelisk & four sculpted horse silhouettes — soft nocturnal sandstone uplighting.
 */
function createZeroMileStone({ goldMat, sandstoneMat, lanternGlowMat }) {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#cbb694',
    emissive: '#9c7e4e',
    emissiveIntensity: 0.18,
    roughness: 0.62,
  });
  const capMat = new THREE.MeshStandardMaterial({
    color: '#ece0c8',
    emissive: '#d6be8d',
    emissiveIntensity: 0.24,
    roughness: 0.48,
  });

  // Stepped circular/octagonal plinth rising cleanly out of the water
  const waterPlinth = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.55, 0.48, 8), sandstoneMat);
  waterPlinth.position.y = 0.24;
  const plinthTrim = new THREE.Mesh(new THREE.TorusGeometry(3.22, 0.05, 8, 24), goldMat);
  plinthTrim.rotation.x = Math.PI / 2;
  plinthTrim.position.y = 0.48;
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.92, 2.15), stoneMat);
  pedestal.position.y = 0.94;
  const pedTrim = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.1, 2.3), goldMat);
  pedTrim.position.y = 1.42;

  // Classic tapering Zero Mile sandstone obelisk + pyramidal apex
  const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.58, 4.9, 4), stoneMat);
  obelisk.rotation.y = Math.PI / 4;
  obelisk.position.y = 3.92;
  const apex = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.85, 4), capMat);
  apex.rotation.y = Math.PI / 4;
  apex.position.y = 6.78;
  const apexGlow = new THREE.Sprite(lanternGlowMat.clone());
  apexGlow.position.set(0, 6.7, 0.25);
  apexGlow.scale.set(2.4, 2.4, 1);

  group.add(waterPlinth, plinthTrim, pedestal, pedTrim, obelisk, apex, apexGlow);

  // Subtle gilded "0 KM · NAGPUR" plaque on the front plinth face
  const plaqueCanvas = document.createElement('canvas');
  plaqueCanvas.width = 512;
  plaqueCanvas.height = 160;
  const ctx = plaqueCanvas.getContext('2d');
  ctx.fillStyle = '#142632';
  ctx.fillRect(0, 0, 512, 160);
  ctx.strokeStyle = '#c89d4c';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 140);
  ctx.fillStyle = '#f5e6c4';
  ctx.textAlign = 'center';
  ctx.font = '600 44px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('ZERO MILE', 256, 74);
  ctx.fillStyle = '#c89d4c';
  ctx.font = '600 28px "Instrument Sans", sans-serif';
  ctx.fillText('0 KM · NAGPUR', 256, 122);
  const plaqueTex = new THREE.CanvasTexture(plaqueCanvas);
  plaqueTex.colorSpace = THREE.SRGBColorSpace;
  const plaque = new THREE.Mesh(
    new THREE.PlaneGeometry(1.65, 0.52),
    new THREE.MeshBasicMaterial({ map: plaqueTex }),
  );
  plaque.position.set(0, 0.94, 1.09);
  group.add(plaque);

  // 4 sculpted sandstone horse silhouettes flanking the plinth diagonals
  const horseMat = new THREE.MeshStandardMaterial({
    color: '#9c8669',
    emissive: '#6e5838',
    emissiveIntensity: 0.14,
    roughness: 0.65,
  });
  [0.72, 2.42, 3.86, 5.56].forEach((a) => {
    const horse = new THREE.Group();
    horse.position.set(Math.cos(a) * 2.1, 0.48, Math.sin(a) * 2.1);
    horse.rotation.y = -a + Math.PI / 2;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.3, 0.68), horseMat);
    body.position.y = 0.52;
    const neck = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.36, 0.22), horseMat);
    neck.position.set(0, 0.78, 0.26);
    neck.rotation.x = 0.32;
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.26), horseMat);
    head.position.set(0, 0.94, 0.38);
    [[-0.1, 0.22], [0.1, 0.22], [-0.1, -0.22], [0.1, -0.22]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.032, 0.44, 6), horseMat);
      leg.position.set(lx, 0.22, lz);
      horse.add(leg);
    });
    horse.add(body, neck, head);
    group.add(horse);
  });

  // Soft warm ambient uplight wash illuminating the obelisk
  const baseGlow = new THREE.Sprite(lanternGlowMat.clone());
  baseGlow.position.set(0, 2.8, 0.8);
  baseGlow.scale.set(5.4, 6.2, 1);
  group.add(baseGlow);

  return group;
}

/**
 * Nagpur's Deekshabhoomi Stupa — serene hemispherical white-ivory dome with 4 cardinal arched Torana portals.
 */
function createDeekshabhoomiStupa({ ivoryMat, goldMat, lanternGlowMat }) {
  const group = new THREE.Group();

  // Broad stepped circular terrace plinth grounded at water level
  const base = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.45, 0.55, 36), ivoryMat);
  base.position.y = 0.275;
  const baseTrim = new THREE.Mesh(new THREE.TorusGeometry(5.12, 0.06, 8, 48), goldMat);
  baseTrim.rotation.x = Math.PI / 2;
  baseTrim.position.y = 0.55;
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(4.15, 4.25, 1.05, 36), ivoryMat);
  drum.position.y = 1.08;
  const drumRim = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.07, 8, 48), goldMat);
  drumRim.rotation.x = Math.PI / 2;
  drumRim.position.y = 1.6;

  // Iconic hemispherical Stupa dome
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(3.85, 36, 20, 0, Math.PI * 2, 0, Math.PI * 0.5),
    ivoryMat,
  );
  dome.scale.set(1, 0.92, 1);
  dome.position.y = 1.58;

  // Subtle horizontal gold meridian ribs
  [0.28, 0.58].forEach((frac) => {
    const r = Math.cos(Math.asin(frac)) * 3.86;
    const rib = new THREE.Mesh(new THREE.TorusGeometry(r, 0.03, 6, 42), goldMat);
    rib.rotation.x = Math.PI / 2;
    rib.position.y = 1.58 + frac * 3.85 * 0.92;
    group.add(rib);
  });

  // Crown harmika box & golden spire finial
  const harmika = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.62, 1.15), ivoryMat);
  harmika.position.y = 5.22;
  const harmikaRim = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.08, 1.25), goldMat);
  harmikaRim.position.y = 5.56;
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.05, 10), goldMat);
  spire.position.y = 6.1;

  group.add(base, baseTrim, drum, drumRim, dome, harmika, harmikaRim, spire);

  // 4 cardinal arched Torana gateway portals
  [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5].forEach((angle) => {
    const gate = new THREE.Group();
    gate.rotation.y = angle;
    [-0.78, 0.78].forEach((px) => {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.35, 0.24), ivoryMat);
      col.position.set(px, 1.72, 4.45);
      gate.add(col);
    });
    [2.52, 2.95].forEach((ly, li) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(2.25 - li * 0.2, 0.16, 0.28), ivoryMat);
      beam.position.set(0, ly, 4.45);
      const beamTrim = new THREE.Mesh(new THREE.BoxGeometry(2.3 - li * 0.2, 0.04, 0.32), goldMat);
      beamTrim.position.set(0, ly + 0.08, 4.45);
      gate.add(beam, beamTrim);
    });
    group.add(gate);
  });

  // Soft serene warm uplight halo enveloping the dome
  const domeHalo = new THREE.Sprite(lanternGlowMat.clone());
  domeHalo.position.set(0, 3.2, 1.0);
  domeHalo.scale.set(9.2, 6.8, 1);
  group.add(domeHalo);

  return group;
}

/**
 * Futala Lake inspired evening musical fountain arcs & glowing shoreline promenade lamps.
 */
function createFutalaFountainArcs({ goldMat, lanternGlowMat, animatedObjects }) {
  const group = new THREE.Group();
  const jetMat = new THREE.MeshBasicMaterial({
    color: '#ffe29e',
    transparent: true,
    opacity: 0.58,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const arcSpecs = [
    { x0: -13.6, x1: -5.4, h: 7.4 },
    { x0: -11.4, x1: -3.6, h: 6.2 },
    { x0: -4.8, x1: 4.8, h: 5.2 },
    { x0: 3.6, x1: 11.4, h: 6.2 },
    { x0: 5.4, x1: 13.6, h: 7.4 },
  ];

  arcSpecs.forEach(({ x0, x1, h }, idx) => {
    const midX = (x0 + x1) * 0.5;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(x0, 0.08, 0),
      new THREE.Vector3(midX, h, -0.35),
      new THREE.Vector3(x1, 0.08, 0),
    );
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 24, 0.095, 6, false), jetMat);
    group.add(tube);

    const crestGlow = new THREE.Sprite(lanternGlowMat.clone());
    crestGlow.position.set(midX, h * 0.54, -0.2);
    crestGlow.scale.set(1.6, 1.6, 1);
    group.add(crestGlow);
    animatedObjects.push({ kind: 'flicker', mesh: crestGlow, baseScale: 1.5, phase: idx * 0.9 });
  });

  // Glowing golden shoreline bollards mirroring Futala Lake promenade
  for (let i = -8; i <= 8; i += 2) {
    const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.5, 6), goldMat);
    lamp.position.set(i * 1.15, 0.25, 0.6);
    const bulb = new THREE.Sprite(lanternGlowMat.clone());
    bulb.position.set(i * 1.15, 0.6, 0.6);
    bulb.scale.set(1.05, 1.05, 1);
    group.add(lamp, bulb);
    if (i % 4 === 0) {
      animatedObjects.push({ kind: 'flicker', mesh: bulb, baseScale: 1.0, phase: i * 0.35 });
    }
  }

  return group;
}

/**
 * Misty Vidarbha dawn horizon featuring layered Ramtek Hills and distant Ramtek Temple Shikhara spires.
 */
function createRamtekHillHorizon({ ivoryMat, sandstoneMat, goldMat }) {
  const group = new THREE.Group();
  const mistHillMat = new THREE.MeshStandardMaterial({
    color: '#c9b79c',
    roughness: 0.92,
    metalness: 0.02,
  });
  const farHillMat = new THREE.MeshStandardMaterial({
    color: '#d8c9b0',
    roughness: 0.95,
    metalness: 0.02,
  });

  // Flanking organic misty hills framing the Wedding Mandapam without cluttering its silhouette
  const hillSpecs = [
    { x: -16.5, z: -2.0, rx: 11.5, ry: 4.8, rz: 4.5, mat: mistHillMat },
    { x: -8.5, z: -5.5, rx: 9.0, ry: 3.1, rz: 4.0, mat: farHillMat },
    { x: 15.8, z: -1.5, rx: 12.2, ry: 5.5, rz: 4.8, mat: mistHillMat },
    { x: 9.2, z: -6.0, rx: 8.5, ry: 3.6, rz: 4.2, mat: farHillMat },
  ];
  hillSpecs.forEach(({ x, z, rx, ry, rz, mat }) => {
    const mound = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.5),
      mat,
    );
    mound.scale.set(rx, ry, rz);
    mound.position.set(x, -0.35, z);
    group.add(mound);
  });

  // Ramtek Garh Mandir Temple Shikhara spire cluster clearly framed on the right misty hill crest
  const templeMat = new THREE.MeshStandardMaterial({ color: '#c4ab89', roughness: 0.72 });
  const temple = new THREE.Group();
  temple.position.set(17.2, 4.7, -1.2);
  temple.scale.setScalar(1.18);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.55, 2.2), sandstoneMat);
  temple.add(plinth);
  [
    { x: -0.95, h: 3.45, w: 1.08 },
    { x: 0.35, h: 2.35, w: 0.88 },
    { x: 1.35, h: 1.65, w: 0.68 },
  ].forEach(({ x, h, w }) => {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(w, h, 4), templeMat);
    spire.rotation.y = Math.PI / 4;
    spire.position.set(x, 0.28 + h / 2, 0);
    const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.45, 8), goldMat);
    kalash.position.set(x, 0.28 + h + 0.18, 0);
    temple.add(spire, kalash);
  });
  group.add(temple);

  return group;
}

function createRsvpWritingPedestal({
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  clickableMeshes,
}) {
  const group = new THREE.Group();

  // Carved marble & brass stepped pedestal column
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.78, 0.22, 8), sandstoneMat);
  plinth.position.y = 0.11;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.84, 12), ivoryMat);
  shaft.position.y = 0.64;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 10, 24), goldMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.06;
  const capital = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.32, 0.18, 8), goldMat);
  capital.position.y = 1.16;
  group.add(plinth, shaft, collar, capital);

  // Slanted royal lectern desk tilted cleanly toward camera (clear of pedestal capital)
  const deskTilt = new THREE.Group();
  deskTilt.position.set(0, 1.56, 0.1);
  deskTilt.rotation.x = -0.82;

  const board = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, 1.48, 0.09),
    new THREE.MeshStandardMaterial({ color: '#4a2e1d', roughness: 0.5, metalness: 0.08 }),
  );
  const goldTrim = new THREE.Mesh(new THREE.BoxGeometry(2.24, 1.56, 0.05), goldMat);
  goldTrim.position.z = -0.015;
  const lip = new THREE.Mesh(new THREE.BoxGeometry(2.22, 0.09, 0.14), goldMat);
  lip.position.set(0, -0.74, 0.04);
  deskTilt.add(board, goldTrim, lip);

  // Sculpted 3D Open RSVP Invitation Card & Envelope
  const cardTex = createRsvpEnvelopeTexture();
  const card = new THREE.Mesh(
    new THREE.PlaneGeometry(1.78, 1.18),
    new THREE.MeshBasicMaterial({ map: cardTex }),
  );
  card.position.set(-0.08, 0.02, 0.055);
  card.userData.action = { type: 'rsvp' };
  clickableMeshes.push(card);
  deskTilt.add(card);

  // Embossed 3D Sindoor Wax Seal centered on envelope crease
  const waxMat = new THREE.MeshStandardMaterial({
    color: '#9e333e',
    roughness: 0.35,
    metalness: 0.14,
  });
  const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.17, 0.045, 24), waxMat);
  seal.rotation.x = Math.PI / 2;
  seal.position.set(-0.08, -0.06, 0.075);
  seal.userData.action = { type: 'rsvp' };
  clickableMeshes.push(seal);

  const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.155, 0.02, 10, 24), goldMat);
  sealRim.position.set(-0.08, -0.06, 0.095);
  deskTilt.add(seal, sealRim);

  // Turned Brass Inkwell & Sculpted Ivory-Gold Feather Quill on upper-right of desk
  const inkwell = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 0.13, 12), antiqueBrassMat);
  inkwell.rotation.x = Math.PI / 2;
  inkwell.position.set(0.86, 0.44, 0.09);

  const quillGroup = new THREE.Group();
  quillGroup.position.set(0.86, 0.44, 0.14);
  quillGroup.rotation.set(0.35, 0, -0.32);
  const quillShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.008, 0.88, 8), goldMat);
  quillShaft.position.y = 0.42;
  const featherPlume = new THREE.Mesh(
    new THREE.ConeGeometry(0.11, 0.62, 6),
    new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.55 }),
  );
  featherPlume.scale.set(1, 1, 0.25);
  featherPlume.position.y = 0.62;
  quillGroup.add(quillShaft, featherPlume);

  deskTilt.add(inkwell, quillGroup);
  group.add(deskTilt);
  return group;
}

function createRsvpPostbox({ goldMat, antiqueBrassMat, ivoryMat, clickableMeshes }) {
  const group = new THREE.Group();
  const sindoorEnamelMat = new THREE.MeshStandardMaterial({
    color: '#9e333e',
    roughness: 0.36,
    metalness: 0.18,
  });

  // Heritage stepped pedestal & Sindoor-Red cylindrical pillar postbox
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.24, 16), ivoryMat);
  base.position.y = 0.12;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.28, 1.24, 24), sindoorEnamelMat);
  body.position.y = 0.86;
  const midRing = new THREE.Mesh(new THREE.TorusGeometry(0.275, 0.028, 10, 28), goldMat);
  midRing.rotation.x = Math.PI / 2;
  midRing.position.y = 1.46;

  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.29, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.55),
    sindoorEnamelMat,
  );
  cap.position.y = 1.48;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 10), goldMat);
  finial.position.y = 1.82;

  // Brass letter slot + folded Cotton-Paper reply envelope tucked halfway inside
  const slotPlate = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), goldMat);
  slotPlate.position.set(0, 1.26, 0.25);
  const slotOpening = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.045, 0.07),
    new THREE.MeshBasicMaterial({ color: '#162936' }),
  );
  slotOpening.position.set(0, 1.26, 0.255);

  const envelope = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.02, 0.24),
    new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.45 }),
  );
  envelope.position.set(0, 1.27, 0.34);
  envelope.rotation.x = 0.28;
  envelope.userData.action = { type: 'rsvp' };

  const miniSeal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.036, 0.036, 0.025, 14),
    sindoorEnamelMat,
  );
  miniSeal.position.set(0, 1.28, 0.36);
  miniSeal.rotation.x = 0.28;

  // Front gold monogram badge
  const badge = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.28, 0.04), antiqueBrassMat);
  badge.position.set(0, 0.88, 0.26);
  badge.userData.action = { type: 'rsvp' };

  clickableMeshes.push(body, envelope, badge);
  group.add(
    base,
    body,
    midRing,
    cap,
    finial,
    slotPlate,
    slotOpening,
    envelope,
    miniSeal,
    badge,
  );
  return group;
}

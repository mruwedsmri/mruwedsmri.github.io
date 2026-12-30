import * as THREE from 'three';
import {
  createArchivePortraitTexture,
  createRsvpEnvelopeTexture,
  createTransparentPlaceholder,
  loadArtworkIntoMesh,
} from './artwork.js';
import {
  createJaaliTexture,
  createMandapFloorTexture,
  createMarbleTexture,
  createMumbaiTerraceFloorTexture,
  createPleatedSilkTexture,
  createPookalamTexture,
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

  // Pink, white, and red lotus Pookalam mandala on the front ghat landing
  const pookalamTex = createPookalamTexture();
  const pookalam = new THREE.Mesh(
    new THREE.CircleGeometry(1.38, 48),
    new THREE.MeshBasicMaterial({ map: pookalamTex, transparent: true, depthWrite: false }),
  );
  pookalam.rotation.x = -Math.PI / 2;
  pookalam.position.set(0, 0.555, 3.85);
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

  // Lush overhead South Indian canopy of pink & white lotuses, red roses, and fresh foliage
  const canopy = createLotusCanopyCrown({ width: 6.2, baseY: 5.98, centerZ: -0.25 });
  group.add(canopy);

  // Hanging white malli (jasmine) strands tipped with closed pink lotus buds & antique brass bells
  const malliDrops = createMalliLotusCurtain({
    width: 4.5,
    topY: 5.5,
    z: 0.52,
    goldMat,
    count: 11,
    animatedObjects,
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
 * Slim ivory pillar wrapped in a spiral of white malli (jasmine) pearls & mango-leaf greens.
 */
function createJasmineWrappedPillar({ height, radius, shaftMat, goldMat }) {
  const group = createCarvedPillar({ height, radius, shaftMat, goldMat });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.72 });
  const jasmineMat = new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.55 });
  const roseMat = new THREE.MeshStandardMaterial({ color: '#9e333e', roughness: 0.65 });

  const steps = 28;
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const angle = t * Math.PI * 6;
    const y = 0.52 + t * (height - 1.05);
    const r = radius * 1.08;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(i % 4 === 0 ? 0.085 : 0.07, 8, 6),
      i % 7 === 0 ? roseMat : i % 3 === 0 ? leafMat : jasmineMat,
    );
    bead.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    group.add(bead);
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
 * Dense overhead South Indian canopy of pink & white lotuses, crimson roses, and fresh leaves.
 */
function createLotusCanopyCrown({ width, baseY, centerZ }) {
  const group = new THREE.Group();
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#3f6851',
    roughness: 0.7,
    side: THREE.DoubleSide,
  });
  const lightLeafMat = new THREE.MeshStandardMaterial({
    color: '#558366',
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const redRoseMat = new THREE.MeshStandardMaterial({ color: '#9e333e', roughness: 0.58 });
  const deepRoseMat = new THREE.MeshStandardMaterial({ color: '#7a202b', roughness: 0.62 });
  const blushMat = new THREE.MeshStandardMaterial({ color: '#f3b7c4', roughness: 0.6 });
  const whiteMat = new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.55 });

  // Sculpted angled leaf sprays along the lintel rim (avoiding blobby green spheres)
  for (let i = 0; i < 28; i += 1) {
    const t = i / 27;
    const x = -width * 0.52 + t * (width * 1.04);
    const archLift = Math.sin(t * Math.PI) * 0.22;
    const leaf = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.56, 5),
      i % 2 === 0 ? leafMat : lightLeafMat,
    );
    leaf.scale.set(1.2, 1, 0.25);
    leaf.position.set(x, baseY + 0.08 + archLift, centerZ + 0.72 + (i % 2) * 0.26);
    leaf.rotation.x = 1.05 + (i % 3) * 0.14;
    leaf.rotation.z = (t - 0.5) * -0.9 + (i % 2 === 0 ? 0.24 : -0.24);
    group.add(leaf);
  }

  // Abundant layered pink & white blooming lotuses + sculpted crimson rose rosettes
  for (let i = 0; i < 27; i += 1) {
    const t = i / 26;
    const x = -width * 0.49 + t * (width * 0.98);
    const archLift = Math.sin(t * Math.PI) * 0.26;
    const row = i % 3;
    const zOffset = 0.88 - row * 0.18;
    const yOffset = row * 0.18;

    if (i % 2 === 0) {
      const lotus = createLotusBloomMesh({
        palette: i % 4 === 0 ? 'pink' : 'white',
        scale: 1.08 + (i % 3) * 0.14,
      });
      lotus.position.set(x, baseY + 0.14 + archLift + yOffset, centerZ + zOffset);
      lotus.rotation.x = 0.55 - row * 0.18;
      lotus.rotation.z = (t - 0.5) * -0.25;
      group.add(lotus);
    } else {
      // Sculpted layered crimson rose or blush peony cluster
      const cluster = new THREE.Group();
      const mainMat = i % 5 === 1 ? redRoseMat : blushMat;
      const coreMat = i % 5 === 1 ? deepRoseMat : whiteMat;
      const outer = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18, 0), mainMat);
      const inner = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11, 0), coreMat);
      inner.position.set(0, 0.06, 0.06);
      cluster.add(outer, inner);
      cluster.position.set(x, baseY + 0.14 + archLift + yOffset, centerZ + zOffset + 0.06);
      group.add(cluster);
    }
  }

  // Upright pink & white lotus buds crowning the top floral silhouette
  for (let i = 0; i < 13; i += 1) {
    const t = i / 12;
    const x = -width * 0.46 + t * (width * 0.92);
    const archLift = Math.sin(t * Math.PI) * 0.28;
    const bud = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.28, 7),
      i % 3 === 0 ? whiteMat : blushMat,
    );
    bud.position.set(x, baseY + 0.58 + archLift, centerZ + 0.55);
    bud.rotation.z = (t - 0.5) * -0.22;
    group.add(bud);
  }

  return group;
}

/**
 * Cascading white malli (jasmine) strands tipped with closed pink lotus buds & antique brass bells.
 */
function createMalliLotusCurtain({
  width,
  topY,
  z,
  goldMat,
  count,
  animatedObjects,
  archedWindow = true,
}) {
  const group = new THREE.Group();
  const malliMat = new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.55 });
  const budMat = new THREE.MeshStandardMaterial({ color: '#e68ea2', roughness: 0.58 });
  const calyxMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.72 });

  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = -width / 2 + t * width;
    const centerDist = Math.abs(t - 0.5) * 2;
    const dropLen = archedWindow ? 0.56 + centerDist * 1.15 : 0.88 + Math.sin(t * Math.PI) * 0.42;

    const strand = new THREE.Group();
    strand.position.set(x, topY, z);

    const beads = Math.max(5, Math.round(dropLen * 6));
    for (let b = 0; b < beads; b += 1) {
      const y = -(b / beads) * dropLen;
      const pearl = new THREE.Mesh(new THREE.SphereGeometry(0.058, 8, 6), malliMat);
      pearl.position.y = y;
      strand.add(pearl);
    }

    if (i % 3 === 1) {
      const bell = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.17, 10), goldMat);
      bell.position.y = -dropLen - 0.08;
      strand.add(bell);
    } else {
      const calyx = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 6), calyxMat);
      calyx.position.y = -dropLen - 0.02;
      const bud = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.22, 8), budMat);
      bud.rotation.x = Math.PI;
      bud.position.y = -dropLen - 0.14;
      strand.add(calyx, bud);
    }

    group.add(strand);
    if (animatedObjects) {
      animatedObjects.push({ kind: 'sway', mesh: strand, phase: i * 0.45 });
    }
  }

  return group;
}

/**
 * South Indian Vaazhai Maram (banana tree) with arching leaf canopy, plantain bud, and jasmine garland.
 */
function createBananaTree({ side, goldMat }) {
  const group = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: '#56754f', roughness: 0.78 });
  const leafMat = new THREE.MeshStandardMaterial({
    color: '#3f6851',
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const youngLeafMat = new THREE.MeshStandardMaterial({
    color: '#5a8762',
    roughness: 0.62,
    side: THREE.DoubleSide,
  });
  const jasmineMat = new THREE.MeshStandardMaterial({ color: '#fcf8f0', roughness: 0.58 });
  const roseMat = new THREE.MeshStandardMaterial({ color: '#9e333e', roughness: 0.65 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.18, 2.35, 10), trunkMat);
  trunk.position.y = 1.18;
  group.add(trunk);

  // Decorative jasmine & crimson rose band tied around trunk
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.045, 8, 16), roseMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 1.58;
  group.add(collar);
  [-0.08, 0.08].forEach((ox) => {
    for (let b = 0; b < 5; b += 1) {
      const bead = new THREE.Mesh(
        new THREE.SphereGeometry(0.042, 6, 5),
        b === 4 ? roseMat : jasmineMat,
      );
      bead.position.set(ox, 1.48 - b * 0.11, 0.14);
      group.add(bead);
    }
  });

  // Broad arching banana leaf fronds radiating outward and gracefully drooping
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + side * 0.25;
    const leafPivot = new THREE.Group();
    leafPivot.rotation.order = 'YXZ';
    leafPivot.position.y = 2.3;
    leafPivot.rotation.y = a;
    leafPivot.rotation.x = 1.05 + (i % 2) * 0.2;

    const mat = i % 2 === 0 ? leafMat : youngLeafMat;
    const innerBlade = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.95), mat);
    innerBlade.position.set(0, 0.48, 0);
    const outerTip = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.72, 4), mat);
    outerTip.scale.set(1, 1, 0.08);
    outerTip.position.set(0, 1.24, -0.14);
    outerTip.rotation.x = -0.38;
    leafPivot.add(innerBlade, outerTip);
    group.add(leafPivot);
  }

  // Hanging golden-crimson vazhaipoo (plantain flower bud)
  const budStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), goldMat);
  budStem.position.set(-side * 0.22, 2.08, 0.12);
  const plantainBud = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.26, 8), roseMat);
  plantainBud.rotation.x = Math.PI;
  plantainBud.position.set(-side * 0.22, 1.82, 0.12);
  group.add(budStem, plantainBud);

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
 * Wide antique brass Urli bowl overflowing with green lotus pads and blooming pink & white lotuses.
 */
function createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat }) {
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

  const padMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.68 });
  [
    [-0.18, 0.12, 'pink'],
    [0.2, -0.1, 'white'],
    [-0.04, -0.24, 'pink'],
  ].forEach(([lx, lz, palette], idx) => {
    const pad = new THREE.Mesh(new THREE.CircleGeometry(0.16, 12), padMat);
    pad.rotation.x = -Math.PI / 2;
    pad.position.set(lx, 0.46, lz);
    const bloom = createLotusBloomMesh({ palette, scale: idx === 0 ? 0.68 : 0.58 });
    bloom.position.set(lx, 0.46, lz);
    group.add(pad, bloom);
  });

  const glow = new THREE.Sprite(lanternGlowMat.clone());
  glow.position.set(0, 0.62, 0);
  glow.scale.set(0.52, 0.52, 1);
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

  // Back floral lotus & jasmine swags framing the couple backdrop
  group.add(
    createLotusGarlandDrape({
      start: new THREE.Vector3(-3.85, 5.0, -1.85),
      end: new THREE.Vector3(-1.35, 5.0, -1.85),
      sag: 0.34,
      count: 14,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(-1.35, 5.0, -1.85),
      end: new THREE.Vector3(1.35, 5.0, -1.85),
      sag: 0.36,
      count: 15,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(1.35, 5.0, -1.85),
      end: new THREE.Vector3(3.85, 5.0, -1.85),
      sag: 0.34,
      count: 14,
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

  // Starlit pink, white, and red lotus canopy along the front pergola crown
  const frontLotusCrown = createLotusCanopyCrown({ width: 8.6, baseY: 6.24, centerZ: 1.9 });
  group.add(frontLotusCrown);

  // Hanging white malli jasmine strands with pink lotus buds & brass bells
  const curtain = createMalliLotusCurtain({
    width: 8.2,
    topY: 5.82,
    z: 2.34,
    goldMat,
    count: 13,
    animatedObjects,
    archedWindow: true,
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

  // Twin brass lotus Urlis & slender Nilavilakku lamps flanking the dance floor
  [-1, 1].forEach((side, idx) => {
    const urli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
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
      side: THREE.DoubleSide,
    }),
  );
  coupleMesh.position.set(0, 2.26, 0.35);
  coupleMesh.scale.set(2.73, 3.35, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 3.35 });
  group.add(coupleMesh);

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

  // Two-tier cotton-marble & sandstone Vedi platform
  const lower = new THREE.Mesh(new THREE.BoxGeometry(11.8, 0.42, 9.4), ivoryMat);
  lower.position.y = 0.21;
  const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(11.95, 0.08, 9.55), goldMat);
  lowerTrim.position.y = 0.42;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.48, 7.2), sandstoneMat);
  upper.position.y = 0.66;
  const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(9.38, 0.08, 7.38), goldMat);
  upperTrim.position.y = 0.9;
  group.add(lower, lowerTrim, upper, upperTrim);

  // Pink, white & red South Indian Pookalam mandala on the front lower Vedi apron
  const pookalam = new THREE.Mesh(
    new THREE.CircleGeometry(1.18, 48),
    new THREE.MeshBasicMaterial({
      map: createPookalamTexture(),
      transparent: true,
      depthWrite: false,
    }),
  );
  pookalam.rotation.x = -Math.PI / 2;
  pookalam.position.set(0, 0.445, 3.85);
  group.add(pookalam);

  // Jasmine-and-rose wrapped Kalyana Mandapam pillars, corner brass Kalash pots & Nilavilakku lamps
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

    // Corner brass Kalash pot w/ mango leaves & coconut
    const kalash = createKalashPot({ antiqueBrassMat });
    kalash.position.set(x * 0.88, 0.92, z * 0.88);
    group.add(kalash);

    // Slender Nilavilakku brass oil lamps flanking outer Vedi corners
    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.05,
      phase: idx * 0.9,
      animatedObjects,
    });
    lamp.position.set(x * 1.24, 0.44, z * 1.16);
    group.add(lamp);
  });

  // Flanking Vaazhai Maram (banana trees) & lotus-filled brass urlis on outer Vedi wings
  [-1, 1].forEach((side) => {
    const banana = createBananaTree({ side, goldMat });
    banana.position.set(side * 4.85, 0.44, -0.55);
    group.add(banana);

    const urli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.position.set(side * 4.7, 0.44, 1.45);
    group.add(urli);
  });

  // Catenary 3D pink, white & red lotus and jasmine garlands draping front & sides
  group.add(
    createLotusGarlandDrape({
      start: new THREE.Vector3(-3.55, 5.25, 2.55),
      end: new THREE.Vector3(3.55, 5.25, 2.55),
      sag: 0.36,
      count: 28,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(-3.55, 5.25, -2.55),
      end: new THREE.Vector3(-3.55, 5.25, 2.55),
      sag: 0.42,
      count: 22,
    }),
    createLotusGarlandDrape({
      start: new THREE.Vector3(3.55, 5.25, -2.55),
      end: new THREE.Vector3(3.55, 5.25, 2.55),
      sag: 0.42,
      count: 22,
    }),
  );

  // Carved South Indian stone back mandapam frame + backlit screens + malli lotus curtain
  [-2.55, 2.55].forEach((bx) => {
    const innerCol = createJasmineWrappedPillar({
      height: 4.15,
      radius: 0.18,
      shaftMat: ivoryMat,
      goldMat,
    });
    innerCol.position.set(bx, 0.92, -2.42);
    group.add(innerCol);
  });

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

  // Back & front hanging white malli jasmine curtains tipped with pink lotus buds & brass bells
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
  });
  group.add(backCurtain, frontCurtain);

  // Pleated Sindoor-Red Silk Canopy + Gold Valance + Lush Lotus Crown + Stepped Kalasham Spire
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.36, 6.0), sindoorSilkMat);
  canopy.position.set(0, 5.56, 0);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.14, 6.3), goldMat);
  cornice.position.set(0, 5.36, 0);
  group.add(canopy, cornice);

  const mandapLotusCrown = createLotusCanopyCrown({ width: 7.7, baseY: 5.66, centerZ: 2.18 });
  group.add(mandapLotusCrown);

  const kalashSpire = createMandapKalashSpire({ ivoryMat, goldMat, scale: 1.75 });
  kalashSpire.position.set(0, 5.74, 0);
  group.add(kalashSpire);

  // Sacred Brass Havan Kund positioned cleanly forward of Mrunal's elephant hem
  const kundOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.36, 0.24, 4), antiqueBrassMat);
  kundOuter.position.set(0, 1.04, 2.38);
  kundOuter.rotation.y = Math.PI / 4;
  const kundFlame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255,244,186,1)', 'rgba(232,126,34,0.78)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  kundFlame.position.set(0, 1.4, 2.38);
  kundFlame.scale.set(0.76, 0.96, 1);
  group.add(kundOuter, kundFlame);
  animatedObjects.push({ kind: 'flicker', mesh: kundFlame, baseScale: 0.74, phase: 0.4 });

  // Transparent Couple Cutout
  const coupleMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  coupleMesh.position.set(0, 2.75, 0.05);
  coupleMesh.scale.set(2.18, 3.65, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 3.65 });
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
    new THREE.BoxGeometry(7.2, 0.08, 5.2),
    new THREE.MeshStandardMaterial({
      map: createMumbaiTerraceFloorTexture(),
      roughness: 0.28,
      metalness: 0.16,
    }),
  );
  terraceFloor.position.set(0, 0.56, 0.25);
  group.add(terraceFloor);

  // Iconic Tri-Arch Gateway of India Monumental Facade (Apollo Bunder basalt sandstone)
  const gatewayStoneMat = new THREE.MeshStandardMaterial({
    color: '#c7aa7e',
    roughness: 0.58,
    metalness: 0.06,
  });
  const gatewayTrimMat = new THREE.MeshStandardMaterial({
    color: '#dfc79f',
    roughness: 0.48,
    metalness: 0.08,
  });
  const nicheMat = new THREE.MeshBasicMaterial({ color: '#142624' });

  // Central triumphal arch
  const centralGateway = createCuspedArchMesh({
    outerWidth: 4.5,
    outerHeight: 5.75,
    openingWidth: 3.15,
    openingHeight: 4.3,
    depth: 0.52,
    material: gatewayStoneMat,
  });
  centralGateway.position.set(0, 0.56, -2.55);
  group.add(centralGateway);

  // Symmetrical flanking Gateway of India side arch wings
  [-3.25, 3.25].forEach((wx) => {
    const wing = createCuspedArchMesh({
      outerWidth: 2.35,
      outerHeight: 4.65,
      openingWidth: 1.35,
      openingHeight: 3.0,
      depth: 0.42,
      material: gatewayStoneMat,
    });
    wing.position.set(wx, 0.56, -2.45);
    group.add(wing);

    // Recessed jaali window lattice above side arches
    const clerestory = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 0.08), nicheMat);
    clerestory.position.set(wx, 4.15, -2.02);
    const wingCornice = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.14, 0.54), gatewayTrimMat);
    wingCornice.position.set(wx, 5.22, -2.25);
    group.add(clerestory, wingCornice);
  });

  // Central Gateway horizontal entablature, carved chhajja eaves & central dome
  [4.95, 5.55, 6.26].forEach((cy, idx) => {
    const band = new THREE.Mesh(
      new THREE.BoxGeometry(4.75 - idx * 0.14, idx === 1 ? 0.16 : 0.14, 0.68),
      idx === 1 ? goldMat : gatewayTrimMat,
    );
    band.position.set(0, cy, -2.3);
    group.add(band);
  });
  const centerDome = createMiniChhatri({ ivoryMat: gatewayStoneMat, goldMat, scale: 1.45 });
  centerDome.position.set(0, 6.32, -2.3);
  group.add(centerDome);

  // Signature 4 octagonal Gateway of India corner & inner-pier turrets with domes
  [-4.3, -2.15, 2.15, 4.3].forEach((tx, idx) => {
    const isInner = idx === 1 || idx === 2;
    const h = isInner ? 6.1 : 5.05;
    const turret = new THREE.Mesh(
      new THREE.CylinderGeometry(isInner ? 0.44 : 0.36, isInner ? 0.48 : 0.4, h, 8),
      gatewayStoneMat,
    );
    turret.position.set(tx, 0.56 + h / 2, -2.25);
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(isInner ? 0.5 : 0.42, isInner ? 0.5 : 0.42, 0.14, 8),
      goldMat,
    );
    collar.position.set(tx, 0.56 + h, -2.25);
    const dome = createMiniChhatri({
      ivoryMat: gatewayStoneMat,
      goldMat,
      scale: isInner ? 0.66 : 0.54,
    });
    dome.position.set(tx, 0.62 + h, -2.25);

    const nicheTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.08), nicheMat);
    nicheTop.position.set(tx, isInner ? 4.35 : 3.45, -1.84);
    const nicheBot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.62, 0.08), nicheMat);
    nicheBot.position.set(tx, isInner ? 2.45 : 1.95, -1.84);
    group.add(turret, collar, dome, nicheTop, nicheBot);
  });

  // Subtle brass arch keystone accent above the Gateway opening
  // (Kept clean & unobstructed so the Gateway of India cusped arch reads crisply)

  // Marine Drive "Queen's Necklace" curved Art-Deco promenade globe lamps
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

  // Distant Mumbai Harbour Landmarks flanking the Gateway over the water:
  // Left: Bandra-Worli Sea Link cable-stayed silhouette
  const seaLinkGroup = createBandraWorliSeaLink({ goldMat, jadeMat, lanternGlowMat });
  seaLinkGroup.position.set(-10.4, 0, -11.2);
  seaLinkGroup.rotation.y = 0.28;
  group.add(seaLinkGroup);

  // Right: Iconic Taj Mahal Palace terracotta-sindoor dome & corner turret silhouette
  const tajGroup = createTajPalaceSilhouette({ gatewayStoneMat, goldMat, lanternGlowMat });
  tajGroup.position.set(9.8, 0, -11.2);
  tajGroup.rotation.y = -0.24;
  group.add(tajGroup);

  // Warm golden arch backlight behind Gateway opening
  const backGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255,232,184,0.58)', 'rgba(200,157,76,0.2)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  backGlow.position.set(0, 2.9, -1.5);
  backGlow.scale.set(6.5, 5.5, 1);
  group.add(backGlow);

  // Floral lotus urns, lotus urlis & slender Nilavilakku brass lamps framing the Gateway steps
  [-2.65, 2.65].forEach((x) => {
    const urn = createFloralUrn({ goldMat, antiqueBrassMat });
    urn.position.set(x, 0.52, -0.55);
    group.add(urn);
  });

  // South Indian pink, white & red lotus swag + malli drops framing the Gateway arch
  group.add(
    createLotusGarlandDrape({
      start: new THREE.Vector3(-2.15, 5.25, -1.9),
      end: new THREE.Vector3(2.15, 5.25, -1.9),
      sag: 0.42,
      count: 18,
    }),
    createMalliLotusCurtain({
      width: 3.1,
      topY: 4.82,
      z: -1.95,
      goldMat,
      count: 7,
      animatedObjects,
      archedWindow: true,
    }),
  );
  const archLotusCrown = createLotusCanopyCrown({ width: 4.2, baseY: 5.56, centerZ: -2.4 });
  group.add(archLotusCrown);

  // Twin lotus-filled brass urlis & slender Nilavilakku lamps on the terrace front steps
  [-1, 1].forEach((side, idx) => {
    const urli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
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
      side: THREE.DoubleSide,
    }),
  );
  coupleMesh.position.set(0, 2.26, 0.35);
  coupleMesh.scale.set(2.21, 3.35, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 3.35 });
  group.add(coupleMesh);

  return group;
}

/* ================================================================
 * 5. RSVP Pavilion — Royal Invitation Desk, Quill & Reply Postbox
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
    radius: 5.2,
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
    new THREE.CylinderGeometry(3.45, 3.45, 0.06, 48),
    new THREE.MeshStandardMaterial({ map: rsvpFloorTex, roughness: 0.28, metalness: 0.12 }),
  );
  floorDisc.position.set(0, 0.55, 0.1);
  group.add(floorDisc);

  // Six-column jasmine-wrapped octagonal gazebo with a clear open front archway
  const rsvpCols = [];
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 3.15;
    const z = Math.sin(a) * 3.15;
    rsvpCols.push([x, z]);
    const col = createJasmineWrappedPillar({
      height: 5.1,
      radius: 0.2,
      shaftMat: ivoryMat,
      goldMat,
    });
    col.position.set(x, 0.52, z);
    group.add(col);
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
        count: 14,
      }),
    );
  }

  // Gazebo sindoor silk valance, lotus floral crown & South Indian Kalasham spire
  const valance = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.7, 0.45, 6), sindoorSilkMat);
  valance.position.set(0, 5.55, 0);
  const roofRing = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.08, 12, 36), goldMat);
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 5.34;
  const kalashSpire = createMandapKalashSpire({ ivoryMat, goldMat, scale: 1.9 });
  kalashSpire.position.set(0, 5.75, 0);
  const rsvpCrown = createLotusCanopyCrown({ width: 4.8, baseY: 5.68, centerZ: 2.35 });
  group.add(valance, roofRing, kalashSpire, rsvpCrown);

  // Centerpiece: Carved Ivory & Brass Invitation Writing Pedestal with Wax-Sealed RSVP Card & Quill
  const deskEnsemble = createRsvpWritingPedestal({
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    clickableMeshes,
  });
  deskEnsemble.position.set(0, 0.56, 0.45);
  group.add(deskEnsemble);

  // Right companion: Heritage Sindoor & Gold Royal Reply Postbox framed in the right bay
  const postbox = createRsvpPostbox({
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    clickableMeshes,
  });
  postbox.position.set(2.38, 0.56, 1.15);
  postbox.rotation.y = -0.22;
  group.add(postbox);

  // Left companion: Balanced Brass Lotus Urli framed in the left bay
  const leftUrli = createLotusUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
  leftUrli.scale.setScalar(1.06);
  leftUrli.position.set(-2.38, 0.56, 1.15);
  group.add(leftUrli);

  const chand = createChandelier({ goldMat, lanternGlowMat, scale: 1.02 });
  chand.position.set(0, 4.72, 0);
  group.add(chand);
  animatedObjects.push({ kind: 'sway', mesh: chand, phase: 0.4 });

  [-3.8, 3.8].forEach((x, idx) => {
    const lamp = createNilavilakkuLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.05,
      phase: idx,
      animatedObjects,
    });
    lamp.position.set(x, 0.52, 2.1);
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
function createLotusGarlandDrape({ start, end, sag, count }) {
  const group = new THREE.Group();
  const colors = ['#fcf8f0', '#f3b7c4', '#e5889d', '#9e333e', '#fcf8f0', '#3f6851'];
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62 }));

  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.115 + (i % 2) * 0.025, 10, 8),
      mats[i % mats.length],
    );
    bead.position.copy(p);
    group.add(bead);

    if (i > 1 && i < count - 1 && i % 4 === 0) {
      const bud = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.18, 7), mats[2]);
      bud.rotation.x = Math.PI;
      bud.position.set(p.x, p.y - 0.16, p.z);
      group.add(bud);
    }
  }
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

function createFloralUrn({ goldMat, antiqueBrassMat }) {
  const group = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.72, 12), antiqueBrassMat);
  stand.position.y = 0.36;
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55),
    goldMat,
  );
  bowl.position.y = 0.96;
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.7 });
  const colors = ['#fcf8f0', '#f3b7c4', '#e5889d', '#9e333e'];
  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2;
    const bloom = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.14, 0),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.6 }),
    );
    bloom.position.set(Math.cos(a) * 0.25, 1.04 + (i % 2) * 0.08, Math.sin(a) * 0.25);
    group.add(bloom);
  }
  const crownLotus = createLotusBloomMesh({ palette: 'pink', scale: 0.85 });
  crownLotus.position.y = 1.16;
  const foliage = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.28, 0.06, 12), leafMat);
  foliage.position.y = 0.98;
  group.add(stand, bowl, foliage, crownLotus);
  return group;
}

function createBandraWorliSeaLink({ goldMat, jadeMat, lanternGlowMat }) {
  const group = new THREE.Group();
  const pylonMat = new THREE.MeshStandardMaterial({
    color: '#2c4946',
    roughness: 0.45,
    metalness: 0.18,
  });

  // Twin inclined diamond cable-stayed pylon towers + deck span
  [-0.95, 0.95].forEach((px) => {
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.8, 0.18), pylonMat);
    legL.position.set(px - 0.16, 2.35, 0);
    legL.rotation.z = -0.07;
    const legR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.8, 0.18), pylonMat);
    legR.position.set(px + 0.16, 2.35, 0);
    legR.rotation.z = 0.07;
    const tipGlow = new THREE.Sprite(lanternGlowMat.clone());
    tipGlow.position.set(px, 4.85, 0);
    tipGlow.scale.set(0.65, 0.65, 1);
    group.add(legL, legR, tipGlow);
  });

  const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.14, 0.22), goldMat);
  crossBeam.position.set(0, 3.65, 0);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.16, 0.42), jadeMat);
  deck.position.set(0, 1.05, 0);
  const deckRail = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.04, 0.44), goldMat);
  deckRail.position.set(0, 1.15, 0);
  group.add(crossBeam, deck, deckRail);

  // Golden harp stay cables radiating from both pylons to bridge deck
  const cableMat = new THREE.MeshBasicMaterial({
    color: '#e5c67e',
    transparent: true,
    opacity: 0.62,
  });
  [-0.95, 0.95].forEach((px) => {
    for (let i = 1; i <= 5; i += 1) {
      [-1, 1].forEach((dir) => {
        const start = new THREE.Vector3(px, 3.6 + i * 0.22, 0);
        const end = new THREE.Vector3(px + dir * (0.65 + i * 0.62), 1.12, 0);
        const len = start.distanceTo(end);
        const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, len, 4), cableMat);
        cable.position.copy(start).add(end).multiplyScalar(0.5);
        cable.quaternion.setFromUnitVectors(
          new THREE.Vector3(0, 1, 0),
          end.clone().sub(start).normalize(),
        );
        group.add(cable);
      });
    }
  });

  return group;
}

function createTajPalaceSilhouette({ gatewayStoneMat, goldMat, lanternGlowMat }) {
  const group = new THREE.Group();
  const tajBaseMat = new THREE.MeshStandardMaterial({
    color: '#203634',
    roughness: 0.55,
    metalness: 0.1,
  });
  const tajDomeMat = new THREE.MeshStandardMaterial({
    color: '#9e333e',
    roughness: 0.45,
    metalness: 0.14,
  });

  // Heritage facade block with warm lit palace windows
  const body = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.75, 1.6), tajBaseMat);
  body.position.set(0, 1.38, 0);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 1.72), goldMat);
  cornice.position.set(0, 2.8, 0);
  group.add(body, cornice);

  const winMat = new THREE.MeshBasicMaterial({ color: '#f5d28c' });
  for (let r = 0; r < 2; r += 1) {
    for (let c = -3; c <= 3; c += 1) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.34), winMat);
      win.position.set(c * 0.72, 1.05 + r * 0.85, 0.82);
      group.add(win);
    }
  }

  // Signature central ribbed sindoor-terracotta dome & corner turrets
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.05, 0.65, 16), gatewayStoneMat);
  drum.position.set(0, 3.15, 0);
  const mainDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.12, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.6),
    tajDomeMat,
  );
  mainDome.position.set(0, 3.45, 0);
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.55, 8), goldMat);
  spire.position.set(0, 4.78, 0);
  const domeGlow = new THREE.Sprite(lanternGlowMat.clone());
  domeGlow.position.set(0, 3.85, 0.6);
  domeGlow.scale.set(2.4, 2.4, 1);
  group.add(drum, mainDome, spire, domeGlow);

  [-2.55, 2.55].forEach((tx) => {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(0.65, 3.55, 0.75), tajBaseMat);
    tower.position.set(tx, 1.78, 0);
    const turretDome = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
      tajDomeMat,
    );
    turretDome.position.set(tx, 3.55, 0);
    group.add(tower, turretDome);
  });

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

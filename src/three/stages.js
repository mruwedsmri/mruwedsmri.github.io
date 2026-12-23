import * as THREE from 'three';
import {
  createSignTexture,
  createTransparentPlaceholder,
  loadArtworkIntoMesh,
} from './artwork.js';
import {
  createCheckeredDanceFloorTexture,
  createFoliageClusterTexture,
  createMarbleTexture,
  createSoftGlowTexture,
} from './textures.js';

/**
 * Builds architecturally detailed 3D floating stages paired with
 * hand-painted 2.5D transparent PNG illustrations.
 */
export function createStages(scene, { config, events, scenicAtmospheres }) {
  const clickableMeshes = [];
  const animatedObjects = [];
  const isArchiveMode = config.mode === 'archive';

  // Shared PBR Materials
  const ivoryMarbleTex = createMarbleTexture({
    base: '#f4ebdc',
    vein: 'rgba(176, 152, 120, 0.28)',
  });
  const warmSandstoneTex = createMarbleTexture({
    base: '#e9d3b8',
    vein: 'rgba(154, 114, 78, 0.26)',
  });
  const navyMarbleTex = createMarbleTexture({
    base: '#182246',
    vein: 'rgba(218, 186, 118, 0.16)',
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e0b861',
    metalness: 0.72,
    roughness: 0.26,
  });
  const antiqueBrassMat = new THREE.MeshStandardMaterial({
    color: '#b6893a',
    metalness: 0.68,
    roughness: 0.34,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    map: ivoryMarbleTex,
    roughness: 0.42,
    metalness: 0.04,
  });
  const sandstoneMat = new THREE.MeshStandardMaterial({
    map: warmSandstoneTex,
    roughness: 0.52,
  });
  const darkNavyMat = new THREE.MeshStandardMaterial({
    map: navyMarbleTex,
    roughness: 0.35,
    metalness: 0.12,
  });
  const crimsonVelvetMat = new THREE.MeshStandardMaterial({
    color: '#8f1f34',
    roughness: 0.72,
    metalness: 0.06,
  });
  const emeraldVelvetMat = new THREE.MeshStandardMaterial({
    color: '#1b4a3d',
    roughness: 0.65,
    metalness: 0.08,
  });
  const bulbGlowTex = createSoftGlowTexture('rgba(255,248,220,1)', 'rgba(255,198,96,0.52)');
  const lanternGlowMat = new THREE.SpriteMaterial({
    map: bulbGlowTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stops = [];

  // -------------------------------------------------------
  // 1. Welcome Gate — Rajasthani Palace Archway
  // -------------------------------------------------------
  const gatePos = { x: 0, z: 0, rotY: 0 };
  const gateGroup = buildGateStage({
    config,
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    crimsonVelvetMat,
    lanternGlowMat,
    animatedObjects,
  });
  gateGroup.position.set(gatePos.x, 0, gatePos.z);
  gateGroup.rotation.y = gatePos.rotY;
  scene.add(gateGroup);

  stops.push({
    id: 'gate',
    navLabel: 'Gate',
    eyebrow: config.couple.invocation,
    title: `${config.couple.partnerOne} & ${config.couple.partnerTwo}`,
    meta: config.couple.dateSummary,
    ...gatePos,
    atmosphere: scenicAtmospheres.gate,
    actions: [{ label: 'Quick Schedule', type: 'schedule', solid: true }],
  });

  // -------------------------------------------------------
  // 2. Sangeet & Ring Ceremony — Curved far left across mist
  // -------------------------------------------------------
  const sangeetEvent = events.find((e) => e.id === 'sangeet');
  const sangeetPos = { x: -40, z: -92, rotY: 0.24 };
  const sangeetGroup = buildSangeetStage({
    event: sangeetEvent,
    goldMat,
    antiqueBrassMat,
    darkNavyMat,
    lanternGlowMat,
    customArtUrl: config.customArtwork?.sangeet,
    clickableMeshes,
    animatedObjects,
  });
  sangeetGroup.position.set(sangeetPos.x, 0, sangeetPos.z);
  sangeetGroup.rotation.y = sangeetPos.rotY;
  scene.add(sangeetGroup);

  stops.push({
    id: sangeetEvent.id,
    navLabel: sangeetEvent.navLabel,
    eyebrow: sangeetEvent.eyebrow,
    title: sangeetEvent.title,
    meta: `${sangeetEvent.dateDisplay} · ${sangeetEvent.timeDisplay} · ${sangeetEvent.venueName}, ${sangeetEvent.city}`,
    ...sangeetPos,
    atmosphere: sangeetEvent.atmosphere,
    actions: [
      { label: 'Event Details', type: 'event', eventId: sangeetEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 3. Wedding Ceremony — Sweeping far right across mist
  // -------------------------------------------------------
  const weddingEvent = events.find((e) => e.id === 'wedding');
  const weddingPos = { x: 44, z: -188, rotY: -0.24 };
  const weddingGroup = buildWeddingStage({
    event: weddingEvent,
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    crimsonVelvetMat,
    lanternGlowMat,
    customArtUrl: config.customArtwork?.wedding,
    clickableMeshes,
    animatedObjects,
  });
  weddingGroup.position.set(weddingPos.x, 0, weddingPos.z);
  weddingGroup.rotation.y = weddingPos.rotY;
  scene.add(weddingGroup);

  stops.push({
    id: weddingEvent.id,
    navLabel: weddingEvent.navLabel,
    eyebrow: weddingEvent.eyebrow,
    title: weddingEvent.title,
    meta: `${weddingEvent.dateDisplay} · ${weddingEvent.timeDisplay} · ${weddingEvent.venueName}, ${weddingEvent.city}`,
    ...weddingPos,
    atmosphere: weddingEvent.atmosphere,
    actions: [
      { label: 'Event Details', type: 'event', eventId: weddingEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 4. Mumbai Reception — Sweeping left across mist
  // -------------------------------------------------------
  const receptionEvent = events.find((e) => e.id === 'reception');
  const receptionPos = { x: -38, z: -286, rotY: 0.22 };
  const receptionGroup = buildReceptionStage({
    event: receptionEvent,
    goldMat,
    antiqueBrassMat,
    darkNavyMat,
    emeraldVelvetMat,
    lanternGlowMat,
    customArtUrl: config.customArtwork?.reception,
    clickableMeshes,
    animatedObjects,
  });
  receptionGroup.position.set(receptionPos.x, 0, receptionPos.z);
  receptionGroup.rotation.y = receptionPos.rotY;
  scene.add(receptionGroup);

  stops.push({
    id: receptionEvent.id,
    navLabel: receptionEvent.navLabel,
    eyebrow: receptionEvent.eyebrow,
    title: receptionEvent.title,
    meta: `${receptionEvent.dateDisplay} · ${receptionEvent.timeDisplay} · ${receptionEvent.venueName}, ${receptionEvent.city}`,
    ...receptionPos,
    atmosphere: receptionEvent.atmosphere,
    actions: [
      { label: 'Event Details', type: 'event', eventId: receptionEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 5. RSVP Royal Scroll Pavilion (only in "invite" mode)
  // -------------------------------------------------------
  let nextPos = { x: 36, z: -382, rotY: -0.2 };
  if (!isArchiveMode) {
    const rsvpGroup = buildRsvpPavilion({
      goldMat,
      antiqueBrassMat,
      crimsonVelvetMat,
      ivoryMat,
      lanternGlowMat,
      clickableMeshes,
      animatedObjects,
    });
    rsvpGroup.position.set(nextPos.x, 0, nextPos.z);
    rsvpGroup.rotation.y = nextPos.rotY;
    scene.add(rsvpGroup);

    stops.push({
      id: 'rsvp',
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
    nextPos = { x: -10, z: -474, rotY: 0.08 };
  }

  // -------------------------------------------------------
  // 6. Archive Gallery Rotunda
  // -------------------------------------------------------
  const archiveGroup = buildArchiveStage({
    isArchiveMode,
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    darkNavyMat,
    lanternGlowMat,
    clickableMeshes,
    animatedObjects,
  });
  archiveGroup.position.set(nextPos.x, 0, nextPos.z);
  archiveGroup.rotation.y = nextPos.rotY;
  scene.add(archiveGroup);

  stops.push({
    id: 'archive',
    navLabel: 'Archive',
    eyebrow: isArchiveMode ? 'Wedding Memories' : 'Post-Wedding Gallery',
    title: isArchiveMode ? 'Relive the Celebrations' : 'Captured Moments Archive',
    meta: isArchiveMode
      ? 'Browse curated photographs from Sangeet, Wedding, and Mumbai Reception.'
      : 'This very link will unlock our full wedding photo album after March 2027.',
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
        item.mesh.scale.set(s, s * 1.1, 1);
      } else if (item.kind === 'sway') {
        item.mesh.rotation.z = Math.sin(elapsed * 0.7 + item.phase) * 0.025;
      }
    }
  }

  return { stops, clickableMeshes, update };
}

/* ================================================================
 * Individual Stage Builders
 * ================================================================ */

function buildGateStage({
  config,
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  crimsonVelvetMat,
  lanternGlowMat,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createOrnateDais({ radius: 6.4, baseMat: ivoryMat, goldMat, lanternGlowMat, lanternCount: 8, animatedObjects });
  group.add(dais);

  // Inner grand carpet runner
  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.04, 6.2), crimsonVelvetMat);
  runner.position.set(0, 0.54, 0.8);
  group.add(runner);

  // Twin thick palace piers with lotus capitals & top chhatri domes
  [-3.25, 3.25].forEach((x) => {
    const pier = createCarvedPillar({ height: 5.2, radius: 0.42, shaftMat: ivoryMat, goldMat });
    pier.position.set(x, 0.52, -0.2);
    group.add(pier);

    // Side wing walls with subtle recessed frames
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 4.1, 0.45), sandstoneMat);
    wing.position.set(x + (x < 0 ? -0.95 : 0.95), 2.55, -0.2);
    const wingCap = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.24, 0.65), goldMat);
    wingCap.position.set(wing.position.x, 4.65, -0.2);
    group.add(wing, wingCap);

    // Mini Rajasthani chhatri dome perched on top of each corner pier
    const chhatri = createMiniChhatri({ ivoryMat, goldMat });
    chhatri.position.set(x, 5.75, -0.2);
    group.add(chhatri);
  });

  // Grand central cusped Mughal Arch spanning between piers
  const archFrame = createCuspedArchMesh({
    outerWidth: 6.5,
    outerHeight: 6.2,
    openingWidth: 4.5,
    openingHeight: 4.7,
    depth: 0.46,
    material: ivoryMat,
  });
  archFrame.position.set(0, 0.52, -0.43);
  group.add(archFrame);

  // Cornice entablature with scalloped parapet merlons
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.32, 0.72), goldMat);
  cornice.position.set(0, 6.72, -0.2);
  group.add(cornice);

  for (let i = -4; i <= 4; i += 1) {
    const merlon = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 4), ivoryMat);
    merlon.position.set(i * 0.78, 7.08, -0.2);
    merlon.rotation.y = Math.PI / 4;
    group.add(merlon);
  }

  // Hand-painted peacock & marigold toran draped gracefully across arch!
  const toranMat = new THREE.MeshBasicMaterial({
    map: createTransparentPlaceholder(),
    transparent: true,
    side: THREE.DoubleSide,
  });
  const toranMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), toranMat);
  toranMesh.position.set(0, 5.2, 0.25);
  toranMesh.scale.set(6.8, 3.0, 1);
  loadArtworkIntoMesh(toranMesh, config.customArtwork?.gate, { targetWidth: 7.4 });
  group.add(toranMesh);

  // Twin brass standing lamps (deepstambh) flanking entrance
  [-4.4, 4.4].forEach((x, idx) => {
    const lamp = createBrassLamp({ antiqueBrassMat, lanternGlowMat, height: 2.35, phase: idx * 1.4, animatedObjects });
    lamp.position.set(x, 0.52, 2.2);
    group.add(lamp);
  });

  return group;
}

function buildSangeetStage({
  event,
  goldMat,
  antiqueBrassMat,
  darkNavyMat,
  lanternGlowMat,
  customArtUrl,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createOrnateDais({
    radius: 6.5,
    baseMat: darkNavyMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 10,
    animatedObjects,
  });
  group.add(dais);

  // Glossy inlaid checkered marble dance floor with brass border
  const floorTex = createCheckeredDanceFloorTexture();
  const danceFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.08, 5.4),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.22, metalness: 0.14 }),
  );
  danceFloor.position.set(0, 0.56, 0.2);
  group.add(danceFloor);

  // Triple cusped Mughal gold backdrop arches
  [
    { x: -2.5, w: 2.1, h: 3.6, ow: 1.75, oh: 3.1 },
    { x: 0, w: 2.9, h: 4.55, ow: 2.45, oh: 4.0 },
    { x: 2.5, w: 2.1, h: 3.6, ow: 1.75, oh: 3.1 },
  ].forEach((spec) => {
    const arch = createCuspedArchMesh({
      outerWidth: spec.w,
      outerHeight: spec.h,
      openingWidth: spec.ow,
      openingHeight: spec.oh,
      depth: 0.16,
      material: goldMat,
    });
    arch.position.set(spec.x, 0.58, -1.75);
    group.add(arch);
  });

  // Grand courtyard pergola frame draped in greenery & warm chandeliers
  const pergolaCols = [
    [-4.6, -2.9],
    [4.6, -2.9],
    [-4.6, 2.5],
    [4.6, 2.5],
  ];
  pergolaCols.forEach(([x, z]) => {
    const col = createCarvedPillar({ height: 5.3, radius: 0.19, shaftMat: darkNavyMat, goldMat });
    col.position.set(x, 0.52, z);
    group.add(col);
  });

  // Trellis beams overhead
  for (let i = -4.6; i <= 4.7; i += 2.3) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 5.9), antiqueBrassMat);
    beam.position.set(i, 5.92, -0.2);
    group.add(beam);
  }
  for (let z = -2.9; z <= 2.6; z += 1.8) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 0.12), antiqueBrassMat);
    cross.position.set(0, 5.92, z);
    group.add(cross);
  }

  // Lush foliage & jasmine clusters wrapping the pergola rafters & columns
  const foliageTex = createFoliageClusterTexture(['#275c48', '#3c7e62', '#68a683', '#1c4134']);
  const foliageMat = new THREE.MeshBasicMaterial({
    map: foliageTex,
    transparent: true,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  for (let i = 0; i < 16; i += 1) {
    const leaf = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.5), foliageMat);
    const x = -4.4 + (i / 15) * 8.8;
    const z = i % 2 === 0 ? 2.35 : -2.65;
    leaf.position.set(x, 5.75 + (i % 3) * 0.14, z);
    leaf.rotation.z = (i * 0.7) % Math.PI;
    group.add(leaf);
  }
  pergolaCols.forEach(([x, z], idx) => {
    for (let y = 1.6; y <= 5.0; y += 1.15) {
      const vine = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.15), foliageMat);
      vine.position.set(x + (x < 0 ? 0.18 : -0.18), y, z + 0.15);
      vine.rotation.z = (idx + y) * 0.6;
      group.add(vine);
    }
  });

  // Ornate hanging chandeliers + warm lantern drops
  [
    [-2.5, 4.95, 0.2],
    [0, 5.15, 0.6],
    [2.5, 4.95, 0.2],
  ].forEach(([x, y, z], idx) => {
    const chand = createChandelier({ goldMat, lanternGlowMat, scale: idx === 1 ? 1.1 : 0.85 });
    chand.position.set(x, y, z);
    group.add(chand);
    animatedObjects.push({ kind: 'sway', mesh: chand, phase: idx * 1.1 });
  });

  // Delicate fairy bulb strings with soft radial halos
  for (let i = 0; i < 14; i += 1) {
    const glow = new THREE.Sprite(lanternGlowMat.clone());
    const x = -4.0 + (i / 13) * 8.0;
    const sag = Math.sin((i / 13) * Math.PI) * 0.6;
    glow.position.set(x, 5.55 - sag, 2.35);
    glow.scale.set(0.55, 0.55, 1);
    group.add(glow);
    animatedObjects.push({ kind: 'flicker', mesh: glow, baseScale: 0.52, phase: i * 0.55 });
  }

  // Hand-painted Sangeet dancing couple sprite
  const coupleMat = new THREE.MeshBasicMaterial({
    map: createTransparentPlaceholder(),
    transparent: true,
    side: THREE.DoubleSide,
  });
  const coupleMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), coupleMat);
  coupleMesh.position.set(-0.2, 2.55, 0.35);
  coupleMesh.scale.set(3.4, 3.8, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 3.95 });
  group.add(coupleMesh);

  // Ornate clickable signboard positioned cleanly in front of pergola
  const sign = createOrnateSignboard({
    title: 'Sangeet & Ring',
    subtitle: `${event.dateDisplay} · 6:30 PM`,
    cta: 'View Details',
    bgTop: '#1c2a5e',
    bgBottom: '#0b122c',
    goldMat,
    antiqueBrassMat,
    action: { type: 'event', eventId: event.id },
  });
  sign.group.position.set(2.85, 0, 3.65);
  sign.group.rotation.y = -0.18;
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildWeddingStage({
  event,
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  crimsonVelvetMat,
  lanternGlowMat,
  customArtUrl,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  // Stepped Makrana marble plinth
  const lower = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.42, 9.2), ivoryMat);
  lower.position.y = 0.21;
  const lowerTrim = new THREE.Mesh(new THREE.BoxGeometry(11.75, 0.08, 9.35), goldMat);
  lowerTrim.position.y = 0.42;
  const upper = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.46, 7.0), sandstoneMat);
  upper.position.y = 0.65;
  const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(9.18, 0.08, 7.18), goldMat);
  upperTrim.position.y = 0.88;
  group.add(lower, lowerTrim, upper, upperTrim);

  // Four carved fluted mandap pillars
  const pillarCoords = [
    [-3.5, -2.5],
    [3.5, -2.5],
    [-3.5, 2.5],
    [3.5, 2.5],
  ];
  pillarCoords.forEach(([x, z], idx) => {
    const pillar = createCarvedPillar({ height: 4.5, radius: 0.26, shaftMat: ivoryMat, goldMat });
    pillar.position.set(x, 0.9, z);
    group.add(pillar);

    // Flanking brass standing diyas
    const lamp = createBrassLamp({ antiqueBrassMat, lanternGlowMat, height: 1.45, phase: idx * 0.9, animatedObjects });
    lamp.position.set(x * 1.25, 0.44, z * 1.15);
    group.add(lamp);
  });

  // Catenary 3D marigold & crimson rose garlands arched cleanly above couple's heads
  const frontGarland = createGarlandDrape({
    start: new THREE.Vector3(-3.5, 5.22, 2.5),
    end: new THREE.Vector3(3.5, 5.22, 2.5),
    sag: 0.36,
    count: 26,
  });
  const leftGarland = createGarlandDrape({
    start: new THREE.Vector3(-3.5, 5.22, -2.5),
    end: new THREE.Vector3(-3.5, 5.22, 2.5),
    sag: 0.42,
    count: 20,
  });
  const rightGarland = createGarlandDrape({
    start: new THREE.Vector3(3.5, 5.22, -2.5),
    end: new THREE.Vector3(3.5, 5.22, 2.5),
    sag: 0.42,
    count: 20,
  });
  group.add(frontGarland, leftGarland, rightGarland);

  // Subtle backdrop cusped arch inside mandap
  const backArch = createCuspedArchMesh({
    outerWidth: 6.4,
    outerHeight: 4.4,
    openingWidth: 5.2,
    openingHeight: 3.85,
    depth: 0.24,
    material: ivoryMat,
  });
  backArch.position.set(0, 0.9, -2.45);
  group.add(backArch);

  // Crimson velvet valance & ribbed Rajasthani lotus dome
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.9, 0.34, 5.9), crimsonVelvetMat);
  canopy.position.set(0, 5.52, 0);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.2, 0.14, 6.2), goldMat);
  cornice.position.set(0, 5.34, 0);
  group.add(canopy, cornice);

  const dome = createMiniChhatri({ ivoryMat, goldMat, scale: 2.15 });
  dome.position.set(0, 5.7, 0);
  group.add(dome);

  // Carved sacred havan kund with warm additive flame sprite
  const kundOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.45, 0.28, 4), antiqueBrassMat);
  kundOuter.position.set(0, 1.04, 1.75);
  kundOuter.rotation.y = Math.PI / 4;
  const kundFlame = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255,244,186,1)', 'rgba(255,134,36,0.72)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  kundFlame.position.set(0, 1.48, 1.75);
  kundFlame.scale.set(0.95, 1.2, 1);
  group.add(kundOuter, kundFlame);
  animatedObjects.push({ kind: 'flicker', mesh: kundFlame, baseScale: 0.95, phase: 0.4 });

  // Hand-painted morning wedding couple (ivory sherwani + crimson lehenga!)
  const coupleMat = new THREE.MeshBasicMaterial({
    map: createTransparentPlaceholder(),
    transparent: true,
    side: THREE.DoubleSide,
  });
  const coupleMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), coupleMat);
  coupleMesh.position.set(0, 2.95, 0.05);
  coupleMesh.scale.set(2.4, 4.1, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 4.1 });
  group.add(coupleMesh);

  // Ornate clickable signboard
  const sign = createOrnateSignboard({
    title: 'Wedding',
    subtitle: `${event.dateDisplay} · 11:00 AM`,
    cta: 'View Details',
    bgTop: '#6d1d31',
    bgBottom: '#3c0f1b',
    goldMat,
    antiqueBrassMat,
    action: { type: 'event', eventId: event.id },
  });
  sign.group.position.set(2.95, 0, 3.65);
  sign.group.rotation.y = -0.18;
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildReceptionStage({
  event,
  goldMat,
  antiqueBrassMat,
  darkNavyMat,
  emeraldVelvetMat,
  lanternGlowMat,
  customArtUrl,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createOrnateDais({
    radius: 6.3,
    baseMat: darkNavyMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 10,
    animatedObjects,
  });
  group.add(dais);

  // Emerald velvet curved backdrop dais wall
  const plinthBack = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.2, 2.2),
    emeraldVelvetMat,
  );
  plinthBack.position.set(0, 0.62, -1.6);
  group.add(plinthBack);

  // Dramatic Art-Deco sunburst golden halo arches
  [2.6, 3.4, 4.25].forEach((radius, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.075, 14, 60, Math.PI), goldMat);
    ring.position.set(0, 0.9, -1.65 - idx * 0.25);
    group.add(ring);
  });

  // Sunburst rays radiating behind couple
  for (let i = 0; i <= 10; i += 1) {
    const angle = (i / 10) * Math.PI;
    const ray = new THREE.Mesh(new THREE.BoxGeometry(0.06, 4.1, 0.05), antiqueBrassMat);
    ray.position.set(Math.cos(angle) * 2.1, 0.9 + Math.sin(angle) * 2.1, -2.05);
    ray.rotation.z = angle - Math.PI / 2;
    group.add(ray);
  }

  // Soft golden backlight behind the couple for twilight depth
  const backGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: createSoftGlowTexture('rgba(255,228,176,0.55)', 'rgba(220,162,92,0.18)'),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  backGlow.position.set(0, 3.0, -1.2);
  backGlow.scale.set(7.5, 6.2, 1);
  group.add(backGlow);

  // Grand tiered chandelier floating above the reception deck
  const chand = createChandelier({ goldMat, lanternGlowMat, scale: 1.25 });
  chand.position.set(0, 5.4, 0.2);
  group.add(chand);
  animatedObjects.push({ kind: 'sway', mesh: chand, phase: 0.5 });

  // Twin floral brass urns flanking the terrace
  [-3.8, 3.8].forEach((x) => {
    const urn = createFloralUrn({ goldMat, antiqueBrassMat });
    urn.position.set(x, 0.52, -0.5);
    group.add(urn);
  });

  // Hand-painted Mumbai Reception couple (charcoal bandhgala + emerald saree!)
  const coupleMat = new THREE.MeshBasicMaterial({
    map: createTransparentPlaceholder(),
    transparent: true,
    side: THREE.DoubleSide,
  });
  const coupleMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), coupleMat);
  coupleMesh.position.set(-0.1, 2.55, 0.25);
  coupleMesh.scale.set(2.3, 4.0, 1);
  loadArtworkIntoMesh(coupleMesh, customArtUrl, { targetHeight: 4.0 });
  group.add(coupleMesh);

  const sign = createOrnateSignboard({
    title: 'Mumbai Reception',
    subtitle: `${event.dateDisplay} · 6:30 PM`,
    cta: 'View Details',
    bgTop: '#243a34',
    bgBottom: '#101d1c',
    goldMat,
    antiqueBrassMat,
    action: { type: 'event', eventId: event.id },
  });
  sign.group.position.set(2.9, 0, 3.55);
  sign.group.rotation.y = -0.18;
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildRsvpPavilion({
  goldMat,
  antiqueBrassMat,
  crimsonVelvetMat,
  ivoryMat,
  lanternGlowMat,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createOrnateDais({
    radius: 5.0,
    baseMat: ivoryMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 6,
    animatedObjects,
  });
  group.add(dais);

  [-2.85, 2.85].forEach((x, idx) => {
    const pillar = createCarvedPillar({ height: 5.2, radius: 0.22, shaftMat: ivoryMat, goldMat });
    pillar.position.set(x, 0.52, 0);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.65, 12), goldMat);
    finial.position.set(x, 6.02, 0);
    group.add(pillar, finial);

    const lamp = createBrassLamp({ antiqueBrassMat, lanternGlowMat, height: 1.9, phase: idx, animatedObjects });
    lamp.position.set(x * 1.28, 0.52, 1.45);
    group.add(lamp);
  });

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 6.4, 14), goldMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 5.45, 0);
  group.add(crossbar);

  const bannerTex = createSignTexture({
    title: 'Join Us',
    subtitle: 'Nagpur & Mumbai · 2027',
    cta: 'Tap to RSVP',
    bgTop: '#7d1e36',
    bgBottom: '#420d1c',
  });
  const banner = new THREE.Mesh(
    new THREE.PlaneGeometry(4.8, 3.0),
    new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide }),
  );
  banner.position.set(0, 3.35, 0.05);
  banner.userData.action = { type: 'rsvp' };
  group.add(banner);
  clickableMeshes.push(banner);
  animatedObjects.push({ kind: 'bob', mesh: banner, baseY: 3.35, amp: 0.08, phase: 0.6 });

  const drape = createGarlandDrape({
    start: new THREE.Vector3(-2.85, 5.38, 0.28),
    end: new THREE.Vector3(2.85, 5.38, 0.28),
    sag: 0.45,
    count: 20,
  });
  group.add(drape);

  return group;
}

function buildArchiveStage({
  isArchiveMode,
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  darkNavyMat,
  lanternGlowMat,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const dais = createOrnateDais({
    radius: 5.3,
    baseMat: ivoryMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 6,
    animatedObjects,
  });
  group.add(dais);

  // Floating gallery picture frames with subtle warm backlight
  [
    { x: -2.85, z: -0.75, rot: 0.28, color: '#1b2a52' },
    { x: 0, z: -1.45, rot: 0, color: '#512031' },
    { x: 2.85, z: -0.75, rot: -0.28, color: '#1c3e36' },
  ].forEach((spec, idx) => {
    const frameGroup = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.BoxGeometry(1.92, 2.38, 0.14), goldMat);
    const matBoard = new THREE.Mesh(new THREE.PlaneGeometry(1.66, 2.12), ivoryMat);
    matBoard.position.z = 0.075;
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(1.42, 1.88),
      new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.5 }),
    );
    canvas.position.z = 0.085;
    frameGroup.add(outer, matBoard, canvas);
    const baseY = 2.95 + (idx === 1 ? 0.45 : 0);
    frameGroup.position.set(spec.x, baseY, spec.z);
    frameGroup.rotation.y = spec.rot;
    group.add(frameGroup);
    animatedObjects.push({ kind: 'bob', mesh: frameGroup, baseY, amp: 0.09, phase: idx * 1.15 });
  });

  const sign = createOrnateSignboard({
    title: 'Photo Archive',
    subtitle: isArchiveMode ? 'Sangeet · Wedding · Reception' : 'Arriving March 2027',
    cta: isArchiveMode ? 'Open Gallery' : 'Preview Archive',
    bgTop: '#1d2f58',
    bgBottom: '#0e1730',
    goldMat,
    antiqueBrassMat,
    action: { type: 'archive' },
  });
  sign.group.position.set(0, 0, 2.25);
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

/* ================================================================
 * Reusable Architectural Primitives
 * ================================================================ */

function createOrnateDais({ radius, baseMat, goldMat, lanternGlowMat, lanternCount, animatedObjects }) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.45, 0.52, 48), baseMat);
  base.position.y = 0.26;
  const trimTop = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.02, 0.07, 12, 60), goldMat);
  trimTop.rotation.x = Math.PI / 2;
  trimTop.position.y = 0.52;
  const trimBottom = new THREE.Mesh(new THREE.TorusGeometry(radius + 0.35, 0.06, 12, 60), goldMat);
  trimBottom.rotation.x = Math.PI / 2;
  trimBottom.position.y = 0.08;
  group.add(base, trimTop, trimBottom);

  for (let i = 0; i < lanternCount; i += 1) {
    const angle = (i / lanternCount) * Math.PI * 2;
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

function createCuspedArchMesh({ outerWidth, outerHeight, openingWidth, openingHeight, depth, material }) {
  const shape = new THREE.Shape();
  const hw = outerWidth / 2;
  shape.moveTo(-hw, 0);
  shape.lineTo(hw, 0);
  shape.lineTo(hw, outerHeight);
  shape.lineTo(-hw, outerHeight);
  shape.closePath();

  // Inner Rajasthani cusped/pointed opening hole
  const hole = new THREE.Path();
  const ow = openingWidth / 2;
  const springY = openingHeight * 0.58;
  hole.moveTo(-ow, 0);
  hole.lineTo(ow, 0);
  hole.lineTo(ow, springY);
  // Right scalloped curve up to apex
  hole.quadraticCurveTo(ow * 0.92, openingHeight * 0.72, ow * 0.62, openingHeight * 0.78);
  hole.quadraticCurveTo(ow * 0.36, openingHeight * 0.92, 0, openingHeight);
  // Left scalloped curve back down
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
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(radius * 2.9, 0.34, radius * 2.9),
    shaftMat,
  );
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
  const capital = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 1.48, radius * 0.95, 0.36, 12),
    goldMat,
  );
  capital.position.y = height - 0.2;
  group.add(plinth, baseRing, shaft, neckRing, capital);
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

function createGarlandDrape({ start, end, sag, count }) {
  const group = new THREE.Group();
  const colors = ['#f59e24', '#f9c23c', '#b92638', '#f59e24', '#fff2dc'];
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 }));

  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.13 + (i % 2) * 0.03, 10, 8), mats[i % mats.length]);
    bead.position.copy(p);
    group.add(bead);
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

function createBrassLamp({ antiqueBrassMat, lanternGlowMat, height, phase, animatedObjects }) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 0.22, 12), antiqueBrassMat);
  base.position.y = 0.11;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, height - 0.35, 10), antiqueBrassMat);
  stem.position.y = 0.22 + (height - 0.35) / 2;
  const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.12, 0.14, 12), antiqueBrassMat);
  bowl.position.y = height - 0.1;
  const flame = new THREE.Sprite(lanternGlowMat.clone());
  flame.position.y = height + 0.15;
  flame.scale.set(0.68, 0.8, 1);
  group.add(base, stem, bowl, flame);
  animatedObjects.push({ kind: 'flicker', mesh: flame, baseScale: 0.65, phase });
  return group;
}

function createFloralUrn({ goldMat, antiqueBrassMat }) {
  const group = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.36, 0.72, 12), antiqueBrassMat);
  stand.position.y = 0.36;
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), goldMat);
  bowl.position.y = 0.96;
  const colors = ['#fbf4e6', '#ecc9d2', '#d7e3d4'];
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const bloom = new THREE.Mesh(
      new THREE.SphereGeometry(0.15, 8, 8),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], roughness: 0.65 }),
    );
    bloom.position.set(Math.cos(a) * 0.26, 1.05 + (i % 3) * 0.1, Math.sin(a) * 0.26);
    group.add(bloom);
  }
  group.add(stand, bowl);
  return group;
}

function createOrnateSignboard({
  title,
  subtitle,
  cta,
  bgTop,
  bgBottom,
  goldMat,
  antiqueBrassMat,
  action,
}) {
  const group = new THREE.Group();

  [-1.3, 1.3].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.08, 3.25, 12), antiqueBrassMat);
    post.position.set(x, 1.62, 0);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 0.22, 12), goldMat);
    base.position.set(x, 0.11, 0);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.3, 10), goldMat);
    finial.position.set(x, 3.38, 0);
    group.add(post, base, finial);
  });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 3.05, 12), goldMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 3.16, 0);
  group.add(bar);

  const tex = createSignTexture({ title, subtitle, cta, bgTop, bgBottom });
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(2.42, 1.54, 0.06),
    goldMat,
  );
  backing.position.set(0, 2.22, 0);

  const hitMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.34, 1.46),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }),
  );
  hitMesh.position.set(0, 2.22, 0.036);
  hitMesh.userData.action = action;

  group.add(backing, hitMesh);
  return { group, hitMesh };
}

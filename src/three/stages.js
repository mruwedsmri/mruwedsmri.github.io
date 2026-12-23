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
  // 1. Welcome Gate — Udaipur Jharokha Palace Ghat
  // -------------------------------------------------------
  const gatePos = { x: 0, z: 0, rotY: 0 };
  const gateGroup = buildGateStage({
    config,
    goldMat,
    antiqueBrassMat,
    ivoryMat,
    sandstoneMat,
    sindoorSilkMat,
    jaaliMat,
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
 * 1. Welcome Gate — Udaipur Jharokha Palace Ghat
 * ================================================================ */
function buildGateStage({
  config,
  goldMat,
  antiqueBrassMat,
  ivoryMat,
  sandstoneMat,
  sindoorSilkMat,
  jaaliMat,
  lanternGlowMat,
  animatedObjects,
}) {
  const group = new THREE.Group();

  // Stepped ghat platform descending into water
  const dais = createGhatPlatform({
    radius: 6.5,
    baseMat: ivoryMat,
    stepMat: sandstoneMat,
    goldMat,
    lanternGlowMat,
    lanternCount: 8,
    animatedObjects,
  });
  group.add(dais);

  // Pleated sindoor silk ceremonial entrance carpet
  const runner = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.05, 6.2), sindoorSilkMat);
  runner.position.set(0, 0.54, 0.85);
  group.add(runner);

  // Flanking perforated backlit Jaali wings (pillars & domes removed so peacocks sit unobstructed!)
  [-3.25, 3.25].forEach((x) => {
    const wing = createJaaliWing({
      width: 1.9,
      height: 3.55,
      jaaliMat,
      goldMat,
      glowColor: '#ffe3a8',
    });
    wing.position.set(x + (x < 0 ? -1.2 : 1.2), 0.55, -0.26);
    group.add(wing);
  });

  // Grand central Mughal cusped arch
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

  // Carved cornice & scalloped parapet merlons cleanly capping the central arch
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(6.75, 0.28, 0.72), goldMat);
  cornice.position.set(0, 6.72, -0.2);
  group.add(cornice);

  for (let i = -3; i <= 3; i += 1) {
    const merlon = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 4), ivoryMat);
    merlon.position.set(i * 0.86, 7.08, -0.2);
    merlon.rotation.y = Math.PI / 4;
    group.add(merlon);
  }

  // Real peacock & marigold toran draped gracefully across arch crown
  const toranMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  toranMesh.position.set(0, 5.15, 0.25);
  toranMesh.scale.set(6.8, 3.0, 1);
  loadArtworkIntoMesh(toranMesh, config.customArtwork?.gate, { targetWidth: 7.5 });
  group.add(toranMesh);

  // Gilded M&M monogram crest suspended inside the arch opening
  const crestHalo = new THREE.Sprite(lanternGlowMat.clone());
  crestHalo.position.set(0, 2.7, -0.35);
  crestHalo.scale.set(3.8, 3.8, 1);
  group.add(crestHalo);

  const crestMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(1, 1),
    new THREE.MeshBasicMaterial({
      map: createTransparentPlaceholder(),
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  crestMesh.position.set(0, 2.75, 0.05);
  crestMesh.scale.set(2.1, 1.8, 1);
  loadArtworkIntoMesh(crestMesh, config.customArtwork?.monogram, { targetWidth: 2.35 });
  group.add(crestMesh);
  animatedObjects.push({ kind: 'bob', mesh: crestMesh, baseY: 2.75, amp: 0.08, phase: 0.2 });

  // Twin brass Urlis & multi-arm Deepstambh temple lamp towers flanking ghat steps
  [-4.45, 4.45].forEach((x, idx) => {
    const deepstambh = createDeepstambhLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 2.7,
      phase: idx * 1.4,
      animatedObjects,
    });
    deepstambh.position.set(x, 0.52, 2.15);
    group.add(deepstambh);

    const urli = createUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.position.set(x * 0.62, 0.52, 3.25);
    group.add(urli);
  });

  return group;
}

/* ================================================================
 * 2. Sangeet & Ring Ceremony — Starlit Baradari Dance Courtyard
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

  // Radial Peacock-Slate, Ivory & Sindoor Pichwai Lotus Rangoli Dance Floor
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

  // Triple-bay Mughal Baradari arches + backlit perforated slate Jaali screens
  [
    { x: -2.65, w: 2.2, h: 3.7, ow: 1.8, oh: 3.15 },
    { x: 0, w: 3.1, h: 4.75, ow: 2.55, oh: 4.15 },
    { x: 2.65, w: 2.2, h: 3.7, ow: 1.8, oh: 3.15 },
  ].forEach((spec, idx) => {
    const arch = createCuspedArchMesh({
      outerWidth: spec.w,
      outerHeight: spec.h,
      openingWidth: spec.ow,
      openingHeight: spec.oh,
      depth: 0.18,
      material: goldMat,
    });
    arch.position.set(spec.x, 0.58, -1.9);
    group.add(arch);

    if (idx !== 1) {
      const jaali = createJaaliWing({
        width: spec.ow * 0.92,
        height: spec.oh * 0.88,
        jaaliMat: slateJaaliMat,
        goldMat,
        glowColor: '#f5c266',
      });
      jaali.position.set(spec.x, 0.62, -2.06);
      group.add(jaali);
    }
  });

  // Overhead Courtyard Pergola Pillars & Timber-Brass Trellis
  const pergolaCols = [
    [-4.6, -2.9],
    [4.6, -2.9],
    [-4.6, 2.5],
    [4.6, 2.5],
  ];
  pergolaCols.forEach(([x, z]) => {
    const col = createCarvedPillar({ height: 5.4, radius: 0.19, shaftMat: slateMat, goldMat });
    col.position.set(x, 0.52, z);
    group.add(col);
  });

  for (let i = -4.6; i <= 4.7; i += 2.3) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 5.9), antiqueBrassMat);
    beam.position.set(i, 6.0, -0.2);
    group.add(beam);
  }
  for (let z = -2.9; z <= 2.6; z += 1.8) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.16, 0.12), antiqueBrassMat);
    cross.position.set(0, 6.0, z);
    group.add(cross);
  }

  // Peacock-slate & gold-trimmed Baradari pergola crown (replaces foliage)
  const slateSilkMat = new THREE.MeshStandardMaterial({
    map: createPleatedSilkTexture('#162936', '#0d1923', '#d8b061'),
    roughness: 0.56,
    metalness: 0.14,
  });

  [2.54, -2.94].forEach((z) => {
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(9.65, 0.24, 0.22), slateMat);
    fascia.position.set(0, 6.14, z);
    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(9.78, 0.06, 0.28), goldMat);
    trimTop.position.set(0, 6.28, z);
    const trimBot = new THREE.Mesh(new THREE.BoxGeometry(9.78, 0.06, 0.28), goldMat);
    trimBot.position.set(0, 6.0, z);
    const valance = new THREE.Mesh(new THREE.BoxGeometry(9.05, 0.26, 0.08), slateSilkMat);
    valance.position.set(0, 5.86, z > 0 ? z - 0.06 : z + 0.06);
    group.add(fascia, trimTop, trimBot, valance);
  });

  [-4.64, 4.64].forEach((x) => {
    const sideFascia = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 5.65), slateMat);
    sideFascia.position.set(x, 6.14, -0.2);
    const sideTrimTop = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 5.75), goldMat);
    sideTrimTop.position.set(x, 6.28, -0.2);
    const sideTrimBot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 5.75), goldMat);
    sideTrimBot.position.set(x, 6.0, -0.2);
    group.add(sideFascia, sideTrimTop, sideTrimBot);
  });

  // Four corner miniature Peacock-Slate & Gold Chhatri finials atop pergola pillars
  pergolaCols.forEach(([x, z]) => {
    const finial = createMiniChhatri({ ivoryMat: slateMat, goldMat, scale: 0.48 });
    finial.position.set(x, 6.28, z);
    group.add(finial);
  });

  // Gilded Mughal lotus merlons & starlight accents along the front crown
  for (let i = -3; i <= 3; i += 1) {
    const mx = i * 1.12;
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 0.14, 8), goldMat);
    base.position.set(mx, 6.38, 2.54);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.28, 6), goldMat);
    spire.position.set(mx, 6.58, 2.54);
    const starGlow = new THREE.Sprite(lanternGlowMat.clone());
    starGlow.position.set(mx, 6.76, 2.54);
    starGlow.scale.set(0.36, 0.36, 1);
    group.add(base, spire, starGlow);
    animatedObjects.push({ kind: 'flicker', mesh: starGlow, baseScale: 0.34, phase: i * 0.65 });
  }

  // Hanging mogra & marigold strings draping from front trellis
  const curtain = createMograMarigoldCurtain({ width: 8.6, topY: 5.85, z: 2.32, count: 9 });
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
    const sag = Math.sin((i / 13) * Math.PI) * 0.55;
    glow.position.set(x, 5.6 - sag, 2.38);
    glow.scale.set(0.55, 0.55, 1);
    group.add(glow);
    animatedObjects.push({ kind: 'flicker', mesh: glow, baseScale: 0.52, phase: i * 0.55 });
  }

  // Twin brass lotus water Urlis flanking dance floor
  [-3.8, 3.8].forEach((x) => {
    const urli = createUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.position.set(x, 0.52, 2.4);
    group.add(urli);
  });

  // Transparent Couple Cutout standing INSIDE the Baradari courtyard!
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
 * 3. Wedding Ceremony — Royal Marigold & Mango-Leaf Mandap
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

  // Subtle brass corner Kalash pots & mango-wrapped pillars
  const pillarCoords = [
    [-3.55, -2.55],
    [3.55, -2.55],
    [-3.55, 2.55],
    [3.55, 2.55],
  ];
  pillarCoords.forEach(([x, z], idx) => {
    const pillar = createWrappedPillar({ height: 4.55, radius: 0.26, shaftMat: ivoryMat, goldMat });
    pillar.position.set(x, 0.92, z);
    group.add(pillar);

    // Corner brass Kalash pot w/ mango leaves
    const kalash = createKalashPot({ antiqueBrassMat });
    kalash.position.set(x * 0.88, 0.92, z * 0.88);
    group.add(kalash);

    // Deepstambh lamp flanking outer corners
    const lamp = createDeepstambhLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 1.7,
      phase: idx * 0.9,
      animatedObjects,
    });
    lamp.position.set(x * 1.24, 0.44, z * 1.16);
    group.add(lamp);
  });

  // Catenary 3D marigold & rose garlands draping all 4 sides
  group.add(
    createGarlandDrape({
      start: new THREE.Vector3(-3.55, 5.25, 2.55),
      end: new THREE.Vector3(3.55, 5.25, 2.55),
      sag: 0.4,
      count: 28,
    }),
    createGarlandDrape({
      start: new THREE.Vector3(-3.55, 5.25, -2.55),
      end: new THREE.Vector3(-3.55, 5.25, 2.55),
      sag: 0.44,
      count: 22,
    }),
    createGarlandDrape({
      start: new THREE.Vector3(3.55, 5.25, -2.55),
      end: new THREE.Vector3(3.55, 5.25, 2.55),
      sag: 0.44,
      count: 22,
    }),
  );

  // Carved sandstone back arch + flanking perforated Jaali panels + vertical floral curtain
  const backArch = createCuspedArchMesh({
    outerWidth: 6.4,
    outerHeight: 4.45,
    openingWidth: 5.1,
    openingHeight: 3.85,
    depth: 0.24,
    material: ivoryMat,
  });
  backArch.position.set(0, 0.92, -2.5);
  group.add(backArch);

  [-2.6, 2.6].forEach((x) => {
    const jaali = createJaaliWing({
      width: 1.45,
      height: 3.6,
      jaaliMat,
      goldMat,
      glowColor: '#ffe9b8',
    });
    jaali.position.set(x, 0.94, -2.6);
    group.add(jaali);
  });

  const backCurtain = createMograMarigoldCurtain({ width: 4.8, topY: 4.6, z: -2.18, count: 7 });
  group.add(backCurtain);

  // Pleated Sindoor-Red Silk Canopy + Gold Valance + Grand Lotus Dome
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(8.0, 0.36, 6.0), sindoorSilkMat);
  canopy.position.set(0, 5.56, 0);
  const cornice = new THREE.Mesh(new THREE.BoxGeometry(8.3, 0.14, 6.3), goldMat);
  cornice.position.set(0, 5.36, 0);
  group.add(canopy, cornice);

  const dome = createMiniChhatri({ ivoryMat, goldMat, scale: 2.2 });
  dome.position.set(0, 5.74, 0);
  group.add(dome);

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

  // Floral brass urns flanking the central arch steps
  [-2.65, 2.65].forEach((x) => {
    const urn = createFloralUrn({ goldMat, antiqueBrassMat });
    urn.position.set(x, 0.52, -0.55);
    group.add(urn);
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

  // Six-column octagonal gazebo with a clear open front archway toward the camera
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 3.15;
    const z = Math.sin(a) * 3.15;
    const col = createCarvedPillar({ height: 5.1, radius: 0.2, shaftMat: ivoryMat, goldMat });
    col.position.set(x, 0.52, z);
    group.add(col);
  }

  // Gazebo sindoor silk valance & ribbed Chhatri dome
  const valance = new THREE.Mesh(new THREE.CylinderGeometry(3.55, 3.7, 0.45, 6), sindoorSilkMat);
  valance.position.set(0, 5.55, 0);
  const roofRing = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.08, 12, 36), goldMat);
  roofRing.rotation.x = Math.PI / 2;
  roofRing.position.y = 5.34;
  const gazeboDome = createMiniChhatri({ ivoryMat, goldMat, scale: 2.6 });
  gazeboDome.position.set(0, 5.75, 0);
  group.add(valance, roofRing, gazeboDome);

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
  const leftUrli = createUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
  leftUrli.scale.setScalar(1.12);
  leftUrli.position.set(-2.38, 0.56, 1.15);
  group.add(leftUrli);

  const chand = createChandelier({ goldMat, lanternGlowMat, scale: 1.02 });
  chand.position.set(0, 4.72, 0);
  group.add(chand);
  animatedObjects.push({ kind: 'sway', mesh: chand, phase: 0.4 });

  [-3.8, 3.8].forEach((x, idx) => {
    const lamp = createDeepstambhLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 1.9,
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

  // Curved semi-circular colonnade of 5 carved ivory & gold pillars + domed crown
  const colRadius = 4.35;
  const colAngles = [-1.18, -0.59, 0, 0.59, 1.18];
  colAngles.forEach((a) => {
    const x = Math.sin(a) * colRadius;
    const z = -Math.cos(a) * colRadius + 0.6;
    const col = createCarvedPillar({ height: 5.35, radius: 0.19, shaftMat: ivoryMat, goldMat });
    col.position.set(x, 0.52, z);
    group.add(col);
  });

  // Curved gallery architrave beam & sindoor-gold crowning cornice + central Chhatri dome
  // (Oriented along the back -Z colonnade arc so ends rest squarely on the outer pillars!)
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

  const galleryDome = createMiniChhatri({ ivoryMat, goldMat, scale: 1.75 });
  galleryDome.position.set(0, 6.2, -1.95);
  group.add(crownArch, crownGoldRim, galleryCanopy, galleryDome);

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

  // Flanking brass lotus Urlis, floral urns & Deepstambh temple lamps
  [-2.25, 2.25].forEach((x) => {
    const urli = createUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat });
    urli.scale.setScalar(0.95);
    urli.position.set(x, 0.52, 1.55);
    group.add(urli);
  });

  [-3.35, 3.35].forEach((x, idx) => {
    const urn = createFloralUrn({ goldMat, antiqueBrassMat });
    urn.position.set(x, 0.52, 0.45);
    const lamp = createDeepstambhLamp({
      antiqueBrassMat,
      goldMat,
      lanternGlowMat,
      height: 1.85,
      phase: idx * 1.2,
      animatedObjects,
    });
    lamp.position.set(x * 1.25, 0.52, 2.2);
    group.add(urn, lamp);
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

function createWrappedPillar({ height, radius, shaftMat, goldMat }) {
  const group = createCarvedPillar({ height, radius, shaftMat, goldMat });
  const leafMat = new THREE.MeshStandardMaterial({ color: '#3f6851', roughness: 0.72 });
  const marigoldMat = new THREE.MeshStandardMaterial({ color: '#de8325', roughness: 0.68 });
  const steps = 18;
  for (let i = 0; i < steps; i += 1) {
    const t = i / (steps - 1);
    const angle = t * Math.PI * 5;
    const y = 0.55 + t * (height - 1.1);
    const r = radius * 1.08;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.1, 8, 6),
      i % 3 === 0 ? leafMat : marigoldMat,
    );
    bead.position.set(Math.cos(angle) * r, y, Math.sin(angle) * r);
    group.add(bead);
  }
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
  const colors = ['#de8325', '#f3b242', '#9e333e', '#de8325', '#f6efe2'];
  const mats = colors.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.72 }));

  for (let i = 0; i <= count; i += 1) {
    const t = i / count;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    p.y -= Math.sin(t * Math.PI) * sag;
    const bead = new THREE.Mesh(
      new THREE.SphereGeometry(0.13 + (i % 2) * 0.03, 10, 8),
      mats[i % mats.length],
    );
    bead.position.copy(p);
    group.add(bead);
  }
  return group;
}

function createMograMarigoldCurtain({ width, topY, z, count }) {
  const group = new THREE.Group();
  const mograMat = new THREE.MeshStandardMaterial({ color: '#f6efe2', roughness: 0.65 });
  const marigoldMat = new THREE.MeshStandardMaterial({ color: '#de8325', roughness: 0.7 });
  const roseMat = new THREE.MeshStandardMaterial({ color: '#9e333e', roughness: 0.65 });

  for (let i = 0; i < count; i += 1) {
    const t = count === 1 ? 0.5 : i / (count - 1);
    const x = -width / 2 + t * width;
    const dropLen = 0.85 + Math.sin(t * Math.PI) * 0.45;
    const beads = 6;
    for (let b = 0; b < beads; b += 1) {
      const y = topY - (b / beads) * dropLen;
      const mat = b === beads - 1 ? roseMat : b % 2 === 0 ? marigoldMat : mograMat;
      const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), mat);
      sphere.position.set(x, y, z);
      group.add(sphere);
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

function createDeepstambhLamp({ antiqueBrassMat, goldMat, lanternGlowMat, height, phase, animatedObjects }) {
  const group = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.38, 0.24, 12), antiqueBrassMat);
  base.position.y = 0.12;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.11, height - 0.3, 10), antiqueBrassMat);
  stem.position.y = 0.24 + (height - 0.3) / 2;
  group.add(base, stem);

  // Tiered diya arms + central top flame
  [height * 0.58, height * 0.82].forEach((armY, tierIdx) => {
    const span = 0.55 - tierIdx * 0.14;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, span * 2, 8), goldMat);
    arm.rotation.z = Math.PI / 2;
    arm.position.y = armY;
    group.add(arm);
    [-span, span].forEach((ax) => {
      const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.06, 0.08, 10), goldMat);
      cup.position.set(ax, armY + 0.04, 0);
      const flame = new THREE.Sprite(lanternGlowMat.clone());
      flame.position.set(ax, armY + 0.2, 0);
      flame.scale.set(0.45, 0.55, 1);
      group.add(cup, flame);
      animatedObjects.push({ kind: 'flicker', mesh: flame, baseScale: 0.44, phase: phase + tierIdx });
    });
  });

  const topBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.1, 0.14, 12), goldMat);
  topBowl.position.y = height - 0.05;
  const topFlame = new THREE.Sprite(lanternGlowMat.clone());
  topFlame.position.y = height + 0.18;
  topFlame.scale.set(0.66, 0.78, 1);
  group.add(topBowl, topFlame);
  animatedObjects.push({ kind: 'flicker', mesh: topFlame, baseScale: 0.64, phase });
  return group;
}

function createUrliBowl({ antiqueBrassMat, goldMat, lanternGlowMat }) {
  const group = new THREE.Group();
  const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.18, 14), antiqueBrassMat);
  stand.position.y = 0.09;
  const bowl = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 18, 12, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52),
    goldMat,
  );
  bowl.position.y = 0.45;
  const water = new THREE.Mesh(
    new THREE.CircleGeometry(0.49, 20),
    new THREE.MeshStandardMaterial({ color: '#1b3a44', roughness: 0.12, metalness: 0.35 }),
  );
  water.rotation.x = -Math.PI / 2;
  water.position.y = 0.44;
  group.add(stand, bowl, water);

  // Floating lotus petals & candlelight inside urli
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const petal = new THREE.Mesh(
      new THREE.SphereGeometry(0.08, 8, 6),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#e39ba4' : '#de8325', roughness: 0.65 }),
    );
    petal.position.set(Math.cos(a) * 0.24, 0.46, Math.sin(a) * 0.24);
    group.add(petal);
  }
  const glow = new THREE.Sprite(lanternGlowMat.clone());
  glow.position.set(0, 0.58, 0);
  glow.scale.set(0.55, 0.55, 1);
  group.add(glow);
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
  const colors = ['#f6efe2', '#e39ba4', '#de8325'];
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

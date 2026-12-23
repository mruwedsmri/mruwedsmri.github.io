import * as THREE from 'three';
import {
  applyCustomImageFallback,
  createCoupleIllustrationTexture,
  createGateFloralTexture,
  createSignTexture,
} from './artwork.js';

/**
 * Builds all floating 3D stages and returns `{ stops, clickableMeshes, update }`.
 */
export function createStages(scene, { config, events, scenicAtmospheres }) {
  const clickableMeshes = [];
  const animatedObjects = [];
  const isArchiveMode = config.mode === 'archive';

  const goldMat = new THREE.MeshStandardMaterial({
    color: '#e2bd68',
    metalness: 0.65,
    roughness: 0.28,
  });
  const ivoryMat = new THREE.MeshStandardMaterial({
    color: '#f5ecdc',
    roughness: 0.55,
  });
  const darkNavyMat = new THREE.MeshStandardMaterial({
    color: '#192347',
    roughness: 0.5,
  });

  const stops = [];

  // -------------------------------------------------------
  // 1. Welcome Gate (z = 0)
  // -------------------------------------------------------
  const gateGroup = new THREE.Group();
  gateGroup.position.set(0, 0, 0);

  const gateBase = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 6.2, 0.45, 36), ivoryMat);
  gateBase.position.y = 0.22;
  gateGroup.add(gateBase);

  const gateTrim = new THREE.Mesh(new THREE.TorusGeometry(5.65, 0.08, 12, 48), goldMat);
  gateTrim.rotation.x = Math.PI / 2;
  gateTrim.position.y = 0.44;
  gateGroup.add(gateTrim);

  [-2.6, 2.6].forEach((x) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 4.6, 16), ivoryMat);
    pillar.position.set(x, 2.5, 0);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 12), goldMat);
    cap.position.set(x, 5.05, 0);
    const lamp = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 12),
      new THREE.MeshBasicMaterial({ color: '#ffe5a3' }),
    );
    lamp.position.set(x * 1.45, 0.85, 1.3);
    gateGroup.add(pillar, cap, lamp);
  });

  const gateArch = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.22, 14, 40, Math.PI),
    goldMat,
  );
  gateArch.position.set(0, 4.6, 0);
  gateGroup.add(gateArch);

  const gateFloralMat = new THREE.MeshBasicMaterial({
    map: createGateFloralTexture(),
    transparent: true,
    side: THREE.DoubleSide,
  });
  applyCustomImageFallback(gateFloralMat, config.customArtwork?.gate);
  const gateFloralPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.9), gateFloralMat);
  gateFloralPlane.position.set(0, 5.2, 0.26);
  gateGroup.add(gateFloralPlane);

  scene.add(gateGroup);
  stops.push({
    id: 'gate',
    navLabel: 'Gate',
    eyebrow: config.couple.invocation,
    title: `${config.couple.partnerOne} & ${config.couple.partnerTwo}`,
    meta: config.couple.dateSummary,
    z: 0,
    atmosphere: scenicAtmospheres.gate,
    actions: [{ label: 'Quick Schedule', type: 'schedule', solid: true }],
  });

  // -------------------------------------------------------
  // 2. Sangeet & Ring Ceremony (z = -26)
  // -------------------------------------------------------
  const sangeetEvent = events.find((e) => e.id === 'sangeet');
  const sangeetZ = -26;
  const sangeetGroup = buildSangeetStage({
    event: sangeetEvent,
    goldMat,
    darkNavyMat,
    customArtUrl: config.customArtwork?.sangeet,
    clickableMeshes,
    animatedObjects,
  });
  sangeetGroup.position.set(0, 0, sangeetZ);
  scene.add(sangeetGroup);

  stops.push({
    id: sangeetEvent.id,
    navLabel: sangeetEvent.navLabel,
    eyebrow: sangeetEvent.eyebrow,
    title: sangeetEvent.title,
    meta: `${sangeetEvent.dateDisplay} · ${sangeetEvent.timeDisplay} · ${sangeetEvent.venueName}, ${sangeetEvent.city}`,
    z: sangeetZ,
    atmosphere: sangeetEvent.atmosphere,
    actions: [
      { label: 'Event Details', type: 'event', eventId: sangeetEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 3. Wedding Ceremony (z = -52)
  // -------------------------------------------------------
  const weddingEvent = events.find((e) => e.id === 'wedding');
  const weddingZ = -52;
  const weddingGroup = buildWeddingStage({
    event: weddingEvent,
    goldMat,
    ivoryMat,
    customArtUrl: config.customArtwork?.wedding,
    clickableMeshes,
    animatedObjects,
  });
  weddingGroup.position.set(0, 0, weddingZ);
  scene.add(weddingGroup);

  stops.push({
    id: weddingEvent.id,
    navLabel: weddingEvent.navLabel,
    eyebrow: weddingEvent.eyebrow,
    title: weddingEvent.title,
    meta: `${weddingEvent.dateDisplay} · ${weddingEvent.timeDisplay} · ${weddingEvent.venueName}, ${weddingEvent.city}`,
    z: weddingZ,
    atmosphere: weddingEvent.atmosphere,
    actions: [
      { label: 'Event Details', type: 'event', eventId: weddingEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 4. Mumbai Reception (z = -78)
  // -------------------------------------------------------
  const receptionEvent = events.find((e) => e.id === 'reception');
  const receptionZ = -78;
  const receptionGroup = buildReceptionStage({
    event: receptionEvent,
    goldMat,
    darkNavyMat,
    customArtUrl: config.customArtwork?.reception,
    clickableMeshes,
    animatedObjects,
  });
  receptionGroup.position.set(0, 0, receptionZ);
  scene.add(receptionGroup);

  stops.push({
    id: receptionEvent.id,
    navLabel: receptionEvent.navLabel,
    eyebrow: receptionEvent.eyebrow,
    title: receptionEvent.title,
    meta: `${receptionEvent.dateDisplay} · ${receptionEvent.timeDisplay} · ${receptionEvent.venueName}, ${receptionEvent.city}`,
    z: receptionZ,
    atmosphere: receptionEvent.atmosphere,
    actions: [
      { label: 'Event Details', type: 'event', eventId: receptionEvent.id, solid: true },
      ...(!isArchiveMode ? [{ label: 'RSVP', type: 'rsvp', solid: false }] : []),
    ],
  });

  // -------------------------------------------------------
  // 5. RSVP Stage (only in "invite" mode, z = -104)
  // -------------------------------------------------------
  let nextZ = -104;
  if (!isArchiveMode) {
    const rsvpGroup = buildScrollStage({
      title: 'Join Us',
      subtitle: 'Nagpur & Mumbai · 2027',
      cta: 'Tap to RSVP',
      panelColor: '#7a1f36',
      goldMat,
      action: { type: 'rsvp' },
      clickableMeshes,
      animatedObjects,
    });
    rsvpGroup.position.set(0, 0, nextZ);
    scene.add(rsvpGroup);

    stops.push({
      id: 'rsvp',
      navLabel: 'RSVP',
      eyebrow: 'Awaiting Your Presence',
      title: 'Confirm Your Attendance',
      meta: 'Let us know which celebrations in Nagpur & Mumbai you will attend.',
      z: nextZ,
      atmosphere: scenicAtmospheres.rsvp,
      actions: [
        { label: 'Open RSVP Form', type: 'rsvp', solid: true },
        { label: 'Full Schedule', type: 'schedule', solid: false },
      ],
    });
    nextZ -= 26;
  }

  // -------------------------------------------------------
  // 6. Archive Stage (Teaser in "invite" mode, Featured in "archive" mode)
  // -------------------------------------------------------
  const archiveGroup = buildArchiveStage({
    isArchiveMode,
    goldMat,
    ivoryMat,
    clickableMeshes,
    animatedObjects,
  });
  archiveGroup.position.set(0, 0, nextZ);
  scene.add(archiveGroup);

  stops.push({
    id: 'archive',
    navLabel: 'Archive',
    eyebrow: isArchiveMode ? 'Wedding Memories' : 'Post-Wedding Gallery',
    title: isArchiveMode ? 'Relive the Celebrations' : 'Captured Moments Archive',
    meta: isArchiveMode
      ? 'Browse curated photographs from Sangeet, Wedding, and Mumbai Reception.'
      : 'This very link will unlock our full wedding photo album after March 2027.',
    z: nextZ,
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
        item.mesh.position.y = item.baseY + Math.sin(elapsed * 1.4 + item.phase) * 0.1;
      } else if (item.kind === 'flicker') {
        const s = 0.92 + Math.sin(elapsed * 6 + item.phase) * 0.12;
        item.mesh.scale.setScalar(s);
      }
    }
  }

  return { stops, clickableMeshes, update };
}

function buildSangeetStage({
  event,
  goldMat,
  darkNavyMat,
  customArtUrl,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const stage = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.6, 0.48, 40), darkNavyMat);
  stage.position.y = 0.24;
  group.add(stage);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(6.25, 0.08, 12, 48), goldMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.48;
  group.add(rim);

  // Checkered dance floor
  const tileMatLight = new THREE.MeshStandardMaterial({ color: '#f3ebd9', roughness: 0.4 });
  const tileMatDark = new THREE.MeshStandardMaterial({ color: '#1b2754', roughness: 0.4 });
  for (let gx = -3; gx <= 2; gx += 1) {
    for (let gz = -3; gz <= 2; gz += 1) {
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.95, 0.12, 0.95),
        (gx + gz) % 2 === 0 ? tileMatLight : tileMatDark,
      );
      tile.position.set(gx + 0.5, 0.54, gz + 0.5);
      group.add(tile);
    }
  }

  // Backdrop triple arches + canopy frame
  [-2.2, 0, 2.2].forEach((x, idx) => {
    const h = idx === 1 ? 3.5 : 2.7;
    const r = idx === 1 ? 1.15 : 0.85;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(r, 0.08, 12, 32, Math.PI), goldMat);
    arch.position.set(x, h, -1.6);
    group.add(arch);

    [-r, r].forEach((dx) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, h - 0.4, 10), goldMat);
      post.position.set(x + dx, h / 2 + 0.2, -1.6);
      group.add(post);
    });
  });

  // Overhead canopy columns + glowing fairy bulbs
  [
    [-4.3, -2.8],
    [4.3, -2.8],
    [-4.3, 2.8],
    [4.3, 2.8],
  ].forEach(([x, z]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 5.4, 12), darkNavyMat);
    col.position.set(x, 2.9, z);
    group.add(col);
  });

  const canopyTop = new THREE.Mesh(new THREE.BoxGeometry(9.0, 0.14, 6.0), darkNavyMat);
  canopyTop.position.set(0, 5.6, 0);
  group.add(canopyTop);

  const bulbMat = new THREE.MeshBasicMaterial({ color: '#ffdf8e' });
  for (let i = 0; i < 14; i += 1) {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bulbMat);
    bulb.position.set(-3.6 + (i % 7) * 1.2, 5.15 - (i % 2) * 0.3, i < 7 ? -1.1 : 1.1);
    group.add(bulb);
    animatedObjects.push({ kind: 'flicker', mesh: bulb, phase: i * 0.7 });
  }

  // 2.5D Couple illustration plane
  const coupleMat = new THREE.MeshBasicMaterial({
    map: createCoupleIllustrationTexture('sangeet'),
    transparent: true,
    side: THREE.DoubleSide,
  });
  applyCustomImageFallback(coupleMat, customArtUrl);
  const couplePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.05), coupleMat);
  couplePlane.position.set(0, 2.6, 0.2);
  group.add(couplePlane);

  // Clickable signboard (positioned cleanly in front of canopy pole)
  const sign = buildSignboard({
    title: 'Sangeet & Ring',
    subtitle: `${event.dateDisplay} · 6:30 PM`,
    cta: 'View Details',
    goldMat,
    action: { type: 'event', eventId: event.id },
  });
  sign.position.set(3.45, 0, 3.35);
  sign.rotation.y = -0.2;
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildWeddingStage({
  event,
  goldMat,
  ivoryMat,
  customArtUrl,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const lowerStep = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.4, 9.2), ivoryMat);
  lowerStep.position.y = 0.2;
  const upperStep = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.42, 7.2), ivoryMat);
  upperStep.position.y = 0.6;
  group.add(lowerStep, upperStep);

  const marigoldMat = new THREE.MeshStandardMaterial({ color: '#f29f33', roughness: 0.6 });
  const crimsonMat = new THREE.MeshStandardMaterial({ color: '#a82334', roughness: 0.55 });

  // Four mandap pillars
  [
    [-3.4, -2.5],
    [3.4, -2.5],
    [-3.4, 2.5],
    [3.4, 2.5],
  ].forEach(([x, z], idx) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 4.6, 16), ivoryMat);
    pillar.position.set(x, 3.1, z);
    const garlandRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.1, 10, 20), marigoldMat);
    garlandRing.rotation.x = Math.PI / 2;
    garlandRing.position.set(x, 4.9, z);
    const diya = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 10, 10),
      new THREE.MeshBasicMaterial({ color: '#ffcf66' }),
    );
    diya.position.set(x * 1.28, 0.6, z * 1.15);
    group.add(pillar, garlandRing, diya);
    animatedObjects.push({ kind: 'flicker', mesh: diya, phase: idx * 1.1 });
  });

  // Mandap roof + dome
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.3, 5.8), crimsonMat);
  canopy.position.set(0, 5.5, 0);
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(2.1, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    ivoryMat,
  );
  dome.position.set(0, 5.65, 0);
  const kalash = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.75, 16), goldMat);
  kalash.position.set(0, 8.05, 0);
  group.add(canopy, dome, kalash);

  // Sacred havan kund glow in front
  const kund = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.38, 0.35, 8), goldMat);
  kund.position.set(0, 0.98, 1.8);
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.55, 10),
    new THREE.MeshBasicMaterial({ color: '#ff9d3b' }),
  );
  flame.position.set(0, 1.35, 1.8);
  group.add(kund, flame);
  animatedObjects.push({ kind: 'flicker', mesh: flame, phase: 0.4 });

  // 2.5D Wedding Couple illustration
  const coupleMat = new THREE.MeshBasicMaterial({
    map: createCoupleIllustrationTexture('wedding'),
    transparent: true,
    side: THREE.DoubleSide,
  });
  applyCustomImageFallback(coupleMat, customArtUrl);
  const couplePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.05), coupleMat);
  couplePlane.position.set(0, 2.85, -0.1);
  group.add(couplePlane);

  const sign = buildSignboard({
    title: 'Wedding',
    subtitle: `${event.dateDisplay} · 11:00 AM`,
    cta: 'View Details',
    bg: '#4b1322',
    goldMat,
    action: { type: 'event', eventId: event.id },
  });
  sign.position.set(3.55, 0, 3.25);
  sign.rotation.y = -0.2;
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildReceptionStage({
  event,
  goldMat,
  darkNavyMat,
  customArtUrl,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const deck = new THREE.Mesh(new THREE.CylinderGeometry(6.1, 6.5, 0.5, 40), darkNavyMat);
  deck.position.y = 0.25;
  const trim = new THREE.Mesh(new THREE.TorusGeometry(6.15, 0.09, 12, 48), goldMat);
  trim.rotation.x = Math.PI / 2;
  trim.position.y = 0.5;
  group.add(deck, trim);

  // Art-deco concentric backdrop rings
  [2.5, 3.2, 3.9].forEach((radius, idx) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.07, 12, 48, Math.PI), goldMat);
    ring.position.set(0, 1.1, -1.7 - idx * 0.25);
    group.add(ring);
  });

  // Floating chandelier orbs
  const orbMat = new THREE.MeshBasicMaterial({ color: '#ffe3a8' });
  for (let i = -3; i <= 3; i += 1) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 12), orbMat);
    const y = 5.4 - Math.abs(i) * 0.22;
    orb.position.set(i * 0.95, y, -0.4);
    group.add(orb);
    animatedObjects.push({ kind: 'bob', mesh: orb, baseY: y, phase: i * 0.6 });
  }

  const coupleMat = new THREE.MeshBasicMaterial({
    map: createCoupleIllustrationTexture('reception'),
    transparent: true,
    side: THREE.DoubleSide,
  });
  applyCustomImageFallback(coupleMat, customArtUrl);
  const couplePlane = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 4.05), coupleMat);
  couplePlane.position.set(0, 2.65, 0.15);
  group.add(couplePlane);

  const sign = buildSignboard({
    title: 'Mumbai Reception',
    subtitle: `${event.dateDisplay} · 6:30 PM`,
    cta: 'View Details',
    bg: '#1c1430',
    goldMat,
    action: { type: 'event', eventId: event.id },
  });
  sign.position.set(3.45, 0, 3.2);
  sign.rotation.y = -0.2;
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildScrollStage({
  title,
  subtitle,
  cta,
  panelColor,
  goldMat,
  action,
  clickableMeshes,
  animatedObjects,
}) {
  const group = new THREE.Group();

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(4.4, 4.8, 0.36, 36),
    new THREE.MeshStandardMaterial({ color: '#2b1626', roughness: 0.5 }),
  );
  plinth.position.y = 0.18;
  group.add(plinth);

  // Twin banner posts
  [-2.6, 2.6].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 5.2, 12), goldMat);
    post.position.set(x, 2.75, 0);
    group.add(post);
  });

  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 5.8, 12), goldMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 5.3, 0);
  group.add(crossbar);

  const bannerTex = createSignTexture({ title, subtitle, cta, bg: panelColor });
  const bannerMat = new THREE.MeshBasicMaterial({ map: bannerTex, side: THREE.DoubleSide });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.88), bannerMat);
  banner.position.set(0, 3.25, 0);
  banner.userData.action = action;
  group.add(banner);
  clickableMeshes.push(banner);
  animatedObjects.push({ kind: 'bob', mesh: banner, baseY: 3.25, phase: 0.8 });

  return group;
}

function buildArchiveStage({ isArchiveMode, goldMat, ivoryMat, clickableMeshes, animatedObjects }) {
  const group = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 5.2, 0.4, 36), ivoryMat);
  base.position.y = 0.2;
  group.add(base);

  // Floating gallery frames around pedestal
  [-2.6, 0, 2.6].forEach((x, idx) => {
    const frameGroup = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.15, 0.12), goldMat);
    const canvasInner = new THREE.Mesh(
      new THREE.PlaneGeometry(1.5, 1.9),
      new THREE.MeshStandardMaterial({
        color: idx === 1 ? '#1e2c52' : '#2d2038',
        roughness: 0.6,
      }),
    );
    canvasInner.position.z = 0.07;
    frameGroup.add(frame, canvasInner);
    const baseY = 2.65 + (idx === 1 ? 0.35 : 0);
    frameGroup.position.set(x, baseY, idx === 1 ? -1.2 : -0.6);
    frameGroup.rotation.y = x * -0.18;
    group.add(frameGroup);
    animatedObjects.push({ kind: 'bob', mesh: frameGroup, baseY, phase: idx * 1.3 });
  });

  const sign = buildSignboard({
    title: 'Photo Archive',
    subtitle: isArchiveMode ? 'Sangeet · Wedding · Reception' : 'Arriving March 2027',
    cta: isArchiveMode ? 'Open Gallery' : 'Preview Archive',
    bg: '#162442',
    goldMat,
    action: { type: 'archive' },
  });
  sign.position.set(0, 0, 1.8);
  group.add(sign.group);
  clickableMeshes.push(sign.hitMesh);

  return group;
}

function buildSignboard({ title, subtitle, cta, bg = '#131d42', goldMat, action }) {
  const group = new THREE.Group();

  [-1.25, 1.25].forEach((x) => {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 3.1, 10), goldMat);
    post.position.set(x, 1.55, 0);
    group.add(post);
  });

  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.9, 10), goldMat);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 3.05, 0);
  group.add(bar);

  const tex = createSignTexture({ title, subtitle, cta, bg });
  const hitMesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.35, 1.48),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }),
  );
  hitMesh.position.set(0, 2.15, 0.05);
  hitMesh.userData.action = action;
  group.add(hitMesh);

  return { group, hitMesh, position: group.position, rotation: group.rotation };
}

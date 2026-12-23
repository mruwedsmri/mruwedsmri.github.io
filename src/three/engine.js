import * as THREE from 'three';
import { createEnvironment } from './environment.js';
import { createStages } from './stages.js';
import { createScrollController } from './scrollController.js';

/**
 * Builds synchronized arc-length Catmull-Rom curves for camera position, lookAt
 * target, and floating lake path decor.
 *
 * Separate Venue & Board framing:
 * - Venues frame generously so the whole temple/mandap/terrace + couple shine.
 * - Standalone Board stops pull comfortably closer so engraved typography reads crisply!
 *
 * Also computes exact `stopUs` via high-res arc-length sampling so every stop
 * snaps dead-center AND cruising speed stays silky uniform across short & long spans.
 */
function sampleCurveStopUs(curve, targets, samples = 960) {
  const pts = [];
  for (let s = 0; s <= samples; s += 1) {
    pts.push(curve.getPointAt(s / samples));
  }
  const us = targets.map((target, idx) => {
    if (idx === 0) return 0;
    if (idx === targets.length - 1) return 1;
    let bestU = idx / (targets.length - 1);
    let bestDistSq = Infinity;
    for (let s = 0; s <= samples; s += 1) {
      const d = pts[s].distanceToSquared(target);
      if (d < bestDistSq) {
        bestDistSq = d;
        bestU = s / samples;
      }
    }
    return bestU;
  });
  for (let i = 1; i < us.length; i += 1) {
    if (us[i] <= us[i - 1]) us[i] = Math.min(1, us[i - 1] + 0.01);
  }
  return us;
}

function buildCinematicPaths(stops, isPortrait) {
  const camPoints = [];
  const lookPoints = [];
  const decorPoints = [];
  const stopCamTargets = [];
  const stopLookTargets = [];

  for (let i = 0; i < stops.length; i += 1) {
    const s = stops[i];
    const forward = new THREE.Vector3(Math.sin(s.rotY), 0, Math.cos(s.rotY));
    const stageCenter = new THREE.Vector3(s.x, 0, s.z);

    // Roomy framing so all outer pillars, lamps & dome finials keep crisp breathing room
    const distOffset = isPortrait ? 18.2 : 15.6;
    const camY = isPortrait ? 3.2 : 3.2;
    const targetY = isPortrait ? 2.15 : 2.85;

    const stopCam = stageCenter.clone().addScaledVector(forward, distOffset);
    stopCam.y = camY;
    const stopLook = stageCenter.clone();
    stopLook.y = targetY;

    camPoints.push(stopCam);
    lookPoints.push(stopLook);
    decorPoints.push(new THREE.Vector3(s.x, 0, s.z));
    stopCamTargets.push(stopCam);
    stopLookTargets.push(stopLook);

    if (i < stops.length - 1) {
      const next = stops[i + 1];
      const segLen = Math.hypot(next.x - s.x, next.z - s.z);
      const midX = (s.x + next.x) * 0.5;
      const midZ = (s.z + next.z) * 0.5;
      const dx = next.x - s.x;
      const dz = next.z - s.z;
      const len = segLen || 1;
      const bendDir = i % 2 === 0 ? -1 : 1;
      const bendMag = 8.5 * bendDir;
      const perpX = (-dz / len) * bendMag;
      const perpZ = (dx / len) * bendMag;

      const midCam = new THREE.Vector3(midX + perpX, camY + 0.55, midZ + perpZ);
      const midLook = new THREE.Vector3(
        midX + perpX * 0.45,
        targetY + 0.08,
        midZ + perpZ * 0.45,
      );

      camPoints.push(midCam);
      lookPoints.push(midLook);
      decorPoints.push(new THREE.Vector3(midX + perpX * 0.78, 0, midZ + perpZ * 0.78));
    }
  }

  const cameraCurve = new THREE.CatmullRomCurve3(camPoints, false, 'catmullrom', 0.5);
  const lookCurve = new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.5);
  const decorCurve = new THREE.CatmullRomCurve3(decorPoints, false, 'catmullrom', 0.5);

  // Independently sample exact arc-length `u` on BOTH curves so stop i ALWAYS looks dead-center at stage i!
  const stopUs = sampleCurveStopUs(cameraCurve, stopCamTargets, 960);
  const stopLookUs = sampleCurveStopUs(lookCurve, stopLookTargets, 960);

  return { cameraCurve, lookCurve, decorCurve, stopUs, stopLookUs };
}

/**
 * Initializes the Three.js WebGL renderer, arc-length spline camera rail,
 * shikara banking roll, scenic elevation crest, pointer micro-parallax, and raycasting.
 */
export function initThreeExperience({
  canvas,
  config,
  events,
  scenicAtmospheres,
  reducedMotion = false,
  onStopChange,
  onProgress,
  onTravel,
  onSignAction,
  isModalOpen,
}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  const initW = canvas.clientWidth || window.innerWidth;
  const initH = canvas.clientHeight || window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, initW < 768 ? 1.5 : 2));
  renderer.setSize(initW, initH, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.04;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    computeResponsiveFov(),
    window.innerWidth / window.innerHeight,
    0.1,
    560,
  );

  const env = createEnvironment(scene);
  const { stops, clickableMeshes, update: updateStages } = createStages(scene, {
    config,
    events,
    scenicAtmospheres,
  });

  let isPortrait = window.innerWidth / window.innerHeight < 0.85;
  let { cameraCurve, lookCurve, decorCurve, stopUs, stopLookUs } = buildCinematicPaths(stops, isPortrait);
  env.populatePathDecor(decorCurve);

  camera.position.copy(cameraCurve.getPointAt(0));
  camera.lookAt(lookCurve.getPointAt(0));

  const scrollController = createScrollController({
    stops,
    stopUs,
    onStopChange,
    onProgress,
    isModalOpen,
  });

  // Pointer raycasting + desktop micro-parallax (listens on window so #scroll-stage never blocks Archive clicks!)
  const hasFinePointer = window.matchMedia('(pointer: fine)').matches;
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const parallaxTarget = new THREE.Vector2(0, 0);
  const parallaxCurrent = new THREE.Vector2(0, 0);
  let pointerMoved = false;
  let pointerDownPos = { x: 0, y: 0 };

  function isHudOrScrollbarEvent(e) {
    if (e.clientX >= window.innerWidth - 14) return true;
    return Boolean(e.target?.closest?.('.hud-logo, .hud-controls, .scene-nav, .stage-caption, .modal-root, .entry-overlay'));
  }

  function updatePointer(clientX, clientY) {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
    if (hasFinePointer && !isPortrait) {
      parallaxTarget.set(pointer.x * 0.36, pointer.y * 0.12);
    } else {
      parallaxTarget.set(0, 0);
    }
  }

  window.addEventListener('pointerdown', (e) => {
    pointerMoved = false;
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  window.addEventListener('pointermove', (e) => {
    if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) {
      pointerMoved = true;
    }
    if (isModalOpen() || isHudOrScrollbarEvent(e)) {
      return;
    }
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    const scrollStageEl = document.getElementById('scroll-stage');
    if (scrollStageEl) scrollStageEl.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  });

  window.addEventListener('pointerup', (e) => {
    if (pointerMoved || isModalOpen() || isHudOrScrollbarEvent(e)) return;
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData?.action) {
      onSignAction?.(hits[0].object.userData.action);
    }
  });

  function computeViewportSize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    return { w, h };
  }

  function computeResponsiveFov() {
    const { w, h } = computeViewportSize();
    const aspect = w / h;
    return aspect < 0.72 ? 55 : aspect < 0.95 ? 49 : 44;
  }

  let lastW = window.innerWidth;
  let lastH = window.innerHeight;

  function handleResize() {
    const { w, h } = computeViewportSize();
    lastW = w;
    lastH = h;
    isPortrait = w / h < 0.85;
    if (isPortrait || !hasFinePointer) {
      parallaxTarget.set(0, 0);
      parallaxCurrent.set(0, 0);
    }
    camera.fov = computeResponsiveFov();
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, w < 768 ? 1.5 : 2));
    const nextPaths = buildCinematicPaths(stops, isPortrait);
    cameraCurve = nextPaths.cameraCurve;
    lookCurve = nextPaths.lookCurve;
    stopUs = nextPaths.stopUs;
    stopLookUs = nextPaths.stopLookUs;
    scrollController.updateStopUs(stopUs);
    env.onResize();
  }

  window.addEventListener('resize', handleResize);
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(rafId);
    renderer.dispose();
  });

  const clock = new THREE.Clock();
  const desiredPos = new THREE.Vector3();
  const desiredLook = new THREE.Vector3();
  const forwardVec = new THREE.Vector3();
  const currentLook = lookCurve.getPointAt(0).clone();
  const prevTangent = cameraCurve.getTangentAt(0).clone();
  const currTangent = new THREE.Vector3();
  let currentBank = 0;
  let totalElapsed = 0;
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const { w, h } = computeViewportSize();
    if (w !== lastW || h !== lastH) {
      handleResize();
    }
    const dt = Math.min(clock.getDelta(), 0.05);
    totalElapsed += dt;
    const state = scrollController.update(dt);

    const u = Math.max(0, Math.min(1, state.curveU));
    cameraCurve.getPointAt(u, desiredPos);

    // Synchronize lookCurve arc-length parameter per segment so every venue stays 100% dead-center!
    const lowIdx = stops.indexOf(state.lowerStop);
    const upIdx = stops.indexOf(state.upperStop);
    const lookU =
      lowIdx >= 0 && upIdx >= 0
        ? THREE.MathUtils.lerp(stopLookUs[lowIdx], stopLookUs[upIdx], state.localT)
        : u;
    lookCurve.getPointAt(Math.max(0, Math.min(1, lookU)), desiredLook);
    cameraCurve.getTangentAt(u, currTangent);

    // True multi-layer parallax depth inside each venue hold zone:
    // scrolling subtly shifts height & gently pushes camera closer while horizon lags behind!
    const holdWeight = reducedMotion ? 0 : 1 - state.travelAmount;
    const pOff = state.parallaxOffset || 0;
    const parallaxLift = pOff * 0.36 * holdWeight;
    const parallaxLookLift = -pOff * 0.1 * holdWeight;
    const parallaxDolly = Math.cos(pOff * Math.PI * 0.5) * 0.28 * holdWeight;

    // Subtle scenic arc crest while crossing open water between stops
    const crestLift = reducedMotion ? 0 : Math.sin(state.travelAmount * Math.PI) * 0.48;
    const motionScale = reducedMotion ? 0 : (1 - state.travelAmount * 0.78);
    parallaxCurrent.lerp(parallaxTarget, 1 - Math.exp(-4.5 * dt));

    // Apply dolly push-in along forward view direction
    forwardVec.subVectors(desiredLook, desiredPos).normalize();
    desiredPos.addScaledVector(forwardVec, parallaxDolly);

    // On portrait phones, keep horizontal center locked 100% pure (zero sideways sway!)
    const swayX = isPortrait ? 0 : Math.sin(totalElapsed * 0.28) * 0.12;
    desiredPos.x += (swayX + parallaxCurrent.x) * motionScale;
    desiredPos.y += crestLift + parallaxLift + (Math.sin(totalElapsed * 0.42) * 0.04 + parallaxCurrent.y) * motionScale;
    desiredLook.y += parallaxLookLift;

    // Crisp camera tracking following the smoothed native scroll rail
    const camLambda = reducedMotion ? 32 : 20;
    const camFactor = 1 - Math.exp(-camLambda * dt);
    camera.position.lerp(desiredPos, camFactor);
    currentLook.lerp(desiredLook, camFactor);
    camera.lookAt(currentLook);

    // Whisper-subtle shikara banking roll proportional to turn rate × travel speed
    if (!reducedMotion) {
      const crossY = prevTangent.x * currTangent.z - prevTangent.z * currTangent.x;
      const targetBank = Math.max(
        -0.012,
        Math.min(0.012, crossY * state.velocityU * 14),
      );
      currentBank += (targetBank - currentBank) * (1 - Math.exp(-6.5 * dt));
      camera.rotation.z += currentBank;
      prevTangent.copy(currTangent);
    }

    onTravel?.(state.travelAmount, pOff);

    env.blendAtmosphere(
      state.lowerStop.atmosphere,
      state.upperStop.atmosphere,
      state.localT,
      camera,
      totalElapsed,
    );
    if (!reducedMotion) {
      env.update(totalElapsed);
      updateStages(totalElapsed);
    }

    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(animate);

  return {
    stops,
    jumpToStop: scrollController.jumpToStop,
    jumpNext: scrollController.jumpNext,
    setScrollEnabled: scrollController.setEnabled,
  };
}

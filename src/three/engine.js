import * as THREE from 'three';
import { createEnvironment } from './environment.js';
import { createStages } from './stages.js';
import { createScrollController } from './scrollController.js';

/**
 * Builds synchronized wavy Catmull-Rom curves for camera position, lookAt
 * target, and water path decor so guests cruise around misty S-curve bends.
 */
function buildWavyPaths(stops, isPortrait) {
  const distOffset = isPortrait ? 23.0 : 14.8;
  const camY = isPortrait ? 4.35 : 3.25;
  const targetY = isPortrait ? 1.55 : 2.75;

  const camPoints = [];
  const lookPoints = [];
  const decorPoints = [];

  for (let i = 0; i < stops.length; i += 1) {
    const s = stops[i];
    const forward = new THREE.Vector3(Math.sin(s.rotY), 0, Math.cos(s.rotY));
    const right = new THREE.Vector3(Math.cos(s.rotY), 0, -Math.sin(s.rotY));
    const stageCenter = new THREE.Vector3(s.x, 0, s.z);

    // Slight rightward bias on portrait frames keeps center stage + signboard balanced
    const lateralShift = isPortrait ? 0.35 : 0;

    const stopCam = stageCenter
      .clone()
      .addScaledVector(forward, distOffset)
      .addScaledVector(right, lateralShift);
    stopCam.y = camY;

    const stopLook = stageCenter.clone().addScaledVector(right, lateralShift);
    stopLook.y = targetY;

    camPoints.push(stopCam);
    lookPoints.push(stopLook);
    decorPoints.push(new THREE.Vector3(s.x, 0, s.z));

    // Add graceful wavy S-curve mid-waypoint between consecutive venues
    if (i < stops.length - 1) {
      const next = stops[i + 1];
      const midX = (s.x + next.x) * 0.5;
      const midZ = (s.z + next.z) * 0.5;
      const dx = next.x - s.x;
      const dz = next.z - s.z;
      const len = Math.hypot(dx, dz) || 1;
      // Alternating perpendicular meander for a dreamy shikara-like S-curve
      const bendDir = i % 2 === 0 ? -1 : 1;
      const bendMag = 20 * bendDir;
      const perpX = (-dz / len) * bendMag;
      const perpZ = (dx / len) * bendMag;

      const midCam = new THREE.Vector3(midX + perpX, camY + 0.65, midZ + perpZ + 6);
      const midLook = new THREE.Vector3(
        (midX + next.x) * 0.5 + perpX * 0.4,
        targetY + 0.1,
        (midZ + next.z) * 0.5 + perpZ * 0.4 - 14,
      );

      camPoints.push(midCam);
      lookPoints.push(midLook);
      decorPoints.push(new THREE.Vector3(midX + perpX * 0.85, 0, midZ + perpZ * 0.85));
    }
  }

  return {
    cameraCurve: new THREE.CatmullRomCurve3(camPoints, false, 'catmullrom', 0.5),
    lookCurve: new THREE.CatmullRomCurve3(lookPoints, false, 'catmullrom', 0.5),
    decorCurve: new THREE.CatmullRomCurve3(decorPoints, false, 'catmullrom', 0.5),
  };
}

/**
 * Initializes the Three.js WebGL renderer, wavy spline camera rail,
 * raycasting, infinite lake atmosphere, and responsive resize handling.
 */
export function initThreeExperience({
  canvas,
  config,
  events,
  scenicAtmospheres,
  reducedMotion = false,
  onStopChange,
  onProgress,
  onSignAction,
  isModalOpen,
}) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    computeResponsiveFov(),
    window.innerWidth / window.innerHeight,
    0.1,
    520,
  );

  const env = createEnvironment(scene);
  const { stops, clickableMeshes, update: updateStages } = createStages(scene, {
    config,
    events,
    scenicAtmospheres,
  });

  let isPortrait = window.innerWidth / window.innerHeight < 0.85;
  let { cameraCurve, lookCurve, decorCurve } = buildWavyPaths(stops, isPortrait);
  env.populatePathDecor(decorCurve);

  // Start camera cleanly in front of the Welcome Gate
  camera.position.copy(cameraCurve.getPoint(0));
  camera.lookAt(lookCurve.getPoint(0));

  const scrollController = createScrollController({
    stops,
    onStopChange,
    onProgress,
    isModalOpen,
  });

  // Pointer & Raycasting for clickable 3D signboards
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let pointerMoved = false;
  let pointerDownPos = { x: 0, y: 0 };

  function updatePointer(clientX, clientY) {
    pointer.x = (clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(clientY / window.innerHeight) * 2 + 1;
  }

  canvas.addEventListener('pointerdown', (e) => {
    pointerMoved = false;
    pointerDownPos = { x: e.clientX, y: e.clientY };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8) {
      pointerMoved = true;
    }
    if (isModalOpen()) {
      canvas.style.cursor = 'default';
      return;
    }
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    canvas.style.cursor = hits.length > 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerup', (e) => {
    if (pointerMoved || isModalOpen()) return;
    updatePointer(e.clientX, e.clientY);
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableMeshes, false);
    if (hits.length > 0 && hits[0].object.userData?.action) {
      onSignAction?.(hits[0].object.userData.action);
    }
  });

  function computeResponsiveFov() {
    const aspect = window.innerWidth / window.innerHeight;
    return aspect < 0.72 ? 58 : aspect < 0.95 ? 52 : 45;
  }

  function handleResize() {
    isPortrait = window.innerWidth / window.innerHeight < 0.85;
    camera.fov = computeResponsiveFov();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    const nextPaths = buildWavyPaths(stops, isPortrait);
    cameraCurve = nextPaths.cameraCurve;
    lookCurve = nextPaths.lookCurve;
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
  const currentLook = lookCurve.getPoint(0).clone();
  let totalElapsed = 0;
  let rafId = 0;

  function animate() {
    rafId = requestAnimationFrame(animate);
    // Clamp dt to keep damping rock-solid after tab switches or slow frames
    const dt = Math.min(clock.getDelta(), 0.05);
    totalElapsed += dt;
    const state = scrollController.update(dt);

    const u = Math.max(0, Math.min(1, state.curveU));
    cameraCurve.getPoint(u, desiredPos);
    lookCurve.getPoint(u, desiredLook);

    const motionScale = reducedMotion ? 0 : state.isFocused ? 0.85 : 0.25;
    desiredPos.x += Math.sin(totalElapsed * 0.28) * 0.18 * motionScale;
    desiredPos.y += Math.sin(totalElapsed * 0.42) * 0.06 * motionScale;

    // Frame-rate-independent camera follow & look-at smoothing
    const camLambda = reducedMotion ? 16 : 6.2;
    const camFactor = 1 - Math.exp(-camLambda * dt);
    camera.position.lerp(desiredPos, camFactor);
    currentLook.lerp(desiredLook, camFactor);
    camera.lookAt(currentLook);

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
    setScrollEnabled: scrollController.setEnabled,
  };
}

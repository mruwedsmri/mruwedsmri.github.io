import * as THREE from 'three';
import { createEnvironment } from './environment.js';
import { createStages } from './stages.js';
import { createScrollController } from './scrollController.js';

/**
 * Initializes the Three.js WebGL renderer, camera rail, raycasting, and resize loop.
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
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    computeResponsiveFov(),
    window.innerWidth / window.innerHeight,
    0.1,
    260,
  );
  camera.position.set(0, 3.2, 13.5);

  const env = createEnvironment(scene);
  const { stops, clickableMeshes, update: updateStages } = createStages(scene, {
    config,
    events,
    scenicAtmospheres,
  });

  const scrollController = createScrollController({
    stops,
    onStopChange,
    onProgress,
    isModalOpen,
  });

  // Pointer & Raycasting for clickable 3D signs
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
    if (
      Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y) > 8
    ) {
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
    return aspect < 0.78 ? 62 : aspect < 1.05 ? 54 : 46;
  }

  function handleResize() {
    camera.fov = computeResponsiveFov();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    env.onResize();
  }

  window.addEventListener('resize', handleResize);

  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();
    const state = scrollController.update();

    const isPortrait = window.innerWidth / window.innerHeight < 0.85;
    const distanceOffset = isPortrait ? 16.0 : 11.8;
    const targetCamZ = state.z + distanceOffset;

    const motionScale = reducedMotion ? 0 : 1;
    camera.position.x = Math.sin(elapsed * 0.25) * 0.22 * motionScale;
    camera.position.y = (isPortrait ? 3.4 : 2.95) + Math.sin(elapsed * 0.4) * 0.06 * motionScale;
    camera.position.z += (targetCamZ - camera.position.z) * (reducedMotion ? 0.25 : 0.1);
    camera.lookAt(0, 2.35, state.z - 2.0);

    env.blendAtmosphere(
      state.lowerStop.atmosphere,
      state.upperStop.atmosphere,
      state.localT,
      camera.position,
    );
    if (!reducedMotion) {
      env.update(elapsed);
      updateStages(elapsed);
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    stops,
    jumpToStop: scrollController.jumpToStop,
    setScrollEnabled: scrollController.setEnabled,
  };
}

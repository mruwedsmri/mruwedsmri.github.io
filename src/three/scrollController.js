/**
 * Manages virtual scroll across the 3D z-axis journey and syncs active stops.
 */
export function createScrollController({ stops, onStopChange, onProgress, isModalOpen }) {
  let currentProgress = 0;
  let targetProgress = 0;
  let activeIndex = -1;
  let enabled = false;
  let touchStartY = 0;
  let activeTween = null;

  const firstZ = stops[0].z;
  const lastZ = stops[stops.length - 1].z;
  const totalSpan = firstZ - lastZ;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function cancelTween() {
    activeTween = null;
  }

  function handleWheel(event) {
    if (!enabled || isModalOpen()) return;
    event.preventDefault();
    cancelTween();
    targetProgress = clamp(targetProgress + event.deltaY * 0.00055, 0, 1);
  }

  function handleTouchStart(event) {
    if (!enabled || isModalOpen() || event.touches.length === 0) return;
    cancelTween();
    touchStartY = event.touches[0].clientY;
  }

  function handleTouchMove(event) {
    if (!enabled || isModalOpen() || event.touches.length === 0) return;
    event.preventDefault();
    cancelTween();
    const y = event.touches[0].clientY;
    const delta = touchStartY - y;
    touchStartY = y;
    targetProgress = clamp(targetProgress + delta * 0.0014, 0, 1);
  }

  function handleKeyDown(event) {
    if (!enabled || isModalOpen()) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      jumpToStop(Math.min(stops.length - 1, activeIndex + 1));
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      jumpToStop(Math.max(0, activeIndex - 1));
    }
  }

  const canvas = document.getElementById('webgl-canvas');
  window.addEventListener('wheel', handleWheel, { passive: false });
  canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
  canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
  window.addEventListener('keydown', handleKeyDown);

  function jumpToStop(index) {
    const clampedIndex = clamp(index, 0, stops.length - 1);
    const desired = stops.length > 1 ? clampedIndex / (stops.length - 1) : 0;
    activeTween = {
      startTime: performance.now(),
      durationMs: 950,
      from: targetProgress,
      to: desired,
    };
  }

  function setEnabled(next) {
    enabled = next;
  }

  function update() {
    if (activeTween) {
      const elapsed = performance.now() - activeTween.startTime;
      const t = clamp(elapsed / activeTween.durationMs, 0, 1);
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      targetProgress = activeTween.from + (activeTween.to - activeTween.from) * eased;
      if (t >= 1) {
        targetProgress = activeTween.to;
        activeTween = null;
      }
    }

    currentProgress += (targetProgress - currentProgress) * 0.1;
    onProgress?.(currentProgress);

    const exactStop = currentProgress * (stops.length - 1);
    const lowerIdx = Math.floor(exactStop);
    const upperIdx = Math.min(stops.length - 1, lowerIdx + 1);
    const localT = exactStop - lowerIdx;

    const nearest = Math.round(exactStop);
    if (nearest !== activeIndex) {
      activeIndex = nearest;
      onStopChange?.(activeIndex, stops[activeIndex]);
    }

    const z = firstZ - currentProgress * totalSpan;
    return {
      progress: currentProgress,
      z,
      lowerStop: stops[lowerIdx],
      upperStop: stops[upperIdx],
      localT,
    };
  }

  return { jumpToStop, setEnabled, update };
}

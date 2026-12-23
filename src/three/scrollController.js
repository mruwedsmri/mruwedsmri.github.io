/**
 * Quintic smootherstep: zero velocity and zero acceleration at both ends
 * so camera arrivals and departures feel velvety smooth.
 */
function smootherstep(t) {
  const c = Math.max(0, Math.min(1, t));
  return c * c * c * (c * (c * 6 - 15) + 10);
}

/**
 * Maps linear scroll progress (`0..1`) onto a dwell-plateau curve (`0..1`)
 * where each venue holds a generous focus window before smoothly sweeping
 * around the wavy S-curve to the next stop.
 */
function mapProgressWithDwell(progress, stopCount, pad = 0.22) {
  if (stopCount <= 1) return 0;
  const maxSeg = stopCount - 1;
  const scaled = Math.max(0, Math.min(1, progress)) * maxSeg;
  const seg = Math.min(maxSeg - 1, Math.floor(scaled));
  const local = scaled - seg;

  let easedLocal = 0;
  if (local <= pad) {
    easedLocal = 0;
  } else if (local >= 1 - pad) {
    easedLocal = 1;
  } else {
    const mid = (local - pad) / (1 - 2 * pad);
    easedLocal = smootherstep(mid);
  }

  return (seg + easedLocal) / maxSeg;
}

/**
 * Manages virtual scroll across the wavy 3D journey with:
 * - Frame-rate-independent exponential smoothing (`dt`)
 * - Dwell focus plateaus at every venue
 * - Gentle idle magnetic snap to the nearest (or scroll-directed) venue
 */
export function createScrollController({ stops, onStopChange, onProgress, isModalOpen }) {
  let rawProgress = 0;
  let targetProgress = 0;
  let activeIndex = -1;
  let enabled = false;
  let touchStartY = 0;
  let lastInputTime = 0;
  let lastScrollDir = 1;
  let snapPending = false;
  let activeTween = null;

  const stopCount = stops.length;
  const maxSeg = Math.max(1, stopCount - 1);
  const DWELL_PAD = 0.22;
  const SNAP_DELAY_MS = 280;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function cancelTween() {
    activeTween = null;
  }

  function registerInput(deltaY) {
    lastInputTime = performance.now();
    if (Math.abs(deltaY) > 0.5) {
      lastScrollDir = deltaY > 0 ? 1 : -1;
    }
    snapPending = true;
    cancelTween();
  }

  function handleWheel(event) {
    if (!enabled || isModalOpen()) return;
    event.preventDefault();
    // Cap huge wheel notches so one flick doesn't blast past multiple venues
    const clampedDelta = Math.sign(event.deltaY) * Math.min(Math.abs(event.deltaY), 130);
    registerInput(clampedDelta);
    targetProgress = clamp(targetProgress + clampedDelta * 0.00046, 0, 1);
  }

  function handleTouchStart(event) {
    if (!enabled || isModalOpen() || event.touches.length === 0) return;
    cancelTween();
    snapPending = false;
    touchStartY = event.touches[0].clientY;
  }

  function handleTouchMove(event) {
    if (!enabled || isModalOpen() || event.touches.length === 0) return;
    event.preventDefault();
    const y = event.touches[0].clientY;
    const delta = touchStartY - y;
    touchStartY = y;
    registerInput(delta);
    targetProgress = clamp(targetProgress + delta * 0.00145, 0, 1);
  }

  function handleTouchEnd() {
    if (!enabled || isModalOpen()) return;
    lastInputTime = performance.now() - SNAP_DELAY_MS * 0.45;
    snapPending = true;
  }

  function handleKeyDown(event) {
    if (!enabled || isModalOpen()) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown') {
      event.preventDefault();
      jumpToStop(Math.min(stopCount - 1, activeIndex + 1));
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      jumpToStop(Math.max(0, activeIndex - 1));
    }
  }

  const canvas = document.getElementById('webgl-canvas');
  window.addEventListener('wheel', handleWheel, { passive: false });
  canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
  canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
  canvas.addEventListener('touchend', handleTouchEnd, { passive: true });
  window.addEventListener('keydown', handleKeyDown);

  function startTweenTo(desiredProgress, durationMs) {
    activeTween = {
      startTime: performance.now(),
      durationMs,
      from: targetProgress,
      to: clamp(desiredProgress, 0, 1),
    };
  }

  function jumpToStop(index) {
    snapPending = false;
    const clampedIndex = clamp(index, 0, stopCount - 1);
    const desired = clampedIndex / maxSeg;
    const distance = Math.abs(desired - targetProgress);
    const durationMs = clamp(650 + distance * 1150, 680, 1600);
    startTweenTo(desired, durationMs);
  }

  function setEnabled(next) {
    enabled = next;
  }

  function maybeMagneticSnap(now) {
    if (!snapPending || activeTween || !enabled) return;
    if (now - lastInputTime < SNAP_DELAY_MS) return;

    snapPending = false;
    const scaled = targetProgress * maxSeg;
    const seg = Math.min(maxSeg - 1, Math.floor(scaled));
    const local = scaled - seg;

    // Slight directional bias so gentle scrolls cleanly advance to the next venue
    let targetStop = Math.round(scaled);
    if (local > DWELL_PAD && local < 1 - DWELL_PAD) {
      if (lastScrollDir > 0 && local >= 0.34) {
        targetStop = seg + 1;
      } else if (lastScrollDir < 0 && local <= 0.66) {
        targetStop = seg;
      }
    }

    const desired = clamp(targetStop, 0, stopCount - 1) / maxSeg;
    const gap = Math.abs(desired - targetProgress);
    if (gap > 0.002) {
      startTweenTo(desired, clamp(420 + gap * 1600, 420, 920));
    }
  }

  function update(dt) {
    const now = performance.now();
    maybeMagneticSnap(now);

    if (activeTween) {
      const elapsed = now - activeTween.startTime;
      const t = clamp(elapsed / activeTween.durationMs, 0, 1);
      targetProgress = activeTween.from + (activeTween.to - activeTween.from) * smootherstep(t);
      if (t >= 1) {
        targetProgress = activeTween.to;
        activeTween = null;
      }
    }

    // Frame-rate-independent exponential damping
    const smoothLambda = activeTween ? 10.5 : 8.5;
    const factor = 1 - Math.exp(-smoothLambda * dt);
    rawProgress += (targetProgress - rawProgress) * factor;
    if (Math.abs(targetProgress - rawProgress) < 0.0001) {
      rawProgress = targetProgress;
    }

    const curveU = mapProgressWithDwell(rawProgress, stopCount, DWELL_PAD);
    onProgress?.(rawProgress);

    const exactStop = curveU * maxSeg;
    const lowerIdx = Math.floor(exactStop);
    const upperIdx = Math.min(stopCount - 1, lowerIdx + 1);
    const localT = exactStop - lowerIdx;

    const nearest = Math.round(exactStop);
    if (nearest !== activeIndex) {
      activeIndex = nearest;
      onStopChange?.(activeIndex, stops[activeIndex]);
    }

    return {
      progress: rawProgress,
      curveU,
      lowerStop: stops[lowerIdx],
      upperStop: stops[upperIdx],
      localT,
      isFocused: Math.abs(exactStop - nearest) < 0.03,
    };
  }

  return { jumpToStop, setEnabled, update };
}

/**
 * Seamless Spring-Inertia Scroll Controller (Arc-Length Parameterized).
 *
 * Designed like a luxury film camera rail:
 * - Zero dead dwell plateaus: every wheel tick or finger drag moves immediately.
 * - Real inertia & touch flick velocity tracking for natural iOS-like momentum.
 * - Critically-damped magnetic snap onto exact stop arc-length coordinates (`stopUs`),
 *   with zero overshoot and instant frictionless user override mid-glide.
 */
export function createScrollController({ stops, stopUs, onStopChange, onProgress, isModalOpen }) {
  const stopCount = stops.length;
  const resolvedUs =
    Array.isArray(stopUs) && stopUs.length === stopCount
      ? stopUs
      : stops.map((_, i) => (stopCount <= 1 ? 0 : i / (stopCount - 1)));

  let currentU = resolvedUs[0] ?? 0;
  let velocityU = 0; // u per second
  let targetU = currentU;
  let isUserInteracting = false;
  let isSpringSnapping = false;
  let isManualJump = false;
  let activeIndex = -1;
  let enabled = false;

  let lastInputTime = 0;
  let lastDir = 1;
  let touchLastY = 0;
  let touchLastTime = 0;
  let touchVelSmooth = 0;

  const WHEEL_SNAP_IDLE_MS = 210;
  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  function findNearestIndex(u) {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < resolvedUs.length; i += 1) {
      const d = Math.abs(resolvedUs[i] - u);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }

  /**
   * Computes which stop the user *intended* to land on, factoring in
   * current position AND scroll/flick velocity direction.
   */
  function pickIntentStop(u, vel) {
    // Project slightly forward along inertia direction (gentle flick advances 1 stop cleanly)
    const projected = clamp(u + vel * 0.28, 0, 1);
    const nearest = findNearestIndex(u);
    const projIdx = findNearestIndex(projected);

    if (projIdx !== nearest) return projIdx;

    // Gentle directional nudge when resting between two stops
    if (Math.abs(vel) > 0.015) {
      const step = vel > 0 ? 1 : -1;
      const neighbor = clamp(nearest + step, 0, stopCount - 1);
      if (neighbor !== nearest) {
        const segLen = Math.abs(resolvedUs[neighbor] - resolvedUs[nearest]) || 0.001;
        const progressToward = (u - resolvedUs[nearest]) * step / segLen;
        if (progressToward > 0.16) return neighbor;
      }
    }
    return nearest;
  }

  function releaseToSnap(extraVel = 0) {
    isUserInteracting = false;
    isManualJump = false;
    velocityU = extraVel !== 0 ? extraVel : velocityU;
    const intentIdx = pickIntentStop(currentU, velocityU);
    targetU = resolvedUs[intentIdx];
    isSpringSnapping = true;
  }

  function handleWheel(event) {
    if (!enabled || isModalOpen()) return;
    event.preventDefault();

    const now = performance.now();
    lastInputTime = now;
    isUserInteracting = true;
    isSpringSnapping = false;
    isManualJump = false;

    // Differentiate gentle trackpad gestures vs notched mouse wheel clicks
    const raw = event.deltaY;
    const isTrackpad = Math.abs(raw) < 42;
    const gain = isTrackpad ? 0.00052 : 0.00046;
    const impulse = Math.sign(raw) * Math.min(Math.abs(raw), 180) * gain;

    if (Math.abs(impulse) > 0.0001) {
      lastDir = impulse > 0 ? 1 : -1;
    }

    // Immediate silky displacement + soft carry velocity
    targetU = clamp(targetU + impulse, 0, 1);
    velocityU = clamp(velocityU * 0.55 + impulse * 6.5, -0.55, 0.55);
  }

  function handleTouchStart(event) {
    if (!enabled || isModalOpen() || event.touches.length === 0) return;
    isUserInteracting = true;
    isSpringSnapping = false;
    isManualJump = false;
    touchLastY = event.touches[0].clientY;
    touchLastTime = performance.now();
    touchVelSmooth = 0;
    velocityU = 0;
    targetU = currentU;
  }

  function handleTouchMove(event) {
    if (!enabled || isModalOpen() || event.touches.length === 0) return;
    event.preventDefault();
    const now = performance.now();
    const y = event.touches[0].clientY;
    const dy = touchLastY - y;
    const dtMs = Math.max(8, now - touchLastTime);
    touchLastY = y;
    touchLastTime = now;
    lastInputTime = now;

    // Responsive 1:1 mobile feel scaled cleanly by viewport height
    const deltaU = (dy / Math.max(520, window.innerHeight)) * 0.145;
    if (Math.abs(deltaU) > 0.00005) {
      lastDir = deltaU > 0 ? 1 : -1;
    }
    targetU = clamp(targetU + deltaU, 0, 1);

    const instVel = deltaU / (dtMs / 1000);
    touchVelSmooth = touchVelSmooth * 0.45 + instVel * 0.55;
  }

  function handleTouchEnd() {
    if (!enabled || isModalOpen()) return;
    const flickVel = clamp(touchVelSmooth, -0.65, 0.65);
    releaseToSnap(flickVel);
  }

  function handleKeyDown(event) {
    if (!enabled || isModalOpen()) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      jumpToStop(Math.min(stopCount - 1, Math.max(0, activeIndex) + 1));
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      jumpToStop(Math.max(0, activeIndex - 1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      jumpToStop(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      jumpToStop(stopCount - 1);
    }
  }

  const canvas = document.getElementById('webgl-canvas');
  window.addEventListener('wheel', handleWheel, { passive: false });
  canvas.addEventListener('touchstart', handleTouchStart, { passive: true });
  canvas.addEventListener('touchmove', handleTouchMove, { passive: false });
  canvas.addEventListener('touchend', handleTouchEnd, { passive: true });
  window.addEventListener('keydown', handleKeyDown);

  function jumpToStop(index) {
    const clampedIdx = clamp(index, 0, stopCount - 1);
    targetU = resolvedUs[clampedIdx];
    isUserInteracting = false;
    isSpringSnapping = true;
    isManualJump = true;
  }

  function jumpNext() {
    jumpToStop(Math.min(stopCount - 1, Math.max(0, activeIndex) + 1));
  }

  function setEnabled(next) {
    enabled = next;
    if (!next) {
      isUserInteracting = false;
      isSpringSnapping = false;
    }
  }

  function updateStopUs(nextStopUs) {
    if (!Array.isArray(nextStopUs) || nextStopUs.length !== stopCount) return;
    const prevActive = Math.max(0, activeIndex);
    for (let i = 0; i < stopCount; i += 1) resolvedUs[i] = nextStopUs[i];
    currentU = resolvedUs[prevActive];
    targetU = currentU;
    velocityU = 0;
  }

  function update(dt) {
    const now = performance.now();

    // Auto-engage smooth magnetic detent once wheel settles
    if (isUserInteracting && !isSpringSnapping && touchLastTime < lastInputTime) {
      if (now - lastInputTime > WHEEL_SNAP_IDLE_MS) {
        releaseToSnap(velocityU * 0.65);
      }
    }

    // Critically damped second-order spring physics (zero overshoot, velvet stop!)
    // Slightly looser spring during scenic jumps for graceful cinematic drift
    const stiffness = isManualJump ? 18 : isSpringSnapping ? 24 : 58;
    const damping = 2 * Math.sqrt(stiffness);

    const disp = currentU - targetU;
    const springForce = -stiffness * disp;
    const dampForce = -damping * velocityU;
    velocityU += (springForce + dampForce) * dt;
    currentU = clamp(currentU + velocityU * dt, 0, 1);

    if (isSpringSnapping && Math.abs(currentU - targetU) < 0.00025 && Math.abs(velocityU) < 0.0008) {
      currentU = targetU;
      velocityU = 0;
      isSpringSnapping = false;
      isManualJump = false;
    }

    onProgress?.(currentU);

    // Find segment indices along resolvedUs for exact atmosphere blending
    let lowerIdx = 0;
    for (let i = 0; i < stopCount - 1; i += 1) {
      if (currentU >= resolvedUs[i]) lowerIdx = i;
    }
    const upperIdx = Math.min(stopCount - 1, lowerIdx + 1);
    const segSpan = Math.max(0.0001, resolvedUs[upperIdx] - resolvedUs[lowerIdx]);
    const localT = clamp((currentU - resolvedUs[lowerIdx]) / segSpan, 0, 1);

    // Distance to nearest stop in segment-normalized units -> smooth HUD travel fade!
    const nearest = findNearestIndex(currentU);
    const distToNearest = Math.abs(currentU - resolvedUs[nearest]);
    const localHalfSpan = segSpan * 0.45;
    const travelAmount = clamp(distToNearest / Math.max(0.015, localHalfSpan), 0, 1);

    if (nearest !== activeIndex) {
      activeIndex = nearest;
      onStopChange?.(activeIndex, stops[activeIndex]);
    }

    return {
      progress: currentU,
      curveU: currentU,
      velocityU,
      lowerStop: stops[lowerIdx],
      upperStop: stops[upperIdx],
      localT,
      travelAmount,
      activeIndex: nearest,
      isFocused: travelAmount < 0.14,
      lastDir,
    };
  }

  return { jumpToStop, jumpNext, setEnabled, updateStopUs, update };
}

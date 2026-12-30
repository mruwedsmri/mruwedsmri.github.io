/**
 * Native Parallax Scroll Controller with Smooth Venue Hold & Magnetic Snap.
 *
 * Uses a real scrollable container (`#scroll-stage` + `#scroll-track`) so desktop
 * mouse wheels, laptop trackpads, Firefox line wheels, and iOS/Android touch inertia
 * ALL run on the browser's genuine native scroll engine — zero fake wheel hijacking!
 *
 * Around every venue:
 * - Generous scroll spacing (`1.55×` viewport on mobile, `1.35×` on desktop) prevents
 *   fast reel-style swipes from accidentally skipping past events.
 * - A smooth C¹ hold plateau (`HOLD_FRAC = 0.22`) gently slows travel so each venue
 *   stands majestically centered while subtle parallax dolly/vertical depth breathes.
 * - Between plateaus, quintic smootherstep glides seamlessly across the lake with a
 *   capped camera travel speed so every event is visibly experienced.
 * - When you pause scrolling right near a venue (`±22%` of a segment after `240ms`),
 *   a gentle magnetic snap settles dead-center — canceled instantly on any new input
 *   and never snapping you backward while scrolling continuously past.
 */
export function createScrollController({ stops, stopUs, onStopChange, onProgress, isModalOpen }) {
  const stopCount = stops.length;
  const resolvedUs =
    Array.isArray(stopUs) && stopUs.length === stopCount
      ? [...stopUs]
      : stops.map((_, i) => (stopCount <= 1 ? 0 : i / (stopCount - 1)));

  const scrollStage = document.getElementById('scroll-stage');
  const scrollTrack = document.getElementById('scroll-track');

  // Generous section spacing so fast reel-style swipes don't skip past events
  const getStepPx = () => {
    const isNarrow = window.innerWidth < 760;
    return Math.round(window.innerHeight * (isNarrow ? 1.55 : 1.35));
  };

  function layoutTrack() {
    if (!scrollTrack || stopCount <= 1) return;
    const stepPx = getStepPx();
    // Exact height so maxScroll === (stopCount - 1) * stepPx (stop i sits at i * stepPx!)
    scrollTrack.style.height = `${window.innerHeight + (stopCount - 1) * stepPx}px`;
  }

  layoutTrack();

  let rawP = 0; // 0..1 normalized native scrollTop
  let smoothP = 0; // Lenis-style inertial smoothed progress
  let currentU = resolvedUs[0] ?? 0;
  let velocityU = 0;
  let activeIndex = 0;
  let enabled = false;

  let snapTimer = 0;
  let programScrollUntil = 0;
  let isPointerDown = false;
  let isTouching = false;

  const clamp = (val, min, max) => Math.max(min, Math.min(max, val));

  // Quintic C² smootherstep for ultra-velvet transitions
  function smootherstep(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  function getMaxScroll() {
    if (!scrollStage) return 1;
    return Math.max(1, scrollStage.scrollHeight - scrollStage.clientHeight);
  }

  function readRawProgress() {
    if (!scrollStage) return 0;
    return clamp(scrollStage.scrollTop / getMaxScroll(), 0, 1);
  }

  function cancelPendingSnap() {
    clearTimeout(snapTimer);
    snapTimer = 0;
  }

  function scheduleMagneticSnap() {
    cancelPendingSnap();
    if (!enabled || isModalOpen() || isTouching || isPointerDown || !scrollStage) return;
    if (performance.now() < programScrollUntil) return;

    snapTimer = window.setTimeout(() => {
      if (!enabled || isModalOpen() || isTouching || isPointerDown) return;
      const segs = Math.max(1, stopCount - 1);
      const exactIdx = readRawProgress() * segs;
      const nearestIdx = clamp(Math.round(exactIdx), 0, stopCount - 1);
      const dist = Math.abs(exactIdx - nearestIdx);

      // Gentle magnetic settle ONLY when user pauses right near a venue (±22% of a segment)
      if (dist > 0.004 && dist <= 0.22) {
        const targetTop = nearestIdx * getStepPx();
        programScrollUntil = performance.now() + 450;
        scrollStage.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    }, 240);
  }

  function handleNativeScroll() {
    if (!enabled || isModalOpen()) return;
    rawP = readRawProgress();
    scheduleMagneticSnap();
  }

  function handleUserInterrupt() {
    cancelPendingSnap();
    programScrollUntil = 0;
  }

  function handleTouchStart() {
    isTouching = true;
    handleUserInterrupt();
  }

  function handleTouchEnd() {
    isTouching = false;
    scheduleMagneticSnap();
  }

  function handlePointerDown() {
    isPointerDown = true;
    handleUserInterrupt();
  }

  function handlePointerUp() {
    isPointerDown = false;
    scheduleMagneticSnap();
  }

  function handleKeyDown(event) {
    if (!enabled || isModalOpen()) return;
    if (event.key === 'ArrowDown' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      jumpToStop(activeIndex + 1);
    } else if (event.key === 'ArrowUp' || event.key === 'PageUp') {
      event.preventDefault();
      jumpToStop(activeIndex - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      jumpToStop(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      jumpToStop(stopCount - 1);
    }
  }

  if (scrollStage) {
    scrollStage.addEventListener('scroll', handleNativeScroll, { passive: true });
    scrollStage.addEventListener('wheel', handleUserInterrupt, { passive: true });
    scrollStage.addEventListener('touchstart', handleTouchStart, { passive: true });
    scrollStage.addEventListener('touchend', handleTouchEnd, { passive: true });
    scrollStage.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    scrollStage.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
  }
  window.addEventListener('keydown', handleKeyDown);

  function jumpToStop(index, { instant = false } = {}) {
    const clampedIdx = clamp(index, 0, stopCount - 1);
    cancelPendingSnap();
    if (!scrollStage) return;
    const targetTop = clampedIdx * getStepPx();
    programScrollUntil = performance.now() + (instant ? 50 : 900);
    scrollStage.scrollTo({ top: targetTop, behavior: instant ? 'auto' : 'smooth' });
    rawP = clamp(targetTop / getMaxScroll(), 0, 1);
    if (instant) {
      smoothP = rawP;
      currentU = resolvedUs[clampedIdx];
      velocityU = 0;
    }
  }

  function jumpNext() {
    jumpToStop(activeIndex + 1);
  }

  function setEnabled(next) {
    enabled = next;
    if (!next) {
      cancelPendingSnap();
      isTouching = false;
      isPointerDown = false;
    } else {
      layoutTrack();
      rawP = readRawProgress();
      smoothP = rawP;
      activeIndex = clamp(Math.round(rawP * Math.max(1, stopCount - 1)), 0, stopCount - 1);
      onStopChange?.(activeIndex, stops[activeIndex]);
    }
  }

  function updateStopUs(nextStopUs) {
    if (!Array.isArray(nextStopUs) || nextStopUs.length !== stopCount) return;
    for (let i = 0; i < stopCount; i += 1) resolvedUs[i] = nextStopUs[i];
    layoutTrack();
    rawP = readRawProgress();
    smoothP = rawP;
  }

  /**
   * Maps continuous linear scroll progress `p` (0..1) into:
   * - `lowerIdx` / `upperIdx`
   * - `easedT`: flat C¹ hold plateau around every stop, silky quintic glide between stops!
   * - `parallaxOffset`: smooth signed `-1..+1` scroll offset within the nearest venue's hold zone
   *   so background/sky/camera dolly/caption subtly breathe in multi-layer parallax!
   */
  const HOLD_FRAC = 0.22; // ~22% flat-shoulder hold leaving & entering each venue

  function evaluateSegment(p) {
    const segs = Math.max(1, stopCount - 1);
    const scaled = clamp(p, 0, 1) * segs;
    const lowerIdx = Math.min(segs - 1, Math.floor(scaled));
    const upperIdx = Math.min(stopCount - 1, lowerIdx + 1);
    const localRawT = clamp(scaled - lowerIdx, 0, 1);

    let easedT;
    if (localRawT <= HOLD_FRAC) {
      // Gentle hold exiting lower stop (camera holds hero framing while parallax breathes!)
      easedT = 0;
    } else if (localRawT >= 1 - HOLD_FRAC) {
      // Gentle hold arriving at upper stop
      easedT = 1;
    } else {
      const remapped = (localRawT - HOLD_FRAC) / (1 - HOLD_FRAC * 2);
      easedT = smootherstep(remapped);
    }

    const nearest = clamp(Math.round(scaled), 0, stopCount - 1);
    // Smooth signed offset -1..+1 centered on nearest venue stop (active throughout hold zone!)
    const signedDist = scaled - nearest; // ~ -0.5..+0.5
    const parallaxOffset = clamp(signedDist / 0.22, -1, 1);
    const distFromVenue = Math.abs(signedDist);
    // 0 right on the venue or inside its gentle hold shoulder, ramps cleanly to 1 mid-lake
    const travelAmount = clamp((distFromVenue - HOLD_FRAC * 0.72) / (0.44 - HOLD_FRAC * 0.72), 0, 1);

    return { lowerIdx, upperIdx, easedT, nearest, parallaxOffset, travelAmount };
  }

  function update(dt) {
    // Keep reading native scrollTop directly in case momentum changed without waiting for RAF
    if (enabled && !isModalOpen()) {
      rawP = readRawProgress();
    }

    // Velvety Lenis-style inertial damping with gentle max speed cap so fast flicks
    // glide gracefully through every event instead of skipping past them
    const lambda = isTouching ? 6.5 : 5.5;
    const factor = 1 - Math.exp(-lambda * dt);
    const prevP = smoothP;
    let deltaP = (rawP - smoothP) * factor;
    const segs = Math.max(1, stopCount - 1);
    const maxStepPerSec = 1.15 / segs; // max ~1.15 stops per second during free scroll
    const maxDelta = maxStepPerSec * dt;
    if (performance.now() >= programScrollUntil && Math.abs(deltaP) > maxDelta) {
      deltaP = Math.sign(deltaP) * maxDelta;
    }
    smoothP += deltaP;
    if (Math.abs(rawP - smoothP) < 0.00015) smoothP = rawP;

    const { lowerIdx, upperIdx, easedT, nearest, parallaxOffset, travelAmount } =
      evaluateSegment(smoothP);

    const prevU = currentU;
    currentU = resolvedUs[lowerIdx] + (resolvedUs[upperIdx] - resolvedUs[lowerIdx]) * easedT;
    velocityU = dt > 0.0001 ? (currentU - prevU) / dt : 0;

    onProgress?.(smoothP);

    if (nearest !== activeIndex) {
      activeIndex = nearest;
      onStopChange?.(activeIndex, stops[activeIndex]);
    }

    return {
      progress: smoothP,
      curveU: currentU,
      velocityU,
      scrollVel: dt > 0.0001 ? (smoothP - prevP) / dt : 0,
      lowerStop: stops[lowerIdx],
      upperStop: stops[upperIdx],
      localT: easedT,
      travelAmount,
      parallaxOffset,
      activeIndex: nearest,
      isFocused: travelAmount < 0.14,
      lastDir: velocityU >= 0 ? 1 : -1,
    };
  }

  return { jumpToStop, jumpNext, setEnabled, updateStopUs, update };
}

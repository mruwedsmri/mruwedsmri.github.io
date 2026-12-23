import './styles/tokens.css';
import './styles/main.css';
import './styles/modals.css';

import { SITE_CONFIG } from './config/site.js';
import { EVENTS, SCENIC_ATMOSPHERES } from './data/events.js';
import { isModalOpen } from './ui/modalShell.js';
import { openEventModal, openScheduleModal } from './ui/eventModal.js';
import { openRsvpModal } from './ui/rsvpModal.js';
import { openArchiveModal } from './ui/archiveModal.js';
import { renderFallbackView } from './ui/fallbackView.js';
import { createYouTubeAudioController } from './utils/youtubeAudio.js';

const isArchiveMode = SITE_CONFIG.mode === 'archive';
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Populate Entry Cover text from config
document.getElementById('entry-invocation').textContent = SITE_CONFIG.couple.invocation;
document.getElementById('entry-names').textContent =
  `${SITE_CONFIG.couple.partnerOne} & ${SITE_CONFIG.couple.partnerTwo}`;
document.getElementById('entry-tagline').textContent = isArchiveMode
  ? SITE_CONFIG.couple.archiveHeadline
  : SITE_CONFIG.couple.tagline;
document.getElementById('entry-dates').textContent = isArchiveMode
  ? SITE_CONFIG.couple.archiveSubline
  : SITE_CONFIG.couple.dateSummary;

renderCrest();
const musicController = setupAmbientAudio();

const entryEl = document.getElementById('entry');
const hudEl = document.getElementById('hud');
const scrollStageEl = document.getElementById('scroll-stage');
const hudMonogramImg = document.getElementById('hud-monogram-img');
const navEl = document.getElementById('scene-nav');
const mobileDotsEl = document.getElementById('mobile-dots');
const progressFill = document.getElementById('progress-fill');
const scrollCue = document.getElementById('scroll-cue');
const enterBtn = document.getElementById('enter-btn');
const enterBtnLabel = document.getElementById('enter-btn-label');

const entryRsvpBtn = document.getElementById('entry-rsvp-btn');
const entryArchiveBtn = document.getElementById('entry-archive-btn');
if (isArchiveMode) {
  entryRsvpBtn.hidden = true;
  entryArchiveBtn.hidden = false;
  entryArchiveBtn.addEventListener('click', openArchiveModal);
} else {
  entryRsvpBtn.addEventListener('click', openRsvpModal);
}

function handleAction(action) {
  if (!action) return;
  if (action.type === 'nextStop') {
    experience?.jumpNext();
  } else if (action.type === 'event') {
    openEventModal(action.eventId, { onOpenRsvp: openRsvpModal });
  } else if (action.type === 'rsvp') {
    openRsvpModal();
  } else if (action.type === 'archive') {
    openArchiveModal();
  } else if (action.type === 'schedule') {
    openScheduleModal({ onOpenRsvp: openRsvpModal, onOpenArchive: openArchiveModal });
  }
}

document.getElementById('quick-schedule-btn').addEventListener('click', () => {
  handleAction({ type: 'schedule' });
});
document.getElementById('hud-schedule-btn').addEventListener('click', () => {
  handleAction({ type: 'schedule' });
});

// Lazy-load Three.js chunk cleanly right after first paint so WhatsApp cover feels instant!
let experience = null;
let experiencePromise = null;
let captionSwapTimer = null;

function ensureExperience() {
  if (experience) return Promise.resolve(experience);
  if (experiencePromise) return experiencePromise;

  experiencePromise = import('./three/engine.js')
    .then(({ initThreeExperience }) => {
      const canvas = document.getElementById('webgl-canvas');
      experience = initThreeExperience({
        canvas,
        config: SITE_CONFIG,
        events: EVENTS,
        scenicAtmospheres: SCENIC_ATMOSPHERES,
        reducedMotion: prefersReducedMotion,
        onStopChange: updateCaptionAndNav,
        onProgress: (progress) => {
          progressFill.style.width = `${Math.round(progress * 100)}%`;
          scrollCue.style.opacity = progress > 0.9 ? '0' : '1';
        },
        onTravel: (travelAmount, parallaxOffset = 0) => {
          const cap = document.getElementById('stage-caption');
          if (!cap) return;
          const opacity = 1 - Math.max(0, Math.min(1, travelAmount * 1.15)) * 0.56;
          // Crisp parallax lift: card softly glides vertically with scroll inside venue hold zone
          const shiftY = travelAmount * 12 - parallaxOffset * 5;
          cap.style.opacity = opacity.toFixed(2);
          cap.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        },
        onSignAction: handleAction,
        isModalOpen,
      });

      buildSceneNav(experience.stops);
      return experience;
    })
    .catch((err) => {
      console.warn('WebGL unavailable, switching to Heirloom Pichwai 2D view:', err);
      renderFallbackView({ onOpenRsvp: openRsvpModal, onOpenArchive: openArchiveModal });
      return null;
    });

  return experiencePromise;
}

// Kick off background chunk load shortly after instant cover paints
if ('requestIdleCallback' in window) {
  window.requestIdleCallback(() => ensureExperience(), { timeout: 1200 });
} else {
  setTimeout(() => ensureExperience(), 280);
}

enterBtn.addEventListener('click', async () => {
  musicController?.play();
  if (!experience) {
    enterBtn.disabled = true;
    enterBtnLabel.textContent = 'Opening Courtyard...';
  }
  const exp = await ensureExperience();
  enterBtn.disabled = false;
  enterBtnLabel.textContent = 'Enter 3D Experience';
  if (!exp) return;

  entryEl.classList.add('is-hidden');
  hudEl.hidden = false;
  scrollStageEl.hidden = false;
  exp.setScrollEnabled(true);
  if (isArchiveMode) {
    const archiveIdx = exp.stops.findIndex((s) => s.id === 'archive');
    if (archiveIdx > 0) exp.jumpToStop(archiveIdx);
  }
});

document.getElementById('exit-btn').addEventListener('click', () => {
  entryEl.classList.remove('is-hidden');
  hudEl.hidden = true;
  scrollStageEl.hidden = true;
  experience?.setScrollEnabled(false);
});

document.getElementById('hud-logo').addEventListener('click', () => {
  experience?.jumpToStop(0);
});

const STOP_TONES = {
  gate: 'light',
  sangeet: 'dark',
  wedding: 'light',
  reception: 'dark',
  rsvp: 'light',
  archive: 'light',
};

function buildSceneNav(stops) {
  navEl.innerHTML = '';
  mobileDotsEl.innerHTML = '';

  const row = document.createElement('div');
  row.className = 'mobile-dot-row';

  stops.forEach((stop, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `scene-nav-btn${index === 0 ? ' is-active' : ''}`;
    btn.setAttribute('aria-label', `Jump to ${stop.navLabel}`);
    btn.innerHTML = `<span class="scene-nav-label">${stop.navLabel}</span><span class="scene-nav-dot"></span>`;
    btn.addEventListener('click', () => experience.jumpToStop(index));
    navEl.appendChild(btn);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = `mobile-dot-btn${index === 0 ? ' is-active' : ''}`;
    dot.setAttribute('aria-label', `Jump to ${stop.navLabel}`);
    dot.addEventListener('click', () => experience.jumpToStop(index));
    row.appendChild(dot);
  });

  const hint = document.createElement('span');
  hint.className = 'mobile-swipe-hint';
  hint.id = 'mobile-swipe-hint';
  hint.textContent = stops.length > 1 ? `Swipe ↑ · ${stops[1].navLabel}` : '';
  mobileDotsEl.appendChild(row);
  mobileDotsEl.appendChild(hint);
}

function updateCaptionAndNav(activeIndex, stop) {
  if (!stop) return;
  const tone = stop.tone || STOP_TONES[stop.id] || 'light';
  hudEl.dataset.tone = tone;
  if (hudMonogramImg) {
    hudMonogramImg.src =
      tone === 'dark'
        ? SITE_CONFIG.customArtwork.monogramMarkLight
        : SITE_CONFIG.customArtwork.monogramMark;
  }

  Array.from(navEl.children).forEach((child, idx) => {
    child.classList.toggle('is-active', idx === activeIndex);
  });
  const dotBtns = mobileDotsEl.querySelectorAll('.mobile-dot-btn');
  dotBtns.forEach((dot, idx) => {
    dot.classList.toggle('is-active', idx === activeIndex);
  });
  const hint = document.getElementById('mobile-swipe-hint');
  if (hint && experience?.stops) {
    const nextStop = experience.stops[activeIndex + 1];
    hint.textContent = nextStop ? `Swipe ↑ · ${nextStop.navLabel}` : 'Tap RSVP or Archive';
  }

  const captionEl = document.getElementById('stage-caption');
  const applyText = () => {
    document.getElementById('caption-eyebrow').textContent = stop.eyebrow;
    document.getElementById('caption-title').textContent = stop.title;
    document.getElementById('caption-meta').textContent = stop.meta;

    const actionsEl = document.getElementById('caption-actions');
    actionsEl.innerHTML = '';
    (stop.actions || []).forEach((action) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `caption-btn${action.solid ? ' is-solid' : ''}`;
      btn.textContent = action.label === 'Event Details' ? 'Details' : action.label;
      btn.addEventListener('click', () => handleAction(action));
      actionsEl.appendChild(btn);
    });
    captionEl.classList.remove('is-swapping');
  };

  if (captionSwapTimer) clearTimeout(captionSwapTimer);
  if (!captionEl.querySelector('#caption-title')?.textContent) {
    applyText();
    return;
  }

  captionEl.classList.add('is-swapping');
  captionSwapTimer = setTimeout(applyText, 160);
}

function renderCrest() {
  const crestEl = document.getElementById('entry-crest');
  const customUrl = SITE_CONFIG.customArtwork?.monogram;

  const renderFallback = () => {
    crestEl.innerHTML = `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" stroke="#c89d4c" stroke-width="1.6" />
        <text x="50" y="57" text-anchor="middle" fill="#c89d4c" font-family="Cormorant Garamond, Georgia, serif" font-size="24" font-weight="600">${SITE_CONFIG.couple.monogram}</text>
      </svg>
    `;
  };

  if (!customUrl) {
    renderFallback();
    return;
  }

  const probe = new Image();
  probe.onload = () => {
    crestEl.innerHTML = `<img src="${customUrl}" alt="${SITE_CONFIG.couple.monogram} crest" decoding="async" />`;
  };
  probe.onerror = renderFallback;
  probe.src = customUrl;
}

function setupAmbientAudio() {
  const muteBtn = document.getElementById('mute-btn');
  const labelEl = document.getElementById('music-btn-label');

  if (SITE_CONFIG.music?.youtubeVideoId) {
    const mountEl = document.getElementById('yt-player-mount');
    muteBtn.hidden = false;
    muteBtn.title = `${SITE_CONFIG.music.title} — ${SITE_CONFIG.music.artist}`;

    const setPlayingUi = (playing) => {
      muteBtn.classList.toggle('is-playing', playing);
      if (labelEl) labelEl.textContent = playing ? 'Playing' : 'Music';
      muteBtn.setAttribute(
        'aria-label',
        playing
          ? `Pause ${SITE_CONFIG.music.title}`
          : `Play ${SITE_CONFIG.music.title}`,
      );
    };

    let ytFailed = false;
    const ytController = createYouTubeAudioController({
      videoId: SITE_CONFIG.music.youtubeVideoId,
      mountEl,
      onStateChange: ({ isPlaying }) => setPlayingUi(isPlaying),
      onError: () => {
        ytFailed = true;
        setPlayingUi(false);
        if (labelEl) labelEl.textContent = 'YT';
      },
    });

    muteBtn.addEventListener('click', () => {
      if (ytFailed && SITE_CONFIG.music.youtubeUrl) {
        window.open(SITE_CONFIG.music.youtubeUrl, '_blank', 'noopener,noreferrer');
        return;
      }
      ytController.toggle();
    });

    return ytController;
  }

  if (!SITE_CONFIG.ambientAudioUrl) return null;
  const audio = new Audio(SITE_CONFIG.ambientAudioUrl);
  audio.loop = true;
  muteBtn.hidden = false;
  let playing = false;

  muteBtn.addEventListener('click', async () => {
    if (!playing) {
      try {
        await audio.play();
        playing = true;
        muteBtn.classList.add('is-playing');
        if (labelEl) labelEl.textContent = 'Playing';
      } catch {
        playing = false;
      }
    } else {
      audio.pause();
      playing = false;
      muteBtn.classList.remove('is-playing');
      if (labelEl) labelEl.textContent = 'Music';
    }
  });

  return {
    play: async () => {
      try {
        await audio.play();
        playing = true;
        muteBtn.classList.add('is-playing');
        if (labelEl) labelEl.textContent = 'Playing';
      } catch {
        // Blocked until user interaction
      }
    },
  };
}

import './styles/tokens.css';
import './styles/main.css';
import './styles/modals.css';

import { SITE_CONFIG } from './config/site.js';
import { EVENTS, SCENIC_ATMOSPHERES } from './data/events.js';
import { initThreeExperience } from './three/engine.js';
import { isModalOpen } from './ui/modalShell.js';
import { openEventModal, openScheduleModal } from './ui/eventModal.js';
import { openRsvpModal } from './ui/rsvpModal.js';
import { openArchiveModal } from './ui/archiveModal.js';
import { renderFallbackView } from './ui/fallbackView.js';
import { createYouTubeAudioController } from './utils/youtubeAudio.js';

const isArchiveMode = SITE_CONFIG.mode === 'archive';

// Populate Entry & HUD text from central config
document.getElementById('entry-invocation').textContent = SITE_CONFIG.couple.invocation;
document.getElementById('entry-names').textContent =
  `${SITE_CONFIG.couple.partnerOne} & ${SITE_CONFIG.couple.partnerTwo}`;
document.getElementById('entry-tagline').textContent = isArchiveMode
  ? SITE_CONFIG.couple.archiveHeadline
  : SITE_CONFIG.couple.tagline;
document.getElementById('entry-dates').textContent = isArchiveMode
  ? SITE_CONFIG.couple.archiveSubline
  : SITE_CONFIG.couple.dateSummary;
document.getElementById('hud-monogram').textContent = SITE_CONFIG.couple.monogram;

renderCrest();
const musicController = setupAmbientAudio();

const entryEl = document.getElementById('entry');
const hudEl = document.getElementById('hud');
const navEl = document.getElementById('scene-nav');
const progressFill = document.getElementById('progress-fill');
const scrollCue = document.getElementById('scroll-cue');

const entryArchiveBtn = document.getElementById('entry-archive-btn');
if (isArchiveMode) {
  entryArchiveBtn.hidden = false;
  entryArchiveBtn.addEventListener('click', openArchiveModal);
}

function handleAction(action) {
  if (!action) return;
  if (action.type === 'event') {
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
document.getElementById('hud-archive-btn').addEventListener('click', () => {
  handleAction({ type: 'archive' });
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let experience = null;
let captionSwapTimer = null;

try {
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
    onSignAction: handleAction,
    isModalOpen,
  });

  buildSceneNav(experience.stops);
} catch (err) {
  console.warn('WebGL unavailable, using accessible 2D view:', err);
  renderFallbackView({ onOpenRsvp: openRsvpModal, onOpenArchive: openArchiveModal });
}

if (experience) {
  document.getElementById('enter-btn').addEventListener('click', () => {
    entryEl.classList.add('is-hidden');
    hudEl.hidden = false;
    experience.setScrollEnabled(true);
    musicController?.play();
    if (isArchiveMode) {
      const archiveIdx = experience.stops.findIndex((s) => s.id === 'archive');
      if (archiveIdx > 0) experience.jumpToStop(archiveIdx);
    }
  });

  document.getElementById('exit-btn').addEventListener('click', () => {
    entryEl.classList.remove('is-hidden');
    hudEl.hidden = true;
    experience.setScrollEnabled(false);
  });

  document.getElementById('hud-logo').addEventListener('click', () => {
    experience.jumpToStop(0);
  });
}

function buildSceneNav(stops) {
  navEl.innerHTML = '';
  stops.forEach((stop, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `scene-nav-btn ${index === 0 ? 'is-active' : ''}`;
    btn.setAttribute('aria-label', `Jump to ${stop.navLabel}`);
    btn.innerHTML = `
      <span class="scene-nav-label">${stop.navLabel}</span>
      <span class="scene-nav-dot"></span>
    `;
    btn.addEventListener('click', () => experience.jumpToStop(index));
    navEl.appendChild(btn);
  });
}

function updateCaptionAndNav(activeIndex, stop) {
  if (!stop) return;
  Array.from(navEl.children).forEach((child, idx) => {
    child.classList.toggle('is-active', idx === activeIndex);
  });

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
      btn.className = `caption-btn ${action.solid ? 'is-solid' : ''}`;
      btn.textContent = action.label;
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
  captionSwapTimer = setTimeout(applyText, 180);
}

function renderCrest() {
  const crestEl = document.getElementById('entry-crest');
  const customUrl = SITE_CONFIG.customArtwork?.monogram;

  const renderSvgFallback = () => {
    crestEl.innerHTML = `
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="44" fill="none" stroke="#e5c377" stroke-width="1.5" stroke-opacity="0.7" />
        <circle cx="50" cy="50" r="38" fill="none" stroke="#e5c377" stroke-width="0.75" stroke-dasharray="3 3" stroke-opacity="0.55" />
        <text x="50" y="57" text-anchor="middle" fill="#e5c377" font-family="Cormorant Garamond, Georgia, serif" font-size="25" font-weight="600">${SITE_CONFIG.couple.monogram}</text>
      </svg>
    `;
  };

  if (!customUrl) {
    renderSvgFallback();
    return;
  }

  const probe = new Image();
  probe.onload = () => {
    crestEl.innerHTML = `<img src="${customUrl}" alt="${SITE_CONFIG.couple.monogram} crest" />`;
  };
  probe.onerror = renderSvgFallback;
  probe.src = customUrl;
}

function setupAmbientAudio() {
  const muteBtn = document.getElementById('mute-btn');
  const labelEl = document.getElementById('music-btn-label');

  // Prefer official YouTube IFrame Player API when configured
  if (SITE_CONFIG.music?.youtubeVideoId) {
    const mountEl = document.getElementById('yt-player-mount');
    muteBtn.hidden = false;
    muteBtn.title = `${SITE_CONFIG.music.title} — ${SITE_CONFIG.music.artist}`;

    const setPlayingUi = (playing) => {
      muteBtn.classList.toggle('is-playing', playing);
      if (labelEl) {
        labelEl.textContent = playing ? 'Playing' : 'Play Music';
      }
      muteBtn.setAttribute(
        'aria-label',
        playing
          ? `Pause ${SITE_CONFIG.music.title} by ${SITE_CONFIG.music.artist}`
          : `Play ${SITE_CONFIG.music.title} by ${SITE_CONFIG.music.artist}`,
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
        if (labelEl) labelEl.textContent = 'Listen on YT';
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

  // Optional direct MP3 fallback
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
      if (labelEl) labelEl.textContent = 'Play Music';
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
        // Autoplay blocked until user clicks button
      }
    },
  };
}

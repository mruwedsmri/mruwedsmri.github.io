import { SITE_CONFIG } from '../config/site.js';
import { EVENTS } from '../data/events.js';
import { downloadEventIcs } from '../utils/calendar.js';
import { closeModal, openModal } from './modalShell.js';

export function openEventModal(eventId, { onOpenRsvp } = {}) {
  const event = EVENTS.find((e) => e.id === eventId);
  if (!event) return;

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <p class="modal-lead">${event.description}</p>

    <div class="detail-grid">
      <div class="detail-box">
        <strong>When</strong>
        <p>${event.dateDisplay}<br>${event.timeDisplay} · ${event.mealDisplay}</p>
      </div>
      <div class="detail-box">
        <strong>Where</strong>
        <p>${event.venueName}<br>${event.city}, Maharashtra</p>
      </div>
      ${
        event.baraatDisplay
          ? `
        <div class="detail-box" style="grid-column: 1 / -1;">
          <strong>Baraat Procession</strong>
          <p>Groom’s Barat starts at 9:30 am from Nirvana Residency.</p>
        </div>
      `
          : ''
      }
      <div class="detail-box" style="grid-column: 1 / -1;">
        <strong>Dress Code · ${event.dressCode}</strong>
        <p>${event.dressNote}</p>
        <div class="swatch-row">
          ${event.palette
            .map((hex) => `<span class="swatch-dot" style="background:${hex}" title="${hex}"></span>`)
            .join('')}
        </div>
      </div>
      ${
        event.coupleLook
          ? `
        <div class="detail-box" style="grid-column: 1 / -1;">
          <strong>What We’re Wearing</strong>
          <p>${event.coupleLook}</p>
        </div>
      `
          : ''
      }
    </div>

    <div class="modal-actions">
      <a class="btn-sindoor modal-link-btn" href="${event.mapsUrl}" target="_blank" rel="noopener noreferrer">
        Get Directions
      </a>
      <button type="button" class="btn-outline-gold" data-action="ics">
        Add to Calendar
      </button>
      ${
        SITE_CONFIG.mode === 'invite' && onOpenRsvp
          ? '<button type="button" class="btn-outline-gold" data-action="rsvp">RSVP</button>'
          : ''
      }
    </div>
  `;

  wrapper.querySelector('[data-action="ics"]').addEventListener('click', () => {
    downloadEventIcs(event);
  });

  const rsvpBtn = wrapper.querySelector('[data-action="rsvp"]');
  if (rsvpBtn && onOpenRsvp) {
    rsvpBtn.addEventListener('click', () => {
      closeModal();
      onOpenRsvp();
    });
  }

  openModal({
    eyebrow: event.eyebrow,
    title: event.title,
    contentEl: wrapper,
  });
}

export function openScheduleModal({ onOpenRsvp, onOpenArchive } = {}) {
  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <p class="modal-lead">All three celebrations across Nagpur &amp; Mumbai at a glance.</p>
    <div class="schedule-list">
      ${EVENTS.map(
        (ev) => `
        <article class="schedule-item">
          <div>
            <p class="eyebrow eyebrow-sindoor">${ev.eyebrow}</p>
            <h3>${ev.title}</h3>
            ${ev.baraatDisplay ? `<p><strong>${ev.baraatDisplay}</strong></p>` : ''}
            <p>${ev.dateDisplay} · ${ev.timeDisplay} · ${ev.mealDisplay}</p>
            <p>${ev.venueAddress}</p>
          </div>
          <div class="schedule-item-actions">
            <a class="chip-btn modal-link-btn" href="${ev.mapsUrl}" target="_blank" rel="noopener noreferrer">Map</a>
            <button type="button" class="chip-btn" data-ics="${ev.id}">Calendar</button>
          </div>
        </article>
      `,
      ).join('')}
    </div>
    <div class="modal-actions">
      ${
        SITE_CONFIG.mode === 'invite' && onOpenRsvp
          ? '<button type="button" class="btn-sindoor" data-action="rsvp">RSVP Now</button>'
          : ''
      }
      ${
        onOpenArchive
          ? '<button type="button" class="btn-outline-gold" data-action="archive">Photo Archive</button>'
          : ''
      }
    </div>
  `;

  wrapper.querySelectorAll('[data-ics]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = EVENTS.find((e) => e.id === btn.dataset.ics);
      if (target) downloadEventIcs(target);
    });
  });

  wrapper.querySelector('[data-action="rsvp"]')?.addEventListener('click', () => {
    closeModal();
    onOpenRsvp?.();
  });

  wrapper.querySelector('[data-action="archive"]')?.addEventListener('click', () => {
    closeModal();
    onOpenArchive?.();
  });

  openModal({
    eyebrow: SITE_CONFIG.couple.dateSummary,
    title: 'Celebration Schedule',
    contentEl: wrapper,
  });
}

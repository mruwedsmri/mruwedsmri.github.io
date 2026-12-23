import { SITE_CONFIG } from '../config/site.js';
import { EVENTS } from '../data/events.js';
import { downloadEventIcs } from '../utils/calendar.js';

/**
 * Heirloom Pichwai zero-WebGL fallback view when `prefers-reduced-motion`
 * is enabled or WebGL is unavailable. Uses custom gold filament scrollbar.
 */
export function renderFallbackView({ onOpenRsvp, onOpenArchive }) {
  const root = document.getElementById('fallback-view');
  const entry = document.getElementById('entry');
  if (entry) entry.hidden = true;

  root.hidden = false;
  root.innerHTML = `
    <div class="fallback-inner">
      <header class="fallback-header">
        <p class="entry-invocation">${SITE_CONFIG.couple.invocation}</p>
        <h1 class="entry-names">${SITE_CONFIG.couple.partnerOne} &amp; ${SITE_CONFIG.couple.partnerTwo}</h1>
        <p class="entry-tagline">${SITE_CONFIG.couple.tagline}</p>
        <p class="entry-dates">${SITE_CONFIG.couple.dateSummary}</p>
        <div class="entry-actions">
          ${
            SITE_CONFIG.mode === 'invite'
              ? '<button id="fb-rsvp" class="btn-sindoor" type="button">RSVP Now</button>'
              : ''
          }
          <button id="fb-archive" class="btn-outline-gold" type="button">Photo Archive</button>
        </div>
      </header>

      <section class="fallback-grid" aria-label="Wedding Celebrations">
        ${EVENTS.map(
          (ev) => `
          <article class="fallback-card">
            <span class="caption-eyebrow">${ev.eyebrow}</span>
            <h3>${ev.title}</h3>
            <p class="caption-meta">${ev.dateDisplay} · ${ev.timeDisplay}<br>${ev.mealDisplay}</p>
            ${
              Array.isArray(ev.subEvents) && ev.subEvents.length > 0
                ? `<ul class="ceremony-timeline">${ev.subEvents
                    .map((item) => `<li><strong>${item.label}</strong>, ${item.time}, ${item.venue}</li>`)
                    .join('')}</ul>`
                : `<p class="caption-meta">${ev.venueAddress}</p>`
            }
            <div class="caption-actions">
              <a class="caption-btn modal-link-btn" href="${ev.mapsUrl}" target="_blank" rel="noopener noreferrer">Directions</a>
              <button class="caption-btn" type="button" data-fb-ics="${ev.id}">Calendar</button>
            </div>
          </article>
        `,
        ).join('')}
      </section>
    </div>
  `;

  root.querySelector('#fb-rsvp')?.addEventListener('click', onOpenRsvp);
  root.querySelector('#fb-archive')?.addEventListener('click', onOpenArchive);
  root.querySelectorAll('[data-fb-ics]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = EVENTS.find((e) => e.id === btn.dataset.fbIcs);
      if (target) downloadEventIcs(target);
    });
  });
}

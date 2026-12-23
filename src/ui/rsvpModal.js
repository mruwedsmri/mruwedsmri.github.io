import { SITE_CONFIG } from '../config/site.js';
import { EVENTS } from '../data/events.js';
import { openModal } from './modalShell.js';

/**
 * Custom RSVP modal wired directly to Google Apps Script (doPost) using
 * `Content-Type: text/plain;charset=utf-8` to bypass CORS preflight cleanly.
 */
export function openRsvpModal() {
  const attendance = {
    sangeet: true,
    wedding: true,
    reception: true,
  };

  const wrapper = document.createElement('div');
  wrapper.innerHTML = `
    <p class="modal-eyebrow">Kindly Reply</p>
    <h2 class="modal-title">RSVP · ${SITE_CONFIG.couple.partnerOne} &amp; ${SITE_CONFIG.couple.partnerTwo}</h2>
    <p class="modal-lead">
      ${
        SITE_CONFIG.mode === 'archive'
          ? 'RSVPs are now closed—thank you for celebrating with us!'
          : 'Let us know which celebrations in Nagpur &amp; Mumbai you will join.'
      }
    </p>
  `;

  if (SITE_CONFIG.mode === 'archive') {
    openModal({ contentEl: wrapper, variantClass: 'modal-parchment' });
    return;
  }

  const form = document.createElement('form');
  form.className = 'rsvp-form';
  form.innerHTML = `
    <div class="rsvp-row-2">
      <div class="field-group">
        <label for="rsvp-name">Full Name *</label>
        <input id="rsvp-name" name="fullName" type="text" required maxlength="100" placeholder="e.g. Aarav Sharma" />
      </div>
      <div class="field-group">
        <label for="rsvp-contact">Phone or Email *</label>
        <input id="rsvp-contact" name="contact" type="text" required maxlength="120" placeholder="+91 98... or email" />
      </div>
    </div>

    <div class="field-group">
      <label for="rsvp-guests">Total Guests in Your Party</label>
      <select id="rsvp-guests" name="guestCount">
        <option value="1">1 Guest (Just me)</option>
        <option value="2" selected>2 Guests</option>
        <option value="3">3 Guests</option>
        <option value="4">4 Guests</option>
        <option value="5">5+ Guests (Family)</option>
      </select>
    </div>

    <div class="rsvp-events-box">
      ${EVENTS.map(
        (ev) => `
        <div class="rsvp-event-row">
          <div class="rsvp-event-meta">
            <strong>${ev.title}</strong>
            <span>${ev.dateDisplay} · ${ev.timeDisplay} · ${ev.city}</span>
          </div>
          <div class="pill-toggle" role="group" aria-label="Attending ${ev.title}">
            <button type="button" class="is-selected" data-event="${ev.id}" data-val="yes">Yes</button>
            <button type="button" data-event="${ev.id}" data-val="no">No</button>
          </div>
        </div>
      `,
      ).join('')}
    </div>

    <div class="field-group">
      <label for="rsvp-notes">Dietary Preferences, Travel Info or Wishes</label>
      <textarea id="rsvp-notes" name="notes" rows="2" maxlength="500" placeholder="Jain / vegetarian preferences, arrival dates, or a note for us..."></textarea>
    </div>

    <!-- Honeypot field for bot filtering -->
    <div class="honeypot-field" aria-hidden="true">
      <label for="rsvp-website">Website</label>
      <input id="rsvp-website" name="website" type="text" tabindex="-1" autocomplete="off" />
    </div>

    <div id="rsvp-status" class="rsvp-status" hidden></div>

    <button id="rsvp-submit" class="btn-maroon" type="submit">Send RSVP</button>
  `;

  form.querySelectorAll('.pill-toggle button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const { event: evId, val } = btn.dataset;
      attendance[evId] = val === 'yes';
      const siblings = btn.parentElement.querySelectorAll('button');
      siblings.forEach((b) => b.classList.remove('is-selected'));
      btn.classList.add('is-selected');
    });
  });

  const statusEl = form.querySelector('#rsvp-status');
  const submitBtn = form.querySelector('#rsvp-submit');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData(form);
    const fullName = String(formData.get('fullName') || '').trim();
    const contact = String(formData.get('contact') || '').trim();

    if (!fullName || !contact) {
      showStatus(statusEl, 'Please share your name and phone/email so we can coordinate.', true);
      return;
    }

    const payload = {
      fullName,
      contact,
      guestCount: Number(formData.get('guestCount') || 1),
      sangeet: attendance.sangeet,
      wedding: attendance.wedding,
      reception: attendance.reception,
      notes: String(formData.get('notes') || '').trim(),
      website: String(formData.get('website') || '').trim(),
    };

    if (!SITE_CONFIG.appsScriptUrl) {
      showStatus(
        statusEl,
        `Preview mode: RSVP captured locally for ${fullName}. Deploy apps-script/Code.gs and paste its URL into src/config/site.js to save directly to Google Sheets.`,
        false,
      );
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending...';
    statusEl.hidden = true;

    try {
      const res = await fetch(SITE_CONFIG.appsScriptUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
      });
      const result = await res.json();
      if (!res.ok || result.ok === false) {
        throw new Error(result.error || 'Submission failed');
      }
      showStatus(
        statusEl,
        `Thank you, ${fullName}! Your RSVP has been recorded. We cannot wait to celebrate with you.`,
        false,
      );
      form.reset();
      resetAttendance();
    } catch {
      showStatus(
        statusEl,
        'Could not reach the RSVP sheet right now. Please try again in a moment.',
        true,
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = 'Send RSVP';
    }
  });

  function resetAttendance() {
    EVENTS.forEach((ev) => {
      attendance[ev.id] = true;
    });
    form.querySelectorAll('.pill-toggle button').forEach((btn) => {
      btn.classList.toggle('is-selected', btn.dataset.val === 'yes');
    });
  }

  wrapper.appendChild(form);
  openModal({ contentEl: wrapper, variantClass: 'modal-parchment' });
}

function showStatus(el, message, isError) {
  el.hidden = false;
  el.className = `rsvp-status ${isError ? 'is-error' : 'is-success'}`;
  el.textContent = message;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

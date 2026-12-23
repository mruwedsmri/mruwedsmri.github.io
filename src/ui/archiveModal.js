import { SITE_CONFIG } from '../config/site.js';
import archiveData from '../data/archive.json';
import { openModal } from './modalShell.js';

const FILTER_TABS = [
  { id: 'all', label: 'All Moments' },
  { id: 'sangeet', label: 'Sangeet & Ring' },
  { id: 'wedding', label: 'Wedding' },
  { id: 'reception', label: 'Mumbai Reception' },
];

export function openArchiveModal() {
  const photos = Array.isArray(archiveData.photos) ? archiveData.photos : [];
  let activeFilter = 'all';
  let lightboxIndex = -1;

  const wrapper = document.createElement('div');

  function render() {
    const filtered =
      activeFilter === 'all' ? photos : photos.filter((p) => p.event === activeFilter);

    if (lightboxIndex >= 0 && filtered[lightboxIndex]) {
      const current = filtered[lightboxIndex];
      wrapper.innerHTML = `
        <div class="lightbox-frame">
          <img src="${current.src}" alt="${escapeHtml(current.caption || 'Wedding photograph')}" />
          <p class="modal-lead" style="margin:0;">${escapeHtml(current.caption || '')}</p>
          <div class="lightbox-controls">
            <button type="button" class="chip-btn" data-lb="prev">← Prev</button>
            <button type="button" class="chip-btn" data-lb="back">All Photos</button>
            <button type="button" class="chip-btn" data-lb="next">Next →</button>
          </div>
        </div>
      `;

      wrapper.querySelector('[data-lb="back"]').addEventListener('click', () => {
        lightboxIndex = -1;
        render();
      });
      wrapper.querySelector('[data-lb="prev"]').addEventListener('click', () => {
        lightboxIndex = (lightboxIndex - 1 + filtered.length) % filtered.length;
        render();
      });
      wrapper.querySelector('[data-lb="next"]').addEventListener('click', () => {
        lightboxIndex = (lightboxIndex + 1) % filtered.length;
        render();
      });
      return;
    }

    wrapper.innerHTML = `
      <p class="modal-lead">
        ${
          photos.length > 0
            ? `Highlights from Nagpur &amp; Mumbai${
                archiveData.photographerCredit
                  ? ` · Photography by ${escapeHtml(archiveData.photographerCredit)}`
                  : ''
              }.`
            : 'Our photographers will deliver galleries shortly after February &amp; March 2027. Bookmark this link—it becomes our living wedding album.'
        }
      </p>

      ${
        photos.length > 0
          ? `
        <div class="archive-filters">
          ${FILTER_TABS.map(
            (tab) => `
            <button
              type="button"
              class="filter-tab ${tab.id === activeFilter ? 'is-active' : ''}"
              data-filter="${tab.id}"
            >${tab.label}</button>
          `,
          ).join('')}
        </div>

        ${
          filtered.length > 0
            ? `
          <div class="archive-grid">
            ${filtered
              .map(
                (photo, idx) => `
              <button type="button" class="archive-photo-btn" data-photo-idx="${idx}" aria-label="View photo">
                <img src="${photo.src}" loading="lazy" alt="${escapeHtml(photo.caption || 'Wedding moment')}" />
              </button>
            `,
              )
              .join('')}
          </div>
        `
            : '<div class="archive-empty"><p style="margin:0;">No photos added for this ceremony yet.</p></div>'
        }
      `
          : `
        <div class="archive-empty">
          <p class="eyebrow eyebrow-sindoor" style="margin-bottom:0.4rem;">Coming After March 7, 2027</p>
          <p style="margin:0; font-size:0.88rem; color:var(--ink-muted);">
            Once Sangeet, Wedding, and Mumbai Reception photographs arrive, curated highlights and full-resolution album links will appear right here.
          </p>
        </div>
      `
      }

      ${
        SITE_CONFIG.fullAlbumUrl
          ? `
        <div class="modal-actions">
          <a class="btn-sindoor modal-link-btn" href="${SITE_CONFIG.fullAlbumUrl}" target="_blank" rel="noopener noreferrer">
            Open Full-Resolution Album
          </a>
        </div>
      `
          : ''
      }
    `;

    wrapper.querySelectorAll('[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.dataset.filter;
        lightboxIndex = -1;
        render();
      });
    });

    wrapper.querySelectorAll('[data-photo-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        lightboxIndex = Number(btn.dataset.photoIdx);
        render();
      });
    });
  }

  render();
  openModal({
    eyebrow: 'Wedding Memories',
    title: `${SITE_CONFIG.couple.partnerOne} & ${SITE_CONFIG.couple.partnerTwo} · Archive`,
    contentEl: wrapper,
    wide: photos.length > 0,
  });
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const modalRoot = document.getElementById('modal-root');
const modalBackdrop = document.getElementById('modal-backdrop');
const modalContainer = document.getElementById('modal-container');

let openState = false;

export function isModalOpen() {
  return openState;
}

export function closeModal() {
  openState = false;
  modalRoot.hidden = true;
  document.body.style.overflow = '';
  modalContainer.className = 'modal-container';
  modalContainer.innerHTML = '';
}

/**
 * Opens an Heirloom Pichwai modal sheet with:
 * - fixed rounded shell (overflow: hidden) so the scrollbar never clips corners
 * - sticky header + live 2px antique-gold progress hairline (ideal for phones!)
 * - inner .modal-scroll-body with custom gold filament scrollbar & fade masks
 */
export function openModal({ eyebrow = '', title = '', contentEl, wide = false }) {
  openState = true;
  modalContainer.className = `modal-container${wide ? ' is-wide' : ''}`;
  modalContainer.innerHTML = '';

  const header = document.createElement('header');
  header.className = 'modal-header';

  const textWrap = document.createElement('div');
  textWrap.className = 'modal-header-text';
  if (eyebrow) {
    const ey = document.createElement('p');
    ey.className = 'modal-eyebrow';
    ey.textContent = eyebrow;
    textWrap.appendChild(ey);
  }
  if (title) {
    const h2 = document.createElement('h2');
    h2.className = 'modal-title';
    h2.textContent = title;
    textWrap.appendChild(h2);
  }

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'modal-close';
  closeBtn.setAttribute('aria-label', 'Close dialog');
  closeBtn.innerHTML = `
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  `;
  closeBtn.addEventListener('click', closeModal);

  const track = document.createElement('div');
  track.className = 'modal-scroll-track';
  track.setAttribute('aria-hidden', 'true');
  const fill = document.createElement('div');
  fill.className = 'modal-scroll-fill';
  track.appendChild(fill);

  header.appendChild(textWrap);
  header.appendChild(closeBtn);
  header.appendChild(track);

  const scrollBody = document.createElement('div');
  scrollBody.className = 'modal-scroll-body';
  scrollBody.appendChild(contentEl);

  const syncProgress = () => {
    const max = scrollBody.scrollHeight - scrollBody.clientHeight;
    if (max <= 4) {
      track.style.opacity = '0';
      return;
    }
    track.style.opacity = '1';
    const pct = Math.min(100, Math.max(12, (scrollBody.scrollTop / max) * 100));
    fill.style.width = `${pct.toFixed(1)}%`;
  };

  scrollBody.addEventListener('scroll', syncProgress, { passive: true });
  modalContainer.appendChild(header);
  modalContainer.appendChild(scrollBody);

  document.body.style.overflow = 'hidden';
  modalRoot.hidden = false;
  requestAnimationFrame(syncProgress);
  closeBtn.focus();
}

modalBackdrop.addEventListener('click', closeModal);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && openState) {
    closeModal();
  }
});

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
  modalContainer.className = 'modal-container';
  modalContainer.innerHTML = '';
}

export function openModal({ contentEl, variantClass = 'modal-navy', wide = false }) {
  openState = true;
  modalContainer.className = `modal-container ${variantClass}${wide ? ' is-wide' : ''}`;
  modalContainer.innerHTML = '';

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

  modalContainer.appendChild(closeBtn);
  modalContainer.appendChild(contentEl);
  modalRoot.hidden = false;
  closeBtn.focus();
}

modalBackdrop.addEventListener('click', closeModal);
window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && openState) {
    closeModal();
  }
});

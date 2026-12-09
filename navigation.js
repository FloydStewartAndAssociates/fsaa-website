const menuToggle = document.querySelector('.nav-toggle');
const headerMenu = document.querySelector('#header-menu');
const mobileHeader = matchMedia('(max-width: 820px)');

function setMenuOpen(open) {
  headerMenu.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

menuToggle.hidden = false;
menuToggle.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true');
});
headerMenu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !mobileHeader.matches) return;
  setMenuOpen(false);
  const section = document.getElementById(link.hash.slice(1));
  section?.setAttribute('tabindex', '-1');
  section?.focus({ preventScroll: true });
});
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || menuToggle.getAttribute('aria-expanded') !== 'true') return;
  setMenuOpen(false);
  menuToggle.focus();
});
mobileHeader.addEventListener('change', () => setMenuOpen(false));

(() => {
  const track = document.querySelector('.brand-track');
  const carousel = track.closest('.brand-carousel');
  const slides = [...track.children];
  const previous = carousel.querySelector('.brand-prev');
  const next = carousel.querySelector('.brand-next');
  const indicators = document.querySelector('.brand-dots');
  let current;

  const dots = slides.map((slide, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `Show ${slide.querySelector('strong').textContent}`);
    button.addEventListener('click', () => go(index));
    return button;
  });

  function go(index) {
    const activeLinkHasFocus = slides[current]?.contains(document.activeElement);
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, position) => {
      const offset = (position - current + slides.length) % slides.length;
      slide.dataset.position = offset === 0 ? 'active' :
        offset === 1 ? 'next' : offset === slides.length - 1 ? 'previous' : 'outside';
      slide.inert = offset !== 0;
      dots[position].setAttribute('aria-current', String(offset === 0));
    });
    if (activeLinkHasFocus) track.focus({ preventScroll: true });
  }

  function showInsights() {
    if (location.hash === '#insights') go(slides.findIndex(slide => slide.id === 'insights'));
  }

  previous.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  track.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    go(current + (event.key === 'ArrowRight' ? 1 : -1));
  });

  let touchStart;
  track.addEventListener('touchstart', event => {
    const [touch] = event.touches;
    touchStart = event.touches.length === 1 ? { x: touch.clientX, y: touch.clientY } : undefined;
  }, { passive: true });
  track.addEventListener('touchend', event => {
    if (!touchStart) return;
    const [touch] = event.changedTouches;
    const horizontal = touch.clientX - touchStart.x;
    const vertical = touch.clientY - touchStart.y;
    touchStart = undefined;
    if (Math.abs(horizontal) > Math.max(45, Math.abs(vertical) * 1.5)) go(current + (horizontal < 0 ? 1 : -1));
  }, { passive: true });
  track.addEventListener('touchcancel', () => { touchStart = undefined; }, { passive: true });

  indicators.replaceChildren(...dots);
  carousel.classList.add('is-prism');
  previous.hidden = next.hidden = false;
  go(1);
  showInsights();
  window.addEventListener('hashchange', showInsights);
})();

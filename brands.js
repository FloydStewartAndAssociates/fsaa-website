(() => {
  const track = document.querySelector('.brand-track');
  const slides = [...track.children];
  const previous = document.querySelector('.brand-prev');
  const next = document.querySelector('.brand-next');
  const indicators = document.querySelector('.brand-dots');
  const mobile = matchMedia('(max-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let positions = [];
  let current = 0;

  function sync() {
    const left = track.scrollLeft;
    current = positions.reduce((closest, position, index) =>
      Math.abs(position - left) < Math.abs(positions[closest] - left) ? index : closest, 0);
    slides.forEach((slide, index) => {
      slide.classList.toggle('brand-slide-outside', index < current || index > current + 1);
    });
    previous.disabled = current === 0;
    next.disabled = current === positions.length - 1;
    [...indicators.children].forEach((button, index) => {
      button.setAttribute('aria-current', String(index === current));
    });
  }

  function go(index) {
    track.scrollTo({ left: positions[index], behavior: reduced.matches ? 'instant' : 'smooth' });
  }

  function layout() {
    const maximum = track.scrollWidth - track.clientWidth;
    const last = slides.length - (mobile.matches ? 1 : 2);
    positions = slides.slice(0, last + 1).map(slide =>
      Math.min(maximum, slide.offsetLeft - slides[0].offsetLeft));
    if (indicators.childElementCount !== positions.length) {
      indicators.replaceChildren(...positions.map((_, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', `Show brand ${index + 1}`);
        button.addEventListener('click', () => go(index));
        return button;
      }));
    }
    sync();
  }

  previous.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  track.addEventListener('scroll', sync, { passive: true });
  previous.hidden = next.hidden = false;
  new ResizeObserver(layout).observe(track);
  mobile.addEventListener('change', layout);
  layout();
})();

(() => {
  const intro = document.getElementById('site-intro');
  const emblem = intro.querySelector('.intro-emblem');
  const tie = document.querySelector('.hero-tie-logo');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = 'fsaa-trace-intro-seen';
  const duration = 1850;
  let flight;
  let trigger;
  let originalScroll;

  function hasSeenIntro() {
    try { return sessionStorage.getItem(seenKey) === '1'; }
    catch { return false; }
  }

  function play(button) {
    if (motion.matches || document.querySelector('dialog[open]')) return;

    trigger = button;
    originalScroll = button ? window.scrollY : undefined;
    window.scrollTo({ top: 0, behavior: 'instant' });
    intro.showModal();
    try { sessionStorage.setItem(seenKey, '1'); }
    catch { /* The intro can still play without storage. */ }

    const start = emblem.getBoundingClientRect();
    const target = tie.getBoundingClientRect();
    const x = target.left + (target.width - start.width) / 2 - start.left;
    const y = target.top + (target.height - start.height) / 2 - start.top;
    const from = 'translate(-50%, -50%)';
    flight = emblem.animate([
      { transform: from, offset: 0 },
      { transform: from, offset: .55, easing: 'cubic-bezier(.45, 0, .22, 1)' },
      { transform: `${from} translate(${x}px, ${y}px) scale(${target.width / start.width})` },
    ], { duration, fill: 'forwards' });
    flight.onfinish = () => intro.close();
  }

  intro.addEventListener('close', () => {
    flight?.cancel();
    if (trigger) {
      window.scrollTo({ top: originalScroll, behavior: 'instant' });
      trigger.focus({ preventScroll: true });
    } else {
      const heading = document.getElementById('hero-title');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }
    trigger = undefined;
  });

  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'intro-replay';
  replay.textContent = 'Replay intro';
  replay.hidden = motion.matches;
  replay.addEventListener('click', () => play(replay));
  document.querySelector('.footer-meta').append(replay);
  motion.addEventListener('change', () => {
    replay.hidden = motion.matches;
    if (motion.matches && intro.open) intro.close();
  });
  window.addEventListener('resize', () => {
    if (intro.open) intro.close();
  });

  const mode = new URLSearchParams(location.search).get('intro');
  if (mode === 'replay' || (mode !== 'skip' && !location.hash && !hasSeenIntro())) play();
})();

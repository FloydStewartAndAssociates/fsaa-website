(() => {
  const intro = document.getElementById('site-intro');
  const hero = document.querySelector('.hero');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const seenKey = 'fsaa-trace-intro-seen';
  const duration = 4800;
  let reveal;
  let entranceTimer;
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
    hero.classList.remove('hero-entering');
    hero.classList.add('hero-awaiting-entrance');
    intro.style.setProperty('--intro-duration', `${duration}ms`);
    hero.style.setProperty('--intro-duration', `${duration}ms`);
    intro.showModal();
    intro.dispatchEvent(new Event('lapel-reveal'));
    try { sessionStorage.setItem(seenKey, '1'); }
    catch { /* The intro can still play without storage. */ }

    reveal = intro.animate([
      { opacity: 1 },
      { opacity: 1, offset: .69 },
      { opacity: 0 },
    ], { duration, easing: 'linear', fill: 'forwards' });
    entranceTimer = setTimeout(enterHero, duration - 540);
    reveal.onfinish = () => intro.close();
  }

  function enterHero() {
    hero.classList.remove('hero-awaiting-entrance');
    if (!motion.matches) hero.classList.add('hero-entering');
  }

  intro.addEventListener('close', () => {
    reveal?.cancel();
    reveal = undefined;
    clearTimeout(entranceTimer);
    if (hero.classList.contains('hero-awaiting-entrance')) enterHero();
    if (trigger) {
      window.scrollTo({ top: originalScroll, behavior: 'instant' });
      trigger.focus({ preventScroll: true });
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
  else if (!motion.matches && !location.hash) hero.classList.add('hero-entering');
})();

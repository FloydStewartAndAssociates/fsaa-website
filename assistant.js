(() => {
  const get = id => document.getElementById('ask' + (id ? '-' + id : ''));
  const dialog = get();
  const chat = get('chat');
  const feedback = get('feedback');
  const review = get('review');
  const log = chat.querySelector('[role=log]');
  const input = chat.querySelector('input');
  const answer = feedback.querySelector('textarea');
  const questions = [
    'What is the main business challenge or opportunity you are exploring?',
    'What makes it hard to show your work, experience or potential?',
    'What frustrates you most when ordering food online?'
  ];
  const links = {
    about: ['About FSaA', '#about'],
    brands: ['Explore our brands', '#brands'],
    contact: ['Contact the team', '#contact'],
    work: ['Work Patterns', 'https://floydstewartandassociates.github.io/work-patterns/'],
    food: ['Everyday Food Study', 'https://floydstewartandassociates.github.io/everyday-food-study/'],
    ziame: ['Visit Ziame Stewart', 'https://ziamestewart.com/']
  };
  const topics = {
    about: ['fsaa floyd stewart associates company about services business transformation development opportunities offer mission', document.querySelector('#about .about-intro').textContent, ['about']],
    brands: ['brands portfolio initiatives projects explore list companies brand', 'Explore Work Patterns, Everyday Food Study and Ziame Stewart. Streaming & media and Floyd & entrepreneurship are coming soon.', ['work','food','ziame','brands']],
    quiz: ['quiz quizzes study studies survey surveys research participate questionnaire take', 'Which study would you like to explore?', ['work','food']],
    work: ['work patterns work patterns productivity workplace jobs remote office hybrid people places', 'Work Patterns explores people, places and productivity.', ['work']],
    food: ['everyday food food choices ordering meals eating delivery online habits', 'Everyday Food Study explores everyday food choices and experiences.', ['food']],
    ziame: ['ziame ziame music singer performances performance artist', 'Ziame Stewart is our music and performance brand.', ['ziame']],
    contact: ['contact contact team email mail address phone speak human talk reach enquiry enquiries collaborate partnership support', 'Use the contact form to prepare an enquiry. You can review the draft in your email app before sending.', ['contact']],
    soon: ['streaming media entrepreneurship coming soon launch', 'Streaming & media and Floyd & entrepreneurship are coming soon. No launch dates have been announced here.', ['brands']],
    hello: ['hi hello hey help start', 'I can help you find a brand, choose a study or reach the team.', ['brands','contact']],
    unknown: ['', 'I couldn’t find a clear answer on the FSaA site. The team can help with more specific questions.', ['contact']]
  };

  // Nearest-centroid text classifier. Fit once from the labelled vocabulary above.
  const words = text => text.toLowerCase().match(/[a-z]+/g) || [];
  function vector(text) {
    const counts = new Map();
    for (const word of words(text)) counts.set(word, (counts.get(word) || 0) + 1);
    const norm = Math.hypot(...counts.values());
    return [...counts].map(([word,count]) => [word, count / norm]);
  }
  const model = Object.entries(topics).map(([name,[examples]]) => [name,new Map(vector(examples))]);
  function classify(text) {
    const query = vector(text);
    const scores = model.map(([name, weights]) => ({
      name, score: query.reduce((sum,[word,value]) => sum + value * (weights.get(word) || 0), 0)
    })).sort((a,b) => b.score - a.score);
    return scores[0].score > 0.07 && scores[0].score > scores[1].score ? scores[0].name : 'unknown';
  }

  function message(text, destinations) {
    const bubble = document.createElement('div');
    bubble.textContent = text;
    if (!destinations) bubble.className = 'user';
    for (const key of destinations || []) {
      const link = document.createElement('a');
      const [label, url] = links[key];
      link.textContent = label + ' →';
      link.href = url;
      if (url.startsWith('#')) link.onclick = () => dialog.close();
      bubble.append(link);
    }
    log.append(bubble);
    get('scroll').scrollTop = get('scroll').scrollHeight;
  }
  function respond(text, topic) {
    message(text);
    const [,reply, destinations] = topics[topic];
    message(reply, destinations);
  }
  get('options').querySelectorAll('button').forEach(button => {
    button.onclick = () => respond(button.textContent, button.dataset.topic);
  });
  get('form').onsubmit = event => {
    event.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    respond(text, classify(text));
    input.value = '';
    input.focus();
  };

  let step = 0;
  const answers = [];
  function showChat() {
    feedback.hidden = true;
    chat.hidden = false;
    get('start').textContent = answers.length ? 'Resume optional questions' : 'Answer 3 optional questions';
    get('start').focus();
  }
  function showQuestion() {
    chat.hidden = true;
    feedback.hidden = false;
    get('progress').textContent = 'Optional feedback · ' + (step + 1) + ' of 3';
    [...get('steps').children].forEach((bar,i) => bar.classList.toggle('filled', i <= step));
    get('question').textContent = questions[step];
    answer.value = answers[step] || '';
    get('next').textContent = step === 2 ? 'Finish' : 'Next →';
    feedback.scrollTop = 0;
    get('question').focus();
  }
  function clearFeedback() {
    review.hidden = true;
    get('summary').replaceChildren();
    answers.length = 0;
    answer.value = '';
    step = 0;
  }
  function advance(skip) {
    answers[step] = skip ? '' : answer.value;
    if (++step < questions.length) return showQuestion();
    if (!answers.some(value => value.trim())) {
      clearFeedback();
      showChat();
      return;
    }
    answer.value = '';
    feedback.hidden = true;
    review.hidden = false;
    answers.forEach((value, i) => {
      if (!value.trim()) return;
      const heading = document.createElement('strong');
      const body = document.createElement('p');
      heading.textContent = questions[i];
      body.textContent = value;
      get('summary').append(heading, body);
    });
    review.querySelector('h2').focus();
  }
  get('draft').onclick = () => {
    const body = answers.map((value, i) => value.trim() ? questions[i] + '\n' + value : '').filter(Boolean).join('\n\n');
    window.location.href = 'mailto:' + marketingInbox + '?subject=FSaA%20feedback&body=' + encodeURIComponent(body);
  };
  get('discard').onclick = () => { clearFeedback(); showChat(); };
  get('next').onclick = () => advance(false);
  get('skip').onclick = () => advance(true);
  get('back').onclick = () => { answers[step] = answer.value; showChat(); };
  get('end').onclick = () => { clearFeedback(); showChat(); };
  get('start').onclick = showQuestion;
  get('close').onclick = () => dialog.close();
  dialog.onclose = () => {
    clearFeedback();
    log.replaceChildren();
    input.value = '';
    feedback.hidden = true;
    chat.hidden = false;
    get('start').textContent = 'Answer 3 optional questions';
  };
  function fitKeyboard() {
    const viewport = window.visualViewport;
    if (!viewport || !dialog.open) return;
    dialog.style.setProperty('--visible', viewport.height + 'px');
    dialog.style.setProperty('--keyboard', Math.max(0, innerHeight - viewport.height - viewport.offsetTop) + 'px');
  }
  window.visualViewport?.addEventListener('resize', fitKeyboard);
  window.visualViewport?.addEventListener('scroll', fitKeyboard);
  function openAssistant() {
    dialog.showModal();
    fitKeyboard();
    get('scroll').scrollTop = 0;
    chat.querySelector('h2').focus();
  }
  get('launch').hidden = false;
  get('launch').onclick = openAssistant;
  const welcome = get('welcome');
  const intro = document.getElementById('site-intro');
  const seenKey = 'fsaa-welcome-seen';
  let welcomeTimer;
  function dismissWelcome() {
    window.removeEventListener('scroll', dismissWelcome);
    clearTimeout(welcomeTimer);
    welcome.hidden = true;
    try { sessionStorage.setItem(seenKey, '1'); } catch { /* Storage is optional. */ }
  }
  const hero = document.querySelector('.hero');
  const launcher = get('launch');
  function placeLauncher() {
    // On tall phones the next section is already visible behind the launcher.
    const offset = window.scrollY < 1 ? window.innerHeight - hero.getBoundingClientRect().bottom + 10 : 0;
    launcher.style.setProperty('--ask-offset', Math.max(0, offset) + 'px');
  }
  placeLauncher();
  new ResizeObserver(placeLauncher).observe(hero);
  window.addEventListener('resize', placeLauncher);
  window.addEventListener('scroll', placeLauncher, { passive: true });
  function scheduleWelcome() {
    try { if (sessionStorage.getItem(seenKey)) return; } catch { /* Once per page. */ }
    welcomeTimer = setTimeout(() => {
      if (dialog.open || intro.open || window.scrollY > 0) return;
      welcome.hidden = false;
      const action = hero.querySelector('.hero-cta');
      if (window.innerWidth < 900 && welcome.getBoundingClientRect().top < action.getBoundingClientRect().bottom) {
        welcome.hidden = true;
        return;
      }
      window.addEventListener('scroll', dismissWelcome, { once: true, passive: true });
      welcomeTimer = setTimeout(dismissWelcome, 6000);
    }, 900);
  }
  get('launch').addEventListener('click', dismissWelcome);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !welcome.hidden) dismissWelcome();
  });
  if (intro.open) intro.addEventListener('close', scheduleWelcome, { once: true });
  else scheduleWelcome();
})();

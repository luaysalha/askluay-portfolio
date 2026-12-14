const clip = document.querySelector('dialog[aria-labelledby="clip-title"]');
    const player = clip.querySelector('video');
    document.querySelector('.play-button').addEventListener('click', () => clip.showModal());
    clip.addEventListener('close', () => player.pause());

    const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
    const compactLayout = matchMedia('(max-width: 840px)');
    const pageHeader = document.querySelector('.site-header');
    const stages = [...document.querySelectorAll('[data-stage]')];
    const [film, social, postnl, awards] = stages;
    const filmMedia = film.querySelector('.film-media');
    const filmTitle = film.querySelector('.film-title');
    const filmDetails = film.querySelector('.film-details');
    const clamp = value => Math.min(1, Math.max(0, value));
    const ease = value => { const t = clamp(value); return t * t * (3 - 2 * t); };
    const shift = (node, value) => node.style.setProperty('--drift-y', `${value.toFixed(2)}px`);
    const reveal = (node, value) => node.style.setProperty('--reveal', value.toFixed(3));

    function layer(node, response, target) {
      return { node, response, target, y: 0, opacity: 1 };
    }
    function copyLayers(section) {
      const beats = [
        ['.headline', .10, 58, 95],
        ['.lead', .20, 72, 145],
        ['.work-link', .28, 83, 190],
      ];
      return beats.map(([selector, delay, distance, response]) =>
        layer(section.querySelector(selector), response, entry => {
          const settled = ease((entry - delay) / (.96 - delay));
          return { y: distance * (1 - settled), opacity: .20 + .80 * settled };
        }));
    }
    function imageLayer(node, start, distance, response) {
      return layer(node, response, entry => ({ y: distance * (1 - ease((entry - start) / (.98 - start))), opacity: 1 }));
    }
    const transitions = [
      [
        ...copyLayers(social),
        ...[...social.querySelectorAll('.system-posts img')].map((node, i) =>
          imageLayer(node, .12 + i * .11, 72 + i * 19, 145 + i * 72)),
      ],
      [
        ...copyLayers(postnl),
        ...[...postnl.querySelectorAll('.postnl-images img')].map((node, i) =>
          imageLayer(node, .09 + i * .11, 26 + i * 7, 140 + i * 57)),
      ],
      [
        ...copyLayers(awards),
        ...[...awards.querySelectorAll('.awards-photo img')].map((node, i) =>
          imageLayer(node, .22 + i * .10, 38 + i * 7, 235 + i * 52)),
      ],
    ];

    let animationFrame = 0;
    let lastTime = 0;
    let geometry = [];
    let viewport = 0;
    let headerProbe = 0;
    function measure() {
      viewport = window.innerHeight;
      headerProbe = pageHeader.offsetHeight / 2;
      const pageY = Math.max(0, window.scrollY);
      geometry = stages.map(node => {
        const bounds = node.getBoundingClientRect();
        return { top: bounds.top + pageY, height: bounds.height };
      });
    }
    function draw(time, instant = false) {
      animationFrame = 0;
      const delta = lastTime ? Math.min(50, Math.max(1, time - lastTime)) : 16;
      lastTime = time;
      const scroll = Math.max(0, window.scrollY);
      const activeIndex = geometry.findLastIndex(stage => stage.top <= scroll + headerProbe);
      const tone = activeIndex < 0 ? 'brand' : stages[activeIndex].dataset.tone;
      if (pageHeader.dataset.tone !== tone) pageHeader.dataset.tone = tone;
      if (motionPreference.matches) return;

      const filmTravel = Math.min(Math.max(0, scroll - geometry[0].top), geometry[0].height);
      shift(filmMedia, filmTravel * .32);
      shift(filmTitle, filmTravel * .12);
      shift(filmDetails, filmTravel * .035);
      reveal(filmTitle, 1 - ease((filmTravel - viewport * .26) / (viewport * .54)));
      reveal(filmDetails, 1 - ease((filmTravel - viewport * .14) / (viewport * .47)));
      let settling = false;
      const driftIntensity = compactLayout.matches ? .63 : 1;
      transitions.forEach((layers, index) => {
        const entry = 1 - (geometry[index + 1].top - scroll) / viewport;
        layers.forEach(item => {
          const goal = item.target(entry);
          goal.y *= driftIntensity;
          const blend = instant ? 1 : 1 - Math.exp(-delta / item.response);
          item.y += (goal.y - item.y) * blend;
          item.opacity += (goal.opacity - item.opacity) * blend;
          if (Math.abs(goal.y - item.y) < .20) item.y = goal.y;
          if (Math.abs(goal.opacity - item.opacity) < .003) item.opacity = goal.opacity;
          if (item.y !== goal.y || item.opacity !== goal.opacity) settling = true;
          shift(item.node, item.y);
          if (item.node.hasAttribute('data-reveal')) reveal(item.node, item.opacity);
        });
      });
      if (settling) requestDraw();
    }
    function requestDraw() {
      if (!animationFrame) animationFrame = requestAnimationFrame(draw);
    }
    function refresh(instant = true) {
      if (animationFrame) cancelAnimationFrame(animationFrame);
      measure();
      draw(performance.now(), instant);
    }
    refresh();
    addEventListener('scroll', requestDraw, { passive: true });
    addEventListener('resize', () => refresh(false), { passive: true });
    addEventListener('pageshow', () => refresh());
    motionPreference.addEventListener('change', () => refresh());
    document.fonts?.ready.then(() => refresh());

function openLegacySectionFromHash() {
  const hash = location.hash;
  if (['#about','#journey'].includes(hash)) {
    location.replace('about.html'+hash);
  } else if (['#studio', '#reel', '#game', '#postcard-section'].includes(hash)) {
    location.replace('studio.html' + hash);
  }
}
openLegacySectionFromHash();
addEventListener('hashchange', openLegacySectionFromHash);

{
  const modal = document.querySelector('.ask-player');
  const movie = modal.querySelector('video');
  const sources = { en: 'ask-Bigger.mp4', ar: 'ask-Arabic.mp4' };
  const links = document.querySelectorAll('[data-intro]');
  const choices = document.querySelectorAll('[data-lang]');
  const fallback = modal.querySelector('.ask-fallback');
  let language = 'en';
  let request = 0;

  function choose(lang) {
    language = lang;
    for (const button of choices) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === lang));
    }
    for (const link of links) link.href = sources[link.dataset.intro || lang];
    fallback.querySelector('a').href = sources[lang];
  }
  function play(position = 0) {
    const current = ++request;
    fallback.hidden = true;
    movie.lang = language;
    movie.src = sources[language];
    movie.onloadedmetadata = () => {
      if (current === request && position > 0) movie.currentTime = position;
    };
    movie.play().catch(error => {
      if (current === request && error.name !== 'NotAllowedError') fallback.hidden = false;
    });
  }
  for (const button of choices) {
    button.addEventListener('click', () => {
      if (language === button.dataset.lang) return;
      choose(button.dataset.lang);
      if (modal.open) play(movie.ended ? 0 : movie.currentTime);
    });
  }
  for (const link of links) {
    link.addEventListener('click', event => {
      if (!modal.showModal || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      choose(link.dataset.intro || language);
      modal.showModal();
      play();
    });
  }
  modal.addEventListener('close', () => {
    request++;
    movie.pause();
    movie.removeAttribute('src');
    movie.load();
  });
  modal.addEventListener('click', event => {
    if (event.target !== modal) return;
    const rect = modal.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) modal.close();
  });
}

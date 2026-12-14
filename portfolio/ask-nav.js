(() => {
  const header = document.querySelector('.ask-nav');
  const menu = header.querySelector('nav');
  const toggle = header.querySelector('.ask-toggle');
  const compact = matchMedia('(max-width: 760px)');
  const setOpen = open => {
    toggle.setAttribute('aria-expanded', String(open));
    header.classList.toggle('is-open',open);
  };
  function adapt() {
    toggle.hidden = !compact.matches;
    setOpen(false);
  }
  adapt();
  compact.addEventListener('change',adapt);
  toggle.addEventListener('click', () => setOpen(!header.classList.contains('is-open')));
  menu.addEventListener('click', () => setOpen(false));
  header.querySelector('.ask-identity').addEventListener('click', () => setOpen(false));
  document.addEventListener('pointerdown', e => {
    if (!header.contains(e.target)) setOpen(false);
  });
  document.addEventListener('focusin', e => {
    if (!header.contains(e.target)) setOpen(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && header.classList.contains('is-open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  window.addEventListener('pageshow', () => setOpen(false));

  const sections = [...menu.querySelectorAll('a[href^="#"]')].map(link => ({
    link, section: document.getElementById(link.hash.slice(1))
  })).filter(item => item.section);
  if (!sections.length) return;
  let previous, scheduled;
  function paint() {
    scheduled = false;
    const point = innerHeight * 0.35;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const current = atEnd ? sections.at(-1) : sections.find(({section}) => {
      const box = section.getBoundingClientRect();
      // On the homepage Work covers the film, the featured cases and the archive.
      if (header.classList.contains('site-header') && section.id === 'work') {
        return box.top <= point && document.querySelector('.site-end').getBoundingClientRect().top > point;
      }
      return box.top <= point && box.bottom > point;
    });
    if (current !== previous) {
      previous?.link.removeAttribute('aria-current');
      current?.link.setAttribute('aria-current','location');
      previous = current;
    }
  }
  function queue() {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(paint);
    }
  }
  addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',queue);
  addEventListener('pageshow',queue);
  paint();
})();

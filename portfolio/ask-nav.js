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

  const sections = [...menu.querySelectorAll('a[href^="#"],a[data-section]')].map(link => ({
    link, section: document.getElementById(link.dataset.section || link.hash.slice(1))
  })).filter(item => item.section);
  if (!sections.length) return;
  let previous, scheduled;
  function paint() {
    scheduled = false;
    const point = innerHeight * 0.35;
    const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const containsPoint = ({section}) => {
      const box = section.getBoundingClientRect();
      return box.top <= point && box.bottom > point;
    };
    // Specific sections take precedence over the wider Work range.
    let current = atEnd ? sections.at(-1) : sections.find(containsPoint);
    if(!current && header.classList.contains('site-header')){
      const work=sections.find(({section})=>section.id==='work');
      const footer=document.querySelector('.site-end');
      if(work && work.section.getBoundingClientRect().top<=point &&
         (!footer || footer.getBoundingClientRect().top>point))current=work;
    }
    if (current !== previous) {
      previous?.link.removeAttribute('aria-current');
      previous?.link.classList.remove('in-view');
      if(current?.link.dataset.section)current.link.classList.add('in-view');
      else current?.link.setAttribute('aria-current','location');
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

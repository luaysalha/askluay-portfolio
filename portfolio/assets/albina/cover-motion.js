(() => {
  const art = document.querySelector('.archive-grid .art[data-slug="albina"]');
  if (!art || !('IntersectionObserver' in window)) return;
  const card = art.closest('a');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const touch = matchMedia('(hover: none), (pointer: coarse)');
  const clip = document.createElement('video');
  clip.defaultMuted = clip.muted = clip.playsInline = true;
  clip.preload = 'none';
  clip.setAttribute('aria-hidden', 'true');
  clip.disablePictureInPicture = true;
  art.append(clip);

  let visible = false, armed = true, playing = false;
  function load() {
    if (reduced.matches || navigator.connection?.saveData) return false;
    if (!clip.hasAttribute('src')) {
      clip.preload = 'auto';
      clip.src = 'assets/albina/turn.mp4';
    }
    return true;
  }
  function stop() {
    playing = false;
    clip.classList.remove('playing');
    clip.pause();
  }
  function play() {
    if (document.hidden || playing || !load()) return;
    playing = true;
    if (clip.currentTime) clip.currentTime = 0;
    clip.play().catch(() => { if (clip.paused) stop(); });
  }
  function enter() {
    if (visible && armed && touch.matches && !document.hidden) {
      armed = false;
      play();
    }
  }
  clip.onplaying = () => { if (playing) clip.classList.add('playing'); };
  clip.onended = clip.onerror = stop;
  card.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') play(); });
  card.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') stop(); });
  card.addEventListener('focus', () => { if (card.matches(':focus-visible')) play(); });
  card.addEventListener('blur', stop);
  const nearby = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && load()) nearby.disconnect();
  }, {rootMargin:'320px 0px'});
  nearby.observe(art);
  new IntersectionObserver(entries => {
    for (const entry of entries) {
      visible = entry.intersectionRatio >= .55;
      if (!entry.isIntersecting) {
        stop();
        armed = true;
      } else enter();
    }
  }, {threshold:[0, .55]}).observe(art);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : enter());
  reduced.addEventListener('change', () => { if (reduced.matches) stop(); });
})();

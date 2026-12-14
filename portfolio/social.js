(() => {
  if (typeof HTMLDialogElement === 'undefined') return;

  const icon = path => '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  const left = icon('<path d="M15 5l-7 7 7 7"/>');
  const right = icon('<path d="M9 5l7 7-7 7"/>');
  const profile = document.querySelector('[data-instagram]');
  const viewer = document.createElement('dialog');
  viewer.className = 'social-viewer';
  viewer.setAttribute('aria-labelledby', 'social-label');
  viewer.innerHTML = `
    <div class="sv-head">
      <strong id="social-label" aria-live="polite"></strong>
      <button type="button" aria-label="Close viewer" autofocus>${icon('<path d="M5 5l14 14M19 5L5 19"/>')}</button>
    </div>
    <div class="sv-content"></div>
    <div class="sv-foot">
      <button type="button" aria-label="Previous item">${left}</button>
      <a target="_blank" rel="noopener noreferrer"></a>
      <button type="button" aria-label="Next item">${right}</button>
    </div>`;
  document.body.append(viewer);
  const label = viewer.querySelector('strong');
  const stage = viewer.querySelector('.sv-content');
  const source = viewer.querySelector('a');
  const [close, back, forward] = viewer.querySelectorAll('button');
  let group, index;
  const allowed = new Set();

  function swipe(node, move) {
    let start;
    node.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    node.addEventListener('touchend', event => {
      if (!start) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > Math.max(40, 1.5 * Math.abs(dy))) move(dx < 0 ? 1 : -1);
      start = null;
    }, {passive:true});
  }

  // Only accept layout measurements from the active Instagram frame.
  window.addEventListener('message', event => {
    if (event.origin !== 'https://www.instagram.com') return;
    const frame = stage.querySelector('iframe');
    if (!frame || frame.contentWindow !== event.source) return;
    let message;
    try {
      message = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
    } catch { return; }
    const height = message?.details?.height;
    if (message?.type === 'MEASURE' && Number.isFinite(height) && height > 200 && height <= 1800) {
      stage.style.setProperty('--ig-height', Math.ceil(height) + 'px');
    }
  });

  function show() {
    const item = group[index];
    const {type, title, url, embed, image} = item;
    viewer.dataset.type = type;
    label.textContent = title + (group.length > 1 ? '  ·  ' + (index + 1) + ' / ' + group.length : '');
    back.hidden = forward.hidden = group.length < 2;
    source.href = url;
    source.textContent = type === 'design' ? 'Instagram profile ↗' : 'Open on ' + (type === 'tiktok' ? 'TikTok' : 'Instagram') + ' ↗';
    stage.replaceChildren();
    stage.style.removeProperty('--ig-height');
    if (type === 'design') {
      stage.append(image.cloneNode());
      return;
    }
    const platform = type === 'tiktok' ? 'TikTok' : 'Instagram';
    if (!allowed.has(platform)) {
      const prompt = document.createElement('div');
      prompt.className = 'sv-prompt';
      prompt.innerHTML = `
        <strong>${type === 'tiktok' ? 'Load TikTok?' : 'Load Instagram here?'}</strong>
        <p>${platform} will receive your IP address and browser info and may use cookies. Your choice lasts until you close this viewer.</p>
        ${type === 'tiktok' ? '<p>Some browsers will ask you to open TikTok instead.</p>' : ''}
        <button type="button">${type === 'tiktok' ? 'Allow & play' : 'Allow & load'}</button>
        <button type="button">Not now</button>`;
      const [yes,no] = prompt.querySelectorAll('button');
      yes.onclick = () => { allowed.add(platform); show(); close.focus(); };
      no.onclick = () => viewer.close();
      if (image) {
        const cover = new Image();
        cover.alt = '';
        cover.src = image.src;
        stage.append(cover);
      }
      stage.append(prompt);
      return;
    }
    const frame = document.createElement('iframe');
    frame.title = title + ' on ' + platform;
    frame.allow = 'autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.width = Math.round(stage.getBoundingClientRect().width);
    frame.height = Math.round(stage.getBoundingClientRect().height);
    frame.src = embed;
    stage.append(frame);
  }

  function open(items, start = 0) {
    group = items;
    index = start;
    allowed.clear();
    show();
    viewer.showModal();
  }
  function move(delta) {
    if (group.length > 1) {
      index = (index + delta + group.length) % group.length;
      show();
    }
  }
  close.onclick = () => viewer.close();
  back.onclick = () => move(-1);
  forward.onclick = () => move(1);
  viewer.addEventListener('close', () => {
    stage.replaceChildren();
    allowed.clear();
  });
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  function arrows(event, change) {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      change(event.key === 'ArrowRight' ? 1 : -1);
    }
  }
  viewer.addEventListener('keydown', event => arrows(event, move));
  swipe(stage, move);
  function intercept(anchor, activate) {
    anchor.setAttribute('aria-haspopup','dialog');
    anchor.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      activate();
    });
  }

  function post(card) {
    const url = card.href;
    const image = card.querySelector('img');
    if (card.dataset.ig) {
      return {type:'post',title:'@'+card.dataset.ig, image, url, embed:url+'embed/'};
    }
    const match = url.match(/^https:\/\/www\.tiktok\.com\/(@[\w.]+)\/video\/(\d+)\/?$/);
    if (match) return {type:'tiktok', title:match[1], url, image,
      embed:'https://www.tiktok.com/player/v1/'+match[2]+'?autoplay=1&muted=1&controls=1&rel=0'};
    return {type:'design', image, title:'Feed design', url:profile.href};
  }

  for (const list of document.querySelectorAll('.postnl-images, .social-gallery, .ig-strip, .feed-designs')) {
    const cards = [...list.querySelectorAll('a')];
    if (list.matches('.feed-designs')) {
      // Keep stills together when moving through a mixed wall in the viewer.
      cards.sort((a,b) => Number(a.hasAttribute('data-ig')) - Number(b.hasAttribute('data-ig')));
    }
    const items = cards.map(post);
    cards.forEach((card,i) => {
      const item = items[i];
      if (item.type === 'design') {
        card.setAttribute('aria-label','Enlarge ' + item.image.alt);
      } else {
        const thumb = document.createElement('div');
        thumb.className = 'sv-poster';
        card.prepend(thumb);
        thumb.append(item.image);
        const platform = item.type === 'tiktok' ? 'TikTok' : 'Instagram';
        card.setAttribute('aria-label', platform + ' · ' + item.title + ' · ' + item.image.alt);
        const hint = card.querySelector('small');
        if (hint) hint.textContent = 'Open ' + platform + ' player';
        if (card.hasAttribute('data-still')) thumb.classList.add('still-post');
      }
      intercept(card, () => open(items,i));
    });
    if (list.matches('.postnl-images')) {
      const featured = document.querySelector('#postnl .work-link');
      const i = items.findIndex(c => c.url === featured?.href);
      if (i !== -1) intercept(featured, () => open(items,i));
    }
    if (list.matches('.ig-strip')) {
      const controls = document.createElement('div');
      controls.innerHTML = `<button type="button" aria-label="Scroll back">${left}</button>
        <button type="button" aria-label="Scroll forward">${right}</button>`;
      list.previousElementSibling.append(controls);
      const [prev,next] = controls.querySelectorAll('button');
      function update() {
        controls.hidden = list.scrollWidth <= list.clientWidth + 1;
        prev.disabled = list.scrollLeft <= 1;
        next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 1;
      }
      function scrollByPage(direction) {
        const step = cards[1].offsetLeft - cards[0].offsetLeft;
        const count = Math.max(1,Math.floor((list.clientWidth + 1) / step));
        list.scrollBy({left:step * count * direction,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
      }
      prev.onclick = () => scrollByPage(-1);
      next.onclick = () => scrollByPage(1);
      list.addEventListener('scroll',update,{passive:true});
      new ResizeObserver(update).observe(list);
      update();
    }
  }

  if (profile) {
    const account = new URL(profile.href).pathname.split('/')[1];
    intercept(profile, () => open([{type:'instagram',title:'@'+account,url:profile.href,embed:profile.href+'embed/'}]));
  }
})();

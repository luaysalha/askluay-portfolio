(() => {
  if (typeof HTMLDialogElement === 'undefined') return;

  const icon = path => '<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + path + '</svg>';
  const left = icon('<path d="M15 5l-7 7 7 7"/>');
  const right = icon('<path d="M9 5l7 7-7 7"/>');
  const expand = icon('<path d="M14 4h6v6M20 4l-6 6M10 20H4v-6m0 6 6-6"/>');
  const camera = icon('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".4"/>');
  const profile = document.querySelector('[data-instagram]');
  const gallery = document.querySelector('.feed-designs');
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
  let group, index, allowed = false;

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

  function show() {
    const item = group[index];
    const {type, title, url, embed, image} = item;
    viewer.dataset.type = type;
    label.textContent = title + (group.length > 1 ? '  ·  ' + (index + 1) + ' / ' + group.length : '');
    back.hidden = forward.hidden = group.length < 2;
    source.href = url;
    source.textContent = type === 'design' ? 'Instagram profile ↗' : 'Open on ' + (type === 'tiktok' ? 'TikTok' : 'Instagram') + ' ↗';
    stage.replaceChildren();
    if (type === 'design') {
      stage.append(image.cloneNode());
      select(index);
      return;
    }
    const platform = type === 'tiktok' ? 'TikTok' : 'Instagram';
    if (!allowed) {
      const prompt = document.createElement('div');
      prompt.className = 'sv-prompt';
      prompt.innerHTML = `
        <strong>${type === 'tiktok' ? 'Load TikTok?' : 'Load Instagram here?'}</strong>
        <p>${platform} will receive your IP address and browser info and may use cookies. Your choice lasts until you close this viewer.</p>
        ${type === 'tiktok' ? '<p>Some browsers will ask you to open TikTok instead.</p>' : ''}
        <button type="button">${type === 'tiktok' ? 'Allow & play' : 'Allow & load'}</button>
        <button type="button">Not now</button>`;
      const [yes,no] = prompt.querySelectorAll('button');
      yes.onclick = () => { allowed = true; show(); close.focus(); };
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
    frame.src = embed;
    stage.append(frame);
  }

  function open(items, start = 0) {
    group = items;
    index = start;
    allowed = false;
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
    allowed = false;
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

  const cards = [...document.querySelectorAll('.postnl-images a, .social-gallery a')]
    .filter(card => /^https:\/\/www\.tiktok\.com\/@[\w.]+\/video\/\d+\/?$/.test(card.href));
  const clips = cards.map(card => {
    const [, name, id] = new URL(card.href).pathname.match(/^\/(@[\w.]+)\/video\/(\d+)\/?$/);
    return { type:'tiktok', title:name, url:card.href, image:card.querySelector('img'),
      embed:'https://www.tiktok.com/player/v1/' + id + '?autoplay=1&controls=1&rel=0' };
  });
  cards.forEach((card, i) => {
    const thumb = document.createElement('div');
    thumb.className = 'sv-poster';
    card.prepend(thumb);
    thumb.append(clips[i].image);
    card.setAttribute('aria-label','Play TikTok · ' + clips[i].image.alt);
    const hint = card.querySelector('small');
    if (hint) hint.textContent = 'Open TikTok player';
    intercept(card, () => open(clips, i));
  });
  const featured = document.querySelector('#postnl .work-link');
  if (featured) {
    const i = clips.findIndex(c => c.url === featured.href);
    if (i !== -1) intercept(featured, () => open(clips,i));
  }

  if (!gallery || !profile) return;
  const account = new URL(profile.href).pathname.split('/')[1];
  const openProfile = () => open([{type:'instagram', title:'@'+account, url:profile.href, embed:profile.href+'embed/'}]);
  intercept(profile, openProfile);
  const posts = [...gallery.querySelectorAll('img')].map(image =>
    ({type:'design', image, title:'Feed design', url:profile.href}));
  gallery.innerHTML = `
    <button class="feed-side" type="button" aria-label="Previous design"></button>
    <div class="feed-phone">
      <button class="feed-account" type="button" aria-haspopup="dialog">
        <span aria-hidden="true">THE<br>BEST<br>SOCIAL<br>MEDIA</span>
        <b>${account}</b>${camera}
      </button>
      <button class="feed-open" type="button" aria-haspopup="dialog">
        <span>${expand}</span>
      </button>
      <div class="feed-bar">
        <button type="button" aria-label="Previous post">${left}</button>
        <div class="feed-dots"></div>
        <button type="button" aria-label="Next post">${right}</button>
      </div>
    </div>
    <button class="feed-side" type="button" aria-label="Next design"></button>`;
  const [prevSide, header, current, prev, next, nextSide] = gallery.querySelectorAll('button');
  const dots = posts.map((post,i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label','Show ' + post.image.alt);
    dot.onclick = () => select(i);
    gallery.querySelector('.feed-dots').append(dot);
    return dot;
  });
  let active;
  function select(n) {
    active = (n + posts.length) % posts.length;
    const post = posts[active];
    current.setAttribute('aria-label','Enlarge ' + post.image.alt);
    current.prepend(post.image);
    prevSide.append(posts[(active + posts.length - 1) % posts.length].image);
    nextSide.append(posts[(active + 1) % posts.length].image);
    dots.forEach((dot,i) => dot.setAttribute('aria-pressed',String(i === active)));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      post.image.animate([{opacity:.55, transform:'scale(1.03)'},{opacity:1,transform:'scale(1)'}],{duration:225});
    }
  }
  header.onclick = openProfile;
  current.onclick = () => open(posts, active);
  prev.onclick = prevSide.onclick = () => select(active-1);
  next.onclick = nextSide.onclick = () => select(active+1);
  swipe(gallery, delta => select(active+delta));
  gallery.addEventListener('keydown',event => arrows(event, delta => select(active+delta)));
  select(0);
})();

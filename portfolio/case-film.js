const film = document.querySelector('[data-film-player]');
if (film) {
  const video = film.querySelector('video');
  const start = film.querySelector('[data-film-play]');
  const status = film.querySelector('[data-film-status]');
  let attached = false;
  let stream;

  function play() {
    video.play().then(() => {
      status.textContent = '';
      start.hidden = true;
    }).catch(() => {
      status.textContent = 'Press Play on the video to start.';
      start.disabled = false;
    });
  }

  function failed() {
    const previous = stream;
    stream = undefined;
    previous?.destroy();
    attached = false;
    start.hidden = false;
    start.disabled = false;
    status.textContent = 'The film could not load. Try again or open the studio player.';
  }

  start.addEventListener('click', () => {
    if (attached) {
      play();
      return;
    }
    const source = video.dataset.source;
    start.disabled = true;
    status.textContent = 'Loading film…';
    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      attached = true;
      play();
    } else if (window.Hls?.isSupported()) {
      stream = new window.Hls();
      stream.attachMedia(video);
      stream.loadSource(source);
      attached = true;
      stream.on(window.Hls.Events.MANIFEST_PARSED, play);
      stream.on(window.Hls.Events.ERROR, (_, data) => {
        if (data.fatal) failed();
      });
    } else {
      failed();
    }
  });
  video.addEventListener('error', failed);
}

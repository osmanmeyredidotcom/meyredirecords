(() => {
  const player = document.querySelector('#preview-player');
  const audio = player.querySelector('audio');
  const toggle = player.querySelector('.preview-player-toggle');
  const progress = player.querySelector('progress');
  const time = player.querySelector('.preview-player-time');
  const message = player.querySelector('.preview-player-message');
  const links = player.querySelector('.preview-player-links');
  let release = null;
  let state = 'idle';
  let wantsPlayback = false;
  let hasPlayed = false;
  let attempt = 0;

  function syncControls() {
    document.querySelectorAll('[data-release-preview]').forEach(button => {
      const target = releaseCatalogue.getRelease(button.dataset.releasePreview);
      if (!target) return;
      const action = target === release && wantsPlayback ? 'Pause' : 'Play';
      const label = button.querySelector('.preview-button-label');
      button.dataset.playing = String(action === 'Pause');
      button.setAttribute('aria-label', `${action} preview of ${target.title}`);
      if (label) label.textContent = `${action} preview`;
    });
    document.querySelectorAll('[data-preview-tile]').forEach(tile => {
      const active = tile.dataset.previewTile === release?.slug;
      tile.dataset.previewState = active ? state : 'idle';
      tile.classList.toggle('preview-active', active);
      tile.classList.toggle('preview-started', active && hasPlayed && ['playing','paused','loading'].includes(state));
    });
    toggle.dataset.playing = String(wantsPlayback);
    toggle.setAttribute('aria-label', wantsPlayback ? 'Pause preview' : state === 'ended' ? 'Replay preview' : 'Play preview');
  }

  function timestamp(seconds) {
    return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2,'0')}`;
  }

  function updateProgress() {
    const duration = Number.isFinite(audio.duration) ? audio.duration : release?.preview.duration || 30;
    progress.max = duration;
    progress.value = audio.currentTime;
    time.textContent = state === 'loading' ? 'Loading…' : `${timestamp(audio.currentTime)} / ${timestamp(duration)}`;
  }

  function setState(next) {
    state = next;
    player.dataset.state = next;
    message.hidden = next !== 'error';
    message.textContent = next === 'error'
      ? (links.querySelector('a') ? 'Preview couldn’t load. Try again or listen in full.' : 'Preview couldn’t load. Try again.')
      : '';
    syncControls();
    updateProgress();
  }

  function setRelease(next) {
    const title = player.querySelector('.preview-player-title');
    const cover = player.querySelector('.preview-player-cover');
    attempt++;
    wantsPlayback = false;
    hasPlayed = false;
    audio.pause();
    release = next;
    audio.src = next.preview.src;
    title.textContent = next.title;
    title.href = '#/releases/' + next.slug;
    player.querySelector('.preview-player-artist').textContent = next.artist;
    cover.hidden = !next.artwork;
    if (next.artwork) cover.src = next.artwork;
    else cover.removeAttribute('src');
    links.innerHTML = releaseCatalogue.listening(next, 'preview-player-platforms', 'Listen in full');
    player.hidden = false;
    setState('idle');
  }

  function togglePreview(next) {
    if (!next?.preview?.src) return;
    if (release !== next) setRelease(next);
    if (wantsPlayback) {
      attempt++;
      wantsPlayback = false;
      audio.pause();
      setState('paused');
      return;
    }
    if (state === 'error') audio.load();
    else if (audio.ended) audio.currentTime = 0;
    const request = ++attempt;
    wantsPlayback = true;
    setState('loading');
    audio.play().catch(() => {
      if (request !== attempt) return;
      wantsPlayback = false;
      setState('error');
    });
  }

  function isCurrentSource() {
    return release && audio.currentSrc === audio.src;
  }

  audio.addEventListener('playing', () => {
    if (!isCurrentSource() || !wantsPlayback || audio.paused) return;
    hasPlayed = true;
    setState('playing');
  });
  audio.addEventListener('waiting', () => {
    if (isCurrentSource() && wantsPlayback && audio.readyState < HTMLMediaElement.HAVE_FUTURE_DATA) setState('loading');
  });
  audio.addEventListener('pause', () => {
    if (!isCurrentSource() || !wantsPlayback || !audio.paused || audio.ended) return;
    attempt++;
    wantsPlayback = false;
    setState('paused');
  });
  audio.addEventListener('ended', () => {
    if (!isCurrentSource() || !audio.ended) return;
    attempt++;
    wantsPlayback = false;
    setState('ended');
  });
  audio.addEventListener('error', () => {
    if (!isCurrentSource() || !audio.error) return;
    attempt++;
    wantsPlayback = false;
    setState('error');
  });
  audio.addEventListener('timeupdate', updateProgress);
  audio.addEventListener('loadedmetadata', updateProgress);

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-release-preview]');
    if (button) togglePreview(releaseCatalogue.getRelease(button.dataset.releasePreview));
  });
  toggle.addEventListener('click', () => togglePreview(release));
  player.querySelector('.preview-player-close').addEventListener('click', () => {
    const returnFocus = [...document.querySelectorAll('[data-release-preview]')]
      .find(button => button.dataset.releasePreview === release?.slug && button.getClientRects().length);
    attempt++;
    wantsPlayback = false;
    hasPlayed = false;
    release = null;
    audio.pause();
    audio.removeAttribute('src');
    audio.load();
    player.hidden = true;
    setState('idle');
    (returnFocus || document.querySelector('main')).focus();
  });

  // The router registers its hash handler before this script. Sync newly rendered controls after it runs.
  addEventListener('hashchange', syncControls);
  new ResizeObserver(() => {
    const height = player.hidden ? 0 : Math.ceil(player.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--preview-player-height', `${height}px`);
  }).observe(player);
})();

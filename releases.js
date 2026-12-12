/* Shared catalogue renderer for the homepage, artist profile and Releases. */
const releaseCatalogue = (() => {
  const { homeReleaseSlugs, profileReleaseSlug, releases, previewOnly = false } = releaseContent;
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const today = new Date().toISOString().slice(0,10);
  const publishedReleases = releases
    .filter(release => release.status === 'published' && (previewOnly || !release.date || release.date <= today))
    .sort((a,b) => (b.date || '').localeCompare(a.date || '') || a.title.localeCompare(b.title));
  const releaseBySlug = new Map(publishedReleases.map(release => [release.slug, release]));
  const dateFormat = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
  const route = release => '#/releases/' + release.slug;
  const artwork = release => release.artwork
    ? `<img src="${escape(release.artwork)}" alt="${escape(release.artworkAlt || release.title + ' cover artwork')}" width="1200" height="1200" loading="lazy">`
    : '<span class="release-artwork-unavailable">Artwork unavailable</span>';
  const listening = (release, className = 'platforms', label = 'Listen on') => {
    const links = (release.platforms || []).filter(([name, url]) => name && /^https:\/\//i.test(url));
    return links.length ? `<div class="${className}"><p>${label}</p>${links.map(([name, url]) =>
      `<a class="text-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(name)}<span class="sr-only"> (opens in a new tab)</span></a>`
    ).join('')}</div>` : '';
  };
  const artist = release => release.artistRoute && (!studioContent.artists || studioContent.artists.some(artist => '#/artists/' + artist.slug === release.artistRoute))
    ? `<a class="release-artist-link" href="${escape(release.artistRoute)}">${escape(release.artist)}</a>`
    : escape(release.artist);
  const date = release => release.date ? `<time datetime="${escape(release.date)}">${dateFormat.format(new Date(release.date))}</time>` : '';
  const metadata = (release, divider) => [escape(release.format || ''), date(release)].filter(Boolean).join(divider);
  const previewButton = (release, withText = false) => `
    <button class="preview-button${withText ? ' release-preview-button' : ''}" type="button"
      data-release-preview="${escape(release.slug)}" aria-controls="preview-player"
      aria-label="Play preview of ${escape(release.title)}">
      <span class="preview-icon" aria-hidden="true"></span>
      ${withText ? '<span class="preview-button-label">Play preview</span>' : ''}
    </button>`;

  function animateFeaturedSleeves(list) {
    const visuals = list.querySelectorAll('.featured-release-visual');
    if (!visuals.length || !('IntersectionObserver' in window)) return;

    // Ellen Keith's vertical parallax uses a 15% sampling travel inside an
    // 85% sampled area. Move the complete sleeve instead of cropping its art.
    const travel = 100 * .15 / .85;
    const visible = new Map();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;

    function schedule() {
      if (!frame && visible.size && !reducedMotion.matches) {
        frame = requestAnimationFrame(update);
      }
    }

    function update() {
      frame = 0;
      if (reducedMotion.matches) return;
      let settling = false;
      for (const [visual, progress] of visible) {
        const top = Math.round(visual.getBoundingClientRect().top + scrollY);
        const leading = Math.min(top, innerHeight);
        const trailing = Math.min(document.body.scrollHeight - top - visual.clientHeight, innerHeight);
        const span = leading + visual.clientHeight + trailing - innerHeight;
        const target = span > 0 ? Math.max(0, Math.min(1, (scrollY - top + leading) / span)) : .5;
        const current = progress === null || target - progress < .01
          ? target
          : progress + .1 * (target - progress);
        visual.style.setProperty('--sleeve-shift', `${(.5 - current) * travel}%`);
        visible.set(visual, current);
        settling ||= current !== target;
      }
      if (settling) schedule();
    }

    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.set(target, null);
        else visible.delete(target);
      }
      schedule();
    });
    visuals.forEach(visual => observer.observe(visual));
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    reducedMotion.addEventListener('change', () => {
      visuals.forEach(visual => visual.style.removeProperty('--sleeve-shift'));
      for (const visual of visible.keys()) visible.set(visual, null);
      schedule();
    });
  }

  function showDetail(slug) {
    const release = releaseBySlug.get(slug);
    const page = document.querySelector('.release-detail-page');
    const back = '<div class="release-detail-top"><a class="text-link" href="#/releases">Back to releases</a></div>';
    if (!release) {
      const title = 'Release not found';
      page.innerHTML = `${back}
        <div class="release-not-found">
          <h1 id="release-detail-title">${title}</h1>
          <p>Browse the releases available from Meyredi Records.</p>
        </div>`;
      return title;
    }

    const details = metadata(release, ' <span aria-hidden="true">·</span> ');
    const caption = [release.phonogram, release.catalogueNumber, release.artworkCredit].filter(Boolean).map(escape).join(' · ');
    const platforms = listening(release, 'release-detail-platforms');
    const preview = release.preview?.src ? `<div class="release-detail-preview">${previewButton(release, true)}</div>` : '';
    const story = release.story ? `
      <section class="release-story" aria-labelledby="release-story-title">
        <h2 id="release-story-title">The recording</h2>
        <p>${escape(release.story)}</p>
      </section>` : '';
    const credits = release.credits?.length ? `
      <section class="release-credits" aria-labelledby="release-credits-title">
        <h2 id="release-credits-title">Credits</h2>
        <dl>${release.credits.map(credit => `
          <div class="release-credit">
            <dt>${escape(credit.name)}</dt>
            <dd>${credit.roles.map(escape).join(' · ')}</dd>
          </div>`).join('')}
        </dl>
      </section>` : '';

    page.innerHTML = `${back}
      <div class="release-detail-opening">
        <header class="release-detail-intro">
          ${details ? `<p class="section-eyebrow">${details}</p>` : ''}
          <h1 id="release-detail-title">${escape(release.title)}</h1>
          <p class="release-detail-artist">${artist(release)}</p>
        </header>
        <figure class="release-detail-sleeve">
          ${artwork(release)}
          ${caption ? `<figcaption>${caption}</figcaption>` : ''}
        </figure>
        ${preview || platforms || story ? `<div class="release-detail-info">${preview}${platforms}${story}</div>` : ''}
      </div>
      ${credits}`;
    return release.title;
  }

  const featuredList = document.querySelector('.featured-release-list');
  const featuredReleases = [...new Set(homeReleaseSlugs)].map(slug => releaseBySlug.get(slug)).filter(Boolean);
  featuredList.closest('.release-section').hidden = !featuredReleases.length;
  featuredList.innerHTML = featuredReleases.map(release => `
    <article class="featured-release-card">
      <div class="featured-release-visual">
        <div class="featured-release-sleeve">
          <span class="featured-release-disc" aria-hidden="true"></span>
          ${artwork(release)}
        </div>
      </div>
      <div class="featured-release-copy">
        <p class="featured-release-meta">${metadata(release, ' <span aria-hidden="true">·</span> ')}</p>
        <h3>${escape(release.title)}</h3>
        <p class="featured-release-artist">${artist(release)}</p>
        <a class="featured-release-action" href="${route(release)}" aria-label="View release: ${escape(release.title)}">View release</a>
        ${listening(release, 'featured-release-platforms')}
      </div>
    </article>`).join('');
  animateFeaturedSleeves(featuredList);

  function profileCards(artistSlug, featured, includeAssociated = true) {
    const ids = new Set([featured,...(releaseContent.profileFeatures?.[artistSlug] || [])].filter(Boolean));
    const selected = [...ids].map(id=>releaseBySlug.get(id)).filter(Boolean);
    const associated = includeAssociated ? publishedReleases.filter(item =>
      item.artistRoute === '#/artists/' + artistSlug && !ids.has(item.slug)
    ) : [];
    return [...selected,...associated].map(release => `
      <div class="profile-release-entry">
        <a href="${route(release)}" aria-label="View ${escape(release.title)}">${artwork(release)}</a>
        <div><p class="section-eyebrow">${metadata(release, ' / ')}</p><h3>${escape(release.title)}</h3><p>${artist(release)}</p>${listening(release)}</div>
      </div>`).join('');
  }
  const profileList = document.querySelector('.profile-record');
  profileList.innerHTML = profileCards('osman-meyredi', profileReleaseSlug, false);
  const catalogueCards = publishedReleases.map(release => {
    const titleId = `catalogue-${escape(release.slug)}`;
    const details = metadata(release, ' <span aria-hidden="true">·</span> ');
    const hasPreview = Boolean(release.preview?.src);
    return `
    <article class="catalogue-record" aria-labelledby="${titleId}"${hasPreview ? ` data-preview-tile="${escape(release.slug)}"` : ''}>
      <a class="catalogue-release-link" href="${route(release)}" aria-labelledby="${titleId}">
        <div class="catalogue-artwork">
          ${hasPreview && release.artwork ? '<span class="catalogue-preview-vinyl" aria-hidden="true"></span>' : ''}
          ${artwork(release)}
        </div>
        <h2 id="${titleId}">${escape(release.title)}</h2>
      </a>
      ${hasPreview ? `<div class="catalogue-preview-controls">${previewButton(release)}</div>` : ''}
      <p class="catalogue-artist">${artist(release)}</p>
      ${details ? `<p class="catalogue-meta">${details}</p>` : ''}
      ${listening(release, 'catalogue-platforms')}
    </article>`;
  });
  const catalogue = document.querySelector('.release-catalogue');
  catalogue.insertAdjacentHTML('afterbegin', catalogueCards.slice(0,3).join(''));
  catalogue.insertAdjacentHTML('beforeend', catalogueCards.slice(3).join(''));
  return { showDetail, profileCards, getRelease: slug => releaseBySlug.get(slug), listening };
})();

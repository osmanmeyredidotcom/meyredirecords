/* Shared catalogue record: homepage, artist profile and Releases index.
   Source: Osman website src/data/demo/content.ts, rel-dance-with-this-mess.
   Keep collaborators distinct from the label roster when adding future records. */
const releaseCatalogue = (() => {
  // Editorial order. Adding a record to the catalogue does not feature it automatically.
  const homeReleaseSlugs = ['what-the-fo-extended-version'];
  const profileReleaseSlug = 'what-the-fo-extended-version';
  const releases = [{
    slug: 'dance-with-this-mess',
    title: 'Dance With This Mess',
    artist: 'Osman Meyredi',
    artistRoute: '#/artists/osman-meyredi',
    format: 'Single',
    date: '2026-10-11',
    artwork: './assets/dance-with-this-mess.jpg',
    label: 'Meyredi Records',
    catalogueNumber: 'MEY001D',
    // Label launch sentence from Jolene's revised biography, page-copy.ts.
    story: 'In October 2026 he co-launched his own label, Meyredi Records, starting with a reworked version of his single “Dance with this Mess”, a song that turns the chaos of life into a rhythm you can move to.',
    credits: [
      { name: 'Osman Meyredi', roles: ['main artist', 'lyricist', 'composer', 'bass guitar (electric)', 'guitar (electric)', 'keyboard', 'drums', 'vocal', 'background vocals', 'synthesiser'] },
      { name: 'Meyredi Records', roles: ['pre-production', 'studio producer'] },
      { name: 'hartmanmastering', roles: ['mastering engineer'] }
    ],
    platforms: [
      ['Spotify', 'https://open.spotify.com/track/2ZblIBbe38czfqQA94pxaT'],
      ['Apple Music', 'https://music.apple.com/nl/album/dance-with-this-mess/6821879627?i=6821879628&l=en-GB']
    ]
  },
    {
      "slug": "what-the-fo-extended-version",
      "title": "What the Fo (Extended Version)",
      "artist": "Osman Meyredi",
      "artistRoute": "#/artists/osman-meyredi",
      "format": "Single",
      "date": "2026-12-11",
      "artwork": "./assets/what-the-fo.jpg",
      "label": "Meyredi Records",
      "phonogram": "℗ 2026 Meyredi Records",
      "platforms": [
        [
          "Spotify",
          "https://open.spotify.com/track/7ugBLEmDqkoik36JmDy5KW"
        ],
        [
          "Apple Music",
          "https://music.apple.com/nl/album/what-the-fo-extended-version/6840632393?i=6840632394&l=en-GB"
        ],
        [
          "YouTube Music",
          "https://music.youtube.com/watch?v=tPTqysqAJ_4"
        ]
      ]
    },
  ];
  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const releaseBySlug = new Map(releases.map(release => [release.slug, release]));
  const dateFormat = new Intl.DateTimeFormat('en-GB', {day:'numeric', month:'long', year:'numeric', timeZone:'UTC'});
  const route = release => '#/releases/' + release.slug;
  const artwork = release => `<img src="${escape(release.artwork)}" alt="${escape(release.title)} cover artwork" width="1000" height="1000" loading="lazy">`;
  const listening = (release, className = 'platforms') => {
    const links = (release.platforms || []).filter(([name, url]) => name && /^https:\/\//i.test(url));
    return links.length ? `<div class="${className}"><p>Listen on</p>${links.map(([name, url]) =>
      `<a class="text-link" href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(name)}<span class="sr-only"> (opens in a new tab)</span></a>`
    ).join('')}</div>` : '';
  };
  const artist = release => `<a class="release-artist-link" href="${escape(release.artistRoute)}">${escape(release.artist)}</a>`;
  const date = release => `<time datetime="${escape(release.date)}">${dateFormat.format(new Date(release.date))}</time>`;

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
    const featured = releaseBySlug.get(slug);
    if (!featured) return null;
    const catalogueLine = [featured.label, featured.catalogueNumber].filter(Boolean).map(escape).join(' / ');
    const recordingLine = featured.phonogram || (featured.label ? '℗ ' + featured.date.slice(0,4) + ' ' + featured.label : '');
    const caption = [recordingLine, featured.catalogueNumber].filter(Boolean).map(escape).join(' · ');
    const story = featured.story ? `
      <section class="release-story" aria-labelledby="release-story-title"><p class="section-eyebrow">The recording</p><h2 id="release-story-title">${escape(featured.artist)}</h2><p>${escape(featured.story)}</p><a class="text-link" href="${escape(featured.artistRoute)}">Meet ${escape(featured.artist)}</a></section>` : '';
    const credits = featured.credits?.length ? `
      <section class="release-credits" aria-labelledby="release-credits-title"><h2 id="release-credits-title">Credits</h2><dl>${featured.credits.map(credit => `<div class="release-credit"><dt>${escape(credit.name)}</dt><dd>${credit.roles.map(escape).join(' · ')}</dd></div>`).join('')}</dl></section>` : '';
    document.querySelector('.release-detail-page').innerHTML = `
    <div class="release-detail-top"><p class="section-eyebrow">${catalogueLine}</p><a class="text-link" href="#/releases">Back to releases</a></div>
    <div class="release-detail-opening">
      <figure class="release-detail-sleeve">${artwork(featured)}<figcaption>${caption}</figcaption></figure>
      <div class="release-detail-intro"><p class="section-eyebrow">${escape(featured.format)} / ${date(featured)}</p><h1 id="release-detail-title">${escape(featured.title)}</h1><p class="release-detail-artist">${artist(featured)}</p>${listening(featured)}</div>
    </div>
    ${story || credits ? `<div class="release-detail-notes">${story}${credits}</div>` : ''}`;
    return featured.title;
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
        <p class="featured-release-meta">${escape(release.format)} <span aria-hidden="true">·</span> ${date(release)}</p>
        <h3>${escape(release.title)}</h3>
        <p class="featured-release-artist">${artist(release)}</p>
        <a class="featured-release-action" href="${route(release)}" aria-label="View release: ${escape(release.title)}">View release</a>
        ${listening(release, 'featured-release-platforms')}
      </div>
    </article>`).join('');
  animateFeaturedSleeves(featuredList);

  const profileRelease = releaseBySlug.get(profileReleaseSlug);
  if (profileRelease) document.querySelector('.profile-record').innerHTML = `
    <a href="${route(profileRelease)}" aria-label="View ${escape(profileRelease.title)}">${artwork(profileRelease)}</a>
    <div><p class="section-eyebrow">${escape(profileRelease.format)} / ${date(profileRelease)}</p><h3>${escape(profileRelease.title)}</h3><p>${artist(profileRelease)}</p>${listening(profileRelease)}</div>`;
  document.querySelector('.release-catalogue').innerHTML = [...releases].sort((a,b) => b.date.localeCompare(a.date)).map(release => `
    <article class="catalogue-record" aria-labelledby="catalogue-${release.slug}">
      <a class="catalogue-artwork" href="${route(release)}" aria-label="View ${escape(release.title)}">${artwork(release)}</a>
      <div class="catalogue-copy"><p class="section-eyebrow">${release.format} / ${date(release)}</p><h2 id="catalogue-${release.slug}"><a href="${route(release)}">${escape(release.title)}</a></h2><p class="catalogue-artist">${artist(release)}</p><a class="text-link catalogue-details" href="${route(release)}">Explore release</a>${listening(release)}</div>
    </article>`).join('');
  return { showDetail };
})();

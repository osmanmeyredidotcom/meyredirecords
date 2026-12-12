const artistProfiles = (() => {
  const baseline = artistContent[0];
  const edited = studioContent.artists;
  const artists = edited || artistContent;
  const bySlug = new Map(artists.map(record => [record.slug, record]));
  const profile = document.querySelector('.artist-profile-page');
  const grid = document.querySelector('.artist-grid');
  const originalTile = grid.querySelector('.artist-grid-artist');
  const tileTemplate = originalTile.cloneNode(true);
  const template = profile.cloneNode(true);
  const text = (root, selector, value) => { root.querySelector(selector).textContent = value || ''; };

  function photo(element, path, alt) {
    if (!path) {
      element.hidden = true;
      return;
    }
    element.hidden = false;
    if (path !== element.getAttribute('src')) {
      element.removeAttribute('srcset');
      element.src = path;
    }
    element.alt = alt || '';
  }

  if (edited) {
    originalTile.remove();
    const cards = [...artists].sort((a, b) => a.order - b.order).map(artist => {
      const card = tileTemplate.cloneNode(true);
      const link = card.querySelector('a');
      link.href = '#/artists/' + artist.slug;
      const heading = card.querySelector('h2');
      heading.textContent = artist.name;
      heading.id = 'artist-tile-' + artist.slug;
      link.setAttribute('aria-labelledby', heading.id);
      const src = artist.gridPhoto || artist.portrait;
      photo(card.querySelector('img'), src, artist.gridPhoto ? artist.gridAlt : artist.portraitAlt);
      if (!src) link.classList.remove('artist-tile-photo');
      return card;
    });
    grid.prepend(...cards);
  }

  function showDetail(slug, events) {
    const artist = bySlug.get(slug);
    if (!artist) return null;
    if (!edited && artist === baseline) return artist.name;

    profile.replaceChildren(...template.cloneNode(true).childNodes);
    text(profile, '#profile-title', artist.name);
    text(profile, '.profile-heading .section-eyebrow', artist.role);
    const portrait = profile.querySelector('.profile-portrait');
    photo(portrait.querySelector('img'), artist.portrait, artist.portraitAlt);
    text(portrait, 'figcaption', artist.credit);
    portrait.hidden = !artist.portrait;
    text(profile, '.profile-bio-lead', artist.lead);
    const bio = profile.querySelector('.profile-biography');
    const links = bio.querySelector('.profile-links');
    if (artist.bio !== baseline.bio || artist.slug !== baseline.slug) {
      bio.querySelectorAll('p:not(.profile-bio-lead)').forEach(p => p.remove());
      for (const paragraph of (artist.bio || '').split(/\n\s*\n/).filter(Boolean)) {
        const p = document.createElement('p');
        p.textContent = paragraph;
        links.before(p);
      }
    }
    links.replaceChildren();
    links.setAttribute('aria-label', artist.name + ' links');
    for (const { name, url } of artist.links || []) {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.className = 'text-link';
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.textContent = name;
      const note = document.createElement('span');
      note.className = 'sr-only';
      note.textContent = ' (opens in a new tab)';
      anchor.append(note);
      links.append(anchor);
    }
    const booking = profile.querySelector('.profile-closing>div:last-child a');
    booking.textContent = 'Enquire about ' + artist.name;
    const music = profile.querySelector('.profile-record');
    const featured = artist.selectedRelease || (artist.slug === baseline.slug ? releaseContent.profileReleaseSlug : '');
    const linked = releaseCatalogue.profileCards(artist.slug, featured, artist.slug !== baseline.slug);
    music.innerHTML = linked;
    profile.querySelector('.profile-music').hidden = !linked;
    const event = profile.querySelector('.profile-closing>div:first-child');
    event.innerHTML = events.artistFeature(artist.event);
    event.hidden = !event.innerHTML;
    return artist.name;
  }
  return { showDetail };
})();

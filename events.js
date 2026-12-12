/* Event listings, profiles and calendar links share the same record. */
const labelEvents = (() => {
  const { programme, events } = studioContent.eventData || eventContent;
  const roster = studioContent.artists || artistContent;
  const html = value => String(value || '').replace(/[&<>"']/g, char =>
    ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[char]);
  const calendarText = value => String(value || '').replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n')
    .replace(/;/g,'\\;').replace(/,/g,'\\,');
  const defaultHero = `
    <picture class="service-hero-photo">
      <source media="(max-width:620px)" sizes="100vw"
        srcset="./assets/events-drums-portrait-600.webp 600w, ./assets/events-drums-portrait-1080.webp 1080w" width="1080" height="1350">
      <img src="./assets/events-drums-1920.webp" sizes="100vw"
        srcset="./assets/events-drums-1280.webp 1280w, ./assets/events-drums-1920.webp 1920w"
        alt="Osman Meyredi playing drums onstage." width="1920" height="1080" fetchpriority="high">
    </picture>`;


  const headlinerPhoto = `<figure class="launch-event-photo"><picture>
          <source media="(max-width:620px)" srcset="./assets/osman-audience-portrait-540.webp 540w, ./assets/osman-audience-portrait-810.webp 810w" sizes="90vw">
          <img src="./assets/osman-audience-1280.webp" alt="Osman Meyredi blowing a kiss to the audience during a live performance." width="1280" height="720" loading="lazy">
        </picture><figcaption class="launch-photo-credit">Photo by Daniel Bradburn</figcaption></figure>`;
  const hero = image => `<picture class="service-hero-photo">
    ${image.mobilePhoto ? `<source media="(max-width:620px)" srcset="${html(image.mobilePhoto)}">` : ''}
    <img src="${html(image.photo)}" alt="${html(image.alt)}" width="1920" height="1080" fetchpriority="high">
  </picture>`;
  function describe(event) {
    const route = '#/events/' + event.slug;
    const dateAtNoon = date => new Date(date + 'T12:00:00Z');
    const dateOptions = {day:'numeric', month:'long', year:'numeric'};
    const format = (options, date = event.date) => new Intl.DateTimeFormat('en-GB', {...options, timeZone:event.timezone}).format(dateAtNoon(date));
    const day = format({day:'2-digit'});
    const monthYear = format({month:'long', year:'numeric'});
    const month = format({month:'short'});
    const year = format({year:'numeric'});
    const weekday = format({weekday:'long'});
    const fullDate = format(dateOptions);
    const venueAnnouncement = event.venueRevealBy ? `Location revealed by ${format(dateOptions, event.venueRevealBy)}.` : '';

    const now = new Date();
    const todayParts = new Intl.DateTimeFormat('en-CA', {
      timeZone: event.timezone, year:'numeric', month:'2-digit', day:'2-digit'
    }).formatToParts(now);
    const today = Object.fromEntries(todayParts.map(({ type, value }) => [type, value]));
    const status = event.status !== 'cancelled' && event.date < `${today.year}-${today.month}-${today.day}`
      ? 'past' : event.status;
    const scheduled = status === 'upcoming' || status === 'sold-out';
    const statusText = { 'sold-out':'Sold out', cancelled:'Cancelled', past:'Past event' }[status];
    const statusNote = statusText ? `<p class="live-status">${statusText}</p>` : '';

    // Match the existing calendar UID so imports from either site refer to the same night.
    const calendar = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Meyredi Records//Events//EN', 'BEGIN:VEVENT',
      `UID:${event.slug}-${event.date}@osmanmeyredi.com`,
      `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d{3}/g, '')}`,
      `DTSTART;VALUE=DATE:${event.date.replace(/-/g, '')}`,
      `SUMMARY:${calendarText([event.title,event.headliner].filter(Boolean).join(' · '))}`,
      `LOCATION:${calendarText(event.venue || event.city)}`,
      ...(event.registrationUrl ? [`URL:${event.registrationUrl}`] : []),
      'END:VEVENT', 'END:VCALENDAR', ''
    ].join('\r\n');
    const reminder = scheduled
      ? `<a class="live-action" href="${URL.createObjectURL(new Blob([calendar], { type:'text/calendar;charset=utf-8' }))}" download="${event.slug}.ics">Remind me<span class="sr-only"> (download calendar event)</span></a>` : '';
    return { route, day, monthYear, month, year, weekday, fullDate, venueAnnouncement, scheduled, statusText, statusNote, reminder };
  }
  const listings = events.map(event => ({ event, info:describe(event) }));
  const bySlug = new Map(listings.map(item => [item.event.slug,item]));
  const comingUp = listings.filter(({info}) => info.scheduled).sort((a,b) => a.event.date.localeCompare(b.event.date));
  const past = listings.filter(({info}) => !info.scheduled).sort((a,b) => b.event.date.localeCompare(a.event.date));
  const next = comingUp[0] || past[0];
  const home = studioContent.homeEvent === '' ? null : bySlug.get(studioContent.homeEvent) || next;
  const tile = document.querySelector('.artist-tile-event');
  const feature = document.querySelector('.event-feature');

  function artistFeature(slug) {
    const item = bySlug.get(slug);
    if (!item) return '';
    const { event, info } = item;
    return `<p class="section-eyebrow">Live in ${html(event.city)} / ${info.fullDate}</p><h2>${html(event.title)}</h2><a class="text-link" href="${info.route}">View event</a>`;
  }

  const tileEvent = home || next;
  if (tileEvent) {
    tile.href = tileEvent.info.route;
    const time = tile.querySelector('time');
    time.dateTime = tileEvent.event.date;
    time.textContent = tileEvent.info.fullDate;
  } else {
    tile.closest('li').hidden = true;
  }
  if (home) {
    const { event, info } = home;
    feature.innerHTML = `
      <div class="event-date-block"><span class="event-kicker">${info.statusText || 'Save the date'}</span><time datetime="${event.date}"><span class="event-day">${info.day}</span><span class="event-month">${info.monthYear}</span></time><span class="event-city">${html(event.city)}</span></div>
      <div class="event-copy"><p class="section-eyebrow">Out of the studio.</p><h2 id="event-heading">${html(event.title)}</h2><p class="event-intro">${html(event.introduction)}</p>${info.scheduled ? `<p class="event-announcement">${info.venueAnnouncement}${info.venueAnnouncement && event.lineupAnnouncement ? '<br>' : ''}${html(event.lineupAnnouncement)}</p>` : ''}<a class="text-link" href="${info.route}">View event</a></div>`;
  } else {
    feature.closest('.event-section').hidden = true;
  }
  document.querySelector('.profile-closing>div:first-child').innerHTML = artistFeature('junes-night');

  function schedule(title, id, records) {
    if (!records.length) return '';
    return `<section class="live-band live-schedule" aria-labelledby="${id}"><div class="live-inner">
      <h2 id="${id}">${title}</h2>
      ${records.map(({event,info}) => `<div class="live-schedule-row">
        <time datetime="${event.date}"><span>${info.day}</span><small>${info.month}<br>${info.year}</small></time>
        <div><h3><a href="${info.route}">${html(event.title)}</a></h3><p>${html(event.city)}</p></div>
        ${info.reminder}${info.statusNote}
      </div>`).join('')}
    </div></section>`;
  }
  const brandHero = programme.photo ? hero(programme) : defaultHero;
  document.querySelector('.events-page').innerHTML = `
    <header class="service-hero live-hero">
      ${brandHero}
      <div class="service-hero-copy">
        <p class="section-eyebrow">Events</p>
        <h1 id="events-page-title" tabindex="-1">${html(programme.heading)}</h1>
        <p class="service-tagline">${html(programme.motto)}</p>
      </div>
    </header>
    <p class="launch-photo-credit launch-photo-credit-inset">Photo by Daniel Bradburn</p>
    <div class="live-band">
      <div class="live-inner">
        ${next?.info.scheduled ? `<p class="section-eyebrow live-accent">${html(next.event.title)}</p><p class="live-lead">${html(next.event.arrival)}</p>` : ''}
        <section class="live-split live-ruled" aria-labelledby="events-concerts-title">
          <h2 id="events-concerts-title">${html(programme.concerts.title)}</h2>
          <div>
            <p>${html(programme.concerts.introduction)}</p>
            <p class="live-statement">${html(programme.liveMusic)}</p>
            <p>${html(programme.concerts.players)} ${html(programme.concerts.connection)}</p>
          </div>
        </section>
      </div>
    </div>
    ${next ? `<section class="live-band live-paper" aria-labelledby="events-feature-title">
      <div class="live-inner live-split live-feature">
        <div>
          <p class="section-eyebrow live-accent">${next.info.scheduled ? 'Next up' : 'From the programme'}</p>
          <div class="live-feature-date">
            <time datetime="${html(next.event.date)}"><span class="live-day">${next.info.day}</span><span class="live-month-year">${next.info.monthYear}<small>${next.info.weekday}</small></span></time>
            <span class="live-city">${html(next.event.city)}</span>
          </div>
        </div>
        <div class="live-feature-copy">
          <h2 id="events-feature-title">${html(next.event.title)}</h2>
          <p>At the heart of the night is ${html(next.event.headliner)}. ${html(next.event.music)}</p>
          <a class="text-link" href="${next.info.route}" aria-label="Read more about ${html(next.event.title)}">Read more</a>
          <div class="live-actions">${next.info.reminder}${next.info.statusNote}${next.info.scheduled ? `<p>${html(next.event.lineupAnnouncement)}</p>` : ''}</div>
        </div>
      </div>
    </section>` : ''}
    ${schedule('Coming up','events-schedule-title',comingUp)}
    ${schedule('Past and cancelled events','events-archive-title',past.filter(item => item !== next))}`;

  function showDetail(slug) {
    const item = bySlug.get(slug);
    if (!item) return null;
    const { event, info } = item;
    const { day, weekday, fullDate, venueAnnouncement, scheduled, statusNote, reminder } = info;
    const artist = roster.find(entry => entry.slug === (event.artist || (event.slug === 'junes-night' ? 'osman-meyredi' : '')));
    const registration = event.registrationUrl && scheduled && !statusNote
      ? `<a class="live-action" href="${html(event.registrationUrl)}" target="_blank" rel="noopener noreferrer">${html(event.registrationLabel || 'Get early bird access')}<span class="sr-only"> (opens in a new tab)</span></a>` : '';
    document.querySelector('.event-detail-page').innerHTML = `
      <header class="service-hero live-hero">
        ${event.photo ? hero(event) : event.slug === "junes-night" ? defaultHero : ""}
        <div class="service-hero-copy live-detail-hero-copy">
          <div>
            <a class="section-eyebrow text-link" href="#/events" aria-label="Back to Events">${html(programme.heading)}</a>
            <h1 id="event-detail-title" tabindex="-1">${html(event.title)}</h1>
            ${scheduled ? '<p class="service-tagline">Save the night.</p>' : ''}
          </div>
          <div class="live-hero-date">
            <time datetime="${html(event.date)}">${weekday} <span>${fullDate}</span></time>
            <p>${html(event.city)}</p>
            ${statusNote || registration}
          </div>
        </div>
      </header>
      <p class="launch-photo-credit launch-photo-credit-inset">Photo by Daniel Bradburn</p>
      ${scheduled ? `<section class="live-band" aria-labelledby="event-arrival-title">
        <div class="live-inner">
          <h2 id="event-arrival-title" class="live-motto"><span>Dress up.</span> <span>Sit close.</span> <em>Stay late.</em></h2>
          <div class="live-split live-arrival">
            <p class="live-lead">${html(event.arrival)}</p>
            <div class="live-venue"><h3>${event.venue || event.city}</h3><p>${venueAnnouncement}</p></div>
          </div>
        </div>
      </section>` : ''}
      <section class="live-band live-dark" aria-labelledby="event-experience-title">
        <div class="live-inner live-split">
          <h2 id="event-experience-title">This isn't an ordinary concert.</h2>
          <div><p>${html(event.experience)}</p><p class="live-statement">${html(programme.liveMusic)}</p><p>${html(programme.concerts.connection)}</p></div>
        </div>
      </section>
      <section class="live-band" aria-labelledby="event-headliner-title">
        <div class="live-inner live-split live-headliner">
          ${event.slug === 'junes-night' ? headlinerPhoto : ''}
          <div>
            <h2 id="event-headliner-title">At the heart of the night is <em>${html(event.headliner)}.</em></h2>
            <p>${html(event.music)} ${html(event.lineup)}</p>
            ${event.host ? `<p>${html(event.host)} hosts the night.</p>` : ''}
            ${artist ? `<a class="text-link" href="#/artists/${html(artist.slug)}">Meet ${html(artist.name)}</a>` : ""}
          </div>
        </div>
      </section>
      ${scheduled ? `<section class="live-band live-access" aria-labelledby="event-access-title">
        <div class="live-inner">
          <h2 id="event-access-title">Plan your evening</h2>
          <p class="live-lead">${html(event.venueNote)}</p>
          <div class="live-split live-access-options">
            <div>
              <h3>Tickets and updates</h3>
              ${statusNote || `<p>${html(event.tickets)}</p>`}
              ${registration ? `${registration}` : ''}
              <p>${html(event.lineupAnnouncement)}</p>
            </div>
            <div><h3>Save the date</h3><p>Add ${html(event.title)} to your calendar.</p>${reminder}</div>
          </div>
        </div>
      </section>
      <div class="live-band live-signoff"><div class="live-inner">
        <p>${html(event.signoff || (event.slug === "junes-night" ? event.date === "2028-06-02" ? "See you on the 2nd." : "See you on " + weekday + "." : "See you there."))}</p><p>${html(event.signoffNote ?? (event.slug === "junes-night" ? "And oh, dress up ;)." : ""))}</p>
      </div></div>` : ''}`;
    return event.title;
  }
  return { showDetail, artistFeature };
})();

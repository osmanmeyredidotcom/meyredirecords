const workServices = (() => {
  const { studioPhoto } = studioContent.work || serviceContent;
  const pages = { label: labelPage, production: productionPage, management: managementPage };
  const services = (studioContent.work || serviceContent).services.map(service => ({
    ...service, render: pages[service.slug]
  }));

  const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  const route = service => '#/work-with-us/' + service.slug;
  const figure = image => `
    <figure class="work-photo">
      <img src="${escape(image.src)}" alt="${escape(image.alt)}" width="${image.width}" height="${image.height}" loading="lazy">
      <figcaption>${escape(image.caption)}</figcaption>
    </figure>`;

  if (studioPhoto) document.querySelector('.work-opening').insertAdjacentHTML('beforeend', figure(studioPhoto));
  document.querySelector('.work-options').innerHTML = services.map(service => {
    const id = 'work-option-' + service.slug;
    return `
    <a class="work-option" href="${route(service)}" aria-labelledby="${id}-action ${id}-title">
      <h2 id="${id}-title">${escape(service.label)}</h2>
      <p>${escape(service.summary)}</p>
      <span class="work-option-action" id="${id}-action">FIND OUT MORE</span>
    </a>`;
  }).join('');

  const detail = document.querySelector('.work-detail-page');
  const back = '<div class="work-detail-top"><a class="text-link" href="#/work-with-us">Back to Work with us</a></div>';

  function serviceHero({ hero, title, tagline }) {
    const custom = hero?.photo ? `<picture class="service-hero-photo">
      ${hero.mobilePhoto ? `<source media="(max-width:620px)" srcset="${escape(hero.mobilePhoto)}">` : ''}
      <img src="${escape(hero.photo)}" alt="${escape(hero.alt)}" width="1920" height="${hero.height}" fetchpriority="high">
    </picture>` : '';
    const asset = hero ? './assets/' + escape(hero.asset) : '';
    return `
      <header class="service-hero${hero ? '' : ' launch-text-hero'}">
        ${hero ? (custom || `<picture class="service-hero-photo">
          <source media="(max-width: 620px)" sizes="100vw"
            srcset="${asset}-portrait-600.webp 600w, ${asset}-portrait-1080.webp 1080w"
            width="1080" height="${hero.portraitHeight}">
          <img src="${asset}-1920.webp" sizes="100vw"
            srcset="${asset}-1280.webp 1280w, ${asset}-1920.webp 1920w"
            alt="${escape(hero.alt)}" width="1920" height="${hero.height}" fetchpriority="high">
        </picture>`) : ''}
        <div class="service-hero-copy">
          <a class="section-eyebrow text-link" href="#/work-with-us" aria-label="Back to Work with us">Work with us</a>
          <h1 id="work-detail-title" tabindex="-1">${escape(title)}</h1>
          <p class="service-tagline">${escape(tagline)}</p>
        </div>
      </header>${hero?.asset === 'management-stage' ? '<p class="launch-photo-credit launch-photo-credit-inset">Photo by Daniel Bradburn</p>' : ''}`;
  }

  function serviceScope({ slug, scopeTitle, scope }) {
    return `
      <section class="service-scope service-ruled" aria-labelledby="${slug}-scope-title">
        <h2 id="${slug}-scope-title">${escape(scopeTitle)}</h2>
        <ul role="list">${scope.map(item => `<li>${escape(item)}</li>`).join('')}</ul>
      </section>`;
  }

  function serviceEnquiry({ slug, enquiry }) {
    const noteId = slug + '-enquiry-note';
    return `
      <section class="service-contact service-ruled" aria-labelledby="${slug}-enquiry-title">
        <h2 id="${slug}-enquiry-title">${escape(enquiry.title)}</h2>
        <p>${escape(enquiry.description)}</p>
        <a class="service-enquiry" href="#/contact/${enquiry.topic}"${enquiry.note ? ` aria-describedby="${noteId}"` : ''}>${escape(enquiry.label)}</a>
        ${slug === 'production' ? '<a class="text-link" href="#/contact/demo">Send a demo</a>' : ''}
      ${enquiry.note ? `<p class="service-enquiry-note" id="${noteId}">${escape(enquiry.note)}</p>` : ''}
      </section>`;
  }

  function relatedServices(service) {
    return `
      <section class="service-related service-ruled" aria-labelledby="${service.slug}-related-title">
        <h2 id="${service.slug}-related-title">More ways to work with us</h2>
        <div class="service-related-links">
          ${services.filter(other => other !== service).map(other => `
          <a href="${route(other)}">
            <h3>${escape(other.title)}</h3>
            <p>${escape(other.relatedSummary || other.summary)}</p>
          </a>`).join('')}
        </div>
      </section>`;
  }

  function labelPage(service) {
    const { musicianship, imprints, manager } = service;
    return `
      <article class="service-page label-page">
        ${serviceHero(service)}
        <div class="service-band">
          <div class="service-inner">
            <p class="service-intro">${escape(service.opening)} ${escape(service.summary)}</p>
            <section class="service-split service-ruled" aria-labelledby="label-musicianship-title">
              <h2 id="label-musicianship-title">${escape(musicianship.title)}</h2>
              <div>
                <p>${escape(musicianship.description)}</p>
                <p class="label-statement">${escape(musicianship.statement)}</p>
              </div>
            </section>
            ${serviceScope(service)}
          </div>
        </div>
        <section class="service-band label-imprints" aria-labelledby="label-imprints-title">
          <div class="service-inner">
            <p class="section-eyebrow">Our imprints</p>
            <div class="service-split">
              <h2 id="label-imprints-title">${imprints.title.map(escape).join('<br> ')}</h2>
              <p>${escape(imprints.description)}</p>
            </div>
            <ul class="label-imprint-list" role="list">
              ${imprints.items.map(({time, name, genres, line}) => `
                <li>
                  <time datetime="${escape(time)}">${escape(time)}</time>
                  <h3>${escape(name)}</h3>
                  <p class="label-genres">${escape(genres)}</p>
                  <p class="label-imprint-line">${escape(line)}</p>
                </li>`).join('')}
            </ul>
          </div>
        </section>
        <div class="service-band">
          <div class="service-inner">
            <section class="service-split service-italic-heading" aria-labelledby="label-manager-title">
              <h2 id="label-manager-title">${escape(manager.title)}</h2>
              <p>${escape(manager.description)}</p>
            </section>
            ${serviceEnquiry(service)}
            ${relatedServices(service)}
          </div>
        </div>
      </article>`;
  }

  function productionPage(service) {
    const { musicianship, locations, parts, release } = service;
    return `
      <article class="service-page production-page">
        ${serviceHero(service)}
        <div class="service-band">
          <div class="service-inner">
            <p class="service-intro">${escape(service.opening)}</p>
            <section class="service-split service-ruled" aria-labelledby="production-musicianship-title">
              <h2 id="production-musicianship-title">${musicianship.title.map(escape).join('<br> ')}</h2>
              <div>
                <p>${escape(musicianship.description)}</p>
                <p>${escape(musicianship.outcome)}</p>
              </div>
            </section>
            ${serviceScope(service)}
          </div>
        </div>
        <section class="service-band production-locations" aria-labelledby="production-locations-title">
          <div class="service-inner">
            <p class="section-eyebrow">Where we record</p>
            <div class="service-split">
              <h2 id="production-locations-title">${escape(locations.title)}</h2>
              <p>${escape(locations.description)}</p>
            </div>
            <ul class="production-location-list" role="list">
              ${locations.options.map(({ name, description }) => `
                <li>
                  <h3>${escape(name)}</h3>
                  <p>${escape(description)}</p>
                </li>`).join('')}
            </ul>
          </div>
        </section>
        <div class="service-band">
          <div class="service-inner">
            <section class="service-split" aria-labelledby="production-parts-title">
              <h2 id="production-parts-title" tabindex="-1">${escape(parts.title)}</h2>
              <div>
                <p class="production-parts-lead">${escape(parts.lead)}</p>
                <p>${escape(parts.description)}</p>
              </div>
            </section>
            <section class="service-split service-ruled service-italic-heading" aria-labelledby="production-release-title">
              <h2 id="production-release-title">${escape(release.title)}</h2>
              <p>${escape(release.description)}</p>
            </section>
            ${serviceEnquiry(service)}
            ${relatedServices(service)}
          </div>
        </div>
      </article>`;
  }

  function managementPage(service) {
    const { process, roster, release } = service;
    return `
      <article class="service-page management-page">
        ${serviceHero(service)}
        <div class="service-band">
          <div class="service-inner">
            <p class="service-intro">${escape(service.opening)}</p>
            ${serviceScope(service)}
          </div>
        </div>
        <section class="service-band management-process" aria-labelledby="management-process-title">
          <div class="service-inner">
            <p class="section-eyebrow">How we work</p>
            <h2 id="management-process-title">${escape(process.title)}</h2>
            <div class="management-questions">
              ${process.questions.map(({ title, text }) => `
                <div>
                  <h3>${escape(title)}</h3>
                  <p>${escape(text)}</p>
                </div>`).join('')}
            </div>
            <p class="management-process-summary">${escape(process.description)}</p>
          </div>
        </section>
        <div class="service-band management-terms">
          <div class="service-inner">
            <section class="service-split service-ruled service-italic-heading" aria-labelledby="management-roster-title">
              <h2 id="management-roster-title">${escape(roster.title)}</h2>
              <div>
                <p>${escape(roster.description)}</p>
                <p>${escape(roster.leadership)}</p>
              </div>
            </section>
            <section class="service-split service-ruled service-italic-heading" aria-labelledby="management-release-title">
              <h2 id="management-release-title">${escape(release.title)}</h2>
              <p>${escape(release.description)}</p>
            </section>
            ${serviceEnquiry(service)}
            ${relatedServices(service)}
          </div>
        </div>
      </article>`;
  }

  function showDetail(slug) {
    const service = services.find(item => item.slug === slug);
    if (!service) {
      detail.innerHTML = `${back}
        <div class="work-service-not-found">
          <h1 id="work-detail-title" tabindex="-1">Service not found</h1>
          <p>Explore the services available from Meyredi Records.</p>
        </div>`;
      return 'Service not found';
    }

    detail.innerHTML = service.render(service);
    return service.title;
  }

  return { services, route, showDetail };
})();

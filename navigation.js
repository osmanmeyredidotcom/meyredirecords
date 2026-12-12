const navigation = (studioContent.menu || menuContent).map(item => ({
  ...item, services: item.slug === 'work-with-us' ? workServices.services : null
}));

for (const item of navigation) {
  const link = document.querySelector('.footer-navigation a[href="#/' + item.slug + '"]');
  if (link && studioContent.menu && !Object.hasOwn(studioContent.fragments || {}, link.dataset.studio + '|text0')) link.textContent = item.label;
}

function descriptionContent(item) {
  const description = document.createElement('p');
  description.textContent = item.description;
  const fragment = document.createDocumentFragment();
  fragment.append(description);
  if (item.services) {
    const links = document.createElement('div');
    links.className = 'service-links';
    item.services.forEach(service => {
      const link = document.createElement('a');
      link.href = workServices.route(service);
      link.textContent = service.label;
      links.append(link);
    });
    fragment.append(links);
  }
  return fragment;
}

function renderNavigation(container, mobile) {
  navigation.forEach(item => {
    const row = document.createElement('li');
    row.className = 'nav-item';
    const link = document.createElement('a');
    link.className = 'nav-link';
    link.href = '#/' + item.slug;
    link.dataset.slug = item.slug;
    const label = document.createElement('span');
    label.textContent = item.label;
    link.append(label);
    row.append(link);
    const description = document.createElement('div');
    description.className = mobile ? 'mobile-description' : 'nav-description';
    description.id = (mobile ? 'mobile-' : 'desktop-') + item.slug + '-description';
    description.append(descriptionContent(item));
    if (mobile) {
      const toggle = document.createElement('button');
      toggle.className = 'description-toggle';
      toggle.textContent = '+';
      toggle.setAttribute('aria-label', 'Show details for ' + item.label);
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-controls', description.id);
      toggle.addEventListener('click', () => {
        const expanded = row.classList.toggle('is-expanded');
        toggle.setAttribute('aria-expanded', String(expanded));
        toggle.textContent = expanded ? '−' : '+';
      });
      row.append(toggle);
    } else {
      link.setAttribute('aria-describedby', description.id);
      row.addEventListener('pointerenter', () => row.classList.remove('is-dismissed'));
      row.addEventListener('focusin', () => row.classList.remove('is-dismissed'));
    }
    row.append(description);
    container.append(row);
  });
}

renderNavigation(document.querySelector('#desktop-links'), false);
renderNavigation(document.querySelector('#mobile-links'), true);

const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('.mobile-menu');
const mobileNavigation = document.querySelector('.mobile-navigation');
const main = document.querySelector('main');
const brand = document.querySelector('.brand');
const skipLink = document.querySelector('.skip-link');
const footer = document.querySelector('.site-footer');
const previewPanel = document.querySelector('#preview-player');

function setMenu(open, restoreFocus = true) {
  document.body.classList.toggle('menu-open', open);
  if (open) {
    mobileNavigation.setAttribute('role', 'dialog');
    mobileNavigation.setAttribute('aria-modal', 'true');
    mobileNavigation.setAttribute('aria-label', 'Site navigation');
  } else {
    mobileNavigation.removeAttribute('role');
    mobileNavigation.removeAttribute('aria-modal');
    mobileNavigation.removeAttribute('aria-label');
  }
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.querySelector('.menu-label').textContent = open ? 'Close' : 'Menu';
  menu.inert = !open;
  menu.setAttribute('aria-hidden', String(!open));
  main.inert = open;
  footer.inert = open;
  previewPanel.inert = open;
  brand.inert = open;
  skipLink.inert = open;
  if (open) menu.querySelector('a').focus({ preventScroll: true });
  else if (restoreFocus) menuButton.focus({ preventScroll: true });
}

menuButton.addEventListener('click', () => setMenu(!document.body.classList.contains('menu-open')));
skipLink.addEventListener('click', event => {
  event.preventDefault();
  main.focus({ preventScroll: true });
  main.scrollIntoView({ block: 'start' });
});
document.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    if (document.body.classList.contains('menu-open')) setMenu(false);
  });
});
function dismissDesktopDescriptions() {
  document.querySelectorAll('.desktop-links .nav-item').forEach(row => row.classList.add('is-dismissed'));
}

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    const description = document.activeElement.closest('.nav-description');
    if (description) description.parentElement.querySelector('.nav-link').focus();
    dismissDesktopDescriptions();
    if (document.body.classList.contains('menu-open')) setMenu(false);
  }
  if (event.key !== 'Tab' || !document.body.classList.contains('menu-open')) return;
  const focusable = [menuButton, ...menu.querySelectorAll('a,button')].filter(el => el.getClientRects().length);
  const index = focusable.indexOf(document.activeElement);
  event.preventDefault();
  focusable[(index + (event.shiftKey ? -1 : 1) + focusable.length) % focusable.length].focus();
});

function updateRoute() {
  const { hash } = location;
  const isRoute = hash.startsWith('#/');
  const [slug, detail, ...tail] = isRoute ? hash.slice(2).replace(/\/+$/, '').split('/') : [''];
  const hasExtraPath = tail.length > 0;
  const isHome = !slug && !detail && !hasExtraPath;
  const isPrivacy = slug === 'privacy' && !detail && !hasExtraPath;
  const isContact = slug === 'contact';
  const isAbout = slug === 'about' && !detail && !hasExtraPath;
  const eventTitle = slug === 'events' && detail && !hasExtraPath ? labelEvents.showDetail(detail) : null;
  const isEventsIndex = slug === 'events' && !detail && !hasExtraPath;
  const artistTitle = slug === 'artists' && detail && !hasExtraPath ? artistProfiles.showDetail(detail, labelEvents) : null;
  const isArtistsIndex = slug === 'artists' && !detail && !hasExtraPath;
  const isWorkOverview = slug === 'work-with-us' && !detail && !hasExtraPath;
  const isProductionParts = slug === 'work-with-us' && detail === 'production'
    && tail.length === 1 && tail[0] === 'parts';
  const workTitle = slug === 'work-with-us' && !isWorkOverview
    ? workServices.showDetail(hasExtraPath && !isProductionParts ? null : detail)
    : null;
  const isReleasesIndex = slug === 'releases' && !detail && !hasExtraPath;
  const releaseTitle = slug === 'releases' && !isReleasesIndex
    ? releaseCatalogue.showDetail(hasExtraPath ? null : detail)
    : null;

  const [, selector, title] = [
    [isHome, '.home-opening', ''],
    [isArtistsIndex, '.artists-page', 'Artists'],
    [artistTitle, '.artist-profile-page', artistTitle],
    [isReleasesIndex, '.releases-page', 'Releases'],
    [releaseTitle, '.release-detail-page', releaseTitle],
    [isWorkOverview, '.work-page', 'Work with us'],
    [workTitle, '.work-detail-page', workTitle],
    [isEventsIndex, '.events-page', 'Events'],
    [eventTitle, '.event-detail-page', eventTitle],
    [isAbout, '.about-page', 'Our Story'],
    [isContact, '.contact-page', 'Contact'],
    [isPrivacy, '.privacy-page', 'Privacy notice']
  ].find(([matches]) => matches) || [true, '.missing-page', 'Page not found'];

  const view = main.querySelector(selector);
  if (selector === '.missing-page') {
    const link = view.querySelector('a');
    const label = navigation.find(item => item.slug === slug)?.label || (slug === 'privacy' ? 'Privacy notice' : '');
    link.href = label ? '#/' + slug : '#/';
    link.textContent = 'Back to ' + (label || 'home');
  }
  if (document.body.classList.contains('menu-open')) setMenu(false, false);
  document.body.classList.toggle('home-header', isHome);
  document.querySelectorAll('.nav-link').forEach(link => {
    if (selector !== '.missing-page' && link.dataset.slug === slug) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (isContact) {
    const panel = document.getElementById(detail === 'demo' ? 'contact-demo' : 'contact-hello');
    const options = panel.parentElement;
    if (options.firstElementChild !== panel) options.prepend(panel);
  }
  for (const section of main.children) {
    section.hidden = section !== view && !(isHome && section.classList.contains('home-sections'));
  }
  document.title = title ? title + ' · Meyredi Records' : 'Meyredi Records';

  if (isRoute) {
    const heading = isProductionParts ? document.getElementById('production-parts-title') : view.querySelector('h1');
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
    if (isProductionParts) heading.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  } else if (hash) {
    const target = document.getElementById(hash.slice(1));
    if (target === main || target?.closest('.home-sections')) target.scrollIntoView({ block: 'start' });
  }
}
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#/work-with-us"]');
  if (link && link.hash === location.hash && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
    event.preventDefault();
    dismissDesktopDescriptions();
    updateRoute();
  }
});
window.addEventListener('hashchange', () => {
  dismissDesktopDescriptions();
  updateRoute();
});
window.matchMedia('(min-width: 851px)').addEventListener('change', event => {
  if (event.matches && document.body.classList.contains('menu-open')) setMenu(false, false);
});
updateRoute();

// Keep space for the overlaid header within the viewport-height hero.
const header = document.querySelector('.site-header');
function updateHeaderHeight() {
  document.documentElement.style.setProperty('--header-height', header.getBoundingClientRect().height + 'px');
}
updateHeaderHeight();
new ResizeObserver(updateHeaderHeight).observe(header);

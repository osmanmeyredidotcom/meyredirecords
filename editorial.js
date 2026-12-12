const editorialContent = (() => {
  const copy = studioContent.fragments || {};

  function apply() {
    if (!Object.keys(copy).length) return;
    for (const element of document.querySelectorAll('[data-studio]')) {
      const prefix = element.dataset.studio + '|';
      const text = [...element.childNodes].filter(node => node.nodeType === Node.TEXT_NODE && node.data.trim());
      text.forEach((node, index) => {
        if (Object.hasOwn(copy, prefix + 'text' + index)) {
          node.data = node.data.replace(node.data.trim(), () => copy[prefix + 'text' + index]);
        }
      });
      if (copy[prefix + 'show'] === false) element.hidden = true;
      if (Object.hasOwn(copy, prefix + 'order')) element.dataset.position = copy[prefix + 'order'];
      if (Object.hasOwn(copy, prefix + 'href')) element.href = copy[prefix + 'href'];
      if (element.tagName !== 'IMG') continue;
      const src = copy[prefix + 'src'];
      const mobile = copy[prefix + 'mobile'];
      const picture = element.parentElement.tagName === 'PICTURE' ? element.parentElement : null;
      if (src) {
        element.removeAttribute('srcset');
        element.src = src;
        if (picture && !mobile) {
          picture.querySelectorAll('source').forEach(source => source.remove());
        }
      }
      if (picture && mobile) {
        let source = picture.querySelector('source');
        if (!source) {
          source = document.createElement('source');
          source.media = '(max-width: 620px)';
          picture.prepend(source);
        }
        source.srcset = mobile;
      }
      if (Object.hasOwn(copy, prefix + 'alt')) element.alt = copy[prefix + 'alt'];
    }
  }

  function addTiles() {
    const ordered = (studioContent.tiles || []).slice().sort((a, b) => a.order - b.order);
    for (const tile of ordered) {
      const roster = tile.placement === 'artists';
      const list = document.querySelector(roster ? '.artist-grid' : '.release-catalogue');
      const card = document.createElement(roster ? 'li' : 'article');
      card.className = roster ? 'artist-grid-editorial' : 'catalogue-editorial';
      const inner = document.createElement(tile.link ? 'a' : 'div');
      inner.className = roster ? 'artist-tile' : 'catalogue-tile';
      if (tile.link) inner.href = tile.link;
      const label = document.createElement('span');
      label.className = roster ? 'artist-tile-label' : 'catalogue-tile-label';
      label.textContent = tile.label;
      const title = document.createElement('h2');
      title.textContent = tile.title;
      const copy = document.createElement('div');
      copy.className = roster ? 'artist-tile-copy' : 'catalogue-tile-copy';
      copy.append(title);
      if (tile.description) {
        const paragraph = document.createElement('p');
        paragraph.textContent = tile.description;
        copy.append(paragraph);
      }
      if (tile.photo) {
        const photo = document.createElement('img');
        photo.src = tile.photo;
        photo.alt = tile.alt || '';
        photo.loading = 'lazy';
        inner.classList.add('studio-tile-image');
        inner.append(photo);
      }
      inner.append(label, copy);
      card.append(inner);
      card.dataset.position = tile.order;
      list.append(card);
    }
  }

  addTiles();
  apply();
  for (const list of document.querySelectorAll('.artist-grid,.release-catalogue')) {
    const items = [...list.children].filter(item => item.hasAttribute('data-position'));
    const ordered = items.slice().sort((a,b) => Number(a.dataset.position) - Number(b.dataset.position));
    if (items.every((item,index) => item === ordered[index])) continue;
    const places = items.map(item => {
      const marker = document.createComment('editorial tile position');
      item.replaceWith(marker);
      return marker;
    });
    places.forEach((marker,index)=>marker.replaceWith(ordered[index]));
  }
  return { apply };
})();

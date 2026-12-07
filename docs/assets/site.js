(() => {
  'use strict';
  // Local, dependency-free photo viewer. The original image links remain usable without JS.
  const galleries = [...document.querySelectorAll('main .gallery')];
  if (galleries.length && typeof HTMLDialogElement !== 'undefined') {
    const dialog = document.createElement('dialog');
    dialog.className = 'photo-lightbox';
    dialog.setAttribute('aria-label', 'Photo gallery');
    const stage = document.createElement('div'); stage.className = 'photo-stage';
    const image = document.createElement('img'); image.alt = '';
    stage.append(image);
    function control(cls, text, label) {
      const b = document.createElement('button'); b.type = 'button';
      b.className = 'photo-control ' + cls; b.textContent = text;
      b.setAttribute('aria-label', label); stage.append(b); return b;
    }
    const close = control('photo-close', '×', 'Close / Chiudi');
    const prev = control('photo-prev', '‹', 'Previous photo / Foto precedente');
    const next = control('photo-next', '›', 'Next photo / Foto successiva');
    dialog.append(stage); document.body.append(dialog);
    let links = [], index = 0, trigger = null, startX = null;
    function show(i) {
      index = (i + links.length) % links.length;
      image.src = links[index].href;
      image.alt = links[index].querySelector('img')?.alt || 'Fotografia';
    }
    for (const gallery of galleries) {
      const items = [...gallery.querySelectorAll('a[href]')].filter(a => a.querySelector('img'));
      items.forEach((a, i) => a.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault(); links = items; trigger = a; show(i);
        prev.hidden = next.hidden = links.length < 2; dialog.showModal(); close.focus();
      }));
    }
    close.addEventListener('click', () => dialog.close());
    prev.addEventListener('click', () => show(index - 1));
    next.addEventListener('click', () => show(index + 1));
    dialog.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); show(index + (e.key === 'ArrowRight' ? 1 : -1)); }
    });
    stage.addEventListener('click', e => { if (e.target === stage) dialog.close(); });
    image.addEventListener('touchstart', e => { startX = e.changedTouches[0].clientX; }, {passive:true});
    image.addEventListener('touchend', e => { if (startX !== null) {const dx = e.changedTouches[0].clientX - startX; if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));} startX = null; }, {passive:true});
    dialog.addEventListener('close', () => { image.removeAttribute('src'); if(trigger) trigger.focus(); });
  }
  // No third-party map request before an explicit click.
  for (const panel of document.querySelectorAll('.map-panel')) {
    const button = panel.querySelector('.map-load');
    button.addEventListener('click', () => {
      const url = new URL(panel.dataset.mapUrl);
      if (url.origin !== 'https://www.openstreetmap.org' || url.pathname !== '/export/embed.html') return;
      const frame = document.createElement('iframe'); frame.src = url.href;
      frame.title = panel.dataset.mapTitle || 'OpenStreetMap';
      frame.referrerPolicy = 'no-referrer'; frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-popups');
      button.replaceWith(frame); panel.querySelector('.map-note')?.remove();
    }, {once:true});
  }
})();

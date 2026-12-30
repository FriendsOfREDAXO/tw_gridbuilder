/** Seite im Panel des Frontends: meldet Eingaben und das Speichern an die Website, die sie eingebettet hat. */
(() => {
  'use strict';
  const form = document.querySelector('[data-twgb-slot-form]');
  if (window.parent === window) {
    return;
  }
  const send = (type, data = {}) => parent.postMessage({ twgb: type, ...data }, location.origin);
  const read = () => new URLSearchParams([...new FormData(form)].filter(([name, value]) => name.startsWith('twgb_slot[') && typeof value === 'string')).toString();

  if (!form) {
    send('ready');
    return;
  }
  send(form.dataset.twgbSlotForm === 'saved' ? 'saved' : 'ready');

  let last = null;
  let timer;
  const check = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const raw = read();
      if (raw !== last) {
        last = raw;
        send('preview', { raw });
      }
    }, 300);
  };
  // erst nach dem Einrichten der Felder merken, was der Ausgangszustand ist
  setTimeout(() => {
    last ??= read();
    ['input', 'change', 'click', 'keyup'].forEach((type) => document.addEventListener(type, check));
  }, 300);

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('dialog[open], :popover-open')) {
      send('close');
    }
  });
})();

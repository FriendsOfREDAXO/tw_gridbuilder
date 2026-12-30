/** Bearbeiten im Frontend: Module anklicken, im Panel mit dem Formular aus dem Backend ändern. */
(() => {
  'use strict';
  const config = JSON.parse(document.currentScript.dataset.twgbFe);
  const { text } = config;
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  const host = el('div');
  const shadow = host.attachShadow({ mode: 'open' });
  const toggle = el('button', { type: 'button', className: 'toggle', textContent: text.edit });
  const frames = el('div', { hidden: true });
  const panel = el('div', { className: 'panel', hidden: true });
  panel.setAttribute('role', 'dialog');
  panel.setAttribute('aria-label', text.title);
  const iframe = el('iframe', { title: text.title });
  const close = el('button', { type: 'button', textContent: text.close });
  const header = el('header');
  header.append(el('span', { textContent: text.title }), close);
  panel.append(header, iframe);
  toggle.setAttribute('aria-pressed', 'false');

  let items = [];
  let active = null;
  let dirty = false;
  let request = 0;

  /** Der Rahmen folgt dem Inhalt; das Element selbst hat kein eigenes Kästchen (display: contents). */
  function boxOf(slot) {
    const range = document.createRange();
    range.selectNodeContents(slot);
    return range.getBoundingClientRect();
  }

  function place() {
    for (const { slot, frame } of items) {
      const box = boxOf(slot);
      const pad = box.width && box.height ? 0 : 12;
      Object.assign(frame.style, { left: box.left - pad + 'px', top: box.top - pad + 'px', width: Math.max(box.width, 24) + 2 * pad + 'px', height: Math.max(box.height, 24) + 2 * pad + 'px' });
    }
  }

  function setEditing(on) {
    toggle.setAttribute('aria-pressed', String(on));
    toggle.textContent = on ? text.done : text.edit;
    frames.hidden = !on;
    frames.replaceChildren();
    items = [];
    try { sessionStorage.setItem('twgb-editing', on ? '1' : ''); } catch { /* ohne Merken */ }
    if (!on) {
      return;
    }
    for (const slot of document.querySelectorAll('[data-twgb-slot]')) {
      const frame = el('div', { className: 'frame' });
      const button = el('button', { type: 'button', textContent: text.title });
      button.setAttribute('aria-label', `${text.title}: ${slot.dataset.twgbName} (${items.length + 1})`);
      button.addEventListener('click', () => open(slot, button));
      frame.append(button);
      frames.append(frame);
      items.push({ slot, frame, button });
    }
    place();
  }

  const slotAt = (node) => items.find(({ slot }) => slot.contains(node));

  function open(slot, opener) {
    if (active || panel.hidden === false) {
      if (!leave()) {
        return;
      }
    }
    const { twgbSlice: slice, twgbLanguage: language, twgbRevision: revision, twgbCell: cell, twgbSlot: id } = slot.dataset;
    active = { slot, opener, html: slot.innerHTML, data: { slice, language, revision, cell, slot: id } };
    items.forEach((item) => item.frame.classList.toggle('active', item.slot === slot));
    iframe.src = config.editor + (config.editor.includes('?') ? '&' : '?') + new URLSearchParams(active.data);
    panel.hidden = false;
    close.focus();
  }

  /** Verwirft die Vorschau; nicht gespeicherte Eingaben nur nach Rückfrage. */
  function leave() {
    if (dirty && !window.confirm(text.unsaved)) {
      return false;
    }
    if (active && dirty) {
      active.slot.innerHTML = active.html;
    }
    request++;
    dirty = false;
    panel.hidden = true;
    iframe.src = 'about:blank';
    items.forEach((item) => item.frame.classList.remove('active'));
    active?.opener?.focus();
    active = null;
    place();
    return true;
  }

  async function preview(raw) {
    const current = active;
    const number = ++request;
    const response = await fetch(config.preview, { method: 'POST', body: new URLSearchParams({ ...current.data, raw }) }).catch(() => null);
    const html = response?.ok ? (await response.json()).html : null;
    if (number !== request || active !== current || html === null) {
      return null;
    }
    current.slot.innerHTML = html;
    place();
    return html;
  }

  window.addEventListener('message', async (event) => {
    if (event.source !== iframe.contentWindow || event.origin !== location.origin || !active) {
      return;
    }
    switch (event.data?.twgb) {
      case 'preview':
        dirty = true;
        preview(event.data.raw);
        break;
      case 'saved': {
        dirty = false;
        const current = active;
        const html = await preview('');
        if (html !== null) {
          current.html = html;
        }
        break;
      }
      case 'close':
        leave();
        break;
    }
  });

  document.addEventListener('click', (event) => {
    const item = frames.hidden ? null : slotAt(event.target);
    if (item) {
      // im Bearbeiten-Modus öffnet ein Klick das Modul, auch wenn er auf einem Link landet
      event.preventDefault();
      event.stopPropagation();
      open(item.slot, item.button);
    }
  }, true);
  document.addEventListener('mousemove', (event) => {
    if (!frames.hidden && !active) {
      const hovered = slotAt(event.target);
      items.forEach((item) => item.frame.classList.toggle('active', item === hovered));
    }
  });
  shadow.addEventListener('keydown', (event) => event.key === 'Escape' && !panel.hidden && leave());
  window.addEventListener('beforeunload', (event) => dirty && event.preventDefault());
  window.addEventListener('scroll', place, { passive: true, capture: true });
  window.addEventListener('resize', place);
  window.addEventListener('load', place);
  toggle.addEventListener('click', () => (active && !leave()) || setEditing(frames.hidden));
  close.addEventListener('click', leave);

  const css = el('link', { rel: 'stylesheet', href: config.css });
  css.addEventListener('load', () => {
    let on = false;
    try { on = sessionStorage.getItem('twgb-editing') === '1'; } catch { /* ohne Merken */ }
    if (on) {
      setEditing(true);
    }
  });
  // sichtbar erst mit Gestaltung
  shadow.append(css, toggle, frames, panel);
  document.body.append(host);
})();

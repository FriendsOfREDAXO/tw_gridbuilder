/**
 * Bearbeiten im Frontend: Texte direkt auf der Seite tippen, Spaltenbreiten ziehen, alles andere im Panel mit dem
 * Formular aus dem Backend ändern.
 *
 * Texte auf der Seite und die Griffe zwischen den Spalten sind angelehnt an das AddOn „fluid“,
 * Copyright (c) 2026 KLXM Crossmedia GmbH and contributors, MIT-Lizenz, siehe LICENSE.md.
 */
(() => {
  'use strict';
  const config = JSON.parse(document.currentScript.dataset.twgbFe);
  const { text } = config;
  const el = (tag, props = {}) => Object.assign(document.createElement(tag), props);

  /** Stift als Zeichnung, damit nichts vom Zeichensatz der Website abhängt */
  function pencil() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', 'M4 20l1-5L16 4l4 4L9 19zM13.5 6.5l4 4');
    svg.append(path);
    return svg;
  }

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
  const status = el('span', { className: 'status' });
  status.setAttribute('role', 'status');
  const discard = el('button', { type: 'button', textContent: text.discard, hidden: true });
  const save = el('button', { type: 'button', className: 'primary', textContent: text.save, hidden: true });
  const bar = el('div', { className: 'bar' });
  bar.append(status, discard, save, toggle);

  const remember = (key, value) => { try { sessionStorage.setItem(key, value); } catch { /* ohne Merken */ } };
  const recall = (key) => { try { const value = sessionStorage.getItem(key); sessionStorage.removeItem(key); return value; } catch { return null; } };

  // Nur mit diesem Cookie enthält die Seite die Angaben zum Bearbeiten, deshalb lädt sie beim Umschalten neu.
  const editing = document.cookie.split('; ').includes(config.cookie + '=1');
  let items = [];
  let grips = [];
  /** Seit dem Öffnen des Panels wurde gespeichert oder eine Vorschau gezeigt: die Seite ist nicht mehr die geladene */
  let stale = false;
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
      // der Stift sitzt über dem Rahmen, am oberen Rand des Fensters darin
      frame.classList.toggle('inside', box.top - pad < 30);
      Object.assign(frame.style, { left: box.left - pad + 'px', top: box.top - pad + 'px', width: Math.max(box.width, 24) + 2 * pad + 'px', height: Math.max(box.height, 24) + 2 * pad + 'px' });
    }
    grips.forEach((grip) => grip.place());
  }

  function reload() {
    dirty = false;
    texts.clear();
    columns.clear();
    location.reload();
  }

  function setEditing(on) {
    document.cookie = `${config.cookie}=${on ? 1 : ''}; path=/; SameSite=Lax${on ? '' : '; max-age=0'}`;
    reload();
  }

  function start() {
    toggle.setAttribute('aria-pressed', 'true');
    toggle.textContent = text.done;
    frames.hidden = false;
    for (const slot of document.querySelectorAll('[data-twgb-slot]')) {
      const frame = el('div', { className: 'frame' });
      const button = el('button', { type: 'button', title: text.title });
      button.append(pencil());
      button.setAttribute('aria-label', `${text.title}: ${slot.dataset.twgbName} (${items.length + 1})`);
      button.addEventListener('click', () => open(slot, button));
      frame.append(button);
      frames.append(frame);
      items.push({ slot, frame, button });
    }
    document.querySelectorAll('[data-twgb-text]').forEach(prepareText);
    document.querySelectorAll('[data-twgb-row]').forEach(prepareColumns);
    place();
    const message = recall('twgb-message');
    if (message) {
      say(message);
      setTimeout(() => status.textContent === message && say(''), 4000);
    }
    items[recall('twgb-focus')]?.button.focus({ preventScroll: true });
  }

  const slotAt = (node) => items.find(({ slot }) => slot.contains(node));

  function open(slot, opener) {
    // das Formular beginnt mit dem gespeicherten Stand, getippte Texte fehlten darin
    if (texts.size || columns.size) {
      say(text.first, true);
      save.focus();
      return;
    }
    if (active) {
      const next = items.findIndex((item) => item.slot === slot);
      if (stale || dirty) {
        remember('twgb-open', next);
      }
      if (!leave()) {
        recall('twgb-open');
        return;
      }
      if (stale) {
        return;
      }
    }
    const { twgbSlice: slice, twgbLanguage: language, twgbRevision: revision, twgbCell: cell, twgbSlot: id } = slot.dataset;
    lock(true);
    active = { slot, opener, data: { slice, language, revision, cell, slot: id } };
    items.forEach((item) => item.frame.classList.toggle('active', item.slot === slot));
    iframe.src = config.editor + (config.editor.includes('?') ? '&' : '?') + new URLSearchParams(active.data);
    panel.hidden = false;
    close.focus();
  }

  /** Schließt das Panel; nicht gespeicherte Eingaben nur nach Rückfrage. */
  function leave() {
    if (dirty && !window.confirm(text.unsaved)) {
      return false;
    }
    if (stale || dirty) {
      // die neu geladene Seite zeigt den gespeicherten Stand und lässt sich wieder ganz bearbeiten
      stale = true;
      remember('twgb-focus', items.findIndex((item) => item.slot === active?.slot));
      reload();
      return true;
    }
    request++;
    panel.hidden = true;
    iframe.src = 'about:blank';
    items.forEach((item) => item.frame.classList.remove('active'));
    active?.opener?.focus();
    active = null;
    lock(false);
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
        stale = true;
        preview('');
        break;
      }
      case 'close':
        leave();
        break;
    }
  });

  // ── Texte direkt auf der Seite ─────────────────────────────────────────

  /** Geänderte Texte: Element des Moduls → Feldname → { value, version } */
  const texts = new Map();
  /** Geänderte Zeilen: Element der Zeile → Breiten */
  const columns = new Map();

  /** Texte und Griffe ruhen, solange das Panel offen ist oder gespeichert wird: Danach lädt die Seite neu. */
  let locked = false;
  const locks = [];
  function lock(on) {
    locked = on;
    locks.forEach((set) => set(on));
  }

  function say(message, error = false) {
    status.textContent = message;
    status.classList.toggle('error', error);
  }

  function showPending() {
    const pending = texts.size + columns.size > 0;
    save.hidden = discard.hidden = !pending;
    // zuerst speichern oder verwerfen, dann beenden
    toggle.hidden = pending;
    say(pending ? text.pending : '');
  }

  /** Der Text eines Elements ohne Umweg über innerText, das auch `text-transform` anwendet. */
  function read(node) {
    let value = '';
    for (const child of node.childNodes) {
      value += child.nodeType === Node.TEXT_NODE ? child.data : child.nodeName === 'BR' ? '\n' : read(child);
    }
    return value;
  }

  function setText(element, value, original) {
    const slot = element.closest('[data-twgb-slot]');
    const fields = texts.get(slot) ?? new Map();
    if (value === original) {
      fields.delete(element.dataset.twgbText);
    } else {
      fields.set(element.dataset.twgbText, { value, version: element.dataset.twgbVersion });
    }
    fields.size ? texts.set(slot, fields) : texts.delete(slot);
    showPending();
    place();
  }

  function prepareText(element) {
    const { twgbMode: mode, twgbText: name } = element.dataset;
    if (mode === 'rich') {
      prepareRich(element);
      return;
    }
    const lines = mode === 'lines';
    const original = read(element);
    const setLocked = (on) => {
      element.contentEditable = on ? 'false' : 'plaintext-only';
      if (!on && element.contentEditable !== 'plaintext-only') {
        element.contentEditable = 'true';
      }
    };
    setLocked(false);
    locks.push(setLocked);
    element.setAttribute('role', 'textbox');
    element.setAttribute('aria-label', element.dataset.twgbLabel);
    element.setAttribute('aria-multiline', String(lines));
    element.addEventListener('input', () => {
      let value = read(element);
      if (!original.includes('\u00a0')) {
        value = value.replaceAll('\u00a0', ' ');
      }
      // am Ende hält der Browser einen zusätzlichen Umbruch für die Schreibmarke
      value = lines ? (original.endsWith('\n') ? value : value.replace(/\n$/, '')) : value.replace(/\s*\n\s*/g, ' ');
      setText(element, value, original);
      // derselbe Text an einer zweiten Stelle des Moduls
      for (const twin of element.closest('[data-twgb-slot]').querySelectorAll(`[data-twgb-text="${name}"]`)) {
        if (twin !== element) {
          twin.replaceChildren(...[...element.childNodes].map((node) => node.cloneNode(true)));
        }
      }
    });
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' && !lines && !event.isComposing) {
        event.preventDefault();
      }
    });
    element.addEventListener('paste', (event) => {
      event.preventDefault();
      const pasted = event.clipboardData.getData('text/plain').replaceAll('\r\n', '\n');
      document.execCommand('insertText', false, lines ? pasted : pasted.replace(/\s*\n\s*/g, ' '));
    });
    element.addEventListener('drop', (event) => event.preventDefault());
  }

  /** Formatierter Text: Der Editor startet erst beim ersten Klick oder Fokus. */
  function prepareRich(element) {
    // steht das Element allein in seinem Elternelement, übernimmt dieses: so gelten die Abstände der Website weiter
    const parent = element.parentElement;
    const alone = [...parent.childNodes].every((node) => node === element || (node.nodeType === Node.TEXT_NODE && !node.data.trim()));
    if (alone && parent.matches('div') && !parent.matches('[data-twgb-slot], .twgb-cell')) {
      Object.assign(parent.dataset, element.dataset);
      element.replaceWith(...element.childNodes);
      element = parent;
    }
    const original = element.dataset.twgbValue;
    let starting = false;
    const mount = async (point) => {
      if (starting || locked) {
        return;
      }
      starting = true;
      const before = document.activeElement;
      const api = window.RexTiptap;
      await api?.load?.();
      // wer inzwischen weitergegangen ist, wird nicht zurückgeholt
      const stays = document.activeElement === before && !locked;
      const instance = api?.inline?.(element, config.profiles[element.dataset.twgbProfile], { value: original, label: element.dataset.twgbLabel });
      if (!instance) {
        starting = false;
        say(text.editor, true);
        return;
      }
      // ab jetzt hat das Feld des Editors Rolle und Namen
      ['tabindex', 'role', 'aria-label'].forEach((name) => element.removeAttribute(name));
      const setLocked = (on) => instance.editor.setEditable(!on, false);
      setLocked(locked);
      locks.push(setLocked);
      element.addEventListener('rex-tiptap:change', (event) => setText(element, event.detail.value, original));
      if (!stays) {
        return;
      }
      const position = point ? instance.editor.view.posAtCoords(point) : null;
      instance.editor.chain().focus(position ? position.pos : 'end').run();
      place();
    };
    element.tabIndex = 0;
    element.setAttribute('role', 'textbox');
    element.setAttribute('aria-label', element.dataset.twgbLabel);
    element.setAttribute('aria-multiline', 'true');
    element.addEventListener('focus', () => mount(null));
    element.addEventListener('pointerdown', (event) => {
      if (!starting && !locked) {
        event.preventDefault();
        mount({ left: event.clientX, top: event.clientY });
      }
    });
  }

  // ── Griffe zwischen den Spalten ────────────────────────────────────────

  const fill = (message, ...values) => values.reduce((result, value, i) => result.replace(`{${i}}`, value), message);

  function prepareColumns(row) {
    const cells = [...row.children];
    const before = row.dataset.twgbSpans.split('-').map(Number);
    let spans = [...before];
    const own = [];

    function apply(next) {
      row.classList.replace('twgb-row--span-' + spans.join('-'), 'twgb-row--span-' + next.join('-'));
      cells.forEach((cell, i) => {
        cell.classList.replace('col-span-' + spans[i], 'col-span-' + next[i]);
        cell.classList.replace('twgb-cell--span-' + spans[i], 'twgb-cell--span-' + next[i]);
      });
      spans = next;
      String(spans) === String(before) ? columns.delete(row) : columns.set(row, spans);
      showPending();
      own.forEach((grip) => grip.label());
      place();
    }

    cells.slice(0, -1).forEach((cell, i) => {
      const button = el('button', { type: 'button', className: 'grip' });
      const tip = el('span', { className: 'tip' });
      tip.setAttribute('aria-hidden', 'true');
      button.append(tip);
      button.setAttribute('role', 'slider');
      button.setAttribute('aria-label', fill(text.columns, i + 1, i + 2));
      button.setAttribute('aria-valuemin', '1');
      const pair = before[i] + before[i + 1];
      button.setAttribute('aria-valuemax', String(pair - 1));

      const resize = (width) => {
        const left = Math.max(1, Math.min(pairNow() - 1, width));
        if (left !== spans[i]) {
          apply(spans.with(i, left).with(i + 1, pairNow() - left));
        }
      };
      const pairNow = () => spans[i] + spans[i + 1];

      const grip = {
        label() {
          tip.textContent = `${spans[i]} | ${spans[i + 1]}`;
          button.setAttribute('aria-valuemax', String(pairNow() - 1));
          button.setAttribute('aria-valuenow', String(spans[i]));
          button.setAttribute('aria-valuetext', fill(text.width, spans[i], spans[i + 1]));
        },
        place() {
          const [a, b] = [cell.getBoundingClientRect(), cells[i + 1].getBoundingClientRect()];
          // untereinander oder in der nächsten Reihe gibt es nichts zu ziehen
          button.hidden = b.left < a.right - 1 || b.top >= a.bottom || a.top >= b.bottom || pairNow() < 2;
          const [top, bottom] = [Math.min(a.top, b.top), Math.max(a.bottom, b.bottom)];
          Object.assign(button.style, { left: (a.right + b.left) / 2 + 'px', top: top + 'px', height: bottom - top + 'px' });
        },
      };

      button.addEventListener('pointerdown', (event) => {
        if (event.button || locked) {
          return;
        }
        event.preventDefault();
        button.focus({ preventScroll: true });
        button.setPointerCapture(event.pointerId);
        button.classList.add('drag');
        const [from, width] = [event.clientX, spans[i]];
        // Breite eines Zwölftels samt Abstand
        const unit = (row.getBoundingClientRect().width + (parseFloat(getComputedStyle(row).columnGap) || 0)) / 12;
        const move = (e) => locked || resize(width + Math.round((e.clientX - from) / unit));
        const end = () => {
          button.classList.remove('drag');
          button.removeEventListener('pointermove', move);
        };
        button.addEventListener('pointermove', move);
        button.addEventListener('lostpointercapture', end, { once: true });
      });
      button.addEventListener('keydown', (event) => {
        const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key];
        if (step && !locked) {
          event.preventDefault();
          resize(spans[i] + step);
        }
      });
      grip.label();
      own.push(grip);
      frames.append(button);
    });
    grips.push(...own);
  }

  // ── Speichern ──────────────────────────────────────────────────────────

  async function saveAll() {
    if (save.hidden || save.disabled) {
      return;
    }
    const base = ({ twgbSlice: slice, twgbLanguage: language, twgbRevision: revision }) => ({ slice, language, revision });
    const body = new URLSearchParams({
      texts: JSON.stringify([...texts].map(([slot, fields]) => ({
        ...base(slot.dataset),
        cell: slot.dataset.twgbCell,
        slot: slot.dataset.twgbSlot,
        texts: Object.fromEntries([...fields].map(([name, { value }]) => [name, value])),
        versions: Object.fromEntries([...fields].map(([name, { version }]) => [name, version])),
      }))),
      columns: JSON.stringify([...columns].map(([row, spans]) => ({
        ...base(row.dataset), row: row.dataset.twgbRow, before: row.dataset.twgbSpans, spans: spans.join('-'),
      }))),
    });
    save.disabled = discard.disabled = true;
    lock(true);
    say(text.saving);
    // ohne gültige Sitzung kommt statt JSON eine ganze Seite zurück
    const result = await fetch(config.save, { method: 'POST', body }).then((response) => response.json()).catch(() => ({}));
    if (result.saved) {
      remember('twgb-message', text.saved);
      reload();
      return;
    }
    save.disabled = discard.disabled = false;
    lock(false);
    say(result.error || text.failed, true);
  }

  save.addEventListener('click', saveAll);
  discard.addEventListener('click', reload);
  document.addEventListener('keydown', (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key === 's' && !save.hidden) {
      event.preventDefault();
      saveAll();
    }
  });

  // beim Tippen stört der Rahmen
  document.addEventListener('focusin', (event) => frames.classList.toggle('typing', !!inText(event.target)));
  document.addEventListener('focusout', () => frames.classList.remove('typing'));

  // Text markieren endet oft außerhalb des Textes; der Klick soll dann nicht das Panel öffnen
  let pressedInText = false;
  const inText = (node) => node.closest?.('[data-twgb-text]');
  document.addEventListener('pointerdown', (event) => { pressedInText = !!inText(event.target); }, true);

  document.addEventListener('click', (event) => {
    const item = frames.hidden ? null : slotAt(event.target);
    if (!item) {
      return;
    }
    if (locked && !active) {
      event.preventDefault();
      return;
    }
    if (!locked && (inText(event.target) || pressedInText)) {
      // tippen statt einem Link folgen
      if (event.target.closest('a')) {
        event.preventDefault();
      }
      return;
    }
    // neben den Texten öffnet ein Klick das Formular, auch wenn er auf einem Link landet
    event.preventDefault();
    event.stopPropagation();
    open(item.slot, item.button);
  }, true);
  document.addEventListener('mousemove', (event) => {
    // auf dem Weg zum Stift über dem Rahmen bleibt das Modul gewählt
    if (!frames.hidden && !active && event.target !== host) {
      const hovered = slotAt(event.target);
      // über einem Text zeigt schon er selbst einen Rahmen
      frames.classList.toggle('over-text', !!inText(event.target));
      items.forEach((item) => item.frame.classList.toggle('active', item === hovered));
    }
  });
  shadow.addEventListener('keydown', (event) => event.key === 'Escape' && !panel.hidden && leave());
  window.addEventListener('beforeunload', (event) => (dirty || texts.size || columns.size) && event.preventDefault());
  window.addEventListener('scroll', place, { passive: true, capture: true });
  window.addEventListener('resize', place);
  window.addEventListener('load', place);
  toggle.addEventListener('click', () => {
    if (dirty && !window.confirm(text.unsaved)) {
      return;
    }
    setEditing(!editing);
  });
  new ResizeObserver(place).observe(document.body);
  close.addEventListener('click', leave);

  const css = el('link', { rel: 'stylesheet', href: config.css });
  css.addEventListener('load', () => {
    if (!editing) {
      return;
    }
    // nur diese Regeln wirken auf der Seite selbst
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(`
      [data-twgb-text] { cursor: text; border-radius: 3px; }
      [data-twgb-text]:hover { outline: 1px dashed #1f5fa8; outline-offset: 3px; }
      [data-twgb-text]:focus { outline: 2px solid #1f5fa8; outline-offset: 3px; }
      [data-twgb-text]:empty { display: inline-block; min-width: 4ch; min-height: 1em; }`);
    document.adoptedStyleSheets.push(sheet);
    start();
    const next = recall('twgb-open');
    if (items[next]) {
      open(items[next].slot, items[next].button);
    }
  });
  // sichtbar erst mit Gestaltung
  shadow.append(css, frames, bar, panel);
  document.body.append(host);
})();

/**
 * Editor des Rasters im Backend.
 *
 * Quelle: tools/editor.js und tools/template.mjs, gebaut mit `npm run build` im Ordner tools.
 * assets/tw-gridbuilder.js nicht direkt ändern.
 */
(() => {
  'use strict';

  const { createApp, reactive, nextTick, watch, ref } = Vue;
  const { render } = (() => { /* TEMPLATE */ })();

  const FIELD = 'twgb_slot[';
  const ROW_SPACING = { py_top: '3', py_bottom: '3', gap: '4', mt: '0', mb: '0', mx: '0' };
  const CELL_SPACING = { py_top: '0', py_bottom: '0', px: '0', mt: '0', mb: '0', mx: '0' };
  const SHARED = {
    bg: '', bg_image: '', bg_video: '', surface: '', text_align: '', custom_class: '',
    anim: '', anim_delay: '', anim_duration: '', link: '', link_label: '',
    radius_tl: '0', radius_tr: '0', radius_bl: '0', radius_br: '0', shadow_hover: false,
  };
  const CORNERS = ['tl', 'tr', 'bl', 'br'];
  const RADII = ['0', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', 'full'];
  const CLIP = { row: 'twgb_redaxo6_row_v1', cell: 'twgb_redaxo6_cell_v1' };

  const PRESETS = {
    2: [['½ ½', [6, 6]], ['⅓ ⅔', [4, 8]], ['⅔ ⅓', [8, 4]], ['¼ ¾', [3, 9]], ['¾ ¼', [9, 3]]],
    3: [['⅓ ⅓ ⅓', [4, 4, 4]], ['¼ ½ ¼', [3, 6, 3]], ['¼ ¼ ½', [3, 3, 6]], ['½ ¼ ¼', [6, 3, 3]], ['⅙ ⅔ ⅙', [2, 8, 2]]],
    4: [['¼ ¼ ¼ ¼', [3, 3, 3, 3]], ['½ ⅙ ⅙ ⅙', [6, 2, 2, 2]], ['⅙ ⅙ ⅙ ½', [2, 2, 2, 6]], ['⅙ ⅙ ½ ⅙', [2, 2, 6, 2]], ['⅙ ½ ⅙ ⅙', [2, 6, 2, 2]]],
    5: [['gleich', [2, 3, 2, 3, 2]], ['⅓ + 4 × ⅙', [4, 2, 2, 2, 2]], ['4 × ⅙ + ⅓', [2, 2, 2, 2, 4]], ['⅓ in der Mitte', [2, 2, 4, 2, 2]]],
  };
  const presets = Object.fromEntries(Object.entries(PRESETS).map(([n, list]) => [n, list.map(([label, spans]) => ({ label, spans }))]));

  const options = (list) => list.map(([value, label]) => ({ value, label }));
  const OPTIONS = {
    containerOptions: options([['standard', 'Standard'], ['full', 'Volle Breite']]),
    contentWidthOptions: options([['standard', 'Standard'], ['full', 'Volle Breite']]),
    textAlignOptions: options([['', 'Links'], ['text-center', 'Mitte'], ['text-right', 'Rechts']]),
    cellAlignOptions: options([['start', 'Oben'], ['center', 'Mitte'], ['end', 'Unten']]),
    rowAlignOptions: options([['', 'Normal'], ['items-center', 'Mitte'], ['items-end', 'Unten']]),
    bgOptions: options([
      ['', 'Transparent'], ['bg-white', 'Weiß'], ['bg-black', 'Schwarz'], ['bg-primary-500', 'Primärfarbe'], ['bg-secondary-500', 'Sekundärfarbe'],
      ['bg-neutral-200', 'Neutral 200'], ['bg-neutral-100', 'Neutral 100'], ['bg-neutral-50', 'Neutral 50'],
    ]),
    surfaceOptions: options([
      ['', 'Automatisch'], ['base', 'Für hellen Grund'], ['alt', 'Für abgesetzten Grund'], ['inverse', 'Für dunklen Grund'],
      ['primary', 'Für die Primärfarbe'], ['secondary', 'Für die Sekundärfarbe'],
    ]),
    animations: [
      { label: 'Einblenden', options: [['fadeIn', 'Einblenden'], ['fadeInUp', 'Von unten'], ['fadeInDown', 'Von oben'], ['fadeInLeft', 'Von links'], ['fadeInRight', 'Von rechts']] },
      { label: 'Vergrößern', options: [['zoomIn', 'Vergrößern'], ['zoomInLeft', 'Vergrößern von links'], ['zoomInRight', 'Vergrößern von rechts']] },
      { label: 'Hereinschieben', options: [['slideInUp', 'Schieben von unten'], ['slideInDown', 'Schieben von oben'], ['slideInLeft', 'Schieben von links'], ['slideInRight', 'Schieben von rechts']] },
      { label: 'Zurückfedern', options: [['backInLeft', 'Federn von links'], ['backInRight', 'Federn von rechts'], ['backInUp', 'Federn von unten'], ['backInDown', 'Federn von oben']] },
      { label: 'Drehen und kippen', options: [['flipInX', 'Kippen waagerecht'], ['flipInY', 'Kippen senkrecht'], ['rotateInUpLeft', 'Drehen von unten links'], ['rotateInUpRight', 'Drehen von unten rechts']] },
      { label: 'Auffällig', options: [['pulse', 'Pulsieren'], ['bounceIn', 'Hüpfen'], ['lightSpeedInLeft', 'Schnell von links'], ['lightSpeedInRight', 'Schnell von rechts'], ['jackInTheBox', 'Springteufel'], ['hinge', 'Herunterfallen']] },
    ],
  };

  const uid = () => Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => b.toString(36).padStart(2, '0')).join('').slice(0, 9);
  const copyOf = (data) => JSON.parse(JSON.stringify(data));
  const perDevice = (defaults) => Object.fromEntries(Object.entries(defaults).flatMap(([key, value]) => ['', '_md', '_lg'].map((s) => [key + s, value])));
  const cellDefaults = () => ({ ...SHARED, ...perDevice(CELL_SPACING), align: 'start' });
  const rowDefaults = () => ({
    ...SHARED, ...perDevice(ROW_SPACING), container: 'standard', content_width: 'standard', align_v: '',
    mobile_reverse: false, divider: false, skip_md: false, skip_lg: false,
  });
  const makeCell = (span) => ({ id: uid(), span, ...cellDefaults(), modules: [], preview: '' });
  const makeRow = () => ({ id: uid(), ...rowDefaults(), offline: false, cells: [makeCell(12)], expanded: false });

  /** Zwischenablage im Browser: gilt auch für andere Artikel */
  const clipboard = {
    get(type) {
      try { return JSON.parse(localStorage.getItem(CLIP[type])); } catch { return null; }
    },
    set(type, data) {
      try { localStorage.setItem(CLIP[type], JSON.stringify(data)); return true; } catch { return false; }
    },
  };

  function start(root) {
    const config = JSON.parse(root.dataset.twgbEditor);
    const input = root.querySelector('[data-twgb-value]');
    const mount = root.querySelector('[data-twgb-mount]');
    const mainForm = root.closest('form');

    const prepareRow = (row) => ({ ...rowDefaults(), offline: false, ...row, expanded: false, cells: row.cells.map((cell) => ({ ...cellDefaults(), preview: '', ...cell })) });
    const rows = reactive(config.layout.rows.map(prepareRow));
    const errors = reactive({ ...config.errors });
    const used = reactive({ ...config.used });
    const clip = reactive({ row: !!clipboard.get('row'), cell: !!clipboard.get('cell') });
    const toast = reactive({ text: '', show: false });
    const panel = reactive({ open: false, tab: 'content', row: null, cell: null, slot: null, loading: false, busy: false, acc: {}, resp: {} });
    const formEl = ref(null);
    let opener = null;

    const names = Object.fromEntries(config.modules.map((module) => [module.key, module.name]));
    const moduleName = (key) => names[key] ?? used[key]?.name ?? key;
    const isEditable = (key) => key in names || !!used[key]?.editable;

    function write() {
      input.value = JSON.stringify({
        rows: rows.map(({ expanded, cells, ...row }) => ({
          ...row,
          cells: cells.map(({ preview, modules, ...cell }) => ({
            ...cell,
            modules: modules.filter((slot) => slot.module).map(({ id, module, values, raw }) => ({ id, module, values, raw })),
          })),
        })),
      });
    }

    function notify(text) {
      toast.text = text;
      toast.show = true;
      clearTimeout(notify.timer);
      notify.timer = setTimeout(() => { toast.show = false; }, 2500);
      window.rex.announce(text);
    }

    async function post(data) {
      const response = await fetch(config.url, { method: 'POST', body: new URLSearchParams(data), headers: { 'X-Requested-With': 'XMLHttpRequest' } });
      if (!response.ok) {
        throw new Error(String(response.status));
      }
      return response.json();
    }

    // ── Formular des gewählten Moduls ───────────────────────────────────────
    // Die Eingaben gehen so an den Server, wie der Browser sie absenden würde; dort wandelt sie das Modul selbst um.
    let form = { slot: null, initial: '' };

    const readForm = () => new URLSearchParams([...new FormData(mainForm)].filter(([name, value]) => name.startsWith(FIELD) && typeof value === 'string')).toString();

    function collect() {
      if (!form.slot || !mainForm || !formEl.value?.isConnected) {
        return;
      }
      const raw = readForm();
      form.slot.touched ||= raw !== form.initial;
      if (raw !== form.initial || form.slot.raw !== undefined || form.slot.fresh) {
        form.slot.raw = raw;
      }
    }

    function clearForm() {
      form = { slot: null, initial: '' };
      formEl.value?.replaceChildren();
    }

    let request = 0;

    async function loadForm() {
      clearForm();
      const number = ++request;
      const slot = panel.slot;
      if (!slot?.module || !isEditable(slot.module)) {
        panel.loading = false;
        return;
      }
      panel.loading = true;
      let html;
      try {
        html = (await post({ op: 'form', module: slot.module, values: JSON.stringify(slot.values), raw: slot.raw ?? '' })).html;
      } catch {
        html = null;
      }
      if (number !== request) {
        return; // inzwischen ist etwas anderes gewählt
      }
      panel.loading = false;
      await nextTick();
      if (html === null) {
        const text = Object.assign(document.createElement('p'), { className: 'twgb-error', textContent: 'Das Formular konnte nicht geladen werden.' });
        const retry = Object.assign(document.createElement('button'), { type: 'button', className: 'rex-button', textContent: 'Noch einmal versuchen' });
        retry.addEventListener('click', loadForm);
        formEl.value?.replaceChildren(text, retry);
        return;
      }
      formEl.value.innerHTML = html;
      window.rex.ready(formEl.value);
      form = { slot, initial: readForm() };
    }

    async function refreshPreview(row, cell) {
      if (!cell.modules.some((slot) => slot.module)) {
        cell.preview = '';
        return true;
      }
      const { preview, ...data } = cell;
      const result = await post({ op: 'preview', row: row.id, cell: JSON.stringify({ ...data, modules: cell.modules.filter((slot) => slot.module) }) });
      cell.preview = result.preview;
      cell.modules.forEach((slot) => { delete errors[slot.id]; });
      Object.assign(errors, result.errors);
      return Object.keys(result.errors).length === 0;
    }

    const refreshRow = (row) => Promise.all(row.cells.map((cell) => refreshPreview(row, cell))).catch(() => {});

    // ── Kopieren ────────────────────────────────────────────────────────────
    const freshCell = (cell) => ({ ...cell, id: uid(), modules: cell.modules.map((slot) => ({ ...slot, id: uid() })) });
    const freshRow = (row) => ({ ...prepareRow(row), id: uid(), cells: row.cells.map(freshCell) });
    const stripCell = ({ preview, ...cell }) => cell;

    /** Module, die sich im eigenen Zugang nicht einsetzen lassen, kommen nicht mit. */
    function permitted(cells) {
      const blocked = cells.flatMap((cell) => cell.modules).filter((slot) => slot.module && !isEditable(slot.module));
      if (blocked.length) {
        notify(`„${moduleName(blocked[0].module)}“ darfst du nicht einsetzen. Deshalb geht das hier nicht.`);
      }
      return !blocked.length;
    }

    /** Fragt vor dem Löschen, wenn Inhalte verloren gehen. */
    async function mayRemove(cells, question, label) {
      const slots = cells.flatMap((cell) => cell.modules).filter((slot) => slot.module);
      const locked = slots.find((slot) => !isEditable(slot.module));
      if (locked) {
        notify(`„${moduleName(locked.module)}“ darfst du nicht löschen.`);
        return false;
      }
      return !slots.length || window.rex.confirm(question, { danger: true, label });
    }

    // ── Zeilen ──────────────────────────────────────────────────────────────
    async function removeRow(index) {
      if (await mayRemove(rows[index].cells, `Zeile ${index + 1} mit allen Inhalten löschen?`, 'Löschen')) {
        rows.splice(index, 1);
      }
    }

    function moveRow(index, step) {
      const to = index + step;
      if (to >= 0 && to < rows.length) {
        rows.splice(to, 0, rows.splice(index, 1)[0]);
      }
    }

    async function setSpans(row, spans) {
      const lost = row.cells.slice(spans.length);
      const question = lost.length === 1 ? 'Die letzte Spalte enthält Inhalte. Spalte löschen?' : `Die letzten ${lost.length} Spalten enthalten Inhalte. Spalten löschen?`;
      if (lost.length && !await mayRemove(lost, question, 'Löschen')) {
        return;
      }
      row.cells.splice(spans.length);
      spans.forEach((span, i) => { row.cells[i] ? (row.cells[i].span = span) : row.cells.push(makeCell(span)); });
    }

    function toggleOffline(row) {
      row.offline = !row.offline;
      notify(row.offline ? 'Zeile ist nach dem Speichern offline' : 'Zeile ist nach dem Speichern online');
    }

    /** Gekürzt wird eine Vorschau erst, wenn dabei mehr als eine Zeile Text wegfällt (Höhe in tw-gridbuilder.css). */
    const PREVIEW_HEIGHT = 200;
    const clipped = reactive({});
    const measure = () => {
      for (const el of root.querySelectorAll('.pb-row-wrap')) {
        clipped[el.dataset.rowId] = [...el.querySelectorAll('.pb-cell-preview')].some((preview) => preview.scrollHeight > PREVIEW_HEIGHT);
      }
    };

    const evenSpans = (n) => Array.from({ length: n }, (_, i) => Math.floor(12 / n) + (i < 12 % n ? 1 : 0));

    function duplicateRow(index) {
      if (permitted(rows[index].cells)) {
        rows.splice(index + 1, 0, freshRow(copyOf(rows[index])));
        notify('Zeile dupliziert');
      }
    }

    function copyRow(index) {
      const { expanded, ...row } = copyOf(rows[index]);
      clip.row = clipboard.set('row', { ...row, cells: row.cells.map(stripCell) }) || clip.row;
      notify('Zeile kopiert');
    }

    function pasteRow(index) {
      const data = clipboard.get('row');
      if (!Array.isArray(data?.cells) || !permitted(data.cells)) {
        return;
      }
      rows.splice(index + 1, 0, freshRow(data));
      refreshRow(rows[index + 1]);
      notify('Zeile eingefügt');
    }

    // ── Spalten ─────────────────────────────────────────────────────────────
    const cellIndex = () => panel.row.cells.findIndex((cell) => cell.id === panel.cell.id);

    const widen = (cell, span) => { cell.span = Math.min(12, cell.span + span); };

    /** Neue Spalte: Der Platz kommt von der breitesten Spalte, damit die Zeile bei 12 Teilen bleibt. */
    function insertCell(row, index, cell) {
      const free = 12 - row.cells.reduce((sum, item) => sum + item.span, 0);
      if (free > 0) {
        cell.span = Math.min(cell.span, free);
      } else {
        const widest = row.cells.reduce((a, b) => (b.span > a.span ? b : a));
        cell.span = Math.max(1, Math.floor(widest.span / 2));
        widest.span = Math.max(1, widest.span - cell.span);
      }
      row.cells.splice(index, 0, cell);
    }

    function duplicateCell() {
      collect();
      if (panel.row.cells.length >= 12 || !permitted([panel.cell])) {
        return;
      }
      insertCell(panel.row, cellIndex() + 1, freshCell(copyOf(panel.cell)));
      refreshRow(panel.row);
      notify('Spalte dupliziert');
    }

    function copyCell() {
      collect();
      clip.cell = clipboard.set('cell', stripCell(copyOf(panel.cell))) || clip.cell;
      notify('Spalte kopiert');
    }

    function pasteCell() {
      const data = clipboard.get('cell');
      if (!Array.isArray(data?.modules) || panel.row.cells.length >= 12 || !permitted([data])) {
        return;
      }
      insertCell(panel.row, cellIndex() + 1, { ...cellDefaults(), preview: '', ...freshCell(data) });
      refreshRow(panel.row);
      notify('Spalte eingefügt');
    }

    function moveCell(step) {
      const { cells } = panel.row;
      const index = cellIndex();
      cells.splice(index + step, 0, cells.splice(index, 1)[0]);
      notify(`Spalte ist jetzt an Stelle ${index + step + 1}`);
    }

    /** Breite ohne Maus: Den Platz gibt oder nimmt die Spalte daneben. */
    const neighbour = () => panel.row.cells[cellIndex() + 1] ?? panel.row.cells[cellIndex() - 1];
    const spanMax = () => panel.cell.span + neighbour().span - 1;

    function setSpan(value) {
      const other = neighbour();
      const sum = panel.cell.span + other.span;
      panel.cell.span = +clampNum(value, 1, sum - 1);
      other.span = sum - panel.cell.span;
    }

    async function removeCell() {
      const { row, cell } = panel;
      if (row.cells.length < 2 || !await mayRemove([cell], 'Spalte mit allen Inhalten löschen?', 'Löschen')) {
        return;
      }
      const index = cellIndex();
      row.cells.splice(index, 1);
      widen(row.cells[Math.max(0, index - 1)], cell.span);
      closePanel();
    }

    async function resetSettings() {
      const target = panel.cell ?? panel.row;
      const what = panel.cell ? 'Spalte' : 'Zeile';
      if (await window.rex.confirm(`Alle Einstellungen dieser ${what} zurücksetzen? Die Inhalte bleiben erhalten.`, { label: 'Zurücksetzen' })) {
        Object.assign(target, panel.cell ? cellDefaults() : rowDefaults());
        panel.resp = {};
        notify('Einstellungen zurückgesetzt');
      }
    }

    // ── Panel ───────────────────────────────────────────────────────────────
    async function openPanel(row, cell) {
      opener = document.activeElement;
      const target = cell ?? row;
      Object.assign(panel, { open: true, tab: 'content', row, cell, busy: false, acc: { layout: true }, resp: {} });
      panel.resp[respKey(target, 'radius')] = CORNERS.some((c) => target['radius_' + c] !== target.radius_tl);
      panel.slot = cell?.modules.find((slot) => errors[slot.id]) ?? cell?.modules[0] ?? null;
      if (cell && !cell.modules.length) {
        addSlot();
      }
      await nextTick();
      root.querySelector('.pb-panel')?.focus();
      loadForm();
    }

    function closePanel() {
      clearForm();
      if (panel.cell) {
        panel.cell.modules = panel.cell.modules.filter((slot) => slot.module);
      }
      Object.assign(panel, { open: false, row: null, cell: null, slot: null });
      opener?.isConnected && opener.focus();
    }

    /** Schließt erst, wenn der Server die Eingaben angenommen hat; sonst zeigt das Formular, was fehlt. */
    async function applyAndClose(cancel = false) {
      if (panel.busy) {
        return;
      }
      collect();
      const untouched = (slot) => slot.fresh && !slot.touched;
      if (panel.cell) {
        // ein neues Modul, dessen Formular fehlt, wäre leer
        const missing = panel.cell.modules.find((slot) => slot.module && slot.fresh && slot.raw === undefined);
        if (missing && cancel) {
          panel.cell.modules.splice(panel.cell.modules.indexOf(missing), 1);
        } else if (missing) {
          notify(panel.loading ? 'Das Formular wird noch geladen.' : `Das Formular von „${moduleName(missing.module)}“ fehlt noch.`);
          return;
        }
        panel.busy = true;
        try {
          let valid = await refreshPreview(panel.row, panel.cell);
          if (!valid && cancel) {
            // wer nur schließt, will ein unberührtes neues Modul nicht behalten
            panel.cell.modules = panel.cell.modules.filter((slot) => !errors[slot.id] || !untouched(slot));
            valid = await refreshPreview(panel.row, panel.cell);
          }
          if (!valid) {
            const faulty = panel.cell.modules.find((slot) => errors[slot.id]);
            panel.tab = 'content';
            panel.slot = faulty;
            await loadForm();
            notify(`Bitte prüfe „${moduleName(faulty.module)}“: ${errors[faulty.id]}`);
            return;
          }
        } catch {
          notify('Die Vorschau konnte nicht geladen werden. Deine Eingaben bleiben erhalten.');
        } finally {
          panel.busy = false;
        }
      }
      closePanel();
    }

    /** Esc gehört zuerst dem, was im Formular offen ist, etwa einer Auswahlliste oder dem Vollbild des Editors. */
    function onEscape(event) {
      if (!event.defaultPrevented && !document.querySelector(':popover-open, dialog[open]')) {
        applyAndClose(true);
      }
    }

    /** Enter in einem Feld soll nicht gleich den ganzen Block speichern. */
    function onEnter(event) {
      if (event.target.matches('input') && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
      }
    }

    function trapFocus(event) {
      const items = [...event.currentTarget.querySelectorAll('button, input, select, textarea, a[href], [tabindex="0"], [contenteditable="true"]')]
        .filter((el) => !el.disabled && el.type !== 'hidden' && el.getClientRects().length);
      const last = items.at(-1);
      if (event.shiftKey ? [items[0], event.currentTarget].includes(document.activeElement) : document.activeElement === last) {
        event.preventDefault();
        (event.shiftKey ? last : items[0])?.focus();
      }
    }

    // ── Module einer Spalte ─────────────────────────────────────────────────
    function selectSlot(slot) {
      collect();
      panel.slot = slot;
      loadForm();
    }

    function addSlot() {
      collect();
      panel.cell.modules.push({ id: uid(), module: '', values: {}, fresh: true });
      panel.slot = panel.cell.modules.at(-1);
      clearForm();
    }

    async function removeSlot(index) {
      const slot = panel.cell.modules[index];
      if (slot.module && !await window.rex.confirm(`„${moduleName(slot.module)}“ löschen?`, { danger: true, label: 'Löschen' })) {
        return;
      }
      const active = panel.slot === slot;
      if (!active) {
        collect();
      }
      panel.cell.modules.splice(index, 1);
      delete errors[slot.id];
      if (active) {
        panel.slot = panel.cell.modules[Math.max(0, index - 1)] ?? null;
        loadForm();
      }
    }

    function moveSlot(index, step) {
      const { modules } = panel.cell;
      modules.splice(index + step, 0, modules.splice(index, 1)[0]);
    }

    function duplicateSlot(index) {
      collect();
      panel.cell.modules.splice(index + 1, 0, { ...copyOf(panel.cell.modules[index]), id: uid() });
      panel.slot = panel.cell.modules[index + 1];
      loadForm();
    }

    async function onModuleChange(slot, event) {
      const module = event.target.value;
      collect();
      const filled = slot.module && (slot.touched || slot.raw !== undefined && !slot.fresh || Object.keys(slot.values).length);
      if (filled && !await window.rex.confirm('Beim Wechsel des Moduls gehen die Eingaben verloren. Trotzdem wechseln?', { danger: true, label: 'Wechseln' })) {
        event.target.value = slot.module;
        return;
      }
      Object.assign(slot, { module, values: {}, raw: undefined, fresh: true, touched: false });
      delete errors[slot.id];
      loadForm();
    }

    async function switchTab(tab) {
      collect();
      panel.tab = tab;
    }

    // ── Regler ──────────────────────────────────────────────────────────────
    const respKey = (t, key) => t.id + ':' + key;
    const respOpen = (t, key) => !!panel.resp[respKey(t, key)] || t[key] !== t[key + '_md'] || t[key + '_md'] !== t[key + '_lg'];
    const respSetAll = (t, key, value) => { ['', '_md', '_lg'].forEach((s) => { t[key + s] = String(value); }); };

    function respToggle(t, key) {
      if (respOpen(t, key)) {
        respSetAll(t, key, t[key]);
        panel.resp[respKey(t, key)] = false;
      } else {
        panel.resp[respKey(t, key)] = true;
      }
    }

    const setAllRadius = (t, value) => { CORNERS.forEach((c) => { t['radius_' + c] = String(value); }); };

    function toggleCorners(t) {
      const key = respKey(t, 'radius');
      if (panel.resp[key]) {
        setAllRadius(t, t.radius_tl);
      }
      panel.resp[key] = !panel.resp[key];
    }

    /** Übersprungene Geräte übernehmen die Abstände des kleineren. */
    function toggleRowSkip(row, device) {
      row['skip_' + device] = !row['skip_' + device];
      if (row['skip_' + device]) {
        Object.keys(ROW_SPACING).forEach((key) => { row[`${key}_${device}`] = row[key + ('lg' === device ? '_md' : '')]; });
      }
    }

    const clampNum = (value, min, max) => String(Math.min(max, Math.max(min, parseInt(value, 10) || min)));
    const spacingDirty = (t, defaults) => Object.entries(defaults).some(([key, value]) => ['', '_md', '_lg'].some((s) => t[key + s] !== value));
    const hasRadius = (t) => CORNERS.some((c) => t['radius_' + c] !== '0');

    // ── Ziehen ──────────────────────────────────────────────────────────────
    const rowDrag = reactive({ dragIdx: null, overIdx: null });
    const cellDrag = reactive({ fromRowId: null, fromIdx: null, toRowId: null, overIdx: null });
    const rowById = (id) => rows.find((row) => row.id === id);

    function onRowDragStart(event, index) {
      rowDrag.dragIdx = index;
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', '');
    }

    function onRowDragOver(event, index) {
      if (rowDrag.dragIdx !== null) {
        event.preventDefault();
        rowDrag.overIdx = index;
      }
    }

    function onRowDragEnd() {
      const { dragIdx, overIdx } = rowDrag;
      if (dragIdx !== null && overIdx !== null && dragIdx !== overIdx) {
        rows.splice(overIdx, 0, rows.splice(dragIdx, 1)[0]);
      }
      Object.assign(rowDrag, { dragIdx: null, overIdx: null });
    }

    function onCellDragStart(event, row, index) {
      Object.assign(cellDrag, { fromRowId: row.id, fromIdx: index, toRowId: row.id, overIdx: index });
      event.dataTransfer.effectAllowed = 'move';
      event.dataTransfer.setData('text/plain', '');
    }

    function onCellDragOver(event, row, index) {
      if (cellDrag.fromRowId === null) {
        return onRowDragOver(event, rows.indexOf(row));
      }
      event.preventDefault();
      const box = event.currentTarget.getBoundingClientRect();
      Object.assign(cellDrag, { toRowId: row.id, overIdx: index + (event.clientX - box.left > box.width / 2 ? 1 : 0) });
    }

    function onCellDragOverRow(event, row) {
      if (cellDrag.fromRowId !== null && event.target === event.currentTarget) {
        event.preventDefault();
        if (cellDrag.toRowId !== row.id) {
          Object.assign(cellDrag, { toRowId: row.id, overIdx: row.cells.length });
        }
      }
    }

    function onCellDragEnd() {
      const from = rowById(cellDrag.fromRowId);
      const to = rowById(cellDrag.toRowId);
      const { fromIdx, overIdx } = cellDrag;
      Object.assign(cellDrag, { fromRowId: null, fromIdx: null, toRowId: null, overIdx: null });
      if (!from || !to) {
        return;
      }
      if (from === to) {
        const target = overIdx > fromIdx ? overIdx - 1 : overIdx;
        if (target !== fromIdx) {
          from.cells.splice(target, 0, from.cells.splice(fromIdx, 1)[0]);
        }
        return;
      }
      if (from.cells.length < 2) {
        notify('Die letzte Spalte einer Zeile lässt sich nicht verschieben.');
        return;
      }
      const [cell] = from.cells.splice(fromIdx, 1);
      widen(from.cells[Math.max(0, fromIdx - 1)], cell.span);
      insertCell(to, overIdx, cell);
    }

    const isDropAt = (row, index) => cellDrag.fromRowId !== null && cellDrag.toRowId === row.id && cellDrag.overIdx === index
      && !(row.id === cellDrag.fromRowId && (index === cellDrag.fromIdx || index === cellDrag.fromIdx + 1));

    function onResizeStart(event, row, index) {
      const unit = event.currentTarget.parentElement.offsetWidth / 12;
      const [left, right] = [row.cells[index], row.cells[index + 1]];
      const [start, sum] = [left.span, left.span + right.span];
      const move = ({ clientX }) => {
        left.span = Math.max(1, Math.min(sum - 1, start + Math.round((clientX - event.clientX) / unit)));
        right.span = sum - left.span;
      };
      const end = () => {
        removeEventListener('mousemove', move);
        root.classList.remove('twgb-resizing');
      };
      root.classList.add('twgb-resizing');
      addEventListener('mousemove', move);
      addEventListener('mouseup', end, { once: true });
    }

    // ── Hinweise an Zeilen und Spalten ──────────────────────────────────────
    const labelOf = (list, value) => list.find((o) => o.value === value)?.label ?? value;

    function sharedTags(t) {
      const tags = [];
      const add = (when, text, icon) => when && tags.push({ text, icon });
      add(t.bg, labelOf(OPTIONS.bgOptions, t.bg), 'circle-half-stroke');
      add(t.bg_image, 'Bild', 'image');
      add(t.bg_video, 'Video', 'film');
      add(t.anim, 'Animation', 'wand-magic-sparkles');
      add(t.link, t.link_label || 'Link', 'link');
      add(t.custom_class, t.custom_class);
      return tags;
    }

    const rowTags = (row) => [...(row.offline ? [{ text: 'offline', icon: 'eye-slash' }] : []), ...(row.container === 'full' ? [{ text: 'Volle Breite' }] : []), ...sharedTags(row)];

    function onLink(t, event) {
      t.link = event.target.value;
      t.link_label = event.target.closest('[data-rex-widget]').querySelector('[data-rex-widget-label]').value;
    }

    const app = createApp({
      setup() {
        // Der Core hängt den Medienpool an Schaltflächen mit data-Attributen; neue Felder brauchen keine Anmeldung.
        return {
          rows, errors, panel, clip, toast, formEl, rowDrag, cellDrag, presets, ...OPTIONS,
          modules: config.modules,
          clipped, toggleOffline,
          can: { publish: config.publish, media: config.media, structure: config.structure },
          mediaOptions: { image: JSON.stringify({ types: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'avif', 'svg'] }), video: JSON.stringify({ types: ['mp4'] }) },
          articleOptions: JSON.stringify(config.link),
          rowSpacing: ROW_SPACING, cellSpacing: CELL_SPACING,
          moduleName, isEditable,
          addRow: () => rows.push(makeRow()),
          removeRow, moveRow, duplicateRow, copyRow, pasteRow,
          setRowCols: (row, n) => setSpans(row, evenSpans(n)),
          applyPreset: setSpans,
          isPresetActive: (row, spans) => row.cells.every((cell, i) => cell.span === spans[i]),
          duplicateCell, copyCell, pasteCell, removeCell, resetSettings,
          openCellPanel: (row, cell) => openPanel(row, cell),
          openRowPanel: (row) => openPanel(row, null),
          applyAndClose, onEscape, onEnter, moveCell, setSpan, spanMax, trapFocus, switchTab,
          panelTitle: () => {
            const row = `Zeile ${rows.indexOf(panel.row) + 1}`;
            return panel.cell ? `${row}, Spalte ${cellIndex() + 1}` : `${row} einstellen`;
          },
          selectSlot, addSlot, removeSlot, moveSlot, duplicateSlot, onModuleChange,
          toggleAcc: (key) => { panel.acc[key] = !panel.acc[key]; },
          respKey, respOpen, respToggle, respSetAll, setAllRadius, toggleCorners, toggleRowSkip, clampNum,
          spacingDirty, hasRadius, radiusLabel: (i) => RADII[+i] ?? '0',
          sanitizeClass: (value) => value.replace(/[^a-zA-Z0-9\s\-_:]/g, ''),
          onRowDragStart, onRowDragOver, onRowDragEnd, onCellDragStart, onCellDragOver, onCellDragOverRow, onCellDragEnd, isDropAt, onResizeStart,
          rowTags, cellTags: sharedTags,
          cellError: (cell) => cell.modules.some((slot) => errors[slot.id]),
          onLink,
        };
      },
      render,
    });
    app.mount(mount);
    watch(rows, () => { write(); measure(); }, { deep: true, flush: 'post' });
    new ResizeObserver(measure).observe(root);
    // Bilder der Vorschau kommen später
    root.addEventListener('load', measure, true);
    // vor dem Absenden zählt, was gerade im offenen Formular steht
    mainForm?.addEventListener('submit', () => { collect(); write(); }, true);
    // meldet der Browser ein leeres Pflichtfeld, muss es auch zu sehen sein
    mainForm?.addEventListener('invalid', (event) => {
      if (formEl.value?.contains(event.target)) {
        panel.tab = 'content';
      }
    }, true);
    write();
  }

  document.addEventListener('rex:ready', (event) => {
    for (const root of event.target.querySelectorAll('[data-twgb-editor]:not([data-twgb-ready])')) {
      root.dataset.twgbReady = '';
      start(root);
    }
  });
})();

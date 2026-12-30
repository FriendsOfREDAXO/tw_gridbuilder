/** Vorlage des Editors. `npm run build` in diesem Ordner übersetzt sie nach assets/tw-gridbuilder.js. */

const icon = (name) => `<i class="rex-icon fa-solid fa-${name}" aria-hidden="true"></i>`;

const button = (action, label, name, extra = '') =>
  `<button type="button" class="pb-icon-btn" @click.stop="${action}" title="${label}" aria-label="${label}" ${extra}>${icon(name)}</button>`;

/** Auswahl aus wenigen Werten als Knopfreihe */
const choice = (target, options, label, disabled = 'false') => `
  <div class="pb-field">
    <span class="pb-label">${label}</span>
    <div class="pb-choice" role="group" aria-label="${label}">
      <button v-for="o in ${options}" :key="o.value" type="button" :aria-pressed="${target} === o.value" :disabled="${disabled}" @click="${target} = o.value">{{ o.label }}</button>
    </div>
  </div>`;

/** Aufklappbarer Abschnitt; der Punkt zeigt, dass darin etwas vom Standard abweicht */
const section = (key, title, dirty, body) => `
  <div class="pb-acc">
    <button type="button" class="pb-acc-head" @click="toggleAcc('${key}')" :aria-expanded="panel.acc.${key} ? 'true' : 'false'">
      <i class="rex-icon fa-solid" :class="panel.acc.${key} ? 'fa-chevron-down' : 'fa-chevron-right'" aria-hidden="true"></i>
      <span class="pb-acc-title">${title}</span>
      <span v-if="${dirty}" class="pb-acc-dot" role="img" aria-label="Hier ist etwas eingestellt" title="Hier ist etwas eingestellt"></span>
    </button>
    <div v-show="panel.acc.${key}" class="pb-acc-body">${body}</div>
  </div>`;

const slider = (value, set, max, label) => `
  <div class="pb-slider">
    <input type="range" min="0" max="${max}" step="1" class="pb-range" aria-label="${label}" :value="${value}" @input="${set('$event.target.value')}">
    <input type="number" min="0" max="${max}" class="rex-input pb-num" aria-label="${label}" :value="${value}" @change="${set(`clampNum($event.target.value, 0, ${max})`)}">
  </div>`;

/** Abstand: ein Regler für alle Geräte, aufklappbar je Gerät */
const spacing = (t, key, label, max = 64, row = false) => {
  const device = (suffix, name, symbol, hidden) => `
    <div class="pb-ctl-bp-row" ${hidden ? `v-if="!${hidden}"` : ''}>
      <span class="pb-ctl-bp-lbl">${icon(symbol)} ${name}</span>${slider(`${t}.${key}${suffix}`, (v) => `${t}.${key}${suffix} = String(${v})`, max, `${label}, ${name}`)}
    </div>`;
  return `
  <div class="pb-ctl">
    <div class="pb-ctl-main">
      <span class="pb-ctl-label">${label}</span>
      <template v-if="!respOpen(${t}, '${key}')">${slider(`${t}.${key}`, (v) => `respSetAll(${t}, '${key}', ${v})`, max, label)}</template>
      <span v-else class="pb-ctl-summary">{{ ${t}.${key} }} / {{ ${t}.${key}_md }} / {{ ${t}.${key}_lg }}</span>
      <button type="button" class="pb-icon-btn" :aria-pressed="respOpen(${t}, '${key}')" @click="respToggle(${t}, '${key}')"
        :title="respOpen(${t}, '${key}') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen'"
        :aria-label="respOpen(${t}, '${key}') ? '${label}: für alle Geräte denselben Wert verwenden' : '${label}: je Gerät einzeln einstellen'">${icon('display')}</button>
    </div>
    <div v-if="respOpen(${t}, '${key}')" class="pb-ctl-bps">
      ${device('', 'Smartphone', 'mobile-screen')}
      ${device('_md', 'Tablet', 'tablet-screen-button', row ? 'panel.row.skip_md' : '')}
      ${device('_lg', 'Desktop', 'display', row ? 'panel.row.skip_lg' : '')}
    </div>
  </div>`;
};

const radius = (t) => {
  const corner = (key, label) => `
    <div class="pb-ctl-bp-row"><span class="pb-ctl-bp-lbl">${label}</span>
      <div class="pb-slider"><input type="range" min="0" max="9" step="1" class="pb-range" aria-label="Ecke ${label}" v-model="${t}.radius_${key}"><span class="pb-num-ro">{{ radiusLabel(${t}.radius_${key}) }}</span></div>
    </div>`;
  return `
  <div class="pb-ctl">
    <div class="pb-ctl-main">
      <span class="pb-ctl-label">Abgerundet</span>
      <div v-if="!panel.resp[respKey(${t}, 'radius')]" class="pb-slider">
        <input type="range" min="0" max="9" step="1" class="pb-range" aria-label="Alle Ecken" :value="${t}.radius_tl" @input="setAllRadius(${t}, $event.target.value)">
        <span class="pb-num-ro">{{ radiusLabel(${t}.radius_tl) }}</span>
      </div>
      <span v-else class="pb-ctl-summary">einzeln</span>
      <button type="button" class="pb-icon-btn" :aria-pressed="!!panel.resp[respKey(${t}, 'radius')]" @click="toggleCorners(${t})"
        :title="panel.resp[respKey(${t}, 'radius')] ? 'Alle Ecken gleich' : 'Ecken einzeln einstellen'" :aria-label="panel.resp[respKey(${t}, 'radius')] ? 'Alle Ecken gleich' : 'Ecken einzeln einstellen'">${icon('expand')}</button>
    </div>
    <div v-if="panel.resp[respKey(${t}, 'radius')]" class="pb-ctl-bps">
      ${corner('tl', 'oben links')}${corner('tr', 'oben rechts')}${corner('bl', 'unten links')}${corner('br', 'unten rechts')}
    </div>
  </div>`;
};

const toggle = (value, label, action = `${value} = !${value}`) => `
  <button type="button" class="pb-toggle" role="switch" :aria-checked="!!${value}" @click="${action}">
    <span class="pb-toggle-track"><span class="pb-toggle-knob"></span></span><span>${label}</span>
  </button>`;

const select = (t, key, options, label, disabled = '') => `
  <label class="pb-field"><span class="pb-label">${label}</span>
    <select class="rex-input" v-model="${t}.${key}" ${disabled}>${options}</select>
  </label>`;

const list = (name) => `<option v-for="o in ${name}" :key="o.value" :value="o.value">{{ o.label }}</option>`;

/** Medienfeld des Cores: seine Skripte öffnen den Medienpool und melden die Wahl mit „change“ */
const media = (t, key, label, options) => `
  <div class="pb-field">
    <label class="pb-label" :for="'twgb-${key}-' + ${t}.id">${label}</label>
    <div class="rex-input-group" data-rex-widget="media" :data-rex-widget-options="${options}">
      <input class="rex-input" type="text" readonly data-rex-widget-value :id="'twgb-${key}-' + ${t}.id" :value="${t}.${key}" @change="${t}.${key} = $event.target.value">
      <span class="rex-input-group-actions">
        <button type="button" class="rex-button" data-variant="field" data-rex-widget-action="open" :disabled="!can.media" title="${label} wählen" aria-label="${label} wählen"><i class="rex-icon rex-icon-open-mediapool" aria-hidden="true"></i></button>
        <button type="button" class="rex-button" data-variant="field" data-rex-widget-action="remove" :disabled="!${t}.${key}" title="${label} entfernen" aria-label="${label} entfernen"><i class="rex-icon rex-icon-delete-media" aria-hidden="true"></i></button>
      </span>
    </div>
  </div>`;

const background = (t) => `
  <div class="pb-grid-2">
    ${select(t, 'bg', list('bgOptions') + `<option v-if="${t}.bg && !bgOptions.some(o => o.value === ${t}.bg)" :value="${t}.bg">{{ ${t}.bg }}</option>`, 'Farbe')}
    ${select(t, 'surface', list('surfaceOptions'), 'Schrift und Links')}
    ${media(t, 'bg_image', 'Bild', 'mediaOptions.image')}
    ${media(t, 'bg_video', 'Video (mp4)', 'mediaOptions.video')}
  </div>
  <p class="pb-hint">„Schrift und Links“ passt die Textfarben an den Untergrund an. Das wirkt nur, wenn die Website dafür eingerichtet ist (siehe README des AddOns).</p>`;

const effects = (t) => `
  ${radius(t)}
  <div class="pb-stack">
    ${toggle(`${t}.shadow_hover`, 'Schatten, wenn die Maus darüber ist')}
    <label class="pb-field"><span class="pb-label">Eigene CSS-Klassen</span>
      <input type="text" class="rex-input" :value="${t}.custom_class" @input="${t}.custom_class = sanitizeClass($event.target.value)" @keydown.enter.prevent>
    </label>
    <p class="pb-hint">Mehrere Klassen mit Leerzeichen trennen. Sie müssen im CSS der Website vorhanden sein.</p>
  </div>`;

const animation = (t) => `
  <div class="pb-grid-3">
    ${select(t, 'anim', `<option value="">Keine</option>
      <optgroup v-for="g in animations" :key="g.label" :label="g.label"><option v-for="o in g.options" :key="o[0]" :value="'animate__' + o[0]">{{ o[1] }}</option></optgroup>`, 'Art')}
    ${select(t, 'anim_delay', `<option value="">Keine</option><option v-for="n in 5" :key="n" :value="String(n)">{{ n }} {{ n === 1 ? 'Sekunde' : 'Sekunden' }}</option>`, 'Verzögerung', `:disabled="!${t}.anim"`)}
    ${select(t, 'anim_duration', `<option value="">Normal</option><option value="animate__slower">Sehr langsam</option><option value="animate__slow">Langsam</option><option value="animate__fast">Schnell</option><option value="animate__faster">Sehr schnell</option>`, 'Tempo', `:disabled="!${t}.anim"`)}
  </div>
  <p class="pb-hint">Läuft einmal ab, wenn der Bereich ins Bild kommt. Braucht animate.css und das Alpine-Plugin intersect-class auf der Website.</p>`;

const link = (t, what) => `
  <div class="pb-field">
    <label class="pb-label" :for="'twgb-link-' + ${t}.id">${what} verlinken mit Artikel</label>
    <div class="rex-input-group" data-rex-widget="article" :data-rex-widget-options="articleOptions">
      <input class="rex-input" type="text" readonly data-rex-widget-label :id="'twgb-link-' + ${t}.id" :value="${t}.link_label || (${t}.link ? 'Artikel ' + ${t}.link : '')">
      <input type="hidden" data-rex-widget-value :value="${t}.link" @change="onLink(${t}, $event)">
      <span class="rex-input-group-actions">
        <button type="button" class="rex-button" data-variant="field" data-rex-widget-action="open" :disabled="!can.structure" title="Artikel wählen" aria-label="Artikel wählen"><i class="rex-icon rex-icon-open-linkmap" aria-hidden="true"></i></button>
        <button type="button" class="rex-button" data-variant="field" data-rex-widget-action="remove" :disabled="!${t}.link" title="Link entfernen" aria-label="Link entfernen"><i class="rex-icon rex-icon-delete-link" aria-hidden="true"></i></button>
      </span>
    </div>
  </div>
  <p class="pb-hint">Macht die ganze ${what} klickbar. Nur verwenden, wenn darin keine eigenen Links oder Knöpfe stehen.</p>`;

export default `
<div class="pb-rows">
  <div v-for="(row, rIdx) in rows" :key="row.id" class="pb-row-wrap" :class="{ 'twgb-offline': row.offline, 'pb-drag-over': rowDrag.dragIdx !== null && rowDrag.overIdx === rIdx }" :data-row-id="row.id"
    draggable="true" @dragstart="onRowDragStart($event, rIdx)" @dragover="onRowDragOver($event, rIdx)" @dragend="onRowDragEnd">
    <div class="pb-row-header">
      <span class="pb-drag-handle" title="Zeile ziehen">${icon('grip-vertical')}</span>
      <strong class="pb-row-label">Zeile {{ rIdx + 1 }}</strong>
      <div v-if="rowTags(row).length" class="pb-tags">
        <span v-for="t in rowTags(row)" :key="t.text" class="twgb-tag"><i v-if="t.icon" class="rex-icon fa-solid" :class="'fa-' + t.icon" aria-hidden="true"></i> {{ t.text }}</span>
      </div>
      <div class="pb-row-actions">
        ${button('openRowPanel(row)', 'Zeile einstellen', 'gear')}
        <button v-if="can.publish" type="button" class="pb-icon-btn" :class="{ 'pb-icon-off': row.offline }" @click.stop="toggleOffline(row)"
          :title="row.offline ? 'Zeile ist offline. Online schalten' : 'Zeile ist online. Offline schalten'" :aria-label="row.offline ? 'Zeile online schalten' : 'Zeile offline schalten'"><i class="rex-icon fa-solid" :class="row.offline ? 'fa-eye-slash' : 'fa-eye'" aria-hidden="true"></i></button>
        ${button('duplicateRow(rIdx)', 'Zeile duplizieren', 'clone')}
        ${button('copyRow(rIdx)', 'Zeile kopieren, auch für andere Artikel', 'copy')}
        ${button('pasteRow(rIdx)', 'Kopierte Zeile darunter einfügen', 'paste', 'v-if="clip.row"')}
        ${button('moveRow(rIdx, -1)', 'Zeile nach oben', 'arrow-up', ':disabled="rIdx === 0"')}
        ${button('moveRow(rIdx, 1)', 'Zeile nach unten', 'arrow-down', ':disabled="rIdx === rows.length - 1"')}
        ${button('removeRow(rIdx)', 'Zeile löschen', 'trash-can', 'data-tone="danger"')}
      </div>
    </div>
    <div class="pb-row-layout">
      <div class="pb-choice" role="group" aria-label="Anzahl der Spalten">
        <button v-for="n in 6" :key="n" type="button" :aria-pressed="row.cells.length === n" :aria-label="n === 1 ? '1 Spalte' : n + ' Spalten'" @click.stop="setRowCols(row, n)">{{ n }}</button>
      </div>
      <div v-if="presets[row.cells.length]" class="pb-choice" role="group" aria-label="Aufteilung der Spalten">
        <button v-for="p in presets[row.cells.length]" :key="p.label" type="button" :aria-pressed="isPresetActive(row, p.spans)" :title="p.spans.join(' + ') + ' von 12'" @click.stop="applyPreset(row, p.spans)">{{ p.label }}</button>
      </div>
    </div>
    <div class="pb-cells" :class="{ 'pb-cells-drop': cellDrag.fromRowId !== null && cellDrag.toRowId === row.id && cellDrag.fromRowId !== row.id }"
      @dragover="onCellDragOverRow($event, row)" @drop.prevent="onCellDragEnd($event)">
      <template v-for="(cell, cIdx) in row.cells" :key="cell.id">
        <div v-if="isDropAt(row, cIdx)" class="pb-cell-drop-line"></div>
        <div class="pb-cell" :class="{ 'pb-cell-active': panel.cell && panel.cell.id === cell.id, 'pb-cell-filled': cell.modules.length, 'pb-cell-invalid': cellError(cell), 'pb-cell-dragging': cellDrag.fromRowId === row.id && cellDrag.fromIdx === cIdx }"
          :style="{ flex: cell.span }" draggable="true" @dragstart.stop="onCellDragStart($event, row, cIdx)" @dragover.stop="onCellDragOver($event, row, cIdx)"
          @drop.stop.prevent="onCellDragEnd($event)" @dragend.stop="onCellDragEnd($event)" @click="openCellPanel(row, cell)">
          <div class="pb-cell-meta">
            <button type="button" class="pb-cell-open" @click.stop="openCellPanel(row, cell)" :aria-label="'Zeile ' + (rIdx + 1) + ', Spalte ' + (cIdx + 1) + ' bearbeiten'"><span class="pb-cell-grip">${icon('grip-vertical')}</span> {{ cell.span }}/12</button>
            <span class="pb-tags"><span v-for="t in cellTags(cell)" :key="t.text" class="twgb-tag"><i v-if="t.icon" class="rex-icon fa-solid" :class="'fa-' + t.icon" aria-hidden="true"></i> {{ t.text }}</span></span>
          </div>
          <template v-if="cell.modules.length">
            <div v-if="cell.preview" class="pb-cell-preview" :class="{ 'pb-cell-preview-cut': clipped[row.id] && !row.expanded }" v-html="cell.preview" inert></div>
            <template v-else><div v-for="s in cell.modules" :key="s.id" class="pb-cell-name">{{ moduleName(s.module) }}</div></template>
          </template>
          <div v-else class="pb-cell-empty">${icon('plus')} Modul wählen</div>
        </div>
        <div v-if="cIdx < row.cells.length - 1" class="pb-resize" title="Breite ziehen" @mousedown.stop.prevent="onResizeStart($event, row, cIdx)" @dragstart.stop.prevent></div>
      </template>
      <div v-if="isDropAt(row, row.cells.length)" class="pb-cell-drop-line"></div>
    </div>
    <button v-if="clipped[row.id]" type="button" class="pb-more" :aria-expanded="row.expanded ? 'true' : 'false'" @click="row.expanded = !row.expanded">
      <i class="rex-icon fa-solid" :class="row.expanded ? 'fa-chevron-up' : 'fa-chevron-down'" aria-hidden="true"></i> {{ row.expanded ? 'Weniger anzeigen' : 'Alles anzeigen' }}
    </button>
  </div>
  <button type="button" class="rex-button pb-add-row" data-variant="insert" @click="addRow">${icon('plus')} Zeile hinzufügen</button>
  <button v-if="!rows.length && clip.row" type="button" class="rex-button pb-add-row" data-variant="insert" @click="pasteRow(-1)">${icon('paste')} Kopierte Zeile einfügen</button>
</div>

<transition name="pb-fade"><div v-if="panel.open" class="pb-overlay" @click="applyAndClose(true)"></div></transition>
<transition name="pb-slide">
  <div v-if="panel.open" class="pb-panel" role="dialog" aria-modal="true" :aria-label="panel.cell ? 'Spalte bearbeiten' : 'Zeile einstellen'" tabindex="-1" @keydown.esc="onEscape" @keydown.enter="onEnter" @keydown.tab="trapFocus">
    <div class="pb-panel-header">
      <strong>{{ panelTitle() }}</strong>
      <button type="button" class="pb-icon-btn" @click="applyAndClose(true)" title="Schließen" aria-label="Schließen">${icon('xmark')}</button>
    </div>

    <template v-if="panel.cell">
      <div class="pb-tabs" role="tablist">
        <button type="button" role="tab" :aria-selected="panel.tab === 'content'" @click="switchTab('content')">Inhalt</button>
        <button type="button" role="tab" :aria-selected="panel.tab === 'settings'" @click="switchTab('settings')">Einstellungen</button>
        <span class="pb-tabs-actions">
          ${button('moveCell(-1)', 'Spalte nach links', 'arrow-left', 'v-if="panel.row.cells.length > 1" :disabled="panel.row.cells[0].id === panel.cell.id"')}
          ${button('moveCell(1)', 'Spalte nach rechts', 'arrow-right', 'v-if="panel.row.cells.length > 1" :disabled="panel.row.cells.at(-1).id === panel.cell.id"')}
          ${button('duplicateCell()', 'Spalte duplizieren', 'clone')}
          ${button('copyCell()', 'Spalte kopieren, auch für andere Artikel', 'copy')}
          ${button('pasteCell()', 'Kopierte Spalte daneben einfügen', 'paste', 'v-if="clip.cell"')}
          ${button('resetSettings()', 'Einstellungen der Spalte zurücksetzen', 'rotate-left')}
          ${button('removeCell()', 'Spalte löschen', 'trash-can', 'data-tone="danger" :disabled="panel.row.cells.length < 2"')}
        </span>
      </div>

      <div v-show="panel.tab === 'content'" class="pb-panel-body">
        <div class="pb-modules">
          <div v-for="(slot, sIdx) in panel.cell.modules" :key="slot.id" class="pb-module" :class="{ active: panel.slot === slot, invalid: errors[slot.id] }">
            <button type="button" class="pb-module-name" :aria-pressed="panel.slot === slot" @click="selectSlot(slot)">{{ slot.module ? moduleName(slot.module) : 'Modul wählen' }}</button>
            ${button('moveSlot(sIdx, -1)', 'Modul nach oben', 'arrow-up', ':disabled="sIdx === 0"')}
            ${button('moveSlot(sIdx, 1)', 'Modul nach unten', 'arrow-down', ':disabled="sIdx === panel.cell.modules.length - 1"')}
            ${button('duplicateSlot(sIdx)', 'Modul duplizieren', 'clone', ':disabled="!slot.module || !isEditable(slot.module)"')}
            ${button('removeSlot(sIdx)', 'Modul löschen', 'trash-can', 'data-tone="danger" :disabled="slot.module && !isEditable(slot.module)"')}
          </div>
          <button type="button" class="rex-button" data-variant="insert" @click="addSlot">${icon('plus')} Modul hinzufügen</button>
        </div>
        <template v-if="panel.slot">
          <label v-if="!panel.slot.module || isEditable(panel.slot.module)" class="pb-field pb-module-select"><span class="pb-label">Modul</span>
            <select class="rex-input" :value="panel.slot.module" @change="onModuleChange(panel.slot, $event)">
              <option value="" disabled>Bitte wählen</option>
              <option v-if="panel.slot.module && !modules.some(m => m.key === panel.slot.module)" :value="panel.slot.module">{{ moduleName(panel.slot.module) }}</option>
              <option v-for="m in modules" :key="m.key" :value="m.key">{{ m.name }}</option>
            </select>
          </label>
          <p v-else class="pb-hint">Dieses Modul kannst du nicht bearbeiten. Sein Inhalt bleibt unverändert.</p>
          <p v-if="panel.loading" class="twgb-loading">Formular wird geladen …</p>
        </template>
        <div v-show="panel.slot && panel.slot.module && !panel.loading" class="pb-form" ref="formEl"></div>
      </div>

      <div v-if="panel.tab === 'settings'" class="pb-panel-body">
        ${section('layout', 'Breite und Abstände', 'spacingDirty(panel.cell, cellSpacing)', `
          <div v-if="panel.row.cells.length > 1" class="pb-ctl"><div class="pb-ctl-main"><span class="pb-ctl-label">Breite (von 12)</span>
            <div class="pb-slider"><input type="range" min="1" :max="spanMax()" class="pb-range" aria-label="Breite von 12" :value="panel.cell.span" @input="setSpan($event.target.value)"><span class="pb-num-ro">{{ panel.cell.span }}</span></div></div></div>
          <div class="pb-sub-label">Innen</div>
          ${spacing('panel.cell', 'py_top', 'Oben')}${spacing('panel.cell', 'py_bottom', 'Unten')}${spacing('panel.cell', 'px', 'Links und rechts')}
          <div class="pb-sub-label">Außen</div>
          ${spacing('panel.cell', 'mt', 'Oben')}${spacing('panel.cell', 'mb', 'Unten')}${spacing('panel.cell', 'mx', 'Links und rechts')}`)}
        ${section('bg', 'Hintergrund', 'panel.cell.bg || panel.cell.bg_image || panel.cell.bg_video || panel.cell.surface', background('panel.cell'))}
        ${section('align', 'Ausrichtung', "panel.cell.text_align || panel.cell.align !== 'start'", `<div class="pb-grid-2">${choice('panel.cell.text_align', 'textAlignOptions', 'Text')}${choice('panel.cell.align', 'cellAlignOptions', 'Inhalt in der Höhe')}</div>`)}
        ${section('style', 'Ecken und Effekte', 'hasRadius(panel.cell) || panel.cell.shadow_hover || panel.cell.custom_class', effects('panel.cell'))}
        ${section('anim', 'Animation', 'panel.cell.anim', animation('panel.cell'))}
        ${section('link', 'Link', 'panel.cell.link', link('panel.cell', 'Spalte'))}
      </div>
    </template>

    <template v-else>
      <div class="pb-panel-body">
        ${section('layout', 'Breite und Abstände', "panel.row.container !== 'standard' || spacingDirty(panel.row, rowSpacing)", `
          <div class="pb-grid-2">${choice('panel.row.container', 'containerOptions', 'Breite der Zeile')}${choice('panel.row.content_width', 'contentWidthOptions', 'Breite des Inhalts', "panel.row.container !== 'full'")}</div>
          <p v-if="panel.row.container !== 'full'" class="pb-hint">Die Breite des Inhalts lässt sich nur bei voller Breite der Zeile wählen.</p>
          <div class="pb-sub-label">Innen</div>
          ${spacing('panel.row', 'py_top', 'Oben', 64, true)}${spacing('panel.row', 'py_bottom', 'Unten', 64, true)}${spacing('panel.row', 'gap', 'Zwischen Spalten', 16, true)}
          <div class="pb-sub-label">Außen</div>
          ${spacing('panel.row', 'mt', 'Oben', 64, true)}${spacing('panel.row', 'mb', 'Unten', 64, true)}${spacing('panel.row', 'mx', 'Links und rechts', 64, true)}`)}
        ${section('bg', 'Hintergrund', 'panel.row.bg || panel.row.bg_image || panel.row.bg_video || panel.row.surface', background('panel.row'))}
        ${section('align', 'Ausrichtung', 'panel.row.text_align || panel.row.align_v', `<div class="pb-grid-2">${choice('panel.row.text_align', 'textAlignOptions', 'Text')}${choice('panel.row.align_v', 'rowAlignOptions', 'Spalten in der Höhe')}</div>`)}
        ${section('grid', 'Verhalten der Spalten', 'panel.row.mobile_reverse || panel.row.divider || panel.row.skip_md || panel.row.skip_lg', `<div class="pb-stack">
          ${toggle('panel.row.mobile_reverse', 'Reihenfolge auf dem Smartphone umkehren')}
          ${toggle('panel.row.divider', 'Trennlinie zwischen den Spalten')}
          ${toggle('panel.row.skip_md', 'Spalten auf dem Tablet untereinander (bis 1024 px)', "toggleRowSkip(panel.row, 'md')")}
          ${toggle('panel.row.skip_lg', 'Tablet-Einstellungen auch auf kleinen Desktops', "toggleRowSkip(panel.row, 'lg')")}
          <p class="pb-hint">Normal stehen die Spalten ab 768 px nebeneinander. Mit dem dritten Schalter erst ab 1024 px, mit beiden erst ab 1280 px. Die Abstände der Zeile richten sich danach.</p></div>`)}
        ${section('style', 'Ecken und Effekte', 'hasRadius(panel.row) || panel.row.shadow_hover || panel.row.custom_class', effects('panel.row'))}
        ${section('anim', 'Animation', 'panel.row.anim', animation('panel.row'))}
        ${section('link', 'Link', 'panel.row.link', link('panel.row', 'Zeile'))}
      </div>
    </template>
    <div class="pb-panel-footer">
      <button v-if="!panel.cell" type="button" class="rex-button" data-variant="quiet" @click="resetSettings()">Einstellungen zurücksetzen</button>
      <button type="button" class="rex-button" data-variant="primary" :disabled="panel.busy" @click="applyAndClose()">Übernehmen und schließen</button>
    </div>
  </div>
</transition>
<transition name="pb-fade"><div v-if="toast.show" class="pb-toast">{{ toast.text }}</div></transition>
`;

/**
 * Editor des Rasters im Backend.
 *
 * Quelle: tools/editor.js und tools/template.mjs, gebaut mit `npm run build` im Ordner tools.
 * assets/tw-gridbuilder.js nicht direkt ändern.
 */
(() => {
  'use strict';

  const { createApp, reactive, nextTick, watch, ref } = Vue;
  const { render } = (() => { const { renderList: _renderList, Fragment: _Fragment, openBlock: _openBlock, createElementBlock: _createElementBlock, createElementVNode: _createElementVNode, toDisplayString: _toDisplayString, normalizeClass: _normalizeClass, createCommentVNode: _createCommentVNode, createTextVNode: _createTextVNode, withModifiers: _withModifiers, normalizeStyle: _normalizeStyle, Transition: _Transition, withCtx: _withCtx, createVNode: _createVNode, vShow: _vShow, withDirectives: _withDirectives, vModelSelect: _vModelSelect, vModelText: _vModelText, withKeys: _withKeys } = Vue
const render = function(_ctx, _cache) {
return (_openBlock(), _createElementBlock(_Fragment, null, [
_createElementVNode("div", { class: "pb-rows" }, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.rows, (row, rIdx) => {
return (_openBlock(), _createElementBlock("div", {
key: row.id,
class: _normalizeClass(["pb-row-wrap", { 'twgb-offline': row.offline, 'pb-drag-over': _ctx.rowDrag.dragIdx !== null && _ctx.rowDrag.overIdx === rIdx }]),
"data-row-id": row.id,
draggable: "true",
onDragstart: $event => (_ctx.onRowDragStart($event, rIdx)),
onDragover: $event => (_ctx.onRowDragOver($event, rIdx)),
onDragend: _ctx.onRowDragEnd
}, [
_createElementVNode("div", { class: "pb-row-header" }, [
_createElementVNode("span", {
class: "pb-drag-handle",
title: "Zeile ziehen"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-grip-vertical",
"aria-hidden": "true"
})
]),
_createElementVNode("strong", { class: "pb-row-label" }, "Zeile " + _toDisplayString(rIdx + 1), 1 /* TEXT */),
(_ctx.rowTags(row).length)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-tags"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.rowTags(row), (t) => {
return (_openBlock(), _createElementBlock("span", {
key: t.text,
class: "twgb-tag"
}, [
(t.icon)
? (_openBlock(), _createElementBlock("i", {
key: 0,
class: _normalizeClass(["rex-icon fa-solid", 'fa-' + t.icon]),
"aria-hidden": "true"
}, null, 2 /* CLASS */))
: _createCommentVNode("v-if", true),
_createTextVNode(" " + _toDisplayString(t.text), 1 /* TEXT */)
]))
}), 128 /* KEYED_FRAGMENT */))
]))
: _createCommentVNode("v-if", true),
_createElementVNode("div", { class: "pb-row-actions" }, [
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.openRowPanel(row)), ["stop"]),
title: "Zeile einstellen",
"aria-label": "Zeile einstellen"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-gear",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]),
(_ctx.can.publish)
? (_openBlock(), _createElementBlock("button", {
key: 0,
type: "button",
class: _normalizeClass(["pb-icon-btn", { 'pb-icon-off': row.offline }]),
onClick: _withModifiers($event => (_ctx.toggleOffline(row)), ["stop"]),
title: row.offline ? 'Zeile ist offline. Online schalten' : 'Zeile ist online. Offline schalten',
"aria-label": row.offline ? 'Zeile online schalten' : 'Zeile offline schalten'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", row.offline ? 'fa-eye-slash' : 'fa-eye']),
"aria-hidden": "true"
}, null, 2 /* CLASS */)
], 10 /* CLASS, PROPS */, ["onClick", "title", "aria-label"]))
: _createCommentVNode("v-if", true),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.duplicateRow(rIdx)), ["stop"]),
title: "Zeile duplizieren",
"aria-label": "Zeile duplizieren"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-clone",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.copyRow(rIdx)), ["stop"]),
title: "Zeile kopieren, auch für andere Artikel",
"aria-label": "Zeile kopieren, auch für andere Artikel"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-copy",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]),
(_ctx.clip.row)
? (_openBlock(), _createElementBlock("button", {
key: 1,
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.pasteRow(rIdx)), ["stop"]),
title: "Kopierte Zeile darunter einfügen",
"aria-label": "Kopierte Zeile darunter einfügen"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-paste",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]))
: _createCommentVNode("v-if", true),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.moveRow(rIdx, -1)), ["stop"]),
title: "Zeile nach oben",
"aria-label": "Zeile nach oben",
disabled: rIdx === 0
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-arrow-up",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.moveRow(rIdx, 1)), ["stop"]),
title: "Zeile nach unten",
"aria-label": "Zeile nach unten",
disabled: rIdx === _ctx.rows.length - 1
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-arrow-down",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.removeRow(rIdx)), ["stop"]),
title: "Zeile löschen",
"aria-label": "Zeile löschen",
"data-tone": "danger"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-trash-can",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"])
])
]),
_createElementVNode("div", { class: "pb-row-layout" }, [
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Anzahl der Spalten"
}, [
(_openBlock(), _createElementBlock(_Fragment, null, _renderList(6, (n) => {
return _createElementVNode("button", {
key: n,
type: "button",
"aria-pressed": row.cells.length === n,
"aria-label": n === 1 ? '1 Spalte' : n + ' Spalten',
onClick: _withModifiers($event => (_ctx.setRowCols(row, n)), ["stop"])
}, _toDisplayString(n), 9 /* TEXT, PROPS */, ["aria-pressed", "aria-label", "onClick"])
}), 64 /* STABLE_FRAGMENT */))
]),
(_ctx.presets[row.cells.length])
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-choice",
role: "group",
"aria-label": "Aufteilung der Spalten"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.presets[row.cells.length], (p) => {
return (_openBlock(), _createElementBlock("button", {
key: p.label,
type: "button",
"aria-pressed": _ctx.isPresetActive(row, p.spans),
title: p.spans.join(' + ') + ' von 12',
onClick: _withModifiers($event => (_ctx.applyPreset(row, p.spans)), ["stop"])
}, _toDisplayString(p.label), 9 /* TEXT, PROPS */, ["aria-pressed", "title", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", {
class: _normalizeClass(["pb-cells", { 'pb-cells-drop': _ctx.cellDrag.fromRowId !== null && _ctx.cellDrag.toRowId === row.id && _ctx.cellDrag.fromRowId !== row.id }]),
onDragover: $event => (_ctx.onCellDragOverRow($event, row)),
onDrop: _withModifiers($event => (_ctx.onCellDragEnd($event)), ["prevent"])
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(row.cells, (cell, cIdx) => {
return (_openBlock(), _createElementBlock(_Fragment, {
key: cell.id
}, [
(_ctx.isDropAt(row, cIdx))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-cell-drop-line"
}))
: _createCommentVNode("v-if", true),
_createElementVNode("div", {
class: _normalizeClass(["pb-cell", { 'pb-cell-active': _ctx.panel.cell && _ctx.panel.cell.id === cell.id, 'pb-cell-filled': cell.modules.length, 'pb-cell-invalid': _ctx.cellError(cell), 'pb-cell-dragging': _ctx.cellDrag.fromRowId === row.id && _ctx.cellDrag.fromIdx === cIdx }]),
style: _normalizeStyle({ flex: cell.span }),
draggable: "true",
onDragstart: _withModifiers($event => (_ctx.onCellDragStart($event, row, cIdx)), ["stop"]),
onDragover: _withModifiers($event => (_ctx.onCellDragOver($event, row, cIdx)), ["stop"]),
onDrop: _withModifiers($event => (_ctx.onCellDragEnd($event)), ["stop","prevent"]),
onDragend: _withModifiers($event => (_ctx.onCellDragEnd($event)), ["stop"]),
onClick: $event => (_ctx.openCellPanel(row, cell))
}, [
_createElementVNode("div", { class: "pb-cell-meta" }, [
_createElementVNode("button", {
type: "button",
class: "pb-cell-open",
onClick: _withModifiers($event => (_ctx.openCellPanel(row, cell)), ["stop"]),
"aria-label": 'Zeile ' + (rIdx + 1) + ', Spalte ' + (cIdx + 1) + ' bearbeiten'
}, [
_createElementVNode("span", { class: "pb-cell-grip" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-grip-vertical",
"aria-hidden": "true"
})
]),
_createTextVNode(" " + _toDisplayString(cell.span) + "/12", 1 /* TEXT */)
], 8 /* PROPS */, ["onClick", "aria-label"]),
_createElementVNode("span", { class: "pb-tags" }, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.cellTags(cell), (t) => {
return (_openBlock(), _createElementBlock("span", {
key: t.text,
class: "twgb-tag"
}, [
(t.icon)
? (_openBlock(), _createElementBlock("i", {
key: 0,
class: _normalizeClass(["rex-icon fa-solid", 'fa-' + t.icon]),
"aria-hidden": "true"
}, null, 2 /* CLASS */))
: _createCommentVNode("v-if", true),
_createTextVNode(" " + _toDisplayString(t.text), 1 /* TEXT */)
]))
}), 128 /* KEYED_FRAGMENT */))
])
]),
(cell.modules.length)
? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
(cell.preview)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: _normalizeClass(["pb-cell-preview", { 'pb-cell-preview-cut': _ctx.clipped[row.id] && !row.expanded }]),
innerHTML: cell.preview,
inert: ""
}, null, 10 /* CLASS, PROPS */, ["innerHTML"]))
: (_openBlock(true), _createElementBlock(_Fragment, { key: 1 }, _renderList(cell.modules, (s) => {
return (_openBlock(), _createElementBlock("div", {
key: s.id,
class: "pb-cell-name"
}, _toDisplayString(_ctx.moduleName(s.module)), 1 /* TEXT */))
}), 128 /* KEYED_FRAGMENT */))
], 64 /* STABLE_FRAGMENT */))
: (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-cell-empty"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-plus",
"aria-hidden": "true"
}),
_createTextVNode(" Modul wählen")
]))
], 46 /* CLASS, STYLE, PROPS, NEED_HYDRATION */, ["onDragstart", "onDragover", "onDrop", "onDragend", "onClick"]),
(cIdx < row.cells.length - 1)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-resize",
title: "Breite ziehen",
onMousedown: _withModifiers($event => (_ctx.onResizeStart($event, row, cIdx)), ["stop","prevent"]),
onDragstart: _withModifiers(() => {}, ["stop","prevent"])
}, null, 40 /* PROPS, NEED_HYDRATION */, ["onMousedown", "onDragstart"]))
: _createCommentVNode("v-if", true)
], 64 /* STABLE_FRAGMENT */))
}), 128 /* KEYED_FRAGMENT */)),
(_ctx.isDropAt(row, row.cells.length))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-cell-drop-line"
}))
: _createCommentVNode("v-if", true)
], 42 /* CLASS, PROPS, NEED_HYDRATION */, ["onDragover", "onDrop"]),
(_ctx.clipped[row.id])
? (_openBlock(), _createElementBlock("button", {
key: 0,
type: "button",
class: "pb-more",
"aria-expanded": row.expanded ? 'true' : 'false',
onClick: $event => (row.expanded = !row.expanded)
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", row.expanded ? 'fa-chevron-up' : 'fa-chevron-down']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createTextVNode(" " + _toDisplayString(row.expanded ? 'Weniger anzeigen' : 'Alles anzeigen'), 1 /* TEXT */)
], 8 /* PROPS */, ["aria-expanded", "onClick"]))
: _createCommentVNode("v-if", true)
], 42 /* CLASS, PROPS, NEED_HYDRATION */, ["data-row-id", "onDragstart", "onDragover", "onDragend"]))
}), 128 /* KEYED_FRAGMENT */)),
_createElementVNode("button", {
type: "button",
class: "rex-button pb-add-row",
"data-variant": "insert",
onClick: _ctx.addRow
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-plus",
"aria-hidden": "true"
}),
_createTextVNode(" Zeile hinzufügen")
], 8 /* PROPS */, ["onClick"]),
(!_ctx.rows.length && _ctx.clip.row)
? (_openBlock(), _createElementBlock("button", {
key: 0,
type: "button",
class: "rex-button pb-add-row",
"data-variant": "insert",
onClick: $event => (_ctx.pasteRow(-1))
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-paste",
"aria-hidden": "true"
}),
_createTextVNode(" Kopierte Zeile einfügen")
], 8 /* PROPS */, ["onClick"]))
: _createCommentVNode("v-if", true)
]),
_createVNode(_Transition, { name: "pb-fade" }, {
default: _withCtx(() => [
(_ctx.panel.open)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-overlay",
onClick: $event => (_ctx.applyAndClose(true))
}, null, 8 /* PROPS */, ["onClick"]))
: _createCommentVNode("v-if", true)
]),
_: 1 /* STABLE */
}),
_createVNode(_Transition, { name: "pb-slide" }, {
default: _withCtx(() => [
(_ctx.panel.open)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-panel",
role: "dialog",
"aria-modal": "true",
"aria-label": _ctx.panel.cell ? 'Spalte bearbeiten' : 'Zeile einstellen',
tabindex: "-1",
onKeydown: [
_withKeys(_ctx.onEscape, ["esc"]),
_withKeys(_ctx.onEnter, ["enter"]),
_withKeys(_ctx.trapFocus, ["tab"])
]
}, [
_createElementVNode("div", { class: "pb-panel-header" }, [
_createElementVNode("strong", null, _toDisplayString(_ctx.panelTitle()), 1 /* TEXT */),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: $event => (_ctx.applyAndClose(true)),
title: "Schließen",
"aria-label": "Schließen"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-xmark",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"])
]),
(_ctx.panel.cell)
? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
_createElementVNode("div", {
class: "pb-tabs",
role: "tablist"
}, [
_createElementVNode("button", {
type: "button",
role: "tab",
"aria-selected": _ctx.panel.tab === 'content',
onClick: $event => (_ctx.switchTab('content'))
}, "Inhalt", 8 /* PROPS */, ["aria-selected", "onClick"]),
_createElementVNode("button", {
type: "button",
role: "tab",
"aria-selected": _ctx.panel.tab === 'settings',
onClick: $event => (_ctx.switchTab('settings'))
}, "Einstellungen", 8 /* PROPS */, ["aria-selected", "onClick"]),
_createElementVNode("span", { class: "pb-tabs-actions" }, [
(_ctx.panel.row.cells.length > 1)
? (_openBlock(), _createElementBlock("button", {
key: 0,
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.moveCell(-1)), ["stop"]),
title: "Spalte nach links",
"aria-label": "Spalte nach links",
disabled: _ctx.panel.row.cells[0].id === _ctx.panel.cell.id
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-arrow-left",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]))
: _createCommentVNode("v-if", true),
(_ctx.panel.row.cells.length > 1)
? (_openBlock(), _createElementBlock("button", {
key: 1,
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.moveCell(1)), ["stop"]),
title: "Spalte nach rechts",
"aria-label": "Spalte nach rechts",
disabled: _ctx.panel.row.cells.at(-1).id === _ctx.panel.cell.id
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-arrow-right",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]))
: _createCommentVNode("v-if", true),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.duplicateCell()), ["stop"]),
title: "Spalte duplizieren",
"aria-label": "Spalte duplizieren"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-clone",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.copyCell()), ["stop"]),
title: "Spalte kopieren, auch für andere Artikel",
"aria-label": "Spalte kopieren, auch für andere Artikel"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-copy",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]),
(_ctx.clip.cell)
? (_openBlock(), _createElementBlock("button", {
key: 2,
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.pasteCell()), ["stop"]),
title: "Kopierte Spalte daneben einfügen",
"aria-label": "Kopierte Spalte daneben einfügen"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-paste",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]))
: _createCommentVNode("v-if", true),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.resetSettings()), ["stop"]),
title: "Einstellungen der Spalte zurücksetzen",
"aria-label": "Einstellungen der Spalte zurücksetzen"
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-rotate-left",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.removeCell()), ["stop"]),
title: "Spalte löschen",
"aria-label": "Spalte löschen",
"data-tone": "danger",
disabled: _ctx.panel.row.cells.length < 2
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-trash-can",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"])
])
]),
_withDirectives(_createElementVNode("div", { class: "pb-panel-body" }, [
_createElementVNode("div", { class: "pb-modules" }, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.panel.cell.modules, (slot, sIdx) => {
return (_openBlock(), _createElementBlock("div", {
key: slot.id,
class: _normalizeClass(["pb-module", { active: _ctx.panel.slot === slot, invalid: _ctx.errors[slot.id] }])
}, [
_createElementVNode("button", {
type: "button",
class: "pb-module-name",
"aria-pressed": _ctx.panel.slot === slot,
onClick: $event => (_ctx.selectSlot(slot))
}, _toDisplayString(slot.module ? _ctx.moduleName(slot.module) : 'Modul wählen'), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.moveSlot(sIdx, -1)), ["stop"]),
title: "Modul nach oben",
"aria-label": "Modul nach oben",
disabled: sIdx === 0
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-arrow-up",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.moveSlot(sIdx, 1)), ["stop"]),
title: "Modul nach unten",
"aria-label": "Modul nach unten",
disabled: sIdx === _ctx.panel.cell.modules.length - 1
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-arrow-down",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.duplicateSlot(sIdx)), ["stop"]),
title: "Modul duplizieren",
"aria-label": "Modul duplizieren",
disabled: !slot.module || !_ctx.isEditable(slot.module)
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-clone",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"]),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
onClick: _withModifiers($event => (_ctx.removeSlot(sIdx)), ["stop"]),
title: "Modul löschen",
"aria-label": "Modul löschen",
"data-tone": "danger",
disabled: slot.module && !_ctx.isEditable(slot.module)
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-trash-can",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["onClick", "disabled"])
], 2 /* CLASS */))
}), 128 /* KEYED_FRAGMENT */)),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "insert",
onClick: _ctx.addSlot
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-plus",
"aria-hidden": "true"
}),
_createTextVNode(" Modul hinzufügen")
], 8 /* PROPS */, ["onClick"])
]),
(_ctx.panel.slot)
? (_openBlock(), _createElementBlock(_Fragment, { key: 0 }, [
(!_ctx.panel.slot.module || _ctx.isEditable(_ctx.panel.slot.module))
? (_openBlock(), _createElementBlock("label", {
key: 0,
class: "pb-field pb-module-select"
}, [
_createElementVNode("span", { class: "pb-label" }, "Modul"),
_createElementVNode("select", {
class: "rex-input",
value: _ctx.panel.slot.module,
onChange: $event => (_ctx.onModuleChange(_ctx.panel.slot, $event))
}, [
_createElementVNode("option", {
value: "",
disabled: ""
}, "Bitte wählen"),
(_ctx.panel.slot.module && !_ctx.modules.some(m => m.key === _ctx.panel.slot.module))
? (_openBlock(), _createElementBlock("option", {
key: 0,
value: _ctx.panel.slot.module
}, _toDisplayString(_ctx.moduleName(_ctx.panel.slot.module)), 9 /* TEXT, PROPS */, ["value"]))
: _createCommentVNode("v-if", true),
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.modules, (m) => {
return (_openBlock(), _createElementBlock("option", {
key: m.key,
value: m.key
}, _toDisplayString(m.name), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */))
], 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("p", {
key: 1,
class: "pb-hint"
}, "Dieses Modul kannst du nicht bearbeiten. Sein Inhalt bleibt unverändert.")),
(_ctx.panel.loading)
? (_openBlock(), _createElementBlock("p", {
key: 2,
class: "twgb-loading"
}, "Formular wird geladen …"))
: _createCommentVNode("v-if", true)
], 64 /* STABLE_FRAGMENT */))
: _createCommentVNode("v-if", true),
_withDirectives(_createElementVNode("div", {
class: "pb-form",
ref: "formEl"
}, null, 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.slot && _ctx.panel.slot.module && !_ctx.panel.loading]
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.tab === 'content']
]),
(_ctx.panel.tab === 'settings')
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-panel-body"
}, [
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('layout')),
"aria-expanded": _ctx.panel.acc.layout ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.layout ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Breite und Abstände"),
(_ctx.spacingDirty(_ctx.panel.cell, _ctx.cellSpacing))
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
(_ctx.panel.row.cells.length > 1)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl"
}, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Breite (von 12)"),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "1",
max: _ctx.spanMax(),
class: "pb-range",
"aria-label": "Breite von 12",
value: _ctx.panel.cell.span,
onInput: $event => (_ctx.setSpan($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["max", "value", "onInput"]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.panel.cell.span), 1 /* TEXT */)
])
])
]))
: _createCommentVNode("v-if", true),
_createElementVNode("div", { class: "pb-sub-label" }, "Innen"),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Oben"),
(!_ctx.respOpen(_ctx.panel.cell, 'py_top'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben",
value: _ctx.panel.cell.py_top,
onInput: $event => (_ctx.respSetAll(_ctx.panel.cell, 'py_top', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben",
value: _ctx.panel.cell.py_top,
onChange: $event => (_ctx.respSetAll(_ctx.panel.cell, 'py_top', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.cell.py_top) + " / " + _toDisplayString(_ctx.panel.cell.py_top_md) + " / " + _toDisplayString(_ctx.panel.cell.py_top_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.cell, 'py_top'),
onClick: $event => (_ctx.respToggle(_ctx.panel.cell, 'py_top')),
title: _ctx.respOpen(_ctx.panel.cell, 'py_top') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.cell, 'py_top') ? 'Oben: für alle Geräte denselben Wert verwenden' : 'Oben: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.cell, 'py_top'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.cell.py_top,
onInput: $event => (_ctx.panel.cell.py_top = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.cell.py_top,
onChange: $event => (_ctx.panel.cell.py_top = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Tablet",
value: _ctx.panel.cell.py_top_md,
onInput: $event => (_ctx.panel.cell.py_top_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Tablet",
value: _ctx.panel.cell.py_top_md,
onChange: $event => (_ctx.panel.cell.py_top_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Desktop",
value: _ctx.panel.cell.py_top_lg,
onInput: $event => (_ctx.panel.cell.py_top_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Desktop",
value: _ctx.panel.cell.py_top_lg,
onChange: $event => (_ctx.panel.cell.py_top_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Unten"),
(!_ctx.respOpen(_ctx.panel.cell, 'py_bottom'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten",
value: _ctx.panel.cell.py_bottom,
onInput: $event => (_ctx.respSetAll(_ctx.panel.cell, 'py_bottom', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten",
value: _ctx.panel.cell.py_bottom,
onChange: $event => (_ctx.respSetAll(_ctx.panel.cell, 'py_bottom', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.cell.py_bottom) + " / " + _toDisplayString(_ctx.panel.cell.py_bottom_md) + " / " + _toDisplayString(_ctx.panel.cell.py_bottom_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.cell, 'py_bottom'),
onClick: $event => (_ctx.respToggle(_ctx.panel.cell, 'py_bottom')),
title: _ctx.respOpen(_ctx.panel.cell, 'py_bottom') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.cell, 'py_bottom') ? 'Unten: für alle Geräte denselben Wert verwenden' : 'Unten: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.cell, 'py_bottom'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.cell.py_bottom,
onInput: $event => (_ctx.panel.cell.py_bottom = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.cell.py_bottom,
onChange: $event => (_ctx.panel.cell.py_bottom = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Tablet",
value: _ctx.panel.cell.py_bottom_md,
onInput: $event => (_ctx.panel.cell.py_bottom_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Tablet",
value: _ctx.panel.cell.py_bottom_md,
onChange: $event => (_ctx.panel.cell.py_bottom_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Desktop",
value: _ctx.panel.cell.py_bottom_lg,
onInput: $event => (_ctx.panel.cell.py_bottom_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Desktop",
value: _ctx.panel.cell.py_bottom_lg,
onChange: $event => (_ctx.panel.cell.py_bottom_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Links und rechts"),
(!_ctx.respOpen(_ctx.panel.cell, 'px'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts",
value: _ctx.panel.cell.px,
onInput: $event => (_ctx.respSetAll(_ctx.panel.cell, 'px', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts",
value: _ctx.panel.cell.px,
onChange: $event => (_ctx.respSetAll(_ctx.panel.cell, 'px', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.cell.px) + " / " + _toDisplayString(_ctx.panel.cell.px_md) + " / " + _toDisplayString(_ctx.panel.cell.px_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.cell, 'px'),
onClick: $event => (_ctx.respToggle(_ctx.panel.cell, 'px')),
title: _ctx.respOpen(_ctx.panel.cell, 'px') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.cell, 'px') ? 'Links und rechts: für alle Geräte denselben Wert verwenden' : 'Links und rechts: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.cell, 'px'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Smartphone",
value: _ctx.panel.cell.px,
onInput: $event => (_ctx.panel.cell.px = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Smartphone",
value: _ctx.panel.cell.px,
onChange: $event => (_ctx.panel.cell.px = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Tablet",
value: _ctx.panel.cell.px_md,
onInput: $event => (_ctx.panel.cell.px_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Tablet",
value: _ctx.panel.cell.px_md,
onChange: $event => (_ctx.panel.cell.px_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Desktop",
value: _ctx.panel.cell.px_lg,
onInput: $event => (_ctx.panel.cell.px_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Desktop",
value: _ctx.panel.cell.px_lg,
onChange: $event => (_ctx.panel.cell.px_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-sub-label" }, "Außen"),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Oben"),
(!_ctx.respOpen(_ctx.panel.cell, 'mt'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben",
value: _ctx.panel.cell.mt,
onInput: $event => (_ctx.respSetAll(_ctx.panel.cell, 'mt', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben",
value: _ctx.panel.cell.mt,
onChange: $event => (_ctx.respSetAll(_ctx.panel.cell, 'mt', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.cell.mt) + " / " + _toDisplayString(_ctx.panel.cell.mt_md) + " / " + _toDisplayString(_ctx.panel.cell.mt_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.cell, 'mt'),
onClick: $event => (_ctx.respToggle(_ctx.panel.cell, 'mt')),
title: _ctx.respOpen(_ctx.panel.cell, 'mt') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.cell, 'mt') ? 'Oben: für alle Geräte denselben Wert verwenden' : 'Oben: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.cell, 'mt'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.cell.mt,
onInput: $event => (_ctx.panel.cell.mt = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.cell.mt,
onChange: $event => (_ctx.panel.cell.mt = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Tablet",
value: _ctx.panel.cell.mt_md,
onInput: $event => (_ctx.panel.cell.mt_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Tablet",
value: _ctx.panel.cell.mt_md,
onChange: $event => (_ctx.panel.cell.mt_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Desktop",
value: _ctx.panel.cell.mt_lg,
onInput: $event => (_ctx.panel.cell.mt_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Desktop",
value: _ctx.panel.cell.mt_lg,
onChange: $event => (_ctx.panel.cell.mt_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Unten"),
(!_ctx.respOpen(_ctx.panel.cell, 'mb'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten",
value: _ctx.panel.cell.mb,
onInput: $event => (_ctx.respSetAll(_ctx.panel.cell, 'mb', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten",
value: _ctx.panel.cell.mb,
onChange: $event => (_ctx.respSetAll(_ctx.panel.cell, 'mb', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.cell.mb) + " / " + _toDisplayString(_ctx.panel.cell.mb_md) + " / " + _toDisplayString(_ctx.panel.cell.mb_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.cell, 'mb'),
onClick: $event => (_ctx.respToggle(_ctx.panel.cell, 'mb')),
title: _ctx.respOpen(_ctx.panel.cell, 'mb') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.cell, 'mb') ? 'Unten: für alle Geräte denselben Wert verwenden' : 'Unten: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.cell, 'mb'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.cell.mb,
onInput: $event => (_ctx.panel.cell.mb = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.cell.mb,
onChange: $event => (_ctx.panel.cell.mb = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Tablet",
value: _ctx.panel.cell.mb_md,
onInput: $event => (_ctx.panel.cell.mb_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Tablet",
value: _ctx.panel.cell.mb_md,
onChange: $event => (_ctx.panel.cell.mb_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Desktop",
value: _ctx.panel.cell.mb_lg,
onInput: $event => (_ctx.panel.cell.mb_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Desktop",
value: _ctx.panel.cell.mb_lg,
onChange: $event => (_ctx.panel.cell.mb_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Links und rechts"),
(!_ctx.respOpen(_ctx.panel.cell, 'mx'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts",
value: _ctx.panel.cell.mx,
onInput: $event => (_ctx.respSetAll(_ctx.panel.cell, 'mx', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts",
value: _ctx.panel.cell.mx,
onChange: $event => (_ctx.respSetAll(_ctx.panel.cell, 'mx', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.cell.mx) + " / " + _toDisplayString(_ctx.panel.cell.mx_md) + " / " + _toDisplayString(_ctx.panel.cell.mx_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.cell, 'mx'),
onClick: $event => (_ctx.respToggle(_ctx.panel.cell, 'mx')),
title: _ctx.respOpen(_ctx.panel.cell, 'mx') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.cell, 'mx') ? 'Links und rechts: für alle Geräte denselben Wert verwenden' : 'Links und rechts: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.cell, 'mx'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Smartphone",
value: _ctx.panel.cell.mx,
onInput: $event => (_ctx.panel.cell.mx = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Smartphone",
value: _ctx.panel.cell.mx,
onChange: $event => (_ctx.panel.cell.mx = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Tablet",
value: _ctx.panel.cell.mx_md,
onInput: $event => (_ctx.panel.cell.mx_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Tablet",
value: _ctx.panel.cell.mx_md,
onChange: $event => (_ctx.panel.cell.mx_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Desktop",
value: _ctx.panel.cell.mx_lg,
onInput: $event => (_ctx.panel.cell.mx_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Desktop",
value: _ctx.panel.cell.mx_lg,
onChange: $event => (_ctx.panel.cell.mx_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
])
]))
: _createCommentVNode("v-if", true)
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.layout]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('bg')),
"aria-expanded": _ctx.panel.acc.bg ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.bg ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Hintergrund"),
(_ctx.panel.cell.bg || _ctx.panel.cell.bg_image || _ctx.panel.cell.bg_video || _ctx.panel.cell.surface)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-2" }, [
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Farbe"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.bg) = $event)
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.bgOptions, (o) => {
return (_openBlock(), _createElementBlock("option", {
key: o.value,
value: o.value
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */)),
(_ctx.panel.cell.bg && !_ctx.bgOptions.some(o => o.value === _ctx.panel.cell.bg))
? (_openBlock(), _createElementBlock("option", {
key: 0,
value: _ctx.panel.cell.bg
}, _toDisplayString(_ctx.panel.cell.bg), 9 /* TEXT, PROPS */, ["value"]))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelSelect, _ctx.panel.cell.bg]
])
]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Schrift und Links"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.surface) = $event)
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.surfaceOptions, (o) => {
return (_openBlock(), _createElementBlock("option", {
key: o.value,
value: o.value
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */))
], 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelSelect, _ctx.panel.cell.surface]
])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("label", {
class: "pb-label",
for: 'twgb-bg_image-' + _ctx.panel.cell.id
}, "Bild", 8 /* PROPS */, ["for"]),
_createElementVNode("div", {
class: "rex-input-group",
"data-rex-widget": "media",
"data-rex-widget-options": _ctx.mediaOptions.image
}, [
_createElementVNode("input", {
class: "rex-input",
type: "text",
readonly: "",
"data-rex-widget-value": "",
id: 'twgb-bg_image-' + _ctx.panel.cell.id,
value: _ctx.panel.cell.bg_image,
onChange: $event => (_ctx.panel.cell.bg_image = $event.target.value)
}, null, 40 /* PROPS, NEED_HYDRATION */, ["id", "value", "onChange"]),
_createElementVNode("span", { class: "rex-input-group-actions" }, [
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "open",
disabled: !_ctx.can.media,
title: "Bild wählen",
"aria-label": "Bild wählen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-open-mediapool",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"]),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "remove",
disabled: !_ctx.panel.cell.bg_image,
title: "Bild entfernen",
"aria-label": "Bild entfernen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-delete-media",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"])
])
], 8 /* PROPS */, ["data-rex-widget-options"])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("label", {
class: "pb-label",
for: 'twgb-bg_video-' + _ctx.panel.cell.id
}, "Video (mp4)", 8 /* PROPS */, ["for"]),
_createElementVNode("div", {
class: "rex-input-group",
"data-rex-widget": "media",
"data-rex-widget-options": _ctx.mediaOptions.video
}, [
_createElementVNode("input", {
class: "rex-input",
type: "text",
readonly: "",
"data-rex-widget-value": "",
id: 'twgb-bg_video-' + _ctx.panel.cell.id,
value: _ctx.panel.cell.bg_video,
onChange: $event => (_ctx.panel.cell.bg_video = $event.target.value)
}, null, 40 /* PROPS, NEED_HYDRATION */, ["id", "value", "onChange"]),
_createElementVNode("span", { class: "rex-input-group-actions" }, [
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "open",
disabled: !_ctx.can.media,
title: "Video (mp4) wählen",
"aria-label": "Video (mp4) wählen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-open-mediapool",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"]),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "remove",
disabled: !_ctx.panel.cell.bg_video,
title: "Video (mp4) entfernen",
"aria-label": "Video (mp4) entfernen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-delete-media",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"])
])
], 8 /* PROPS */, ["data-rex-widget-options"])
])
]),
_createElementVNode("p", { class: "pb-hint" }, "„Schrift und Links“ passt die Textfarben an den Untergrund an. Das wirkt nur, wenn die Website dafür eingerichtet ist (siehe README des AddOns).")
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.bg]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('align')),
"aria-expanded": _ctx.panel.acc.align ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.align ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Ausrichtung"),
(_ctx.panel.cell.text_align || _ctx.panel.cell.align !== 'start')
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-2" }, [
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Text"),
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Text"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.textAlignOptions, (o) => {
return (_openBlock(), _createElementBlock("button", {
key: o.value,
type: "button",
"aria-pressed": _ctx.panel.cell.text_align === o.value,
disabled: false,
onClick: $event => (_ctx.panel.cell.text_align = o.value)
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Inhalt in der Höhe"),
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Inhalt in der Höhe"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.cellAlignOptions, (o) => {
return (_openBlock(), _createElementBlock("button", {
key: o.value,
type: "button",
"aria-pressed": _ctx.panel.cell.align === o.value,
disabled: false,
onClick: $event => (_ctx.panel.cell.align = o.value)
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
])
])
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.align]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('style')),
"aria-expanded": _ctx.panel.acc.style ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.style ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Ecken und Effekte"),
(_ctx.hasRadius(_ctx.panel.cell) || _ctx.panel.cell.shadow_hover || _ctx.panel.cell.custom_class)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Abgerundet"),
(!_ctx.panel.resp[_ctx.respKey(_ctx.panel.cell, 'radius')])
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Alle Ecken",
value: _ctx.panel.cell.radius_tl,
onInput: $event => (_ctx.setAllRadius(_ctx.panel.cell, $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.cell.radius_tl)), 1 /* TEXT */)
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, "einzeln")),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": !!_ctx.panel.resp[_ctx.respKey(_ctx.panel.cell, 'radius')],
onClick: $event => (_ctx.toggleCorners(_ctx.panel.cell)),
title: _ctx.panel.resp[_ctx.respKey(_ctx.panel.cell, 'radius')] ? 'Alle Ecken gleich' : 'Ecken einzeln einstellen',
"aria-label": _ctx.panel.resp[_ctx.respKey(_ctx.panel.cell, 'radius')] ? 'Alle Ecken gleich' : 'Ecken einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-expand",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.panel.resp[_ctx.respKey(_ctx.panel.cell, 'radius')])
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "oben links"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke oben links",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.radius_tl) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.cell.radius_tl]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.cell.radius_tl)), 1 /* TEXT */)
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "oben rechts"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke oben rechts",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.radius_tr) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.cell.radius_tr]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.cell.radius_tr)), 1 /* TEXT */)
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "unten links"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke unten links",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.radius_bl) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.cell.radius_bl]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.cell.radius_bl)), 1 /* TEXT */)
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "unten rechts"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke unten rechts",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.radius_br) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.cell.radius_br]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.cell.radius_br)), 1 /* TEXT */)
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-stack" }, [
_createElementVNode("button", {
type: "button",
class: "pb-toggle",
role: "switch",
"aria-checked": !!_ctx.panel.cell.shadow_hover,
onClick: $event => (_ctx.panel.cell.shadow_hover = !_ctx.panel.cell.shadow_hover)
}, [
_createElementVNode("span", { class: "pb-toggle-track" }, [
_createElementVNode("span", { class: "pb-toggle-knob" })
]),
_createElementVNode("span", null, "Schatten, wenn die Maus darüber ist")
], 8 /* PROPS */, ["aria-checked", "onClick"]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Eigene CSS-Klassen"),
_createElementVNode("input", {
type: "text",
class: "rex-input",
value: _ctx.panel.cell.custom_class,
onInput: $event => (_ctx.panel.cell.custom_class = _ctx.sanitizeClass($event.target.value)),
onKeydown: _withKeys(_withModifiers(() => {}, ["prevent"]), ["enter"])
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput", "onKeydown"])
]),
_createElementVNode("p", { class: "pb-hint" }, "Mehrere Klassen mit Leerzeichen trennen. Sie müssen im CSS der Website vorhanden sein.")
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.style]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('anim')),
"aria-expanded": _ctx.panel.acc.anim ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.anim ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Animation"),
(_ctx.panel.cell.anim)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-3" }, [
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Art"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.anim) = $event)
}, [
_createElementVNode("option", { value: "" }, "Keine"),
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.animations, (g) => {
return (_openBlock(), _createElementBlock("optgroup", {
key: g.label,
label: g.label
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(g.options, (o) => {
return (_openBlock(), _createElementBlock("option", {
key: o[0],
value: 'animate__' + o[0]
}, _toDisplayString(o[1]), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */))
], 8 /* PROPS */, ["label"]))
}), 128 /* KEYED_FRAGMENT */))
], 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelSelect, _ctx.panel.cell.anim]
])
]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Verzögerung"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.anim_delay) = $event),
disabled: !_ctx.panel.cell.anim
}, [
_createElementVNode("option", { value: "" }, "Keine"),
(_openBlock(), _createElementBlock(_Fragment, null, _renderList(5, (n) => {
return _createElementVNode("option", {
key: n,
value: String(n)
}, _toDisplayString(n) + " " + _toDisplayString(n === 1 ? 'Sekunde' : 'Sekunden'), 9 /* TEXT, PROPS */, ["value"])
}), 64 /* STABLE_FRAGMENT */))
], 8 /* PROPS */, ["onUpdate:modelValue", "disabled"]), [
[_vModelSelect, _ctx.panel.cell.anim_delay]
])
]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Tempo"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.cell.anim_duration) = $event),
disabled: !_ctx.panel.cell.anim
}, [
_createElementVNode("option", { value: "" }, "Normal"),
_createElementVNode("option", { value: "animate__slower" }, "Sehr langsam"),
_createElementVNode("option", { value: "animate__slow" }, "Langsam"),
_createElementVNode("option", { value: "animate__fast" }, "Schnell"),
_createElementVNode("option", { value: "animate__faster" }, "Sehr schnell")
], 8 /* PROPS */, ["onUpdate:modelValue", "disabled"]), [
[_vModelSelect, _ctx.panel.cell.anim_duration]
])
])
]),
_createElementVNode("p", { class: "pb-hint" }, "Läuft einmal ab, wenn der Bereich ins Bild kommt. Braucht animate.css und das Alpine-Plugin intersect-class auf der Website.")
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.anim]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('link')),
"aria-expanded": _ctx.panel.acc.link ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.link ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Link"),
(_ctx.panel.cell.link)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("label", {
class: "pb-label",
for: 'twgb-link-' + _ctx.panel.cell.id
}, "Spalte verlinken mit Artikel", 8 /* PROPS */, ["for"]),
_createElementVNode("div", {
class: "rex-input-group",
"data-rex-widget": "article",
"data-rex-widget-options": _ctx.articleOptions
}, [
_createElementVNode("input", {
class: "rex-input",
type: "text",
readonly: "",
"data-rex-widget-label": "",
id: 'twgb-link-' + _ctx.panel.cell.id,
value: _ctx.panel.cell.link_label || (_ctx.panel.cell.link ? 'Artikel ' + _ctx.panel.cell.link : '')
}, null, 8 /* PROPS */, ["id", "value"]),
_createElementVNode("input", {
type: "hidden",
"data-rex-widget-value": "",
value: _ctx.panel.cell.link,
onChange: $event => (_ctx.onLink(_ctx.panel.cell, $event))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"]),
_createElementVNode("span", { class: "rex-input-group-actions" }, [
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "open",
disabled: !_ctx.can.structure,
title: "Artikel wählen",
"aria-label": "Artikel wählen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-open-linkmap",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"]),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "remove",
disabled: !_ctx.panel.cell.link,
title: "Link entfernen",
"aria-label": "Link entfernen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-delete-link",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"])
])
], 8 /* PROPS */, ["data-rex-widget-options"])
]),
_createElementVNode("p", { class: "pb-hint" }, "Macht die ganze Spalte klickbar. Nur verwenden, wenn darin keine eigenen Links oder Knöpfe stehen.")
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.link]
])
])
]))
: _createCommentVNode("v-if", true)
], 64 /* STABLE_FRAGMENT */))
: (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-panel-body"
}, [
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('layout')),
"aria-expanded": _ctx.panel.acc.layout ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.layout ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Breite und Abstände"),
(_ctx.panel.row.container !== 'standard' || _ctx.spacingDirty(_ctx.panel.row, _ctx.rowSpacing))
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-2" }, [
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Breite der Zeile"),
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Breite der Zeile"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.containerOptions, (o) => {
return (_openBlock(), _createElementBlock("button", {
key: o.value,
type: "button",
"aria-pressed": _ctx.panel.row.container === o.value,
disabled: false,
onClick: $event => (_ctx.panel.row.container = o.value)
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Breite des Inhalts"),
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Breite des Inhalts"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.contentWidthOptions, (o) => {
return (_openBlock(), _createElementBlock("button", {
key: o.value,
type: "button",
"aria-pressed": _ctx.panel.row.content_width === o.value,
disabled: _ctx.panel.row.container !== 'full',
onClick: $event => (_ctx.panel.row.content_width = o.value)
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["aria-pressed", "disabled", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
])
])
]),
(_ctx.panel.row.container !== 'full')
? (_openBlock(), _createElementBlock("p", {
key: 0,
class: "pb-hint"
}, "Die Breite des Inhalts lässt sich nur bei voller Breite der Zeile wählen."))
: _createCommentVNode("v-if", true),
_createElementVNode("div", { class: "pb-sub-label" }, "Innen"),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Oben"),
(!_ctx.respOpen(_ctx.panel.row, 'py_top'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben",
value: _ctx.panel.row.py_top,
onInput: $event => (_ctx.respSetAll(_ctx.panel.row, 'py_top', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben",
value: _ctx.panel.row.py_top,
onChange: $event => (_ctx.respSetAll(_ctx.panel.row, 'py_top', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.row.py_top) + " / " + _toDisplayString(_ctx.panel.row.py_top_md) + " / " + _toDisplayString(_ctx.panel.row.py_top_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.row, 'py_top'),
onClick: $event => (_ctx.respToggle(_ctx.panel.row, 'py_top')),
title: _ctx.respOpen(_ctx.panel.row, 'py_top') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.row, 'py_top') ? 'Oben: für alle Geräte denselben Wert verwenden' : 'Oben: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.row, 'py_top'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.row.py_top,
onInput: $event => (_ctx.panel.row.py_top = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.row.py_top,
onChange: $event => (_ctx.panel.row.py_top = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
(!_ctx.panel.row.skip_md)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Tablet",
value: _ctx.panel.row.py_top_md,
onInput: $event => (_ctx.panel.row.py_top_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Tablet",
value: _ctx.panel.row.py_top_md,
onChange: $event => (_ctx.panel.row.py_top_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true),
(!_ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Desktop",
value: _ctx.panel.row.py_top_lg,
onInput: $event => (_ctx.panel.row.py_top_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Desktop",
value: _ctx.panel.row.py_top_lg,
onChange: $event => (_ctx.panel.row.py_top_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true)
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Unten"),
(!_ctx.respOpen(_ctx.panel.row, 'py_bottom'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten",
value: _ctx.panel.row.py_bottom,
onInput: $event => (_ctx.respSetAll(_ctx.panel.row, 'py_bottom', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten",
value: _ctx.panel.row.py_bottom,
onChange: $event => (_ctx.respSetAll(_ctx.panel.row, 'py_bottom', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.row.py_bottom) + " / " + _toDisplayString(_ctx.panel.row.py_bottom_md) + " / " + _toDisplayString(_ctx.panel.row.py_bottom_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.row, 'py_bottom'),
onClick: $event => (_ctx.respToggle(_ctx.panel.row, 'py_bottom')),
title: _ctx.respOpen(_ctx.panel.row, 'py_bottom') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.row, 'py_bottom') ? 'Unten: für alle Geräte denselben Wert verwenden' : 'Unten: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.row, 'py_bottom'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.row.py_bottom,
onInput: $event => (_ctx.panel.row.py_bottom = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.row.py_bottom,
onChange: $event => (_ctx.panel.row.py_bottom = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
(!_ctx.panel.row.skip_md)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Tablet",
value: _ctx.panel.row.py_bottom_md,
onInput: $event => (_ctx.panel.row.py_bottom_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Tablet",
value: _ctx.panel.row.py_bottom_md,
onChange: $event => (_ctx.panel.row.py_bottom_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true),
(!_ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Desktop",
value: _ctx.panel.row.py_bottom_lg,
onInput: $event => (_ctx.panel.row.py_bottom_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Desktop",
value: _ctx.panel.row.py_bottom_lg,
onChange: $event => (_ctx.panel.row.py_bottom_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true)
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Zwischen Spalten"),
(!_ctx.respOpen(_ctx.panel.row, 'gap'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "16",
step: "1",
class: "pb-range",
"aria-label": "Zwischen Spalten",
value: _ctx.panel.row.gap,
onInput: $event => (_ctx.respSetAll(_ctx.panel.row, 'gap', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "16",
class: "rex-input pb-num",
"aria-label": "Zwischen Spalten",
value: _ctx.panel.row.gap,
onChange: $event => (_ctx.respSetAll(_ctx.panel.row, 'gap', _ctx.clampNum($event.target.value, 0, 16)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.row.gap) + " / " + _toDisplayString(_ctx.panel.row.gap_md) + " / " + _toDisplayString(_ctx.panel.row.gap_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.row, 'gap'),
onClick: $event => (_ctx.respToggle(_ctx.panel.row, 'gap')),
title: _ctx.respOpen(_ctx.panel.row, 'gap') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.row, 'gap') ? 'Zwischen Spalten: für alle Geräte denselben Wert verwenden' : 'Zwischen Spalten: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.row, 'gap'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "16",
step: "1",
class: "pb-range",
"aria-label": "Zwischen Spalten, Smartphone",
value: _ctx.panel.row.gap,
onInput: $event => (_ctx.panel.row.gap = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "16",
class: "rex-input pb-num",
"aria-label": "Zwischen Spalten, Smartphone",
value: _ctx.panel.row.gap,
onChange: $event => (_ctx.panel.row.gap = String(_ctx.clampNum($event.target.value, 0, 16)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
(!_ctx.panel.row.skip_md)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "16",
step: "1",
class: "pb-range",
"aria-label": "Zwischen Spalten, Tablet",
value: _ctx.panel.row.gap_md,
onInput: $event => (_ctx.panel.row.gap_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "16",
class: "rex-input pb-num",
"aria-label": "Zwischen Spalten, Tablet",
value: _ctx.panel.row.gap_md,
onChange: $event => (_ctx.panel.row.gap_md = String(_ctx.clampNum($event.target.value, 0, 16)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true),
(!_ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "16",
step: "1",
class: "pb-range",
"aria-label": "Zwischen Spalten, Desktop",
value: _ctx.panel.row.gap_lg,
onInput: $event => (_ctx.panel.row.gap_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "16",
class: "rex-input pb-num",
"aria-label": "Zwischen Spalten, Desktop",
value: _ctx.panel.row.gap_lg,
onChange: $event => (_ctx.panel.row.gap_lg = String(_ctx.clampNum($event.target.value, 0, 16)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true)
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-sub-label" }, "Außen"),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Oben"),
(!_ctx.respOpen(_ctx.panel.row, 'mt'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben",
value: _ctx.panel.row.mt,
onInput: $event => (_ctx.respSetAll(_ctx.panel.row, 'mt', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben",
value: _ctx.panel.row.mt,
onChange: $event => (_ctx.respSetAll(_ctx.panel.row, 'mt', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.row.mt) + " / " + _toDisplayString(_ctx.panel.row.mt_md) + " / " + _toDisplayString(_ctx.panel.row.mt_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.row, 'mt'),
onClick: $event => (_ctx.respToggle(_ctx.panel.row, 'mt')),
title: _ctx.respOpen(_ctx.panel.row, 'mt') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.row, 'mt') ? 'Oben: für alle Geräte denselben Wert verwenden' : 'Oben: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.row, 'mt'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.row.mt,
onInput: $event => (_ctx.panel.row.mt = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Smartphone",
value: _ctx.panel.row.mt,
onChange: $event => (_ctx.panel.row.mt = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
(!_ctx.panel.row.skip_md)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Tablet",
value: _ctx.panel.row.mt_md,
onInput: $event => (_ctx.panel.row.mt_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Tablet",
value: _ctx.panel.row.mt_md,
onChange: $event => (_ctx.panel.row.mt_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true),
(!_ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Oben, Desktop",
value: _ctx.panel.row.mt_lg,
onInput: $event => (_ctx.panel.row.mt_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Oben, Desktop",
value: _ctx.panel.row.mt_lg,
onChange: $event => (_ctx.panel.row.mt_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true)
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Unten"),
(!_ctx.respOpen(_ctx.panel.row, 'mb'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten",
value: _ctx.panel.row.mb,
onInput: $event => (_ctx.respSetAll(_ctx.panel.row, 'mb', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten",
value: _ctx.panel.row.mb,
onChange: $event => (_ctx.respSetAll(_ctx.panel.row, 'mb', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.row.mb) + " / " + _toDisplayString(_ctx.panel.row.mb_md) + " / " + _toDisplayString(_ctx.panel.row.mb_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.row, 'mb'),
onClick: $event => (_ctx.respToggle(_ctx.panel.row, 'mb')),
title: _ctx.respOpen(_ctx.panel.row, 'mb') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.row, 'mb') ? 'Unten: für alle Geräte denselben Wert verwenden' : 'Unten: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.row, 'mb'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.row.mb,
onInput: $event => (_ctx.panel.row.mb = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Smartphone",
value: _ctx.panel.row.mb,
onChange: $event => (_ctx.panel.row.mb = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
(!_ctx.panel.row.skip_md)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Tablet",
value: _ctx.panel.row.mb_md,
onInput: $event => (_ctx.panel.row.mb_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Tablet",
value: _ctx.panel.row.mb_md,
onChange: $event => (_ctx.panel.row.mb_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true),
(!_ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Unten, Desktop",
value: _ctx.panel.row.mb_lg,
onInput: $event => (_ctx.panel.row.mb_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Unten, Desktop",
value: _ctx.panel.row.mb_lg,
onChange: $event => (_ctx.panel.row.mb_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true)
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Links und rechts"),
(!_ctx.respOpen(_ctx.panel.row, 'mx'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts",
value: _ctx.panel.row.mx,
onInput: $event => (_ctx.respSetAll(_ctx.panel.row, 'mx', $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts",
value: _ctx.panel.row.mx,
onChange: $event => (_ctx.respSetAll(_ctx.panel.row, 'mx', _ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, _toDisplayString(_ctx.panel.row.mx) + " / " + _toDisplayString(_ctx.panel.row.mx_md) + " / " + _toDisplayString(_ctx.panel.row.mx_lg), 1 /* TEXT */)),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": _ctx.respOpen(_ctx.panel.row, 'mx'),
onClick: $event => (_ctx.respToggle(_ctx.panel.row, 'mx')),
title: _ctx.respOpen(_ctx.panel.row, 'mx') ? 'Für alle Geräte denselben Wert verwenden' : 'Je Gerät einzeln einstellen',
"aria-label": _ctx.respOpen(_ctx.panel.row, 'mx') ? 'Links und rechts: für alle Geräte denselben Wert verwenden' : 'Links und rechts: je Gerät einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.respOpen(_ctx.panel.row, 'mx'))
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-mobile-screen",
"aria-hidden": "true"
}),
_createTextVNode(" Smartphone")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Smartphone",
value: _ctx.panel.row.mx,
onInput: $event => (_ctx.panel.row.mx = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Smartphone",
value: _ctx.panel.row.mx,
onChange: $event => (_ctx.panel.row.mx = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]),
(!_ctx.panel.row.skip_md)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-tablet-screen-button",
"aria-hidden": "true"
}),
_createTextVNode(" Tablet")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Tablet",
value: _ctx.panel.row.mx_md,
onInput: $event => (_ctx.panel.row.mx_md = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Tablet",
value: _ctx.panel.row.mx_md,
onChange: $event => (_ctx.panel.row.mx_md = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true),
(!_ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("div", {
key: 1,
class: "pb-ctl-bp-row"
}, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-display",
"aria-hidden": "true"
}),
_createTextVNode(" Desktop")
]),
_createElementVNode("div", { class: "pb-slider" }, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "64",
step: "1",
class: "pb-range",
"aria-label": "Links und rechts, Desktop",
value: _ctx.panel.row.mx_lg,
onInput: $event => (_ctx.panel.row.mx_lg = String($event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("input", {
type: "number",
min: "0",
max: "64",
class: "rex-input pb-num",
"aria-label": "Links und rechts, Desktop",
value: _ctx.panel.row.mx_lg,
onChange: $event => (_ctx.panel.row.mx_lg = String(_ctx.clampNum($event.target.value, 0, 64)))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"])
])
]))
: _createCommentVNode("v-if", true)
]))
: _createCommentVNode("v-if", true)
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.layout]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('bg')),
"aria-expanded": _ctx.panel.acc.bg ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.bg ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Hintergrund"),
(_ctx.panel.row.bg || _ctx.panel.row.bg_image || _ctx.panel.row.bg_video || _ctx.panel.row.surface)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-2" }, [
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Farbe"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.row.bg) = $event)
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.bgOptions, (o) => {
return (_openBlock(), _createElementBlock("option", {
key: o.value,
value: o.value
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */)),
(_ctx.panel.row.bg && !_ctx.bgOptions.some(o => o.value === _ctx.panel.row.bg))
? (_openBlock(), _createElementBlock("option", {
key: 0,
value: _ctx.panel.row.bg
}, _toDisplayString(_ctx.panel.row.bg), 9 /* TEXT, PROPS */, ["value"]))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelSelect, _ctx.panel.row.bg]
])
]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Schrift und Links"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.row.surface) = $event)
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.surfaceOptions, (o) => {
return (_openBlock(), _createElementBlock("option", {
key: o.value,
value: o.value
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */))
], 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelSelect, _ctx.panel.row.surface]
])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("label", {
class: "pb-label",
for: 'twgb-bg_image-' + _ctx.panel.row.id
}, "Bild", 8 /* PROPS */, ["for"]),
_createElementVNode("div", {
class: "rex-input-group",
"data-rex-widget": "media",
"data-rex-widget-options": _ctx.mediaOptions.image
}, [
_createElementVNode("input", {
class: "rex-input",
type: "text",
readonly: "",
"data-rex-widget-value": "",
id: 'twgb-bg_image-' + _ctx.panel.row.id,
value: _ctx.panel.row.bg_image,
onChange: $event => (_ctx.panel.row.bg_image = $event.target.value)
}, null, 40 /* PROPS, NEED_HYDRATION */, ["id", "value", "onChange"]),
_createElementVNode("span", { class: "rex-input-group-actions" }, [
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "open",
disabled: !_ctx.can.media,
title: "Bild wählen",
"aria-label": "Bild wählen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-open-mediapool",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"]),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "remove",
disabled: !_ctx.panel.row.bg_image,
title: "Bild entfernen",
"aria-label": "Bild entfernen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-delete-media",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"])
])
], 8 /* PROPS */, ["data-rex-widget-options"])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("label", {
class: "pb-label",
for: 'twgb-bg_video-' + _ctx.panel.row.id
}, "Video (mp4)", 8 /* PROPS */, ["for"]),
_createElementVNode("div", {
class: "rex-input-group",
"data-rex-widget": "media",
"data-rex-widget-options": _ctx.mediaOptions.video
}, [
_createElementVNode("input", {
class: "rex-input",
type: "text",
readonly: "",
"data-rex-widget-value": "",
id: 'twgb-bg_video-' + _ctx.panel.row.id,
value: _ctx.panel.row.bg_video,
onChange: $event => (_ctx.panel.row.bg_video = $event.target.value)
}, null, 40 /* PROPS, NEED_HYDRATION */, ["id", "value", "onChange"]),
_createElementVNode("span", { class: "rex-input-group-actions" }, [
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "open",
disabled: !_ctx.can.media,
title: "Video (mp4) wählen",
"aria-label": "Video (mp4) wählen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-open-mediapool",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"]),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "remove",
disabled: !_ctx.panel.row.bg_video,
title: "Video (mp4) entfernen",
"aria-label": "Video (mp4) entfernen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-delete-media",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"])
])
], 8 /* PROPS */, ["data-rex-widget-options"])
])
]),
_createElementVNode("p", { class: "pb-hint" }, "„Schrift und Links“ passt die Textfarben an den Untergrund an. Das wirkt nur, wenn die Website dafür eingerichtet ist (siehe README des AddOns).")
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.bg]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('align')),
"aria-expanded": _ctx.panel.acc.align ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.align ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Ausrichtung"),
(_ctx.panel.row.text_align || _ctx.panel.row.align_v)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-2" }, [
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Text"),
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Text"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.textAlignOptions, (o) => {
return (_openBlock(), _createElementBlock("button", {
key: o.value,
type: "button",
"aria-pressed": _ctx.panel.row.text_align === o.value,
disabled: false,
onClick: $event => (_ctx.panel.row.text_align = o.value)
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
])
]),
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Spalten in der Höhe"),
_createElementVNode("div", {
class: "pb-choice",
role: "group",
"aria-label": "Spalten in der Höhe"
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.rowAlignOptions, (o) => {
return (_openBlock(), _createElementBlock("button", {
key: o.value,
type: "button",
"aria-pressed": _ctx.panel.row.align_v === o.value,
disabled: false,
onClick: $event => (_ctx.panel.row.align_v = o.value)
}, _toDisplayString(o.label), 9 /* TEXT, PROPS */, ["aria-pressed", "onClick"]))
}), 128 /* KEYED_FRAGMENT */))
])
])
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.align]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('grid')),
"aria-expanded": _ctx.panel.acc.grid ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.grid ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Verhalten der Spalten"),
(_ctx.panel.row.mobile_reverse || _ctx.panel.row.divider || _ctx.panel.row.skip_md || _ctx.panel.row.skip_lg)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-stack" }, [
_createElementVNode("button", {
type: "button",
class: "pb-toggle",
role: "switch",
"aria-checked": !!_ctx.panel.row.mobile_reverse,
onClick: $event => (_ctx.panel.row.mobile_reverse = !_ctx.panel.row.mobile_reverse)
}, [
_createElementVNode("span", { class: "pb-toggle-track" }, [
_createElementVNode("span", { class: "pb-toggle-knob" })
]),
_createElementVNode("span", null, "Reihenfolge auf dem Smartphone umkehren")
], 8 /* PROPS */, ["aria-checked", "onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-toggle",
role: "switch",
"aria-checked": !!_ctx.panel.row.divider,
onClick: $event => (_ctx.panel.row.divider = !_ctx.panel.row.divider)
}, [
_createElementVNode("span", { class: "pb-toggle-track" }, [
_createElementVNode("span", { class: "pb-toggle-knob" })
]),
_createElementVNode("span", null, "Trennlinie zwischen den Spalten")
], 8 /* PROPS */, ["aria-checked", "onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-toggle",
role: "switch",
"aria-checked": !!_ctx.panel.row.skip_md,
onClick: $event => (_ctx.toggleRowSkip(_ctx.panel.row, 'md'))
}, [
_createElementVNode("span", { class: "pb-toggle-track" }, [
_createElementVNode("span", { class: "pb-toggle-knob" })
]),
_createElementVNode("span", null, "Spalten auf dem Tablet untereinander (bis 1024 px)")
], 8 /* PROPS */, ["aria-checked", "onClick"]),
_createElementVNode("button", {
type: "button",
class: "pb-toggle",
role: "switch",
"aria-checked": !!_ctx.panel.row.skip_lg,
onClick: $event => (_ctx.toggleRowSkip(_ctx.panel.row, 'lg'))
}, [
_createElementVNode("span", { class: "pb-toggle-track" }, [
_createElementVNode("span", { class: "pb-toggle-knob" })
]),
_createElementVNode("span", null, "Tablet-Einstellungen auch auf kleinen Desktops")
], 8 /* PROPS */, ["aria-checked", "onClick"]),
_createElementVNode("p", { class: "pb-hint" }, "Normal stehen die Spalten ab 768 px nebeneinander. Mit dem dritten Schalter erst ab 1024 px, mit beiden erst ab 1280 px. Die Abstände der Zeile richten sich danach.")
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.grid]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('style')),
"aria-expanded": _ctx.panel.acc.style ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.style ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Ecken und Effekte"),
(_ctx.hasRadius(_ctx.panel.row) || _ctx.panel.row.shadow_hover || _ctx.panel.row.custom_class)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-ctl" }, [
_createElementVNode("div", { class: "pb-ctl-main" }, [
_createElementVNode("span", { class: "pb-ctl-label" }, "Abgerundet"),
(!_ctx.panel.resp[_ctx.respKey(_ctx.panel.row, 'radius')])
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-slider"
}, [
_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Alle Ecken",
value: _ctx.panel.row.radius_tl,
onInput: $event => (_ctx.setAllRadius(_ctx.panel.row, $event.target.value))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput"]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.row.radius_tl)), 1 /* TEXT */)
]))
: (_openBlock(), _createElementBlock("span", {
key: 1,
class: "pb-ctl-summary"
}, "einzeln")),
_createElementVNode("button", {
type: "button",
class: "pb-icon-btn",
"aria-pressed": !!_ctx.panel.resp[_ctx.respKey(_ctx.panel.row, 'radius')],
onClick: $event => (_ctx.toggleCorners(_ctx.panel.row)),
title: _ctx.panel.resp[_ctx.respKey(_ctx.panel.row, 'radius')] ? 'Alle Ecken gleich' : 'Ecken einzeln einstellen',
"aria-label": _ctx.panel.resp[_ctx.respKey(_ctx.panel.row, 'radius')] ? 'Alle Ecken gleich' : 'Ecken einzeln einstellen'
}, [
_createElementVNode("i", {
class: "rex-icon fa-solid fa-expand",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["aria-pressed", "onClick", "title", "aria-label"])
]),
(_ctx.panel.resp[_ctx.respKey(_ctx.panel.row, 'radius')])
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-ctl-bps"
}, [
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "oben links"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke oben links",
"onUpdate:modelValue": $event => ((_ctx.panel.row.radius_tl) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.row.radius_tl]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.row.radius_tl)), 1 /* TEXT */)
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "oben rechts"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke oben rechts",
"onUpdate:modelValue": $event => ((_ctx.panel.row.radius_tr) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.row.radius_tr]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.row.radius_tr)), 1 /* TEXT */)
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "unten links"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke unten links",
"onUpdate:modelValue": $event => ((_ctx.panel.row.radius_bl) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.row.radius_bl]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.row.radius_bl)), 1 /* TEXT */)
])
]),
_createElementVNode("div", { class: "pb-ctl-bp-row" }, [
_createElementVNode("span", { class: "pb-ctl-bp-lbl" }, "unten rechts"),
_createElementVNode("div", { class: "pb-slider" }, [
_withDirectives(_createElementVNode("input", {
type: "range",
min: "0",
max: "9",
step: "1",
class: "pb-range",
"aria-label": "Ecke unten rechts",
"onUpdate:modelValue": $event => ((_ctx.panel.row.radius_br) = $event)
}, null, 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelText, _ctx.panel.row.radius_br]
]),
_createElementVNode("span", { class: "pb-num-ro" }, _toDisplayString(_ctx.radiusLabel(_ctx.panel.row.radius_br)), 1 /* TEXT */)
])
])
]))
: _createCommentVNode("v-if", true)
]),
_createElementVNode("div", { class: "pb-stack" }, [
_createElementVNode("button", {
type: "button",
class: "pb-toggle",
role: "switch",
"aria-checked": !!_ctx.panel.row.shadow_hover,
onClick: $event => (_ctx.panel.row.shadow_hover = !_ctx.panel.row.shadow_hover)
}, [
_createElementVNode("span", { class: "pb-toggle-track" }, [
_createElementVNode("span", { class: "pb-toggle-knob" })
]),
_createElementVNode("span", null, "Schatten, wenn die Maus darüber ist")
], 8 /* PROPS */, ["aria-checked", "onClick"]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Eigene CSS-Klassen"),
_createElementVNode("input", {
type: "text",
class: "rex-input",
value: _ctx.panel.row.custom_class,
onInput: $event => (_ctx.panel.row.custom_class = _ctx.sanitizeClass($event.target.value)),
onKeydown: _withKeys(_withModifiers(() => {}, ["prevent"]), ["enter"])
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onInput", "onKeydown"])
]),
_createElementVNode("p", { class: "pb-hint" }, "Mehrere Klassen mit Leerzeichen trennen. Sie müssen im CSS der Website vorhanden sein.")
])
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.style]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('anim')),
"aria-expanded": _ctx.panel.acc.anim ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.anim ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Animation"),
(_ctx.panel.row.anim)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-grid-3" }, [
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Art"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.row.anim) = $event)
}, [
_createElementVNode("option", { value: "" }, "Keine"),
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(_ctx.animations, (g) => {
return (_openBlock(), _createElementBlock("optgroup", {
key: g.label,
label: g.label
}, [
(_openBlock(true), _createElementBlock(_Fragment, null, _renderList(g.options, (o) => {
return (_openBlock(), _createElementBlock("option", {
key: o[0],
value: 'animate__' + o[0]
}, _toDisplayString(o[1]), 9 /* TEXT, PROPS */, ["value"]))
}), 128 /* KEYED_FRAGMENT */))
], 8 /* PROPS */, ["label"]))
}), 128 /* KEYED_FRAGMENT */))
], 8 /* PROPS */, ["onUpdate:modelValue"]), [
[_vModelSelect, _ctx.panel.row.anim]
])
]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Verzögerung"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.row.anim_delay) = $event),
disabled: !_ctx.panel.row.anim
}, [
_createElementVNode("option", { value: "" }, "Keine"),
(_openBlock(), _createElementBlock(_Fragment, null, _renderList(5, (n) => {
return _createElementVNode("option", {
key: n,
value: String(n)
}, _toDisplayString(n) + " " + _toDisplayString(n === 1 ? 'Sekunde' : 'Sekunden'), 9 /* TEXT, PROPS */, ["value"])
}), 64 /* STABLE_FRAGMENT */))
], 8 /* PROPS */, ["onUpdate:modelValue", "disabled"]), [
[_vModelSelect, _ctx.panel.row.anim_delay]
])
]),
_createElementVNode("label", { class: "pb-field" }, [
_createElementVNode("span", { class: "pb-label" }, "Tempo"),
_withDirectives(_createElementVNode("select", {
class: "rex-input",
"onUpdate:modelValue": $event => ((_ctx.panel.row.anim_duration) = $event),
disabled: !_ctx.panel.row.anim
}, [
_createElementVNode("option", { value: "" }, "Normal"),
_createElementVNode("option", { value: "animate__slower" }, "Sehr langsam"),
_createElementVNode("option", { value: "animate__slow" }, "Langsam"),
_createElementVNode("option", { value: "animate__fast" }, "Schnell"),
_createElementVNode("option", { value: "animate__faster" }, "Sehr schnell")
], 8 /* PROPS */, ["onUpdate:modelValue", "disabled"]), [
[_vModelSelect, _ctx.panel.row.anim_duration]
])
])
]),
_createElementVNode("p", { class: "pb-hint" }, "Läuft einmal ab, wenn der Bereich ins Bild kommt. Braucht animate.css und das Alpine-Plugin intersect-class auf der Website.")
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.anim]
])
]),
_createElementVNode("div", { class: "pb-acc" }, [
_createElementVNode("button", {
type: "button",
class: "pb-acc-head",
onClick: $event => (_ctx.toggleAcc('link')),
"aria-expanded": _ctx.panel.acc.link ? 'true' : 'false'
}, [
_createElementVNode("i", {
class: _normalizeClass(["rex-icon fa-solid", _ctx.panel.acc.link ? 'fa-chevron-down' : 'fa-chevron-right']),
"aria-hidden": "true"
}, null, 2 /* CLASS */),
_createElementVNode("span", { class: "pb-acc-title" }, "Link"),
(_ctx.panel.row.link)
? (_openBlock(), _createElementBlock("span", {
key: 0,
class: "pb-acc-dot",
role: "img",
"aria-label": "Hier ist etwas eingestellt",
title: "Hier ist etwas eingestellt"
}))
: _createCommentVNode("v-if", true)
], 8 /* PROPS */, ["onClick", "aria-expanded"]),
_withDirectives(_createElementVNode("div", { class: "pb-acc-body" }, [
_createElementVNode("div", { class: "pb-field" }, [
_createElementVNode("label", {
class: "pb-label",
for: 'twgb-link-' + _ctx.panel.row.id
}, "Zeile verlinken mit Artikel", 8 /* PROPS */, ["for"]),
_createElementVNode("div", {
class: "rex-input-group",
"data-rex-widget": "article",
"data-rex-widget-options": _ctx.articleOptions
}, [
_createElementVNode("input", {
class: "rex-input",
type: "text",
readonly: "",
"data-rex-widget-label": "",
id: 'twgb-link-' + _ctx.panel.row.id,
value: _ctx.panel.row.link_label || (_ctx.panel.row.link ? 'Artikel ' + _ctx.panel.row.link : '')
}, null, 8 /* PROPS */, ["id", "value"]),
_createElementVNode("input", {
type: "hidden",
"data-rex-widget-value": "",
value: _ctx.panel.row.link,
onChange: $event => (_ctx.onLink(_ctx.panel.row, $event))
}, null, 40 /* PROPS, NEED_HYDRATION */, ["value", "onChange"]),
_createElementVNode("span", { class: "rex-input-group-actions" }, [
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "open",
disabled: !_ctx.can.structure,
title: "Artikel wählen",
"aria-label": "Artikel wählen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-open-linkmap",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"]),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "field",
"data-rex-widget-action": "remove",
disabled: !_ctx.panel.row.link,
title: "Link entfernen",
"aria-label": "Link entfernen"
}, [
_createElementVNode("i", {
class: "rex-icon rex-icon-delete-link",
"aria-hidden": "true"
})
], 8 /* PROPS */, ["disabled"])
])
], 8 /* PROPS */, ["data-rex-widget-options"])
]),
_createElementVNode("p", { class: "pb-hint" }, "Macht die ganze Zeile klickbar. Nur verwenden, wenn darin keine eigenen Links oder Knöpfe stehen.")
], 512 /* NEED_PATCH */), [
[_vShow, _ctx.panel.acc.link]
])
])
])),
_createElementVNode("div", { class: "pb-panel-footer" }, [
(!_ctx.panel.cell)
? (_openBlock(), _createElementBlock("button", {
key: 0,
type: "button",
class: "rex-button",
"data-variant": "quiet",
onClick: $event => (_ctx.resetSettings())
}, "Einstellungen zurücksetzen", 8 /* PROPS */, ["onClick"]))
: _createCommentVNode("v-if", true),
_createElementVNode("button", {
type: "button",
class: "rex-button",
"data-variant": "primary",
disabled: _ctx.panel.busy,
onClick: $event => (_ctx.applyAndClose())
}, "Übernehmen und schließen", 8 /* PROPS */, ["disabled", "onClick"])
])
], 40 /* PROPS, NEED_HYDRATION */, ["aria-label", "onKeydown"]))
: _createCommentVNode("v-if", true)
]),
_: 1 /* STABLE */
}),
_createVNode(_Transition, { name: "pb-fade" }, {
default: _withCtx(() => [
(_ctx.toast.show)
? (_openBlock(), _createElementBlock("div", {
key: 0,
class: "pb-toast"
}, _toDisplayString(_ctx.toast.text), 1 /* TEXT */))
: _createCommentVNode("v-if", true)
]),
_: 1 /* STABLE */
})
], 64 /* STABLE_FRAGMENT */))
};
return { render };
 })();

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

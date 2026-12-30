# Changelog — TW GridBuilder

## [3.0.0-beta.1] — 2026-12-30

Erste Fassung für **REDAXO 6**. Für REDAXO 5 gilt weiter die Reihe 2.x.

### Neu

- Das Raster ist ein fertiges Modul „TW GridBuilder“. Es muss kein Modul-Code mehr kopiert werden, auch nicht nach Updates.
- In die Spalten passen alle Module von REDAXO 6, mit allen Feldtypen: Editor, Medienlisten, Wiederholungen und eigene Felder. Der Kommentar `/* tw_gridblock kompatibel */` entfällt; welche Module zur Auswahl stehen, legt die Konfiguration fest.
- Eingaben prüft jedes Modul mit seinen eigenen Regeln, zum Beispiel Pflichtfelder. Der Editor zeigt die betroffene Spalte.
- Bilder, Videos und Artikel im Raster gelten als „in Benutzung“. REDAXO warnt also vor dem Löschen.
- Texte lassen sich auf der Website direkt anklicken und tippen, formatierter Text mit dem AddOn `klxm/tiptap`. Das Verfahren stammt aus dem AddOn [fluid](https://github.com/KLXM/fluid).
- Spaltenbreiten lassen sich auf der Website mit der Maus oder den Pfeiltasten ändern.
- Bearbeiten im Frontend zeigt das normale Formular des Moduls mit allen Feldern, samt Medienpool und Linkauswahl. Es gibt dafür einen Schalter in der Konfiguration statt einer Kennzeichnung je Modul.
- Einzelne Zeilen lassen sich offline schalten.

### Geändert

- `$twgbContext` heißt jetzt `GridContext::current()`.
- Beim Verschieben, Duplizieren, Einfügen und Löschen von Spalten passen sich die Breiten an, damit eine Zeile bei zwölf Teilen bleibt.
- Vor dem Verringern der Spaltenzahl fragt der Editor nach, wenn dabei Inhalte verloren gehen.
- Module, die ein Benutzer nicht bearbeiten darf, bleiben unverändert stehen und lassen sich von ihm nicht löschen.
- Links auf gelöschte Artikel werden nicht mehr ausgegeben.
- Vue wird mitgeliefert, die Vorlage ist fertig übersetzt. Der Editor läuft damit mit der Content Security Policy von REDAXO 6.

### Entfallen

- Das eigene Dokument zum Farbkontext. Eine kurze Vorlage steht in der README.
- Das Kopieren der CSS-Datei (`css_output_path`): Die Datei lässt sich direkt aus `vendor/` importieren.
- Der Schalter `fluid_tailwind`.

### Umstieg von REDAXO 5

Inhalte werden nicht automatisch übernommen, denn die Module darin sind in REDAXO 6 neue Klassen mit eigenen Feldern. Die Einstellungen von Zeilen und Spalten haben dieselben Namen behalten.

## [2.22.1] — 2026-12-30

### Doku
- README, CHANGELOG und `docs/farbkontext.md` allgemein gehalten: Hinweise auf einzelne Projekte entfernt.
- Keine Änderung am Verhalten. Der Modul-Code bleibt auf Version 2.22.0 und muss nicht neu übernommen werden.

## [2.22.0] — 2026-12-14

### Feature — Abstände optional fließend (ohne Kompilieren)
Haben Innen-/Außenabstände und Spalten-Gap für Smartphone, Tablet und Desktop unterschiedliche Werte, kann das Modul sie jetzt **stufenlos** ausgeben statt in drei festen Stufen. Die Werte werden als Inline-CSS (`clamp()`/`calc()`) geschrieben. Das braucht **kein Tailwind-Kompilieren** und keine fluid-Tailwind-Erweiterung im Projekt.

- **Standard unverändert (abwärtskompatibel):** Ohne Config bleibt die Ausgabe **byte-identisch** (`pt-4 md:pt-8 lg:pt-16`). Nur wenn `spacing_mode` = `fluid` gesetzt ist, ändert sich die Ausgabe.
- **Aktivieren:** `rex_addon::get('tw_gridbuilder')->setConfig('spacing_mode', 'fluid');` (zurück: `'classes'`).
- **Optionale Config:** `spacing_fluid_vw` (Viewportbreiten in px für Smartphone, Tablet, Desktop, Standard `375,768,1280`) und `spacing_step_rem` (Größe eines Schritts, Standard `0.25` rem wie Tailwind-Spacing).
- **Verlauf:** Smartphone-Wert bis 375 px, Tablet-Wert bei 768 px, Desktop-Wert ab 1280 px, dazwischen linear. Gleiche Werte bleiben eine feste Klasse.
- **Betrifft:** Zeile (oben/unten innen, außen oben/unten/links-rechts), Spalten-Gap, Zelle (Innen- und Außenabstände).
- **Nach dem Update** `module/output.php` (Modulversion 2.22.0) in die bestehende Modul-Definition übernehmen; ohne die Config ändert sich nichts. Gespeicherte Daten und `REX_VALUE[1]` bleiben unverändert.

## [2.21.1] — 2026-12-02

### Fix — Selects im Modul-Panel nicht bedienbar
Module mit `class => 'selectpicker'` (bootstrap-select) zeigten im Panel ein totes Dropdown, weil kein `change`-Event ausgelöst wurde.
Das Panel stellt solche Selects jetzt beim Laden automatisch auf eine native Auswahl (`form-control`) um; die Module müssen nicht mehr einzeln angepasst werden.

## [2.21.0] — 2026-10-22

### Feature — Frontend-Editing („Inhalte bearbeiten")

Eingeloggte Backend-User können Inhalte von Modulen im Grid direkt im Frontend ändern –
Layout (Zeilen, Zellen, Abstände, Hintergründe) bleibt dem Backend vorbehalten.

- **Aktivieren:** Addon-Config `frontend_edit` = `1` (Default: aus), z. B.
  `rex_addon::get('tw_gridbuilder')->setConfig('frontend_edit', 1);`
  Ausschalten: Wert auf `0`. Ohne Config, ohne Backend-Session oder ohne Modul-Flag ändert sich
  an der Ausgabe nichts.
- **Modul freigeben:** im Kommentarblock `base-module-config` des Modul-Inputs
  `frontend_edit = "1"` setzen (oder, ohne Header, als eigener Block `/* frontend_edit = "1" */`).
  Das Flag wird aus dem gespeicherten Modul-Input gelesen. Zusätzlich gelten die Modulrechte
  des Users und die Strukturrechte des Artikels.
- **Ablauf:** Button „Inhalte bearbeiten" (unten mittig) → Slot anklicken → Panel mit dem
  Modulformular → Live-Vorschau beim Tippen (ohne Speichern) → „Speichern". Gespeichert wird nur
  der geänderte Slot, per Merge in das vorhandene Layout-JSON (Datenformat unverändert);
  ausgeblendete Felder bleiben erhalten. Der Bearbeiten-Modus bleibt pro Tab erhalten.
- **Kapselung:** Button und Panel liegen in einem Shadow DOM, das Formular in einem iframe –
  das Seiten-CSS wirkt nicht hinein.
- **Feldtypen:** Text, Textarea, Select, Radio, Checkbox; MForm-Tabs (untereinander) und
  Spalten; MForm-Flex-Repeater (Listen-Editor); Fließtext mit dem **echten cke5-Editor** (derselbe
  Stack und das Profil aus `data-profile` wie im Backend: Tabellen, Farben, Links …; nur Funktionen mit
  Backend-Fenstern wie Linkmap/Medienpool im Text fehlen); Bild-Auswahl aus dem Medienpool (Suche, Kategorie-Filter,
  „Mehr laden") und Link-Auswahl (Online-Artikel, freie URL, `mailto:`, `tel:`). Medienlisten
  und Linklisten sind im Frontend nicht änderbar.
- **Neue Dateien:** `lib/TwGridBuilderFrontend.php`, `lib/TwGridBuilderFrontendApi.php`
  (API `twgb_fe`), `assets/tw-gridbuilder-fe.js`, `assets/tw-gridbuilder-fe.css`.
- **Geändert:** `boot.php` (Frontend-Zweig: API + Asset-Hook), `module/output.php`
  (Slot-Wrapper nur bei aktivem Frontend-Editing).
- Das GridBuilder-Modul (`module/output.php`) muss in den Projekten auf Version 2.21.0
  aktualisiert werden.

## [2.20.0] — 2026-09-04

### Feature — Farbkontext pro Zeile und Zelle (`data-surface`)

Zeilen- und Zellen-Panel haben im Abschnitt **„Hintergrund"** ein neues Feld
**„Farbkontext (Schrift & Links)"**. Es gibt auf dem Element ein
`data-surface="…"`-Attribut aus, über das das **Projekt-CSS** Schrift-, Link- und
Hover-Farben passend zum Untergrund festlegt. Konzept, CSS-Vertrag und eine
fertige Umsetzung zum Kopieren (mit und ohne Tailwind, ganz ohne weiteres Addon):
im Dokument zum Farbkontext.

#### Hintergrund / Motivation

Bisher wurde die Lesbarkeit auf farbigen/dunklen Zellen über CSS-Regeln im Theme
erzwungen, die eine **feste Liste dunkler `bg-*`-Klassen** kennen mussten
(`:is(.bg-black, .bg-primary-800, …) .content { color:#fff }`). Bei jeder neuen
Projekt-Palette musste diese Liste neu bewertet und gepflegt werden; Hover-Farben
von Links waren oft „rot auf rot" oder unsichtbar. Der Farbkontext dreht das um:
die Fläche **deklariert ihre Rolle** (`data-surface="inverse"` …), und eine
einzige CSS-Regel im Projekt setzt daraufhin die passenden Farben – ohne dass
GridBuilder oder Stylesheet feste Farbwert-Listen kennen.

#### Auswahlmöglichkeiten

| Wert | Ausgegebenes Attribut | Wirkung |
|---|---|---|
| **Automatisch** (Default) | *keins* | Unverändertes bisheriges Markup; dein vorhandenes CSS greift weiter. |
| **Hell (zurücksetzen)** | `data-surface="base"` | Erzwingt hellen Kontext (z. B. innerhalb einer dunklen Elternzeile). |
| **Abgesetzt / hell** | `data-surface="alt"` | Off-White-Fläche, dunkle Schrift. |
| **Dunkel (invers)** | `data-surface="inverse"` | Dunkle Fläche, helle Schrift, helle Links. |
| **Primärfarbe** | `data-surface="primary"` | Fläche in `--color-primary`, Schrift in `--color-on-primary`. |
| **Sekundärfarbe** | `data-surface="secondary"` | Fläche in `--color-secondary`, Schrift in `--color-on-secondary`. |

Das Attribut wird bei Zeilen auf dasselbe Element gesetzt wie der Hintergrund
(`<section>` bei voller Browserbreite, sonst der innere Container), bei Zellen auf
das Zell-Element. Serverseitige Whitelist in `pb_surface_attr()` – unbekannte
Werte erzeugen kein Attribut.

#### Verhältnis zum vorhandenen Feld „Farbe" (`bg`)

Beide Felder sind unabhängig:

- **„Farbe"** setzt weiterhin eine Tailwind-`bg-*`-Utility (paint des Hintergrunds).
- **„Farbkontext"** setzt nur `data-surface` (Schrift/Link/Hover-Kontext).
- Sind beide gesetzt, gewinnt die `bg-*`-Utility für den Hintergrund; `data-surface`
  liefert trotzdem die passenden Vordergrundfarben. Für `primary`/`secondary`/`inverse`
  malt `data-surface` den Hintergrund selbst, sofern **keine** `bg-*`-Utility gesetzt ist.

#### Backend

- Struktur-Vorschau (Modul-Output im Backend) und Canvas-Meta (Zeilen-/Zellen-Tags)
  zeigen den gesetzten Farbkontext als eigenes Tag mit Kontrast-Icon.
- Der Abschnitt „Hintergrund" im Panel klappt automatisch auf / bekommt den
  „gesetzt"-Punkt, sobald ein Farbkontext gewählt ist.

### Kompatibilität

- **Vollständig abwärtskompatibel.** Neues optionales Feld `surface` auf Zeilen- und
  Zellenebene, Default `''`. Bestehendes GridBuilder-JSON ohne das Feld rendert
  **byte-identisch** wie zuvor – es wird kein `data-surface` ausgegeben.
- `migrateRow()` / `migrateCell()` / `serialize()` / `makeRow()` / `makeCell()` in
  `assets/tw-gridbuilder.js` ergänzen das Feld additiv mit Default `''`.
- **Modul-Sync erforderlich:** `module/output.php` **und** `module/input.php` müssen
  in die bestehende REDAXO-Moduldefinition „Standard (TW GridBuilder)" übernommen
  werden (Code ersetzen, Modul **nicht** neu anlegen). Gespeicherte Slice-Inhalte
  und `REX_VALUE[1]` bleiben unverändert.
- **Wirkung nur mit Projekt-CSS:** `data-surface` ist ein Haken für dein Stylesheet.
  Ohne passende Regeln  bleibt das Attribut wirkungslos
  – kein Fehler, „Automatisch" verhält sich exakt wie bisher. Nach dem Ergänzen der
  Regeln ist ein CSS-Rebuild des Themes nötig.
- Kein Assets-URL-Bump nötig über die Version hinaus: `boot.php` hängt bereits
  `filemtime()` an die CSS/JS-URL.

## [2.19.0] — 2026-08-31

### Feature
- **Gleichmäßige 6-Spalten-Zeilen brechen jetzt gestuft um (1 → 2 → 3 → 6)**: Eine Zeile mit sechs gleich breiten Spalten (je `2/12`) sprang bisher unter 768px auf eine Spalte und ab 768px direkt auf alle sechs nebeneinander — auf Tablets und kleinen Notebooks standen sechs Karten à ~120px gequetscht in einer Reihe. Neu:
  - **< sm (bis 639px)** → 1-spaltig (wie bisher, über den globalen Mobile-Block)
  - **sm (640–767px)** → 2 nebeneinander
  - **md/lg (768–1279px)** → 3 nebeneinander
  - **ab xl (ab 1280px)** → unverändert alle 6 nebeneinander (`col-span-2`)
- Greift automatisch anhand der bereits vorhandenen Struktur-Klassen `.twgb-row--cols-6.twgb-row--span-2-2-2-2-2-2`; kein neues Feld, keine Konfiguration nötig.
- Zeilen mit aktivem **„Spalten-Umbruch verzögern"** (`twgb-row--stack-until-lg` / `-xl`) sind per `:not()` ausgenommen — diese explizite Einstellung behält Vorrang.
- Zusätzliches Opt-in für beliebige Zeilen: die eigene CSS-Klasse `twgb-grid-2-3-6` in den Zeilen-Einstellungen setzt dieselbe Stufung, auch bei ungleichen Spaltenbreiten.

### Kompatibilität
- **Nicht vollständig abwärtskompatibel (bewusst):** Bestehende gleichmäßige 6-Spalten-Zeilen ändern ihr Verhalten im Bereich 640–1279px (vorher: ab 768px sechs nebeneinander → neu: 2 bzw. 3). Layouts mit anderer Spaltenanzahl oder ungleichen Spannweiten sind nicht betroffen. Das gespeicherte GridBuilder-JSON, `module/input.php` und `module/output.php` bleiben unverändert.
- **Reine CSS-Änderung** in `assets/tw-gridbuilder-grid.css`. Kein Modul-Sync nötig; ein **CSS-Rebuild des Themes ist erforderlich**, damit die neuen `@media`-Regeln in die kompilierte `app.css` gelangen.

## [2.18.3] — 2026-08-28

### Fix
- **Modul-Inhalt ging beim Verschieben per Pfeil-Button teilweise verloren**: Wurde in einer Spalte ein Modul über die Pfeil-Buttons (▲/▼) umsortiert, während gleichzeitig ein Modul-Formular geöffnet war, konnte der Inhalt eines Moduls gelöscht werden. Ursache: `moveSlot()` tauschte die Reihenfolge, ohne vorher die offenen Formularwerte zu sichern und ohne den aktiven Editor am richtigen Slot zu halten — `panel.slotIdx` zeigte danach auf einen anderen Slot als das noch im DOM stehende Formular. Der nächste `collectFromDom()`-Aufruf (beim Anklicken des verschobenen Moduls oder bei „Übernehmen") fand keine passenden Felder und überschrieb `slot.values` mit einem leeren Objekt. `moveSlot()` sichert jetzt zuerst die Formularwerte (`collectFromDom()`) und lässt den Editor dem verschobenen Slot-Objekt folgen statt dem Index.

### Kompatibilität
- Vollständig abwärtskompatibel: reine JS-Änderung im Backend, keine Änderung am gespeicherten GridBuilder-JSON, an `module/input.php`, `module/output.php` oder am CSS. Kein Modul-Sync und kein CSS-Rebuild erforderlich.

## [2.18.2] — 2026-08-24

### Fix
- **Exceptions eingebetteter Module werden im Frontend nicht mehr still verworfen**: Schlägt die Ausführung eines Moduls innerhalb einer GridBuilder-Zelle fehl, wird der abgefangene Fehler jetzt mit `rex_logger::logException()` im REDAXO-Systemlog protokolliert. Die öffentliche Seite zeigt weiterhin keine technischen Fehlerdetails; im Backend bleibt die vorhandene Fehlermeldung sichtbar.

### Kompatibilität
- Vollständig abwärtskompatibel: keine Änderung am gespeicherten GridBuilder-JSON, an bestehenden Slices oder an der regulären Frontend-Ausgabe.
- **Modul-Output aktualisieren:** Damit das Logging greift, muss `module/output.php` in die bestehende REDAXO-Moduldefinition „Standard (TW GridBuilder)“ übernommen werden. Input und CSS sind funktional unverändert; ein CSS-Rebuild ist nicht erforderlich.

## [2.18.1] — 2026-08-21

### Fix
- **„Spalten-Umbruch verzögern" (beide Schalter aktiv) hatte keine Obergrenze**: Waren beide Schalter einer Zeile aktiv, blieb sie bei jeder Bildschirmbreite einspaltig — auch auf großen Desktop-Monitoren, wo definitiv wieder das normale Spalten-Layout erwartet wird. Jetzt gilt eine feste Obergrenze bei 1280px (xl): ab dort zeigt jede Zeile immer ihr konfiguriertes Spalten-Layout, unabhängig von den Schaltern. Die CSS-Klasse `twgb-row--stack-always` wurde entsprechend zu `twgb-row--stack-until-xl` (mit `@media (max-width: 1279px)` statt unbegrenzt).

## [2.18.0] — 2026-08-21

### Feature
- **Neuer Zeilen-Panel-Abschnitt „Grid-Einstellungen"**: „Spaltenreihenfolge auf dem Smartphone umkehren" (bisher unter „Ausrichtung & Verhalten") und „Trennlinie zwischen den Spalten" (bisher unter „Ecken & Effekte") sind jetzt gemeinsam in einer eigenen, thematisch passenderen Sektion gebündelt.
- **„Spalten-Umbruch verzögern"** (im selben Abschnitt): zwei Schalter pro Zeile gegen das plötzliche „Umspringen" einer Zeile von gestapelten Elementen auf Spalten bei einer bestimmten Bildschirmbreite.
  - Schalter 1 allein: Spalten erscheinen erst ab 1024px statt wie sonst ab 768px — die Zeile bleibt im Tablet-Bereich (768–1023px) so gestapelt wie auf dem Smartphone.
  - Schalter 1 + 2 zusammen: Spalten erscheinen nie, die Zeile bleibt auf jeder Bildschirmgröße gestapelt.
  - Schalter 2 allein betrifft nur die Abstände (siehe unten), da es zwischen Tablet und Desktop ohnehin kein separates Spalten-Layout gibt.
  - Beide Schalter vereinheitlichen zusätzlich alle Innen-/Außen-Abstände und den Spalten-Gap dieser Zeile auf den vorherigen Breakpoint, damit auch dort kein unbeabsichtigter Sprung entsteht.

### Kompatibilität
- **Vollständig abwärtskompatibel:** neue optionale Felder `skip_md`/`skip_lg` auf Zeilenebene (Default `false`). Bestehende GridBuilder-Inhalte ohne diese Felder rendern unverändert. Die Spalten-Wirkung basiert auf zwei neuen, zeilen-scoped CSS-Klassen (`twgb-row--stack-until-lg`/`twgb-row--stack-always` in `assets/tw-gridbuilder-grid.css`), die nur bei aktivem Schalter gesetzt werden; die Abstands-Wirkung nutzt weiterhin die bestehende `_md`/`_lg`-Berechnung in `output.php`.

## [2.15.1] — 2026-08-21

### Fix
- **Mobile-Overflow bei Zeilen mit größerem Spalten-Abstand (`gap-*`) behoben**: Die Mobile-Regel unter 768px setzte Zellen per `grid-column: span 12 / span 12`, ließ das zugrunde liegende `grid-template-columns: repeat(12, minmax(0,1fr))` der Zeile aber unverändert. Dadurch reservierte der Browser weiterhin 11 Column-Gaps zwischen den (jetzt leeren) 12 Spalten. Bei größeren Gap-Werten (z. B. `gap-8`/`gap-12`) summierten sich diese Phantom-Lücken auf mehr als die verfügbare Containerbreite und Zellen ragten auf schmalen Viewports über den Rand hinaus. Die Zeile wird unter 768px jetzt zusätzlich auf `grid-template-columns: 1fr` reduziert, die Zellen auf `grid-column: span 1 / span 1` — dadurch entstehen keine Phantom-Gaps mehr.

### Kompatibilität
- **Vollständig abwärtskompatibel:** reine CSS-Korrektur in `assets/tw-gridbuilder-grid.css`, keine Änderung am Datenformat oder an bestehenden Slice-Inhalten.

## [2.15.0] — 2026-08-20

### Feature
- **Trennlinie zwischen Spalten** (Zeilen-Einstellung „Ecken & Effekte" → Schalter „Trennlinie zwischen den Spalten", analog zu „Schatten bei Hover"): schwarz mit 50 % Deckkraft, per Tailwind `divide-y`/`divide-x` umgesetzt. Ab 768px vertikal zwischen den nebeneinanderliegenden Spalten, darunter (gestapelte Spalten) automatisch horizontal. Ohne Wirkung, wenn die Zeile nur eine Spalte hat.

### Kompatibilität
- **Vollständig abwärtskompatibel:** neues, optionales Feld `divider` auf Zeilenebene (Default `false` = keine Trennlinie). Bestehende gespeicherte GridBuilder-Inhalte ohne dieses Feld werden unverändert wie zuvor gerendert.

## [2.14.0] — 2026-08-14

### Feature
- **Dokumentierter `$twgbContext` für eingebettete Modulausgaben**: Frontend, Backend-Ausgabe, initiale Eingabe-Vorschau und AJAX-Vorschau stellen jetzt ein einheitliches Kontext-Array mit `parent_slice_id`, `article_id`, `clang_id`, `ctype_id`, `row_id`, `cell_id`, `slot_id` und `module_id` bereit.
- **Stabile Instanz-IDs ohne simulierte Slices**: `row_id`, `cell_id` und `slot_id` kommen direkt aus dem gespeicherten GridBuilder-JSON. `parent_slice_id` bezeichnet den echten umgebenden GridBuilder-Slice und ist bei einem noch nicht gespeicherten Slice `null`.

### Dokumentation
- README um Semantik, Verfügbarkeit, Typen, Beispielcode und den Hinweis ergänzt, dass eingebettete Module keine eigene `REX_SLICE_ID` und keinen verlässlichen `$this`-Kontext besitzen.
- Beim Update von einer Version vor 2.14.0 erscheint einmalig der Hinweis, die bestehende GridBuilder-Moduldefinition auf Modulversion 2.10.0 zu aktualisieren.

### Kompatibilität
- **Vollständig abwärtskompatibles Datenformat:** `REX_VALUE[1]`, das GridBuilder-JSON und sämtliche vorhandenen `rex_article_slice`-Datensätze bleiben unverändert; das Update führt keine Inhaltsmigration und keine automatischen Schreibzugriffe auf bestehende Slices aus.
- GridBuilder-kompatible Module können mit `$twgbContext ?? []` weiterhin auch außerhalb des GridBuilders ausgeführt werden.
- Die Vorlagen für Input und Output des Standard-Moduls sowie die Base-Modulmetadaten wurden auf **2.10.0** angehoben. Für `$twgbContext` müssen Input und Output der bestehenden Moduldefinition ersetzt werden. Das vorhandene Modul darf dabei nicht gelöscht oder neu angelegt werden; dadurch bleiben Modul-ID, Slice-Zuordnungen und Inhalte erhalten.
- Ohne Austausch der Moduldefinition bleiben bestehende Seiten funktionsfähig; lediglich der neue `$twgbContext` ist dort noch nicht verfügbar.

## [2.13.5] — 2026-08-11

### Fix
- **MForm-Repeater vor der GridBuilder-Serialisierung synchronisiert**: Vor dem Wechseln oder Schließen eines Panels sowie vor dem Speichern werden vorhandene MForm-Repeater in eingebetteten Modulen aktualisiert, bevor der GridBuilder deren namespaced Modulwerte übernimmt.
- **Link- und Media-Werte in Repeatern zuverlässig übernommen**: Der GridBuilder reagiert innerhalb seiner Modulformulare auf `rex:selectCustomLink` und synchronisiert die betroffene Repeater-Struktur unmittelbar nach einer Link- oder Medienauswahl.
- **Abgesicherte Repeater-Serialisierung ergänzt**: Falls eine MForm-Version Widget-Änderungen nicht selbst in das Repeater-JSON schreibt, liest der GridBuilder die mit `data-mfr-field` markierten Felder sowie Custom-Link-Hidden-Inputs direkt aus. Bereits vorhandene unbekannte Felder bleiben dabei erhalten.
- **Aktualisierte Backend-Assets werden sicher geladen**: Die Asset-URL enthält zusätzlich zur Addon-Version den Änderungszeitpunkt der jeweiligen Datei. Dadurch bleiben korrigierte JavaScript-Dateien nicht unter einer bereits gecachten Versions-URL hängen.

### Kompatibilität
- Rückwärtskompatibel: Das gespeicherte GridBuilder- und Repeater-Datenformat bleibt unverändert; es ist keine Datenmigration erforderlich.
- Module ohne MForm-Repeater bleiben unverändert. Bei älteren MForm-Versionen greift die feature-basierte Fallback-Serialisierung.

## [2.13.3] — 2026-08-06

### Integration
- `module/input.php` enthält jetzt einen `base-module-config`-Header. Damit können Installer (z. B. Base-Addon) die Modulmetadaten direkt aus dem Quell-Addon lesen.
- Der Selbst-Marker `/* tw_gridblock selbst ... */` ist als feste Referenz dokumentiert und wird zur sicheren Selbsterkennung des GridBuilder-Moduls verwendet.

### Kompatibilität
- Keine Änderung am Datenformat gespeicherter Grid-Inhalte.
- Bestehende Modul-Instanzen bleiben unverändert; nach Addon-Update kann der Modulcode bei Bedarf erneut in die REDAXO-Moduldefinition übernommen werden.

## [2.13.2] — 2026-08-05

### Fix
- **Versionierung des Standard-Moduls bereinigt**: Die Modulversion fuer `0100 - Standard (TW GridBuilder)` wird jetzt zentral aus `module/config.inc` gelesen und ist dort explizit auf `2.9.0` gesetzt.
- **Modulvorlagen konsistent gekennzeichnet**: `module/input.php` und `module/output.php` tragen wieder den Versionskommentar `@version 2.9.0`.

### Integration
- Die Base-Installer-Integration kann die Modul-Konfiguration optional direkt aus dem Quell-Addon laden (`source_config`). Damit bleibt die Versionsanzeige des Moduls an der zentralen Quelle im `tw_gridbuilder`-Addon.

## [2.13.1] — 2026-07-30

### Feature
- **Fluid-Tailwind-Seitengutter optional unterstützt**: Der Modul-Output kann für Standard- und Full-Width-Inhalte statt des bisherigen festen `px-4` die Klasse `px-page-gutter` ausgeben. Aktivierung und Deaktivierung erfolgen über den gut sichtbaren Laufzeitschalter `$this->setProperty('fluid_tailwind', true|false)` am Anfang der `boot.php`.
- **Ohne Datenbankkonfiguration**: Der Schalter ist eine reine Add-on-Laufzeiteinstellung. Mit `false` bleibt die bisherige Ausgabe mit `px-4` exakt erhalten.
- Die Add-on-Safelist enthält `px-page-gutter`, damit die optionale Utility bei vorhandener Fluid-Tailwind-Konfiguration vom Tailwind-v4-Build erzeugt werden kann.

### Dokumentation
- README um Installation, CSS-Token und den Schalter in der `boot.php` ergänzt. Bei aktivierter Option muss im Theme `--spacing-page-gutter` über das Plugin definiert werden.

### Modul
- `module/input.php` und `module/output.php` auf **2.9.0** vereinheitlicht. Nach dem Add-on-Update müssen beide Vorlagen in die REDAXO-Moduldefinition übernommen werden.

## [2.12.1] — 2026-07-29

### Fix
- **Spalten-Gap wieder auf 0–16 begrenzt**: Bei der Erweiterung des Wertebereichs in 2.12.0 wurde der Regler für „Spalten-Gap" versehentlich mit auf 0–64 angehoben. Größere Lückenabstände zwischen Spalten ergeben layouttechnisch keinen Sinn, daher bleibt hier der bisherige Bereich 0–16 (Padding/Margin bleiben bei 0–64). `RESP_ROW()` akzeptiert jetzt ein optionales `max`-Argument (Default 64), die Safelist wurde entsprechend in zwei Zeilen aufgeteilt (`gap` separat mit `{0..16}`).

## [2.12.0] — 2026-07-29

### Feature
- **Wertebereich für Innen-/Außenabstände und Spalten-Gap von 0–16 auf 0–64 erweitert**: Die Regler für Padding (oben/unten/links-rechts), Margin (oben/unten/links-rechts) und Spalten-Gap bei Zeilen und Zellen erlauben jetzt deutlich größere Abstände. Betroffen sind alle drei Breakpoints (Smartphone/Tablet/Desktop).
- Die Tailwind-Safelist in `assets/tw-gridbuilder-grid.css` (`@source inline`) wurde entsprechend von `{0..16}` auf `{0..64}` erweitert, damit die zusätzlichen Klassen im Frontend-Build tatsächlich erzeugt werden.

### Kompatibilität
- Rückwärtskompatibel: bestehende Zeilen/Zellen mit Werten zwischen 0–16 funktionieren unverändert weiter.

## [2.11.2] — 2026-07-28

### Fix
- **`REX_MEDIALIST` in eingebetteten Modulen wird jetzt korrekt gespeichert und wiederbefuellt**: Bisher wurden Medialist-Felder im GridBuilder-Formular nicht namespaced verarbeitet. Folge: Auswahl im Widget konnte nach dem Speichern leer erscheinen bzw. nicht stabil in den Zellwerten landen. `Api.php` behandelt jetzt `REX_INPUT_MEDIALIST[n]` analog zu Media-/Link-Feldern und mappt auf den Zell-Namespace (`__medialist_n`).
- **`REX_MEDIALIST[...]` wird beim Modul-Rendern serverseitig aufgeloest**: `Helper::injectValues()` ersetzt nun auch Medialist-Tokens aus den gespeicherten `__medialist_n`-Werten, analog zu `REX_MEDIA` und `REX_LINK`.
- **Token-Bereinigung im Formular-Ladevorgang erweitert**: Unersetzte `REX_MEDIALIST[n]`-Platzhalter in Value-Attributen werden beim Laden bereinigt und danach per Prefill mit den echten Werten versorgt.

### Kompatibilitaet
- Rueckwaertskompatibel: bestehende Inhalte bleiben unveraendert, Medialist-Felder funktionieren ab sofort auch in vorhandenen GridBuilder-Modulen ohne weitere Datenmigration.

## [2.11.1] — 2026-07-23

### UI
- **Modul-Labels in der Backend-Strukturvorschau bekommen Luft**: Der Abstand oberhalb des Labels (`.twgb-be-module-label`) ist jetzt deutlich größer als der darunter (20px / 7px statt 0 / 8px). Dadurch gehört das Label optisch zum folgenden Modul und trennt es zugleich sichtbar vom vorhergehenden — bei mehreren Modulen in einer Zelle (z.B. Überschrift + Text + Linkbutton) ist die Gliederung dadurch klar erkennbar.
- Der Modul-Abstand steckt jetzt vollständig im `margin-top` des Labels; `.twgb-be-module + .twgb-be-module` wurde auf `0` gesetzt, damit sich die Abstände nicht addieren. Das erste Modul einer Zelle bekommt keinen zusätzlichen Abstand nach oben (die Zell-Metazeile liefert ihn bereits).
- Nur CSS betroffen — kein Modul-Update, kein CSS-Rebuild, keine Datenänderung.

## [2.11.0] — 2026-07-23

### UI — Einstellungs-Panel neu strukturiert
Das Panel war auf ~1300px Höhe mit neun gleichwertigen, permanent offenen Gruppen gewachsen und dadurch schwer überschaubar. Neu gegliedert in **sechs aufklappbare Sektionen** — standardmäßig ist nur „Layout & Abstände" offen:

`LAYOUT & ABSTÄNDE` · `HINTERGRUND` · `AUSRICHTUNG & VERHALTEN` · `ECKEN & EFFEKTE` · `ANIMATION` · `VERLINKUNG`

- **Innen- und Außen-Abstände zusammengeführt**: beide liegen jetzt in einer Sektion untereinander (Zwischenüberschriften statt zweier weit auseinanderliegender Gruppen).
- **Ein Regler statt drei**: Jede Abstandszeile ist ein Regler, der zugeklappt **alle drei Breakpoints gleichzeitig** setzt. Ein Monitor-Button klappt bei Bedarf auf Smartphone / Tablet / Desktop auf. Ersetzt 18 permanent sichtbare Regler durch 6.
- **Zahlenfeld neben jedem Regler** (0–16), Eingaben werden auf den gültigen Bereich geklemmt (`clampNum()`).
- **Ecken auf eine Zeile reduziert**: „Abgerundet" als ein Regler; ein Button klappt die vier Einzelecken auf.
- **Status-Punkt in der Sektions-Kopfzeile**, wo etwas vom Standard abweicht — man sieht ohne Aufklappen, wo Werte gesetzt sind.
- **Gruppen mit nur einem Control aufgelöst**: „Grid" (Mobil umkehren) ist nach *Ausrichtung & Verhalten* gewandert, „Effekte & Erweitert" nach *Ecken & Effekte*.

### Schutz vor stillem Datenverlust
- Weichen die drei Breakpoint-Werte in **bestehenden Daten** voneinander ab, wird die Zeile **automatisch aufgeklappt** dargestellt (`respDiffers()`). Sonst würde ein einzelner Regler beim ersten Anfassen die abweichenden Tablet-/Desktop-Werte überschreiben. Gleiche Logik für ungleiche Ecken (`cornersDiffer()`).
- Bewusstes **Zuklappen** vereinheitlicht die Werte auf den Smartphone- bzw. „oben links"-Wert — die einzige Stelle, an der Zuklappen Daten verändert, und die inhaltliche Bedeutung von „ein Wert für alles".

### Intern
- Neue Template-Bausteine `SECTION()`, `SLIDER()`, `RESP_ROW()`; `RESP_RANGE()` und das alte `RADIUS_UI`-Markup entfallen.
- Neuer Panel-UI-State `panel.acc` (offene Sektionen) und `panel.resp` (aufgeklappte Regler), beim Öffnen einer Zeile/Zelle über `resetPanelUi()` zurückgesetzt. Nach „Einstellungen zurücksetzen" bleiben die geöffneten Sektionen stehen (`keepAcc`).
- CSS: `.pb-acc*`, `.pb-ctl*`, `.pb-slider`, `.pb-num`, `.pb-sub-label` ersetzen `.pb-resp-*`, `.pb-radius-*` und `.pb-panel-group-label`.

### Kompatibilität
- Rein editorseitig (JS/CSS). **Kein Modul-Update, kein CSS-Rebuild, keine Datenmigration** — Datenformat und `module/output.php` sind unverändert. Alle Felder und Wertebereiche bleiben identisch, nur ihre Darstellung ändert sich.

## [2.10.0] — 2026-07-23

### Neu
- **Spalten zeilenübergreifend per Drag & Drop verschieben**: Eine Zelle lässt sich jetzt nicht mehr nur innerhalb ihrer Zeile sortieren, sondern am Griff `⠿` (oder an der Zelle selbst) in eine **beliebige andere Zeile** ziehen — samt allen enthaltenen Modulen und allen Zell-Einstellungen.
- **Einfügemarke statt Zell-Highlight**: Eine blaue Marke zeigt die exakte Zielposition. Linke/rechte Hälfte der Zelle unter dem Mauszeiger entscheidet über Einfügen davor/dahinter.
- **Ablegen auf der Freifläche einer Zeile** hängt die Spalte hinten an — dadurch ist auch das Ablegen in einer **leeren Zeile** möglich.
- Visuelles Feedback: Zielzeile wird hervorgehoben (`.pb-cells-grid-drop`), die gezogene Zelle transparent dargestellt (`.pb-cell-dragging`).
- Ein **offenes Panel folgt der Zelle**: Wird die gerade bearbeitete Spalte verschoben, bleibt sie geöffnet und ist danach korrekt der neuen Zeile (`panel.row`) zugeordnet.

### Verhalten / Grenzen
- Die **Spaltenbreite (`span`) wandert unverändert mit** und wird bewusst *nicht* an die Zielzeile normalisiert — eine Auto-Korrektur würde manuell eingestellte Breiten überschreiben. Eine Zeile kann dadurch vorübergehend ≠ 12 Spans belegen (im Backend proportional, im Frontend Umbruch); Korrektur per Layout-Preset oder Resize-Handle. Gleiches Verhalten wie bei „Duplizieren"/„Einfügen".
- Die **letzte verbleibende Spalte** einer Zeile kann nicht herausgezogen werden (sonst bliebe eine Zeile ohne Spalten zurück) — es erscheint ein Hinweis-Toast.
- `cellDrag` trägt jetzt `fromRowId` / `toRowId` statt eines einzelnen `rowId`; `onRowDragOver` ignoriert Events, solange ein Zellen-Drag läuft (kein Konflikt zwischen Zeilen- und Zellen-Sortierung).
- Firefox-Kompatibilität: `dataTransfer.setData()` beim Drag-Start gesetzt.

### Kompatibilität
- Rein editorseitig (JS/CSS). **Kein Modul-Update, kein CSS-Rebuild nötig**, keine Datenmigration — das gespeicherte JSON-Format ist unverändert.

## [2.9.0] — 2026-07-23

### Neu
- **„Einstellungen zurücksetzen"** in beiden Panels: Button oben im **Zeilen-Panel** und in der Aktionsleiste des **Zellen-Panels** (nur im Untertab *Einstellungen* sichtbar, im Tab *Inhalt* wäre er missverständlich).
- Zurückgesetzt werden ausschließlich Gestaltungswerte auf die Defaults aus `makeRow()` / `makeCell()`: Hintergrund, Innen-/Außen-Abstände, Gap, Container & Inhaltsbreite, Ecken-Radien, Ausrichtung, Hover-Schatten, eigene CSS-Klasse, Animation, Verlinkung.
- **Struktur und Inhalte bleiben erhalten** — Zeile: `id`, `cols`, `cells`; Zelle: `id`, `span`, `modules`, `preview`.
- Sicherheitsabfrage per `confirm()` vor dem Zurücksetzen, Bestätigung per Toast.

### Kompatibilität
- Rein editorseitig (JS/CSS). Kein Modul-Update, kein CSS-Rebuild, keine Datenmigration.

## [2.8.1] — 2026-07-23

### UI
- **Aktions-Icons klar erkennbar**: Die zuvor schwer lesbaren Unicode-Glyphen (`⧉ ❐ ⇩ ↑ ↓ ✕ ⚙ ⊞`) in Zeilen-Header, Zell-Aktionen, Modul-Slots und Panel-Kopf durch einheitliche **Font-Awesome-Icons** ersetzt (`fa-cog`, `fa-eye`, `fa-clone`, `fa-copy`, `fa-clipboard`, `fa-arrow-up/down`, `fa-trash`, `fa-times`, `fa-th-large`).
- Icon-Buttons: kräftigerer Kontrast (volle Textfarbe statt gedämpft), etwas größere Klickfläche (30px), Hover mit Akzent-Fläche; Löschen/Schließen mit Danger-Hover. Alle Buttons haben jetzt `title` + `aria-label`.
- Nur JS/CSS betroffen — kein Modul-Update, kein CSS-Rebuild nötig.

## [2.8.0] — 2026-07-23

### Neu
- **Außen-Abstände (margin) für Zeilen und Zellen** — analog zu den Innen-Abständen: eigene Panel-Gruppe „Außen-Abstände" mit **Abstand oben / unten / links-rechts**, jeweils responsiv über drei Breakpoints (Smartphone / Tablet / Desktop). Default überall = 0.
- Erzeugt `mt-*` / `mb-*` / `mx-*` (+ `md:` / `lg:`-Varianten). Bei **Zeilen** liegt der Außenabstand auf der `<section>` (oben/unten wirkt zwischen Zeilen, links/rechts rückt die ganze Zeile ein), bei **Zellen** auf dem Zell-Element.
- Neuer wiederverwendbarer UI-Baustein `RESP_RANGE()` für responsive 3-Breakpoint-Regler (reduziert doppeltes Panel-Markup).
- Backend-Struktur- und Editor-Vorschau zeigen die gesetzten Außen-Abstände (`M↑ / M↓ / M↔` im Editor, „Außen-Abstand"-Tag in der Struktur).

### ⚠️ Nach dem Update erforderlich
- **CSS neu bauen** (`npm run build`) — die Safelist in `tw-gridbuilder-grid.css` wurde um `mt` / `mb` / `mx` erweitert (`@source inline(...)`), damit Tailwind die neuen Utility-Klassen erzeugt.
- **Modul aktualisieren!** Der neue `module/output.php` (margin-Klassen auf Section/Zelle) muss in die REDAXO-Modul-Definition übernommen werden (Backend → Module → „Standard (TW GridBuilder)").

### Migration / Kompatibilität — 100 % abwärtskompatibel
- Alle neuen Felder (`mt`/`mb`/`mx` + `_md`/`_lg`) sind rein additiv, Default `'0'`. Fehlen sie in alten Daten, wird keine margin-Klasse ausgegeben — unveränderte Darstellung.

## [2.7.1] — 2026-07-23

### Fix
- **Linkmap-Popup schließt sich nach der Auswahl** einer Zielseite jetzt korrekt. Ursache: Die REDAXO-Linkmap setzt nach Auswahl `getElementById('REX_LINK_<id>').value` und ruft anschließend `self.close()`; da das Panel kein solches DOM-Feld nutzt (die Werte kommen aus dem `rex:selectLink`-Event), schlug das `getElementById` fehl und `self.close()` wurde nie erreicht. Fix: `event.preventDefault()` im Handler (offizieller REDAXO-Hook) — das Panel übernimmt Feld-Setzen und Fenster-Schließen selbst. Nur JS betroffen, kein Modul-Update nötig.

## [2.7.0] — 2026-07-23

### Neu
- **Ganze Zeile / Zelle verlinken** (interner Link): neues Feld „Verlinkung" in Zeilen- und Zellen-Panel. Auswahl der Zielseite über das REDAXO-Struktur-Popup (Linkmap). Default = keine Verlinkung.
- Ist ein Link gesetzt, rendert das Modul den betreffenden Block als `<a href="…">` statt `<div>` — die **komplette Zeile bzw. Zelle wird klickbar**. Bei Zeilen wird der innere Container zusätzlich `block`, damit Breite/Zentrierung erhalten bleibt.
- Backend-Struktur- und Editor-Vorschau zeigen einen Link-Tag (`<i class="fa fa-link"></i>` inkl. Artikelname bei Zeilen).

### ⚠️ Hinweis zur Verwendung
- **Nur für Blöcke ohne eigene Links/Buttons** im Inhalt — verschachtelte `<a>` sind ungültiges HTML. Enthält eine verlinkte Zeile/Zelle ein Modul mit eigenem Link, ist das Ergebnis unzuverlässig.
- Schutz gegen doppelte Verschachtelung: Ist eine **Zeile** verlinkt, werden Links einzelner **Zellen** dieser Zeile im Output ignoriert.

### ⚠️ Nach dem Update erforderlich
- **Modul aktualisieren!** Der neue `module/output.php` (Helfer `pb_link_href()` + `<a>`/`<div>`-Umschaltung) muss in die REDAXO-Modul-Definition übernommen werden (Backend → Module → „Standard (TW GridBuilder)").

### Migration / Kompatibilität — 100 % abwärtskompatibel
- Die neuen Felder (`link`, `link_label`) sind rein additiv, Default `''`. Fehlen sie in alten Daten, rendert der Block wie bisher als `<div>` — keine Darstellungsänderung.
- Serverseitige Absicherung: `pb_link_href()` akzeptiert nur numerische Artikel-IDs (auch `redaxo://ID`) und löst sie über `rex_getUrl()` auf; ungültige Werte ergeben keinen Link.

## [2.6.0] — 2026-07-23

### Neu
- **Animationen für Zeilen und Zellen** (animate.css): neue Panel-Gruppe „Animation" mit drei Feldern — **Art der Animation** (gruppiertes Dropdown: Fade / Zoom / Slide / Back / Flip / Spezial), **Verzögerung** (0–5 s) und **Dauer** (Standard / langsam / schnell …). Default überall = keine Animation.
- Die Animation wird im Frontend **einmalig beim Sichtbarwerden** ausgelöst (`x-data x-intersect-class.once="animate__animated …"`). Bei Zeilen liegt sie auf dem **inneren Container** (Element mit Hintergrund/Ecken), bei Zellen auf der Zelle selbst.
- Backend-Struktur- und Editor-Vorschau zeigen einen Animations-Tag (`<i class="fa fa-magic"></i> fadeInUp`).

### Voraussetzung
- **animate.css** und das Alpine-Plugin **alpinejs-intersect-class** müssen im Theme vorhanden/registriert sein (siehe README → „Abhängigkeiten / Frontend"). Fehlt eines, bleibt das ausgegebene Attribut wirkungslos; das Grid rendert normal ohne Animation.

### ⚠️ Nach dem Update erforderlich
- **Modul aktualisieren!** Der neue `module/output.php` (Helfer `pb_anim_attr()` + Attribut-Ausgabe) muss in die REDAXO-Modul-Definition übernommen werden (Backend → Module → „Standard (TW GridBuilder)"). Solange das Modul nicht aktualisiert ist, werden Animationen nicht ausgegeben.
- Kein CSS-Rebuild nötig: `animate__*`-Klassen stammen aus animate.css (extern), nicht aus dem Tailwind-Build.

### Migration / Kompatibilität — 100 % abwärtskompatibel
- Die drei neuen Felder (`anim`, `anim_delay`, `anim_duration`) sind rein additiv, Default `''`. Fehlen sie in alten Daten, wird exakt das bisherige Verhalten gerendert — kein Attribut, keine Darstellungsänderung.
- Serverseitige Absicherung: `pb_anim_attr()` lässt nur `animate__[A-Za-z]+`-Klassen, Delay `1–5` und die vier bekannten Dauer-Klassen durch (keine Attribut-Injection).

## [2.5.0] — 2026-07-22

### Neu
- **Panel verbreitert** (680px → 860px) und Felder für Zeilen **und** Zellen neu strukturiert: Hintergrund (Farbe/Bild/Video) steht jetzt nebeneinander in einer Reihe, ebenso Text- und vertikale Ausrichtung — deutlich kompakter, weniger Scrollen.
- **„Schatten bei Hover"**: neuer Schieberegler-Toggle (wie „Mobil umkehren") für Zeilen und Zellen — fügt `hover:shadow-xl transition-shadow duration-300` hinzu.
- **Eigene CSS-Klasse**: neues Freitextfeld für Zeilen und Zellen, um zusätzliche, projektspezifische Klassen zu ergänzen. Wird sowohl im Browser (Whitelist-Filter beim Tippen) als auch serverseitig (`pb_custom_class()`) auf klassentaugliche Zeichen beschränkt (Buchstaben, Ziffern, Leerzeichen, `-_:`) — verhindert Markup-/Attribut-Injection.
- Neue Gruppe „Effekte & Erweitert" im Panel für beide Bereiche.

### ⚠️ Nach dem Update erforderlich
- **Modul aktualisieren!** Der Modul-Output/-Input muss nach dem Addon-Update in die REDAXO-Modul-Definition übernommen werden (Backend → Module → „Standard (TW GridBuilder)", Code aus `module/output.php` + `module/input.php` einspielen). Solange das Modul nicht aktualisiert ist, greifen weder die neuen Ecken (bereits mit 2.4.0 eingeführt) noch Hover-Schatten/eigene CSS-Klasse.
- **CSS neu bauen** (`npm run build`) — `hover:shadow-xl transition-shadow duration-300` ist über `@source inline(...)` in der Addon-eigenen `tw-gridbuilder-grid.css` safegelistet.

### Migration / Kompatibilität — 100 % abwärtskompatibel
- Beide neuen Felder (`shadow_hover`, `custom_class`) sind rein additiv, Default `false` / `''`. Fehlen sie in alten Daten, wird exakt das bisherige Verhalten gerendert — keine zusätzliche Klasse, keine Darstellungsänderung.
- Geprüft: alte Slices ohne diese Felder rendern unverändert; ein `<script>`-Injection-Versuch im Freitextfeld wird zu reinem Text bereinigt.

## [2.4.0] — 2026-07-22

### Neu
- **Abgerundete Ecken pro Ecke** für Zeilen **und** Zellen: Statt der bisherigen An/Aus-Checkbox (`rounded-lg`) gibt es jetzt Schieberegler entlang der Tailwind-v4-Skala (0 → `xs` → `sm` → `md` → `lg` → `xl` → `2xl` → `3xl` → `4xl` → `full`, Standard 0). Jede Ecke (oben links, oben rechts, unten links, unten rechts) ist einzeln steuerbar, plus ein „Alle Ecken"-Regler, der alle vier gleichzeitig setzt. Bei gesetztem Radius mit Hintergrundbild/-video wird automatisch `overflow-hidden` ergänzt, damit der Hintergrund sauber beschnitten wird.

### ⚠️ Nach dem Update erforderlich
- **Modul aktualisieren!** Der Modul-Output/-Input muss nach dem Addon-Update in die REDAXO-Modul-Definition übernommen werden (Backend → Module → „Standard (TW GridBuilder)", Code aus `module/output.php` + `module/input.php` einspielen). Solange das Modul nicht aktualisiert ist, werden die neuen abgerundeten Ecken **nicht gerendert** (die Slider im Editor funktionieren dennoch).
- **CSS neu bauen** (`npm run build`), damit die per-Ecke-Klassen im kompilierten CSS enthalten sind (siehe unten).

### Migration / Kompatibilität — 100 % abwärtskompatibel
- **Bestehende Inhalte bleiben unverändert.** Alte Zellen ohne Radius-Angabe rendern exakt wie zuvor (keine Ecken). Alte Zellen mit der früheren Checkbox (`rounded: true`) werden automatisch auf alle Ecken = `lg` gesetzt — **visuell identisch** zum bisherigen `rounded-lg`. Kein Datenverlust, keine geänderte Darstellung bestehender Seiten.
- Neue Felder sind rein additiv (`radius_tl/tr/bl/br`); fehlen sie in alten Daten, wird 0 (keine Ecke) angenommen.
- Die 36 per-Ecke-Klassen (`rounded-{tl,tr,bl,br}-{xs…full}`) sind über `@source inline(...)` in `theme/private/styles/app.css` safegelistet (Tailwind v4).

## [2.3.4] — 2026-07-22

### Verbessert
- **Zeilen-Kopfzeile vereinheitlicht**: Alle Buttons (Spaltenzahl 1–6, Layout-Presets, ⚙ und Aktions-Icons) sind jetzt gleich hoch (28px); die Icon-Glyphen sind heller und etwas größer (16px) und dadurch deutlich besser erkennbar.
- **Zell-Aktionsleiste** im Panel rechtsbündig mit etwas Abstand zum Rand.

## [2.3.1] — 2026-07-22

### Neu
- **Zellen duplizieren / kopieren / einfügen**: Im Zellen-Panel gibt es eine Aktionsleiste — „Duplizieren" (klont die Zelle inkl. Module als neue Spalte in derselben Zeile), „Kopieren" (in die Zwischenablage, auch für andere Artikel/Instanzen) und „Einfügen" (fügt die kopierte Zelle als neue Spalte ein; erscheint nur, wenn etwas kopiert wurde). Eigener `localStorage`-Key `twgb_clipboard_cell_v1` → kollisionsfrei.
- **Toast-Bestätigung beim Kopieren**: Kurze Einblendung („Zeile kopiert" / „Zelle kopiert"), damit klar ist, dass der Kopiervorgang geklappt hat.

### Verbessert
- **Icon-Buttons besser lesbar**: Glyphen in den Icon-Buttons (Zeilen-/Modul-Aktionen) heller (`--pb-text-2`, Hover volle Textfarbe) und minimal größer (13→15px). Die Button-Größe bleibt gleich (kompensiert über `line-height`/Padding).

## [2.3.0] — 2026-07-22

### Neu
- **Zeilen duplizieren**: Neuer Button (⧉) in der Zeilen-Kopfzeile klont die komplette Zeile inkl. aller Spalten, Module und Werte direkt darunter (mit frisch generierten IDs).
- **Module duplizieren**: In der Modul-Liste einer Zelle klont ⧉ das gewählte Modul inkl. aller Feldwerte.
- **Zeilen kopieren & einfügen — auch artikel-/instanzübergreifend**: ❐ kopiert eine Zeile in eine Zwischenablage, ⇩ fügt sie in einer beliebigen anderen GridBuilder-Instanz (anderer Slice/Artikel) ein. Umgesetzt über einen eigenen, versionierten `localStorage`-Key (`twgb_clipboard_row_v1`) — **kollisionsfrei** gegenüber bloecks, MForm & anderen Addons, da rein im GridBuilder-eigenen Datenmodell. Der Einfügen-Button erscheint nur, wenn etwas in der Zwischenablage liegt.

## [2.2.1] — 2026-07-22

### Geändert (Architektur — Tailwind-v4-Build jetzt Voraussetzung)
- **CSS-Kollision mit Tailwind behoben — Utilities kommen jetzt aus dem Tailwind-Build statt vorkompiliert mitgeliefert**: `tw-gridbuilder-grid.css` lieferte bisher alle generischen Utility-Klassen (`.grid`, `.flex`, `.gap-*`, `.pt-/.pb-/.px-*`, `.container`, `.col-span-*`, `.bg-*` …) als **unlayered** CSS. In Tailwind-v4-Projekten gewinnt unlayered CSS immer gegen `@layer utilities` — dadurch überschrieben die mitgelieferten Basisklassen die Tailwind-Responsive-Varianten (`.flex` schlug `lg:hidden`, `.flex-col` schlug `md:flex-row`), und die `.container`-Definition (Bootstrap-artige max-widths) überschrieb site-weit den Theme-Container. Gelöst durch eine Tailwind-`@source inline(...)`-**Safelist** in `tw-gridbuilder-grid.css`: Tailwind erzeugt die dynamisch in `module/output.php` gebauten Klassen nun selbst als echte `@layer utilities`. Responsive-Varianten funktionieren wieder ohne `!important`, Hintergrundfarben (`bg-primary-500`, `bg-secondary-500`, `bg-neutral-*`) beziehen ihre Werte aus den `--color-*`-Theme-Variablen (eine andere Palette wirkt automatisch). Die generischen Utility-Definitionen wurden aus der Datei entfernt; es verbleiben nur echte Custom-Klassen (`video-docker`, `pb-section`, `pb-mobile-reverse`, `reverse-order-on-mobile`, Mobile-`col-span→12`-Override).
- **Breaking:** Die Datei setzt jetzt einen **Tailwind-v4-Build** voraus (per `@import` nach `@import 'tailwindcss'`). Das frühere Standalone-Einbinden per `<link>` ohne Tailwind-Build funktioniert nicht mehr, da die Utility-Klassen dann nicht existieren. README entsprechend aktualisiert.

### Fixes
- **Sekundärfarbe im Zeilen-/Zellen-Hintergrund wurde falsch ausgegeben**: Die Backend-Option „Sekundärfarbe" erzeugte `bg-secondary-50` (sehr helle Tönung) statt `bg-secondary-500`. In `assets/tw-gridbuilder.js` (`bgOptions`) korrigiert.
- **Serverseitige Erst-Vorschau (`module/input.php`) nutzte eine veraltete Token-Ersetzung**: Die eigene `pb_render_preview()`-Funktion erkannte nur `REX_VALUE[n]` (ohne `id=`/`output=html`-Parameter, ohne `REX_MEDIA`/`REX_LINK`) und quotete Token immer per `var_export` — dieselben Fälle, die in `Helper::injectValues()` längst gefixt waren. Dadurch rendered die Erst-Vorschau bei Media-/Link-/Parameter- und Dynamik-Tag-Modulen falsch. `pb_render_preview()` entfernt; `input.php` nutzt jetzt `Helper::renderModule()` — eine einzige Quelle für die Wert-Auflösung.
- **PHP-Warning bei Zeilen ohne `cells`-Key**: `input.php` iterierte `$pb_row['cells']` ohne Null-Guard; jetzt `?? []`.

- **`REX_LINK` mit `output=url` lieferte die Artikel-ID statt der URL**: `Helper::injectValues()` ersetzte `REX_LINK[n]` immer durch die rohe gespeicherte Artikel-ID und ignorierte den `output`-Parameter. `REX_LINK[id=n output=url]` (z. B. in `href="…"`) ergab dadurch die ID statt der URL. Jetzt analog zu `rex_var_link`: bei `output != id` wird die URL via `rex_getUrl()` aufgelöst.

### Sicherheit
- **CSRF-Token wird jetzt serverseitig geprüft**: Der AJAX-Endpoint (`TwGridBuilderApi`) validierte den mitgeschickten `rex_csrf_token` bisher nicht (nur `isBackend()`/eingeloggt). Token wird nun unter dem korrekten Feldnamen (`rex_csrf_token::PARAM`) gesendet und per `rex_csrf_token::factory('twgb_load_module')->isValid()` geprüft.
- **Preview-/Modul-Laden per POST statt GET**: Layout-/Feldwerte (`cell_data`, `values`) wanderten als JSON in die Query-URL und konnten die URL-Längengrenze sprengen (Vorschau schlug dann still fehl). Anfragen laufen jetzt über einen POST-Body (`apiPost`).

### Backend-UX
- **Optische Trennung + Modul-Namens-Label je Zelle** in der Backend-Strukturvorschau: Lagen mehrere Module in einer Zelle (z. B. Überschrift + Text + Linkbutton), verschmolzen sie zu einem Block. Jedes Modul wird jetzt einzeln umschlossen (`.twgb-be-module`), durch eine dezente gestrichelte Linie getrennt und mit einem kleinen Modul-Namens-Label (`.twgb-be-module-label`, z. B. „0240 – Linkbutton") überschrieben.
- Hinweis: Modul-Output läuft aus `rex_module.output` (DB) — Änderungen an `module/output.php` müssen in die DB des GridBuilder-Moduls (hier id 32) gespiegelt werden.

### Aufräumen
- **Zeilen-Container-Logik entwirrt** (`module/output.php`): Das verschachtelte `$container`/`$content_width`-Konstrukt (inkl. `$containerMap`) erzeugte für „Container=Standard + Inhalt=Volle Breite" eine wirkungslose, teils widersprüchliche Klassenkombination (`container mx-auto px-4 w-full`) und doppeltes `w-full`. Ersetzt durch zwei klare Achsen (`$container_full`, `$content_full` → `$inner_width`); identische Ausgabe für alle sinnvollen Kombinationen, ohne Redundanz. Im Backend ist „Breite des Inhalts" jetzt nur wählbar, wenn „Container = Volle Browserbreite" (mit Hinweistext) — die zuvor wirkungslose Kombination ist damit ausgeschlossen.

## [2.1.5] — 2026-07-02

### Fixes
- **Media-/Link-Widgets (`REX_MEDIA[id=n widget=1]`) wurden im eingebetteten Modul-Formular nicht gerendert**: Der Token blieb als roher Text stehen, der Mediapool ließ sich gar nicht öffnen. Ursache: `TwGridBuilderApi` rief `rex_var::parse()` mit `context = null` auf. `rex_var_media::getOutput()` (und analog `rex_var_link`) rendert das Widget aber nur, wenn der Parse-Context `'module'` bzw. `'action'` ist — sonst `return false` → Token unverändert. Betroffen war jedes Modul mit echtem Media-/Link-**Widget** (z. B. Theme-Modul „Einzelbild", id 43); Module mit reinen `REX_VALUE`-Feldern liefen, weil diese keinen Context-Check haben. Fix: `parse()` erhält jetzt `context = 'module'` und ein Stub-`contextData`-Objekt (liefert für alle REX_*-Werte leer; die echten Werte kommen clientseitig über `prefillForm()` im `__media_`/`__link_`-Namespace)
- **Bilder in der Zell-Vorschau wurden nicht angezeigt**: `.pb-cell-preview img { display: none; }` (mit Ausnahme nur für `.form-horizontal img`) blendete alle Inhaltsbilder aus — ein Relikt aus der Zeit, als der Preview noch das Input-Formular zeigte. Der Preview rendert inzwischen den echten Modul-**Output** (z. B. `<div class="singleImage"><img>`), dessen Bilder außerhalb von `.form-horizontal` liegen. Regel ersetzt durch `.pb-cell-preview img { display: block; max-width: 100%; width: auto; height: auto; }` — Bilder werden sichtbar und füllen die Zellbreite (statt auf 120px Höhe gedeckelt)
- **CKEditor-4-Inhalte (`ckeditor`-Addon, Textarea mit `class="ckeditor"`) gingen beim Speichern verloren**: Der GridBuilder synchronisierte und zerstörte nur `cke5`-Editoren; CKEditor 4 hält seinen Inhalt in einer eigenen Instanz und schreibt ihn nur bei `updateElement()` in die Textarea zurück. Da `collectFromDom()` die (noch leere) Textarea direkt las, wurde beim Speichern nichts übernommen. Zusätzlich brach `syncCke5ToTextareas()` früh ab, wenn `cke5_destroy` fehlte. Fix: Funktion umbenannt zu `syncEditorsToTextareas()`, behandelt cke5 und CKEditor 4 unabhängig (CKE4 via `CKEDITOR.instances[...].updateElement()`, Match über DOM-Containment statt Element-ID). `setFormHtml()` zerstört jetzt auch CKE4-Instanzen (`destroy(true)`) vor dem DOM-Austausch, um Instanz-Namenskollisionen zu vermeiden. Betrifft Theme-Modul „Mehrspalter/Editor" (id 41)

## [2.1.4] — 2026-07-01

### Fixes
- **`REX_LINK[n]` (Linkmap-Felder, z. B. `MForm::addLinkField()`) wurde komplett ignoriert**: Weder beim Speichern noch beim Rendern gab es eine Behandlung für diesen REDAXO-Variablentyp. Folge: Linkauswahl in eingebetteten Modulen ging beim Speichern kommentarlos verloren, und im Live-Output blieb der rohe `REX_LINK[n]`-Token als Text sichtbar. In 23 Theme-Modulen genutzt. `TwGridBuilderApi.php` namespaced jetzt `REX_INPUT_LINK[n]` analog zu `REX_INPUT_MEDIA[n]` (→ `__link_n`), `TwGridBuilderHelper::injectValues()` löst `REX_LINK[n]` beim Rendern auf
- **`REX_MEDIA[id=n ...]`-Syntax mit Zusatzparametern wurde beim Rendern nicht erkannt**: Analog zum `REX_VALUE[id=n output=html]`-Fix aus 2.1.1 fehlte die gleiche Toleranz bei `REX_MEDIA` (z. B. `REX_MEDIA[id=1 widget=1]`), Regex entsprechend erweitert
- Geprüft, welche REDAXO-`rex_var`-Typen in den Theme-Modulen tatsächlich vorkommen (`REX_VALUE`, `REX_MEDIA`, `REX_LINK`); `REX_LINKLIST`, `REX_MEDIALIST`, `REX_ARTICLE`, `REX_CATEGORY` etc. werden aktuell nirgends verwendet und daher bewusst nicht unterstützt

## [2.1.3] — 2026-07-01

### Fixes
- **Bare `REX_VALUE[n]`-Tokens im HTML-Text wurden fälschlich mit PHP-Quotes umschlossen**: `Helper::injectValues()` ersetzte jedes Token grundsätzlich per `var_export()`, also mit umschließenden Anführungszeichen. Das ist nur korrekt, wenn das Token innerhalb eines PHP-String-Literals steht (z. B. `$align = "REX_VALUE[3]";`). Steht das Token dagegen bare im HTML-Text (z. B. `<div>REX_VALUE[id=1 output=html]</div>` im Mehrspalter-Modul) oder wird sogar als dynamischer Tag-Name verwendet (`<REX_VALUE[2] class="...">` im Überschriften-Modul H2-H6), landeten sichtbare Anführungszeichen/Escape-Backslashes im gerenderten HTML bzw. das Tag wurde komplett ungültig (`<'h2' ...>`). `injectValues()` erkennt jetzt, ob das Token bereits von Anführungszeichen umschlossen war, und setzt den Rohwert nur dann ungequotet ein, wenn keine Anführungszeichen vorhanden waren. Betroffen: Module „Mehrspalter/Editor" und „Überschriften H2-H6"

## [2.1.1] — 2026-07-01

### Fixes
- **Eigenes GridBuilder-Modul erschien in der Modul-Auswahlliste**: Beim Einbetten eines Moduls in eine Zelle (`module/input.php`) wurde das GridBuilder-Modul selbst fälschlich mit ausgewählt, da der Selbst-Ausschluss über einen Namens-Abgleich (`name NOT LIKE '%tw-gridbuilder%'`) erfolgte — abhängig vom exakten Modulnamen in der Backend-Instanz. Umgestellt auf einen dedizierten Marker-Kommentar (`/* tw_gridblock selbst - NICHT LÖSCHEN, ... */`) direkt im Input-Code des GridBuilder-Moduls, der instanzunabhängig per SQL ausgeschlossen wird
- **`REX_VALUE[id=n output=html]`-Syntax wurde bei eingebetteten Modulen nicht ersetzt**: `Helper::injectValues()` erkannte nur `REX_VALUE[n]` und `REX_VALUE[id=n]`, nicht aber die reguläre REDAXO-Syntax mit Zusatzparametern (z. B. `output=html`), die bei normalen Nicht-mform-Modulen üblich ist. Dadurch blieb der Roh-Token in der gerenderten Ausgabe sichtbar statt durch den gespeicherten Wert ersetzt zu werden. Regex erweitert, um beliebige Zusatzparameter nach der ID zu tolerieren

## [2.1.0] — 2026-07-01

### Neu
- **Struktur-Klassen für Zeilen und Zellen**: Jede Zeile bekommt `twgb-row`, `twgb-row--cols-{n}` und `twgb-row--span-{a}-{b}-...` (Span-Verhältnis der Zellen, z.B. `twgb-row--span-4-8` bei 1/3+2/3). Jede Zelle bekommt `twgb-cell`, `twgb-cell--{i}-of-{n}` und `twgb-cell--span-{n}`. Ermöglicht gezieltes CSS-Targeting bestimmter Spaltenaufteilungen ohne manuelle Markierung im Backend. Details siehe README → „Struktur-Klassen (Zeilen & Zellen)"
- Rein additiv, keine Breaking Changes: bestehende Layout-Utility-Klassen (`grid-cols-12`, `col-span-{n}` etc.) bleiben unverändert

## [2.0.0] — 2026-07-01

### ⚠️ Breaking Change
- Addon wird als offizielles **FriendsOfREDAXO**-Addon geführt. Namespace geändert von `TwGridBuilder\*` zu `FriendsOfRedaxo\TwGridBuilder\*` (PSR-4, siehe `composer.json`)
- **Migration nötig:** Eigene Kopien von `module/output.php` (z.B. im Theme unter `theme/private/redaxo/modules/tw-gridbuilder [id]/`) müssen die Aufrufe `TwGridBuilder\Helper::…` auf `\FriendsOfRedaxo\TwGridBuilder\Helper::…` anpassen

### Sicherheit
- Verwaiste, öffentlich erreichbare Kopie von `TwGridBuilderApi.php` unter `assets/addons/tw_gridbuilder/` entfernt (totes PHP-File im Web-Root)

### Fixes
- **Fälschlich harte Abhängigkeiten entfernt**: `package.yml` verlangte `mform` und `focuspoint` als Pflicht-Pakete, obwohl der Code das nicht braucht. `mform` wird nirgends im Addon aufgerufen (nur potenziell von den in den Zellen platzierten Inhaltsmodulen). `focuspoint` wird in `module/output.php` bereits mit `class_exists(...)` abgesichert und fällt sauber auf `background-position: 50% 50%` zurück. Die harte Anforderung hat die Aktivierung von tw_gridbuilder in Projekten ohne diese Addons unnötig blockiert.

### Verbesserungen
- `package.yml`: Autor auf „Friends Of REDAXO" geändert, Supportpage auf GitHub-Repo, PHP-Mindestversion `>=8.1` ergänzt
- `composer.json` mit PSR-4-Autoload hinzugefügt
- `LICENSE` → `LICENSE.md` umbenannt (FOR-Konvention), Copyright auf Friends Of REDAXO umgestellt

### Doku
- README: Hinweis ergänzt, dass die Idee von [gridblock](https://github.com/iceman-fx/gridblock) inspiriert ist — TW GridBuilder benötigt dank mitgelieferter, fertig kompilierter CSS-Datei keinen eigenen Tailwind-Build-Prozess im Projekt
- README: fälschliche Angabe entfernt, dass Alpine.js im Frontend notwendig sei — tw_gridbuilder rendert reines HTML/CSS ohne JavaScript; Alpine/Tailwind sind nur relevant, falls einzelne Inhaltsmodule das voraussetzen
- README aktualisiert (Autor, Version, veraltete Angaben zu automatischer CSS-Injection entfernt)

## [1.2.0] — 2026-06-30

### Neu
- **Responsive Abstände**: Abstand oben/unten, Innen links/rechts (Zellen) und Spalten-Gap (Zeilen) sind jetzt pro Breakpoint einstellbar — Smartphone / Tablet / Desktop
- 3-Spalten-Slider-UI: alle Breakpoints auf einen Blick, kein Tab-Wechsel nötig
- `md:` und `lg:` Klassen vollständig in `tw-gridbuilder-grid.css` (pt/pb/px/gap 0–16)
- Neuer PHP-Helfer `pb_resp_class()` generiert responsive Klassen (`pt-3 md:pt-6 lg:pt-10`) — md/lg nur wenn abweichend (CSS-Kaskade)
- Migration: bestehende Daten erhalten md/lg automatisch denselben Wert wie die Basis — keine visuellen Änderungen

### Fixes
- `rex_api_exception`-Aufrufe mit falschem zweiten Parameter (`int` statt `Exception|null`) korrigiert (RexStan Level 5)

---

## [1.1.0] — 2026-06-30

### Sicherheit
- **Sicherheitsprüfung durchgeführt** (Input-Validierung, XSS, CSRF, API-Zugriffe): Keine kritischen Lücken gefunden
- Hinweis: CSS-`background-image`-URL aus Mediainamen wird ungequotet in Style-Attribut eingebettet — betrifft nur Backend-Admins mit Upload-Rechten; Empfehlung: `url("...")` mit escaped Filename verwenden

### Neu
- Modul-Input: Nur Module mit Kommentar `/* tw_gridblock kompatibel */` erscheinen in der Modulauswahl
- Modul-Input: `tw-gridbuilder`-Modul selbst wird aus der Liste ausgeschlossen
- Zellen-Einstellungen: Toggle-Switch für "Mobil umkehren" (statt nativer Checkbox)
- Kopiervorlagen für Input und Output unter `module/input.php` / `module/output.php` im Addon abgelegt
- `CHANGELOG.md` und `README.md` hinzugefügt

### Fixes
- **Tab-Wechsel verliert Formwerte**: `collectFromDom()` wird vor Wechsel zu "Einstellungen" aufgerufen; bei Rückkehr zu "Inhalt" wird das Formular neu geladen — Werte bleiben erhalten
- **Media-Picker (Zeilen-/Zellen-Einstellungen) speichert nicht**: `rex:selectMedia`-Event wird jetzt korrekt am Popup-Fenster gebunden (war fälschlich am Opener)
- **Bild nicht sichtbar in Collapsed-View**: CSS-Ausnahme für `.pb-cell-preview .form-horizontal img` (max-height: 120px)
- **REX_MEDIA-Token als Wert gespeichert** (Altdaten): Sanitize in `prefillForm` (JS) und `injectValues` (PHP) — Token werden zu leerem String bereinigt
- **Zell-/Zeilen-Hintergründe funktionieren nicht wenn Zeile Hintergrundfarbe hat**: Umstieg von `<img absolute -z-10>` auf `background-image` CSS-Property direkt am Element; Videos nutzen `.video-docker` wie gridblock
- **Stale Preview aus JSON wiederhergestellt**: `cell.preview` wird nicht mehr aus gespeichertem JSON geladen — immer frisch via API

### Verbesserungen
- **Breite des Inhalts = Standard** erzwingt jetzt immer `container`-Klasse, unabhängig von der Container-Einstellung der Zeile
- Range Slider: Label-Breite auf `165px` (fest, `white-space: nowrap`) — alle Slider gleich lang
- Backend collapsed-View: Bild-Thumbnail wird angezeigt (120px hoch)
- `onMounted`: alle Zellen mit Modulen laden Preview frisch via API beim Start
- Versionsnummer `@version 1.0.1` in Input und Output

### CSS / Assets
- `tw-gridbuilder-grid.css`: alle dynamisch generierten Klassen vollständig (pt/pb/px/gap 0–16, col-span 1–12)
- `tw-gridbuilder-grid.css`: `.video-docker` eingebaut (war nur im Theme definiert)
- `tw-gridbuilder-grid.css`: fehlende Werte ergänzt (gap-13/15, pt/pb-11/13/15, px-7/9/11–15)

---

## [1.0.0] — 2026-06-29

### Initial Release
- Flexibler Tailwind-Grid-Pagebuilder für REDAXO 5
- Zeilen mit bis zu 6 Spalten, frei konfigurierbar (1–12 Spalten-Span)
- Beliebige REDAXO-Module pro Zelle (Multi-Slot)
- Zeilen-Einstellungen: Container, Breite des Inhalts, Abstände, Gap, Hintergrund (Farbe/Bild/Video), Textausrichtung, Mobil umkehren
- Zellen-Einstellungen: Span, Abstände, Ausrichtung, Hintergrund (Farbe/Bild/Video), Abgerundet
- Drag & Drop für Zeilen und Zellen
- Spalten-Resize per Drag
- Backend collapsed-View mit Modul-Vorschau
- MForm-kompatible Modul-Formulare mit Namespace-Isolation
- CKEditor 5 Support
- Focuspoint-Integration für Hintergrundbilder
- Mehrere Instanzen pro Seite möglich
- CSRF-Schutz für AJAX-API

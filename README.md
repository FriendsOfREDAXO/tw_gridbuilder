# TW GridBuilder

Raster für REDAXO 6: Seiten aus Zeilen, Spalten und beliebigen Modulen bauen, direkt im Backend und mit Vorschau. Die Ausgabe verwendet Klassen von Tailwind CSS. Die Idee stammt von [gridblock](https://github.com/iceman-fx/gridblock), vielen Dank an die Entwickler.

> Diese Fassung ist eine Beta für REDAXO 6. Für REDAXO 5 gilt die Reihe 2.x.

## Voraussetzungen

- REDAXO 6, PHP 8.5
- Tailwind CSS 4 mit eigenem Build für die Website

Optional:

- [Focuspoint](https://github.com/FriendsOfREDAXO/focuspoint): Bildausschnitt für Hintergrundbilder
- [animate.css](https://animate.style) und [alpinejs-intersect-class](https://github.com/markmead/alpinejs-intersect-class): für Animationen. Ohne sie passiert nichts, es gibt aber auch keinen Fehler.

## Installation

```bash
composer require friendsofredaxo/tw_gridbuilder
php bin/console migrate
```

Danach das CSS in die Tailwind-Datei der Website aufnehmen, nach `@import "tailwindcss"`. Der Pfad gilt von der CSS-Datei aus:

```css
@import "tailwindcss";
@import "../vendor/friendsofredaxo/tw_gridbuilder/assets/tw-gridbuilder-grid.css";

@theme {
  --color-primary-500: #1f5fa8;
  --color-secondary-500: #2f7d5b;
}
```

Die Datei nennt Tailwind alle Klassen, die das Raster verwenden kann. Die Farben „Primärfarbe“ und „Sekundärfarbe“ kommen aus dem eigenen `@theme`.

Im Artikel steht jetzt das Modul **TW GridBuilder** zur Auswahl.

## Bedienung

1. **Zeile hinzufügen** und die Zahl der Spalten wählen. Daneben stehen gängige Aufteilungen.
2. Eine Spalte anklicken, ein Modul wählen und ausfüllen. In eine Spalte passen auch mehrere Module.
3. **Übernehmen und schließen**, danach den Block speichern. Erst dann ist die Änderung gespeichert.

| Aktion | So geht es |
|---|---|
| Zeile oder Spalte verschieben | Ziehen. Eine Spalte passt auch in eine andere Zeile. |
| Zeile offline schalten | Auge an der Zeile. Sie bleibt im Backend und verschwindet von der Website. |
| Breite ändern | Den Strich zwischen zwei Spalten ziehen oder in der Spalte unter „Einstellungen“ |
| Kopieren und einfügen | Knöpfe an der Zeile oder in der geöffneten Spalte, auch von Artikel zu Artikel im selben Browser |
| Abstände je Gerät | Bildschirm-Symbol neben dem Regler |
| Einstellungen zurücksetzen | Inhalte und Aufteilung bleiben dabei erhalten |

Ein Punkt neben einem Abschnitt zeigt, dass darin etwas eingestellt ist.

## Einstellungen

Das AddOn hat keine eigene Seite im Backend und läuft ohne Einstellungen. Wer etwas ändern möchte, trägt es in der Klasse `Project` ein:

```php
use FriendsOfRedaxo\TwGridBuilder\TwGridBuilderAddon;

public function boot(): void
{
    TwGridBuilderAddon::instance()->setConfig([
        'frontend_edit' => true,
        'modules' => ['text', 'image'],
        'spacing_mode' => 'fluid',
    ]);
}
```

| Schlüssel | Standard | Bedeutung |
|---|---|---|
| `frontend_edit` | `false` | Inhalte direkt auf der Website bearbeiten |
| `modules` | `[]` | Keys der Module, die zur Auswahl stehen. Leer heißt alle. Die Modulrechte der Benutzer gelten zusätzlich. |
| `spacing_mode` | `'classes'` | Verschiedene Abstände je Gerät: `'classes'` in festen Stufen (`pt-4 md:pt-8`), `'fluid'` stufenlos mit der Fensterbreite |
| `spacing_fluid_vw` | `'375,768,1280'` | Fensterbreiten für Smartphone, Tablet und Desktop, nur für `fluid` |
| `spacing_step_rem` | `0.25` | Größe eines Schritts in rem, nur für `fluid` |

Die Werte bleiben gespeichert. Einen Eintrag zu löschen setzt ihn also nicht zurück, dafür muss der Standardwert gesetzt werden.

### Bearbeiten im Frontend

Wer im Backend angemeldet ist, sieht auf der Website den Knopf **Inhalte bearbeiten**. Danach geht es direkt auf der Seite weiter:

- **Text ändern:** in den Text klicken und tippen.
- **Spalten breiter oder schmaler machen:** den Griff zwischen zwei Spalten ziehen, oder ihn mit Tab auswählen und die Pfeiltasten benutzen. Die Breiten rasten in Zwölfteln ein.
- **Alles andere,** zum Beispiel Bilder und Links: auf das Bild oder den Stift klicken. Es öffnet sich das normale Formular des Moduls, die Seite ändert sich beim Tippen mit.

Gespeichert wird erst mit **Speichern** (auch Strg+S oder ⌘S). Hat inzwischen jemand anderes denselben Text geändert, wird nichts überschrieben, sondern es erscheint ein Hinweis. Neue Zeilen, die Reihenfolge und die Abstände bleiben dem Backend vorbehalten. Es gelten dieselben Rechte wie dort.

Formatierter Text lässt sich direkt auf der Seite bearbeiten, wenn das Modul das Feld `Editor` aus dem AddOn [`klxm/tiptap`](https://github.com/KLXM/tiptap) benutzt. Das AddOn ist freiwillig.

## Für Entwickler

### Module

Jedes Modul funktioniert ohne Anpassung im Raster. Eines ist zu beachten: Ein Modul im Raster ist kein eigener Block des Artikels. `$this->slice` ist dort der Block des Rasters und bei mehreren Modulen derselbe. Eindeutige IDs entstehen so:

```php
use FriendsOfRedaxo\TwGridBuilder\GridContext;

$context = GridContext::current(); // null, wenn das Modul nicht im Raster steht
$id = 'teaser-' . $this->slice->id . '-' . ($context->slotId ?? '');
```

`GridContext` kennt außerdem `slice`, `rowId` und `cellId`.

### Texte direkt auf der Seite

Dafür ist in den Modulen nichts vorzubereiten. Bearbeiten lassen sich die Felder `Text`, `Textarea` und `Editor`, wenn das Modul ihren Wert unverändert ausgibt: Text mit `escape()`, mehrzeiligen Text auch mit `nl2br()`. Was ein Modul kürzt, umwandelt oder in ein Attribut schreibt, wird im Formular geändert. Das gilt auch für leere Felder und für Einträge in Listen.

Beim Bearbeiten steht um jeden Text ein zusätzliches Element (`<span data-twgb-text>` oder `<div data-twgb-text>`). Besucher bekommen es nie. Um die Stellen zu finden, wird `output()` dann ein zweites Mal aufgerufen. Ein Modul, das dabei etwas sammelt, zum Beispiel für ein Inhaltsverzeichnis, sammelt beim Bearbeiten also doppelt.

### Rechte

Module, die ein Benutzer nicht bearbeiten darf, kann er im Raster weder ändern noch löschen. REDAXO prüft beim Löschen oder Verschieben des ganzen Blocks aber nur das Recht am Modul „TW GridBuilder“.

### Klassen in der Ausgabe

| Klasse | Bedeutung |
|---|---|
| `twgb-row`, `twgb-row--cols-2`, `twgb-row--span-4-8` | Zeile, Zahl der Spalten, Aufteilung |
| `twgb-cell`, `twgb-cell--1-of-2`, `twgb-cell--span-4` | Spalte, Position, Breite |

Unter 768 Pixel stehen die Spalten untereinander. Je Zeile lässt sich das auf 1024 oder 1280 Pixel anheben.

### Schrift und Links auf farbigem Grund

Über „Schrift und Links“ bekommen Zeilen und Spalten das Attribut `data-surface` mit einem der Werte `base`, `alt`, `inverse`, `primary` oder `secondary`. Die Farben dazu legt das CSS der Website fest, zum Beispiel:

```css
[data-surface="base"], [data-surface="alt"] { color: #1c1c1c; }
[data-surface="inverse"], [data-surface="primary"], [data-surface="secondary"] { color: #fff; }
[data-surface] a { color: inherit; text-decoration: underline; }
```

Ohne solche Regeln hat das Attribut keine Wirkung.

### Gespeicherte Daten

Das Layout liegt als JSON unter `layout` in den Daten des Blocks:

```json
{"layout": {"rows": [{"id": "…", "container": "standard", "cells": [
  {"id": "…", "span": 6, "modules": [{"id": "…", "module": "text", "values": {"headline": "…"}}]}
]}]}}
```

`module` ist der Key des Moduls, `values` enthält seine Werte nach Speicher-Key.

### Editor ändern

Die Quellen liegen in `tools/`. `assets/tw-gridbuilder.js` wird daraus gebaut:

```bash
cd tools && npm install && npm run build
```

## Lizenz

MIT, siehe [LICENSE.md](LICENSE.md). Fehler und Wünsche: [GitHub](https://github.com/FriendsOfREDAXO/tw_gridbuilder/issues).

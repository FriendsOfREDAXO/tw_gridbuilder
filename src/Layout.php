<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use function count;
use function in_array;
use function is_array;
use function is_scalar;
use function is_string;

/**
 * Aufbau des gespeicherten Layouts: Zeilen → Zellen → Module.
 *
 * Die Schlüssel der Zeilen und Zellen sind dieselben wie in der REDAXO-5-Fassung. Nur die Module heißen anders:
 * `module` (Modul-Key) statt `module_id`, und `values` enthält die Werte der Modulfelder nach ihrem Speicher-Key.
 *
 * @phpstan-type Slot array{id: string, module: string, values: array<string, mixed>, raw?: string}
 * @phpstan-type Cell array<string, mixed>&array{id: string, span: int, modules: list<Slot>}
 * @phpstan-type Row array<string, mixed>&array{id: string, cells: list<Cell>}
 */
final class Layout
{
    public const array SURFACES = ['base', 'alt', 'inverse', 'primary', 'secondary'];

    /** Abstände mit Standardwert; je Feld gibt es zusätzlich `…_md` und `…_lg`. */
    public const array ROW_SPACING = ['py_top' => '3', 'py_bottom' => '3', 'gap' => '4', 'mt' => '0', 'mb' => '0', 'mx' => '0'];
    public const array CELL_SPACING = ['py_top' => '0', 'py_bottom' => '0', 'px' => '0', 'mt' => '0', 'mb' => '0', 'mx' => '0'];

    private const int SPACING_MAX = 64;

    private const array SHARED_TEXT = [
        'bg' => '', 'bg_image' => '', 'bg_video' => '', 'surface' => '', 'text_align' => '', 'custom_class' => '',
        'anim' => '', 'anim_delay' => '', 'anim_duration' => '', 'link' => '', 'link_label' => '',
    ];
    private const array ROW_TEXT = self::SHARED_TEXT + ['container' => 'standard', 'content_width' => 'standard', 'align_v' => ''];
    private const array CELL_TEXT = self::SHARED_TEXT + ['align' => 'start'];
    private const array ROW_FLAGS = ['mobile_reverse', 'skip_md', 'skip_lg', 'shadow_hover', 'divider', 'offline'];
    private const array CELL_FLAGS = ['shadow_hover'];

    private function __construct() {}

    /**
     * Bringt gespeicherte oder abgesendete Daten in die vollständige Form: Fehlendes bekommt den Standardwert,
     * Unbekanntes fällt weg.
     *
     * @return array{rows: list<Row>}
     */
    public static function normalize(mixed $data): array
    {
        $rows = [];
        foreach (self::list($data, 'rows') as $row) {
            $cells = [];
            foreach (self::list($row, 'cells') as $cell) {
                $slots = [];
                foreach (self::list($cell, 'modules') as $slot) {
                    if ('' === $key = self::text($slot, 'module')) {
                        continue;
                    }
                    $clean = ['id' => self::id($slot), 'module' => $key, 'values' => is_array($slot['values'] ?? null) ? $slot['values'] : []];
                    if (is_string($slot['raw'] ?? null)) {
                        $clean['raw'] = $slot['raw'];
                    }
                    $slots[] = $clean;
                }
                $cells[] = [
                    'id' => self::id($cell),
                    'span' => max(1, min(12, (int) self::text($cell, 'span', '12'))),
                    ...self::settings($cell, self::CELL_TEXT, self::CELL_SPACING, self::CELL_FLAGS),
                    'modules' => $slots,
                ];
            }
            $rows[] = [
                'id' => self::id($row),
                ...self::settings($row, self::ROW_TEXT, self::ROW_SPACING, self::ROW_FLAGS),
                'cells' => $cells,
            ];
        }

        return ['rows' => $rows];
    }

    /**
     * Ruft die Funktion für jedes Modul auf und übernimmt, was sie zurückgibt.
     *
     * @param array{rows: list<Row>} $layout
     * @param callable(Slot, int, int): Slot $map bekommt Modul, Zeilen- und Spaltennummer (ab 1)
     * @return array{rows: list<Row>}
     */
    public static function mapSlots(array $layout, callable $map): array
    {
        foreach ($layout['rows'] as $r => $row) {
            foreach ($row['cells'] as $c => $cell) {
                foreach ($cell['modules'] as $s => $slot) {
                    $layout['rows'][$r]['cells'][$c]['modules'][$s] = $map($slot, $r + 1, $c + 1);
                }
            }
        }

        return $layout;
    }

    /**
     * @param array{rows: list<Row>} $layout
     * @return array<string, Slot> nach ID
     */
    public static function slots(array $layout): array
    {
        $slots = [];
        self::mapSlots($layout, static function (array $slot) use (&$slots): array {
            return $slots[$slot['id']] = $slot;
        });

        return $slots;
    }

    /**
     * Sucht ein Modul über die IDs von Zelle und Modul.
     *
     * @param array{rows: list<Row>} $layout
     * @return array{int, int, int}|null Positionen von Zeile, Zelle und Modul
     */
    public static function find(array $layout, string $cellId, string $slotId): ?array
    {
        foreach ($layout['rows'] as $r => $row) {
            foreach ($row['cells'] as $c => $cell) {
                if ($cell['id'] !== $cellId) {
                    continue;
                }
                foreach ($cell['modules'] as $s => $slot) {
                    if ($slot['id'] === $slotId) {
                        return [$r, $c, $s];
                    }
                }
            }
        }

        return null;
    }

    /**
     * @param array<array-key, mixed> $item
     * @param array<string, string> $texts
     * @param array<string, string> $spacings
     * @param list<string> $flags
     * @return array<string, string|bool>
     */
    private static function settings(array $item, array $texts, array $spacings, array $flags): array
    {
        $settings = [];
        foreach ($texts as $key => $default) {
            $settings[$key] = self::text($item, $key, $default);
        }
        // landet als class="…" im Markup: nur Zeichen, die in Klassennamen vorkommen
        $settings['custom_class'] = trim((string) preg_replace('/[^a-zA-Z0-9\s\-_:]/', '', $settings['custom_class']));
        if (!in_array($settings['surface'], self::SURFACES, true)) {
            $settings['surface'] = '';
        }

        foreach ($spacings as $key => $default) {
            // fehlt ein Wert, gilt der des kleineren Geräts
            foreach ([$key, $key . '_md', $key . '_lg'] as $name) {
                $default = (string) max(0, min(self::SPACING_MAX, (int) self::text($item, $name, $default)));
                $settings[$name] = $default;
            }
        }

        foreach (['tl', 'tr', 'bl', 'br'] as $corner) {
            // bis REDAXO 5 / 2.x gab es zuerst nur „rounded“ für alle Ecken
            $radius = (int) self::text($item, 'radius_' . $corner, empty($item['rounded']) ? '0' : '4');
            $settings['radius_' . $corner] = (string) max(0, min(9, $radius));
        }

        foreach ($flags as $key) {
            $settings[$key] = !empty($item[$key]);
        }

        return $settings;
    }

    /** @param array<array-key, mixed> $item */
    private static function text(array $item, string $key, string $default = ''): string
    {
        $value = $item[$key] ?? '';

        return is_scalar($value) && '' !== (string) $value ? (string) $value : $default;
    }

    /** @param array<array-key, mixed> $item */
    private static function id(array $item): string
    {
        $id = self::text($item, 'id');

        return preg_match('/^[a-zA-Z0-9_-]{1,40}$/', $id) ? $id : bin2hex(random_bytes(4));
    }

    /** @return list<array<array-key, mixed>> */
    private static function list(mixed $item, string $key): array
    {
        $list = is_array($item) ? $item[$key] ?? null : null;

        return is_array($list) && count($list) ? array_values(array_filter($list, is_array(...))) : [];
    }
}

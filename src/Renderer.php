<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use FriendsOfRedaxo\Focuspoint\Focuspoint;
use Redaxo\Core\Content\Article;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Content\Exception\ArticleNotFoundException;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Core;
use Redaxo\Core\Filesystem\Url;
use Redaxo\Core\Translation\I18n;

use function count;
use function in_array;
use function Redaxo\Core\View\escape;

/** Ausgabe des Layouts: das Raster im Frontend und die Übersicht im Backend. */
final class Renderer
{
    private const array RADIUS = ['', 'xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl', '4xl', 'full'];

    /** CSS-Eigenschaft zur Tailwind-Klasse, für fließende Abstände */
    private const array PROPERTIES = [
        'pt-' => 'padding-top', 'pb-' => 'padding-bottom', 'px-' => 'padding-inline',
        'mt-' => 'margin-top', 'mb-' => 'margin-bottom', 'mx-' => 'margin-inline', 'gap-' => 'gap',
    ];

    /** Namen in der Übersicht, wie sie auch der Editor zeigt */
    private const array LABELS = [
        'bg-white' => 'Weiß', 'bg-black' => 'Schwarz', 'bg-primary-500' => 'Primärfarbe', 'bg-secondary-500' => 'Sekundärfarbe',
        'bg-neutral-200' => 'Neutral 200', 'bg-neutral-100' => 'Neutral 100', 'bg-neutral-50' => 'Neutral 50',
        'base' => 'Für hellen Grund', 'alt' => 'Für abgesetzten Grund', 'inverse' => 'Für dunklen Grund',
        'primary' => 'Für die Primärfarbe', 'secondary' => 'Für die Sekundärfarbe',
    ];

    private function __construct() {}

    /**
     * @param array{rows: list<array<string, mixed>>} $layout
     * @throws ArticleNotFoundException
     */
    public static function render(array $layout, ArticleSlice $slice): string
    {
        $html = '';
        foreach (Layout::normalize($layout)['rows'] as $row) {
            if (!$row['offline']) {
                $html .= self::row($row, $slice);
            }
        }

        return $html;
    }

    /** @param array<string, mixed> $row */
    private static function row(array $row, ArticleSlice $slice): string
    {
        $full = 'full' === $row['container'];
        $styles = [];
        $section = [
            'pb-section',
            $full ? $row['bg'] : '',
            $row['text_align'],
            self::spacing($row, 'py_top', 'pt-', $styles, true),
            self::spacing($row, 'py_bottom', 'pb-', $styles, true),
            self::spacing($row, 'mt', 'mt-', $styles),
            self::spacing($row, 'mb', 'mb-', $styles),
            self::spacing($row, 'mx', 'mx-', $styles),
            $full && '' !== $row['bg_video'] ? 'relative z-10' : '',
        ];

        $link = self::link($row);
        $container = [
            $full && 'full' === $row['content_width'] ? 'w-full px-4' : 'container mx-auto px-4',
            $full ? '' : $row['bg'],
            !$full && '' !== $row['bg_video'] ? 'relative z-10' : '',
            ...self::look($row),
            '' === $link ? '' : 'block',
            $row['custom_class'],
        ];

        $spans = array_column($row['cells'], 'span');
        $gap = [];
        $grid = [
            'grid grid-cols-12',
            self::spacing($row, 'gap', 'gap-', $gap, true),
            $row['align_v'],
            $row['mobile_reverse'] ? 'pb-mobile-reverse' : '',
            $row['divider'] ? 'divide-y divide-black/50 md:divide-y-0 md:divide-x' : '',
            // „bei 1024 px nicht umbrechen“ allein ändert die Spalten nicht, die gibt es dann schon ab 768 px
            $row['skip_md'] ? ($row['skip_lg'] ? 'twgb-row--stack-until-xl' : 'twgb-row--stack-until-lg') : '',
            'twgb-row',
            $spans ? 'twgb-row--cols-' . count($spans) : '',
            $spans ? 'twgb-row--span-' . implode('-', $spans) : '',
        ];

        $cells = '';
        foreach ($row['cells'] as $index => $cell) {
            $cells .= self::cell($cell, $index + 1, count($spans), '' !== $link, $row['id'], $slice);
        }

        $tag = '' === $link ? 'div' : 'a';
        // Farbkontext und Hintergrund liegen auf demselben Element: bei voller Breite außen, sonst auf dem Container
        $background = self::surface($row);
        $image = self::image($row['bg_image']);

        return '<section class="' . self::classes($section) . '"' . ($full ? $background : '') . self::style([$full ? $image : '', ...$styles]) . '>'
            . ($full ? self::video($row['bg_video']) : '')
            . '<' . $tag . ' class="' . self::classes($container) . '"' . self::href($link) . ($full ? '' : $background . self::style([$image])) . self::animation($row) . '>'
            . ($full ? '' : self::video($row['bg_video']))
            . '<div class="' . self::classes($grid) . '"' . self::style($gap) . FrontendEditing::rowAttributes($slice, $row['id'], $spans) . '>' . $cells . '</div>'
            . '</' . $tag . '></section>';
    }

    /** @param array<string, mixed> $cell */
    private static function cell(array $cell, int $number, int $count, bool $linked, string $rowId, ArticleSlice $slice): string
    {
        // verschachtelte Links sind ungültig: Ist die Zeile verlinkt, zählt nur sie
        $link = $linked ? '' : self::link($cell);
        $styles = [];
        $classes = [
            'col-span-' . $cell['span'],
            self::spacing($cell, 'py_top', 'pt-', $styles),
            self::spacing($cell, 'py_bottom', 'pb-', $styles),
            self::spacing($cell, 'px', 'px-', $styles),
            self::spacing($cell, 'mt', 'mt-', $styles),
            self::spacing($cell, 'mb', 'mb-', $styles),
            self::spacing($cell, 'mx', 'mx-', $styles),
            in_array($cell['align'], ['center', 'end'], true) ? 'flex flex-col justify-' . $cell['align'] : '',
            $cell['text_align'],
            ...self::look($cell),
            $cell['bg'],
            '' === $cell['bg_video'] ? '' : 'relative z-10',
            $cell['custom_class'],
            'twgb-cell',
            'twgb-cell--' . $number . '-of-' . $count,
            'twgb-cell--span-' . $cell['span'],
        ];

        $blocks = '';
        foreach ($cell['modules'] as $slot) {
            $blocks .= FrontendEditing::wrap(Blocks::render($slot, $slice, $rowId, $cell['id']), $slice, $rowId, $cell['id'], $slot);
        }

        $tag = '' === $link ? 'div' : 'a';

        return '<' . $tag . ' class="' . self::classes($classes) . '"' . self::href($link) . self::surface($cell)
            . self::style([self::image($cell['bg_image']), ...$styles]) . self::animation($cell) . '>'
            . self::video($cell['bg_video']) . $blocks . '</' . $tag . '>';
    }

    /**
     * Klassen eines Abstands für alle Geräte; bei fließenden Abständen stattdessen eine CSS-Deklaration in `$styles`.
     *
     * @param array<string, mixed> $item
     * @param list<string> $styles
     */
    private static function spacing(array $item, string $key, string $prefix, array &$styles, bool $always = false): string
    {
        [$base, $md, $lg] = [(int) $item[$key], (int) $item[$key . '_md'], (int) $item[$key . '_lg']];
        if (!$always && 0 === $base && 0 === $md && 0 === $lg) {
            return '';
        }
        if (($base !== $md || $md !== $lg) && Spacing::isFluid()) {
            $styles[] = self::PROPERTIES[$prefix] . ':' . Spacing::fluid($base, $md, $lg);

            return '';
        }

        return $prefix . $base . ($md === $base ? '' : ' md:' . $prefix . $md) . ($lg === $md ? '' : ' lg:' . $prefix . $lg);
    }

    /**
     * Ecken und Schatten.
     *
     * @param array<string, mixed> $item
     * @return list<string>
     */
    private static function look(array $item): array
    {
        $radius = self::radius($item);

        return [
            $radius,
            '' !== $radius && ('' !== $item['bg_image'] || '' !== $item['bg_video']) ? 'overflow-hidden' : '',
            $item['shadow_hover'] ? 'hover:shadow-xl transition-shadow duration-300' : '',
        ];
    }

    /** @param array<string, mixed> $item */
    private static function radius(array $item): string
    {
        $classes = [];
        foreach (['tl', 'tr', 'bl', 'br'] as $corner) {
            $size = self::RADIUS[(int) $item['radius_' . $corner]];
            if ('' !== $size) {
                $classes[] = 'rounded-' . $corner . '-' . $size;
            }
        }

        return implode(' ', $classes);
    }

    /** Url liefert im Frontend Adressen relativ zur Startseite; auf Unterseiten führen sie ins Leere. */
    public static function absolute(string $url): string
    {
        // auf der Konsole gibt es keine Startseite, und im Backend stimmen die Adressen
        if (!Core::isFrontend() || preg_match('#^(?:/|[a-z][a-z0-9+.-]*:)#i', $url)) {
            return $url;
        }

        return ((string) parse_url(Url::absoluteBase(), PHP_URL_PATH) ?: '/') . preg_replace('#^(?:\./)+#', '', $url);
    }

    /** @param array<string, mixed> $item */
    private static function surface(array $item): string
    {
        return '' === $item['surface'] ? '' : ' data-surface="' . $item['surface'] . '"';
    }

    /**
     * Attribute für die Animation beim Sichtbarwerden; braucht animate.css und das Alpine-Plugin intersect-class.
     *
     * @param array<string, mixed> $item
     */
    private static function animation(array $item): string
    {
        if (!preg_match('/^animate__[A-Za-z]+$/', $item['anim'])) {
            return '';
        }
        $classes = ['animate__animated', $item['anim']];
        if (preg_match('/^[1-5]$/', $item['anim_delay'])) {
            $classes[] = 'animate__delay-' . $item['anim_delay'] . 's';
        }
        if (in_array($item['anim_duration'], ['animate__slow', 'animate__slower', 'animate__fast', 'animate__faster'], true)) {
            $classes[] = $item['anim_duration'];
        }

        return ' x-data x-intersect-class.once="' . escape(implode(' ', $classes)) . '"';
    }

    /**
     * Adresse des verlinkten Artikels; leer ohne Link und wenn es den Artikel nicht mehr gibt.
     *
     * @param array<string, mixed> $item
     */
    private static function link(array $item): string
    {
        $id = preg_match('#^(?:redaxo://)?(\d+)#', $item['link'], $match) ? (int) $match[1] : 0;

        return $id > 0 && null !== Article::get($id) ? Url::article($id) : '';
    }

    private static function href(string $link): string
    {
        return '' === $link ? '' : ' href="' . escape($link) . '"';
    }

    private static function image(string $file): string
    {
        if ('' === $file) {
            return '';
        }
        $position = class_exists(Focuspoint::class) ? Focuspoint::forMedia($file)?->cssPosition() : null;
        // ein Dateiname darf die CSS-Angabe nicht beenden können
        $url = strtr(self::absolute(Url::media($file)), ["'" => '%27', '(' => '%28', ')' => '%29', '\\' => '%5C', ' ' => '%20']);

        return "background-image:url('" . $url . "');background-size:cover;background-position:" . ($position ?? '50% 50%');
    }

    private static function video(string $file): string
    {
        return '' === $file ? '' : '<div class="video-docker"><video src="' . escape(self::absolute(Url::media($file))) . '" autoplay muted loop playsinline></video></div>';
    }

    /** @param list<string> $classes */
    private static function classes(array $classes): string
    {
        return escape(implode(' ', array_filter($classes, static fn (string $class): bool => '' !== $class)));
    }

    /** @param list<string> $declarations */
    private static function style(array $declarations): string
    {
        $css = implode(';', array_filter($declarations, static fn (string $item): bool => '' !== $item));

        return '' === $css ? '' : ' style="' . escape($css) . '"';
    }

    // ── Übersicht im Backend ────────────────────────────────────────────────

    /** @param array{rows: list<array<string, mixed>>} $layout */
    public static function overview(array $layout, ArticleSlice $slice): string
    {
        $rows = Layout::normalize($layout)['rows'];
        if (!$rows) {
            return '<p class="twgb-note">' . I18n::msg('tw_gridbuilder_empty') . '</p>';
        }

        $html = '';
        foreach ($rows as $number => $row) {
            $count = count($row['cells']);
            $html .= '<section class="twgb-view-row' . ($row['offline'] ? ' twgb-offline' : '') . '"><header class="twgb-view-head"><strong>' . I18n::msg('tw_gridbuilder_row', $number + 1) . '</strong>'
                . '<span class="twgb-muted">' . I18n::msg(1 === $count ? 'tw_gridbuilder_column' : 'tw_gridbuilder_columns', $count) . '</span>' . self::tags($row) . '</header><div class="twgb-view-cells">';
            foreach ($row['cells'] as $cell) {
                $html .= '<div class="twgb-view-cell" data-span="' . $cell['span'] . '"><div class="twgb-view-meta"><span class="twgb-muted">' . $cell['span'] . '/12</span>' . self::tags($cell) . '</div>';
                foreach ($cell['modules'] as $slot) {
                    $class = Module::getClass($slot['module']);
                    $html .= '<div class="twgb-view-block"><div class="twgb-view-name">' . escape(null === $class ? $slot['module'] : $class::name()) . '</div>'
                        . (null === $class ? '<p class="twgb-note">' . I18n::msg('tw_gridbuilder_module_missing', $slot['module']) . '</p>' : Blocks::render($slot, $slice, $row['id'], $cell['id'])) . '</div>';
                }
                $html .= ($cell['modules'] ? '' : '<p class="twgb-muted">' . I18n::msg('tw_gridbuilder_cell_empty') . '</p>') . '</div>';
            }
            $html .= '</div></section>';
        }

        return '<div class="twgb-view">' . $html . '</div>';
    }

    /**
     * Kurze Hinweise auf alles, was vom Standard abweicht.
     *
     * @param array<string, mixed> $item
     */
    private static function tags(array $item): string
    {
        $isRow = isset($item['cells']);
        $tags = [];
        $add = static function (string $text, string $icon = '') use (&$tags): void {
            $tags[] = '<span class="twgb-tag">' . ('' === $icon ? '' : '<i class="rex-icon fa-solid fa-' . $icon . '" aria-hidden="true"></i> ') . escape($text) . '</span>';
        };

        if ($isRow && $item['offline']) {
            $add(I18n::rawMsg('status_offline'), 'eye-slash');
        }
        if ($isRow && 'full' === $item['container']) {
            $add('Volle Breite' . ('full' === $item['content_width'] ? ', Inhalt auch' : ''));
        }
        foreach (['bg' => 'fill-drip', 'surface' => 'circle-half-stroke', 'bg_image' => 'image', 'bg_video' => 'film'] as $key => $icon) {
            if ('' !== $item[$key]) {
                $add(self::LABELS[$item[$key]] ?? $item[$key], $icon);
            }
        }
        foreach ($isRow ? Layout::ROW_SPACING : Layout::CELL_SPACING as $key => $default) {
            $values = [$item[$key], $item[$key . '_md'], $item[$key . '_lg']];
            if ([$default, $default, $default] !== $values) {
                $add('Abstände');
                break;
            }
        }
        $align = $item['align'] ?? $item['align_v'];
        if (in_array($align, ['center', 'end', 'items-center', 'items-end'], true)) {
            $add(str_ends_with($align, 'center') ? 'Mitte' : 'Unten');
        }
        if ('' !== $item['text_align']) {
            $add('text-center' === $item['text_align'] ? 'Text zentriert' : 'Text rechts');
        }
        if ('' !== self::radius($item)) {
            $add('Ecken');
        }
        if ($item['shadow_hover']) {
            $add('Schatten');
        }
        if ($isRow && $item['mobile_reverse']) {
            $add('Reihenfolge umgekehrt', 'mobile-screen');
        }
        if ($isRow && $item['skip_md']) {
            $add('Spalten erst ab ' . ($item['skip_lg'] ? '1280' : '1024') . ' px', 'table-columns');
        }
        if ($isRow && $item['divider']) {
            $add('Trennlinie');
        }
        if ('' !== $item['custom_class']) {
            $add('.' . $item['custom_class']);
        }
        if ('' !== $item['anim']) {
            $add('Animation', 'wand-magic-sparkles');
        }
        if ('' !== $item['link']) {
            $add($item['link_label'] ?: 'Artikel ' . $item['link'], 'link');
        }

        return implode('', $tags);
    }
}

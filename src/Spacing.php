<?php

namespace FriendsOfRedaxo\TwGridBuilder;

/**
 * Fließende Abstände: Der Wert wächst stufenlos von Smartphone über Tablet bis Desktop, statt an festen Breiten zu
 * springen. Das geht ohne Tailwind-Kompilieren, weil die Angabe als CSS im Markup steht.
 */
final class Spacing
{
    private const string WIDTHS = '375,768,1280';
    private const float STEP = 0.25;

    private function __construct() {}

    public static function isFluid(): bool
    {
        return 'fluid' === TwGridBuilderAddon::instance()->getConfig('spacing_mode');
    }

    /** CSS-Länge für die drei Werte (in Tailwind-Schritten) */
    public static function fluid(int $base, int $md, int $lg): string
    {
        $addon = TwGridBuilderAddon::instance();
        $step = (float) $addon->getConfig('spacing_step_rem', self::STEP);
        $step = $step > 0 ? $step : self::STEP;
        $widths = (string) $addon->getConfig('spacing_fluid_vw', self::WIDTHS);
        $widths = self::isValid($widths) ? $widths : self::WIDTHS;

        [$a, $b, $c] = array_map(static fn (int $value): float => $value * $step, [$base, $md, $lg]);
        [$small, $medium, $large] = array_map(static fn (string $px): float => (int) $px / 16, explode(',', $widths));

        $first = $a === $b ? self::number($a) . 'rem' : self::clamp($a, $b, $small, $medium, $a);
        if ($b === $c) {
            return $first;
        }

        return 'calc(' . $first . ' + ' . self::clamp(0, $c - $b, $medium, $large, null) . ')';
    }

    /** Verlauf von `$from` nach `$to` zwischen zwei Fensterbreiten (alles in rem) */
    private static function clamp(float $from, float $to, float $start, float $end, ?float $offset): string
    {
        return 'clamp(' . self::number(min($from, $to)) . 'rem, ' . (null === $offset ? '' : self::number($offset) . 'rem + ')
            . self::number($to - $from) . ' * ((100vw - ' . self::number($start) . 'rem) / ' . self::number($end - $start) . '), '
            . self::number(max($from, $to)) . 'rem)';
    }

    private static function number(float $value): string
    {
        $number = rtrim(rtrim(number_format($value, 4, '.', ''), '0'), '.');

        return '' === $number || '-0' === $number ? '0' : $number;
    }

    /** Drei aufsteigende Breiten in Pixel */
    private static function isValid(string $widths): bool
    {
        return preg_match('/^\s*(\d{2,5})\s*,\s*(\d{2,5})\s*,\s*(\d{2,5})\s*$/', $widths, $match) && 0 < (int) $match[1] && (int) $match[1] < (int) $match[2] && (int) $match[2] < (int) $match[3];
    }
}

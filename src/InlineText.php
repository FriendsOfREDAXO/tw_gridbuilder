<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use Klxm\Tiptap\Field\Editor;
use Klxm\Tiptap\Tiptap;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Form\Field\Text;
use Redaxo\Core\Form\Field\Textarea;
use Redaxo\Core\Form\Form;
use Redaxo\Core\Form\FormSchema;
use Redaxo\Core\View\HtmlAttributes;
use ReflectionMethod;
use Throwable;

use function count;
use function in_array;
use function is_string;
use function strlen;

/**
 * Texte eines Moduls direkt auf der Seite bearbeiten.
 *
 * Das Modul wird dafür ein zweites Mal ausgegeben, diesmal mit unsichtbaren Zeichen vor und hinter jedem Text. So
 * zeigt die Ausgabe, wo ein Wert unverändert steht, und das Modul muss dafür nichts wissen. Was das Modul kürzt,
 * umwandelt oder in ein Attribut schreibt, bleibt dem Formular überlassen.
 *
 * Verfahren und Teile des Codes stammen aus dem AddOn „fluid“ (Klxm\Fluid\ModuleInline),
 * Copyright (c) 2026 KLXM Crossmedia GmbH and contributors, MIT-Lizenz, siehe LICENSE.md.
 *
 * @internal
 */
final class InlineText
{
    /** Zeichen aus dem privaten Unicode-Bereich: Ende eines Werts, Anfang des Felds n ist FIRST + n */
    private const string END = "\u{E0FF}";
    private const int FIRST = 0xE100;
    private const int MAX = 0xFF;

    private const array VOID = ['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr'];

    /** Darin lässt sich Text nicht sinnvoll anklicken und tippen */
    private const string RAW = 'script|style|textarea|title|option|select|button|template|summary|label';

    /** @var array<string, array<string, mixed>> Einstellungen der Texteditoren auf dieser Seite, nach Profil */
    private static array $profiles = [];

    private function __construct() {}

    /** @return array<string, array<string, mixed>> */
    public static function profiles(): array
    {
        return self::$profiles;
    }

    /**
     * Felder, die sich auf der Seite bearbeiten lassen.
     *
     * @return list<string>
     */
    public static function fields(Module $module): array
    {
        $names = [];
        foreach (FormSchema::of($module::class)->fields as $name => $definition) {
            if ('string' === $definition->type->name && in_array($definition->field::class, [Text::class, Textarea::class, Editor::class], true)) {
                $names[] = (string) $name;
            }
        }

        // Ein eigenes Formular kann Felder weglassen oder sperren. Das gilt dann auch auf der Seite.
        if ($names && Module::class !== new ReflectionMethod($module, 'input')->getDeclaringClass()->name) {
            $html = $module->input(Blocks::form($module));
            $names = array_values(array_filter($names, static function (string $name) use ($html): bool {
                $attribute = preg_quote(' name="' . Blocks::FORM_NAME . '[' . $name . ']"', '~');

                return 1 === preg_match('~<[^<>]*' . $attribute . '[^<>]*>~', $html, $tag) && !preg_match('~\s(?:disabled|readonly)\b~', $tag[0]);
            }));
        }

        return array_slice($names, 0, self::MAX);
    }

    /** Fassung eines gespeicherten Werts; ändert sie sich, hat inzwischen jemand anderes gespeichert. */
    public static function version(string $value): string
    {
        return substr(hash('sha256', $value), 0, 16);
    }

    /**
     * Die Ausgabe mit bearbeitbaren Texten; unverändert, wenn das nicht geht.
     *
     * @param string $output normale Ausgabe des Moduls
     * @param array{id: string, module: string, values: array<string, mixed>} $slot
     */
    public static function render(string $output, array $slot, ArticleSlice $slice, string $rowId, string $cellId): string
    {
        // die Zeichen dürfen nicht schon vorkommen, und ohne gültiges UTF-8 lässt sich nicht suchen
        if (1 !== preg_match('//u', $output) || preg_match('/[\x{E0FF}-\x{E1FF}]/u', $output)) {
            return $output;
        }
        try {
            return GridContext::run($slice, $rowId, $cellId, $slot['id'], static fn (): string => self::marked($output, $slot, $slice) ?? $output);
        } catch (Throwable) {
            // die Seite selbst soll daran nie scheitern
            return $output;
        }
    }

    /** @param array{id: string, module: string, values: array<string, mixed>} $slot */
    private static function marked(string $output, array $slot, ArticleSlice $slice): ?string
    {
        $module = Blocks::module($slot, $slice);
        if (null === $module) {
            return null;
        }

        $schema = FormSchema::of($module::class);
        $texts = [];
        foreach (self::fields($module) as $i => $name) {
            $definition = $schema->fields[$name];
            $value = $definition->isInitialized($module) ? $definition->getValue($module) : null;
            if (!is_string($value) || '' === trim($value) || preg_match('/[\x{E0FF}-\x{E1FF}]/u', $value)) {
                continue;
            }
            $definition->setValue($module, mb_chr(self::FIRST + $i) . $value . self::END);
            $field = $definition->field;
            $texts[$i] = [$name, $value, match (true) {
                $field instanceof Editor => 'rich',
                $field instanceof Textarea => 'lines',
                default => 'plain',
            }, $field instanceof Editor ? $field->profile : null];
        }
        if (!$texts) {
            return null;
        }

        $html = self::align($module->output(), $output);

        return null === $html ? null : self::resolve($html, $texts);
    }

    /**
     * Die markierte Ausgabe, wenn sie sonst der normalen gleicht. Fehlen darf ein zusammenhängendes Stück, zum
     * Beispiel ein `<style>`, das ein Modul nur einmal je Seite ausgibt; es wird wieder eingesetzt.
     */
    private static function align(string $marked, string $output): ?string
    {
        $plain = (string) preg_replace('/[\x{E0FF}-\x{E1FF}]/u', '', $marked);
        if ($plain === $output) {
            return $marked;
        }
        $missing = strlen($output) - strlen($plain);
        // kodierte Zeichen (JSON, Adressen) würden die Positionen verschieben
        if ('' === $plain || $missing <= 0 || self::strip($plain) !== $plain) {
            return null;
        }
        $prefix = strspn($plain ^ $output, "\0");
        if (substr($plain, $prefix) !== substr($output, $prefix + $missing)) {
            return null;
        }

        // Position in der markierten Ausgabe: jedes Zeichen davor ist drei Bytes lang
        $at = $prefix;
        preg_match_all('/[\x{E0FF}-\x{E1FF}]/u', $marked, $marks, PREG_OFFSET_CAPTURE);
        foreach ($marks[0] as [, $offset]) {
            if ($offset >= $at) {
                break;
            }
            $at += 3;
        }

        return substr($marked, 0, $at) . substr($output, $prefix, $missing) . substr($marked, $at);
    }

    /**
     * Macht aus den Zeichen bearbeitbare Elemente, oder entfernt sie.
     *
     * @param array<int, array{string, string, string, ?string}> $texts Name, Wert, Art und Editor-Profil
     */
    private static function resolve(string $html, array $texts): string
    {
        return self::strip((string) preg_replace_callback('/([\x{E100}-\x{E1FF}])(.*?)\x{E0FF}/us', static function (array $match) use ($html, $texts): string {
            [$whole, $offset] = $match[0];
            $inner = $match[2][0];
            $text = $texts[mb_ord($match[1][0]) - self::FIRST] ?? null;
            // steckt ein weiterer Anfang darin, wurde ein Wert gekürzt
            if (null === $text || preg_match('/[\x{E0FF}-\x{E1FF}]/u', $inner) || self::isInTag($html, $offset) || self::isInRaw($html, $offset)) {
                return self::strip($whole);
            }

            [$name, $value, $mode, $profile] = $text;
            $attributes = ['data-twgb-text' => $name, 'data-twgb-mode' => $mode, 'data-twgb-version' => self::version($value)];

            if ('rich' === $mode) {
                // der Editor beginnt mit dem gespeicherten Wert; die Ausgabe darf abweichen, muss aber vollständig sein
                if (!self::isBalanced($inner)) {
                    return self::strip($whole);
                }
                $config = Tiptap::clientConfig(Tiptap::profile($profile));
                self::$profiles[$key = $profile ?? ''] = $config;

                return '<div ' . new HtmlAttributes($attributes + ['data-twgb-value' => $value, 'data-twgb-profile' => $key]) . '>' . $inner . '</div>';
            }

            // erlaubt sind nur die Umbrüche von nl2br(); anderes Markup heißt, das Modul hat den Wert verändert
            $plain = 'lines' === $mode ? (string) preg_replace('~<br\s*/?>(\r?\n)?~i', "\n", $inner) : $inner;
            if (str_contains($plain, '<') || self::newlines(html_entity_decode($plain, ENT_QUOTES | ENT_HTML5, 'UTF-8')) !== self::newlines($value)) {
                return self::strip($whole);
            }

            // der Zeilenumbruch hinter <br> zählte beim Lesen sonst doppelt
            return '<span ' . new HtmlAttributes($attributes) . '>' . preg_replace('~(<br\s*/?>)\r?\n~i', '$1', $inner) . '</span>';
        }, $html, flags: PREG_OFFSET_CAPTURE));
    }

    private static function newlines(string $text): string
    {
        return str_replace("\r\n", "\n", $text);
    }

    private static function isBalanced(string $html): bool
    {
        preg_match_all('~<(/?)([a-z][a-z0-9-]*)\b[^>]*>~i', $html, $tags, PREG_SET_ORDER);
        $open = [];
        foreach ($tags as [$tag, $close, $name]) {
            $name = strtolower($name);
            if (in_array($name, self::VOID, true) || str_ends_with($tag, '/>')) {
                continue;
            }
            if ('' === $close) {
                $open[] = $name;
            } elseif (array_pop($open) !== $name) {
                return false;
            }
        }

        return !$open;
    }

    private static function isInTag(string $html, int $offset): bool
    {
        $before = substr($html, 0, $offset);

        return (int) strrpos('>' . $before, '<') > (int) strrpos('>' . $before, '>');
    }

    private static function isInRaw(string $html, int $offset): bool
    {
        preg_match_all('~<(/?)(' . self::RAW . ')\b~i', substr($html, 0, $offset), $tags, PREG_SET_ORDER);

        return [] !== $tags && '' === $tags[count($tags) - 1][1];
    }

    /** Entfernt die Zeichen, auch in JSON (`\ue100`) und in Adressen (`%EE%84%80`) */
    private static function strip(string $html): string
    {
        return (string) preg_replace(['/[\x{E0FF}-\x{E1FF}]/u', '/\\\\u(?:e0ff|e1[0-9a-f]{2})/i', '/%EE%(?:83%BF|8[4-7]%[89AB][0-9A-F])/i'], '', $html);
    }

    /**
     * Setzt geänderte Texte in ein Modul ein und prüft es wie sein Formular.
     *
     * @param array<array-key, mixed> $texts Feldname => neuer Wert
     */
    public static function submit(Module $module, array $texts): ?Form
    {
        if (array_diff(array_keys($texts), self::fields($module)) || array_filter($texts, static fn (mixed $text): bool => !is_string($text))) {
            return null;
        }

        return Blocks::resubmit($module, $texts);
    }
}

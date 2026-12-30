<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use Collator;
use Locale;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Content\Category;
use Redaxo\Core\Content\Exception\ArticleNotFoundException;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Core;
use Redaxo\Core\Form\Form;
use Redaxo\Core\Form\FormSchema;
use Redaxo\Core\Log\Logger;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\View\Html;
use Throwable;

use function in_array;
use function is_array;
use function Redaxo\Core\View\escape;

/** Die Module im Raster: welche es gibt, ihr Formular, ihre Werte und ihre Ausgabe. */
final class Blocks
{
    /** Name des Formulars eines Moduls, also `twgb_slot[feld]`. */
    public const string FORM_NAME = 'twgb_slot';

    private function __construct() {}

    /** @return array<string, string> alle Module, die sich ins Raster setzen lassen: Key => Name */
    public static function all(): array
    {
        $names = [];
        foreach (Module::getAll() as $key => $module) {
            if (!is_a($module, GridBuilderModule::class, true)) {
                $names[$key] = $module::name();
            }
        }
        $collator = new Collator(Locale::getDefault());
        uasort($names, static fn (string $a, string $b): int => (int) $collator->compare($a, $b));

        return $names;
    }

    /** @return array<string, string> Module zur Auswahl für den aktuellen Benutzer: Key => Name */
    public static function available(?Category $category): array
    {
        return array_filter(
            self::all(),
            static fn (string $key): bool => self::isEnabled($key) && self::isPermitted($key) && Module::getAll()[$key]::isAllowedInCategory($category),
            ARRAY_FILTER_USE_KEY,
        );
    }

    /** Ob das Modul laut Einstellungen im Raster angeboten wird; ohne Auswahl gelten alle. */
    public static function isEnabled(string $key): bool
    {
        $modules = TwGridBuilderAddon::instance()->getConfig('modules');

        return !is_array($modules) || [] === $modules || in_array($key, $modules, true);
    }

    public static function isPermitted(string $key): bool
    {
        return (bool) Core::getUser()?->getComplexPerm('modules')->hasPerm($key);
    }

    /**
     * Das Modul mit seinen Werten; `null`, wenn es das Modul nicht mehr gibt.
     *
     * @param array{module: string, values: array<string, mixed>} $slot
     */
    public static function module(array $slot, ArticleSlice $parent): ?Module
    {
        $class = Module::getClass($slot['module']);
        if (null === $class || is_a($class, GridBuilderModule::class, true)) {
            return null;
        }

        return $class::of(ArticleSlice::__set_state([
            ...get_object_vars($parent),
            'moduleKey' => $slot['module'],
            'data' => $slot['values'],
        ]));
    }

    /** Übernimmt die Felder eines abgesendeten Formulars (URL-kodiert) in das Modul und prüft sie. */
    public static function submit(Module $module, string $raw): Form
    {
        parse_str($raw, $post);
        $values = $post[self::FORM_NAME] ?? [];

        $form = self::form($module);
        self::check($form, $module, $form->submit(is_array($values) ? $values : []));

        return $form;
    }

    /**
     * Prüft die Werte, die das Modul schon hat, wie ein abgesendetes Formular.
     *
     * @param array<string, string> $changes neue Eingaben für einzelne Felder
     */
    public static function resubmit(Module $module, array $changes = []): Form
    {
        $raw = [];
        foreach (FormSchema::of($module::class)->fields as $name => $definition) {
            $raw[$name] = $definition->field->toRaw($definition->getValue($module));
        }

        $form = self::form($module);
        self::check($form, $module, $form->submit($changes + $raw));

        return $form;
    }

    public static function form(Module $module, bool $csrf = false): Form
    {
        return new Form($module, name: self::FORM_NAME, csrf: $csrf);
    }

    /** Hängt an gültige Felder die eigene Prüfung des Moduls an. */
    public static function check(Form $form, Module $module, bool $valid): bool
    {
        $error = $valid ? $module->validate() : null;
        if (null !== $error) {
            $form->addError($error);
        }

        return $form->isValid();
    }

    /** Fehler eines Formulars als ein Text, z. B. „Überschrift: Pflichtfeld“. */
    public static function errorText(Form $form): string
    {
        $plain = static fn (mixed $value): string => html_entity_decode(strip_tags((string) Html::from($value)), ENT_QUOTES);

        $errors = array_map($plain, $form->getFormErrors());
        foreach ($form->getFieldErrors() as $name => $error) {
            $errors[] = $plain($form->field($name)->field->label) . ': ' . $plain($error);
        }

        return implode(' ', $errors);
    }

    /** @return array<string, mixed> die Werte des Moduls, wie sie im Layout gespeichert werden */
    public static function values(Module $module): array
    {
        $json = $module->encodeData();
        $values = null === $json ? null : json_decode($json, true);

        return is_array($values) ? $values : [];
    }

    /**
     * Ausgabe eines Moduls.
     *
     * @param array{id: string, module: string, values: array<string, mixed>} $slot
     * @throws ArticleNotFoundException wenn das Modul auf den Fehlerartikel verweist
     */
    public static function render(array $slot, ArticleSlice $parent, string $rowId, string $cellId): string
    {
        try {
            return GridContext::run($parent, $rowId, $cellId, $slot['id'], static function () use ($slot, $parent): string {
                return self::module($slot, $parent)?->output() ?? '';
            });
        } catch (ArticleNotFoundException $e) {
            throw $e;
        } catch (Throwable $e) {
            // ein fehlerhaftes Modul soll nicht das ganze Raster mitnehmen
            Logger::logException($e);

            return Core::isBackend() ? '<p class="twgb-error">' . I18n::msg('tw_gridbuilder_block_error', $e->getMessage()) . '</p>' : '';
        }
    }

    /**
     * Vorschau einer Zelle im Editor: die Ausgabe aller Module und die Fehler der noch nicht gespeicherten Eingaben.
     *
     * @param array<string, mixed>&array{id: string, modules: list<array{id: string, module: string, values: array<string, mixed>, raw?: string}>} $cell
     * @return array{preview: string, errors: array<string, string>}
     */
    public static function preview(array $cell, ArticleSlice $parent, string $rowId): array
    {
        $html = '';
        $errors = [];
        $stored = Layout::slots(Layout::normalize($parent->data['layout'] ?? null));
        foreach ($cell['modules'] as $slot) {
            // was der Benutzer nicht bearbeiten darf, gibt er auch nicht mit eigenen Werten aus
            if (!self::isPermitted($slot['module'])) {
                $before = $stored[$slot['id']] ?? null;
                $html .= null !== $before && $before['module'] === $slot['module']
                    ? self::render($before, $parent, $rowId, $cell['id'])
                    : '<p class="twgb-note">' . I18n::msg('tw_gridbuilder_preview_locked') . '</p>';
                continue;
            }
            $module = self::module($slot, $parent);
            if (null === $module) {
                $html .= '<p class="twgb-note">' . I18n::msg('tw_gridbuilder_module_missing', $slot['module']) . '</p>';
                continue;
            }
            if (isset($slot['raw'])) {
                $form = self::submit($module, $slot['raw']);
                if (!$form->isValid()) {
                    $errors[$slot['id']] = self::errorText($form);
                    $html .= '<p class="twgb-error">' . escape($module::name() . ' – ' . $errors[$slot['id']]) . '</p>';
                    continue;
                }
                $slot['values'] = self::values($module);
            }
            $html .= self::render($slot, $parent, $rowId, $cell['id']);
        }

        return ['preview' => $html, 'errors' => $errors];
    }

    /** Block für einen Artikel, der noch nicht gespeichert ist oder dessen Raster außerhalb eines Artikels steht. */
    public static function emptySlice(): ArticleSlice
    {
        return ArticleSlice::__set_state([
            'id' => 0, 'articleId' => 0, 'languageId' => 0, 'contentSectionId' => 1, 'moduleKey' => GridBuilderModule::KEY,
            'priority' => 1, 'status' => 1, 'createdate' => 0, 'updatedate' => 0, 'createuser' => '', 'updateuser' => '',
            'revision' => 0, 'data' => [],
        ]);
    }
}

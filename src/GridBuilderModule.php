<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use FriendsOfRedaxo\TwGridBuilder\Field\GridLayout;
use Override;
use Redaxo\Core\Content\AsModule;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Core;
use Redaxo\Core\Form\FieldRow;
use Redaxo\Core\Form\Form;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\Translation\Translatable;

/** Das Raster als Modul: Zeilen und Spalten mit beliebigen anderen Modulen. */
#[AsModule(self::KEY, 'TW GridBuilder')]
final class GridBuilderModule extends Module
{
    public const string KEY = 'tw_gridbuilder';

    /** @var array{rows: list<array<string, mixed>>} */
    #[GridLayout('Layout')]
    public array $layout = ['rows' => []];

    #[Override]
    public function input(Form $form): string
    {
        $field = $form->field('layout');

        return (string) new FieldRow(new Field\GridEditor($field->inputName, $field->id, (string) $field->raw, $this->slice), error: $field->error)->render();
    }

    #[Override]
    public function output(): string
    {
        // auf der Konsole (Suche, Export) zählt die Ausgabe der Website
        return null !== Core::getUser() && Core::isBackend() ? Renderer::overview($this->layout, $this->slice) : Renderer::render($this->layout, $this->slice);
    }

    /** Übernimmt die Eingaben der Module ins Layout. Module ohne Berechtigung bleiben, wie sie gespeichert sind. */
    #[Override]
    public function validate(): string|Translatable|null
    {
        $errors = [];
        $stored = Layout::slots(Layout::normalize($this->slice->data['layout'] ?? null));
        $locked = array_filter($stored, static fn (array $slot): bool => !Blocks::isPermitted($slot['module']));

        $available = Blocks::available($this->slice->articleId > 0 ? $this->slice->getArticle()->getCategory() : null);
        $used = array_column($stored, 'module', 'module');

        $this->layout = Layout::mapSlots($this->layout, function (array $slot, int $row, int $column) use (&$errors, &$locked, $stored, $available, $used): array {
            $raw = $slot['raw'] ?? null;
            unset($slot['raw']);

            if (!Blocks::isPermitted($slot['module'])) {
                $before = $locked[$slot['id']] ?? null;
                unset($locked[$slot['id']]);
                if ($before === null || $before['module'] !== $slot['module']) {
                    $errors[] = I18n::rawMsg('tw_gridbuilder_no_permission', $row, $column, self::moduleName($slot['module']));

                    return $slot;
                }

                return $before;
            }

            $before = $stored[$slot['id']] ?? null;
            $changed = null === $before || $before['module'] !== $slot['module'] || $before['values'] != $slot['values'];
            if ($changed && !isset($available[$slot['module']]) && !isset($used[$slot['module']])) {
                $errors[] = I18n::rawMsg('tw_gridbuilder_no_permission', $row, $column, self::moduleName($slot['module']));

                return $slot;
            }

            $module = Blocks::module($slot, $this->slice);
            if (null === $module || (null === $raw && !$changed)) {
                return $slot;
            }

            // auch Module ohne Formular prüfen, zum Beispiel eingefügte Kopien
            $form = null === $raw ? Blocks::resubmit($module) : Blocks::submit($module, $raw);
            if (!$form->isValid()) {
                $errors[] = I18n::rawMsg('tw_gridbuilder_invalid', $row, $column, $module::name(), Blocks::errorText($form));

                return $slot;
            }
            $slot['values'] = Blocks::values($module);

            return $slot;
        });

        foreach ($locked as $slot) {
            $errors[] = I18n::rawMsg('tw_gridbuilder_not_removable', self::moduleName($slot['module']));
        }

        // wer Blöcke nicht veröffentlichen darf, schaltet auch keine Zeilen um
        if (!Core::requireUser()->hasPerm('publishSlice[]')) {
            $offline = array_column(Layout::normalize($this->slice->data['layout'] ?? null)['rows'], 'offline', 'id');
            foreach ($this->layout['rows'] as $i => $row) {
                $this->layout['rows'][$i]['offline'] = $offline[$row['id']] ?? $row['offline'];
            }
        }

        return $errors ? implode(' ', $errors) : null;
    }

    #[Override]
    public function beforeSave(): void
    {
        $this->layout = Layout::mapSlots($this->layout, function (array $slot): array {
            $module = Blocks::module($slot, $this->slice);
            if (null !== $module) {
                $module->beforeSave();
                $slot['values'] = Blocks::values($module);
            }

            return $slot;
        });
    }

    #[Override]
    public function afterSave(): void
    {
        foreach (Layout::slots($this->layout) as $slot) {
            Blocks::module($slot, $this->slice)?->afterSave();
        }
    }

    private static function moduleName(string $key): string
    {
        $class = Module::getClass($key);

        return null === $class ? $key : $class::name();
    }
}

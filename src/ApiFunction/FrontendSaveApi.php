<?php

namespace FriendsOfRedaxo\TwGridBuilder\ApiFunction;

use FriendsOfRedaxo\TwGridBuilder\Blocks;
use FriendsOfRedaxo\TwGridBuilder\FrontendEditing;
use FriendsOfRedaxo\TwGridBuilder\InlineText;
use Override;
use Redaxo\Core\ApiFunction\ApiFunction;
use Redaxo\Core\ApiFunction\AsApiFunction;
use Redaxo\Core\ApiFunction\Exception\ApiFunctionException;
use Redaxo\Core\ApiFunction\Result;
use Redaxo\Core\Content\ArticleCache;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Content\ContentHandler;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Database\Sql;
use Redaxo\Core\Exception\UserMessageException;
use Redaxo\Core\Form\FormSchema;
use Redaxo\Core\Http\Request;
use Redaxo\Core\Http\Response;
use Redaxo\Core\Translation\I18n;

use function count;
use function is_array;
use function is_scalar;

/**
 * Speichert Texte und Spaltenbreiten, die direkt auf der Seite geändert wurden: entweder alle oder keine.
 *
 * @internal
 */
#[AsApiFunction('tw_gridbuilder_frontend_save')]
final class FrontendSaveApi extends ApiFunction
{
    protected bool $published = true;

    /** @var array<int, array{ArticleSlice, array{rows: list<array<string, mixed>>}, array<string, array{Module, array{int, int, int}}>}> Block, Layout und geänderte Module mit ihrem Platz */
    private array $slices = [];

    #[Override]
    public function execute(): Result
    {
        try {
            if (!FrontendEditing::isActive()) {
                throw new ApiFunctionException(I18n::msg('no_rights_to_this_function'));
            }
            foreach (self::list('texts') as $change) {
                $this->texts($change);
            }
            foreach (self::list('columns') as $change) {
                $this->columns($change);
            }
            $this->save();
            $this->send(['saved' => true]);
        } catch (ApiFunctionException|UserMessageException $e) {
            $this->send(['error' => html_entity_decode(strip_tags($e->getMessage()), ENT_QUOTES)], Response::HTTP_BAD_REQUEST);
        }
    }

    /** @param array<array-key, mixed> $change */
    private function texts(array $change): void
    {
        [$sliceId, $languageId, $revision] = self::target($change);
        $target = FrontendEditing::locate($sliceId, $languageId, $revision, self::text($change, 'cell'), self::text($change, 'slot'))
            ?? throw new ApiFunctionException(I18n::msg('tw_gridbuilder_fe_gone'));
        [$slice, , [$r, $c, $s]] = $target;
        $this->slices[$slice->id] ??= [$slice, $target[1], []];

        $slot = &$this->slices[$slice->id][1]['rows'][$r]['cells'][$c]['modules'][$s];
        $module = Blocks::module($slot, $slice) ?? throw new ApiFunctionException(I18n::msg('module_not_found'));
        $texts = is_array($change['texts'] ?? null) ? $change['texts'] : [];
        $versions = is_array($change['versions'] ?? null) ? $change['versions'] : [];

        $fields = FormSchema::of($module::class)->fields;
        foreach ($texts as $name => $text) {
            $stored = isset($fields[$name]) ? $fields[$name]->getValue($module) : null;
            if (!is_scalar($stored) || InlineText::version((string) $stored) !== ($versions[$name] ?? null)) {
                throw new ApiFunctionException(I18n::msg('tw_gridbuilder_fe_conflict', $module::name()));
            }
        }

        $form = InlineText::submit($module, $texts) ?? throw new ApiFunctionException(I18n::msg('no_rights_to_this_function'));
        if (!$form->isValid()) {
            throw new ApiFunctionException($module::name() . ' – ' . Blocks::errorText($form));
        }
        $slot['values'] = Blocks::values($module);
        $this->slices[$slice->id][2][$slot['id']] = [$module, [$r, $c, $s]];
    }

    /** Erst wenn alles geprüft ist, laufen die eigenen Schritte der Module. */
    private function save(): void
    {
        $saved = Sql::factory()->transactional(function (): array {
            $saved = [];
            foreach ($this->slices as [$slice, $layout, $changed]) {
                foreach ($changed as [$module, [$r, $c, $s]]) {
                    $module->beforeSave();
                    $layout['rows'][$r]['cells'][$c]['modules'][$s]['values'] = Blocks::values($module);
                }
                $slice = ContentHandler::editSlice($slice->id, ['layout' => $layout] + $slice->data);
                foreach ($changed as [, [$r, $c, $s]]) {
                    $saved[] = [$slice, $layout['rows'][$r]['cells'][$c]['modules'][$s]];
                }
            }

            return $saved;
        });

        foreach ($this->slices as [$slice]) {
            // vor dem Abschluss kann ein anderer Aufruf noch den alten Stand in den Cache gelegt haben
            ArticleCache::deleteContent($slice->articleId, $slice->languageId);
        }
        foreach ($saved as [$slice, $slot]) {
            Blocks::module($slot, $slice)?->afterSave();
        }
    }

    /** @param array<array-key, mixed> $change */
    private function columns(array $change): void
    {
        $target = FrontendEditing::locateLayout(...self::target($change)) ?? throw new ApiFunctionException(I18n::msg('tw_gridbuilder_fe_gone'));
        $slice = $target[0];
        $this->slices[$slice->id] ??= [...$target, []];
        $rows = &$this->slices[$slice->id][1]['rows'];

        $index = array_search(self::text($change, 'row'), array_column($rows, 'id'), true);
        if (false === $index) {
            throw new ApiFunctionException(I18n::msg('tw_gridbuilder_fe_gone'));
        }
        $stored = array_column($rows[$index]['cells'], 'span');
        if (implode('-', $stored) !== self::text($change, 'before')) {
            throw new ApiFunctionException(I18n::msg('tw_gridbuilder_fe_conflict', I18n::rawMsg('tw_gridbuilder_row', $index + 1)));
        }
        $spans = array_map(intval(...), explode('-', self::text($change, 'spans')));
        // Verschieben verteilt nur um: gleich viele Spalten, gleiche Summe
        if (count($spans) !== count($stored) || array_sum($spans) !== array_sum($stored) || min($spans) < 1 || max($spans) > 12) {
            throw new ApiFunctionException(I18n::msg('tw_gridbuilder_fe_failed'));
        }
        foreach ($spans as $i => $span) {
            $rows[$index]['cells'][$i]['span'] = $span;
        }
    }

    /**
     * @param array<array-key, mixed> $change
     * @return array{int, int, int} Block, Sprache und Version
     */
    private static function target(array $change): array
    {
        return [(int) self::text($change, 'slice'), (int) self::text($change, 'language'), (int) self::text($change, 'revision')];
    }

    /** @param array<array-key, mixed> $change */
    private static function text(array $change, string $key): string
    {
        return is_scalar($change[$key] ?? null) ? (string) $change[$key] : '';
    }

    /** @return list<array<array-key, mixed>> */
    private static function list(string $key): array
    {
        $list = json_decode(Request::post($key, 'string', '[]'), true);

        return is_array($list) ? array_values(array_filter($list, is_array(...))) : [];
    }

    /** @param array<string, mixed> $data */
    private function send(array $data, string $status = Response::HTTP_OK): never
    {
        Response::cleanOutputBuffers();
        // die Adresse gehört zu keinem Artikel, deshalb kann schon „404“ gesetzt sein
        Response::setStatus($status);
        Response::sendJson($data);
        exit;
    }
}

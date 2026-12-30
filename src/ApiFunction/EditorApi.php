<?php

namespace FriendsOfRedaxo\TwGridBuilder\ApiFunction;

use FriendsOfRedaxo\TwGridBuilder\Blocks;
use FriendsOfRedaxo\TwGridBuilder\GridBuilderModule;
use FriendsOfRedaxo\TwGridBuilder\Layout;
use Override;
use Redaxo\Core\ApiFunction\ApiFunction;
use Redaxo\Core\ApiFunction\AsApiFunction;
use Redaxo\Core\ApiFunction\Exception\ApiFunctionException;
use Redaxo\Core\ApiFunction\Result;
use Redaxo\Core\Content\Article;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Core;
use Redaxo\Core\Http\Request;
use Redaxo\Core\Http\Response;
use Redaxo\Core\Translation\I18n;

use function Redaxo\Core\View\escape;

/**
 * Anfragen des Editors im Backend: das Formular eines Moduls und die Vorschau einer Zelle.
 *
 * @internal
 */
#[AsApiFunction('tw_gridbuilder_editor')]
final class EditorApi extends ApiFunction
{
    #[Override]
    public function execute(): Result
    {
        $slice = self::slice();

        $this->send(match (Request::post('op', 'string')) {
            'form' => self::form($slice),
            'preview' => self::preview($slice),
            default => throw new ApiFunctionException('Unknown operation.'),
        });
    }

    /** @return array{html: string} */
    private static function form(ArticleSlice $slice): array
    {
        $slot = [
            'module' => Request::post('module', 'string'),
            'values' => (array) json_decode(Request::post('values', 'string', '{}'), true),
        ];
        $module = Blocks::isPermitted($slot['module']) ? Blocks::module($slot, $slice) : null;
        if (null === $module) {
            throw new ApiFunctionException(I18n::msg('no_rights_to_this_function'));
        }

        $raw = Request::post('raw', 'string', '');
        $form = '' === $raw ? Blocks::form($module) : Blocks::submit($module, $raw);
        $errors = '';
        foreach ($form->getFormErrors() as $error) {
            $errors .= '<p class="twgb-error">' . escape($error) . '</p>';
        }

        return ['html' => $errors . $module->input($form)];
    }

    /** @return array{preview: string, errors: object} */
    private static function preview(ArticleSlice $slice): array
    {
        $layout = Layout::normalize(['rows' => [['id' => Request::post('row', 'string'), 'cells' => [json_decode(Request::post('cell', 'string'), true)]]]]);
        $cell = $layout['rows'][0]['cells'][0] ?? throw new ApiFunctionException('Invalid cell.');
        $preview = Blocks::preview($cell, $slice, $layout['rows'][0]['id']);

        return ['preview' => $preview['preview'], 'errors' => (object) $preview['errors']];
    }

    /** Der Block, der bearbeitet wird, oder ein leerer beim Anlegen; nur in Artikeln, die der Benutzer bearbeiten darf. */
    private static function slice(): ArticleSlice
    {
        $languageId = Request::get('language', 'int');
        $article = Article::get(Request::get('article_id', 'int'), $languageId);
        $user = Core::requireUser();
        if (
            null === $article
            || !$user->getComplexPerm('structure')->hasCategoryPerm($article->categoryId)
            || !$user->getComplexPerm('language')->hasPerm($languageId)
            || !Blocks::isPermitted(GridBuilderModule::KEY)
        ) {
            throw new ApiFunctionException(I18n::msg('no_rights_to_this_function'));
        }

        $revision = Request::get('revision', 'int');
        $slice = ArticleSlice::getArticleSliceById(Request::get('slice_id', 'int'), $languageId, $revision);
        if (null !== $slice && $slice->articleId === $article->id) {
            return $slice;
        }

        return ArticleSlice::forNewSlice($article->id, $languageId, Request::get('content_section_id', 'int', 1), GridBuilderModule::KEY, 1, $revision);
    }

    /** @param array<string, mixed> $data */
    private function send(array $data): never
    {
        Response::cleanOutputBuffers();
        Response::sendJson($data);
        exit;
    }
}

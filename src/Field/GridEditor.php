<?php

namespace FriendsOfRedaxo\TwGridBuilder\Field;

use FriendsOfRedaxo\TwGridBuilder\ApiFunction\EditorApi;
use FriendsOfRedaxo\TwGridBuilder\Blocks;
use FriendsOfRedaxo\TwGridBuilder\Layout;
use Redaxo\Core\Content\Article;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Core;
use Redaxo\Core\Filesystem\Url;
use Redaxo\Core\Form\Widget\Widget;
use Redaxo\Core\Language\Language;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\View\Html;
use Redaxo\Core\View\HtmlAttributes;

use const JSON_INVALID_UTF8_SUBSTITUTE;
use const JSON_THROW_ON_ERROR;
use const JSON_UNESCAPED_SLASHES;
use const JSON_UNESCAPED_UNICODE;

/**
 * Editor des Rasters; das Layout wird als JSON in einem versteckten Feld abgesendet.
 *
 * @internal
 */
final class GridEditor implements Widget
{
    public HtmlAttributes $attributes;

    public function __construct(
        public string $name,
        public string $id,
        public string $value,
        public ArticleSlice $slice,
    ) {
        $this->attributes = new HtmlAttributes();
    }

    public function labelTarget(): ?string
    {
        return null;
    }

    public function render(): Html
    {
        $layout = Layout::normalize(json_decode($this->value, true));
        $errors = [];
        $names = [];
        foreach ($layout['rows'] as $r => $row) {
            foreach ($row['cells'] as $c => $cell) {
                $preview = Blocks::preview($cell, $this->slice, $row['id']);
                $layout['rows'][$r]['cells'][$c]['preview'] = $preview['preview'];
                $errors += $preview['errors'];
            }
        }

        $article = $this->slice->articleId > 0 ? Article::get($this->slice->articleId, $this->slice->languageId) : null;
        $available = Blocks::available($article?->getCategory());
        $all = Blocks::all();
        // Module, die schon im Layout stehen, der Benutzer aber nicht (mehr) wählen kann
        foreach (Layout::slots($layout) as $slot) {
            $names[$slot['module']] = ['name' => $all[$slot['module']] ?? $slot['module'], 'editable' => isset($all[$slot['module']]) && Blocks::isPermitted($slot['module'])];
        }

        $user = Core::requireUser();
        $config = [
            'layout' => $layout,
            'errors' => (object) $errors,
            'modules' => array_map(static fn (string $key, string $name): array => ['key' => $key, 'name' => $name], array_keys($available), $available),
            'used' => (object) $names,
            'url' => Url::currentBackendPage([
                'article_id' => $this->slice->articleId,
                'language' => $this->slice->languageId ?: Language::getCurrentId(),
                'content_section_id' => $this->slice->contentSectionId,
                'slice_id' => $this->slice->id,
                'revision' => $this->slice->revision,
                ...EditorApi::getUrlParams(),
            ]),
            'publish' => $user->hasPerm('publishSlice[]'),
            'media' => $user->getComplexPerm('media')->hasMediaPerm(),
            'structure' => $user->getComplexPerm('structure')->hasStructurePerm(),
            'link' => ['category' => $article->categoryId ?? 0, 'language' => $this->slice->languageId ?: Language::getCurrentId()],
        ];

        $root = $this->attributes->with(['id' => $this->id, 'class' => ['twgb-root'], 'data-twgb-editor' => json_encode($config, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE)]);
        $input = new HtmlAttributes(['type' => 'hidden', 'name' => $this->name, 'value' => $this->value, 'data-twgb-value' => true]);

        return Html::raw(
            '<div ' . $root . '><div data-twgb-mount><p class="twgb-loading">' . I18n::msg('tw_gridbuilder_loading') . '</p></div>'
            . '<input ' . $input . '></div>',
        );
    }
}

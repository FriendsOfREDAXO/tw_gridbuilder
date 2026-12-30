<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use FriendsOfRedaxo\TwGridBuilder\ApiFunction\FrontendPreviewApi;
use FriendsOfRedaxo\TwGridBuilder\ApiFunction\FrontendSaveApi;
use Klxm\Tiptap\Tiptap;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Content\ContentHandler;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Core;
use Redaxo\Core\Filesystem\Url;
use Redaxo\Core\Http\ExtensionPoint\ResponseOutputFilter;
use Redaxo\Core\Http\Request;
use Redaxo\Core\Security\BackendLogin;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\View\HtmlAttributes;

use function count;

/**
 * Bearbeiten im Frontend: Wer im Backend angemeldet ist, ändert Inhalte direkt auf der Website.
 *
 * Texte lassen sich an Ort und Stelle tippen (siehe InlineText), Spaltenbreiten mit der Maus ziehen. Für alles andere
 * zeigt ein Panel die Backend-Seite `tw_gridbuilder_slot` mit dem normalen Formular des Moduls.
 *
 * @internal
 */
final class FrontendEditing
{
    /** Merkt sich im Browser, dass gerade bearbeitet wird; nur dann enthält die Seite die Angaben dafür. */
    private const string COOKIE = 'twgb_editing';

    /** Hat diese Seite etwas, das sich bearbeiten lässt? */
    private static bool $used = false;

    private function __construct() {}

    public static function isActive(): bool
    {
        return Core::isFrontend() && TwGridBuilderAddon::instance()->getConfig('frontend_edit', false) && null !== BackendLogin::createUser();
    }

    private static function isEditing(): bool
    {
        return '1' === Request::cookie(self::COOKIE, 'string') && self::isActive();
    }

    /**
     * Kennzeichnet die Ausgabe eines Moduls, wenn der Besucher es bearbeiten darf; sonst bleibt sie unverändert.
     *
     * @param array{id: string, module: string, values: array<string, mixed>} $slot
     */
    public static function wrap(string $html, ArticleSlice $slice, string $rowId, string $cellId, array $slot): string
    {
        if ($slice->id <= 0 || null === Module::getClass($slot['module']) || !self::isActive() || !self::isAllowed($slice, $slot['module'])) {
            return $html;
        }
        self::$used = true;
        if (self::isEditing()) {
            $html = InlineText::render($html, $slot, $slice, $rowId, $cellId);
        }

        return '<div ' . new HtmlAttributes([
            'class' => ['twgb-slot'],
            'data-twgb-slot' => $slot['id'],
            'data-twgb-cell' => $cellId,
            'data-twgb-slice' => (string) $slice->id,
            'data-twgb-language' => (string) $slice->languageId,
            'data-twgb-revision' => (string) $slice->revision,
            'data-twgb-name' => html_entity_decode((string) Module::getClass($slot['module'])::name(), ENT_QUOTES),
        ]) . ' style="display:contents">' . $html . '</div>';
    }

    /**
     * Angaben für die Griffe zwischen den Spalten.
     *
     * @param list<int> $spans
     */
    public static function rowAttributes(ArticleSlice $slice, string $rowId, array $spans): string
    {
        if ($slice->id <= 0 || count($spans) < 2 || !self::isActive() || !self::isLayoutAllowed($slice)) {
            return '';
        }
        self::$used = true;

        return self::isEditing() ? ' ' . new HtmlAttributes([
            'data-twgb-row' => $rowId,
            'data-twgb-slice' => (string) $slice->id,
            'data-twgb-language' => (string) $slice->languageId,
            'data-twgb-revision' => (string) $slice->revision,
            'data-twgb-spans' => implode('-', $spans),
        ]) : '';
    }

    /**
     * Ein Raster, dessen Aufteilung der Benutzer ändern darf.
     *
     * @return array{ArticleSlice, array{rows: list<array<string, mixed>>}}|null
     */
    public static function locateLayout(int $sliceId, int $languageId, int $revision): ?array
    {
        $slice = ArticleSlice::getArticleSliceById($sliceId, $languageId, $revision);
        if (null === $slice || GridBuilderModule::KEY !== $slice->moduleKey || !self::isLayoutAllowed($slice)) {
            return null;
        }

        return [$slice, Layout::normalize($slice->data['layout'] ?? null)];
    }

    /**
     * Sucht ein Modul, das der Benutzer bearbeiten darf.
     *
     * @return array{ArticleSlice, array{rows: list<array<string, mixed>>}, array{int, int, int}}|null Block, Layout und Position darin
     */
    public static function locate(int $sliceId, int $languageId, int $revision, string $cellId, string $slotId): ?array
    {
        [$slice, $layout] = self::locateLayout($sliceId, $languageId, $revision) ?? [null, null];
        if (null === $slice || null === $layout) {
            return null;
        }
        $position = Layout::find($layout, $cellId, $slotId);
        if (null === $position || !self::isAllowed($slice, $layout['rows'][$position[0]]['cells'][$position[1]]['modules'][$position[2]]['module'])) {
            return null;
        }

        return [$slice, $layout, $position];
    }

    private static function isAllowed(ArticleSlice $slice, string $module): bool
    {
        return Blocks::isPermitted($module) && self::isLayoutAllowed($slice);
    }

    private static function isLayoutAllowed(ArticleSlice $slice): bool
    {
        $user = Core::getUser();

        return null !== $user
            && Blocks::isPermitted(GridBuilderModule::KEY)
            && $user->getComplexPerm('language')->hasPerm($slice->languageId)
            && $user->getComplexPerm('structure')->hasCategoryPerm($slice->getArticle()->categoryId)
            // mit Arbeitsversion wird die Live-Version nie direkt geändert
            && ContentHandler::canEditRevision($slice->revision);
    }

    /** Lädt das Skript nur auf Seiten, auf denen es etwas zu bearbeiten gibt. */
    public static function finishPage(ResponseOutputFilter $ep): string
    {
        $html = (string) $ep->subject;
        if (!self::$used || false === $position = strripos($html, '</body>')) {
            return $html;
        }

        $addon = TwGridBuilderAddon::instance();
        $config = [
            'editor' => Renderer::absolute(Url::backendPage('tw_gridbuilder_slot')),
            'preview' => Renderer::absolute(Url::frontendController(FrontendPreviewApi::getUrlParams())),
            'save' => Renderer::absolute(Url::frontendController(FrontendSaveApi::getUrlParams())),
            'cookie' => self::COOKIE,
            'profiles' => (object) InlineText::profiles(),
            'css' => Renderer::absolute($addon->assetUrl('tw-gridbuilder-fe.css')),
            'text' => [
                'edit' => I18n::rawMsg('tw_gridbuilder_fe_edit'),
                'done' => I18n::rawMsg('tw_gridbuilder_fe_done'),
                'close' => I18n::rawMsg('tw_gridbuilder_fe_close'),
                'title' => I18n::rawMsg('tw_gridbuilder_fe_title'),
                'unsaved' => I18n::rawMsg('tw_gridbuilder_fe_unsaved'),
                'save' => I18n::rawMsg('tw_gridbuilder_fe_save'),
                'discard' => I18n::rawMsg('tw_gridbuilder_fe_discard'),
                'pending' => I18n::rawMsg('tw_gridbuilder_fe_pending'),
                'first' => I18n::rawMsg('tw_gridbuilder_fe_first'),
                'saving' => I18n::rawMsg('tw_gridbuilder_fe_saving'),
                'saved' => I18n::rawMsg('tw_gridbuilder_fe_saved'),
                'failed' => I18n::rawMsg('tw_gridbuilder_fe_failed'),
                'editor' => I18n::rawMsg('tw_gridbuilder_fe_editor'),
                'columns' => I18n::rawMsg('tw_gridbuilder_fe_columns'),
                'width' => I18n::rawMsg('tw_gridbuilder_fe_width'),
            ],
        ];
        // Texteditor nur, wenn auf der Seite formatierter Text zu bearbeiten ist
        $script = (InlineText::profiles() ? Tiptap::assets() : '') . '<script ' . new HtmlAttributes([
            'src' => Renderer::absolute($addon->assetUrl('tw-gridbuilder-fe.js')),
            'defer' => true,
            'data-twgb-fe' => json_encode($config, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
        ]) . '></script>';

        return substr_replace($html, $script, $position, 0);
    }
}

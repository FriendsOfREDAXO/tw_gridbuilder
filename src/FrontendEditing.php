<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use FriendsOfRedaxo\TwGridBuilder\ApiFunction\FrontendPreviewApi;
use Redaxo\Core\Content\ArticleSlice;
use Redaxo\Core\Content\ContentHandler;
use Redaxo\Core\Content\Module;
use Redaxo\Core\Core;
use Redaxo\Core\Filesystem\Url;
use Redaxo\Core\Http\ExtensionPoint\ResponseOutputFilter;
use Redaxo\Core\Security\BackendLogin;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\View\HtmlAttributes;

/**
 * Bearbeiten im Frontend: Wer im Backend angemeldet ist, klickt ein Modul auf der Website an und ändert es dort.
 *
 * Das Panel zeigt die Backend-Seite `tw_gridbuilder_slot` mit dem normalen Formular des Moduls. Das Raster selbst
 * (Zeilen, Spalten, Abstände) lässt sich nur im Backend ändern.
 *
 * @internal
 */
final class FrontendEditing
{
    /** Hat diese Seite mindestens ein Modul, das sich bearbeiten lässt? */
    private static bool $used = false;

    private function __construct() {}

    public static function isActive(): bool
    {
        return Core::isFrontend() && TwGridBuilderAddon::instance()->getConfig('frontend_edit', false) && null !== BackendLogin::createUser();
    }

    /**
     * Kennzeichnet die Ausgabe eines Moduls, wenn der Besucher es bearbeiten darf; sonst bleibt sie unverändert.
     *
     * @param array{id: string, module: string} $slot
     */
    public static function wrap(string $html, ArticleSlice $slice, string $cellId, array $slot): string
    {
        if ($slice->id <= 0 || null === Module::getClass($slot['module']) || !self::isActive() || !self::isAllowed($slice, $slot['module'])) {
            return $html;
        }
        self::$used = true;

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
     * Sucht ein Modul, das der Benutzer bearbeiten darf.
     *
     * @return array{ArticleSlice, array{rows: list<array<string, mixed>>}, array{int, int, int}}|null Block, Layout und Position darin
     */
    public static function locate(int $sliceId, int $languageId, int $revision, string $cellId, string $slotId): ?array
    {
        $slice = ArticleSlice::getArticleSliceById($sliceId, $languageId, $revision);
        if (null === $slice || GridBuilderModule::KEY !== $slice->moduleKey) {
            return null;
        }
        $layout = Layout::normalize($slice->data['layout'] ?? null);
        $position = Layout::find($layout, $cellId, $slotId);
        if (null === $position || !self::isAllowed($slice, $layout['rows'][$position[0]]['cells'][$position[1]]['modules'][$position[2]]['module'])) {
            return null;
        }

        return [$slice, $layout, $position];
    }

    public static function isAllowed(ArticleSlice $slice, string $module): bool
    {
        $user = Core::getUser();

        return null !== $user
            && Blocks::isPermitted($module)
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
            'css' => Renderer::absolute($addon->assetUrl('tw-gridbuilder-fe.css')),
            'text' => [
                'edit' => I18n::rawMsg('tw_gridbuilder_fe_edit'),
                'done' => I18n::rawMsg('tw_gridbuilder_fe_done'),
                'close' => I18n::rawMsg('tw_gridbuilder_fe_close'),
                'title' => I18n::rawMsg('tw_gridbuilder_fe_title'),
                'unsaved' => I18n::rawMsg('tw_gridbuilder_fe_unsaved'),
            ],
        ];
        $script = '<script ' . new HtmlAttributes([
            'src' => Renderer::absolute($addon->assetUrl('tw-gridbuilder-fe.js')),
            'defer' => true,
            'data-twgb-fe' => json_encode($config, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
        ]) . '></script>';

        return substr_replace($html, $script, $position, 0);
    }
}

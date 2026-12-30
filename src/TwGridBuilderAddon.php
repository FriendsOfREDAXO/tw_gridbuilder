<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use Override;
use Redaxo\Core\Addon\Addon;
use Redaxo\Core\Addon\ExtensionPoint\AddonsBooted;
use Redaxo\Core\Backend\Controller;
use Redaxo\Core\Backend\MainPage;
use Redaxo\Core\Core;
use Redaxo\Core\ExtensionPoint\Extension;
use Redaxo\Core\ExtensionPoint\ExtensionLevel;
use Redaxo\Core\Http\ExtensionPoint\ResponseOutputFilter;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\View\Asset;

use function in_array;

final class TwGridBuilderAddon extends Addon
{
    #[Override]
    public function boot(): void
    {
        if (Core::isFrontend()) {
            Extension::register(ResponseOutputFilter::class, FrontendEditing::finishPage(...));

            return;
        }

        if (!Core::isBackend() || null === Core::getUser()) {
            return;
        }

        Extension::register(AddonsBooted::class, function (): void {
            $page = Controller::getCurrentPagePart(1);
            if (in_array($page, ['content', 'tw_gridbuilder_slot'], true)) {
                Asset::addCssFile($this->assetUrl('tw-gridbuilder.css'));
            }
            if ('content' === $page) {
                Asset::addJsFile($this->assetUrl('vue.runtime.global.prod.js'), [Asset::JS_DEFERED => true]);
                Asset::addJsFile($this->assetUrl('tw-gridbuilder.js'), [Asset::JS_DEFERED => true]);
            }
            if ('tw_gridbuilder_slot' === $page) {
                Asset::addJsFile($this->assetUrl('tw-gridbuilder-slot.js'), [Asset::JS_DEFERED => true]);
            }
        }, ExtensionLevel::Late);
    }

    #[Override]
    public function getPages(): iterable
    {
        // Formular eines einzelnen Moduls, gezeigt im Panel des Frontends und nicht im Menü; die Rechte prüft die Seite selbst
        $slot = new MainPage('addons', 'tw_gridbuilder_slot', I18n::msg('tw_gridbuilder_fe_title'));
        $slot->setHidden();
        $slot->setPopup(true);
        $slot->setPath($this->getPath('pages/slot.php'));

        yield $slot;
    }

    /** Adresse einer Datei in `assets/`, die sich mit jeder Änderung der Datei ändert. */
    public function assetUrl(string $file): string
    {
        return $this->getAssetsUrl($file) . '?v=' . filemtime($this->getPath('assets/' . $file));
    }
}

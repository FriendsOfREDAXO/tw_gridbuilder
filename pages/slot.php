<?php

/** Formular eines einzelnen Moduls im Raster, gezeigt im Panel des Frontends (siehe FrontendEditing). */

use FriendsOfRedaxo\TwGridBuilder\Blocks;
use FriendsOfRedaxo\TwGridBuilder\FrontendEditing;
use FriendsOfRedaxo\TwGridBuilder\TwGridBuilderAddon;
use Redaxo\Core\Content\ContentHandler;
use Redaxo\Core\Form\Form;
use Redaxo\Core\Http\Request;
use Redaxo\Core\Translation\I18n;
use Redaxo\Core\View\Component\Section;
use Redaxo\Core\View\Html;
use Redaxo\Core\View\Message;


$target = TwGridBuilderAddon::instance()->getConfig('frontend_edit', false)
    ? FrontendEditing::locate(Request::get('slice', 'int'), Request::get('language', 'int'), Request::get('revision', 'int'), Request::get('cell', 'string'), Request::get('slot', 'string'))
    : null;

if (null === $target) {
    echo Message::error(I18n::msg('no_rights_to_this_function'));

    return;
}

[$slice, $layout, [$r, $c, $s]] = $target;
$module = Blocks::module($layout['rows'][$r]['cells'][$c]['modules'][$s], $slice);

if (null === $module) {
    echo Message::error(I18n::msg('module_not_found'));

    return;
}

$form = Blocks::form($module, csrf: true);
$saved = Blocks::check($form, $module, $form->handleRequest());

if ($saved) {
    $module->beforeSave();
    $layout['rows'][$r]['cells'][$c]['modules'][$s]['values'] = Blocks::values($module);
    $slice = ContentHandler::editSlice($slice->id, ['layout' => $layout] + $slice->data);
    // frisch laden: das Formular zeigt, was wirklich gespeichert ist
    $module = Blocks::module($layout['rows'][$r]['cells'][$c]['modules'][$s], $slice);
    $module?->afterSave();
    echo Message::success(I18n::msg('tw_gridbuilder_fe_saved'));
}
foreach ($form->getFormErrors() as $error) {
    echo Message::error((string) Html::from($error));
}
if ($saved && null !== $module) {
    $form = Blocks::form($module, csrf: true);
}

echo $form->capture(static function (Form $form) use ($module): void {
    echo new Section(
        $module::name(),
        Html::raw($module->input($form)),
        footer: Html::raw('<div class="twgb-actions">' . $form->buttons() . '</div>'),
    )->render();
}, ['data-twgb-slot-form' => $saved ? 'saved' : 'open']);

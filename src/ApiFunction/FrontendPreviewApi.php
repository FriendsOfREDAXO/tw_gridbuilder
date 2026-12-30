<?php

namespace FriendsOfRedaxo\TwGridBuilder\ApiFunction;

use FriendsOfRedaxo\TwGridBuilder\Blocks;
use FriendsOfRedaxo\TwGridBuilder\FrontendEditing;
use Override;
use Redaxo\Core\ApiFunction\ApiFunction;
use Redaxo\Core\ApiFunction\AsApiFunction;
use Redaxo\Core\ApiFunction\Result;
use Redaxo\Core\Http\Request;
use Redaxo\Core\Http\Response;

/**
 * Ausgabe eines Moduls mit noch nicht gespeicherten Eingaben, so wie sie im Frontend aussieht.
 *
 * @internal
 */
#[AsApiFunction('tw_gridbuilder_frontend_preview')]
final class FrontendPreviewApi extends ApiFunction
{
    protected bool $published = true;

    #[Override]
    public function execute(): Result
    {
        $target = FrontendEditing::isActive()
            ? FrontendEditing::locate(Request::post('slice', 'int'), Request::post('language', 'int'), Request::post('revision', 'int'), Request::post('cell', 'string'), Request::post('slot', 'string'))
            : null;
        if (null === $target) {
            $this->send(['html' => null], Response::HTTP_FORBIDDEN);
        }

        [$slice, $layout, [$r, $c, $s]] = $target;
        $row = $layout['rows'][$r];
        $cell = $row['cells'][$c];
        $slot = $cell['modules'][$s];

        $raw = Request::post('raw', 'string', '');
        if ('' !== $raw) {
            $module = Blocks::module($slot, $slice);
            // solange Eingaben ungültig sind, bleibt die letzte Vorschau stehen
            if (null === $module || !Blocks::submit($module, $raw)->isValid()) {
                $this->send(['html' => null]);
            }
            $slot['values'] = Blocks::values($module);
        }

        $this->send(['html' => Blocks::render($slot, $slice, $row['id'], $cell['id'])]);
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

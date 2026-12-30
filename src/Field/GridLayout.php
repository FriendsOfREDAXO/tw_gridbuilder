<?php

namespace FriendsOfRedaxo\TwGridBuilder\Field;

use Attribute;
use FriendsOfRedaxo\TwGridBuilder\Blocks;
use FriendsOfRedaxo\TwGridBuilder\Layout;
use Override;
use Redaxo\Core\Form\BoundField;
use Redaxo\Core\Form\Field\Field;
use Redaxo\Core\Form\Field\ReferencesItems;
use Redaxo\Core\Form\InvalidValueException;
use Redaxo\Core\Form\Reference;
use Redaxo\Core\Form\ValueType;
use Redaxo\Core\Translation\Translatable;

use function is_array;
use function is_string;

use const JSON_THROW_ON_ERROR;
use const JSON_UNESCAPED_SLASHES;
use const JSON_UNESCAPED_UNICODE;

/**
 * Layout des Rasters für eine `array`-Eigenschaft, siehe {@see Layout}.
 *
 * @internal
 */
#[Attribute(Attribute::TARGET_PROPERTY)]
final class GridLayout extends Field implements ReferencesItems
{
    #[Override]
    public function supports(ValueType $type): bool
    {
        return $type->isAnyOf('array');
    }

    #[Override]
    public function widget(BoundField $field): GridEditor
    {
        return new GridEditor($field->inputName, $field->id, is_string($field->raw) ? $field->raw : '', Blocks::emptySlice());
    }

    #[Override]
    public function toRaw(mixed $value): string
    {
        return json_encode(Layout::normalize($value), JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }

    /** @return array{rows: list<array<string, mixed>>} */
    #[Override]
    public function fromRaw(string|array|null $raw, ValueType $type): array
    {
        $data = is_string($raw) ? json_decode($raw, true) : null;
        // ohne JavaScript bliebe das Feld leer; das darf ein vorhandenes Layout nicht löschen
        if (!is_array($data) || !is_array($data['rows'] ?? null)) {
            throw new InvalidValueException(new Translatable('tw_gridbuilder_layout_missing'));
        }

        return Layout::normalize($data);
    }

    /** @return array{rows: list<array<string, mixed>>} */
    #[Override]
    public function encode(mixed $value): array
    {
        return Layout::mapSlots(Layout::normalize($value), static function (array $slot): array {
            unset($slot['raw']);

            return $slot;
        });
    }

    /** @return array{rows: list<array<string, mixed>>} */
    #[Override]
    public function decode(mixed $stored, ValueType $type): array
    {
        return Layout::normalize($stored);
    }

    /** @return list<Reference> Hintergründe, Links und alles, worauf die Module im Raster verweisen */
    #[Override]
    public function references(mixed $value): array
    {
        $layout = Layout::normalize($value);
        $references = [];
        foreach ($layout['rows'] as $row) {
            foreach ([$row, ...$row['cells']] as $item) {
                foreach (['bg_image', 'bg_video'] as $key) {
                    if ('' !== $item[$key]) {
                        $references[] = Reference::media($item[$key]);
                    }
                }
                if (ctype_digit($item['link'])) {
                    $references[] = Reference::article((int) $item['link']);
                }
            }
        }
        foreach (Layout::slots($layout) as $slot) {
            $references = [...$references, ...(Blocks::module($slot, Blocks::emptySlice())?->references() ?? [])];
        }

        return $references;
    }
}

<?php

namespace FriendsOfRedaxo\TwGridBuilder;

use Redaxo\Core\Content\ArticleSlice;

/**
 * Platz des Moduls, das gerade im Raster ausgegeben wird.
 *
 * Ein Modul im Raster ist kein eigener Block des Artikels: `$this->slice` ist dort der Block des Rasters. Für
 * eindeutige IDs im Markup taugt deshalb die Slot-ID:
 *
 *     $id = 'teaser-' . $this->slice->id . '-' . (GridContext::current()->slotId ?? '');
 */
final class GridContext
{
    private static ?self $current = null;

    private function __construct(
        /** Block des Rasters; beim Anlegen, vor dem ersten Speichern, mit der ID 0. */
        public readonly ArticleSlice $slice,
        public readonly string $rowId,
        public readonly string $cellId,
        public readonly string $slotId,
    ) {}

    /** `null`, wenn das Modul nicht im Raster steht. */
    public static function current(): ?self
    {
        return self::$current;
    }

    /**
     * @template T
     * @param callable(): T $callback
     * @return T
     *
     * @internal
     */
    public static function run(ArticleSlice $slice, string $rowId, string $cellId, string $slotId, callable $callback): mixed
    {
        $previous = self::$current;
        self::$current = new self($slice, $rowId, $cellId, $slotId);
        try {
            return $callback();
        } finally {
            self::$current = $previous;
        }
    }
}

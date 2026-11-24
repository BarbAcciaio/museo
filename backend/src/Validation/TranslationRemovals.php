<?php
declare(strict_types=1);
namespace Museo\Validation;

final class TranslationRemovals
{
    public static function fromInput(mixed $value): array
    {
        if (!is_array($value) || !array_is_list($value) || count($value) > 2 || array_diff($value, ['en', 'de']) !== []) throw new ContentValidationException(['removeTranslations' => 'Traduzioni da rimuovere non valide.']);
        return array_unique($value);
    }
}

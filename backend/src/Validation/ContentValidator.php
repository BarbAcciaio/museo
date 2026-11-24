<?php

declare(strict_types=1);

namespace Museo\Validation;

use DateTimeImmutable;
use DateTimeZone;

final class ContentValidator
{
    public function event(array $input): array
    {
        $errors = [];
        $slug = trim((string) ($input['slug'] ?? ''));
        if ($slug === '' || strlen($slug) > 160 || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/', $slug)) {
            $errors['slug'] = 'Lo slug deve contenere lettere minuscole, numeri e trattini.';
        }
        $category = trim((string) ($input['category'] ?? ''));
        if ($category === '' || strlen($category) > 80) {
            $errors['category'] = 'La categoria è obbligatoria e deve essere breve.';
        }
        $status = (string) ($input['status'] ?? 'draft');
        if (!in_array($status, ['draft', 'published', 'archived'], true)) {
            $errors['status'] = 'Stato non valido.';
        }
        $translations = $this->translations($input['translations'] ?? [], $errors);
        $eventStartAt = $this->date($input['eventStartAt'] ?? null, 'eventStartAt', $errors);
        $eventEndAt = $this->date($input['eventEndAt'] ?? null, 'eventEndAt', $errors);
        $publishAt = $this->date($input['publishAt'] ?? null, 'publishAt', $errors, true);
        if ($eventStartAt !== null && $eventEndAt !== null && $eventEndAt < $eventStartAt) {
            $errors['eventEndAt'] = 'La fine dell’evento non può precedere l’inizio.';
        }
        $sortOrder = filter_var($input['sortOrder'] ?? 0, FILTER_VALIDATE_INT);
        if ($sortOrder === false || $sortOrder < -100000 || $sortOrder > 100000) {
            $errors['sortOrder'] = 'Ordine non valido.';
        }
        $featured = filter_var($input['featured'] ?? false, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE);
        $cover = $input['coverMediaId'] ?? null;
        if ($cover === '' || $cover === null) $cover = null;
        else {
            $cover = filter_var($cover, FILTER_VALIDATE_INT, ['options' => ['min_range' => 1]]);
            if ($cover === false) $errors['coverMediaId'] = 'Copertina non valida.';
        }
        if ($featured === null) {
            $errors['featured'] = 'Valore evidenza non valido.';
        }
        if ($errors !== []) {
            throw new ContentValidationException($errors);
        }
        return [
            'slug' => $slug,
            'category' => $category,
            'status' => $status,
            'publishAt' => $publishAt,
            'eventStartAt' => $eventStartAt,
            'eventEndAt' => $eventEndAt,
            'sortOrder' => $sortOrder,
            'featured' => $featured,
            'coverMediaId' => $cover,
            'translations' => $translations,
        ];
    }

    private function translations(mixed $value, array &$errors): array
    {
        if (!is_array($value)) {
            $errors['translations'] = 'Traduzioni non valide.';
            return [];
        }
        $result = [];
        foreach ($value as $locale => $translation) {
            if (!in_array($locale, ['it', 'en', 'de'], true) || !is_array($translation)) {
                $errors['translations'] = 'Sono ammesse solo traduzioni IT, EN e DE.';
                continue;
            }
            $fields = [];
            foreach (['title' => 255, 'excerpt' => 20000, 'body' => 60000, 'location' => 255, 'seoTitle' => 255, 'seoDescription' => 320, 'altText' => 255] as $field => $maximum) {
                $raw = $translation[$field] ?? '';
                if (!is_string($raw)) {
                    $errors["translations.{$locale}.{$field}"] = 'Testo non valido.';
                    $fields[$field] = null;
                    continue;
                }
                $text = trim($raw);
                if (strlen($text) > $maximum) {
                    $errors["translations.{$locale}.{$field}"] = 'Il testo supera la lunghezza consentita.';
                }
                $fields[$field] = $text === '' ? null : $text;
            }
            if ($locale === 'it' && $fields['title'] === null) {
                $errors["translations.{$locale}.title"] = 'Il titolo è obbligatorio.';
            }
            if ($locale !== 'it' && $fields['title'] === null) $fields['title'] = '';
            $result[$locale] = $fields;
        }
        if (!isset($result['it']['title'])) {
            $errors['translations.it.title'] = 'Il titolo italiano è obbligatorio.';
        }
        return $result;
    }

    private function date(mixed $value, string $field, array &$errors, bool $asUtc = false): ?string
    {
        if ($value === null || $value === '') {
            return null;
        }
        if (!is_string($value)) {
            $errors[$field] = 'Data non valida.';
            return null;
        }
        $formats = [
            ['!Y-m-d\\TH:i', new DateTimeZone('Europe/Rome'), 'local'],
            ['!Y-m-d H:i:s', new DateTimeZone($asUtc ? 'UTC' : 'Europe/Rome'), 'database'],
        ];
        if ($asUtc) {
            $formats[] = ['!Y-m-d\\TH:i:s\\Z', new DateTimeZone('UTC'), 'utc'];
        }
        foreach ($formats as [$format, $timezone, $kind]) {
            $date = DateTimeImmutable::createFromFormat($format, $value, $timezone);
            $parseErrors = DateTimeImmutable::getLastErrors();
            if ($date !== false && ($parseErrors === false || ($parseErrors['warning_count'] === 0 && $parseErrors['error_count'] === 0))) {
                if ($kind === 'local' && $date->format('Y-m-d\\TH:i') !== $value) {
                    continue;
                }
                if ($asUtc) $date = $date->setTimezone(new DateTimeZone('UTC'));
                return $date->format('Y-m-d H:i:s');
            }
        }
        $errors[$field] = 'Data non valida.';
        return null;
    }
}

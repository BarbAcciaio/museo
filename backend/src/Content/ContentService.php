<?php

declare(strict_types=1);

namespace Museo\Content;

use Museo\Repository\ContentConflictException;
use Museo\Repository\ContentRepository;
use Museo\Validation\ContentValidationException;
use Museo\Validation\ContentValidator;
use Museo\Validation\TranslationRemovals;

final class ContentService
{
    public function __construct(private readonly ContentRepository $repository, private readonly ContentValidator $validator = new ContentValidator()) {}

    public function createEvent(array $input, ?string $sourceKey = null): array
    {
        $event = $this->validator->event($input);
        try {
            return $this->repository->adminEvent($this->repository->createEvent($event, $sourceKey));
        } catch (ContentConflictException) {
            throw new ContentValidationException(['slug' => 'Esiste già un evento con questo slug.']);
        }
    }

    public function updateEvent(int $id, array $changes): ?array
    {
        $existing = $this->repository->adminEvent($id);
        if ($existing === null) return null;
        $merged = array_replace($existing, $changes);
        if (isset($changes['translations'])) {
            $merged['translations'] = array_replace_recursive($existing['translations'], $changes['translations']);
        }
        $remove = TranslationRemovals::fromInput($changes['removeTranslations'] ?? []);
        foreach ($remove as $locale) unset($merged['translations'][$locale]);
        $event = $this->validator->event($merged);
        $event['removeTranslations'] = $remove;
        try {
            if (!$this->repository->updateEvent($id, $event)) return null;
        } catch (ContentConflictException) {
            throw new ContentValidationException(['slug' => 'Esiste già un evento con questo slug.']);
        }
        return $this->repository->adminEvent($id);
    }

    public function archiveEvent(int $id): bool { return $this->repository->archiveEvent($id); }
    public function adminEvent(int $id): ?array { return $this->repository->adminEvent($id); }
    public function adminEvents(array $filters = []): array { return $this->repository->adminEvents($filters); }
    public function publicEvents(string $locale = 'it', ?string $category = null): array { return $this->repository->publicEvents($locale, $category); }
}

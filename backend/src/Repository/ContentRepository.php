<?php

declare(strict_types=1);

namespace Museo\Repository;

use PDO;
use PDOException;
use DateTimeImmutable;
use DateTimeZone;

final class ContentRepository
{
    public function __construct(private readonly PDO $database) {}
    public function isApprovedMedia(int $id): bool { $q = $this->database->prepare('SELECT 1 FROM media WHERE id=? AND approved=1'); $q->execute([$id]); return (bool) $q->fetchColumn(); }

    public function createEvent(array $event, ?string $sourceKey = null): int
    {
        $this->database->beginTransaction();
        try {
            \Museo\Media\ApprovedMedia::lock($this->database,$event['coverMediaId']);
            $statement = $this->database->prepare('INSERT INTO content_items (type, slug, category, status, publish_at, event_start_at, event_end_at, sort_order, featured, cover_media_id) VALUES (\'event\', ?, ?, ?, ?, ?, ?, ?, ?, ?)');
            $statement->execute([$event['slug'], $event['category'], $event['status'], $event['publishAt'], $event['eventStartAt'], $event['eventEndAt'], $event['sortOrder'], (int) $event['featured'], $event['coverMediaId']]);
            $id = (int) $this->database->lastInsertId();
            $this->saveTranslations($id, $event['translations']);
            if ($sourceKey !== null) \Museo\Content\CustomerProvenance::record($this->database,$sourceKey,$id);
            $this->database->commit();
            return $id;
        } catch (PDOException $exception) {
            if ($this->database->inTransaction()) $this->database->rollBack();
            if ($exception->getCode() === '23000') throw new ContentConflictException('slug');
            throw $exception;
        } catch (\Throwable $exception) {
            if ($this->database->inTransaction()) $this->database->rollBack();
            throw $exception;
        }
    }

    public function updateEvent(int $id, array $event): bool
    {
        $this->database->beginTransaction();
        try {
            $owner=$this->database->prepare("SELECT id FROM content_items WHERE id=? AND type='event' FOR UPDATE");$owner->execute([$id]);
            if(!$owner->fetchColumn()){$this->database->rollBack();return false;}
            \Museo\Media\ApprovedMedia::lock($this->database,$event['coverMediaId']);
            $statement = $this->database->prepare('UPDATE content_items SET slug = ?, category = ?, status = ?, publish_at = ?, event_start_at = ?, event_end_at = ?, sort_order = ?, featured = ?, cover_media_id = ? WHERE id = ? AND type = \'event\'');
            $statement->execute([$event['slug'], $event['category'], $event['status'], $event['publishAt'], $event['eventStartAt'], $event['eventEndAt'], $event['sortOrder'], (int) $event['featured'], $event['coverMediaId'], $id]);
            if ($statement->rowCount() === 0 && $this->findAdminEvent($id) === null) {
                $this->database->rollBack();
                return false;
            }
            $this->saveTranslations($id, $event['translations']);
            $remove = $this->database->prepare('DELETE FROM content_translations WHERE content_id = ? AND locale = ?');
            foreach ($event['removeTranslations'] ?? [] as $locale) $remove->execute([$id, $locale]);
            $this->database->commit();
            return true;
        } catch (PDOException $exception) {
            if ($this->database->inTransaction()) $this->database->rollBack();
            if ($exception->getCode() === '23000') throw new ContentConflictException('slug');
            throw $exception;
        } catch (\Throwable $exception) {
            if ($this->database->inTransaction()) $this->database->rollBack();
            throw $exception;
        }
    }

    public function archiveEvent(int $id): bool
    {
        $statement = $this->database->prepare('UPDATE content_items SET status = \'archived\' WHERE id = ? AND type = \'event\'');
        $statement->execute([$id]);
        return $statement->rowCount() > 0 || $this->findAdminEvent($id) !== null;
    }

    public function adminEvent(int $id): ?array
    {
        $statement = $this->database->prepare('SELECT id, slug, category, status, publish_at, event_start_at, event_end_at, sort_order, featured, cover_media_id FROM content_items WHERE id = ? AND type = \'event\'');
        $statement->execute([$id]);
        $event = $statement->fetch();
        if (!is_array($event)) return null;
        $event = $this->normalizeEvent($event);
        $translations = $this->database->prepare('SELECT locale, title, excerpt, body, location, seo_title, seo_description, alt_text FROM content_translations WHERE content_id = ? ORDER BY locale');
        $translations->execute([$id]);
        foreach ($translations->fetchAll() as $translation) {
            $event['translations'][$translation['locale']] = [
                'title' => $translation['title'], 'excerpt' => $translation['excerpt'], 'body' => $translation['body'],
                'location' => $translation['location'], 'seoTitle' => $translation['seo_title'],
                'seoDescription' => $translation['seo_description'], 'altText' => $translation['alt_text'],
            ];
        }
        return $event;
    }

    public function adminEvents(array $filters): array
    {
        $where = ['c.type = \'event\''];
        $parameters = [];
        foreach (['status', 'category'] as $filter) {
            if (isset($filters[$filter]) && $filters[$filter] !== '') {
                $where[] = "c.{$filter} = ?";
                $parameters[] = $filters[$filter];
            }
        }
        if (isset($filters['year']) && $filters['year'] !== '') {
            $where[] = 'YEAR(c.event_start_at) = ?';
            $parameters[] = (int) $filters['year'];
        }
        $sql = 'SELECT c.id, c.slug, c.category, c.status, c.publish_at, c.event_start_at, c.event_end_at, c.sort_order, c.featured, t.title, t.excerpt '
            . 'FROM content_items c LEFT JOIN content_translations t ON t.content_id = c.id AND t.locale = \'it\' WHERE ' . implode(' AND ', $where)
            . ' ORDER BY c.event_start_at IS NULL ASC, c.event_start_at ASC, c.sort_order ASC, c.id DESC';
        $statement = $this->database->prepare($sql);
        $statement->execute($parameters);
        return array_map(fn (array $event): array => $this->normalizeEvent($event), $statement->fetchAll());
    }

    public function publicEvents(string $locale, ?string $category, ?string $slug = null): array
    {
        $locale = in_array($locale, ['it', 'en', 'de'], true) ? $locale : 'it';
        $sql = 'SELECT requested.title AS requested_title, requested.excerpt AS requested_excerpt, requested.body AS requested_body, requested.location AS requested_location, requested.seo_title AS requested_seo_title, requested.seo_description AS requested_seo_description, m.alt_it, m.alt_en, m.alt_de, c.id, c.slug, c.category, c.event_start_at, c.event_end_at, c.sort_order, c.featured, m.id AS cover_id, COALESCE(NULLIF(CASE WHEN ? = \'en\' THEN m.alt_en WHEN ? = \'de\' THEN m.alt_de ELSE m.alt_it END, \'\'), m.alt_it) AS cover_alt, '
            . 'COALESCE(NULLIF(requested.title, \'\'), italian.title) AS title, COALESCE(NULLIF(requested.excerpt, \'\'), italian.excerpt) AS excerpt, '
            . 'COALESCE(NULLIF(requested.body, \'\'), italian.body) AS body, COALESCE(NULLIF(requested.location, \'\'), italian.location) AS location, '
            . 'COALESCE(NULLIF(requested.seo_title, \'\'), italian.seo_title) AS seo_title, COALESCE(NULLIF(requested.seo_description, \'\'), italian.seo_description) AS seo_description '
            . 'FROM content_items c LEFT JOIN media m ON m.id = c.cover_media_id AND m.approved = 1 AND TRIM(m.alt_it) <> \'\' INNER JOIN content_translations italian ON italian.content_id = c.id AND italian.locale = \'it\' '
            . 'LEFT JOIN content_translations requested ON requested.content_id = c.id AND requested.locale = ? '
            . 'WHERE c.type = \'event\' AND c.status = \'published\' AND (c.publish_at IS NULL OR c.publish_at <= UTC_TIMESTAMP())';
        $parameters = [$locale, $locale, $locale];
        if ($category !== null && $category !== '') {
            $sql .= ' AND c.category = ?';
            $parameters[] = $category;
        }
        if ($slug !== null) { $sql .= ' AND c.slug = ?'; $parameters[] = $slug; }
        $sql .= ' ORDER BY c.event_start_at IS NULL ASC, c.event_start_at DESC, c.sort_order ASC, c.id DESC';
        $statement = $this->database->prepare($sql);
        $statement->execute($parameters);
        return array_map(static fn (array $row): array => [
            'id' => (int) $row['id'], 'slug' => $row['slug'], 'category' => $row['category'],
            'eventStartAt' => $row['event_start_at'], 'eventEndAt' => $row['event_end_at'],
            'featured' => (bool) $row['featured'], 'archived' => $row['event_start_at'] !== null
                && substr($row['event_start_at'], 0, 10) < (new DateTimeImmutable('now', new DateTimeZone('Europe/Rome')))->format('Y-m-d'),
            'title' => $row['title'], 'excerpt' => $row['excerpt'],
            'body' => $row['body'], 'location' => $row['location'], 'seoTitle' => $row['seo_title'],
            'seoDescription' => $row['seo_description'],
            'fieldLocales' => array_combine(['title','excerpt','body','location','seoTitle','seoDescription'],array_map(static fn($key)=>trim((string)($row['requested_'.$key]??''))!==''?$locale:'it',['title','excerpt','body','location','seo_title','seo_description'])),
            'coverAltLocale' => trim((string)($row['alt_'.$locale]??''))!==''?$locale:'it',
            'coverUrl' => $row['cover_id'] ? '/api/v1/media/' . $row['cover_id'] : null, 'coverAlt' => $row['cover_alt'],
        ], $statement->fetchAll());
    }

    public function publicEvent(string $slug, string $locale = 'it'): ?array
    {
        return $this->publicEvents($locale, null, $slug)[0] ?? null;
    }

    private function saveTranslations(int $id, array $translations): void
    {
        $statement = $this->database->prepare(
            'INSERT INTO content_translations (content_id, locale, title, excerpt, body, location, seo_title, seo_description, alt_text) '
            . 'VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title = VALUES(title), excerpt = VALUES(excerpt), body = VALUES(body), location = VALUES(location), seo_title = VALUES(seo_title), seo_description = VALUES(seo_description), alt_text = VALUES(alt_text)'
        );
        foreach ($translations as $locale => $translation) {
            $statement->execute([$id, $locale, $translation['title'], $translation['excerpt'], $translation['body'], $translation['location'], $translation['seoTitle'], $translation['seoDescription'], $translation['altText']]);
        }
    }

    private function findAdminEvent(int $id): ?array
    {
        $statement = $this->database->prepare('SELECT id FROM content_items WHERE id = ? AND type = \'event\'');
        $statement->execute([$id]);
        return $statement->fetchColumn() ? ['id' => $id] : null;
    }

    private function normalizeEvent(array $event): array
    {
        return [
            'id' => (int) $event['id'], 'slug' => $event['slug'], 'category' => $event['category'],
            'status' => $event['status'], 'publishAt' => $this->formatUtc($event['publish_at']), 'eventStartAt' => $event['event_start_at'],
            'eventEndAt' => $event['event_end_at'], 'sortOrder' => (int) $event['sort_order'],
            'featured' => (bool) $event['featured'], 'title' => $event['title'] ?? null, 'excerpt' => $event['excerpt'] ?? null,
            'coverMediaId' => isset($event['cover_media_id']) ? (int) $event['cover_media_id'] : null,
            'translations' => [],
        ];
    }

    private function formatUtc(?string $value): ?string
    {
        if ($value === null) return null;
        $date = DateTimeImmutable::createFromFormat('!Y-m-d H:i:s', $value, new DateTimeZone('UTC'));
        return $date === false ? null : $date->format('Y-m-d\\TH:i:s\\Z');
    }
}

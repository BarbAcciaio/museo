<?php
declare(strict_types=1);

namespace Museo\Content;

use Museo\Validation\ContentValidator;
use Museo\Validation\ContentValidationException;
use Museo\Validation\TranslationRemovals;
use PDO;
use PDOException;

final class EditorialContent
{
    private const TYPES = ['pages' => 'page', 'faqs' => 'faq', 'settings' => 'setting', 'collections' => 'collection', 'rooms' => 'room', 'education' => 'education', 'legal' => 'legal', 'videos' => 'video'];
    public function __construct(private readonly PDO $db) {}

    private function type(string $type): string
    {
        if (!isset(self::TYPES[$type])) throw new \InvalidArgumentException('Tipo non valido.');
        return self::TYPES[$type];
    }

    public function create(string $type, array $input, ?string $sourceKey = null): array
    {
        $kind = $this->type($type);
        $data = $this->validate($input, $type);
        $this->db->beginTransaction();
        try {
            $this->assertCover($data['coverMediaId']);
            $q = $this->db->prepare('INSERT INTO content_items (type, slug, status, sort_order, publish_at, cover_media_id) VALUES (?, ?, ?, ?, ?, ?)');
            $q->execute([$kind, $data['slug'], $data['status'], $data['sortOrder'], $data['publishAt'], $data['coverMediaId']]);
            $id = (int) $this->db->lastInsertId();
            $this->translations($id, $data['translations']);
            if ($sourceKey !== null) CustomerProvenance::record($this->db,$sourceKey,$id);
            $this->db->commit();
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            if ($e instanceof PDOException && $e->getCode() === '23000') throw new ContentValidationException(['slug' => 'Slug già utilizzato.']);
            throw $e;
        }
        return $this->find($type, $id);
    }

    public function update(string $type, int $id, array $changes): ?array
    {
        $current = $this->find($type, $id);
        if ($current === null) return null;
        $merged = array_replace($current, $changes);
        if (isset($changes['translations'])) $merged['translations'] = array_replace_recursive($current['translations'], $changes['translations']);
        $remove = TranslationRemovals::fromInput($changes['removeTranslations'] ?? []);
        foreach ($remove as $locale) unset($merged['translations'][$locale]);
        $data = $this->validate($merged, $type);
        $this->db->beginTransaction();
        try {
            $owner=$this->db->prepare('SELECT id FROM content_items WHERE id=? AND type=? FOR UPDATE');$owner->execute([$id,$this->type($type)]);
            if(!$owner->fetchColumn()){$this->db->rollBack();return null;}
            $this->assertCover($data['coverMediaId']);
            $q = $this->db->prepare('UPDATE content_items SET slug=?, status=?, sort_order=?, publish_at=?, cover_media_id=? WHERE id=? AND type=?');
            $q->execute([$data['slug'], $data['status'], $data['sortOrder'], $data['publishAt'], $data['coverMediaId'], $id, $this->type($type)]);
            $this->translations($id, $data['translations']);
            $removeStatement = $this->db->prepare('DELETE FROM content_translations WHERE content_id=? AND locale=?');
            foreach ($remove as $locale) $removeStatement->execute([$id, $locale]);
            $this->db->commit();
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            if ($e instanceof PDOException && $e->getCode() === '23000') throw new ContentValidationException(['slug' => 'Slug già utilizzato.']);
            throw $e;
        }
        return $this->find($type, $id);
    }

    public function archive(string $type, int $id): bool { return $this->update($type, $id, ['status' => 'archived']) !== null; }

    public function find(string $type, int $id): ?array
    {
        $q = $this->db->prepare('SELECT id, slug, status, sort_order, publish_at, cover_media_id FROM content_items WHERE type=? AND id=?');
        $q->execute([$this->type($type), $id]);
        $row = $q->fetch(PDO::FETCH_ASSOC);
        if (!$row) return null;
        $q = $this->db->prepare('SELECT locale, title, excerpt, body, location, seo_title, seo_description, alt_text FROM content_translations WHERE content_id=?');
        $q->execute([$id]);
        $translations = [];
        foreach ($q->fetchAll(PDO::FETCH_ASSOC) as $t) $translations[$t['locale']] = ['title' => $t['title'], 'excerpt' => $t['excerpt'] ?? '', 'body' => $t['body'] ?? '', 'location' => $t['location'] ?? '', 'seoTitle' => $t['seo_title'] ?? '', 'seoDescription' => $t['seo_description'] ?? '', 'altText' => $t['alt_text'] ?? ''];
        return ['id' => (int) $row['id'], 'slug' => $row['slug'], 'status' => $row['status'], 'sortOrder' => (int) $row['sort_order'], 'publishAt' => $row['publish_at'] === null ? null : str_replace(' ', 'T', $row['publish_at']) . 'Z', 'coverMediaId' => $row['cover_media_id'] === null ? null : (int) $row['cover_media_id'], 'translations' => $translations];
    }

    public function all(string $type): array
    {
        $q = $this->db->prepare('SELECT id FROM content_items WHERE type=? ORDER BY sort_order, id');
        $q->execute([$this->type($type)]);
        return array_map(fn ($id) => $this->find($type, (int) $id), $q->fetchAll(PDO::FETCH_COLUMN));
    }

    public function publicItem(string $type, string $slug, string $locale): ?array
    {
        return \Museo\Database\Snapshot::read($this->db,fn()=> $this->readPublicItem($type,$slug,$locale));
    }
    private function readPublicItem(string $type,string $slug,string $locale): ?array
    {
        $q = $this->db->prepare("SELECT id FROM content_items WHERE type=? AND slug=? AND status='published' AND (publish_at IS NULL OR publish_at <= UTC_TIMESTAMP())");
        $q->execute([$this->type($type), $slug]);
        $id = $q->fetchColumn();
        if (!$id) return null;
        $item = $this->find($type, (int) $id);
        $it = $item['translations']['it'];
        $requested = $item['translations'][in_array($locale, ['it', 'en', 'de'], true) ? $locale : 'it'] ?? [];
        $fieldLocales=[];
        $locale=in_array($locale,['it','en','de'],true)?$locale:'it';
        foreach ($it as $key=>$value) { $actual=trim((string)($requested[$key]??''))!==''?$locale:'it'; $fieldLocales[$key]=$actual; if($actual==='it')$requested[$key]=$value; }
        $item['fieldLocales']=$fieldLocales;
        $item['coverAltLocale']=$locale;
        $item['coverUrl'] = null;
        $item['coverAlt'] = '';
        if ($item['coverMediaId'] !== null) {
            $media = $this->db->prepare('SELECT id, alt_it, alt_en, alt_de FROM media WHERE id=? AND approved=1 AND TRIM(alt_it)<>\'\'');
            $media->execute([$item['coverMediaId']]);
            $cover = $media->fetch(PDO::FETCH_ASSOC);
            if (is_array($cover)) {
                $coverLocale = in_array($locale, ['it', 'en', 'de'], true) ? $locale : 'it';
                $item['coverUrl'] = '/api/v1/media/' . (int) $cover['id'];
                $item['coverAlt'] = $cover['alt_' . $coverLocale] ?: $cover['alt_it'];
                $item['coverAltLocale'] = $cover['alt_' . $coverLocale] ? $coverLocale : 'it';
            }
        }
        unset($item['translations'], $item['status'], $item['publishAt'], $item['coverMediaId']);
        return array_merge($item, $requested);
    }

    private function assertCover(?int $mediaId): void
    {
        \Museo\Media\ApprovedMedia::lock($this->db,$mediaId);
    }

    private function validate(array $input, string $type): array
    {
        $input['category'] = 'editorial';
        $data = (new ContentValidator())->event($input);
        if ($type === 'videos') {
            foreach ($data['translations'] as $locale => $translation) {
                $url = $translation['body'];
                if (($locale === 'it' || $url !== null) && !$this->validVideoUrl($url ?? '')) throw new ContentValidationException(["translations.{$locale}.body" => 'URL video non valido.']);
            }
        }
        return $data;
    }

    private function validVideoUrl(string $url): bool
    {
        return preg_match('~^https://(?:youtu\.be/[A-Za-z0-9_-]{11}|(?:www\.)?youtube\.com/watch\?v=[A-Za-z0-9_-]{11}|(?:www\.)?vimeo\.com/[0-9]{1,12})$~D', $url) === 1;
    }

    private function translations(int $id, array $translations): void
    {
        $q = $this->db->prepare('INSERT INTO content_translations (content_id, locale, title, excerpt, body, location, seo_title, seo_description, alt_text) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=VALUES(title), excerpt=VALUES(excerpt), body=VALUES(body), location=VALUES(location), seo_title=VALUES(seo_title), seo_description=VALUES(seo_description), alt_text=VALUES(alt_text)');
        foreach ($translations as $locale => $t) $q->execute([$id, $locale, $t['title'], $t['excerpt'], $t['body'], $t['location'], $t['seoTitle'], $t['seoDescription'], $t['altText']]);
    }
}

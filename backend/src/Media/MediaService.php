<?php
declare(strict_types=1);
namespace Museo\Media;

use PDO;

final class MediaService
{
    public function __construct(private readonly PDO $db, private readonly string $directory) {}

    public function store(string $source, string $name, array $metadata): array
    {
        $alt = trim((string) ($metadata['alt_it'] ?? ''));
        $info = (new ImageValidator())->validate($source, $name, $alt);
        $title = trim((string) ($metadata['title'] ?? ''));
        $en = trim((string) ($metadata['alt_en'] ?? ''));
        $de = trim((string) ($metadata['alt_de'] ?? ''));
        $category = (string) ($metadata['category'] ?? 'museum');
        if (strlen($title) > 255 || strlen($en) > 255 || strlen($de) > 255 || !in_array($category, ['museum', 'eventi', 'presepe', 'casa', 'hero'], true)) throw new \InvalidArgumentException('Metadati non validi.');
        if (!is_dir($this->directory) && !mkdir($this->directory, 0750, true) && !is_dir($this->directory)) throw new \RuntimeException('Archivio non disponibile.');
        $extension = ['image/png' => 'png', 'image/jpeg' => 'jpg', 'image/webp' => 'webp'][$info['mime']];
        $storage = bin2hex(random_bytes(24)) . '.' . $extension;
        $target = $this->directory . DIRECTORY_SEPARATOR . $storage;
        $image = @imagecreatefromstring((string) file_get_contents($source));
        if (!$image) throw new \InvalidArgumentException('Immagine danneggiata.');
        if ($info['mime'] === 'image/jpeg') {
            if (!function_exists('exif_read_data')) throw new \RuntimeException('Estensione EXIF non disponibile.');
            $exif = @exif_read_data($source);
            $orientation = (int) ($exif['Orientation'] ?? 1);
            if (in_array($orientation, [2, 5, 7], true)) imageflip($image, IMG_FLIP_HORIZONTAL);
            if ($orientation === 4) imageflip($image, IMG_FLIP_VERTICAL);
            $angle = match ($orientation) { 3 => 180, 5, 8 => 90, 6, 7 => -90, default => 0 };
            if ($angle !== 0) {
                $rotated = imagerotate($image, $angle, 0);
                if ($rotated === false) throw new \RuntimeException('Orientamento immagine non riuscito.');
                $image = $rotated;
            }
        }
        $info['width'] = imagesx($image); $info['height'] = imagesy($image);
        imagealphablending($image, false); imagesavealpha($image, true);
        $ok = match ($info['mime']) { 'image/png' => imagepng($image, $target), 'image/jpeg' => imagejpeg($image, $target, 90), 'image/webp' => imagewebp($image, $target, 90) };
        if (!$ok) { @unlink($target); throw new \RuntimeException('Salvataggio immagine fallito.'); }
        try {
            $q = $this->db->prepare('INSERT INTO media (storage_name,mime_type,byte_size,width,height,title,alt_it,alt_en,alt_de,category) VALUES (?,?,?,?,?,?,?,?,?,?)');
            $q->execute([$storage, $info['mime'], filesize($target), $info['width'], $info['height'], $title, $alt, $en, $de, $category]);
        } catch (\Throwable $e) { @unlink($target); throw $e; }
        return $this->find((int) $this->db->lastInsertId());
    }

    public function find(int $id): ?array
    {
        $q = $this->db->prepare('SELECT * FROM media WHERE id=?'); $q->execute([$id]); $r = $q->fetch(PDO::FETCH_ASSOC);
        if (!$r) return null;
        return $this->normalize($r);
    }

    private function normalize(array $r): array
    {
        return ['sourceUrl' => $r['source_url'] ?? null, 'id' => (int) $r['id'], 'storageName' => $r['storage_name'], 'mime' => $r['mime_type'], 'size' => (int) $r['byte_size'], 'width' => (int) $r['width'], 'height' => (int) $r['height'], 'title' => $r['title'], 'alt_it' => $r['alt_it'], 'alt_en' => $r['alt_en'], 'alt_de' => $r['alt_de'], 'category' => $r['category'], 'approved' => (bool) $r['approved'], 'url' => '/api/v1/media/' . $r['id']];
    }

    public function all(): array
    {
        $rows = $this->db->query('SELECT * FROM media ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
        $usages=[];
        foreach($this->db->query("SELECT cover_media_id AS mediaId,id AS contentId,type,slug,'cover' AS role FROM content_items WHERE cover_media_id IS NOT NULL UNION ALL SELECT cm.media_id AS mediaId,c.id AS contentId,c.type,c.slug,cm.usage_type AS role FROM content_media cm JOIN content_items c ON c.id=cm.content_id")->fetchAll(PDO::FETCH_ASSOC) as $use) { $id=(int)$use['mediaId']; unset($use['mediaId']); $usages[$id][]=$use; }
        return array_map(fn ($row) => array_merge($this->normalize($row), ['usages'=>$usages[(int)$row['id']]??[]]), $rows);
    }

    public function setApproved(int $id, bool $approved): bool
    {
        return $this->update($id, ['approved' => $approved]) !== null;
    }

    public function update(int $id, array $input): ?array
    {
        $textFields = ['title', 'alt_it', 'alt_en', 'alt_de', 'category'];
        if (!$input || array_diff(array_keys($input), [...$textFields, 'approved'])) throw new \InvalidArgumentException('Campi immagine non validi.');
        foreach ($textFields as $field) {
            if (!array_key_exists($field, $input)) continue;
            if (!is_string($input[$field])) throw new \InvalidArgumentException('I testi immagine devono essere stringhe.');
            $input[$field] = trim($input[$field]);
            if (preg_match('/^.{0,255}$/usD', $input[$field]) !== 1) throw new \InvalidArgumentException('Ogni testo immagine può contenere al massimo 255 caratteri.');
        }
        if (array_key_exists('approved', $input) && !is_bool($input['approved'])) throw new \InvalidArgumentException('Stato non valido.');
        if (isset($input['category']) && !in_array($input['category'], ['museum', 'eventi', 'presepe', 'casa', 'hero'], true)) throw new \InvalidArgumentException('Categoria immagine non valida.');
        $this->db->beginTransaction();
        try {
            $lock = $this->db->prepare('SELECT * FROM media WHERE id=? FOR UPDATE');
            $lock->execute([$id]);
            $item = $lock->fetch(PDO::FETCH_ASSOC);
            if (!$item) { $this->db->rollBack(); return null; }
            $next = array_replace($item, $input);
            if ((array_intersect(array_keys($input), $textFields) || $next['approved']) && trim($next['alt_it']) === '') throw new \InvalidArgumentException('Il testo alternativo italiano è obbligatorio.');
            $q = $this->db->prepare('UPDATE media SET title=?,alt_it=?,alt_en=?,alt_de=?,category=?,approved=? WHERE id=?');
            $q->execute([$next['title'], $next['alt_it'], $next['alt_en'], $next['alt_de'], $next['category'], (int) $next['approved'], $id]);
            $updated = $this->find($id);
            $this->db->commit();
            return $updated;
        } catch (\Throwable $e) {
            if ($this->db->inTransaction()) $this->db->rollBack();
            throw $e;
        }
    }

    public function publicItems(string $locale): array
    {
        $locale = in_array($locale, ['it', 'en', 'de'], true) ? $locale : 'it';
        $rows = $this->db->query('SELECT id, title, category, width, height, alt_it, alt_en, alt_de FROM media WHERE approved=1 ORDER BY id DESC')->fetchAll(PDO::FETCH_ASSOC);
        return array_map(static fn ($m) => ['id' => (int) $m['id'], 'url' => '/api/v1/media/' . $m['id'], 'title' => $m['title'], 'category' => $m['category'], 'width' => (int) $m['width'], 'height' => (int) $m['height'], 'alt' => $m['alt_' . $locale] ?: $m['alt_it']], $rows);
    }

    public function publicFile(int $id): ?array
    {
        $item = $this->find($id);
        if (!$item || !$item['approved']) return null;
        $path = $this->directory . DIRECTORY_SEPARATOR . $item['storageName'];
        return is_file($path) ? ['path' => $path, 'mime' => $item['mime']] : null;
    }

    public function adminFile(int $id): ?array
    {
        $item = $this->find($id);
        if (!$item) return null;
        $path = $this->directory . DIRECTORY_SEPARATOR . $item['storageName'];
        return is_file($path) ? ['path' => $path, 'mime' => $item['mime']] : null;
    }

    public function delete(int $id): bool
    {
        $this->db->beginTransaction();
        try {
            $lock = $this->db->prepare('SELECT storage_name FROM media WHERE id=? FOR UPDATE'); $lock->execute([$id]);
            $storageName = $lock->fetchColumn();
            if ($storageName === false) { $this->db->rollBack(); return false; }
            $used = $this->db->prepare('SELECT 1 FROM content_items WHERE cover_media_id=? LIMIT 1'); $used->execute([$id]);
            if ($used->fetchColumn()) throw new \RuntimeException('Immagine utilizzata.');
            $used = $this->db->prepare('SELECT 1 FROM content_media WHERE media_id=? LIMIT 1'); $used->execute([$id]);
            if ($used->fetchColumn()) throw new \RuntimeException('Immagine utilizzata.');
            $q = $this->db->prepare('DELETE FROM media WHERE id=?'); $q->execute([$id]);
            $this->db->commit();
        } catch (\Throwable $e) { if ($this->db->inTransaction()) $this->db->rollBack(); throw $e; }
        @unlink($this->directory . DIRECTORY_SEPARATOR . $storageName);
        return true;
    }
}

<?php
declare(strict_types=1);
namespace Museo\Tests\Media;

use Museo\Config;
use Museo\Database\Connection;
use Museo\Media\MediaService;
use PHPUnit\Framework\TestCase;

final class MediaServiceTest extends TestCase
{
    public function testMetadataCanBeEditedWithoutChangingFileApprovalOrAssignments(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $db->beginTransaction();
        try {
            $db->prepare("INSERT INTO media (storage_name,mime_type,byte_size,width,height,title,alt_it,alt_en,alt_de,category,approved,source_url) VALUES (?,'image/png',10,2,2,'Prima','Interno','Interior','Innen','museum',1,'https://example.com/original.png')")
                ->execute(['metadata-test-' . bin2hex(random_bytes(6)) . '.png']);
            $id = (int) $db->lastInsertId();
            // The update owns its transaction, just as an HTTP request does.
            $db->commit();
            $service = new MediaService($db, '/unused');
            $before = $service->find($id);
            $db->prepare("INSERT INTO content_items (type,slug,status,cover_media_id) VALUES ('event',?,'draft',?)")->execute(['metadata-test-' . $id, $id]);
            $contentId = (int) $db->lastInsertId();
            $updated = $service->update($id, ['title' => ' Nuovo titolo ', 'alt_it' => ' Sala del museo ', 'alt_en' => '', 'alt_de' => ' Museumssaal ', 'category' => 'casa']);
            self::assertSame('Nuovo titolo', $updated['title']);
            self::assertSame('Sala del museo', $updated['alt_it']);
            self::assertSame('', $updated['alt_en']);
            self::assertSame('Museumssaal', $updated['alt_de']);
            self::assertSame('casa', $updated['category']);
            foreach (['id','storageName','sourceUrl','mime','size','width','height','approved','url'] as $key) self::assertSame($before[$key], $updated[$key]);
            $cover = $db->prepare('SELECT cover_media_id FROM content_items WHERE id=?');
            $cover->execute([$contentId]);
            self::assertSame($id, (int) $cover->fetchColumn());
            $public = array_values(array_filter($service->publicItems('en'), fn ($item) => $item['id'] === $id));
            self::assertSame('Sala del museo', $public[0]['alt']);
            self::assertSame('Nuovo titolo', $public[0]['title']);
            $partial = $service->update($id, ['title' => 'Solo titolo']);
            self::assertSame('Museumssaal', $partial['alt_de']);
            self::assertSame('Sala del museo', $partial['alt_it']);
            foreach ([['alt_it' => ' '], ['title' => []], ['alt_en' => null], ['category' => 'bad'], ['title' => str_repeat('a', 256)], ['approved' => 'false'], ['storageName' => 'renamed.png'], []] as $invalid) {
                try { $service->update($id, $invalid); self::fail('Invalid metadata accepted'); }
                catch (\InvalidArgumentException) { self::assertSame($partial, $service->find($id)); }
            }
            self::assertSame(str_repeat('à', 255), $service->update($id, ['title' => str_repeat('à', 255)])['title']);
            self::assertFalse($service->update($id, ['approved' => false])['approved']);
            self::assertSame('Sala del museo', $service->find($id)['alt_it']);
        } finally {
            if ($db->inTransaction()) $db->rollBack();
            if (isset($contentId)) $db->prepare('DELETE FROM content_items WHERE id=?')->execute([$contentId]);
            if (isset($id)) $db->prepare('DELETE FROM media WHERE id=?')->execute([$id]);
        }
    }

    public function testJpegOrientationIsAppliedBeforeMetadataIsRemoved(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $dir = sys_get_temp_dir() . '/museo-orient-' . bin2hex(random_bytes(6)); mkdir($dir);
        $path = $dir . '/source.jpg'; imagejpeg(imagecreatetruecolor(2, 3), $path);
        $jpeg = file_get_contents($path);
        $tiff = "MM\x00\x2a\x00\x00\x00\x08\x00\x01\x01\x12\x00\x03\x00\x00\x00\x01\x00\x06\x00\x00\x00\x00\x00\x00";
        $exif = "Exif\x00\x00" . $tiff;
        file_put_contents($path, substr($jpeg, 0, 2) . "\xff\xe1" . pack('n', strlen($exif) + 2) . $exif . substr($jpeg, 2));
        try {
            $item = (new MediaService($db, $dir))->store($path, 'test.jpg', ['alt_it' => 'Foto']);
            self::assertSame([3, 2], [$item['width'], $item['height']]);
        } finally {
            if (isset($item)) { $db->prepare('DELETE FROM media WHERE id=?')->execute([$item['id']]); unlink($dir . '/' . $item['storageName']); }
            unlink($path); rmdir($dir);
        }
    }
    public function testUploadPublicationAndRemoval(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $dir = sys_get_temp_dir() . '/museo-media-' . bin2hex(random_bytes(6));
        mkdir($dir);
        $source = $dir . '/source.png';
        $image = imagecreatetruecolor(2, 2);
        imagepng($image, $source);
        $service = new MediaService($db, $dir);
        try {
            $item = $service->store($source, 'photo.png', ['title' => 'Foto', 'alt_it' => 'Interno', 'alt_en' => 'Interior', 'category' => 'museum']);
            self::assertFileExists($dir . '/' . $item['storageName']);
            self::assertNull($service->publicFile($item['id']));
            $service->setApproved($item['id'], true);
            self::assertSame('Interno', $service->publicItems('de')[0]['alt']);
            self::assertSame('Interior', $service->publicItems('en')[0]['alt']);
            $db->prepare("INSERT INTO content_items (type,slug,status,cover_media_id) VALUES ('event',?,'draft',?)")->execute(['media-test-' . $item['id'], $item['id']]);
            try {
                $service->delete($item['id']);
                self::fail('In-use image must not be deleted');
            } catch (\RuntimeException) { self::assertFileExists($dir . '/' . $item['storageName']); }
            $db->prepare('DELETE FROM content_items WHERE cover_media_id=?')->execute([$item['id']]);
            self::assertTrue($service->delete($item['id']));
            self::assertFileDoesNotExist($dir . '/' . $item['storageName']);
        } finally {
            if (isset($item)) $db->prepare('DELETE FROM content_items WHERE cover_media_id=?')->execute([$item['id']]);
            if (isset($item)) $db->prepare('DELETE FROM media WHERE id=?')->execute([$item['id']]);
            if (isset($item) && is_file($dir . '/' . $item['storageName'])) unlink($dir . '/' . $item['storageName']);
            unlink($source); rmdir($dir);
        }
    }
}

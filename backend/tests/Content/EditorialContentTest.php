<?php
declare(strict_types=1);

namespace Museo\Tests\Content;

use Museo\Config;
use Museo\Database\Connection;
use Museo\Content\EditorialContent;
use PHPUnit\Framework\TestCase;

final class EditorialContentTest extends TestCase
{
    public function testPartialTranslationAndPublicationSnapshot(): void
    {
        $db=Connection::fromConfig(Config::fromEnvironment()->database());$other=Connection::fromConfig(Config::fromEnvironment()->database());
        $slug='snapshot-'.bin2hex(random_bytes(6));$s=new EditorialContent($db);
        try {
            $item=$s->create('pages',['slug'=>$slug,'status'=>'published','translations'=>['it'=>['title'=>'Italiano','body'=>'PUBBLICO'],'de'=>['body'=>'Deutsch']]]);
            $public=$s->publicItem('pages',$slug,'de');self::assertSame('Italiano',$public['title']);self::assertSame('Deutsch',$public['body']);
            $fired=false;
            $db->setAttribute(\PDO::ATTR_STATEMENT_CLASS,[\Museo\Tests\InterleavingStatement::class,[function($sql)use($other,$item,&$fired){
                if(!$fired&&str_contains($sql,"status='published'")){$fired=true;$other->beginTransaction();$other->prepare("UPDATE content_items SET status='draft' WHERE id=?")->execute([$item['id']]);$other->prepare("UPDATE content_translations SET body='SEGRETO' WHERE content_id=?")->execute([$item['id']]);$other->commit();}
            }]]);
            self::assertSame('PUBBLICO',$s->publicItem('pages',$slug,'it')['body']);self::assertTrue($fired);
        }finally{$db->prepare('DELETE FROM content_items WHERE type=? AND slug=?')->execute(['page',$slug]);}
    }
    public function testVideoRejectsUnsafeUrls(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $service = new EditorialContent($db);
        $this->expectException(\Museo\Validation\ContentValidationException::class);
        $service->create('videos', ['slug' => 'test-video-' . bin2hex(random_bytes(4)), 'translations' => ['it' => ['title' => 'Video', 'body' => 'https://evil.example/watch']]]);
    }

    public function testPublishedVideoReturnsOnlyApprovedUrl(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $service = new EditorialContent($db);
        $slug = 'test-video-' . bin2hex(random_bytes(5));
        try {
            $service->create('videos', ['slug' => $slug, 'status' => 'published', 'translations' => ['it' => ['title' => 'Filmato', 'body' => 'https://youtu.be/abcdefghijk']]]);
            self::assertSame('https://youtu.be/abcdefghijk', $service->publicItem('videos', $slug, 'de')['body']);
        } finally { $db->prepare('DELETE FROM content_items WHERE type=? AND slug=?')->execute(['video', $slug]); }
    }
    public function testDraftPublicationLocalizationAndArchive(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $service = new EditorialContent($db);
        $slug = 'test-page-' . bin2hex(random_bytes(5));
        try {
            $item = $service->create('pages', ['slug' => $slug, 'translations' => [
                'it' => ['title' => 'Titolo italiano', 'body' => 'Testo'],
                'en' => ['title' => 'English title'],
            ]]);
            self::assertNull($service->publicItem('pages', $slug, 'de'));
            $service->update('pages', $item['id'], ['status' => 'published']);
            self::assertSame('Titolo italiano', $service->publicItem('pages', $slug, 'de')['title']);
            self::assertSame('English title', $service->publicItem('pages', $slug, 'en')['title']);
            $service->update('pages', $item['id'], ['removeTranslations' => ['en']]);
            self::assertSame('Titolo italiano', $service->publicItem('pages', $slug, 'en')['title']);
            self::assertTrue($service->archive('pages', $item['id']));
            self::assertNull($service->publicItem('pages', $slug, 'it'));
            self::assertSame('archived', $service->find('pages', $item['id'])['status']);
        } finally {
            $db->prepare('DELETE FROM content_items WHERE type = ? AND slug = ?')->execute(['page', $slug]);
        }
    }

    public function testEditorialCoverRequiresApprovalAndIsReturnedWithLocalizedAlt(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $service = new EditorialContent($db);
        $slug = 'test-cover-' . bin2hex(random_bytes(5));
        $storage = bin2hex(random_bytes(24)) . '.jpg';
        $db->prepare("INSERT INTO media (storage_name,mime_type,byte_size,width,height,title,alt_it,alt_en,alt_de,approved,category) VALUES (?, 'image/jpeg', 100, 10, 10, 'Test', 'Museo', 'Museum', '', 1, 'museum')")->execute([$storage]);
        $mediaId = (int) $db->lastInsertId();
        try {
            $item = $service->create('pages', ['slug' => $slug, 'status' => 'published', 'coverMediaId' => $mediaId, 'translations' => ['it' => ['title' => 'Pagina']]]);
            self::assertSame($mediaId, $item['coverMediaId']);
            $public = $service->publicItem('pages', $slug, 'en');
            self::assertSame('/api/v1/media/' . $mediaId, $public['coverUrl']);
            self::assertSame('Museum', $public['coverAlt']);
        } finally {
            $db->prepare('DELETE FROM content_items WHERE type=? AND slug=?')->execute(['page', $slug]);
            $db->prepare('DELETE FROM media WHERE id=?')->execute([$mediaId]);
        }
    }
}

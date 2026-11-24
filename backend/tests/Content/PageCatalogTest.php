<?php
declare(strict_types=1);
namespace Museo\Tests\Content;
use Museo\Config;
use Museo\Database\Connection;
use Museo\Content\PageCatalog;
use PHPUnit\Framework\TestCase;

final class PageCatalogTest extends TestCase
{
    public function testDefaultMetadataUsesRequestedLanguage(): void
    {
        self::assertSame('Events',PageCatalog::defaultMetadata('/eventi','en')['title']);
        self::assertNull(PageCatalog::defaultMetadata('/eventi/concorso-letterario','en')); 
        self::assertSame('Fotogalerie',PageCatalog::defaultMetadata('/galleria','de')['title']);
        self::assertNull(PageCatalog::defaultMetadata('/unknown','en'));
    }
    public function testCanonicalAliasDraftAndFieldLocales(): void
    {
        $db=Connection::fromConfig(Config::fromEnvironment()->database());$db->beginTransaction();
        try {
            $db->exec("DELETE FROM content_items WHERE type='page' AND slug IN ('home-hero','home','iniziativa-concorso-letterario')");
            foreach(['home'=>'Alias','home-hero'=>'Canonico','iniziativa-concorso-letterario'=>'Concorso'] as $slug=>$title) {
                $db->prepare("INSERT INTO content_items (type,slug,status) VALUES ('page',?,'published')")->execute([$slug]);$id=(int)$db->lastInsertId();
                $db->prepare("INSERT INTO content_translations (content_id,locale,title,body,seo_title) VALUES (?,'it',?,'Testo italiano','SEO italiano')")->execute([$id,$title]);
                $db->prepare("INSERT INTO content_translations (content_id,locale,title,body) VALUES (?,'en','English','')")->execute([$id]);
            }
            $catalog=new PageCatalog($db);$before=$db->query('SELECT COUNT(*) FROM content_items')->fetchColumn();
            $item=$catalog->publicSection('home-hero','it');self::assertSame('Canonico',$item['title']);
            $item=$catalog->publicSection('home-hero','en');self::assertSame('English',$item['title']);self::assertSame('Testo italiano',$item['body']);self::assertSame('it',$item['fieldLocales']['body']);self::assertSame('en',$item['fieldLocales']['title']);
            $db->exec("UPDATE content_items SET status='draft' WHERE type='page' AND slug='home-hero'");self::assertSame('Alias',$catalog->publicSection('home-hero','it')['title']);
            self::assertNull($catalog->metadata('/eventi/concorso-letterario','en')); 
            self::assertSame($before,$db->query('SELECT COUNT(*) FROM content_items')->fetchColumn());
            self::assertCount(6,PageCatalog::entries());
        }finally{$db->rollBack();}
    }
}

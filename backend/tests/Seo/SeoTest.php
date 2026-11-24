<?php
declare(strict_types=1);
namespace Museo\Tests\Seo;

use Museo\Seo\PageMetadata;
use Museo\Seo\Sitemap;
use Museo\Seo\RoutePath;
use PHPUnit\Framework\TestCase;

final class SeoTest extends TestCase
{
    public function testTrailingSlashRedirectIsSafeAndCanonical(): void
    {
        self::assertSame('/museo', RoutePath::withoutTrailingSlash('/museo/'));
        self::assertSame('/eventi/festa', RoutePath::withoutTrailingSlash('/eventi/festa/'));
        self::assertNull(RoutePath::withoutTrailingSlash('/'));
        self::assertNull(RoutePath::withoutTrailingSlash('//other.example/'));
    }
    public function testMetadataEscapesEditorialContentAndCanonical(): void
    {
        $html = '<html><head><title>Old</title><meta name="description" content="Old"></head><body></body></html>';
        $rendered = (new PageMetadata())->render($html, 'Titolo <museo>', 'Una "descrizione"', 'https://museum.example/eventi/festa?lang=de', 'de');
        self::assertStringContainsString('<title>Titolo &lt;museo&gt;</title>', $rendered);
        self::assertStringContainsString('content="Una &quot;descrizione&quot;"', $rendered);
        self::assertStringContainsString('rel="canonical" href="https://museum.example/eventi/festa?lang=de"', $rendered);
        self::assertStringContainsString('<html lang="de">', $rendered);
        self::assertStringContainsString('rel="alternate" hreflang="it" href="https://museum.example/eventi/festa"', $rendered);
        self::assertStringContainsString('rel="alternate" hreflang="en" href="https://museum.example/eventi/festa?lang=en"', $rendered);
        self::assertStringContainsString('rel="alternate" hreflang="de" href="https://museum.example/eventi/festa?lang=de"', $rendered);
    }

    public function testSitemapContainsOnlyApprovedPublicRoutesAndEscapesUrls(): void
    {
        $xml = (new Sitemap())->render('https://museum.example', ['nuovo-laboratorio']);
        self::assertStringContainsString('https://museum.example/eventi/nuovo-laboratorio', $xml);
        self::assertStringContainsString('https://museum.example/eventi/nuovo-laboratorio?lang=de', $xml);
        self::assertStringNotContainsString('https://museum.example/eventi/festa', $xml);
        self::assertStringNotContainsString('/eventi/un-museo-da-paura', $xml);
        self::assertStringNotContainsString('/pianifica-visita', $xml);
        self::assertStringNotContainsString('/amministrazione', $xml);
    }
}

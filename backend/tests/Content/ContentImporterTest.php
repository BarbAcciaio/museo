<?php
declare(strict_types=1);
namespace Museo\Tests\Content;

use Museo\Config;
use Museo\Content\ContentImporter;
use Museo\Database\Connection;
use PHPUnit\Framework\TestCase;

final class ContentImporterTest extends TestCase
{
    public function testImportedContentIsAlwaysDraftAndNotPublic(): void
    {
        $db = Connection::fromConfig(Config::fromEnvironment()->database());
        $slug = 'import-test-' . bin2hex(random_bytes(5));
        try {
            $result = (new ContentImporter($db))->import([['type' => 'pages', 'slug' => $slug, 'status' => 'published', 'translations' => ['it' => ['title' => 'Bozza']]]]);
            self::assertSame(1, $result['created']);
            $q = $db->prepare('SELECT status FROM content_items WHERE type=? AND slug=?'); $q->execute(['page', $slug]);
            self::assertSame('draft', $q->fetchColumn());
        } finally { $db->prepare('DELETE FROM content_items WHERE type=? AND slug=?')->execute(['page', $slug]); }
    }
}

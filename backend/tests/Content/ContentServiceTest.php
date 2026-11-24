<?php

declare(strict_types=1);

namespace Museo\Tests\Content;

use Museo\Config;
use Museo\Content\ContentService;
use Museo\Database\Connection;
use Museo\Repository\ContentRepository;
use Museo\Validation\ContentValidationException;
use PDO;
use PHPUnit\Framework\TestCase;

final class ContentServiceTest extends TestCase
{
    private PDO $database;
    private ContentService $service;
    private string $slugPrefix;

    protected function setUp(): void
    {
        $this->database = Connection::fromConfig(Config::fromEnvironment()->database());
        $this->service = new ContentService(new ContentRepository($this->database));
        $this->slugPrefix = 'test-event-' . bin2hex(random_bytes(5));
    }

    protected function tearDown(): void
    {
        $statement = $this->database->prepare('DELETE FROM content_items WHERE type = ? AND slug LIKE ?');
        $statement->execute(['event', $this->slugPrefix . '%']);
    }

    public function testDraftAndScheduledEventsAreNotPublicAndTranslationsFallBackToItalian(): void
    {
        $draft = $this->service->createEvent($this->eventData($this->slugPrefix . '-draft', 'draft'));
        $scheduled = $this->eventData($this->slugPrefix . '-scheduled', 'published');
        $scheduled['publishAt'] = '2030-04-20T10:30';
        $scheduledEvent = $this->service->createEvent($scheduled);
        self::assertSame('2030-04-20T08:30:00Z', $scheduledEvent['publishAt']);
        $resavedScheduledEvent = $this->service->updateEvent((int) $scheduledEvent['id'], ['status' => 'published']);
        self::assertSame($scheduledEvent['publishAt'], $resavedScheduledEvent['publishAt']);
        $public = $this->eventData($this->slugPrefix . '-public', 'published');
        $public['eventStartAt'] = (new \DateTimeImmutable('-1 day'))->format('Y-m-d H:i:s');
        $this->service->createEvent($public);
        $future = $this->eventData($this->slugPrefix . '-future', 'published');
        $future['eventStartAt'] = (new \DateTimeImmutable('+3 days'))->format('Y-m-d H:i:s');
        $this->service->createEvent($future);

        $publicEvents = array_values(array_filter($this->service->publicEvents('de'), fn($item)=>str_starts_with($item['slug'],$this->slugPrefix)));
        self::assertCount(2, $publicEvents);
        self::assertSame('IT ' . $this->slugPrefix . '-future', $publicEvents[0]['title']);
        self::assertFalse($publicEvents[0]['archived']);
        self::assertSame('IT ' . $this->slugPrefix . '-public', $publicEvents[1]['title']);
        self::assertTrue($publicEvents[1]['archived']);
        self::assertSame($draft['id'], $this->service->adminEvent((int) $draft['id'])['id']);
    }

    public function testCategoryFiltersAndReversibleArchivingWork(): void
    {
        $oneData = $this->eventData($this->slugPrefix . '-one', 'published', 'laboratorio');
        $oneData['eventStartAt'] = '2025-06-15 10:00:00';
        $one = $this->service->createEvent($oneData);
        $this->service->createEvent($this->eventData($this->slugPrefix . '-two', 'published', 'festa'));

        self::assertCount(1, $this->service->publicEvents('it', 'laboratorio'));
        self::assertCount(1, $this->service->adminEvents(['category' => 'festa']));
        self::assertCount(1, $this->service->adminEvents(['year' => '2025']));
        self::assertTrue($this->service->archiveEvent((int) $one['id']));
        self::assertCount(0, $this->service->publicEvents('it', 'laboratorio'));
        self::assertSame('archived', $this->service->adminEvent((int) $one['id'])['status']);
        self::assertSame($one['id'], $this->service->updateEvent((int) $one['id'], ['status' => 'published'])['id']);
    }

    public function testDuplicateSlugsAndMissingItalianTranslationAreRejected(): void
    {
        $this->service->createEvent($this->eventData($this->slugPrefix . '-same', 'draft'));
        try {
            $this->service->createEvent($this->eventData($this->slugPrefix . '-same', 'draft'));
            self::fail('Expected a duplicate slug to be rejected.');
        } catch (ContentValidationException $exception) {
            self::assertArrayHasKey('slug', $exception->errors());
        }

        $invalid = $this->eventData($this->slugPrefix . '-invalid', 'draft');
        $invalid['translations'] = ['en' => ['title' => 'English only']];
        try {
            $this->service->createEvent($invalid);
            self::fail('Expected an event without Italian source content to be rejected.');
        } catch (ContentValidationException $exception) {
            self::assertArrayHasKey('translations.it.title', $exception->errors());
        }
    }

    public function testMalformedEventDateIsRejected(): void
    {
        foreach (['next Friday', '2027-03-28T02:30', '2027-03-28T02:30:00Z'] as $index => $badDate) {
            $invalid = $this->eventData($this->slugPrefix . '-bad-date-' . $index, 'draft');
            $invalid['eventStartAt'] = $badDate;
            try {
                $this->service->createEvent($invalid);
                self::fail('Expected an unstructured, nonexistent, or timezone-qualified event date to be rejected.');
            } catch (ContentValidationException $exception) {
                self::assertArrayHasKey('eventStartAt', $exception->errors());
            }
        }

        $valid = $this->eventData($this->slugPrefix . '-local-date', 'draft');
        $valid['eventStartAt'] = '2027-04-10T10:30';
        $saved = $this->service->createEvent($valid);
        self::assertSame('2027-04-10 10:30:00', $saved['eventStartAt']);
    }

    public function testEventRejectsUnknownCover(): void
    {
        $event = $this->eventData($this->slugPrefix . '-cover', 'published');
        $event['coverMediaId'] = 999999999;
        $this->expectException(ContentValidationException::class);
        $this->service->createEvent($event);
    }

    public function testApprovedCoverAppearsPubliclyAndCanBeRemoved(): void
    {
        $name = 'test-' . bin2hex(random_bytes(8)) . '.png';
        $this->database->prepare("INSERT INTO media (storage_name,mime_type,byte_size,width,height,alt_it,alt_de,approved) VALUES (?, 'image/png', 10, 1, 1, 'Foto', 'Bild', 1)")->execute([$name]);
        $id = (int) $this->database->lastInsertId();
        try {
            $data = $this->eventData($this->slugPrefix . '-image', 'published');
            $data['coverMediaId'] = $id;
            $event = $this->service->createEvent($data);
            self::assertSame($id, $event['coverMediaId']);
            $public = array_values(array_filter($this->service->publicEvents('de'), fn ($item) => $item['id'] === $event['id']))[0];
            self::assertSame('/api/v1/media/' . $id, $public['coverUrl']);
            self::assertSame('Bild', $public['coverAlt']);
            self::assertNull($this->service->updateEvent($event['id'], ['coverMediaId' => null])['coverMediaId']);
        } finally {
            $this->database->prepare('DELETE FROM media WHERE id=?')->execute([$id]);
        }
    }

    public function testOptionalTranslationCanBeRemovedAndFallsBackToItalian(): void
    {
        $data = $this->eventData($this->slugPrefix . '-translations', 'published');
        $data['translations']['de'] = ['title' => 'Deutsch'];
        $event = $this->service->createEvent($data);
        $updated = $this->service->updateEvent($event['id'], ['removeTranslations' => ['de']]);
        self::assertArrayNotHasKey('de', $updated['translations']);
        $public = array_values(array_filter($this->service->publicEvents('de'), fn ($item) => $item['id'] === $event['id']))[0];
        self::assertSame('IT ' . $data['slug'], $public['title']);
        $this->expectException(ContentValidationException::class);
        $this->service->updateEvent($event['id'], ['removeTranslations' => ['it']]);
    }

    public function testPartialEventTranslationPreservesBodyWithoutTitle(): void
    {
        $data=$this->eventData($this->slugPrefix.'-partial','published');$data['translations']['de']=['body'=>'Deutscher Text'];
        $event=$this->service->createEvent($data);$public=array_values(array_filter($this->service->publicEvents('de'),fn($row)=>$row['id']===$event['id']))[0];
        self::assertSame('Deutscher Text',$public['body']);self::assertSame('IT '.$data['slug'],$public['title']);
    }

    public function testPublicSlugLookupSupportsNewEventsAndPublicationRules(): void
    {
        $repo=new ContentRepository($this->database);
        $item=$this->service->createEvent($this->eventData($this->slugPrefix.'-new','published','nuova categoria'));
        self::assertSame($item['id'],$repo->publicEvent($item['slug'],'de')['id']);
        self::assertSame('it',$repo->publicEvent($item['slug'],'de')['fieldLocales']['title']);
        $this->service->updateEvent($item['id'],['publishAt'=>'2099-01-01T12:00']);
        self::assertNull($repo->publicEvent($item['slug'],'it'));
        $this->service->updateEvent($item['id'],['publishAt'=>null,'status'=>'draft']);
        self::assertNull($repo->publicEvent($item['slug'],'it'));
        self::assertNull($repo->publicEvent('missing-event','it'));
    }

    private function eventData(string $slug, string $status, string $category = 'attivita'): array
    {
        return [
            'slug' => $slug,
            'category' => $category,
            'status' => $status,
            'sortOrder' => 0,
            'featured' => false,
            'translations' => ['it' => ['title' => 'IT ' . $slug, 'excerpt' => 'Estratto', 'body' => 'Testo evento', 'location' => 'Montefoscoli']],
        ];
    }
}

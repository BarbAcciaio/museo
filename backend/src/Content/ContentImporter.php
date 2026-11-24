<?php
declare(strict_types=1);
namespace Museo\Content;

use Museo\Repository\ContentRepository;
use PDO;

final class ContentImporter
{
    public function __construct(private readonly PDO $db) {}
    public function import(array $items): array
    {
        if (!array_is_list($items) || count($items) > 1000) throw new \InvalidArgumentException('Elenco non valido.');
        $editorial = new EditorialContent($this->db);
        $events = new ContentService(new ContentRepository($this->db));
        $result = ['created' => 0, 'errors' => []];
        foreach ($items as $index => $item) {
            if (!is_array($item) || !is_string($item['type'] ?? null)) { $result['errors'][] = $index + 1; continue; }
            $type = $item['type']; unset($item['type']);
            $item['status'] = 'draft'; $item['publishAt'] = null; $item['coverMediaId'] = null;
            try {
                if ($type === 'events') $events->createEvent($item);
                else $editorial->create($type, $item);
                $result['created']++;
            } catch (\InvalidArgumentException|\Museo\Validation\ContentValidationException $e) { $result['errors'][] = $index + 1; }
        }
        return $result;
    }
}

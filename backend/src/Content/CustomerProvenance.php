<?php
declare(strict_types=1);
namespace Museo\Content;
use PDO;
final class CustomerProvenance
{
    public static function record(PDO $db,string $key,int $id,?int $conflict=null): void
    {
        $db->prepare('INSERT INTO customer_imports (source_key,content_id,legacy_conflict_id) VALUES (?,?,?)')->execute([$key,$id,$conflict]);
    }
    public static function find(PDO $db,string $key): ?array
    {
        $q=$db->prepare('SELECT content_id,legacy_conflict_id FROM customer_imports WHERE source_key=?');$q->execute([$key]);$row=$q->fetch(PDO::FETCH_ASSOC);return $row?:null;
    }
}

<?php
declare(strict_types=1);
namespace Museo\Database;
use PDO;

final class Snapshot
{
    /** Keep publication flags, translations and relations in the same database view. */
    public static function read(PDO $db, callable $operation): mixed
    {
        if($db->inTransaction())return $operation();
        $db->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ');
        $db->beginTransaction();
        try {$result=$operation();$db->commit();return $result;}
        catch(\Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
    }
}

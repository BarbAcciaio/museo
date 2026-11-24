<?php
declare(strict_types=1);
namespace Museo\Media;
use PDO;
use Museo\Validation\ContentValidationException;

final class ApprovedMedia
{
    public static function lock(PDO $db, ?int $id, string $field='coverMediaId'): void
    {
        if($id===null)return;
        if(!$db->inTransaction())throw new \LogicException('Media approval requires a transaction.');
        $q=$db->prepare('SELECT approved,alt_it FROM media WHERE id=? FOR UPDATE');$q->execute([$id]);$row=$q->fetch(PDO::FETCH_ASSOC);
        if(!$row||!$row['approved']||trim($row['alt_it'])==='')throw new ContentValidationException([$field=>'Seleziona solo immagini approvate con testo alternativo italiano.']);
    }
}

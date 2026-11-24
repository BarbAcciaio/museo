<?php
declare(strict_types=1);
namespace Museo\Media;

use PDO;
use Museo\Validation\ContentValidationException;

final class MediaAssignments
{
    public function __construct(private readonly PDO $db) {}

    private function slot(string $slot): void
    {
        if (!in_array($slot, ['home-carousel','public-gallery','museum-background','house-background','gallery-background','contact-background'], true)) throw new \OutOfBoundsException('Raccolta non trovata.');
    }
    public function collection(string $slot, string $locale='it', bool $admin=false): array
    {
        return \Museo\Database\Snapshot::read($this->db,fn()=> $this->readCollection($slot,$locale,$admin));
    }
    private function readCollection(string $slot,string $locale,bool $admin): array
    {
        $this->slot($slot);
        $q=$this->db->prepare("SELECT id FROM content_items WHERE type='media_collection' AND slug=?"); $q->execute([$slot]); $id=$q->fetchColumn();
        $q=$this->db->prepare('SELECT setting_value FROM site_settings WHERE setting_key=?'); $q->execute(['media.'.$slot]); $raw=$q->fetchColumn();
        $mode=$raw ? json_decode($raw,true,512,JSON_THROW_ON_ERROR)['mode'] : 'fallback';
        if(!$admin && $mode==='fallback') {
            $q=$this->db->prepare("SELECT id FROM content_items WHERE type='media_collection' AND slug=?");$q->execute(['source-'.$slot]);$original=$q->fetchColumn();
            if($original)return $this->read((int)$original,'custom',$locale,false);
        }
        return $this->read($id ? (int)$id : null,$mode,$locale,$admin);
    }
    public function initializeCollection(string $slot,array $input): bool
    {
        return $this->writeCollection($slot,$input,true)!==null;
    }
    public function saveCollection(string $slot,array $input): array
    {
        return $this->writeCollection($slot,$input,false);
    }
    private function writeCollection(string $slot, array $input, bool $onlyIfAbsent): ?array
    {
        $this->slot($slot);
        $mode=$input['mode'] ?? null;
        if (!in_array($mode,['fallback','custom'],true)) throw new ContentValidationException(['mode'=>'Modalità non valida.']);
        $ids=$this->ids($input);
        if (str_ends_with($slot,'-background') && count($ids)>1) throw new ContentValidationException(['mediaIds'=>'Seleziona una sola immagine di sfondo.']);
        if ($mode==='fallback' && $ids!==[]) throw new ContentValidationException(['mediaIds'=>'Il ripristino non accetta assegnazioni.']);
        if($onlyIfAbsent){$q=$this->db->prepare('SELECT 1 FROM site_settings WHERE setting_key=?');$q->execute(['media.'.$slot]);if($q->fetchColumn())return null;}
        $this->db->beginTransaction();
        try {
            $suffix=$onlyIfAbsent?'':' ON DUPLICATE KEY UPDATE id=LAST_INSERT_ID(id)';
            $q=$this->db->prepare("INSERT INTO content_items (type,slug,status) VALUES ('media_collection',?,'published')".$suffix); $q->execute([$slot]);
            $q=$this->db->prepare("SELECT id FROM content_items WHERE type='media_collection' AND slug=? FOR UPDATE"); $q->execute([$slot]);$id=(int)$q->fetchColumn();
            $this->replace($id,$ids);
            $this->db->prepare('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)')->execute(['media.'.$slot,json_encode(['mode'=>$mode],JSON_THROW_ON_ERROR)]);
            $this->db->commit();
        } catch (\Throwable $e) { if($this->db->inTransaction()) $this->db->rollBack(); if($onlyIfAbsent && $e instanceof \PDOException && $e->getCode()==='23000')return null; throw $e; }
        return $this->collection($slot,'it',true);
    }
    public function eventGallery(int $id, string $locale='it', bool $admin=false): ?array
    {
        return \Museo\Database\Snapshot::read($this->db,fn()=> $this->readEventGallery($id,$locale,$admin));
    }
    private function readEventGallery(int $id,string $locale,bool $admin): ?array
    {
        $q=$this->db->prepare("SELECT id FROM content_items WHERE type='event' AND id=?".($admin ? '' : " AND status='published' AND (publish_at IS NULL OR publish_at<=UTC_TIMESTAMP())"));$q->execute([$id]);
        return $q->fetchColumn() ? $this->read($id,'custom',$locale,$admin) : null;
    }
    public function saveEventGallery(int $id, array $input): ?array
    {
        $ids=$this->ids($input);$this->db->beginTransaction();
        try {
            $q=$this->db->prepare("SELECT id FROM content_items WHERE type='event' AND id=? FOR UPDATE");$q->execute([$id]);
            if (!$q->fetchColumn()) {$this->db->rollBack();return null;}
            $this->replace($id,$ids);$this->db->commit();
        } catch(\Throwable $e){if($this->db->inTransaction())$this->db->rollBack();throw $e;}
        return $this->eventGallery($id,'it',true);
    }
    private function ids(array $input): array
    {
        $ids=$input['mediaIds']??null;
        if (!is_array($ids) || !array_is_list($ids) || count($ids)>100 || count(array_unique($ids,SORT_REGULAR))!==count($ids)) throw new ContentValidationException(['mediaIds'=>'Seleziona fino a 100 immagini senza duplicati.']);
        foreach($ids as $id)if(!is_int($id)||$id<1)throw new ContentValidationException(['mediaIds'=>'Identificativo immagine non valido.']);
        return $ids;
    }
    private function replace(int $id,array $ids): void
    {
        // Lock media in a stable order: deletion takes the same row lock before checking references.
        $sorted=$ids;sort($sorted,SORT_NUMERIC);
        foreach($sorted as $mediaId)ApprovedMedia::lock($this->db,$mediaId,'mediaIds');
        $this->db->prepare("DELETE FROM content_media WHERE content_id=? AND usage_type='gallery'")->execute([$id]);
        $q=$this->db->prepare("INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,'gallery',?)");
        foreach($ids as $order=>$mediaId)$q->execute([$id,$mediaId,$order]);
    }
    private function read(?int $id,string $mode,string $locale,bool $admin): array
    {
        $locale=in_array($locale,['it','en','de'],true)?$locale:'it';$items=[];$ids=[];
        if($id!==null){$q=$this->db->prepare("SELECT m.* FROM content_media cm JOIN media m ON m.id=cm.media_id WHERE cm.content_id=? AND cm.usage_type='gallery' ORDER BY cm.sort_order,cm.media_id");$q->execute([$id]);
            foreach($q->fetchAll(PDO::FETCH_ASSOC) as $m){$ids[]=(int)$m['id'];if(!$m['approved']||trim($m['alt_it'])==='')continue;$altLocale=trim($m['alt_'.$locale])!==''?$locale:'it';$items[]=['id'=>(int)$m['id'],'url'=>'/api/v1/media/'.$m['id'],'title'=>$m['title'],'category'=>$m['category'],'width'=>(int)$m['width'],'height'=>(int)$m['height'],'alt'=>$m['alt_'.$altLocale],'altLocale'=>$altLocale];}
        }
        $result=['mode'=>$mode,'items'=>$items];if($admin)$result['mediaIds']=$ids;return $result;
    }
    public function usages(int $mediaId): array
    {
        $q=$this->db->prepare("SELECT id AS contentId,type,slug,'cover' AS role FROM content_items WHERE cover_media_id=? UNION ALL SELECT c.id AS contentId,c.type,c.slug,cm.usage_type AS role FROM content_media cm JOIN content_items c ON c.id=cm.content_id WHERE cm.media_id=?");$q->execute([$mediaId,$mediaId]);return $q->fetchAll(PDO::FETCH_ASSOC);
    }
}

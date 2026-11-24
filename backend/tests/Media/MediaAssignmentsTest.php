<?php
declare(strict_types=1);
namespace Museo\Tests\Media;

use Museo\Config;
use Museo\Database\Connection;
use Museo\Media\MediaAssignments;
use Museo\Media\MediaService;
use Museo\Validation\ContentValidationException;
use PHPUnit\Framework\TestCase;
use PDO;

final class MediaAssignmentsTest extends TestCase
{
    private PDO $db;
    private array $ids = [];
    private array $owners = [];
    private array $snapshots = [];
    protected function setUp(): void
    {
        $this->db = Connection::fromConfig(Config::fromEnvironment()->database());
        foreach (['home-carousel', 'public-gallery', 'source-home-carousel'] as $slot) {
            $q=$this->db->prepare("SELECT * FROM content_items WHERE type='media_collection' AND slug=?"); $q->execute([$slot]); $owner=$q->fetch(PDO::FETCH_ASSOC);
            $q=$this->db->prepare('SELECT * FROM site_settings WHERE setting_key=?'); $q->execute(['media.'.$slot]); $setting=$q->fetch(PDO::FETCH_ASSOC);
            $links=[];
            if ($owner) { $q=$this->db->prepare('SELECT * FROM content_media WHERE content_id=?'); $q->execute([$owner['id']]); $links=$q->fetchAll(PDO::FETCH_ASSOC); }
            $this->snapshots[$slot]=[$owner,$setting,$links];
        }
        foreach ([1,2] as $n) {
            $q=$this->db->prepare("INSERT INTO media (storage_name,mime_type,byte_size,width,height,title,alt_it,alt_en,alt_de,approved,category) VALUES (?,'image/png',10,2,2,'Test','Interno','Interior','',1,'museum')");
            $q->execute(['assign-'.bin2hex(random_bytes(12)).'.png']); $this->ids[]=(int)$this->db->lastInsertId();
        }
    }
    protected function tearDown(): void
    {
        foreach ($this->snapshots as $slot=>[$owner,$setting,$links]) {
            $q=$this->db->prepare("SELECT id FROM content_items WHERE type='media_collection' AND slug=?");$q->execute([$slot]);$id=$q->fetchColumn();
            if ($id) $this->db->prepare('DELETE FROM content_media WHERE content_id=?')->execute([$id]);
            if (!$owner && $id) $this->db->prepare('DELETE FROM content_items WHERE id=?')->execute([$id]);
            if($owner && (!$id || (int)$id!==(int)$owner['id'])) {
                if($id)$this->db->prepare('DELETE FROM content_items WHERE id=?')->execute([$id]);
                $columns=implode(',',array_map(fn($key)=>'`'.$key.'`',array_keys($owner)));
                $this->db->prepare('INSERT INTO content_items ('.$columns.') VALUES ('.implode(',',array_fill(0,count($owner),'?')).')')->execute(array_values($owner));
            }
            foreach ($links as $link) $this->db->prepare('INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,?,?)')->execute(array_values($link));
            $this->db->prepare('DELETE FROM site_settings WHERE setting_key=?')->execute(['media.'.$slot]);
            if ($setting) $this->db->prepare('INSERT INTO site_settings (setting_key,setting_value,updated_at) VALUES (?,?,?)')->execute(array_values($setting));
        }
        foreach ($this->owners as $id) $this->db->prepare('DELETE FROM content_items WHERE id=?')->execute([$id]);
        foreach ($this->ids as $id) $this->db->prepare('DELETE FROM media WHERE id=?')->execute([$id]);
    }
    private function event(string $status='published'): int
    {
        $this->db->prepare("INSERT INTO content_items (type,slug,status) VALUES ('event',?,?)")->execute(['assignment-test-'.bin2hex(random_bytes(6)),$status]);
        return $this->owners[]=(int)$this->db->lastInsertId();
    }
    public function testSameMediaCanBeUsedInTwoCollectionsAndEvent(): void
    {
        $s=new MediaAssignments($this->db); $event=$this->event();
        $s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>$this->ids]);
        $s->saveCollection('public-gallery',['mode'=>'custom','mediaIds'=>array_reverse($this->ids)]);
        $s->saveEventGallery($event,['mediaIds'=>$this->ids]);
        self::assertCount(3,$s->usages($this->ids[0]));
        self::assertSame(array_reverse($this->ids),array_column($s->collection('public-gallery')['items'],'id'));
        $s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>[]]);
        self::assertCount(2,$s->eventGallery($event)['items']);
        self::assertCount(2,$s->collection('public-gallery')['items']);
    }
    public function testEmptyCustomCollectionDoesNotFallback(): void
    {
        $s=new MediaAssignments($this->db);
        $s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>[]]);
        self::assertSame(['mode'=>'custom','items'=>[]],$s->collection('home-carousel'));
        $s->saveCollection('home-carousel',['mode'=>'fallback','mediaIds'=>[]]);
        self::assertSame('fallback',$s->collection('home-carousel','it',true)['mode']);
    }
    public function testFallbackUsesImportedLibraryAndNeverRestoresWithdrawnRemoteFiles(): void
    {
        $source=$this->snapshots['source-home-carousel'][0];
        if($source){$id=(int)$source['id'];$this->db->prepare('DELETE FROM content_media WHERE content_id=?')->execute([$id]);}
        else {$this->db->exec("INSERT INTO content_items (type,slug,status) VALUES ('media_collection','source-home-carousel','published')");$id=(int)$this->db->lastInsertId();}
        $this->db->prepare("INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,'gallery',0)")->execute([$id,$this->ids[0]]);
        $s=new MediaAssignments($this->db);$s->saveCollection('home-carousel',['mode'=>'fallback','mediaIds'=>[]]);
        self::assertSame('fallback',$s->collection('home-carousel','it',true)['mode']);
        self::assertSame([$this->ids[0]],array_column($s->collection('home-carousel')['items'],'id'));
        $this->db->prepare('UPDATE media SET approved=0 WHERE id=?')->execute([$this->ids[0]]);
        self::assertSame(['mode'=>'custom','items'=>[]],$s->collection('home-carousel'));
    }

    public function testInitializationCannotOverwriteAConcurrentAdminCollection(): void
    {
        $s=new MediaAssignments($this->db);$s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>[]]);
        $this->db->prepare("DELETE FROM content_items WHERE type='media_collection' AND slug='home-carousel'")->execute();
        $this->db->prepare("DELETE FROM site_settings WHERE setting_key='media.home-carousel'")->execute();
        $other=new MediaAssignments(Connection::fromConfig(Config::fromEnvironment()->database()));$fired=false;
        $this->db->setAttribute(PDO::ATTR_STATEMENT_CLASS,[\Museo\Tests\InterleavingStatement::class,[function($sql)use($other,&$fired){
            if(!$fired&&str_contains($sql,'FROM site_settings')){$fired=true;$other->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>[]]);}
        }]]);
        self::assertFalse($s->initializeCollection('home-carousel',['mode'=>'custom','mediaIds'=>$this->ids]));
        self::assertTrue($fired);self::assertSame(['mode'=>'custom','items'=>[]],$s->collection('home-carousel'));
    }

    public function testInvalidAssignmentRollsBack(): void
    {
        $s=new MediaAssignments($this->db);$s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>$this->ids]);
        foreach ([[$this->ids[0],$this->ids[0]],['1'],[PHP_INT_MAX],null] as $bad) {
            try { $s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>$bad]); self::fail('Invalid list accepted'); }
            catch (ContentValidationException) { self::assertSame($this->ids,array_column($s->collection('home-carousel')['items'],'id')); }
        }
    }
    public function testWithdrawnMediaIsHiddenButStillReferenced(): void
    {
        $s=new MediaAssignments($this->db);$s->saveCollection('home-carousel',['mode'=>'custom','mediaIds'=>[$this->ids[0]]]);
        $this->db->prepare('UPDATE media SET approved=0 WHERE id=?')->execute([$this->ids[0]]);
        self::assertSame(['mode'=>'custom','items'=>[]],$s->collection('home-carousel','de'));
        self::assertSame([$this->ids[0]],$s->collection('home-carousel','it',true)['mediaIds']);
        self::assertNotEmpty($s->usages($this->ids[0]));
    }
    public function testDeleteRejectsGalleryUsage(): void
    {
        $s=new MediaAssignments($this->db);$s->saveEventGallery($this->event(),['mediaIds'=>[$this->ids[0]]]);
        $this->expectException(\RuntimeException::class);
        (new MediaService($this->db,sys_get_temp_dir()))->delete($this->ids[0]);
    }
    public function testMissingDraftAndArchivedEventGalleryIsNotPublic(): void
    {
        $s=new MediaAssignments($this->db);
        foreach (['draft','archived'] as $status) { $id=$this->event($status);$s->saveEventGallery($id,['mediaIds'=>$this->ids]);self::assertNull($s->eventGallery($id));self::assertNotNull($s->eventGallery($id,'it',true)); }
        self::assertNull($s->eventGallery(PHP_INT_MAX));
    }
    public function testPublicEventGalleryReadsPublicationAndLinksFromOneSnapshot(): void
    {
        $s=new MediaAssignments($this->db);$id=$this->event();$s->saveEventGallery($id,['mediaIds'=>[$this->ids[0]]]);
        $other=Connection::fromConfig(Config::fromEnvironment()->database());$fired=false;
        $this->db->setAttribute(PDO::ATTR_STATEMENT_CLASS,[\Museo\Tests\InterleavingStatement::class,[function($sql)use($other,$id,&$fired){
            if(!$fired&&str_contains($sql,"status='published'")){$fired=true;$other->beginTransaction();$other->prepare("UPDATE content_items SET status='draft' WHERE id=?")->execute([$id]);$other->prepare('DELETE FROM content_media WHERE content_id=?')->execute([$id]);$other->prepare("INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,'gallery',0)")->execute([$id,$this->ids[1]]);$other->commit();}
        }]]);
        self::assertSame([$this->ids[0]],array_column($s->eventGallery($id)['items'],'id'));self::assertTrue($fired);
    }
    public function testEventAndEditorialCoversLockApprovalAndRequireAlt(): void
    {
        $other=Connection::fromConfig(Config::fromEnvironment()->database());$other->exec('SET SESSION innodb_lock_wait_timeout=1');
        foreach(['event','page'] as $kind){$blocked=false;$fired=false;
            $this->db->setAttribute(PDO::ATTR_STATEMENT_CLASS,[\Museo\Tests\InterleavingStatement::class,[function($sql)use($other,&$blocked,&$fired){if(!$fired&&str_contains($sql,'FROM media WHERE id=')){$fired=true;try{$other->prepare('UPDATE media SET approved=0 WHERE id=?')->execute([$this->ids[0]]);}catch(\PDOException $e){if((int)$e->errorInfo[1]!==1205)throw $e;$blocked=true;}}}]]);
            $input=['slug'=>'cover-race-'.bin2hex(random_bytes(6)),'status'=>'published','category'=>'test','coverMediaId'=>$this->ids[0],'translations'=>['it'=>['title'=>'Copertina']]];
            $item=$kind==='event'?(new \Museo\Content\ContentService(new \Museo\Repository\ContentRepository($this->db)))->createEvent($input):(new \Museo\Content\EditorialContent($this->db))->create('pages',$input);
            $this->owners[]=$item['id'];self::assertTrue($blocked,'Cover approval must remain locked until content commits');
        }
    }
    public function testSaveCannotUseMediaLockedForDeletion(): void
    {
        $other=Connection::fromConfig(Config::fromEnvironment()->database());
        $this->db->exec('SET SESSION innodb_lock_wait_timeout=1');
        $other->beginTransaction();$other->prepare('SELECT id FROM media WHERE id=? FOR UPDATE')->execute([$this->ids[0]]);
        try {
            try { (new MediaAssignments($this->db))->saveEventGallery($this->event(),['mediaIds'=>[$this->ids[0]]]); self::fail('Expected lock wait'); }
            catch (\PDOException $e) { self::assertSame(1205,(int)$e->errorInfo[1]);self::assertFalse($this->db->inTransaction()); }
        } finally {$other->rollBack();}
    }
}

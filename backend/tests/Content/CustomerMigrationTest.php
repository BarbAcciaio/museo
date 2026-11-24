<?php
declare(strict_types=1);
namespace Museo\Tests\Content;
use Museo\Config;
use Museo\Database\Connection;
use Museo\Content\CustomerMigration;
use Museo\Media\MediaService;
use Museo\Media\SourceDownloader;
use PHPUnit\Framework\TestCase;
use PDO;
final class CustomerMigrationTest extends TestCase
{
    private PDO $db;
    private string $slug;
    private string $directory;
    protected function setUp(): void { $this->db=Connection::fromConfig(Config::fromEnvironment()->database());$this->slug='migration-test-'.bin2hex(random_bytes(6));$this->directory=sys_get_temp_dir().'/'.$this->slug;mkdir($this->directory); }
    protected function tearDown(): void {
        $this->db->prepare('DELETE FROM content_items WHERE slug LIKE ?')->execute([$this->slug.'%']);
        $this->db->prepare('DELETE FROM media WHERE source_url LIKE ?')->execute(['%'.$this->slug.'%']);
        $this->db->prepare('DELETE FROM customer_imports WHERE source_key LIKE ?')->execute(['%'.$this->slug.'%']);
        foreach(glob($this->directory.'/*') as $p)unlink($p);rmdir($this->directory);
    }
    private function manifest(): array { return ['photos'=>[['url'=>'https://www.museociviltacontadinamontefoscoli.it/'.$this->slug.'.png','category'=>'museum','alt_it'=>'Interno']], 'backgrounds'=>[], 'pages'=>[], 'collections'=>[], 'events'=>[['slug'=>$this->slug,'category'=>'nuova','status'=>'published','translations'=>['it'=>['title'=>'Titolo','body'=>'Corpo']]]]]; }
    public function testDryRunAndRepeatedApplyPreserveEditsAndWithdrawnMedia(): void {
        $m=$this->manifest();$migration=new CustomerMigration($this->db,$this->directory);
        $fetch=function(){ $p=$this->directory.'/source.png';file_put_contents($p,base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='));return $p; };
        $before=$this->db->query('SELECT COUNT(*) FROM media')->fetchColumn();
        $migration->run($m,false,$fetch);self::assertSame($before,$this->db->query('SELECT COUNT(*) FROM media')->fetchColumn());
        $result=$migration->run($m,true,$fetch);self::assertSame([],$result['errors']);self::assertCount(1,$result['createdEvents']);self::assertCount(1,$result['createdMedia']);
        $id=$result['createdEvents'][0];$media=$result['createdMedia'][0];
        $this->db->prepare("UPDATE content_items SET status='draft',slug=CONCAT(slug,'-renamed') WHERE id=?")->execute([$id]);
        $this->db->prepare("UPDATE content_translations SET body='Modificato' WHERE content_id=?")->execute([$id]);
        (new MediaService($this->db,$this->directory))->setApproved($media,false);
        $result=$migration->run($m,true,fn()=>throw new \RuntimeException('Do not redownload'));
        self::assertSame([],$result['createdEvents']);self::assertSame([],$result['createdMedia']);
        self::assertSame('draft',$this->db->query("SELECT status FROM content_items WHERE id=$id")->fetchColumn());
        self::assertSame('Modificato',$this->db->query("SELECT body FROM content_translations WHERE content_id=$id")->fetchColumn());
        self::assertFalse((new MediaService($this->db,$this->directory))->find($media)['approved']);
    }
    public function testLegacyPageIsCopiedWithoutOverwritingExistingEvent(): void {
        $m=$this->manifest();$m['photos']=[];
        $page=(new \Museo\Content\EditorialContent($this->db))->create('pages',['slug'=>'iniziativa-'.$this->slug,'status'=>'draft','translations'=>['it'=>['title'=>'Bozza museo','body'=>'Scelto dal museo']]]);
        try {
            $migration=new CustomerMigration($this->db,$this->directory);$r=$migration->run($m,true,fn()=>null);
            $event=(new \Museo\Repository\ContentRepository($this->db))->adminEvent($r['createdEvents'][0]);
            self::assertSame('draft',$event['status']);self::assertSame('Scelto dal museo',$event['translations']['it']['body']);
            $r=$migration->run($m,true,fn()=>null);self::assertSame([],$r['conflicts']);self::assertSame([],$r['createdEvents']);
        }finally{$this->db->prepare('DELETE FROM content_items WHERE id=?')->execute([$page['id']]);}
    }
    public function testFailedDownloadIsReportedWithoutInventingAnImage(): void {
        $m=$this->manifest();$m['events']=[];
        $r=(new CustomerMigration($this->db,$this->directory))->run($m,true,fn()=>throw new \RuntimeException('Unavailable'));
        self::assertCount(1,$r['errors']);self::assertSame([],$r['createdMedia']);
    }
    public function testGenuineLegacyConflictIsReportedAndPreservedAfterRename(): void {
        $m=$this->manifest();$m['photos']=[];
        $e=(new \Museo\Content\ContentService(new \Museo\Repository\ContentRepository($this->db)))->createEvent($m['events'][0]);
        $p=(new \Museo\Content\EditorialContent($this->db))->create('pages',['slug'=>'iniziativa-'.$this->slug,'translations'=>['it'=>['title'=>'Independent']]]);
        try {
            $service=new CustomerMigration($this->db,$this->directory);self::assertCount(1,$service->run($m,false,fn()=>null)['conflicts']);
            $r=$service->run($m,true,fn()=>null);self::assertCount(1,$r['conflicts']);self::assertSame([],$r['createdEvents']);
            $this->db->prepare("UPDATE content_items SET slug=CONCAT(slug,'-renamed') WHERE id=?")->execute([$e['id']]);
            $r=$service->run($m,true,fn()=>null);self::assertCount(1,$r['conflicts']);self::assertSame([],$r['createdEvents']);
        }finally{$this->db->prepare('DELETE FROM content_items WHERE id=?')->execute([$p['id']]);}
    }

    public function testPageCreationWaitsForItsSourceImageAndRetriesSafely(): void {
        $m=$this->manifest();$m['events']=[];$m['pages']=[['slug'=>$this->slug,'status'=>'published','translations'=>['it'=>['title'=>'Storia']],'photoUrl'=>$m['photos'][0]['url']]];
        $service=new CustomerMigration($this->db,$this->directory);
        $r=$service->run($m,true,fn()=>throw new \RuntimeException('Offline'));self::assertSame([],$r['createdPages']);
        $r=$service->run($m,true,function(){$p=$this->directory.'/input.png';file_put_contents($p,base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='));return $p;});
        self::assertCount(1,$r['createdPages']);
        $page=(new \Museo\Content\EditorialContent($this->db))->find('pages',$r['createdPages'][0]);self::assertSame($r['createdMedia'][0],$page['coverMediaId']);
        $preview=$service->run($m,false,fn()=>throw new \RuntimeException('No network in preview'));
        self::assertContains('page:'.$page['id'],$preview['preserved']);
    }

    public function testExistingEmptyCollectionIsNotReplaced(): void {
        $slot='museum-background';
        $q=$this->db->prepare("SELECT * FROM content_items WHERE type='media_collection' AND slug=?");$q->execute([$slot]);$owner=$q->fetch(PDO::FETCH_ASSOC);
        $q=$this->db->prepare('SELECT * FROM site_settings WHERE setting_key=?');$q->execute(['media.'.$slot]);$setting=$q->fetch(PDO::FETCH_ASSOC);
        $links=[];if($owner){$q=$this->db->prepare('SELECT * FROM content_media WHERE content_id=?');$q->execute([$owner['id']]);$links=$q->fetchAll(PDO::FETCH_ASSOC);}
        try {
            $assign=new \Museo\Media\MediaAssignments($this->db);$assign->saveCollection($slot,['mode'=>'custom','mediaIds'=>[]]);
            $manifest=$this->manifest();$manifest['photos']=[];$manifest['events']=[];$manifest['collections']=[$slot=>['https://missing.example/image.jpg']];
            $r=(new CustomerMigration($this->db,$this->directory))->run($manifest,true,fn()=>throw new \RuntimeException('No fetch'));
            self::assertContains('collection:'.$slot,$r['preserved']);self::assertSame(['mode'=>'custom','items'=>[]],$assign->collection($slot));
        }finally{
            $q=$this->db->prepare("SELECT id FROM content_items WHERE type='media_collection' AND slug=?");$q->execute([$slot]);$id=$q->fetchColumn();
            if($id)$this->db->prepare('DELETE FROM content_media WHERE content_id=?')->execute([$id]);
            if(!$owner&&$id)$this->db->prepare('DELETE FROM content_items WHERE id=?')->execute([$id]);
            foreach($links as $link)$this->db->prepare('INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,?,?)')->execute(array_values($link));
            $this->db->prepare('DELETE FROM site_settings WHERE setting_key=?')->execute(['media.'.$slot]);
            if($setting)$this->db->prepare('INSERT INTO site_settings (setting_key,setting_value,updated_at) VALUES (?,?,?)')->execute(array_values($setting));
        }
    }

    public function testDownloaderRejectsNonInventoriedAndForeignUrlsBeforeNetwork(): void {
        $this->expectException(\InvalidArgumentException::class);
        (new SourceDownloader())->download('https://example.com/private',['https://example.com/private']);
    }
}

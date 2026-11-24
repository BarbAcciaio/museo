<?php
declare(strict_types=1);
namespace Museo\Content;

use Museo\Media\MediaAssignments;
use Museo\Media\MediaService;
use Museo\Repository\ContentRepository;
use PDO;

final class CustomerMigration
{
    public function __construct(private readonly PDO $db,private readonly string $directory) {}

    /** Apply is deliberately opt-in. A repeated import never updates existing records. */
    public function run(array $manifest,bool $apply,callable $download): array
    {
        $result=['apply'=>$apply,'createdMedia'=>[],'createdEvents'=>[],'createdPages'=>[],'createdCollections'=>[],'preserved'=>[],'conflicts'=>[],'errors'=>[],'planned'=>[]];
        if(!$apply)return $this->preview($manifest,$result);
        if((int)$this->db->query("SELECT GET_LOCK('museo_customer_migration',5)")->fetchColumn()!==1)throw new \RuntimeException('Another migration is running.');
        try {
            $media=new MediaService($this->db,$this->directory);$map=[];
            $sources=[...($manifest['photos']??[]),...($manifest['backgrounds']??[])];
            $allowed=array_column($sources,'url');
            foreach($sources as $source){
                $url=$source['url'];$q=$this->db->prepare('SELECT id FROM media WHERE source_url=?');$q->execute([$url]);$id=$q->fetchColumn();
                if($id){$map[$url]=(int)$id;$result['preserved'][]='media:'.$id;continue;}
                $path=null;$stored=null;
                try {
                    $path=$download($url,$allowed);
                    $stored=$media->store($path,basename(parse_url($url,PHP_URL_PATH)),['title'=>basename(parse_url($url,PHP_URL_PATH)),'category'=>$source['category']??'hero','alt_it'=>$source['alt_it']??'Museo di Montefoscoli','alt_en'=>$source['alt_en']??'','alt_de'=>$source['alt_de']??'']);
                    $this->db->prepare('UPDATE media SET source_url=?,approved=1 WHERE id=?')->execute([$url,$stored['id']]);
                    $map[$url]=$stored['id'];$result['createdMedia'][]=$stored['id'];
                }catch(\Throwable $e){if($stored!==null)$media->delete($stored['id']);$result['errors'][]=['source'=>$url,'message'=>$e->getMessage()];}
                finally {if(is_string($path)&&is_file($path))unlink($path);}
            }
            $editorial=new EditorialContent($this->db);$events=new ContentService(new ContentRepository($this->db));
            foreach($manifest['events']??[] as $event){
                $slug=$event['slug'];$sourceKey='event:'.$slug;$origin=CustomerProvenance::find($this->db,$sourceKey);
                if($origin){$result['preserved'][]='event:'.($origin['content_id']??'deleted');if($origin['legacy_conflict_id']!==null)$result['conflicts'][]=['eventId'=>$origin['content_id'],'legacyPageId'=>$origin['legacy_conflict_id'],'slug'=>$slug];continue;}
                $existing=$this->find('event',$slug);$old=$this->find('page','iniziativa-'.$slug);
                if($existing){CustomerProvenance::record($this->db,$sourceKey,$existing,$old);$result['preserved'][]='event:'.$existing;if($old)$result['conflicts'][]=['eventId'=>$existing,'legacyPageId'=>$old,'slug'=>$slug];continue;}
                try {
                    if($old){$legacy=$editorial->find('pages',$old);$event=array_replace($event,$legacy,['slug'=>$slug]);unset($event['id']);}
                    $saved=$events->createEvent($event,$sourceKey);$result['createdEvents'][]=$saved['id'];
                }catch(\Throwable $e){$result['errors'][]=['source'=>$slug,'message'=>$e->getMessage()];}
            }
            foreach($manifest['pages']??[] as $page){
                $slug=$page['slug'];$sourceKey='page:'.$slug;$origin=CustomerProvenance::find($this->db,$sourceKey);
                if($origin){$result['preserved'][]='page:'.($origin['content_id']??'deleted');continue;}
                $existing=$this->find('page',$slug);
                if(!$existing&&$slug==='museo-storia')$existing=$this->find('page','museo');
                if($existing){CustomerProvenance::record($this->db,$sourceKey,$existing);$result['preserved'][]='page:'.$existing;continue;}
                $id=$map[$page['photoUrl']??'']??null;
                if(isset($page['photoUrl'])&&(!$id||!$media->find($id)['approved'])){$result['errors'][]=['source'=>$slug,'message'=>'Page deferred: source image missing or withdrawn.'];continue;}
                try {$page['coverMediaId']=$id;$saved=$editorial->create('pages',$page,$sourceKey);$result['createdPages'][]=$saved['id'];}
                catch(\Throwable $e){$result['errors'][]=['source'=>$slug,'message'=>$e->getMessage()];}
            }
            $collections=$manifest['collections']??[];
            foreach($manifest['backgrounds']??[] as $source)foreach($source['slots'] as $slot)$collections[$slot]=[$source['url']];
            // Keep the original repertory in the library even when an admin chooses fallback.
            foreach($manifest['collections']??[] as $slot=>$urls) {
                if($this->find('media_collection','source-'.$slot))continue;
                $ids=[];foreach($urls as $url){$id=$map[$url]??null;if($id)$ids[]=$id;}
                if(count($ids)!==count($urls))continue;
                $this->db->beginTransaction();
                try {
                    $this->db->prepare("INSERT INTO content_items (type,slug,status) VALUES ('media_collection',?,'published')")->execute(['source-'.$slot]);$owner=(int)$this->db->lastInsertId();
                    $q=$this->db->prepare("INSERT INTO content_media (content_id,media_id,usage_type,sort_order) VALUES (?,?,'gallery',?)");
                    foreach($ids as $index=>$id){\Museo\Media\ApprovedMedia::lock($this->db,$id);$q->execute([$owner,$id,$index]);}
                    $this->db->commit();$result['createdCollections'][]='source-'.$slot;
                }catch(\Throwable $e){if($this->db->inTransaction())$this->db->rollBack();$result['errors'][]=['source'=>'source-'.$slot,'message'=>$e->getMessage()];}
            }
            foreach($collections as $slot=>$urls){
                $q=$this->db->prepare('SELECT 1 FROM site_settings WHERE setting_key=?');$q->execute(['media.'.$slot]);
                if($q->fetchColumn()||$this->find('media_collection',$slot)){$result['preserved'][]='collection:'.$slot;continue;}
                $ids=[];foreach($urls as $url){$id=$map[$url]??null;if($id&&$media->find($id)['approved'])$ids[]=$id;}
                if(count($ids)!==count($urls)){$result['errors'][]=['source'=>$slot,'message'=>'Collection not configured: missing or withdrawn source images.'];continue;}
                try{if((new MediaAssignments($this->db))->initializeCollection($slot,['mode'=>'custom','mediaIds'=>$ids]))$result['createdCollections'][]=$slot;else $result['preserved'][]='collection:'.$slot;}
                catch(\Throwable $e){$result['errors'][]=['source'=>$slot,'message'=>$e->getMessage()];}
            }
        }finally{$this->db->query("SELECT RELEASE_LOCK('museo_customer_migration')");}
        return $result;
    }
    private function preview(array $manifest,array $result): array
    {
        foreach(['photos','backgrounds','events','pages','collections'] as $kind)$result['planned'][$kind]=count($manifest[$kind]??[]);
        foreach([...($manifest['photos']??[]),...($manifest['backgrounds']??[])] as $source){$q=$this->db->prepare('SELECT id FROM media WHERE source_url=?');$q->execute([$source['url']]);if($id=$q->fetchColumn())$result['preserved'][]='media:'.$id;}
        foreach(['events'=>'event','pages'=>'page'] as $list=>$type)foreach($manifest[$list]??[] as $item){
            $key=$type.':'.$item['slug'];$origin=CustomerProvenance::find($this->db,$key);
            $id=$origin?($origin['content_id']??'deleted'):$this->find($type,$item['slug']);
            if(!$id&&$item['slug']==='museo-storia')$id=$this->find('page','museo');
            if($id)$result['preserved'][]=$type.':'.$id;
            if($type==='event'){$old=$origin?($origin['legacy_conflict_id']??null):$this->find('page','iniziativa-'.$item['slug']);if($id&&$old)$result['conflicts'][]=['eventId'=>$id,'legacyPageId'=>$old,'slug'=>$item['slug']];}
        }
        foreach($manifest['collections']??[] as $slot=>$urls){$q=$this->db->prepare('SELECT 1 FROM site_settings WHERE setting_key=?');$q->execute(['media.'.$slot]);if($q->fetchColumn()||$this->find('media_collection',$slot))$result['preserved'][]='collection:'.$slot;}
        return $result;
    }
    private function find(string $type,string $slug): ?int { $q=$this->db->prepare('SELECT id FROM content_items WHERE type=? AND slug=?');$q->execute([$type,$slug]);$id=$q->fetchColumn();return $id?(int)$id:null; }
}

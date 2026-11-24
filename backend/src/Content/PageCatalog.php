<?php
declare(strict_types=1);
namespace Museo\Content;
use PDO;

final class PageCatalog
{
    public const INITIATIVES=['concorso-letterario','montefoscolibri','e-poesia','un-museo-da-paura','museo-sotto-un-altra-luce','un-giorno-da-presepe'];
    public function __construct(private readonly PDO $db) {}
    public static function entries(): array
    {
        $entries=[];
        foreach([
            ['home-hero','/',['home']],['home-introduzione','/',[]],['museo-storia','/museo',['museo']],
            ['casa-museo','/casa-museo',[]],['galleria','/galleria',[]],['contatti','/contatti',[]],
        ] as [$id,$path,$aliases]) $entries[]=['id'=>$id,'path'=>$path,'slug'=>$id,'aliases'=>$aliases,'labelKey'=>'cms.sections.'.$id];
        return $entries;
    }
    public function publicSection(string $id,string $locale): ?array
    {
        foreach(self::entries() as $entry)if($entry['id']===$id){$service=new EditorialContent($this->db);foreach([$entry['slug'],...$entry['aliases']] as $slug){$item=$service->publicItem('pages',$slug,$locale);if($item!==null)return $item;}return null;}
        throw new \OutOfBoundsException('Sezione non trovata.');
    }
    public static function defaultMetadata(string $path,string $locale): ?array
    {
        $locale=in_array($locale,['it','en','de'],true)?$locale:'it';
        $titles=[
            'it'=>['/'=>'Museo della Civiltà Contadina di Montefoscoli e Casa Museo Vaccà Berlinghieri','/museo'=>'Il Museo','/casa-museo'=>'Casa Museo Vaccà Berlinghieri','/galleria'=>'Galleria fotografica','/contatti'=>'Contatti','/eventi'=>'Eventi'],
            'en'=>['/'=>'Museum of Rural Life in Montefoscoli and Vaccà Berlinghieri House Museum','/museo'=>'The Museum','/casa-museo'=>'House Museum','/galleria'=>'Photo gallery','/contatti'=>'Contact','/eventi'=>'Events'],
            'de'=>['/'=>'Museum der bäuerlichen Kultur in Montefoscoli und Hausmuseum Vaccà Berlinghieri','/museo'=>'Das Museum','/casa-museo'=>'Hausmuseum','/galleria'=>'Fotogalerie','/contatti'=>'Kontakt','/eventi'=>'Veranstaltungen'],
        ];
        if(!isset($titles[$locale][$path]))return null;
        return ['title'=>$titles[$locale][$path],'description'=>['it'=>'Museo della Civiltà Contadina e Casa Museo Vaccà Berlinghieri a Montefoscoli.','en'=>'The Museum of Rural Life and Vaccà Berlinghieri House Museum in Montefoscoli.','de'=>'Das Museum der bäuerlichen Kultur und das Hausmuseum Vaccà Berlinghieri in Montefoscoli.'][$locale]];
    }
    public function metadata(string $path,string $locale): ?array
    {
        foreach(self::entries() as $entry)if($entry['path']===$path){$item=$this->publicSection($entry['id'],$locale);if($item!==null)return ['title'=>$item['seoTitle']?:$item['title'],'description'=>$item['seoDescription']?:($item['excerpt']?:'')];}
        return null;
    }
}

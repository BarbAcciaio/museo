<?php
declare(strict_types=1);

use Museo\Config;
use Museo\Content\PageCatalog;
use Museo\Database\Connection;
use Museo\Repository\ContentRepository;
use Museo\Seo\PageMetadata;
use Museo\Seo\RoutePath;
use Museo\Seo\Sitemap;

require dirname(__DIR__) . '/autoload.php';
$root=defined('MUSEO_PUBLIC_ROOT')?MUSEO_PUBLIC_ROOT:__DIR__;
$path=parse_url((string)($_SERVER['REQUEST_URI']??'/'),PHP_URL_PATH)?:'/';
$locale=in_array($_GET['lang']??'',['it','en','de'],true)?$_GET['lang']:'it';
$canonicalPath=RoutePath::withoutTrailingSlash($path);
if($canonicalPath!==null){$query=(string)($_SERVER['QUERY_STRING']??'');header('Location: '.$canonicalPath.($query!==''?'?'.$query:''),true,301);exit;}
$base='';try{$base=Config::fromEnvironment()->siteUrl();}catch(Throwable){error_log('Public metadata configuration unavailable.');}
if($path==='/sitemap.xml'){
    if($base===''){http_response_code(503);exit;}
    try{$db=Connection::fromConfig(Config::fromEnvironment()->database());$events=(new ContentRepository($db))->publicEvents('it',null);}
    catch(Throwable){http_response_code(503);header('Cache-Control: no-store');exit;}
    header('Content-Type: application/xml; charset=utf-8');header('Cache-Control: no-store');
    echo (new Sitemap())->render($base,array_column($events,'slug'));exit;
}
$html=@file_get_contents($root.'/index.html');if($html===false){http_response_code(503);exit;}
$metadata=PageCatalog::defaultMetadata($path,$locale);
$title=$metadata['title']??null;$description=$metadata['description']??'';
$eventRoute=preg_match('#^/eventi/([a-z0-9]+(?:-[a-z0-9]+)*)$#',$path,$match)===1;
if($eventRoute){
    try{
        $db=Connection::fromConfig(Config::fromEnvironment()->database());$event=(new ContentRepository($db))->publicEvent($match[1],$locale);
        if($event!==null){$title=$event['seoTitle']?:$event['title'];$description=$event['seoDescription']?:($event['excerpt']?:'');}
    }catch(Throwable){http_response_code(503);header('X-Robots-Tag: noindex');$title='Contenuto temporaneamente non disponibile';error_log('Public event unavailable.');}
}elseif($path==='/amministrazione'){
    header('X-Robots-Tag: noindex, nofollow');$title='Amministrazione';
}elseif($title!==null){
    try{$db=Connection::fromConfig(Config::fromEnvironment()->database());$published=(new PageCatalog($db))->metadata($path,$locale);if($published!==null){$title=$published['title'];if($published['description']!=='')$description=$published['description'];}}
    catch(Throwable){error_log('Public editorial metadata unavailable.');}
}
if($title===null){http_response_code(404);header('X-Robots-Tag: noindex');$title='Pagina non trovata';}
if($base!==''){
    $canonical=$base.($path==='/'?'/':$path).($locale==='it'?'':'?lang='.$locale);
    $html=(new PageMetadata())->render($html,$title.' | Museo Montefoscoli',$description,$canonical,$locale);
}
header('Content-Type: text/html; charset=utf-8');header('Cache-Control: no-store');echo $html;

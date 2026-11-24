<?php
declare(strict_types=1);
if(PHP_SAPI!=='cli'){http_response_code(404);exit;}
require dirname(__DIR__).'/autoload.php';
use Museo\Config;
use Museo\Database\Connection;
use Museo\Content\CustomerMigration;
use Museo\Media\SourceDownloader;
try {
    $manifest=json_decode((string)file_get_contents(dirname(__DIR__).'/data/customer-manifest.json'),true,512,JSON_THROW_ON_ERROR);
    $apply=in_array('--apply',$argv,true);
    $result=(new CustomerMigration(Connection::fromConfig(Config::fromEnvironment()->database()),dirname(__DIR__).'/storage/media'))->run($manifest,$apply,(new SourceDownloader())->download(...));
    echo json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES).PHP_EOL;
    exit($result['errors']===[]&&$result['conflicts']===[]?0:2);
}catch(Throwable $e){fwrite(STDERR,'Migration failed: '.$e->getMessage().PHP_EOL);exit(1);}

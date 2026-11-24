<?php
declare(strict_types=1);
namespace Museo\Media;

/** Downloads only the museum's explicitly inventoried public upload files. */
final class SourceDownloader
{
    public function download(string $url, array $allowed): string
    {
        $this->assertUrl($url,$allowed);
        $path=tempnam(sys_get_temp_dir(),'museo-source-');
        if($path===false)throw new \RuntimeException('Temporary file unavailable.');
        try {
            for($redirects=0;$redirects<=3;$redirects++) {
                $context=stream_context_create(['http'=>['follow_location'=>0,'ignore_errors'=>true,'timeout'=>20,'header'=>"User-Agent: MuseoContentMigration/1.0\r\n"], 'ssl'=>['verify_peer'=>true,'verify_peer_name'=>true]]);
                $stream=@fopen($url,'rb',false,$context);
                if($stream===false)throw new \RuntimeException('Download unavailable: '.$url);
                $meta=stream_get_meta_data($stream);$headers=$meta['wrapper_data']??[];
                preg_match('~^HTTP/\S+ (\d+)~',$headers[0]??'',$match);$status=(int)($match[1]??0);
                if(in_array($status,[301,302,303,307,308],true)) {
                    fclose($stream);$next='';foreach($headers as $header)if(stripos($header,'Location:')===0)$next=trim(substr($header,9));
                    if(str_starts_with($next,'/'))$next='https://www.museociviltacontadinamontefoscoli.it'.$next;
                    $this->assertUrl($next,$allowed);$url=$next;continue;
                }
                if($status!==200){fclose($stream);throw new \RuntimeException('HTTP '.$status.': '.$url);}
                $target=fopen($path,'wb');$bytes=stream_copy_to_stream($stream,$target,8*1024*1024+1);$timedOut=stream_get_meta_data($stream)['timed_out']??false;
                fclose($target);fclose($stream);
                if($timedOut||$bytes===false||$bytes<1||$bytes>8*1024*1024)throw new \RuntimeException('Download incomplete or too large.');
                return $path;
            }
            throw new \RuntimeException('Too many redirects.');
        } catch(\Throwable $e) { @unlink($path);throw $e; }
    }
    private function assertUrl(string $url,array $allowed): void
    {
        $parts=parse_url($url);
        if(!in_array($url,$allowed,true)||($parts['scheme']??'')!=='https'||($parts['host']??'')!=='www.museociviltacontadinamontefoscoli.it'||isset($parts['port'])||isset($parts['user'])||isset($parts['pass'])||isset($parts['query'])||isset($parts['fragment'])||!str_starts_with($parts['path']??'','/wp-content/uploads/'))throw new \InvalidArgumentException('URL outside the inventoried museum uploads.');
    }
}

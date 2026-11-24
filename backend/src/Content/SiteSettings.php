<?php
declare(strict_types=1);
namespace Museo\Content;
use PDO;
use Museo\Validation\ContentValidationException;

final class SiteSettings
{
    private const FIELDS=['address','city','summerHours','winterHours','openingNote','lastEntryNote','weekdayNote'];
    public function __construct(private readonly PDO $db) {}
    private function get(string $key): ?array
    {
        $q=$this->db->prepare('SELECT setting_value FROM site_settings WHERE setting_key=?');$q->execute([$key]);$raw=$q->fetchColumn();return $raw===false?null:json_decode($raw,true,512,JSON_THROW_ON_ERROR);
    }
    public function adminContact(): array {return $this->get('site.contact.draft')??['status'=>'draft','phone'=>'','email'=>'','facebook'=>'','instagram'=>'','translations'=>['it'=>array_fill_keys(self::FIELDS,''),'en'=>array_fill_keys(self::FIELDS,''),'de'=>array_fill_keys(self::FIELDS,'')]];}
    public function saveContact(array $input): array
    {
        $errors=[];$result=[];$status=$input['status']??null;
        if(!in_array($status,['draft','published','archived'],true))$errors['status']='Stato non valido.';
        $result['status']=$status;
        foreach(['phone','email','facebook','instagram'] as $key){$value=$input[$key]??null;if(!is_string($value)||strlen($value)>255)$errors[$key]='Valore non valido.';$result[$key]=is_string($value)?trim($value):'';}
        if(!preg_match('/^\+?[0-9 ()-]{6,30}$/D',$result['phone']) || strlen(preg_replace('/[^0-9]/','',$result['phone']))<6 || strlen(preg_replace('/[^0-9]/','',$result['phone']))>15)$errors['phone']='Telefono non valido.';
        if(!filter_var($result['email'],FILTER_VALIDATE_EMAIL))$errors['email']='Email non valida.';
        foreach(['facebook'=>['facebook.com','www.facebook.com'],'instagram'=>['instagram.com','www.instagram.com']] as $key=>$hosts){$value=$result[$key];if($value==='')continue;$url=parse_url($value);if(!$url||($url['scheme']??'')!=='https'||!in_array(strtolower($url['host']??''),$hosts,true)||isset($url['user'])||isset($url['pass'])||isset($url['port'])||preg_match('/[\x00-\x20]/',$value))$errors[$key]='URL social non valido.';}
        $translations=$input['translations']??null;
        if(!is_array($translations)){$translations=[];$errors['translations']='Traduzioni non valide.';}
        foreach(['it','en','de'] as $locale){$values=$translations[$locale]??[];if(!is_array($values)){$errors['translations.'.$locale]='Traduzione non valida.';$values=[];}
            foreach(self::FIELDS as $field){$value=$values[$field]??'';$limit=str_ends_with($field,'Note')?2000:255;if(!is_string($value)||strlen($value)>$limit||($locale==='it'&&trim(is_string($value)?$value:'')===''))$errors['translations.'.$locale.'.'.$field]='Testo mancante o non valido.';$result['translations'][$locale][$field]=is_string($value)?trim($value):'';}
        }
        if($errors)throw new ContentValidationException($errors);
        $this->db->beginTransaction();
        try {
            // Lock draft first to serialize publish/archive against concurrent edits.
            $q=$this->db->prepare('INSERT INTO site_settings (setting_key,setting_value) VALUES (?,?) ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value)');
            $json=json_encode($result,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);$q->execute(['site.contact.draft',$json]);
            if($status==='published')$q->execute(['site.contact.published',$json]);
            elseif($status==='archived')$this->db->prepare('DELETE FROM site_settings WHERE setting_key=?')->execute(['site.contact.published']);
            $this->db->commit();
        }catch(\Throwable $e){if($this->db->inTransaction())$this->db->rollBack();throw $e;}
        return $result;
    }
    public function publicContact(string $locale): ?array
    {
        $item=$this->get('site.contact.published');if(!$item)return null;$locale=in_array($locale,['it','en','de'],true)?$locale:'it';
        $out=array_intersect_key($item,array_flip(['phone','email','facebook','instagram']));
        foreach(self::FIELDS as $field){$actual=trim($item['translations'][$locale][$field]??'')!==''?$locale:'it';$out[$field]=$item['translations'][$actual][$field];$out['fieldLocales'][$field]=$actual;}
        return $out;
    }
}

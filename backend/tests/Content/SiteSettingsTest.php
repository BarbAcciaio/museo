<?php
declare(strict_types=1);
namespace Museo\Tests\Content;
use Museo\Config;
use Museo\Database\Connection;
use Museo\Content\SiteSettings;
use Museo\Validation\ContentValidationException;
use PHPUnit\Framework\TestCase;

final class SiteSettingsTest extends TestCase
{
    public function testDraftPublishFallbackArchiveAndInvalidInputs(): void
    {
        $db=Connection::fromConfig(Config::fromEnvironment()->database());
        $keys=['site.contact.draft','site.contact.published'];$snapshots=[];
        foreach($keys as $key){$q=$db->prepare('SELECT * FROM site_settings WHERE setting_key=?');$q->execute([$key]);$snapshots[]=$q->fetch(\PDO::FETCH_ASSOC);$db->prepare('DELETE FROM site_settings WHERE setting_key=?')->execute([$key]);}
        try {
            $s=new SiteSettings($db); self::assertNull($s->publicContact('de'));
            $input=['status'=>'draft','phone'=>'+39 320 0291217','email'=>'museoccm@gmail.com','facebook'=>'https://www.facebook.com/museomontefoscoli','instagram'=>'https://www.instagram.com/museomontefoscoli/','translations'=>['it'=>['address'=>'Via Vaccà','city'=>'Montefoscoli','summerHours'=>'10–12','winterHours'=>'10–12','openingNote'=>'Domenica','lastEntryNote'=>'30 minuti','weekdayNote'=>'Su prenotazione'],'en'=>['address'=>'Via Vaccà','openingNote'=>'Sunday']]];
            $s->saveContact($input);self::assertNull($s->publicContact('it'));
            $input['status']='published';$s->saveContact($input);$public=$s->publicContact('en');
            self::assertSame('Sunday',$public['openingNote']);self::assertSame('it',$public['fieldLocales']['weekdayNote']);
            $input['status']='draft';$input['email']='new@example.com';$s->saveContact($input);self::assertSame('museoccm@gmail.com',$s->publicContact('it')['email']);
            foreach (['email'=>'bad','phone'=>'abc','facebook'=>'javascript:alert(1)','instagram'=>'https://instagram.com.evil.test/user','translations'=>['it'=>['address'=>[]]]] as $key=>$bad) {
                try {$s->saveContact(array_replace($input,[$key=>$bad,'status'=>'published']));self::fail('Invalid accepted');}
                catch(ContentValidationException){self::assertSame('museoccm@gmail.com',$s->publicContact('it')['email']);}
            }
            foreach (['()()()', '------', '123---'] as $phone) {
                try { $s->saveContact(array_replace($input,['status'=>'published','phone'=>$phone]));self::fail('Phone without enough digits accepted'); }
                catch(ContentValidationException){self::assertSame('museoccm@gmail.com',$s->publicContact('it')['email']);}
            }
            $s->saveContact(array_replace($input,['status'=>'archived']));self::assertNull($s->publicContact('it'));
        } finally {
            foreach($keys as $key)$db->prepare('DELETE FROM site_settings WHERE setting_key=?')->execute([$key]);
            foreach($snapshots as $row)if($row)$db->prepare('INSERT INTO site_settings (setting_key,setting_value,updated_at) VALUES (?,?,?)')->execute(array_values($row));
        }
    }
}

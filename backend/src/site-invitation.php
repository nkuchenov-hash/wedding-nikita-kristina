<?php
declare(strict_types=1);
namespace Wedding;
use PDO;
use Throwable;

// Separate guest-only surface; the generic admin/guest API stays disabled.
function siteToken(string $id,array $cfg): string {
    return hash_hmac('sha256','site-invitation:v1:'.$id,(string)$cfg['pepper']);
}
function siteEligible(PDO $db,string $id): ?array {
    $g=one($db,"SELECT id,first_name,display_name,age_group,address_form,greeting_ru,greeting_en,registration_mode FROM guests WHERE id=? AND status!='archived' AND planning_status='main'",[$id]);
    return $g && (childrenEnabled($db)||!in_array($g['age_group'],['child','infant'],true)) ? $g : null;
}
function siteInvite(PDO $db,string $id): ?array {
    return one($db,"SELECT id,guest_id,token_hash FROM invitations WHERE id=? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>datetime('now'))",[$id]);
}
function siteResponse(PDO $db,string $id): array {
    $r=one($db,'SELECT attendance,adults,children,dietary_notes,other_notes,response_source,updated_at FROM rsvps WHERE guest_id=?',[$id]);
    $d=one($db,'SELECT details_json,updated_at FROM site_rsvp_details WHERE guest_id=?',[$id]);
    $revision=hash('sha256',json_encode([$r,$d],JSON_THROW_ON_ERROR));
    $details=$d?json_decode($d['details_json'],true,16,JSON_THROW_ON_ERROR):[];
    return ['response'=>$r?array_merge($details,$r):null,'revision'=>$revision];
}
function siteContext(PDO $db,array $g): array {
    $name=trim($g['first_name'])?:$g['display_name'];
    $en=one($db,'SELECT name_en FROM guest_profile_details WHERE guest_id=?',[$g['id']]);
    return array_merge(['ok'=>true,'guest'=>[
        'ru'=>trim($g['greeting_ru'])?:($name.'!'),
        'en'=>trim($g['greeting_en'])?:('Dear '.(trim((string)($en['name_en']??''))?:$name).'!'),
        'address'=>$g['address_form'],'registration'=>$g['registration_mode'],'plusOne'=>true,
    ],'csrf'=>$_SESSION['csrf']],siteResponse($db,$g['id']));
}
function siteDays(array $d,string $key,array $allowed): array {
    $days=$d[$key]??[];
    if(!is_array($days)||!array_is_list($days)||count($days)>4)fail(422,'days','Некорректный выбор мероприятий');
    foreach($days as $day)if(!is_string($day)||!in_array($day,$allowed,true))fail(422,'days','Мероприятие недоступно');
    $days=array_values(array_unique($days));sort($days);return $days;
}
function siteSave(PDO $db,array $g,array $d): array {
    $id=$g['id'];
    $att=strval($d,'attendance',10,true);
    if(!in_array($att,['yes','no','maybe'],true))fail(422,'attendance','Некорректный ответ');
    $days=siteDays($d,'events',$g['registration_mode']==='invited'?['17','18','19','20']:['18','19','20']);
    $interest=boolval($d,'registration_interest');
    if($interest&&$g['registration_mode']!=='interest')fail(422,'registration','Регистрация недоступна');
    $plus=boolval($d,'plus_one');
    $companion=strval($d,'companion_name',120,$plus&&$att==='yes');
    $companionDays=siteDays($d,'companion_events',['18','19','20']);
    if($att==='yes'&&!$days&&!$interest)fail(422,'days','Выберите хотя бы одно мероприятие');
    if($att==='yes'&&$plus&&!$companionDays)fail(422,'days','Выберите мероприятия для сопровождающего');
    $diet=strval($d,'diet',250);$comment=strval($d,'comment',500);
    $revision=strval($d,'revision',64,true);
    $db->exec('BEGIN IMMEDIATE');
    try{
        $current=siteInvite($db,(string)($_SESSION['site_invite_id']??''));
        if(!$current||$current['guest_id']!==$id||!siteEligible($db,$id)){ $db->exec('ROLLBACK');fail(401,'invite','Приглашение недействительно'); }
        $previous=siteResponse($db,$id);
        if(!hash_equals($previous['revision'],$revision)){
            $db->exec('ROLLBACK');fail(409,'changed','Ответ уже изменился. Обновите страницу перед повторной отправкой');
        }
        // Keep legacy children and unrelated organiser fields; an explicit no
        // removes the guest from effective attendance counts.
        $old=$previous['response']??[];
        if($att!=='yes')$diet=(string)($old['dietary_notes']??$diet);
        $adults=$att==='yes'?(1+($plus?1:0)):0;
        $children=$att==='yes'?(int)($old['children']??0):0;
        $details=['events'=>$att==='yes'?$days:($old['events']??[]),'registration_interest'=>$att==='yes'?$interest:($old['registration_interest']??false),
          'plus_one'=>$att==='yes'?$plus:($old['plus_one']??false),'companion_name'=>$att==='yes'&&$plus?$companion:($old['companion_name']??''),
          'companion_events'=>$att==='yes'&&$plus?$companionDays:($old['companion_events']??[])];
        if($att==='yes'&&!$plus){$details['companion_name']='';$details['companion_events']=[];}
        $deadline=one($db,"SELECT value_json FROM event_settings WHERE key='rsvp_deadline'");
        $due=$deadline?json_decode($deadline['value_json'],true):null;
        $details['late']=is_string($due)&&preg_match('/^\d{4}-\d{2}-\d{2}$/',$due)&&gmdate('Y-m-d')>$due;
        statement($db,"INSERT INTO rsvps(guest_id,attendance,adults,children,dietary_notes,other_notes,response_source) VALUES(?,?,?,?,?,?,'guest')
        ON CONFLICT(guest_id) DO UPDATE SET attendance=excluded.attendance,adults=excluded.adults,children=excluded.children,dietary_notes=excluded.dietary_notes,other_notes=excluded.other_notes,response_source='guest',updated_at=strftime('%Y-%m-%d %H:%M:%f','now')",[$id,$att,$adults,$children,$diet,$comment]);
        statement($db,"INSERT INTO site_rsvp_details(guest_id,details_json) VALUES(?,?) ON CONFLICT(guest_id) DO UPDATE SET details_json=excluded.details_json,updated_at=strftime('%Y-%m-%d %H:%M:%f','now')",[$id,json_encode($details,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE)]);
        statement($db,"INSERT INTO guest_progress(guest_id,profile_completed_at) VALUES(?,datetime('now')) ON CONFLICT(guest_id) DO UPDATE SET profile_completed_at=COALESCE(profile_completed_at,excluded.profile_completed_at),updated_at=datetime('now')",[$id]);
        statement($db,"UPDATE guests SET status='registered',updated_at=datetime('now') WHERE id=?",[$id]);
        audit($db,'guest',$id,'submit','rsvp',$id,['previous'=>$previous['response'],'current'=>siteResponse($db,$id)['response']]);
        $db->exec('COMMIT');
    }catch(Throwable $e){$db->exec('ROLLBACK');throw $e;}
    return siteContext($db,$g);
}
function siteAdmin(PDO $db,string $actor,string $method,array $cfg): never {
    $d=$method==='POST'?payload(4096):[];
    $id=$method==='GET'?(string)($_GET['guest_id']??''):strval($d,'guest_id',40,true);
    if(!one($db,'SELECT id FROM guests WHERE id=?',[$id]))fail(404,'guest','Гость не найден');
    $active=one($db,"SELECT id,token_hash FROM invitations WHERE guest_id=? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>datetime('now')) ORDER BY created_at DESC LIMIT 1",[$id]);
    if($method==='POST'){
        $action=choice($d,'action',['create','rotate','revoke'],'create');
        if($action==='revoke'||$action==='rotate'||!$active){
            if($action!=='revoke'&&!siteEligible($db,$id))fail(422,'ineligible','Гость недоступен для приглашения');
            $db->beginTransaction();
            try{
                statement($db,"UPDATE invitations SET revoked_at=datetime('now') WHERE guest_id=? AND revoked_at IS NULL",[$id]);
                if($action!=='revoke'){
                    $new=uuid();$token=siteToken($new,$cfg);
                    statement($db,"INSERT INTO invitations(id,guest_id,token_hash,expires_at) VALUES(?,?,?,?)",[$new,$id,tokenHash($token,$cfg),gmdate('Y-m-d H:i:s',time()+365*86400)]);
                }
                audit($db,'admin',$actor,$action,'invitation',$id);
                $db->commit();
            }catch(Throwable $e){$db->rollBack();throw $e;}
            $active=$action==='revoke'?null:siteInvite($db,$new);
        }
    }
    $token=$active?siteToken($active['id'],$cfg):'';
    $link=$active&&hash_equals($active['token_hash'],tokenHash($token,$cfg))?'https://nikitakristina.ru/#invite/'.$token:null;
    json(array_merge(['ok'=>true,'active'=>!!$active,'link'=>$link,'eligible'=>!!siteEligible($db,$id)],siteResponse($db,$id)));
}
function siteHandle(): never {
    try{
        if(!secureTransport())fail(503,'https_required','Требуется HTTPS');
        requireSafeOrigin();sessionStart();$db=db();$cfg=config();
        $method=$_SERVER['REQUEST_METHOD']??'GET';
        if($method==='POST'){
            $d=payload(10000);$action=choice($d,'action',['open','save'],'open');
            if($action==='open'){
                // Never fall back to another guest's session after a bad link.
                unset($_SESSION['site_invite_id']);
                throttle($db,'site-invite:'.requestIp(),20,900);
                $token=strval($d,'token',64,true);
                if(!preg_match('/^[a-f0-9]{64}$/D',$token))fail(401,'invite','Приглашение недействительно');
                $invite=one($db,"SELECT id,guest_id FROM invitations WHERE token_hash=? AND revoked_at IS NULL AND (expires_at IS NULL OR expires_at>datetime('now'))",[tokenHash($token,$cfg)]);
                if(!$invite||!siteEligible($db,$invite['guest_id']))fail(401,'invite','Приглашение недействительно');
                session_regenerate_id(true);$_SESSION['site_invite_id']=$invite['id'];$_SESSION['csrf']=bin2hex(random_bytes(24));
                statement($db,"UPDATE invitations SET used_at=COALESCE(used_at,datetime('now')) WHERE id=?",[$invite['id']]);
                statement($db,"INSERT INTO guest_progress(guest_id,first_opened_at,last_opened_at) VALUES(?,datetime('now'),datetime('now')) ON CONFLICT(guest_id) DO UPDATE SET first_opened_at=COALESCE(first_opened_at,excluded.first_opened_at),last_opened_at=excluded.last_opened_at",[$invite['guest_id']]);
                json(siteContext($db,siteEligible($db,$invite['guest_id'])));
            }
            csrf();
        }elseif($method!=='GET')fail(405,'method','Метод недоступен');
        $invite=siteInvite($db,(string)($_SESSION['site_invite_id']??''));
        $g=$invite?siteEligible($db,$invite['guest_id']):null;
        if(!$g)fail(401,'invite','Откройте персональную ссылку');
        if($method==='GET')json(siteContext($db,$g));
        json(siteSave($db,$g,$d));
    }catch(Throwable $e){error_log('Wedding site invitation: '.get_class($e));fail(500,'server','Не удалось получить или сохранить ответ');}
}

<?php
declare(strict_types=1);
namespace Wedding;
require_once __DIR__.'/core.php';

const DESIGN_KEY='live_design_system_v1';
function designEmpty(): array {return ['revision'=>0,'changes'=>[],'headingRoles'=>[],'componentHeadingScope'=>'component','componentHeadingRoles'=>[],'textContent'=>[],'spacingTokens'=>[],'spacingAssignments'=>[],'spacingScope'=>'component','dateTimeScope'=>'component','dateTimeTypographyScope'=>'component','dateTimeTypographyRoles'=>[],'dateTimeVariants'=>[],'typeFamilyScope'=>'shared','typeFaceScope'=>'shared','weightExceptions'=>[],'css'=>''];}
// Schema 3 keeps shared face properties in the desktop wire slot.
function designFaceKeys(bool $weightException): array {
    return $weightException?['font-family','font-style','letter-spacing']:['font-family','font-style','letter-spacing','font-weight'];
}
function designSharedFace(array $changes,array $exceptions=[]): array {
    foreach($changes as $id=>$devices){
        if(!str_starts_with($id,'type.'))continue;
        foreach(designFaceKeys(($exceptions[substr($id,5)]??false)===true) as $key){
            $value=$devices['desktop'][$key]??$devices['mobile'][$key]??null;
            if($value===null)continue;
            $changes[$id]['desktop'][$key]=$value;
            unset($changes[$id]['mobile'][$key]);
        }
        if(empty($changes[$id]['mobile']))unset($changes[$id]['mobile']);
    }
    return $changes;
}
function designSharedFamilies(array $changes): array {return designSharedFace($changes);}
function designManifest(): array {
    $root=rtrim((string)$_SERVER['DOCUMENT_ROOT'],'/');
    $manifestPath=is_file($root.'/components.json')?$root.'/components.json':$root.'/mvp/components.json';
    return json_decode((string)file_get_contents($manifestPath),true,64,JSON_THROW_ON_ERROR);
}
function designSelectors(array $manifest): array {
    $selectors=[];
    foreach($manifest['components'] as $c){foreach($c['selectors'] as $i=>$q)$selectors[$c['id'].'.layout.'.$i]=[$q];foreach($c['styles'] as $s)$selectors[$s['id']]=$s['selectors'];}
    return $selectors;
}
function designRead(\PDO $db): array {
    $row=one($db,'SELECT value_json FROM event_settings WHERE key=?',[DESIGN_KEY]);
    if(!$row)return designEmpty();
    $state=json_decode($row['value_json'],true,32,JSON_THROW_ON_ERROR)+designEmpty();
    $state['changes']=designSharedFace($state['changes'],$state['weightExceptions']);
    // Recompile read-only so old stored viewport-specific CSS cannot override the shared family.
    foreach($state['changes'] as $id=>$devices){
        if(str_starts_with($id,'type.')){
            $state['css']=designCss($state,designSelectors(designManifest()));
            break;
        }
    }
    return $state;
}
function designSpacingScopes(array $manifest): array {
    $scopes=[];
    foreach($manifest['components']??[] as $component){
        foreach($component['styles'] as $style)$scopes['component.'.$style['id']]=true;
        if($component['id']!=='content')
            foreach($component['selectors'] as $i=>$q)$scopes['component.'.$component['id'].'.layout.'.$i]=true;
    }
    foreach(['named','layouts','text'] as $group)
        foreach($manifest['spacingScopes'][$group]??[] as $scope)$scopes[$scope['id']]=true;
    return $scopes;
}
function designValidate(string $property,mixed $v): string {
    if(!is_string($v)||strlen($v)>100)throw new \InvalidArgumentException('Invalid value');
    if($property==='font-family'){
        if(!preg_match('/^"([A-Za-z0-9 -]+)",(serif|sans-serif|cursive)$/D',$v,$m)||!in_array($m[1],['Great Vibes','Cormorant Garamond','EB Garamond','Lora','Playfair Display','Literata','PT Serif','Source Serif 4','Manrope','Georgia','Arial','system-ui','EB Garamond 12','FreeSerif','Times New Roman'],true))throw new \InvalidArgumentException('Invalid font');
    }elseif($property==='font-weight'){if(!preg_match('/^[1-9]00$/D',$v))throw new \InvalidArgumentException('Invalid weight');}
    elseif($property==='font-style'){if(!in_array($v,['normal','italic','oblique'],true))throw new \InvalidArgumentException('Invalid style');}
    elseif($property==='text-align'){if(!in_array($v,['start','left','center','right','end','justify'],true))throw new \InvalidArgumentException('Invalid alignment');}
    elseif(in_array($property,['color','background-color'],true)){if(!preg_match('/^#[a-fA-F0-9]{6}$/D',$v))throw new \InvalidArgumentException('Invalid color');}
    elseif(in_array($property,['line-height','opacity'],true)){if(!preg_match('/^\d+(?:\.\d+)?$/D',$v)||(float)$v<($property==='line-height'?.6:0)||(float)$v>($property==='line-height'?2.5:1))throw new \InvalidArgumentException('Invalid number');}
    elseif($property==='letter-spacing' && preg_match('/^-?\d+(?:\.\d+)?em$/D',$v)){if((float)$v<-.15||(float)$v>.2)throw new \InvalidArgumentException('Invalid spacing');}
    elseif(in_array($property,['font-size','letter-spacing','max-width','border-radius'],true)){
        if($property==='max-width'&&$v==='none')return $v;
        if(!preg_match('/^-?\d+(?:\.\d+)?px$/D',$v))throw new \InvalidArgumentException('Invalid length');
        $n=(float)$v;$min=$property==='font-size'?16:($property==='letter-spacing'?-20:0);$max=$property==='font-size'?200:($property==='letter-spacing'?20:2000);
        if($n<$min||$n>$max)throw new \InvalidArgumentException('Invalid range');
    }else throw new \InvalidArgumentException('Invalid property');
    return $v;
}
function designMerge(array $state,array $patch,array $manifest): array {
    if(($patch['schema']??null)!==3||!is_array($patch['changes']??null))throw new \InvalidArgumentException('Invalid schema');
    $genericTypes=array_column($manifest['typography'],'id');
    $dateTypes=array_column($manifest['dateTime']['typography']??[],'id');
    $types=array_merge($genericTypes,$dateTypes);$spaces=array_column($manifest['spacing'],'id');$selectors=designSelectors($manifest);
    $typeProps=['font-family','font-size','font-weight','font-style','line-height','letter-spacing'];
    $count=0;
    $dateBindings=[];
    foreach($manifest['dateTime']['bindings']??[] as $binding)if(($binding['editable']??false)===true)$dateBindings[$binding['id']]=$binding['variant'];
    $datePatch=$patch['dateTimeVariants']??[];
    if(!is_array($datePatch)||count($datePatch)>count($dateBindings))throw new \InvalidArgumentException('Invalid date and time variants');
    $state['dateTimeScope']='component';
    $state['dateTimeVariants']??=[];
    foreach($datePatch as $id=>$variant){
        if(!isset($dateBindings[$id])||!in_array($variant,['plain','spot'],true))throw new \InvalidArgumentException('Invalid shared date and time variant');
        // A named reset drops the override so future system defaults inherit as usual.
        if($variant===$dateBindings[$id])unset($state['dateTimeVariants'][$id]);
        else $state['dateTimeVariants'][$id]=$variant;
        ++$count;
    }
    $dateTypePatch=$patch['dateTimeTypographyRoles']??[];
    if(!is_array($dateTypePatch)||count($dateTypePatch)>count($dateBindings))throw new \InvalidArgumentException('Invalid date typography assignments');
    $state['dateTimeTypographyScope']='component';$state['dateTimeTypographyRoles']??=[];
    foreach($dateTypePatch as $id=>$role){
        if(!isset($dateBindings[$id])||($role!==null&&!in_array($role,$dateTypes,true)))
            throw new \InvalidArgumentException('Invalid date typography role');
        if($role===null)unset($state['dateTimeTypographyRoles'][$id]);
        else $state['dateTimeTypographyRoles'][$id]=$role;
        ++$count;
    }
    $state['spacingTokens']??=[];$state['spacingAssignments']??=[];$state['spacingScope']='component';$state['typeFamilyScope']='shared';
    if(!is_array($patch['spacingTokens']??[])||count($patch['spacingTokens']??[])>32)throw new \InvalidArgumentException('Invalid spacing tokens');
    foreach(($patch['spacingTokens']??[]) as $id=>$token){
        if(!is_string($id)||!preg_match('/^custom-[a-z0-9][a-z0-9-]{0,39}$/D',$id)||isset($state['spacingTokens'][$id])||
           !is_array($token)||array_diff(array_keys($token),['label','description','desktop','mobile']))
            throw new \InvalidArgumentException('Invalid custom token');
        foreach(['label'=>128,'description'=>512] as $k=>$max){
            if(!is_string($token[$k]??null)||trim($token[$k])===''||strlen($token[$k])>$max||preg_match('/[\x00-\x1f]/',$token[$k]))
                throw new \InvalidArgumentException('Invalid spacing text');
        }
        foreach(['desktop','mobile'] as $d)if(!is_int($token[$d]??null)||$token[$d]<0||$token[$d]>240)throw new \InvalidArgumentException('Invalid spacing size');
        $state['spacingTokens'][$id]=$token;$count++;
    }
    if(count($state['spacingTokens'])>80)throw new \InvalidArgumentException('Too many custom tokens');
    $spaces=array_merge($spaces,array_keys($state['spacingTokens']));
    $spacingProps=['margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left','row-gap','column-gap'];
    $assignments=$patch['spacingAssignments']??[];
    if(!is_array($assignments)||count($assignments)>160)throw new \InvalidArgumentException('Invalid spacing assignments');
    $sharedScopes=designSpacingScopes($manifest);
    foreach($assignments as $key=>$props){
        if(!is_string($key)||strlen($key)>540||!is_array($props)||count($props)>10)
            throw new \InvalidArgumentException('Invalid spacing scope');
        $shared=isset($sharedScopes[$key]);
        // Existing per-element rows remain readable, but new non-null writes
        // must target a registered component. Null may clean up an old row.
        $legacy=!$shared&&isset($state['spacingAssignments'][$key])&&preg_match('/^[A-Za-z0-9_-]+\.html~(?:all|17|18|19|20)~[A-Za-z0-9_.-]+$/D',$key);
        if(!$shared&&!$legacy)throw new \InvalidArgumentException('Unknown spacing scope');
        foreach($props as $prop=>$id){
            if(!in_array($prop,$spacingProps,true)||($id!==null&&(!$shared||!in_array($id,$spaces,true))))throw new \InvalidArgumentException('Invalid spacing mapping');
            if($shared)$state['spacingAssignments'][$key][$prop]=$id; // null masks a legacy value, rather than resurrecting it
            else unset($state['spacingAssignments'][$key][$prop]);
            $count++;
        }
        if(empty($state['spacingAssignments'][$key]))unset($state['spacingAssignments'][$key]);
    }
    if(count($state['spacingAssignments'])>1200)throw new \InvalidArgumentException('Too many spacing assignments');
    $state['typeFaceScope']='shared';
    $state['weightExceptions']??=[];
    $state['changes']=designSharedFace($state['changes']??[],$state['weightExceptions']);
    $flags=$patch['weightExceptions']??[];
    if(!is_array($flags)||count($flags)>count($types))throw new \InvalidArgumentException('Invalid weight exceptions');
    foreach($flags as $id=>$flag){
        if(!in_array($id,$types,true)||!is_bool($flag))throw new \InvalidArgumentException('Invalid weight exception');
        if($flag)$state['weightExceptions'][$id]=true;
        else unset($state['weightExceptions'][$id]);
        $count++;
    }
    $state['changes']=designSharedFace($state['changes'],$state['weightExceptions']);
    $face=[];
    foreach($patch['changes'] as $id=>$devices){
        $role=str_starts_with($id,'type.')&&in_array(substr($id,5),$types,true);
        $space=str_starts_with($id,'space.')&&in_array(substr($id,6),$spaces,true);
        if((!$role&&!$space&&!isset($selectors[$id]))||!is_array($devices))throw new \InvalidArgumentException('Unknown style');
        foreach($devices as $d=>$props){
            if(!in_array($d,['desktop','mobile'],true)||!is_array($props))throw new \InvalidArgumentException('Invalid device');
            foreach($props as $k=>$v){
                if($space){if($k!=='value'||!is_string($v)||!preg_match('/^\d{1,3}px$/D',$v)||(int)$v>240||($id==='space.none'&&(int)$v!==0))throw new \InvalidArgumentException('Invalid spacing');}
                else{if($role!==in_array($k,$typeProps,true))throw new \InvalidArgumentException('Use shared tokens');$v=designValidate($k,$v);}
                if($role&&in_array($k,designFaceKeys($state['weightExceptions'][substr($id,5)]??false),true))$face[$id][$k][$d]=$v;
                else $state['changes'][$id][$d][$k]=$v;
                $count++;
            }
        }
    }
    foreach($face as $id=>$byKey)foreach($byKey as $key=>$byDevice)$state['changes'][$id]['desktop'][$key]=$byDevice['desktop']??$byDevice['mobile'];
    $componentHeadingSlots=[];
    foreach($manifest['components']??[] as $component)
        foreach($component['styles']??[] as $style)
            if(is_array($style['sharedTypography']??null)&&($style['typography']??null)!=='h0')$componentHeadingSlots[$style['id']]=true;
    $componentHeadings=$patch['componentHeadingRoles']??[];
    if(!is_array($componentHeadings)||count($componentHeadings)>count($componentHeadingSlots))
        throw new \InvalidArgumentException('Invalid shared typography assignments');
    $state['componentHeadingScope']='component';$state['componentHeadingRoles']??=[];
    foreach($componentHeadings as $id=>$role){
        if(!isset($componentHeadingSlots[$id])||($role!==null&&($role==='h0'||!in_array($role,$genericTypes,true))))
            throw new \InvalidArgumentException('Invalid shared typography slot or role');
        // Null follows the manifest default and masks, but never deletes, older per-element choices.
        $state['componentHeadingRoles'][$id]=$role;$count++;
    }
    foreach(['headingRoles','textContent'] as $field){
        $items=$patch[$field]??[];if(!is_array($items)||count($items)>160)throw new \InvalidArgumentException('Invalid overrides');
        foreach($items as $k=>$v){
            $pattern=$field==='headingRoles'?'/^[A-Za-z0-9_-]+\.html~(?:all|17|18|19|20)~[A-Za-z0-9_.-]+$/D':'/^[A-Za-z0-9_-]+\.html~(?:all|17|18|19|20)~[A-Za-z0-9_.-]+~(?:ru|en)~[0-9]{1,3}$/D';
            if(strlen($k)>540||!preg_match($pattern,$k))throw new \InvalidArgumentException('Invalid identity');
            if($field==='headingRoles'&&$v!==null&&($v==='h0'||!in_array($v,$genericTypes,true)))throw new \InvalidArgumentException('H0 reserved for hero');
            if($field==='textContent'&&$v!==null){if(!is_array($v)||count($v)!==2||!isset($v['source'],$v['value']))throw new \InvalidArgumentException('Invalid text');foreach($v as $t)if(!is_string($t)||strlen($t)>8000||trim($t)===''||str_contains($t,"\0"))throw new \InvalidArgumentException('Invalid text');}
            $state[$field][$k]=$v;$count++;
        }
    }
    if(!$count||$count>2000)throw new \InvalidArgumentException('No changes or too many');
    $state['css']=designCss($state,$selectors);
    $state['revision']=(int)$state['revision']+1;
    return $state;
}
function designCss(array $state,array $selectors): string {
    $css='@layer weddingLiveDesign{';
    foreach($state['changes'] as $id=>$devices){
        if(!str_starts_with($id,'type.'))continue;
        $role=substr($id,5);
        foreach(designFaceKeys($state['weightExceptions'][$role]??false) as $key)
            if(isset($devices['desktop'][$key]))$css.=':root{--w-type-'.$role.'-'.$key.':'.$devices['desktop'][$key].'!important;}';
        if(($state['weightExceptions'][$role]??false)&&isset($devices['desktop']['font-weight'])&&!isset($devices['mobile']['font-weight']))
            $css.=':root{--w-type-'.$role.'-font-weight:'.$devices['desktop']['font-weight'].'!important;}';
    }
    foreach(['desktop','mobile'] as $d){
        $css.=$d==='desktop'?'@media(min-width:701px){':'@media(max-width:700px){';
        foreach($state['spacingTokens'] as $id=>$token){
            $size=$state['changes']['space.'.$id][$d]['value']??($token[$d].'px');
            $css.=':root{--w-space-'.$id.':'.$size.'!important;}';
        }
        foreach($state['changes'] as $id=>$devices){
            if(str_starts_with($id,'space.')&&isset($state['spacingTokens'][substr($id,6)]))continue;
            $props=$devices[$d]??[];if(str_starts_with($id,'type.'))foreach(designFaceKeys($state['weightExceptions'][substr($id,5)]??false) as $key)unset($props[$key]);if(!$props)continue;
            if(str_starts_with($id,'type.')){$css.=':root{';foreach($props as $k=>$v)$css.='--w-type-'.substr($id,5).'-'.$k.':'.$v.'!important;';}
            elseif(str_starts_with($id,'space.')){$css.=':root{--w-space-'.substr($id,6).':'.$props['value'].'!important;';}
            elseif(isset($selectors[$id])){$css.=implode(',',$selectors[$id]).'{';foreach($props as $k=>$v)$css.=$k.':'.$v.'!important;';}
            else continue;
            $css.='}';
        }
        $css.='}';
    }
    return $css.'}';
}
function designAdmin(\PDO $db,string $method): never {
    if($method==='GET')json(['ok'=>true,'state'=>designRead($db)]);
    $patch=payload(250000);
    $manifest=designManifest();
    $db->exec('BEGIN IMMEDIATE');
    try{
        $state=designRead($db);
        if(($patch['revision']??null)!==$state['revision']){$db->exec('ROLLBACK');fail(409,'design_conflict','Дизайн-система изменилась. Обновите редактор.');}
        $state=designMerge($state,$patch,$manifest);
        statement($db,"INSERT INTO event_settings(key,value_json) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value_json=excluded.value_json,updated_at=datetime('now')",[DESIGN_KEY,json_encode($state,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE)]);
        $db->exec('COMMIT');
    }catch(\InvalidArgumentException $e){$db->exec('ROLLBACK');fail(422,'invalid_design',$e->getMessage());}
    catch(\Throwable $e){$db->exec('ROLLBACK');throw $e;}
    json(['ok'=>true,'state'=>$state]);
}

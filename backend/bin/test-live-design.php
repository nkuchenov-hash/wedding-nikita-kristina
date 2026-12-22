<?php
require_once __DIR__.'/../src/live-design.php';
use function Wedding\designEmpty;
use function Wedding\designMerge;
$m=json_decode(file_get_contents(__DIR__.'/../../design-system/components.json'),true);
$patch=['schema'=>3,'changes'=>['type.h1'=>['mobile'=>['font-family'=>'"Lora",serif','font-size'=>'32px']],'space.lg'=>['desktop'=>['value'=>'24px']]]];
$s=designMerge(designEmpty(),$patch,$m);
if($s['revision']!==1||!str_contains($s['css'],'--w-type-h1-font-family:"Lora",serif!important')||!str_contains($s['css'],'--w-space-lg:24px!important'))throw new Exception('State not compiled');
$s=designMerge($s,['schema'=>3,'changes'=>['type.h1'=>['desktop'=>['font-size'=>'36px']]]],$m);
if($s['revision']!==2||$s['changes']['type.h1']['mobile']['font-size']!=='32px')throw new Exception('Lost previous state');
foreach([['schema'=>3,'changes'=>['type.h1'=>['mobile'=>['font-family'=>'"x";bad',]]]],['schema'=>3,'changes'=>[],'headingRoles'=>['index.html~all~main1.h21'=>'h0']]] as $bad){
 try{designMerge($s,$bad,$m);throw new Exception('Invalid input accepted');}catch(InvalidArgumentException $expected){}
}
$fallback=['schema'=>3,'changes'=>['type.h4'=>['desktop'=>['font-family'=>'"PT Serif",serif','font-size'=>'30px'],'mobile'=>['font-family'=>'"Cormorant Garamond",serif','font-size'=>'24px']]]];
$one=designMerge(designEmpty(),$fallback,$m);
if($one['typeFamilyScope']!=='shared'||$one['changes']['type.h4']['desktop']['font-family']!=='"PT Serif",serif'||isset($one['changes']['type.h4']['mobile']['font-family'])||!str_starts_with($one['css'],'@layer weddingLiveDesign{:root{--w-type-h4-font-family:"PT Serif",serif!important;}')||substr_count($one['css'],'--w-type-h4-font-family:')!==1)throw new Exception('Family did not collapse to one shared value');
$legacyFamily=\Wedding\designSharedFamilies($fallback['changes']);
if($legacyFamily!=$one['changes'])throw new Exception('Read migration differs from save');
$latest=designMerge($one,['schema'=>3,'changes'=>['type.h4'=>['mobile'=>['font-family'=>'"Lora",serif','font-weight'=>'700']]]],$m);
if($latest['changes']['type.h4']!==['desktop'=>['font-size'=>'30px','font-family'=>'"Lora",serif','font-weight'=>'700'],'mobile'=>['font-size'=>'24px']])throw new Exception('Changing shared properties from mobile lost a responsive value');
$legacyFace=\Wedding\designSharedFace(['type.h4'=>['desktop'=>['font-style'=>'italic','font-weight'=>'500'],'mobile'=>['font-style'=>'normal','font-weight'=>'600','letter-spacing'=>'0.02em','line-height'=>'1.2']]]);
if($legacyFace['type.h4']['desktop']!==['font-style'=>'italic','font-weight'=>'500','letter-spacing'=>'0.02em']||$legacyFace['type.h4']['mobile']!==['line-height'=>'1.2'])throw new Exception('Legacy face canonicalization failed');
$exception=designMerge($latest,['schema'=>3,'changes'=>['type.h4'=>['mobile'=>['font-weight'=>'600']]],'weightExceptions'=>['h4'=>true]],$m);
if(!$exception['weightExceptions']['h4']||$exception['changes']['type.h4']['mobile']['font-weight']!=='600')throw new Exception('Explicit exception was lost');
$unified=designMerge($exception,['schema'=>3,'changes'=>[],'weightExceptions'=>['h4'=>false]],$m);
if(isset($unified['weightExceptions']['h4'])||isset($unified['changes']['type.h4']['mobile']['font-weight'])||$unified['changes']['type.h4']['desktop']['font-weight']!=='700')throw new Exception('Shared weight was not restored');

$legacy='one.html~all~id-card-a';
$scope='component.schedule.layout.1';
$generic='component.generic.ui.card';
$token=['label'=>'Тестовый отступ','description'=>'Только изолированный тест','desktop'=>31,'mobile'=>19];
if(designEmpty()['spacingScope']!=='component')throw new Exception('Missing rollout marker');
// A historical element value survives shared writes but never takes precedence over them.
$s['spacingAssignments'][$legacy]=['padding-top'=>'sm','margin-bottom'=>'lg'];
$s=designMerge($s,['schema'=>3,'changes'=>[],'spacingTokens'=>['custom-test'=>$token],
 'spacingAssignments'=>[$scope=>['padding-top'=>'custom-test'],$generic=>['padding-top'=>'custom-test']]],$m);
if($s['spacingAssignments'][$scope]['padding-top']!=='custom-test'||$s['spacingAssignments'][$legacy]['padding-top']!=='sm'||
   !str_contains($s['css'],'--w-space-custom-test:31px!important')||!str_contains($s['css'],'--w-space-custom-test:19px!important'))
    throw new Exception('Missing shared scope or preserved legacy value');
$first=$s;
$s=designMerge($s,['schema'=>3,'changes'=>['space.custom-test'=>['mobile'=>['value'=>'23px']]]],$m);
if(!str_contains($s['css'],'--w-space-custom-test:23px!important')||!str_contains($s['css'],'--w-space-custom-test:31px!important'))
    throw new Exception('Adaptive edit did not stay isolated');
$second=$s;
$s=designMerge($s,['schema'=>3,'changes'=>[],'spacingAssignments'=>[$scope=>['padding-top'=>null]]],$m);
if(!array_key_exists('padding-top',$s['spacingAssignments'][$scope])||$s['spacingAssignments'][$scope]['padding-top']!==null||
   $s['spacingAssignments'][$legacy]['padding-top']!=='sm'||$s['spacingAssignments'][$generic]['padding-top']!=='custom-test')
    throw new Exception('Shared reset was not preserved independently');
$third=$s;
try{designMerge($s,['schema'=>3,'changes'=>[],'spacingAssignments'=>[$legacy=>['padding-top'=>null]]],$m);throw new Exception('Legacy per-instance reset accepted');}catch(InvalidArgumentException $expected){}
if($s['spacingAssignments'][$legacy]['padding-top']!=='sm')throw new Exception('Stored historical spacing was deleted');
foreach([
 [$scope=>['padding-left'=>'999px']],
 [$scope=>['desktop'=>['padding-left'=>'lg']]],
 [$scope=>['color'=>'lg']],
 [$scope=>['margin-left'=>'unknown']],
 [$legacy=>['padding-top'=>'lg']],
 ['two.html~all~id-card-b'=>['padding-top'=>'lg']],
 ['component.custom.injected'=>['padding-top'=>'lg']],
 ['component.schedule.layout.99'=>['padding-top'=>null]],
 ['component.schedule.layout.1"}'=>['padding-top'=>'lg']],
] as $unsafe){
 try{designMerge($s,['schema'=>3,'changes'=>[],'spacingAssignments'=>$unsafe],$m);throw new Exception('Invalid spacing accepted');}catch(InvalidArgumentException $expected){}
}

$dateBase=designEmpty();
if($dateBase['dateTimeScope']!=='component'||$dateBase['dateTimeVariants']!==[])throw new Exception('Legacy date state must use manifest defaults');
$dateState=designMerge($dateBase,['schema'=>3,'changes'=>[],'dateTimeVariants'=>['schedule.card-date'=>'plain','programme.clock'=>'plain']],$m);
if($dateState['revision']!==1||$dateState['changes']!==[]||$dateState['dateTimeVariants']!==['schedule.card-date'=>'plain','programme.clock'=>'plain'])throw new Exception('Shared date variant merge failed');
$dateState=designMerge($dateState,['schema'=>3,'changes'=>[],'dateTimeVariants'=>['schedule.card-date'=>'spot']],$m);
if($dateState['dateTimeVariants']!==['programme.clock'=>'plain'])throw new Exception('Default reset overwrote another date role');
foreach([
 'x','body h2', ['index.html~all~main1.h21'=>'plain'], ['welcome.invitation-prose'=>'spot'],
 ['programme.unselected-day'=>'spot'], ['schedule.card-date'=>['desktop'=>'plain']], ['schedule.card-date'=>'badge']
] as $unsafe){
 try{designMerge($dateState,['schema'=>3,'changes'=>[],'dateTimeVariants'=>$unsafe],$m);throw new Exception('Invalid date and time variant accepted');}catch(InvalidArgumentException $expected){}
}
$typeBase=designMerge($dateState,['schema'=>3,'changes'=>['type.date-large'=>['desktop'=>['font-size'=>'31px'],'mobile'=>['font-family'=>'"Lora",serif','font-size'=>'25px']]],'dateTimeTypographyRoles'=>['programme.heading-date'=>'date-large','programme.clock'=>'date-small']],$m);
if($typeBase['dateTimeTypographyScope']!=='component'||$typeBase['dateTimeTypographyRoles']!==['programme.heading-date'=>'date-large','programme.clock'=>'date-small']||
   $typeBase['dateTimeVariants']!==['programme.clock'=>'plain']||$typeBase['changes']['type.date-large']!==['desktop'=>['font-size'=>'31px','font-family'=>'"Lora",serif'],'mobile'=>['font-size'=>'25px']])
    throw new Exception('Date typography and appearance must remain separate, with shared font and adaptive sizes');
$typeBase=designMerge($typeBase,['schema'=>3,'changes'=>[],'dateTimeTypographyRoles'=>['programme.clock'=>null]],$m);
if($typeBase['dateTimeTypographyRoles']!==['programme.heading-date'=>'date-large']||$typeBase['dateTimeVariants']!==['programme.clock'=>'plain'])
    throw new Exception('Reset of date text style must not reset date appearance or another date text style');
foreach([['programme.clock'=>'h2'],['programme.unselected-day'=>'date-small'],['programme.heading-date'=>['desktop'=>'date-small']],['index.html~all~main1.h21'=>'date-large']] as $unsafe){
 try{designMerge($typeBase,['schema'=>3,'changes'=>[],'dateTimeTypographyRoles'=>$unsafe],$m);throw new Exception('Invalid date text role accepted');}catch(InvalidArgumentException $expected){}
}
try{designMerge($typeBase,['schema'=>3,'changes'=>[],'headingRoles'=>['index.html~all~main1.h21'=>'date-large']],$m);throw new Exception('Date role accepted as ordinary heading');}catch(InvalidArgumentException $expected){}
if(!in_array('--spacing-fixture',$argv??[],true))echo "DATE_TIME_TYPOGRAPHY_SEPARATE_ASSIGNMENTS_ADAPTIVE_SIZE_AND_SHARED_FACE_OK\n";
if(in_array('--spacing-fixture',$argv??[],true)){
 echo json_encode([$first,$second,$third],JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE),"\n";
}else echo "LIVE_DESIGN_VALIDATION_OK\nDATE_TIME_VARIANT_ALLOWLIST_AND_DEFAULT_RESET_PASS\n";

$slotLegacy='index.html~all~main1.section3.div1.small1.span1';
$slotState=designEmpty();
$slotState['headingRoles'][$slotLegacy]='h4';
$slotState=designMerge($slotState,['schema'=>3,'changes'=>[],'componentHeadingRoles'=>['schedule.place'=>'h2']],$m);
if($slotState['componentHeadingScope']!=='component'||$slotState['componentHeadingRoles']!==['schedule.place'=>'h2']||
   $slotState['headingRoles'][$slotLegacy]!=='h4'||$slotState['revision']!==1)
    throw new Exception('Missing shared component typography or legacy choice was lost');
$slotState=designMerge($slotState,['schema'=>3,'changes'=>[],'componentHeadingRoles'=>['schedule.place'=>null]],$m);
if(!array_key_exists('schedule.place',$slotState['componentHeadingRoles'])||$slotState['componentHeadingRoles']['schedule.place']!==null||
   $slotState['headingRoles'][$slotLegacy]!=='h4'||$slotState['revision']!==2)
    throw new Exception('Reset must mask but preserve the old choice');
foreach([[$slotLegacy=>'h3'],['schedule.unknown'=>'h2'],['content.not-registered'=>'h3'],['schedule.place'=>'h0'],['schedule.place'=>['mobile'=>'h2']]] as $bad){
  try{designMerge($slotState,['schema'=>3,'changes'=>[],'componentHeadingRoles'=>$bad],$m);throw new Exception('Accepted arbitrary slot or type');}
  catch(InvalidArgumentException $expected){}
}
if(!in_array('--spacing-fixture',$argv??[],true))echo "SHARED_COMPONENT_TYPOGRAPHY_ALLOWLIST_RESET_LEGACY_OK\n";

$forbidden=['index.html~all~id-program.div2.div1.article1.div2.h31'=>'caption','program.html~17~id-programme-panel.section1.div1.ol1.li1.h51'=>'h4'];
$good=designEmpty();
foreach($forbidden as $key=>$role)$good['headingRoles'][$key]=$role;
try{designMerge($good,['schema'=>3,'changes'=>[],'headingRoles'=>$forbidden],$m);throw new Exception('One-off heading overrides accepted inside repeaters');}catch(InvalidArgumentException $expected){}
$ok=designMerge($good,['schema'=>3,'changes'=>[],'componentHeadingRoles'=>['timeline.title'=>'h2']],$m);
if($ok['headingRoles']!==$forbidden||$ok['componentHeadingRoles']['timeline.title']!=='h2')throw new Exception('Shared mutation did not preserve archived choices');
if(!in_array('--spacing-fixture',$argv??[],true))echo "REPEAT_VISUAL_WRITES_REJECTED_SHARED_PRESERVES_HISTORY_OK\n";

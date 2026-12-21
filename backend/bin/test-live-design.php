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
$key='index.html~all~main1.h21';
$token=['label'=>'Тестовый отступ','description'=>'Только изолированный тест','desktop'=>31,'mobile'=>19];
$s=designMerge($s,['schema'=>3,'changes'=>[],'spacingTokens'=>['custom-test'=>$token],'spacingAssignments'=>[$key=>['margin-top'=>'custom-test']]],$m);
if($s['spacingAssignments'][$key]['margin-top']!=='custom-test'||!str_contains($s['css'],'--w-space-custom-test:31px!important')||!str_contains($s['css'],'--w-space-custom-test:19px!important'))throw new Exception('Missing adaptive custom token or shared binding');
$s=designMerge($s,['schema'=>3,'changes'=>['space.custom-test'=>['mobile'=>['value'=>'23px']]],'spacingAssignments'=>[$key=>['margin-top'=>null]]],$m);
if(isset($s['spacingAssignments'][$key])||!str_contains($s['css'],'--w-space-custom-test:23px!important')||!str_contains($s['css'],'--w-space-custom-test:31px!important'))throw new Exception('Reset or adaptive edit did not stay isolated');
foreach([
 [$key=>['padding-left'=>'999px']],
 [$key=>['desktop'=>['padding-left'=>'lg']]],
 [$key=>['color'=>'lg']],
 [$key=>['margin-left'=>'unknown']],
 ['x.html~all~main1"}'=>['margin-left'=>'lg']],
] as $unsafe){
 try{designMerge($s,['schema'=>3,'changes'=>[],'spacingAssignments'=>$unsafe],$m);throw new Exception('Invalid spacing accepted');}catch(InvalidArgumentException $expected){}
}
echo "LIVE_DESIGN_VALIDATION_OK\n";

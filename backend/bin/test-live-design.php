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
echo "LIVE_DESIGN_VALIDATION_OK\n";

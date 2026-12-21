// Production bindings and PHP-generated state, in a browser with all network
// requests intercepted. No authenticated session or production writes.
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';

const base='https://nikitakristina.ru';
const stage=process.env.QA_SITE;
const states=JSON.parse(readFileSync(process.env.QA_STATE_FILE,'utf8'));
const browser=await puppeteer.launch({
  executablePath:[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium'].filter(Boolean).find(existsSync),
  args:['--no-sandbox','--disable-dev-shm-usage']
});
const fixture=second=>'<!doctype html><html data-w-page-kind=standard lang=ru><head>'
 +'<meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">'
 +'<link rel=stylesheet href=/typography-global.css><script src=/typography-bindings.js defer></script>'
 +'<style>.day-shell{padding-top:7px}.guide-card{padding-top:11px}</style></head>'
 +'<body><main><section id=section data-layout=section><h2 id=heading data-type=h1>Заголовок</h2>'
 +'<article id=card-'+(second?'x':'a')+' class=day-shell><div class=day><div class=day-copy>Регистрация брака</div>'
 +'<div class=day-photo><img alt=Фото></div><i class=day-place-pin aria-hidden=true></i></div></article>'
 +'<article id=card-'+(second?'y':'b')+' class=day-shell><div class=day><div class=day-copy>Праздничный день</div></div></article>'
 +'<article class=generic-card data-ui=card>Обычная карточка</article>'
 +'<article class=guide-card><figure><img alt=Фото></figure></article></section></main></body></html>';

const content=(req,type,body)=>req.respond({status:200,contentType:type+'; charset=utf-8',body});
const primary='component.schedule.layout.1';
try{
  const page=await browser.newPage();
  let active=states[0];
  await page.setRequestInterception(true);
  page.on('request',req=>{
    const url=new URL(req.url());
    if(url.origin!==base||req.method()!=='GET')return req.abort();
    if(url.pathname==='/design-state.php')return content(req,'application/json',JSON.stringify({ok:true,state:active}));
    if(url.pathname==='/typography-bindings.js')return content(req,'application/javascript',readFileSync(join(stage,'typography-bindings.js')));
    if(url.pathname==='/typography-global.css')return content(req,'text/css',readFileSync(join(stage,'typography-global.css')));
    if(['/one.html','/two.html'].includes(url.pathname))return content(req,'text/html',fixture(url.pathname==='/two.html'));
    return req.respond({status:404});
  });
  const result=()=>page.evaluate(()=>{
    const elements=(q)=>[...document.querySelectorAll(q)];
    const scope=(q)=>window.weddingSpacingScope(document.querySelector(q));
    const padding=q=>elements(q).map(e=>getComputedStyle(e).paddingTop);
    return {
      card:padding('.day-shell'), other:padding('.guide-card'), generic:padding('.generic-card'),
      role:document.querySelector('#heading').dataset.wType,
      scope:{card:scope('.day-shell'),inner:scope('.day'),copy:scope('.day-copy'),photo:scope('.day-photo'),
        image:scope('.day-photo img'),pin:scope('.day-place-pin'),heading:scope('#heading'),section:scope('#section'),
        generic:scope('.generic-card'), guide:scope('.guide-card')}
    };
  });
  for(const [index,state] of states.entries()){
    active=state;
    for(const [width,expected] of [[1366,'31px'],[701,'31px'],[700,index===0?'19px':'23px'],[390,index===0?'19px':'23px']]){
      await page.setViewport({width,height:900});
      for(const path of ['/one.html','/two.html']){
        await page.goto(base+path,{waitUntil:'domcontentloaded'});
        await page.waitForFunction(rev=>document.documentElement.dataset.wDesignRevision===String(rev),{},state.revision);
        const r=await result();
        assert.deepEqual(r.card,Array(2).fill(index===2?'7px':expected),JSON.stringify({width,path,index,r}));
        assert.deepEqual(r.generic,[expected]);
        assert.deepEqual(r.other,['11px']);
        assert.equal(r.role,'h1');
        assert.equal(r.scope.card?.key,primary);
        assert.equal(r.scope.card?.label,'Карточка программы');
        for(const [k,id] of Object.entries({
          inner:'component.schedule.layout.2', copy:'component.generic.block.schedule-copy', photo:'component.generic.block.schedule-photo',
          image:'component.generic.image.schedule-photo', heading:'component.generic.text.h1',section:'component.generic.layout.section',
          generic:'component.generic.ui.card',guide:'component.generic.block.guide-card'
        }))assert.equal(r.scope[k]?.key,id,k);
        assert.equal(r.scope.pin,null,'aria-hidden map pin must never acquire a shared scope');
      }
    }
  }
  // Removing the draft should restore the saved shared reset, not the old
  // per-element token. This is the same API used by both preview iframes.
  await page.evaluate(k=>window.previewWeddingSpacing({[k]:{'padding-top':'custom-test'}}),primary);
  assert.deepEqual((await result()).card,['23px','23px']);
  await page.evaluate(()=>window.previewWeddingSpacing({}));
  assert.deepEqual((await result()).card,['7px','7px']);
  console.log('SHARED_COMPONENT_SPACING_CROSS_ROUTE_ADAPTIVE_RESET_PHP_BROWSER_PASS');
}finally{await browser.close()}

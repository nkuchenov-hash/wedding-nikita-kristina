
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {existsSync, readFileSync} from 'node:fs';
const directory=process.env.QA_SITE;
const canonical='https://nikitakristina.ru';
const browser=await puppeteer.launch({executablePath:['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync),args:['--no-sandbox','--disable-dev-shm-usage']});
const fixture='<!doctype html><html data-w-page-kind=standard lang=ru><head><link rel=stylesheet href=typography-global.css><script src=typography-bindings.js defer></script></head><body><main><section id=first data-layout=section><h2 id=heading data-type=h1>Проверка</h2></section><section id=second data-layout=section style="display:grid"><h2 data-type=h1>Другой раздел</h2></section></main></body></html>';
const mime={html:'text/html',css:'text/css',js:'application/javascript',txt:'text/plain'};
let saved={revision:0,changes:{},headingRoles:{},textContent:{},spacingAssignments:{},spacingTokens:{},css:''};
let captured=null;
try{
 const page=await browser.newPage();
 await page.setViewport({width:1920,height:1080});await page.setRequestInterception(true);
 page.on('request',req=>{
  const u=new URL(req.url());
  if(u.origin!==canonical)return req.abort();
  const api=u.searchParams.get('api'),json=data=>req.respond({status:200,contentType:'application/json',body:JSON.stringify(data)});
  if(u.pathname==='/design-state.php')return json({ok:true,state:saved});
  if(api==='auth/session')return json({ok:true,csrf:'test-only'});
  if(api==='admin/design-system'){
    captured=JSON.parse(req.postData());
    const all={...saved.spacingAssignments};
    for(const [key,props] of Object.entries(captured.spacingAssignments)){
      all[key]={...all[key]};
      for(const [p,id] of Object.entries(props))if(id===null)delete all[key][p];else all[key][p]=id;
    }
    const tokens={...saved.spacingTokens,...captured.spacingTokens};
    const css='@layer weddingLiveDesign{'+['desktop','mobile'].map((d,i)=>'@media('+(i?'max-width:700':'min-width:701')+'px){:root{'+Object.entries(tokens).map(([id,t])=>'--w-space-'+id+':'+t[d]+'px!important;').join('')+'}}').join('')+'}';
    saved={...saved,revision:saved.revision+1,css,spacingTokens:tokens,spacingAssignments:all};
    return json({ok:true,state:saved});
  }
  if(u.pathname==='/'||u.pathname==='/index.html')return req.respond({status:200,contentType:'text/html',body:fixture});
  const relative=u.pathname.slice(1);
  if(!/^[a-zA-Z0-9._/-]+$/.test(relative)||relative.includes('..')||!existsSync(directory+'/'+relative))return req.respond({status:404});
  return req.respond({status:200,contentType:mime[relative.split('.').pop()],body:readFileSync(directory+'/'+relative)});
 });
 async function ready(){
  await page.waitForFunction(()=>['desktop','mobile'].every(d=>{const doc=document.getElementById(d).contentDocument;return doc?.documentElement?.dataset.visualEditorReady==='true'&&doc.documentElement.dataset.wDesignRevision!==undefined&&doc.querySelector('#heading')}));
 }
 const pair=(q,p)=>page.evaluate(({q,p})=>['desktop','mobile'].map(d=>{const f=document.getElementById(d);return f.contentWindow.getComputedStyle(f.contentDocument.querySelector(q)).getPropertyValue(p)}),{q,p});
 await page.goto(canonical+'/editor/index.html',{waitUntil:'domcontentloaded'});await ready();
 const select='[data-spacing-property="padding-top"]';
 const side='[data-spacing-side="padding-top"]';
 const openSide=async()=>{await page.waitForSelector(side,{visible:true});await page.click(side);await page.waitForSelector(select,{visible:true})};
 await page.click('#mode-system');
 await page.$eval('.spacing-token-form',form=>{
   for(const [k,v] of Object.entries({label:'Новый общий',description:'Изолированный тест',desktop:'29',mobile:'17'}))form.elements.namedItem(k).value=v;
   form.requestSubmit();
 });
 const custom=await page.$eval('.type-card[id^="space-custom-"]',e=>e.id.slice(6));
 await page.click('#mode-edit');
 const pick=()=>page.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('#heading').click());
 const standard=await pair('#heading','padding-top');
 const other=await pair('#second','padding-top');
 await pick();
 const geometry=await page.$eval('#inspector-layout-measurements',box=>{
   const rect=e=>{const b=e.getBoundingClientRect();return {left:b.left,right:b.right,top:b.top,bottom:b.bottom}};
   const outer=rect(box.querySelector('.box-model-frame.outside')),inner=rect(box.querySelector('.box-model-frame.inside'));
   const fields=[...document.querySelectorAll('#fields legend')].map(e=>e.textContent);
   return {contains:outer.left<inner.left&&outer.right>inner.right&&outer.top<inner.top&&outer.bottom>inner.bottom,
     outside:box.querySelectorAll('.box-model-frame.outside > button').length,inside:box.querySelectorAll('.box-model-frame.inside > button').length,
     fields,placeholder:/по умолчанию/i.test(document.getElementById('fields').innerText)};
 });
 assert.deepEqual([geometry.contains,geometry.outside,geometry.inside,geometry.placeholder],[true,4,4,false]);
 assert.ok(geometry.fields.indexOf('Текст')<geometry.fields.indexOf('Отступы элемента')&&geometry.fields.includes('Текст'));
 const mobileActual=standard[1],desktopActual=standard[0];
 assert.equal(await page.$eval(side,e=>e.querySelector('span').textContent),mobileActual);
 await page.click('[data-target="desktop"]');
 assert.equal(await page.$eval(side,e=>e.querySelector('span').textContent),desktopActual);
 await page.focus(side);await page.keyboard.press('Enter');await page.waitForSelector(select,{visible:true});
 assert.equal(await page.$eval(select,e=>e===document.activeElement),true);
 assert.match(await page.$eval(select,e=>e.options[0].textContent),/Система.*ПК: .*Телефон:/);
 await page.select(select,custom);
 assert.deepEqual(await pair('#heading','padding-top'),['29px','17px']);
 assert.deepEqual(await pair('#second','padding-top'),other);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();await page.waitForFunction(()=>document.getElementById('mobile')?.contentDocument?.documentElement?.dataset.wDesignRevision==='1');
 assert.deepEqual(Object.values(captured.spacingAssignments),[{'padding-top':custom}]);
 assert.deepEqual(await pair('#heading','padding-top'),['29px','17px']);
 await pick();await openSide();
 assert.ok((await page.$eval(select,e=>e.options[0].textContent)).includes('ПК: '+standard[0]+' · Телефон: '+standard[1]));
 await page.select(select,'');
 assert.deepEqual(await pair('#heading','padding-top'),standard);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();await page.waitForFunction(()=>document.getElementById('mobile')?.contentDocument?.documentElement?.dataset.wDesignRevision==='2');
 assert.deepEqual(Object.values(captured.spacingAssignments),[{'padding-top':null}]);
 assert.deepEqual(await pair('#heading','padding-top'),standard);
 // Two elements share one token, so changing only the phone value must update
 // both phone elements, neither desktop element, and no unrelated selector.
 const pickSecond=()=>page.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('#second').click());
 await pick();await openSide();await page.select(select,custom);
 await pickSecond();await openSide();await page.select(select,custom);
 for(const gap of ['row-gap','column-gap'])assert.equal(await page.$eval('.box-model-gaps [data-spacing-side="'+gap+'"]',b=>b.disabled),false);
 assert.deepEqual(await pair('#heading','padding-top'),['29px','17px']);
 assert.deepEqual(await pair('#second','padding-top'),['29px','17px']);
 await page.click('#mode-system');
 await page.$eval('#space-'+custom,card=>{const phone=card.querySelectorAll('input[type=number]')[1];phone.value='23';phone.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.deepEqual(await pair('#heading','padding-top'),['29px','23px']);
 assert.deepEqual(await pair('#second','padding-top'),['29px','23px']);
 assert.deepEqual(await pair('#first','padding-top'),other);
 console.log('SPACING_BOX_PHYSICAL_KEYBOARD_COMPUTED_VALUES_AFTER_TEXT_AND_ADAPTIVE_PERSISTENCE_PASS');
}finally{await browser.close()}

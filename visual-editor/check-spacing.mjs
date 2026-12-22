
import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {existsSync, readFileSync} from 'node:fs';
const directory=process.env.QA_SITE;
const canonical='https://nikitakristina.ru';
const browser=await puppeteer.launch({executablePath:['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync),args:['--no-sandbox','--disable-dev-shm-usage']});
const fixture='<!doctype html><html data-w-page-kind=standard lang=ru><head><meta charset=utf-8><link rel=stylesheet href=typography-global.css><script src=typography-bindings.js defer></script></head><body><main><section id=first data-layout=section><h2 id=heading data-type=h1>Проверка</h2></section><section id=second data-layout=section style="display:grid"><h2 id=second-heading data-type=h1>Другой раздел</h2><section id=fixture-card data-ui=card>Карточка для проверки</section></section></main><section class="day-copy"><h3 id="date-a">17 июня</h3></section><section class="day-copy"><h3 id="date-b">18 июня</h3></section><div class="hero"><p class="hero-date">17–20 июня</p><div class="programme-tabs"><button id="active-day" type="button" aria-selected="true">17 июня</button><button id="inactive-day" type="button" aria-selected="false">18 июня</button></div></div></body></html>';
const mime={html:'text/html',css:'text/css',js:'application/javascript',txt:'text/plain'};
let saved={revision:0,changes:{},headingRoles:{},textContent:{},spacingAssignments:{},spacingTokens:{},spacingScope:'component',dateTimeScope:'component',dateTimeTypographyScope:'component',dateTimeTypographyRoles:{},dateTimeVariants:{},css:''};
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
    assert.equal(req.method(),'POST');assert.equal(req.headers()['x-csrf-token'],'test-only');
    captured=JSON.parse(req.postData());assert.equal(captured.revision,saved.revision);
    const all={...saved.spacingAssignments};
    for(const [key,props] of Object.entries(captured.spacingAssignments)){
      all[key]={...all[key]};
      for(const [p,id] of Object.entries(props))all[key][p]=id;
    }
    const tokens={...saved.spacingTokens,...captured.spacingTokens};
    const css='@layer weddingLiveDesign{'+['desktop','mobile'].map((d,i)=>'@media('+(i?'max-width:700':'min-width:701')+'px){:root{'+Object.entries(tokens).map(([id,t])=>'--w-space-'+id+':'+t[d]+'px!important;').join('')+'}}').join('')+'}';
    const dateTimeVariants={...saved.dateTimeVariants};
    const dateRules=JSON.parse(readFileSync(directory+'/components.json','utf8')).dateTime.bindings;
    for(const [role,id] of Object.entries(captured.dateTimeVariants)){
      if(dateRules.find(rule=>rule.id===role).variant===id)delete dateTimeVariants[role];else dateTimeVariants[role]=id;
    }
    const dateTimeTypographyRoles={...saved.dateTimeTypographyRoles};
    for(const [role,id] of Object.entries(captured.dateTimeTypographyRoles||{})){
      if(id===null)delete dateTimeTypographyRoles[role];else dateTimeTypographyRoles[role]=id;
    }
    saved={...saved,revision:saved.revision+1,css,spacingTokens:tokens,spacingAssignments:all,dateTimeVariants,dateTimeTypographyRoles};
    return json({ok:true,state:saved});
  }
  if(['/', '/index.html','/program.html'].includes(u.pathname))return req.respond({status:200,contentType:'text/html',body:fixture});
  const relative=u.pathname.slice(1);
  if(!/^[a-zA-Z0-9._/-]+$/.test(relative)||relative.includes('..')||!existsSync(directory+'/'+relative))return req.respond({status:404});
  return req.respond({status:200,contentType:mime[relative.split('.').pop()],body:readFileSync(directory+'/'+relative)});
 });
 async function ready(){
  await page.waitForFunction(()=>['desktop','mobile'].every(d=>{const f=document.getElementById(d),doc=f.contentDocument;if(!doc?.querySelector('#heading')||!f.src)return false;const expected=new URL(f.src),actual=new URL(doc.URL);return expected.pathname===actual.pathname&&expected.searchParams.get('day')===actual.searchParams.get('day')&&doc.documentElement.dataset.visualEditorReady==='true'&&doc.documentElement.dataset.wDesignRevision!==undefined}));
 }
 const pair=(q,p)=>page.evaluate(({q,p})=>['desktop','mobile'].map(d=>{const f=document.getElementById(d);return f.contentWindow.getComputedStyle(f.contentDocument.querySelector(q)).getPropertyValue(p)}),{q,p});
 await page.goto(canonical+'/editor/index.html',{waitUntil:'domcontentloaded'});await ready();
 const setZoom=async(device,value)=>page.$eval('#zoom-'+device,(field,n)=>{field.value=String(n);field.dispatchEvent(new Event('change',{bubbles:true}))},value);
 const preview=()=>page.evaluate(()=>['desktop','mobile'].map(id=>{
   const f=document.getElementById(id);
   return [new DOMMatrixReadOnly(getComputedStyle(f).transform).a,f.contentWindow.innerWidth];
 }));
 await setZoom('desktop',85);await setZoom('mobile',125);
 assert.deepEqual(await preview(),[[.85,1366],[1.25,390]]);
 await setZoom('desktop',75);assert.deepEqual(await preview(),[[.75,1366],[1.25,390]]);
 await page.setViewport({width:390,height:900});
 await page.waitForFunction(()=>{const c=document.getElementById('canvas');return c.scrollWidth>c.clientWidth&&document.documentElement.scrollWidth===innerWidth});
 assert.deepEqual(await preview(),[[.75,1366],[1.25,390]]);
 await page.reload({waitUntil:'domcontentloaded'});await ready();
 assert.deepEqual(await preview(),[[.75,1366],[1.25,390]]);
 await page.click('#zoom-auto-desktop');
 assert.equal(await page.$eval('#zoom-auto-desktop',b=>b.getAttribute('aria-pressed')),'true');
 assert.deepEqual((await preview())[1],[1.25,390]);
 await page.click('#zoom-auto-mobile');
 assert.equal(await page.$eval('#zoom-auto-mobile',b=>b.getAttribute('aria-pressed')),'true');
 assert.equal(await page.$eval('#save',b=>b.disabled),true);
 await page.setViewport({width:1920,height:1080});
 console.log('INDEPENDENT_PREVIEW_ZOOM_PERSISTS_WITH_FIXED_VIEWPORTS_OK');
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
   const content=document.querySelector('#fields [data-copy-field]');
   const style=document.querySelector('#fields #heading-role-select');
   const type=document.querySelector('#fields [data-property="font-family"]');
   const line=document.querySelector('#fields [data-property="line-height"]');
   const ordered=[content,...(style?[style]:[]),type,line,box].every((item,i,items)=>item&&(i===0||Boolean(items[i-1].compareDocumentPosition(item)&Node.DOCUMENT_POSITION_FOLLOWING)));
   return {contains:outer.left<inner.left&&outer.right>inner.right&&outer.top<inner.top&&outer.bottom>inner.bottom,
     outside:box.querySelectorAll('.box-model-frame.outside > button').length,inside:box.querySelectorAll('.box-model-frame.inside > button').length,
     ordered,placeholder:/по умолчанию/i.test(document.getElementById('fields').innerText)};
 });
 assert.deepEqual([geometry.contains,geometry.outside,geometry.inside,geometry.placeholder],[true,4,4,false]);
 assert.ok(geometry.ordered,'Spacing must follow text content, any registered style, font and line-height controls');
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
 assert.deepEqual(await pair('#second-heading','padding-top'),['29px','17px']);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();await page.waitForFunction(()=>document.getElementById('mobile')?.contentDocument?.documentElement?.dataset.wDesignRevision==='1');
 assert.deepEqual(captured.spacingAssignments,{'component.generic.text.h1':{'padding-top':custom}});
 assert.deepEqual(await pair('#heading','padding-top'),['29px','17px']);
 await pick();await openSide();
 assert.ok((await page.$eval(select,e=>e.options[0].textContent)).includes('ПК: '+standard[0]+' · Телефон: '+standard[1]));
 await page.select(select,'');
 assert.deepEqual(await pair('#heading','padding-top'),standard);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();await page.waitForFunction(()=>document.getElementById('mobile')?.contentDocument?.documentElement?.dataset.wDesignRevision==='2');
 assert.deepEqual(captured.spacingAssignments,{'component.generic.text.h1':{'padding-top':null}});
 assert.deepEqual(await pair('#heading','padding-top'),standard);
 // A single shared role assignment is enough for other headings of that role.
 await pick();await openSide();await page.select(select,custom);
 assert.deepEqual(await pair('#heading','padding-top'),['29px','17px']);
 assert.deepEqual(await pair('#second-heading','padding-top'),['29px','17px']);
 await page.click('#mode-system');
 await page.$eval('#space-'+custom,card=>{const phone=card.querySelectorAll('input[type=number]')[1];phone.value='23';phone.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.deepEqual(await pair('#heading','padding-top'),['29px','23px']);
 assert.deepEqual(await pair('#second-heading','padding-top'),['29px','23px']);
 assert.deepEqual(await pair('#first','padding-top'),other);
 // The generic Card role follows shared rules on a separate route; the
 // card's margin and the heading token are independent.
 await page.click('#mode-edit');
 await page.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('#fixture-card').click());
 await page.click('[data-spacing-side="margin-top"]');
 await page.select('[data-spacing-property="margin-top"]',custom);
 assert.deepEqual(await pair('#fixture-card','margin-top'),['29px','23px']);
 await page.select('#page','19');await ready();
 assert.deepEqual(await pair('#fixture-card','margin-top'),['29px','23px']);
 assert.deepEqual(await pair('#heading','padding-top'),['29px','23px']);
 const sectionPick=()=>page.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('#second').click());
 await sectionPick();
 for(const gap of ['row-gap','column-gap'])assert.equal(await page.$eval('.box-model-gaps [data-spacing-side="'+gap+'"]',b=>b.disabled),false);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();
 assert.equal(captured.spacingAssignments['component.generic.ui.card']['margin-top'],custom);
 assert.ok(Object.keys(captured.spacingAssignments).every(key=>key.startsWith('component.')&&!key.includes('~')));
 await page.setViewport({width:390,height:900});await pick();
 const widthCheck=await page.$eval('#inspector-layout-measurements',box=>{
  const outer=box.querySelector('.box-model-frame.outside'),inner=box.querySelector('.box-model-frame.inside');
  const a=outer.getBoundingClientRect(),b=inner.getBoundingClientRect(),c=box.getBoundingClientRect();
  return {contained:a.left>=c.left&&a.right<=c.right&&b.left>a.left&&b.right<a.right,
    visibleSide:outer.querySelector('button').getBoundingClientRect().height};
 });
 assert.ok(widthCheck.contained&&widthCheck.visibleSide>=44,JSON.stringify(widthCheck));
 console.log('SPACING_BOX_PHYSICAL_KEYBOARD_COMPUTED_VALUES_AFTER_TEXT_SHARED_ROLES_AND_PERSISTENCE_PASS');
 await page.setViewport({width:1920,height:1080});
 const dateSelect='#inspector-date-time-variant';
 const pickDate=q=>page.evaluate(q=>document.getElementById('mobile').contentDocument.querySelector(q).click(),q);
 const paint=q=>pair(q,'--w-date-time-variant').then(values=>values.map(v=>v.trim()));
 const colour=q=>pair(q,'background-color');
 assert.deepEqual(await paint('#date-a'),['spot','spot']);
 await pickDate('#date-a');await page.waitForSelector(dateSelect,{visible:true});
 assert.equal(await page.$eval(dateSelect,e=>e.closest('[data-date-time-role]').dataset.dateTimeRole),'schedule.card-date');
 assert.deepEqual(await page.$eval(dateSelect,e=>[...e.options].map(n=>n.textContent)),['Обычный','Пятно']);
 await page.select(dateSelect,'plain');
 assert.deepEqual(await paint('#date-a'),['plain','plain']);
 assert.deepEqual(await paint('#date-b'),['plain','plain']);
 assert.deepEqual(await colour('#date-b'),['rgba(0, 0, 0, 0)','rgba(0, 0, 0, 0)']);
 assert.deepEqual(await paint('.hero-date'),['spot','spot']);
 await page.select('#page','17');await ready();
 assert.deepEqual(await paint('#date-b'),['plain','plain']);
 await pickDate('#active-day');await page.select(dateSelect,'plain');
 assert.deepEqual(await paint('#active-day'),['plain','plain']);
 assert.deepEqual(await colour('#active-day'),['rgba(0, 0, 0, 0)','rgba(0, 0, 0, 0)']);
 assert.deepEqual(await pair('#active-day','text-decoration-line'),['underline','underline']);
 assert.deepEqual(await paint('#inactive-day'),['plain','plain']);
 assert.equal(await page.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('#active-day').getAttribute('aria-selected')),'true');
 await pickDate('#inactive-day');
 assert.equal(await page.$eval(dateSelect,e=>e.closest('[data-date-time-role]').dataset.dateTimeRole),'programme.selected-day');
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();
 assert.deepEqual(captured.dateTimeVariants,{'schedule.card-date':'plain','programme.selected-day':'plain'});
 assert.deepEqual(await paint('#date-a'),['plain','plain']);
 assert.deepEqual(await paint('#active-day'),['plain','plain']);
 // Choosing the named default restores all date-card instances; active tab remains ordinary.
 await pickDate('#date-a');const reset='[data-date-time-role="schedule.card-date"] #inspector-reset-date-appearance';
 assert.equal(await page.$eval(reset,e=>e.textContent),'Вернуть «Пятно»');
 await page.click(reset);
 assert.deepEqual(await paint('#date-a'),['spot','spot']);
 assert.deepEqual(await paint('#date-b'),['spot','spot']);
 assert.deepEqual(await paint('#active-day'),['plain','plain']);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();
 assert.deepEqual(captured.dateTimeVariants,{'schedule.card-date':'spot'});
 assert.deepEqual(saved.dateTimeVariants,{'programme.selected-day':'plain'},'reset removes the persisted role override');
 assert.deepEqual(await paint('#date-a'),['spot','spot']);
 assert.deepEqual(await paint('#active-day'),['plain','plain']);
 await pickDate('#date-a');await page.select('#inspector-date-type','date-medium');
 assert.deepEqual(await pair('#date-a','font-size'),['22px','20px']);
 assert.deepEqual(await pair('#date-b','font-size'),['22px','20px']);
 assert.deepEqual(await paint('#date-a'),['spot','spot']);
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();
 assert.deepEqual(captured.dateTimeTypographyRoles,{'schedule.card-date':'date-medium'});
 assert.deepEqual(captured.dateTimeVariants,{});
 assert.deepEqual(await pair('#date-b','font-size'),['22px','20px']);
 await pickDate('#date-a');await page.select('#inspector-date-type','');
 await Promise.all([page.waitForNavigation({waitUntil:'domcontentloaded'}),page.click('#save')]);await ready();
 assert.deepEqual(captured.dateTimeTypographyRoles,{'schedule.card-date':null});
 assert.deepEqual(saved.dateTimeTypographyRoles,{});
 assert.deepEqual(saved.dateTimeVariants,{'programme.selected-day':'plain'});
 console.log('DATE_TIME_PICKER_SHARED_ROLES_SAVE_RESET_AND_RELOAD_PASS');
}finally{await browser.close()}

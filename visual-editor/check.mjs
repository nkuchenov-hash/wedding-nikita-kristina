import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
const executablePath=['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);
const b=await puppeteer.launch({executablePath,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 const p=await b.newPage();await p.setViewport({width:1920,height:1080});
 p.on('pageerror',e=>console.log('PAGE ERROR',e.message));
 let publishAuth='session',publishWrite='reject',confirmedPublish=null;const submissions=[];let published={revision:0,changes:{},headingRoles:{},componentHeadingScope:'component',componentHeadingRoles:{},textContent:{},spacingTokens:{},spacingAssignments:{},spacingScope:'component',typeFamilyScope:'shared',typeFaceScope:'shared',weightExceptions:{},css:''};await p.setRequestInterception(true);
 // PR acceptance can load the exact candidate editor/binding assets over
 // the real public guest markup without publishing or writing the site.
 const qaRoot=process.env.QA_WEDDING_ASSETS;
 const qaRevision=qaRoot?readFileSync(join(qaRoot,'editor/version.txt'),'utf8').trim():null;
 const qaAssets=qaRoot?Object.fromEntries([
   ['/editor/index.html','text/html'],
   ['/editor/editor.'+qaRevision+'.css','text/css'],
   ['/editor/editor.'+qaRevision+'.js','application/javascript'],
   ['/typography-bindings.js','application/javascript'],
   ['/typography-global.css','text/css'],
 ].map(([route,contentType])=>[route,{contentType,body:readFileSync(join(qaRoot,route.slice(1)))}])):{};
 p.on('request',req=>{
  const u=new URL(req.url()),api=u.searchParams.get('api');
  if(qaRoot&&u.origin==='https://nikitakristina.ru'&&Object.hasOwn(qaAssets,u.pathname))return req.respond({status:200,...qaAssets[u.pathname]});
  if(u.pathname.endsWith('/design-state.php'))return req.respond({status:200,contentType:'application/json',body:JSON.stringify({ok:true,state:published})});
  if(api==='auth/session'){
   if(publishAuth==='login')return req.respond({status:401,contentType:'application/json',body:JSON.stringify({ok:false,code:'login_required'})});
   if(publishAuth==='html')return req.respond({status:200,contentType:'text/html',body:'<p>Confirming session</p>'});
   return req.respond({status:200,contentType:'application/json',body:JSON.stringify({ok:true,csrf:'test-only'})});
  }
  if(api==='admin/design-system'){
   const post=JSON.parse(req.postData());submissions.push(post);
   if(publishWrite==='conflict')return req.respond({status:409,contentType:'application/json',body:JSON.stringify({ok:false,code:'design_conflict'})});
   if(publishWrite==='accept'){
    confirmedPublish={...published,revision:post.revision+1,textContent:post.textContent,componentHeadingRoles:{...published.componentHeadingRoles,...post.componentHeadingRoles}};
    return req.respond({status:200,contentType:'application/json',body:JSON.stringify({ok:true,state:confirmedPublish})});
   }
   return req.respond({status:422,contentType:'application/json',body:JSON.stringify({ok:false,message:'QA: no live write'})});
  }
  return req.continue();
 });
 const saveRequest=async()=>{const before=submissions.length;await p.click('#save');for(let i=0;i<100&&submissions.length===before;i++)await new Promise(r=>setTimeout(r,50));assert.equal(submissions.length,before+1);await p.waitForFunction(()=>!document.getElementById('save').disabled);return submissions.at(-1)};

 await p.goto(process.env.EDITOR_URL||'https://nikitakristina.ru/editor/index.html',{waitUntil:'domcontentloaded'});
 let defaultChecks=true;
 const ready=async(q)=>{await p.waitForFunction(q=>['desktop','mobile'].every(d=>{const frame=document.getElementById(d),doc=frame.contentDocument;if(!doc?.documentElement||!frame.src)return false;const expected=new URL(frame.src),actual=new URL(doc.URL);return actual.pathname.split('/').pop()===expected.pathname.split('/').pop()&&actual.searchParams.get('lang')===expected.searchParams.get('lang')&&actual.searchParams.get('day')===expected.searchParams.get('day')&&doc.documentElement.lang===expected.searchParams.get('lang')&&doc.documentElement.dataset.visualEditorReady==='true'&&doc.documentElement.dataset.wTypographyReady==='true'&&doc.querySelector(q)}),{timeout:45000},q);await p.evaluate(async()=>{await Promise.all(['desktop','mobile'].map(d=>document.getElementById(d).contentDocument.fonts.ready))});if(defaultChecks)await p.evaluate(()=>{
   const registry=JSON.parse(document.getElementById('wedding-registry').textContent);
   const reset=Object.fromEntries(Object.keys(registry.headingRoles||{}).map(k=>[k,null]));
   for(const d of ['desktop','mobile'])document.getElementById(d).contentWindow.previewWeddingHeadingRoles(reset);
 })};
 const click=async(d,q)=>{await p.evaluate(({d,q})=>{const doc=document.getElementById(d).contentDocument,e=doc.querySelector(q);e.scrollIntoView({block:'center',behavior:'instant'});e.click()},{d,q})};
 const read=async(d,q)=>p.evaluate(({d,q})=>{const doc=document.getElementById(d).contentDocument,e=doc.querySelector(q),c=doc.defaultView.getComputedStyle(e);return {role:e.dataset.wType,family:c.fontFamily,weight:c.fontWeight,size:c.fontSize,style:c.fontStyle,line:c.lineHeight}},{d,q});
 await ready('.hero-text h1');
 // The guest page gets no mouse activation when the inspector is on, even
 // when the hit target has no design-system role or is an embedded frame.
 for(const d of ['desktop','mobile']){
  const result=await p.evaluate(d=>{
   const doc=document.getElementById(d).contentDocument,w=doc.defaultView,toggle=document.getElementById('inspect');
   const target=doc.createElement('span');target.setAttribute('role','button');doc.body.append(target);
   const inner=doc.createElement('iframe');inner.src='about:blank';doc.body.append(inner);
   let activated=0,pressed=0;
   target.addEventListener('click',()=>activated++);
   target.addEventListener('pointerdown',()=>pressed++);
   const action=()=>{
    target.dispatchEvent(new w.PointerEvent('pointerdown',{bubbles:true,cancelable:true}));
    return target.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true}));
   };
   const blocked=action(), before={activated,pressed,embedded:w.getComputedStyle(inner).pointerEvents};
   toggle.checked=false;toggle.dispatchEvent(new Event('change'));
   const allowed=action(),after={activated,pressed,embedded:w.getComputedStyle(inner).pointerEvents};
   toggle.checked=true;toggle.dispatchEvent(new Event('change'));
   target.remove();inner.remove();
   return {blocked,allowed,before,after};
  },d);
  assert.deepEqual(result,{blocked:false,allowed:true,before:{activated:0,pressed:0,embedded:'none'},after:{activated:1,pressed:1,embedded:'auto'}},d);
 }
 console.log('INSPECTOR_ISOLATES_GUEST_INTERACTIONS');
 const hero=await read('mobile','.hero-text h1');assert.equal(hero.role,'h0');assert.match(hero.family,/Great Vibes/);
 await click('mobile','.hero-text h1');assert.match(await p.$eval('#selection',e=>e.textContent),/Первый экран.*Имена пары.*H0/s);
 await click('mobile','.welcome h2');
 assert.match(await p.$eval('#selection',e=>e.textContent),/H1/);
 const desktop=await read('desktop','.welcome h2'),mobile=await read('mobile','.welcome h2');
 await p.$eval('[data-property="line-height"]',e=>{e.value='145';e.dispatchEvent(new Event('input',{bubbles:true}))});
 const updated=await read('mobile','.welcome h2'),strip=({line,...rest})=>rest;
 assert.deepEqual(await read('desktop','.welcome h2'),desktop);
 assert.deepEqual(strip(updated),strip(mobile));
 assert.ok(Math.abs(parseFloat(updated.line)/parseFloat(updated.size)-1.45)<.03,JSON.stringify(updated));
 const another=await read('mobile','.program>h2');
 assert.equal(another.role,'h1');assert.equal(another.line,updated.line);
 await p.click('#open-style');
 await p.waitForFunction(()=>document.querySelectorAll('.type-card[id^="style-"]:not([id^="style-date-"])').length===9&&document.querySelectorAll('.type-card[id^="space-"]').length>0);
 assert.deepEqual(await p.$$eval('.type-card[id^="style-"]:not([id^="style-date-"])',e=>e.map(x=>x.id)),['style-h0','style-h1','style-h2','style-h3','style-h4','style-body','style-caption','style-button','style-label']);
 assert.deepEqual(await p.$$eval('#date-time-typography .type-card',e=>e.map(x=>x.id)),['style-date-large','style-date-medium','style-date-small']);
 // Both previews must actually use the section token. A draft must change real CSS,
 // not just the number displayed in the design-system inspector.
 const readSections=async d=>p.evaluate(d=>{const doc=document.getElementById(d).contentDocument;const css=doc.defaultView.getComputedStyle(doc.documentElement);const token=css.getPropertyValue('--w-space-section').trim(),welcome=css.getPropertyValue('--w-space-welcome-top').trim();return {token,welcome,paddings:[...doc.querySelectorAll('.welcome,.program,.rsvp')].map(e=>{const s=doc.defaultView.getComputedStyle(e);return [s.paddingTop,s.paddingBottom]})}},d);
 const verifySections=report=>assert.deepEqual(report.paddings,[[report.welcome,report.token],[report.token,report.token],[report.token,report.token]]);
 const baseDesktop=await readSections('desktop'),baseMobile=await readSections('mobile');
 verifySections(baseDesktop);verifySections(baseMobile);
 assert.match(await p.$eval('#space-section [data-spacing-actual="mobile"]',e=>e.textContent),/Факт:/);
 const newMobile=baseMobile.token==='73px'?74:73;
 await p.$$eval('#space-section input[type=number]',(inputs,value)=>{inputs[1].value=String(value);inputs[1].dispatchEvent(new Event('input',{bubbles:true}))},newMobile);
 const updatedSection=await readSections('mobile');assert.equal(updatedSection.token,newMobile+'px');verifySections(updatedSection);
 assert.equal(updatedSection.welcome,baseMobile.welcome,'changing normal section spacing must preserve the welcome top');
 const editedWelcome=baseMobile.welcome==='29px'?30:29;
 await p.$$eval('#space-welcome-top input[type=number]',(inputs,value)=>{inputs[1].value=String(value);inputs[1].dispatchEvent(new Event('input',{bubbles:true}))},editedWelcome);
 const updatedWelcome=await readSections('mobile');
 assert.equal(updatedWelcome.welcome,editedWelcome+'px');assert.equal(updatedWelcome.token,updatedSection.token);verifySections(updatedWelcome);
 assert.deepEqual(await readSections('desktop'),baseDesktop);
 const measuredSection=await p.$eval('#space-section [data-spacing-actual="mobile"]',e=>e.textContent);
 assert.match(measuredSection,new RegExp('Факт: '+newMobile+'px'));assert.doesNotMatch(measuredSection,/расхождение/);
 assert.match(await p.$eval('#space-welcome-top [data-spacing-actual="mobile"]',e=>e.textContent),new RegExp('Факт: '+editedWelcome+'px'));
 console.log('REAL_SECTION_SPACING_EDITOR_OK',JSON.stringify({desktop:baseDesktop,mobile:baseMobile,draft:updatedSection}));
 await p.click('#mode-edit');
 await p.$eval('#page',e=>{e.value='19';e.dispatchEvent(new Event('change',{bubbles:true}))});
 await ready('.programme-description h3');
 const sameRole=await read('mobile','.pd-main-title');assert.equal(sameRole.line,updated.line,'H2 change must persist across pages');
 await click('desktop','.programme-description h3');assert.match(await p.$eval('#selection',e=>e.textContent),/Название дня.*H1/s);
 await p.$eval('#page',e=>{e.value='petersburg-guide.html';e.dispatchEvent(new Event('change',{bubbles:true}))});
 await ready('.guide-section-title');
 const guide=await read('mobile','.guide-hero h1');assert.equal(guide.role,'h1');assert.equal(guide.line,updated.line);
 const guidePads=await p.evaluate(()=>['desktop','mobile'].map(id=>{const doc=document.getElementById(id).contentDocument;return [...doc.querySelectorAll('.guide-section')].map(e=>doc.defaultView.getComputedStyle(e).paddingTop)}));
 assert.equal(guidePads[0].length,5);assert.equal(guidePads[1].length,5);
 assert.ok(guidePads[0].every(x=>x===baseDesktop.token));assert.ok(guidePads[1].every(x=>x===newMobile+'px'));
 console.log('GUIDE_SHARED_EDITOR_OK',JSON.stringify(guidePads));
 const body=await saveRequest();
 assert.equal(body.schema,3);
 assert.deepEqual(body.changes,{'type.h1':{mobile:{'line-height':'1.45'}},'space.section':{mobile:{value:newMobile+'px'}},'space.welcome-top':{mobile:{value:editedWelcome+'px'}}});
 console.log('REAL_SITE_GLOBAL_TYPOGRAPHY_INSPECTOR_OK');
 // Selecting the archived face applies real shared properties, not another font-family name.
 await p.click('#mode-system');
 const select='#style-h1 [data-property="font-family"]';
 if(!await p.$(select))await p.$eval('#style-h1 .type-row button',e=>e.click());
 await p.$eval('#style-h1 .catalog-fields .seg button',e=>e.click());
 const baseline=await read('mobile','.guide-hero h1');
 await p.select(select,'Cormorant Garamond Italic');
 const face=await read('desktop','.guide-hero h1');
 assert.match(face.family,/Cormorant Garamond/);
 assert.equal(face.style,'italic');
 assert.equal(face.weight,'400');
 assert.deepEqual(await read('mobile','.guide-hero h1'),{...baseline,family:face.family,style:face.style,weight:face.weight});
 assert.equal(await p.$eval('#style-h1 [data-property="font-style"]',e=>e.value),'italic');
 assert.equal(await p.$eval('#style-h1 [data-property="font-weight"]',e=>e.value),'400');
 await p.click('#mode-edit');
 await p.select('#page','19');
 await ready('.pd-main-title');
 const restored=await read('desktop','.pd-main-title');
 assert.deepEqual([restored.family,restored.style,restored.weight],[face.family,face.style,face.weight]);
 const saved=await saveRequest();
 assert.deepEqual(saved.changes['type.h1'].desktop,{
   'font-family':'"Cormorant Garamond",serif','font-style':'italic','font-weight':'400'
 });
 console.log('SHARED_EDITORIAL_FONT_PRESET_OK');
 // Exercise the same shared family from the phone settings without changing desktop metrics.
 await p.select('#page','home');await ready('.welcome-call');
 await click('desktop','.welcome-call');
 const inspectorFont='#fields [data-property="font-family"]';
 const h4Target='.welcome-call';
 const pair4=async()=>Promise.all(['desktop','mobile'].map(d=>read(d,h4Target)));
 const initialH4=await pair4();
 assert.equal(initialH4[0].role,'h4');assert.equal(initialH4[1].role,'h4');
 assert.equal(initialH4[0].family,initialH4[1].family);
 assert.match(initialH4[0].family,/PT Serif/);assert.notEqual(initialH4[0].size,initialH4[1].size);
 assert.equal(initialH4[0].style,'italic');assert.equal(initialH4[1].style,'italic');assert.equal(initialH4[0].weight,initialH4[1].weight);
 assert.equal(await p.$eval(inspectorFont,e=>e.value),'PT Serif');
 const cdp=await p.createCDPSession();await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const actual4=async()=>{
   const {root}=await cdp.send('DOM.getDocument');
   for(const d of ['desktop','mobile']){
    const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:'#'+d});
    const {node}=await cdp.send('DOM.describeNode',{nodeId,depth:1,pierce:true});
    const content=node.contentDocument;
    const id=content?.nodeId|| (content?.backendNodeId ? (await cdp.send('DOM.pushNodesByBackendIdsToFrontend',{backendNodeIds:[content.backendNodeId]})).nodeIds[0] : 0);
    assert.ok(id,d+' document visible to Chromium DevTools');
    const chosen=await cdp.send('DOM.querySelector',{nodeId:id,selector:h4Target});
    const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',chosen);
    assert.ok(fonts.some(f=>f.glyphCount>0)&&fonts.filter(f=>f.glyphCount>0).every(f=>/^PT Serif/i.test(f.familyName)&&/italic/i.test(f.postScriptName)),JSON.stringify(fonts));
   }
 };
 // Chromium reports actual glyph rendering, not the CSS family preference alone.
 await actual4();
 await p.select('#copy-language','en');await ready(h4Target);await actual4();
 await p.select('#copy-language','ru');await ready(h4Target);await click('desktop',h4Target);await cdp.detach();
 const touchSwipe=async(sel,dx,dy)=>p.$eval(sel,(e,[dx,dy])=>{
   const point=(x,y)=>new Touch({identifier:1,target:e,clientX:x,clientY:y});
   e.dispatchEvent(new TouchEvent('touchstart',{touches:[point(120,50)],bubbles:true,cancelable:true}));
   e.dispatchEvent(new TouchEvent('touchend',{changedTouches:[point(120+dx,50+dy)],bubbles:true,cancelable:true}));
 },[dx,dy]);
 await touchSwipe('#target-device',-5,90);
 assert.equal(await p.$eval('[data-target=desktop]',e=>e.getAttribute('aria-pressed')),'true');
 await touchSwipe('#target-device',-90,5);
 assert.equal(await p.$eval('[data-target=mobile]',e=>e.getAttribute('aria-pressed')),'true');
 assert.equal(await p.$eval(inspectorFont,e=>e.value),'PT Serif');
 await p.select(inspectorFont,'Literata');
 const changed4=await pair4();assert.match(changed4[0].family,/Literata/);assert.deepEqual(changed4,initialH4.map(x=>({...x,family:changed4[0].family})));
 await p.click('#open-style');
 const catalog4='#style-h4 .catalog-fields';
 await p.waitForSelector(catalog4+' .seg');
 assert.equal(await p.$eval(catalog4+' [aria-pressed=true]',e=>e.textContent),'Телефон');
 await touchSwipe(catalog4+' .seg',90,0);
 assert.equal(await p.$eval(catalog4+' [aria-pressed=true]',e=>e.textContent),'Компьютер');
 assert.equal(await p.$eval(catalog4+' [data-property=font-family]',e=>e.value),'Literata');
 const phoneType=catalog4+' .seg button:nth-child(2)';
 await p.click(phoneType);
 await p.select(catalog4+' [data-property="font-style"]','normal');
 const normal4=await pair4();assert.ok(normal4.every(x=>x.style==='normal'));
 const tracking=catalog4+' [data-property="letter-spacing"]';
 await p.$eval(tracking,e=>{e.value=.035;e.dispatchEvent(new Event('input',{bubbles:true}))});
 const sharedTracking=await p.evaluate(()=>['desktop','mobile'].map(id=>document.getElementById(id).contentDocument.defaultView.getComputedStyle(document.getElementById(id).contentDocument.documentElement).getPropertyValue('--w-type-h4-letter-spacing').trim()));
 assert.deepEqual(sharedTracking,['0.035em','0.035em']);
 const mobileLine=catalog4+' [data-property="line-height"]';
 await p.$eval(mobileLine,e=>{e.value=135;e.dispatchEvent(new Event('input',{bubbles:true}))});
 const adaptive4=await pair4();assert.equal(adaptive4[0].line,normal4[0].line);assert.notEqual(adaptive4[1].line,normal4[1].line);
 const weightBox=catalog4+' [data-weight-exception=h4]';
 await p.click(weightBox);
 await p.select(catalog4+' [data-property="font-weight"]','700');
 const differentWeight=await pair4();assert.equal(differentWeight[0].weight,normal4[0].weight);assert.equal(differentWeight[1].weight,'700');
 const oldException=await saveRequest();assert.equal(oldException.weightExceptions.h4,true);assert.equal(oldException.changes['type.h4'].mobile['font-weight'],'700');
 await p.click(weightBox);
 const unified=await pair4();assert.equal(unified[1].weight,unified[0].weight);assert.equal(unified[1].line,adaptive4[1].line);
 const sharedPayload=await saveRequest();assert.equal(sharedPayload.weightExceptions.h4,false);
 const shared4=sharedPayload.changes['type.h4'];
 assert.equal(shared4.desktop['font-family'],'"Literata",serif');assert.ok(!shared4.mobile?.['font-family']);
 await p.click('#mode-edit');
 await p.click('#reset-style');
 console.log('H4_SAME_FONT_SEPARATE_DEVICE_SETTINGS_AND_SWIPE_OK');
 // Verify independent heading assignments without touching guest HTML or global role tokens.
 defaultChecks=false;
 await p.select('#page','home');await ready('.welcome h2');
 const selector='#heading-role-select',query='.welcome h2',other='.program>h2';
 const before=await Promise.all(['desktop','mobile'].map(d=>read(d,other)));
 const key=await p.evaluate(q=>document.getElementById('desktop').contentDocument.querySelector(q).dataset.wHeadingKey,query);
 assert.ok(key?.startsWith('index.html~all~'));
 await click('desktop',query);
 const base=await read('mobile',query),newRole=base.role==='h3'?'h4':'h3';
 await p.select(selector,newRole);
 for(const d of ['desktop','mobile']){
   const state=await p.evaluate(({d,query,newRole})=>{
     const doc=document.getElementById(d).contentDocument,e=doc.querySelector(query),css=doc.defaultView.getComputedStyle(e);
     return {tag:e.tagName,role:e.dataset.wType,size:css.fontSize,token:css.getPropertyValue('--w-type-'+newRole+'-font-size').trim()};
   },{d,query,newRole});
   assert.deepEqual(state,{tag:'H2',role:newRole,size:state.token,token:state.token});
 }
 assert.deepEqual(await Promise.all(['desktop','mobile'].map(d=>read(d,other))),before);
 await p.select('#page','petersburg-guide.html');await ready('.guide-section-title');
 const siblingBefore=await read('mobile','.guide-section-title'); // one separate section
 const guideTitle=await read('desktop','.guide-hero h1');
 await click('desktop','.guide-hero h1');await p.select(selector,guideTitle.role==='h4'?'h3':'h4');
 assert.deepEqual(await read('mobile','.guide-section-title'),siblingBefore);
 await p.select('#page','home');await ready(query);
 assert.equal((await read('mobile',query)).role,newRole);
 assert.equal((await read('desktop','.hero-text h1')).role,'h0');
 const assignment=await saveRequest();
 assert.equal(assignment.componentHeadingRoles['welcome.title'],newRole);
 await p.reload({waitUntil:'domcontentloaded'});await ready(query);
 assert.equal((await read('desktop',query)).role,newRole);
 await click('desktop',query);await p.select(selector,'');
 assert.equal((await read('desktop',query)).role,'h1');
 console.log('HEADING_ROLE_ASSIGNMENT_OK');
 // Physical pointer input catches the whole-card overlay; element.click() would bypass it.
 const hit=async(d,q,kind,selection=q)=>{
   await p.waitForFunction(({d,q})=>{const f=document.getElementById(d),doc=f.contentDocument;return doc?.querySelector(q)&&doc.documentElement.dataset.visualEditorReady==='true'&&!doc.documentElement.classList.contains('wedding-boot')},{timeout:45000},{d,q});
   const point=await p.evaluate(async({d,q})=>{
     const f=document.getElementById(d),doc=f.contentDocument,w=doc.defaultView,e=doc.querySelector(q);
     f.scrollIntoView({block:'center',behavior:'instant'});e.scrollIntoView({block:'center',behavior:'instant'});
     await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
     const ff=f.getBoundingClientRect(),r=e.getBoundingClientRect(),scale=ff.width/f.offsetWidth;
     const range=doc.createRange();range.selectNodeContents(e);
     const text=e.matches('h3,p,small')?[...range.getClientRects()].find(x=>x.width>4&&x.height>4):null;
     const v=text||r;
     for(const yd of [.5,.3,.7,.15,.85])for(const xd of [.5,.3,.7,.15,.85]){
       const x=v.left+v.width*xd,y=v.top+v.height*yd,outerX=ff.left+scale*x,outerY=ff.top+scale*y;
       const inner=doc.elementFromPoint(x,y);
       if(inner&&(inner===e||e.contains(inner))&&document.elementFromPoint(outerX,outerY)===f)return {x:outerX,y:outerY};
     }
     return {error:'target not hit-testable',inner:doc.elementFromPoint(v.left+v.width/2,v.top+v.height/2)?.outerHTML?.slice(0,180),box:r.toJSON()};
   },{d,q});
   assert.ok(!point.error,JSON.stringify({d,q,point}));
   await p.mouse.click(point.x,point.y);
   const result=await p.evaluate(({d,selection})=>{
     const doc=document.getElementById(d).contentDocument,e=doc.querySelector(selection);
     return {selection:doc.querySelector('[data-editor-selected]')===e,title:document.querySelector('#selection h2')?.textContent};
   },{d,selection});
   assert.ok(result.selection,JSON.stringify({d,q,point,result}));
   assert.match(result.title,kind);
 };
 await p.select('#page','home');await ready('.day-card-hit');
 for(const d of ['desktop','mobile']){
   await p.waitForFunction(d=>{
     const f=document.getElementById(d),doc=f.contentDocument;
     const e=doc?.querySelector('.day-card-hit');
     if(!e||!f.src||doc.documentElement.dataset.visualEditorReady!=='true')return false;
     const expected=new URL(f.src),actual=new URL(doc.URL);
     return expected.pathname.split('/').pop()==='index.html'&&actual.pathname.split('/').pop()==='index.html'&&
       expected.searchParams.get('lang')===actual.searchParams.get('lang')&&f.contentWindow.getComputedStyle(e).pointerEvents==='none';
   },{timeout:45000},d);
   await hit(d,'.day-shell:nth-child(2) .day-photo img',/Изображение/);
   assert.match(await p.$eval('#fields',e=>e.textContent),/Размер на экране/);
   await hit(d,'.day-shell:nth-child(2) .day-copy h3',/H[0-4]/);
   await hit(d,'.day-shell:nth-child(2) .day-copy p',/H[0-4]/);
   await p.$eval('#inspector-select-card',e=>e.click());
   assert.equal(await p.$eval('#selection h2',e=>e.textContent),'Карточка');
   assert.equal(await p.evaluate(d=>document.getElementById(d).contentDocument.querySelector('.day-shell:nth-child(2)').hasAttribute('data-editor-selected'),d),true);
 }
 await p.select('#page','petersburg-guide.html');await ready('.guide-card img');
 await hit('desktop','.guide-card img',/Изображение/);
 await hit('desktop','.guide-card .guide-copy h3',/H[0-4]/);
 assert.equal(await p.$eval('#page',e=>e.value),'petersburg-guide.html');
 console.log('INSPECTOR_CARD_CHILDREN_AND_IMAGES_OK');
 // Most H4-styled elements are not native HTML H4s. Verify an H4 paragraph.
 await p.select('#page','home');await ready('.welcome-call');
 const h4='.welcome-call',similar='.welcome-event',oneButton='.hero-cta';
 await click('mobile',h4);await p.select(selector,'');
 const beforeCall=await read('mobile',h4),beforeSimilar=await read('mobile',similar);
 assert.equal(beforeCall.role,'h4');
 const callTag=await p.evaluate(q=>document.getElementById('mobile').contentDocument.querySelector(q).tagName,h4);
 assert.equal(callTag,'P');
 const available=await p.$eval(selector,e=>[...e.options].map(x=>x.value));
 assert.deepEqual(available,['','h1','h2','h3','h4','body','caption','button','label']);
 await p.select(selector,'body');
 for(const d of ['desktop','mobile'])assert.equal((await read(d,h4)).role,'body');
 assert.deepEqual(await read('mobile',similar),beforeSimilar);
 await p.select(selector,'');
 assert.deepEqual(await read('mobile',h4),beforeCall);
 await click('desktop',oneButton);
 const action=await p.evaluate(q=>{const e=document.getElementById('desktop').contentDocument.querySelector(q);return [e.tagName,e.getAttribute('href')]},oneButton);
 await p.select(selector,'label');
 assert.equal((await read('desktop',oneButton)).role,'label');
 assert.deepEqual(await p.evaluate(q=>{const e=document.getElementById('desktop').contentDocument.querySelector(q);return [e.tagName,e.getAttribute('href')]},oneButton),action);
 await p.select(selector,'');
 console.log('INSPECTOR_H4_AND_NON_HEADING_TEXT_ROLE_OK');
 // Edit a public-text fragment, not markup or typography. Both viewport
 // previews use it while the other language and neighboring text stay intact.
 const copyField='textarea[data-copy-field="0"]',sample='.welcome-call',typedCopy='Новый текст <только текст> & проверка';
 const getCopy=async(d,q)=>p.evaluate(({d,q})=>{
   const f=document.getElementById(d),e=f.contentDocument.querySelector(q);
   const part=f.contentWindow.getWeddingTextFragments(e)[0];
   return {text:e.textContent,source:part.source,key:part.key,html:e.innerHTML,type:e.dataset.wType};
 },{d,q});
 await click('desktop',sample);
 assert.equal(await p.$eval('#fields',e=>e.firstElementChild.querySelector('legend')?.textContent),'Редактировать текст');
 assert.equal(await p.$('#selection .selected-text'),null);
 const original=await getCopy('desktop',sample),otherCopy=await getCopy('mobile','.welcome-period');
 await p.$eval(copyField,(f,value)=>{f.value=value;f.dispatchEvent(new Event('input',{bubbles:true}))},typedCopy);
 for(const d of ['desktop','mobile']){
   const state=await getCopy(d,sample);
   assert.equal(state.text.trim(),typedCopy);
   assert.equal(state.type,original.type);
   assert.match(state.html,/&lt;только текст&gt;/);
   assert.equal(state.key,original.key);
 }
 assert.deepEqual(await getCopy('mobile','.welcome-period'),otherCopy);
 await p.select('#copy-language','en');await ready(sample);
 const en=await getCopy('desktop',sample);
 assert.match(en.key,/~en~/);
 assert.notEqual(en.text.trim(),typedCopy);
 await p.select('#copy-language','ru');await ready(sample);
 assert.equal((await getCopy('mobile',sample)).text.trim(),typedCopy);
 await click('mobile','.hero-text h1');
 assert.equal(await p.$$eval('textarea[data-copy-field]',fs=>fs.length),2,'the H0 names use separate editable text runs');
 const heroStructure=await p.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('.hero-text h1').querySelectorAll('span,br').length);
 await p.$eval(copyField,f=>{f.value='Никита и';f.dispatchEvent(new Event('input',{bubbles:true}))});
 assert.equal(await p.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('.hero-text h1').querySelectorAll('span,br').length),heroStructure);
 await p.evaluate(()=>{window.open=u=>{window.__saveTarget=u;return null}});
 // The date and title are physically picked as separate editing targets; outer space offers both.
 const headline='.welcome-event',shownDate=headline+' .welcome-date',shownTitle=headline+' .welcome-day-title';
 const copyLabels=()=>p.$$eval('#fields .selected-copy-editor label>span',nodes=>nodes.map(x=>x.textContent));
 await hit('mobile',shownDate,/H4/);
 assert.deepEqual(await copyLabels(),['Дата в тексте']);
 assert.ok(await p.$('#inspector-date-time-variant'),'the date retains the shared date-style control');
 await p.click('[data-target=desktop]');
 assert.equal(await p.evaluate(q=>document.getElementById('desktop').contentDocument.querySelector(q).hasAttribute('data-editor-selected'),shownDate),true);
 assert.deepEqual(await copyLabels(),['Дата в тексте']);
 await hit('desktop',shownTitle,/H4/);
 assert.deepEqual(await copyLabels(),['Название дня']);
 assert.equal(await p.$('#inspector-date-time-variant'),null,'the title cannot accidentally edit the date appearance');
 await p.click('[data-target=mobile]');
 assert.equal(await p.evaluate(q=>document.getElementById('mobile').contentDocument.querySelector(q).hasAttribute('data-editor-selected'),shownTitle),true);
 assert.deepEqual(await copyLabels(),['Название дня']);
 for(const [d,q] of [['desktop',headline],['mobile','.welcome-main-day']]){
   await click(d,q);
   assert.deepEqual(await copyLabels(),['Дата в тексте','Название дня']);
   assert.ok(await p.$('#inspector-date-time-variant'));
 }
 const exactMarkup=async()=>p.evaluate(()=>['desktop','mobile'].map(id=>{
   const doc=document.getElementById(id).contentDocument,e=doc.querySelector('.welcome-event');
   return {tags:[...e.children].map(c=>c.tagName),date:e.querySelector('time')?.getAttribute('datetime'),style:e.querySelector('time')?.getAttribute('data-w-date-time-choice')};
 }));
 const structural=await exactMarkup(),dateOriginal=await getCopy('mobile',shownDate),titleOriginal=await getCopy('desktop',shownTitle);
 const editFragment=(i,value)=>p.$eval('textarea[data-copy-field="'+i+'"]',(e,value)=>{e.value=value;e.dispatchEvent(new Event('input',{bubbles:true}))},value);
 await hit('mobile',shownDate,/H4/);await editFragment(0,'Суббота, 20 июня —');
 assert.equal((await getCopy('desktop',shownTitle)).text,titleOriginal.text);
 await hit('desktop',shownTitle,/H4/);await editFragment(0,'главный день для нас');
 for(const d of ['desktop','mobile']){
   assert.equal((await getCopy(d,shownDate)).text.trim(),'Суббота, 20 июня —');
   assert.equal((await getCopy(d,shownTitle)).text.trim(),'главный день для нас');
 }
 assert.deepEqual(await exactMarkup(),structural);
 const contentRequest=await saveRequest();
 assert.equal(contentRequest.textContent[original.key].value.trim(),typedCopy);
 assert.equal(contentRequest.textContent[dateOriginal.key].value.trim(),'Суббота, 20 июня —');
 assert.equal(contentRequest.textContent[titleOriginal.key].value.trim(),'главный день для нас');
 assert.equal(Object.keys(contentRequest.dateTimeVariants).length,0);
 console.log('WELCOME_MAIN_DAY_SEPARATE_DATE_AND_TITLE_POINTER_AND_SAFE_PAYLOAD_OK');
 await p.reload({waitUntil:'domcontentloaded'});await ready(sample);
 assert.equal((await getCopy('desktop',sample)).text.trim(),typedCopy);
 await click('desktop',sample);
 await p.$$eval('#fields button',buttons=>buttons.find(b=>b.textContent==='Вернуть исходный текст').click());
 assert.equal((await getCopy('desktop',sample)).text,original.source);
 console.log('INSPECTOR_EDIT_COPY_LOCALIZATION_AND_MARKUP_OK');
 const cardCaption='.day-shell:nth-child(2) .day-copy h3';
 await click('mobile',cardCaption);
 await p.click('#inspector-select-card');
 let cardEdit=await p.$$eval('[data-copy-target]',els=>els.map(e=>e.textContent));
 assert.ok(cardEdit.length>0&&cardEdit.some(x=>x.trim().length>4));
 await p.$eval('[data-copy-target]',e=>e.click());
 assert.equal(await p.$eval('#fields',e=>e.firstElementChild.querySelector('legend')?.textContent),'Редактировать текст');
 assert.equal(await p.$eval(copyField,e=>e===document.activeElement),true);
 await click('desktop','.hero-cta');
 assert.equal(await p.$(copyField),null);
 assert.ok(await p.$('[data-copy-locked]'));
 await p.select('#page','petersburg-guide.html');await ready('.guide-hero h1');
 await click('mobile','.guide-hero h1');assert.equal(await p.$eval('#fields',e=>e.firstElementChild.querySelector('legend')?.textContent),'Редактировать текст');
 console.log('COPY_EDIT_FIRST_FIELD_CARD_DRILL_IN_GUIDE_AND_PROTECTED_ACTION_OK');
 // Physically click the blank space adjacent to a real photo/collage, never a synthetic marked box.
 const clickPhotoGap=async(d,pairs)=>{
   const point=await p.evaluate(async({d,pairs})=>{
     const f=document.getElementById(d),doc=f.contentDocument,w=doc.defaultView;
     for(const [a,b] of pairs){
       const A=doc.querySelector(a),B=doc.querySelector(b);if(!A||!B)continue;
       f.scrollIntoView({block:'center',behavior:'instant'});A.scrollIntoView({block:'center',behavior:'instant'});
       await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
       const r=A.getBoundingClientRect(),s=B.getBoundingClientRect(),frame=f.getBoundingClientRect(),scale=frame.width/f.offsetWidth;
       const options=[['y',r.bottom,s.top,Math.max(r.left,s.left),Math.min(r.right,s.right)],['x',r.right,s.left,Math.max(r.top,s.top),Math.min(r.bottom,s.bottom)],['x',s.right,r.left,Math.max(r.top,s.top),Math.min(r.bottom,s.bottom)]];
       for(const [axis,start,end,lo,hi] of options){
         if(end-start<3||end-start>210||hi-lo<6)continue;
         for(const cross of [.5,.3,.7,.15,.85]){
           const main=(start+end)/2,other=lo+(hi-lo)*cross;
           let [x,y]=axis==='y'?[other,main]:[main,other];
           if(y<95||y>w.innerHeight-30){const last=w.scrollY;w.scrollBy({top:y-w.innerHeight*.55,behavior:'instant'});y-=w.scrollY-last;}
           const ox=frame.left+x*scale,oy=frame.top+y*scale;
           const target=doc.elementFromPoint(x,y);
           if(!target||target.closest('img,svg,button,a,input,time,form,nav,.wedding-site-header,.programme-sticky')||document.elementFromPoint(ox,oy)!==f)continue;
           return {x:ox,y:oy,candidate:[a,b]};
         }
       }
     }
     return {error:'No pointer-reachable blank space between the actual photo and its neighbor',d};
   },{d,pairs});
   assert.ok(!point.error,JSON.stringify(point));
   await p.mouse.click(point.x,point.y);
   const report=await p.evaluate(d=>{
     const cell=document.querySelector('[data-gap-device="'+d+'"]');if(!cell?.dataset.gapPx)return {title:document.querySelector('#selection h2')?.textContent};
     const doc=document.getElementById(d).contentDocument,a=doc.querySelector(cell.dataset.gapBefore),b=doc.querySelector(cell.dataset.gapAfter),r=a.getBoundingClientRect(),s=b.getBoundingClientRect();
     return {title:document.querySelector('#selection h2')?.textContent,measured:Number(cell.dataset.gapPx),actual:cell.dataset.gapAxis==='y'?s.top-r.bottom:s.left-r.right,controls:[...document.querySelectorAll('button[data-gap-control]')].map(e=>[e.dataset.gapControl,e.textContent])};
   },d);
   assert.equal(report.title,'Промежуток между блоками',JSON.stringify({d,point,report}));
   assert.ok(report.measured>=3&&Math.abs(report.measured-report.actual)<.002,JSON.stringify(report));
   return report;
 };
 await p.select('#page','home');await ready('.welcome-text h2');
 const homePhotoPairs=[['.hero','.welcome-card-estate'],['.hero','.welcome-collage'],['.hero-cta','.welcome-card-estate'],['.welcome-collage','.welcome-text h2'],['.welcome-text h2','.welcome-collage'],['.welcome-card-estate','.welcome-card-city'],['.welcome-card-estate','.welcome-text'],['.welcome-program-divider','.program>h2']];
 const phoneGap=await clickPhotoGap('mobile',homePhotoPairs);
 const pcGap=await clickPhotoGap('desktop',homePhotoPairs);
 assert.ok(phoneGap.controls.some(([prop,value])=>prop==='padding-top'&&value.includes('Верх приглашения')&&value.includes('px')),'mobile opens the real welcome-top token rather than a guessed CSS margin');
 const editControl=pcGap.controls[0]||phoneGap.controls[0];
 if(pcGap.controls.length){
   await p.$eval('button[data-gap-control]',e=>e.click());
   assert.ok(await p.$('[data-spacing-property="'+editControl[0]+'"]'),'gap control opens the actual shared token selector');
 }
 console.log('REAL_PHOTO_GAP_CLICK_MEASURE_AND_SHARED_CONTROL',JSON.stringify({phoneGap,pcGap}));
 await p.select('#page','17');await ready('.pd-activity-photos');
 const programmePhotoPairs=[...Array.from({length:5},(_,i)=>[`.pd-activity:nth-child(${i+1})>p`,`.pd-activity:nth-child(${i+1})>.pd-activity-photos`]),['.pd-activity:nth-child(1) .pd-activity-photos','.pd-activity:nth-child(2)>p'],['.pd-activity:nth-child(1) .pd-activity-photos','.pd-activity:nth-child(2)'],['.pd-activity-photos .pd-photo:nth-child(1)','.pd-activity-photos .pd-photo:nth-child(2)']];
 const programmeGap=await clickPhotoGap('mobile',programmePhotoPairs);
 console.log('REAL_PROGRAMME_PHOTO_GAP_CLICK_MEASURE',JSON.stringify(programmeGap));
 // Photo selection must reach the actual wrapper (and then its card/section),
 // show computed box metrics, and link only genuinely bound spacing tokens.
 await p.select('#page','home');await ready('.day-photo img');
 for(const d of ['desktop','mobile']){
   await hit(d,'.day-shell:nth-child(2) .day-photo img',/Изображение/);
   await p.$eval('#inspector-select-image-block',e=>e.click());
   assert.equal(await p.$eval('#selection h2',e=>e.textContent),'Блок изображения');
   const actual=await p.evaluate(d=>{
     const doc=document.getElementById(d).contentDocument,e=doc.querySelector('.day-shell:nth-child(2) .day-photo');
     return {selected:e.hasAttribute('data-editor-selected'),padding:doc.defaultView.getComputedStyle(e).paddingTop,margin:doc.defaultView.getComputedStyle(e).marginTop};
   },d);
   assert.ok(actual.selected);
   assert.ok((await p.$eval('[data-layout-measure="padding-top"]',e=>e.textContent)).includes((d==='desktop'?'ПК: ':'Телефон: ')+actual.padding));
   assert.ok((await p.$eval('[data-layout-measure="margin-top"]',e=>e.textContent)).includes((d==='desktop'?'ПК: ':'Телефон: ')+actual.margin));
   await p.$eval('#inspector-select-image-block',e=>e.click());
   assert.equal(await p.evaluate(d=>document.getElementById(d).contentDocument.querySelector('.day-shell:nth-child(2) > .day').hasAttribute('data-editor-selected'),d),true);
 }
 await p.select('#page','petersburg-guide.html');await ready('.guide-card img');
 await hit('desktop','.guide-card img',/Изображение/);
 await p.$eval('#inspector-select-image-block',e=>e.click());
 assert.equal(await p.evaluate(()=>document.getElementById('desktop').contentDocument.querySelector('.guide-card figure').hasAttribute('data-editor-selected')),true);
 await p.click('[data-spacing-side="margin-top"]');
 assert.match(await p.$eval('[data-spacing-role="none"]',e=>e.textContent),/Общий токен/);
 await p.$eval('[data-spacing-role="none"]',e=>e.click());
 assert.equal(await p.$eval('#system-view',e=>e.hidden),false);
 assert.ok(await p.$('#space-none'));
 console.log('INSPECTOR_PHOTO_CONTAINER_AND_REAL_SPACING_OK');
 await p.$eval('.spacing-token-form',form=>{
  for(const [k,v] of Object.entries({label:'Отступ проверки',description:'Изолированный браузерный тест',desktop:'29',mobile:'17'}))form.elements.namedItem(k).value=v;
  form.requestSubmit();
 });
 const custom=await p.$eval('.type-card[id^="space-custom-"]',e=>e.id.slice(6));
 await p.click('#mode-edit');await p.select('#page','home');await ready('.welcome h2');
 const measure=async(q,prop)=>p.evaluate(({q,prop})=>['desktop','mobile'].map(id=>{
  const doc=document.getElementById(id).contentDocument,e=doc.querySelector(q);
  return doc.defaultView.getComputedStyle(e).getPropertyValue(prop);
 }),{q,prop});
 const standard=await measure('.welcome h2','padding-top');
 const unrelated=await measure('.program>h2','padding-top');
 const input='[data-spacing-property="padding-top"]';
 await click('mobile','.welcome h2');await p.click('[data-spacing-side="padding-top"]');await p.select(input,custom);
 assert.deepEqual(await measure('.welcome h2','padding-top'),['29px','17px']);
 assert.deepEqual(await measure('.program>h2','padding-top'),unrelated);
 assert.match(await p.$eval('[data-layout-measure="padding-top"]',e=>e.textContent),/ПК: 29px · Телефон: 17px/);
 const post=await saveRequest();assert.equal(Object.keys(post.spacingAssignments).length,1);
 const id=Object.keys(post.spacingAssignments)[0];assert.ok(id.startsWith('component.')&&!id.includes('~'));assert.deepEqual(post.spacingAssignments[id],{'padding-top':custom});
 assert.equal(post.spacingTokens[custom].desktop,29);assert.equal(post.spacingTokens[custom].mobile,17);
 await p.reload({waitUntil:'domcontentloaded'});await ready('.welcome h2');
 assert.deepEqual(await measure('.welcome h2','padding-top'),['29px','17px']);
 await click('desktop','.welcome h2');await p.click('[data-spacing-side="padding-top"]');await p.select(input,'');
 assert.deepEqual(await measure('.welcome h2','padding-top'),standard);
 // Verify fresh browsers consume a saved revision without relying on editor localStorage.
 published={revision:2,changes:{},headingRoles:{},componentHeadingScope:'component',componentHeadingRoles:{},textContent:{},spacingTokens:post.spacingTokens,spacingAssignments:post.spacingAssignments,spacingScope:'component',css:'@layer weddingLiveDesign{@media(min-width:701px){:root{--w-space-'+custom+':29px!important}}@media(max-width:700px){:root{--w-space-'+custom+':17px!important}}}'};
 if(new URL(process.env.EDITOR_URL||'https://nikitakristina.ru/editor/index.html').hostname==='nikitakristina.ru'){
  await p.evaluate(()=>localStorage.clear());await p.reload({waitUntil:'domcontentloaded'});await ready('.welcome h2');
  await p.waitForFunction(()=>['desktop','mobile'].every(d=>document.getElementById(d).contentDocument.documentElement.dataset.wDesignRevision==='2'));
  assert.deepEqual(await measure('.welcome h2','padding-top'),['29px','17px']);
  assert.deepEqual(await measure('.program>h2','padding-top'),unrelated);
  await click('desktop','.welcome h2');await p.click('[data-spacing-side="padding-top"]');await p.select(input,'');
  assert.deepEqual(await measure('.welcome h2','padding-top'),standard);
  const reset=await saveRequest();assert.equal(reset.spacingAssignments[id]['padding-top'],null);
 }
 console.log('EDITOR_ADAPTIVE_SPACING_ASSIGNMENT_TOKEN_RESET_AND_RELOAD_OK');
 await p.select('#page','home');await ready('.day-shell:nth-child(2) .day-copy h3');
 const readDayMargins=()=>p.evaluate(()=>['desktop','mobile'].map(id=>{
   const doc=document.getElementById(id).contentDocument,w=doc.defaultView;
   const selector='.day-shell';const rootCss=w.getComputedStyle(doc.documentElement);
   return {cards:[...doc.querySelectorAll(selector)].map(e=>w.getComputedStyle(e).marginTop),
     text:[...doc.querySelectorAll(selector+' .day-copy h3')].map(e=>w.getComputedStyle(e).marginTop),
     unrelated:w.getComputedStyle(doc.querySelector('.rsvp')).marginTop,token:rootCss.getPropertyValue('--w-space-xl').trim()};
 }));
 const baselineCards=await readDayMargins();
 await hit('desktop','.day-shell:nth-child(2) .day-copy h3',/H[0-4]/);await p.$eval('#inspector-select-card',b=>b.click());
 assert.equal(await p.$eval('#selection h2',e=>e.textContent),'Карточка');
 await p.click('[data-spacing-side="margin-top"]');await p.select('[data-spacing-property="margin-top"]','xl');
 const margins=await readDayMargins();
 for(const [i,result] of margins.entries()){
   assert.deepEqual(result.cards,Array(4).fill(result.token));
   assert.deepEqual(result.text,baselineCards[i].text);
   assert.equal(result.unrelated,baselineCards[i].unrelated);
 }
 const draft=await saveRequest();
 assert.equal(draft.spacingAssignments['component.schedule.layout.1']['margin-top'],'xl');
 assert.ok(Object.keys(draft.spacingAssignments).every(key=>key.startsWith('component.')&&!key.includes('~')));
 console.log('EDITOR_DAY_CARD_SHARED_SCOPE_ALL_FOUR_ON_BOTH_SCREENS_OK');
 // Physically select the nested location words, never the outer card.
 const place='.day-shell:nth-child(2) .day-copy small span:not([aria-hidden=true])';
 await ready(place);
 const getCards=()=>p.evaluate(()=>['desktop','mobile'].map(d=>{
   const f=document.getElementById(d),doc=f.contentDocument,w=f.contentWindow;
   return [...doc.querySelectorAll('.day-shell .day-copy')].map(card=>{
      const place=card.querySelector('small'),text=place.querySelector('span:not([aria-hidden=true])');
      return {location:place.matches('[aria-hidden=true]')?null:{outer:place.dataset.wType,inner:text.dataset.wType,font:w.getComputedStyle(text).fontSize,text:text.textContent},
        date:card.querySelector('h3').dataset.wType,title:card.querySelector('p').dataset.wType};
   });
 }));
 const verifiedSingleton=await p.evaluate(()=>['desktop','mobile'].map(id=>{
   const f=document.getElementById(id),doc=f.contentDocument,w=f.contentWindow,section=doc.querySelector('.welcome');
   const key=w.weddingElementIdentity(section),scope=w.weddingSpacingScope(section)?.key;
   w.previewWeddingSpacing({[key]:{'margin-top':'md'}});
   const migrated=section.getAttribute('data-w-space-margin-top');
   w.previewWeddingSpacing({[key]:{'margin-top':'md'},[scope]:{'margin-top':'sm'}});
   const shared=section.getAttribute('data-w-space-margin-top');
   w.previewWeddingSpacing({});
   return {key,scope,migrated,shared};
 }));
 assert.deepEqual(verifiedSingleton,Array(2).fill({key:'index.html~all~id-locations',scope:'component.welcome.layout.0',migrated:'md',shared:'sm'}));
 console.log('SINGLETON_WELCOME_MIGRATION_EXACT_OLD_ID_AND_SHARED_WINS_OK');
 const initialLocations=await getCards();
 assert.ok(initialLocations.every(cards=>cards.length===4&&cards.filter(x=>x.location).length===4));
 const readRowSpacing=()=>p.evaluate(()=>['desktop','mobile'].map(d=>{
   const f=document.getElementById(d),doc=f.contentDocument,w=f.contentWindow;
   return [...doc.querySelectorAll('.day-shell')].map(e=>[w.getComputedStyle(e).paddingTop,e.getAttribute('data-w-space-padding-top')]);
 }));
 const originalRowSpacing=await readRowSpacing();
 await p.evaluate(()=>['desktop','mobile'].forEach(d=>{
   const w=document.getElementById(d).contentWindow,doc=w.document;
   const two=[...doc.querySelectorAll('.day-shell')].slice(0,2);
   const oneOffRole={},oneOffSpacing={};
   for(const [i,n] of two.entries()){
      const slot=n.querySelector('.day-copy small span:not([aria-hidden=true])');
      const id=slot?.dataset.wHeadingKey;
      if(!id)throw Error('Nested inline location must be recognized as text');
      oneOffRole[id]=i===0?'h4':'label';
      oneOffSpacing[w.weddingElementIdentity(n)]={'padding-top':i===0?'sm':'xl'};
   }
   w.previewWeddingHeadingRoles(oneOffRole);
   w.previewWeddingSpacing(oneOffSpacing);
 }),place);
 assert.deepEqual(await getCards(),initialLocations,'contradictory old per-card roles cannot change appearance');
 assert.deepEqual(await readRowSpacing(),originalRowSpacing,'contradictory old per-card pixel values cannot change appearance');
 await hit('desktop',place,/H[0-4]|Caption|Label|Body/);
 assert.match(await p.$eval('#selection .crumb',e=>e.textContent),/Карточка программы → Локация/);
 assert.equal(await p.$eval('[data-component-typography]',e=>e.dataset.componentTypography),'schedule.place');
 await p.select('#heading-role-select','h2');
 const changedLocations=await getCards();
 for(const [index,cards] of changedLocations.entries())for(const [i,result] of cards.entries()){
   const original=initialLocations[index][i];
   assert.equal(result.date,original.date);assert.equal(result.title,original.title);
   if(!original.location){assert.equal(result.location,null);continue}
   assert.equal(result.location.outer,'h2');assert.equal(result.location.inner,'h2');
   assert.equal(result.location.text,original.location.text);
   assert.notEqual(result.location.font,original.location.font);
 }
 const slotRequest=await saveRequest();
 assert.equal(slotRequest.componentHeadingRoles['schedule.place'],'h2');
 assert.deepEqual(slotRequest.headingRoles,{},'All visual role writes must be shared, including earlier Welcome and Guide edits');
 await p.select('#heading-role-select','');
 assert.deepEqual(await getCards(),initialLocations,'manifest role reset masks historical local choices');
 assert.equal((await saveRequest()).componentHeadingRoles['schedule.place'],null);
 console.log('STRICT_REPEAT_COMPONENTS_IGNORE_CONTRADICTORY_LOCAL_OVERRIDES_AND_SHARE_STYLE_OK');

 // Audit repeat-family slots through the real routes, including the reported exact row.
 await p.select('#page','17');await ready('.pd-steps>li');
 const line='.pd-steps>li:first-child';
 const auditTimeline=async()=>p.evaluate(()=>['desktop','mobile'].map(id=>{
   const doc=document.getElementById(id).contentDocument,w=doc.defaultView;
   const read=(n)=>({binding:n.dataset.wComponent,role:n.dataset.wType,text:n.textContent});
   const rows=[...doc.querySelectorAll('.pd-steps>li')].map(e=>({
     spacing:w.weddingSpacingScope(e)?.key,
     slots:[...e.querySelectorAll(':scope>time,:scope>h5,:scope>p')].map(read)
   }));
   return {rows,companions:['.pd-fact','.pd-item','.pd-activity','.pd-transport-card','.pd-activity-photos'].flatMap(q=>[...doc.querySelectorAll(q)].map(n=>w.weddingSpacingScope(n)?.key||null))};
 }));
 const originalTimeline=await auditTimeline();
 assert.ok(originalTimeline.every(x=>x.rows.length>=2&&x.companions.every(Boolean)));
 assert.match(originalTimeline[0].rows[0].slots[0].text,/13:00/);
 assert.equal(originalTimeline[0].rows[0].slots[1].text,'Прибытие гостей');
 await click('mobile',line);
 assert.equal(await p.$eval('#selection h2',e=>e.textContent),'Строка расписания');
 const rowFields=await p.$$eval('[data-copy-target]',els=>els.map(e=>e.textContent));
 assert.ok(rowFields.some(x=>x.includes('13:00'))&&rowFields.includes('Прибытие гостей'));
 assert.match(await p.$eval('#inspector-layout-measurements legend',e=>e.textContent),/Строка расписания/);
 await hit('desktop',line+' h5',/H3/);
 assert.equal(await p.$eval('[data-component-typography]',e=>e.dataset.componentTypography),'timeline.title');
 await p.select('#heading-role-select','h4');
 const titleChanged=await auditTimeline();
 for(const [d,screen] of titleChanged.entries())for(const [idx,row] of screen.rows.entries()){
   assert.equal(row.spacing,'component.timeline.layout.0');
   assert.deepEqual(row.slots,originalTimeline[d].rows[idx].slots.map((slot,i)=>i===1?{...slot,binding:'timeline.title',role:'h4'}:slot));
 }
 for(const day of ['18','19','20']){
   await p.select('#page',day);await ready('.pd-steps>li');
   const otherDay=await auditTimeline();
   assert.ok(otherDay.every(x=>x.rows.length>0&&x.rows.every(r=>r.slots[1].binding==='timeline.title'&&r.slots[1].role==='h4')));
 }
 assert.equal((await saveRequest()).componentHeadingRoles['timeline.title'],'h4');
 console.log('PROGRAMME_TIMELINE_ROW_EXACT_CLICK_SHARED_SLOT_ACROSS_DAYS_AND_FAMILY_AUDIT_OK');
 // No writes: exercise the exact real Save control and intercepted server routes.
 await p.evaluate(()=>{localStorage.clear();sessionStorage.clear()});
 published={revision:3,changes:{},headingRoles:{},componentHeadingScope:'component',componentHeadingRoles:{},textContent:{},spacingTokens:{},spacingAssignments:{},spacingScope:'component',typeFamilyScope:'shared',typeFaceScope:'shared',dateTimeScope:'component',css:''};
 await p.reload({waitUntil:'domcontentloaded'});await ready('.welcome-call');
 await p.setViewport({width:390,height:850});
 const localCopyBeforePolicy=await getCopy('mobile','.welcome-call');
 await p.evaluate(part=>{
   localStorage.setItem('wedding-visual-heading-draft-v1',JSON.stringify({'index.html~all~id-program.div2.div1.article1.div2.h31':'body'}));
   localStorage.setItem('wedding-visual-copy-draft-v1',JSON.stringify({[part.key]:{source:part.source,value:'Тест публикации'}}));
 },localCopyBeforePolicy);
 await p.reload({waitUntil:'domcontentloaded'});await ready('.welcome-call');
 assert.match(await p.$eval('#publish-message',e=>e.textContent),/Локальные стили не отправлены/);
 assert.equal((await getCopy('mobile','.welcome-call')).text.trim(),'Тест публикации');
 await click('mobile',place);await p.select('#heading-role-select','caption');
 await click('mobile','.welcome-call');
 await p.$eval(copyField,e=>{e.value='Тест публикации';e.dispatchEvent(new Event('input',{bubbles:true}))});
 const bannerPattern=async(value)=>p.waitForFunction(value=>document.getElementById('publish-message').textContent.includes(value),{},value);
 const count=submissions.length;
 publishAuth='login';await p.click('#save');await bannerPattern('Нужно войти');
 assert.equal(submissions.length,count);
 assert.deepEqual(await p.$eval('#publish-admin',e=>[e.hidden,e.getAttribute('href'),e.target]),[false,'/admin/','_blank']);
 assert.equal(await p.$eval(copyField,e=>e.value),'Тест публикации');
 assert.ok(await p.$eval('#publish-status',e=>{const r=e.getBoundingClientRect();return r.top>=0&&r.bottom<innerHeight}));
 publishAuth='html';await p.click('#save');await bannerPattern('Не удалось подтвердить сессию');
 assert.equal(submissions.length,count);
 publishAuth='session';publishWrite='conflict';await p.click('#save');await bannerPattern('Настройки на сайте изменились');
 assert.equal(submissions.length,count+1);assert.equal(await p.$eval('#publish-refresh',e=>e.hidden),false);
 assert.equal(await p.$eval(copyField,e=>e.value),'Тест публикации');
 publishWrite='accept';await p.click('#save');await bannerPattern('публичную версию пока не удалось');
 assert.equal(submissions.length,count+2);assert.equal(await p.$eval('#save',e=>e.textContent),'Проверить публикацию');
 assert.equal(await p.$eval(copyField,e=>e.value),'Тест публикации');
 published=confirmedPublish;
 const verifiedReload=p.waitForNavigation({waitUntil:'domcontentloaded'});
 await p.click('#save');await verifiedReload;await bannerPattern('Изменения опубликованы · версия 4');
 assert.equal(submissions.length,count+2,'recheck must not send duplicate POST');
 await ready('.welcome-call');
 if(new URL(process.env.EDITOR_URL||'https://nikitakristina.ru/editor/index.html').hostname==='nikitakristina.ru'){
  await p.waitForFunction(()=>['desktop','mobile'].every(d=>document.getElementById(d).contentDocument.documentElement.dataset.wDesignRevision==='4'));
  assert.equal((await getCopy('mobile','.welcome-call')).text.trim(),'Тест публикации');
 }else{
  // The staged guest runtime deliberately avoids consuming live design outside the canonical host.
  assert.ok(Object.values(confirmedPublish.textContent).some(x=>x?.value.trim()==='Тест публикации'));
 }
 assert.equal(confirmedPublish.componentHeadingRoles['schedule.place'],'caption');
 assert.ok((await getCards()).every(cards=>cards.every(x=>!x.location||x.location.inner==='caption')));
 assert.equal(await p.$eval('#save',e=>e.disabled),true);
 console.log('ANDROID_SIZE_SAVE_LOGIN_HTML_CONFLICT_PUBLIC_REVISION_AND_NO_DUPLICATE_POST_OK');







}finally{await b.close()}



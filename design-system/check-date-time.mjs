// Real guest routes + the editor's live previews. No mutations or RSVP submissions.
import assert from 'node:assert/strict';
import {existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';

const base=process.env.BASE_URL||'https://nikitakristina.ru';
const out=process.env.QA_SCREENSHOTS;
if(out)mkdirSync(out,{recursive:true});
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(x=>x&&existsSync(x));
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const open=async(p,path,selector)=>{
  const response=await p.goto(new URL(path,base).href,{waitUntil:'domcontentloaded'});
  assert.equal(response.status(),200,path);
  await p.waitForSelector(selector,{visible:true});
  if(['nikitakristina.ru','www.nikitakristina.ru'].includes(new URL(base).hostname)&&!path.startsWith('/editor/'))await p.waitForFunction(()=>document.documentElement.dataset.wDesignRevision!==undefined);
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
};
let deployedChoices={};
const inspect=async(p,selector,variant,pseudo=null,min=1)=>await p.evaluate(({selector,variant,pseudo,min,deployedChoices})=>{
  const nodes=[...document.querySelectorAll(selector)].filter(n=>n.getClientRects().length);
  if(nodes.length<min)throw new Error(selector+' missing, count '+nodes.length);
  const c=getComputedStyle(document.documentElement);
  const contract=c.getPropertyValue('--w-ui-nav-mark-programme').trim();
  const expectedBg=c.getPropertyValue('--w-ui-date-time-highlight').trim();
  const value=document.createElement('span');value.style.backgroundColor=expectedBg;document.body.append(value);
  const bg=getComputedStyle(value).backgroundColor;value.remove();
  const luminance=rgb=>{
    const channels=rgb.match(/[\d.]+/g).slice(0,3).map(n=>Number(n)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);
    return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];
  };
  return nodes.map(n=>{
    const cs=getComputedStyle(n),paint=getComputedStyle(n,pseudo);
    const r=n.getBoundingClientRect();
    const actual=cs.getPropertyValue('--w-date-time-variant').trim();
    const shared=n.ownerDocument.defaultView.weddingDateTimeScope?.(n);
    const selected=shared?deployedChoices[shared.id]:null;
    const effective=variant==='spot'&&['plain','spot','compact'].includes(selected)?selected:variant;
    if(effective==='spot'){
      const fg=luminance(cs.color),background=luminance(paint.backgroundColor);
      const contrast=(Math.max(fg,background)+.05)/(Math.min(fg,background)+.05);
      if(actual!=='spot'||paint.borderRadius!==contract||paint.backgroundColor!==bg||contrast<4.5||r.left<-.5||r.right>innerWidth+.5)
        throw new Error(JSON.stringify({selector,actual,contract,gotRadius:paint.borderRadius,bg,gotBg:paint.backgroundColor,contrast,x:r.x,w:r.width}));
    }else if(effective==='compact'){
      const cap=n.matches('button')?parseFloat(c.getPropertyValue('--w-type-nav')):parseFloat(c.getPropertyValue('--w-date-time-compact-size'));
      if(actual!=='compact'||paint.backgroundColor===bg||cs.fontVariantNumeric!=='tabular-nums'||parseFloat(cs.fontSize)>cap+.1)
        throw new Error(JSON.stringify({selector,actual,variant:selected,size:cs.fontSize,cap}));
    }else if(actual==='spot'||actual==='compact'||paint.backgroundColor===bg||variant==='spot'&&actual!=='plain')throw new Error(selector+' missed the saved/plain variant');
    return n.textContent.trim();
  });
},{selector,variant,pseudo,min,deployedChoices});
try{
  const p=await browser.newPage();
  await p.setCacheEnabled(false);
  await p.setRequestInterception(true);
  let fixtureActive=false, fixtureInviteRequests=0;
  p.on('request',req=>{
    const url=new URL(req.url());
    if(fixtureActive&&url.origin===new URL(base).origin&&url.pathname.endsWith('/invite-api.php')){
      fixtureInviteRequests++;
      return req.abort();
    }
    return ['GET','HEAD','OPTIONS'].includes(req.method())?req.continue():req.abort();
  });
  const canonical=['nikitakristina.ru','www.nikitakristina.ru'].includes(new URL(base).hostname);
  for(const [width,height] of [[320,660],[390,844],[1366,920]]){
    await p.setViewport({width,height,deviceScaleFactor:1,isMobile:width<701,hasTouch:width<701});
    for(const lang of ['ru','en']){
      await open(p,'/?lang='+lang,'.welcome-date');
      if(canonical){
        await p.waitForFunction(()=>document.documentElement.dataset.wDesignRevision!==undefined);
        deployedChoices=await p.evaluate(async()=>{const r=await fetch('/design-state.php',{credentials:'omit',cache:'no-store'});return (await r.json()).state?.dateTimeVariants||{}});
      }
      await inspect(p,'.hero-date,.welcome-date','spot',null,2);
      await inspect(p,'.day-copy h3','spot',null,4);
      if(width>700)assert.ok(await p.$$eval('.day-copy',cards=>cards.every(c=>Math.abs(c.querySelector('h3').getBoundingClientRect().left-c.querySelector('p').getBoundingClientRect().left)<=2)),'the new mark must preserve left-alignment with the desktop card title');
      await inspect(p,'.welcome-period,.welcome-day-title,.welcome-call','plain',null,3);
      // Canonical anonymous visitors must not receive the real RSVP form.
      // Test its inner styles on the existing local-only guest preview instead.
      if(canonical){
        await p.waitForSelector('#guest-response-summary',{visible:true});
        assert.equal(await p.evaluate(()=>window.weddingLiveSite),true);
        assert.equal(await p.$eval('#guest-rsvp',form=>form.hidden&&form.getClientRects().length===0),true);
        assert.match(await p.$eval('#guest-response-summary',n=>n.textContent),lang==='ru'?/откройте свою персональную ссылку-приглашение/:/open your personal invitation link/i);
      }
      fixtureActive=true;
      fixtureInviteRequests=0;
      try{
        await open(p,'/?typographyPreview=1&guest=veronika&lang='+lang,'#guest-rsvp input[name=attendance][value=yes]');
        assert.equal(await p.evaluate(()=>window.weddingLiveSite),false);
        await p.$eval('#guest-rsvp input[name=attendance][value=yes]',e=>e.click());
        await p.waitForSelector('#guest-rsvp .guest-date',{visible:true});
        await inspect(p,'#guest-rsvp .guest-date','spot','::before',3);
        await inspect(p,'#guest-rsvp .guest-event-text','plain',null,3);
        if(lang==='ru'){
          await p.evaluate(()=>window.previewWeddingDateTime({'rsvp.date':'compact'}));
          await inspect(p,'#guest-rsvp .guest-date','compact','::before',3);
          await p.evaluate(()=>window.previewWeddingDateTime(null));
        }
        assert.equal(fixtureInviteRequests,0,'synthetic preview must not contact the invitation backend');
      }finally{fixtureActive=false;}
      for(const day of ['17','18','19','20']){
        await open(p,`/program.html?day=${day}&lang=${lang}`,'.programme-description .pd-date');
        const selectors='.programme-tabs button';
        assert.equal(await p.$eval(selectors+'[aria-selected=true]',b=>b.dataset.day),day);
        await inspect(p,selectors+'[aria-selected=true]','spot');
        await inspect(p,selectors+'[aria-selected=false]','plain',null,3);
        await inspect(p,'.programme-description .pd-date','spot');
        if(day==='17'||day==='20'){
          const clocks=await inspect(p,'.pd-fact-clock','spot');
          assert.match(clocks[0],day==='17'?/^14:00$/:/^16:00–23:00$/);
        }else await inspect(p,'.pd-fact-time','plain');
        if(day==='17')assert.equal(await p.$eval('.pd-steps time[data-date-time-kind=clock]',e=>e.textContent.trim()),'~13:00');
        if(day==='17'&&lang==='ru'){
          await p.evaluate(()=>window.previewWeddingDateTime({'programme.heading-date':'compact','programme.selected-day':'compact'}));
          await inspect(p,'.programme-description .pd-date','compact');
          await inspect(p,selectors+'[aria-selected=true]','compact');
          await inspect(p,selectors+'[aria-selected=false]','plain',null,3);
          assert.equal(await p.$eval(selectors+'[aria-selected=true]',b=>b.getAttribute('aria-selected')),'true');
          assert.ok(await p.$eval(selectors+'[aria-selected=true]',b=>b.getBoundingClientRect().height>=44&&getComputedStyle(b).textDecorationLine==='underline'));
          await p.evaluate(()=>window.previewWeddingDateTime(null));
        }
        const timeline=await p.$$('.pd-steps time[data-date-time-kind=clock]');
        if(timeline.length)await inspect(p,'.pd-steps time[data-date-time-kind=clock]','spot',null,timeline.length);
        const prose=await p.$$('.pd-steps time:not([data-date-time-kind=clock])');
        if(prose.length)await inspect(p,'.pd-steps time:not([data-date-time-kind=clock])','plain',null,prose.length);
        await inspect(p,'.pd-fact,.pd-fact>span,.pd-steps li','plain',null,3);
        assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
        if(out&&width===390&&day==='17')await p.screenshot({path:join(out,'date-time-day17-'+lang+'-390.png'),fullPage:true});
      }
      await p.$eval('.programme-tabs [aria-selected=true]',b=>b.focus());
      await p.keyboard.press('ArrowLeft');
      assert.equal(await p.$eval('.programme-tabs [aria-selected=true]',b=>b.dataset.day),'19');
      assert.ok(await p.$eval('.programme-tabs [aria-selected=true]',b=>b===document.activeElement&&b.matches(':focus-visible')&&getComputedStyle(b).outlineWidth==='2px'));
      await p.$eval('.programme-description',e=>window.scrollTo(0,e.getBoundingClientRect().top+scrollY+180));
      await p.waitForSelector('.pd-sticky-tabs button[aria-pressed=true]',{visible:true});
      await inspect(p,'.pd-sticky-tabs button[aria-pressed=true]','spot');
      await inspect(p,'.pd-sticky-tabs button[aria-pressed=false]','plain',null,3);
      for(const route of ['/photos.html','/guests.html','/petersburg-guide.html']){
        await open(p,route+'?lang='+lang,'main');
        assert.equal(await p.evaluate(()=>[...document.querySelectorAll('main *')].filter(e=>getComputedStyle(e).getPropertyValue('--w-date-time-variant').trim()==='spot').length),0);
      }
    }
    console.log('DATE_TIME_GUEST_ROUTES_OK',width,'RU/EN, programme day 17–20, home, RSVP, photos, guests, guide');
  }
  await p.setViewport({width:1366,height:920,deviceScaleFactor:1});
  await open(p,'/editor/index.html','#mode-system');
  // Do not change the page while the published bootstrap is still fetching
  // design state and is about to set the initial home page itself.
  await p.waitForFunction(()=>document.documentElement.dataset.editorReady==='true'&&['desktop','mobile'].every(id=>document.getElementById(id)?.contentDocument?.documentElement?.dataset.visualEditorReady==='true'));
  await p.select('#page','17');
  await p.waitForFunction(choices=>['desktop','mobile'].every(id=>{
    const f=document.getElementById(id),d=f?.contentDocument,w=f?.contentWindow;
    const date=d?.querySelector('.programme-description .pd-date'),clock=d?.querySelector('.pd-fact-clock');
    const active=d?.querySelector('.programme-tabs [aria-selected=true]');
    return date&&clock&&active?.dataset.day==='17'&&[date,clock,active].every(e=>{const role=w.weddingDateTimeScope?.(e);return role&&w.getComputedStyle(e).getPropertyValue('--w-date-time-variant').trim()===(choices[role.id]||role.defaultVariant)});
  }),{},deployedChoices);
  // Change the clock via the actual editor, which must immediately update
  // both the facts and the running order on both preview canvases.
  const metrics=()=>p.evaluate(()=>['desktop','mobile'].map(id=>{
    const f=document.getElementById(id),d=f.contentDocument,w=f.contentWindow;
    const read=n=>{const c=w.getComputedStyle(n);return {size:parseFloat(c.fontSize),line:parseFloat(c.lineHeight),role:n.dataset.wType,
      appearance:c.getPropertyValue('--w-date-time-variant').trim(),paint:c.backgroundColor,digits:c.fontVariantNumeric,text:n.textContent.trim()}};
    const tile=d.querySelector('.pd-steps li'),clock=tile.querySelector('time[data-date-time-kind=clock]');
    return {fact:read(d.querySelector('.pd-fact-clock')),clock:read(clock),date:read(d.querySelector('.pd-date')),row:tile.getBoundingClientRect().height};
  }));
  const before=await metrics();
  await p.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('.pd-steps time[data-date-time-kind=clock]').click());
  await p.waitForSelector('[data-date-time-role="programme.clock"] #inspector-date-time-variant',{visible:true});
  await p.select('#inspector-date-time-variant','compact');
  const current=await metrics();
  for(const [i,result] of current.entries()){
    const cap=i===0?18:16;
    assert.deepEqual(result.date,before[i].date,'Changing clock appearance cannot change the date above the heading');
    for(const target of ['fact','clock']){
      assert.equal(result[target].appearance,'compact');
      assert.equal(result[target].role,before[i][target].role);
      assert.equal(result[target].text,before[i][target].text);
      assert.ok(result[target].size<=Math.min(before[i][target].size,cap)+.1,JSON.stringify({result,previous:before[i]}));
      assert.ok(result[target].line<=before[i][target].line+.2);
      assert.equal(result[target].paint,'rgba(0, 0, 0, 0)');
      assert.equal(result[target].digits,'tabular-nums');
    }
    assert.ok(result.row<=before[i].row+1,'compact appearance cannot enlarge a schedule row');
  }
  assert.ok(current.some((r,i)=>r.clock.size<before[i].clock.size||r.clock.line<before[i].clock.line)||before.every(r=>r.clock.appearance==='compact'));
  console.log('DATE_TIME_COMPACT_CLOCK_TIMELINE_AND_FACT_KEEP_ROLE_AND_COPY_OK',JSON.stringify({before,current}));
  await p.click('#inspector-open-date-time-styles');
  await p.waitForSelector('#date-time-variants [data-date-time-variant=compact]',{visible:true});
  assert.deepEqual(await p.$$eval('#date-time-variants [data-date-time-variant] h3',labels=>labels.map(e=>e.textContent)),['Обычный','Пятно','Компактный']);
  console.log('DATE_TIME_EDITOR_CATALOG_OK');
}finally{await browser.close()}

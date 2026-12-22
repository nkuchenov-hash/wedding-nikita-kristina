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
let readAppliedState=async()=>({});
const inspect=async(p,selector,variant,pseudo=null,min=1)=>{
  const applied=await readAppliedState(p);
  return p.evaluate(({selector,variant,pseudo,min,applied})=>{
  const deployedChoices=applied.dateTimeVariants||{};
  if(Number.isInteger(applied.revision)&&Number(document.documentElement.dataset.wDesignRevision)!==applied.revision)
    throw Error('A newer saved revision changed during the date appearance audit; rerun the read-only check.');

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
    const effective=variant==='spot'&&shared&&deployedChoices[shared.id]==='plain'?'plain':variant;
    if(effective==='spot'){
      const fg=luminance(cs.color),background=luminance(paint.backgroundColor);
      const contrast=(Math.max(fg,background)+.05)/(Math.min(fg,background)+.05);
      if(actual!=='spot'||paint.borderRadius!==contract||paint.backgroundColor!==bg||contrast<4.5||r.left<-.5||r.right>innerWidth+.5)
        throw new Error(JSON.stringify({selector,actual,contract,gotRadius:paint.borderRadius,bg,gotBg:paint.backgroundColor,contrast,x:r.x,w:r.width}));
    }else if(actual==='spot'||paint.backgroundColor===bg||variant==='spot'&&actual!=='plain')throw new Error(selector+' missed the saved/plain variant');
    return n.textContent.trim();
  });
},{selector,variant,pseudo,min,applied});
};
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
  // Attach content expectations to the revision this exact page loaded. A
  // user save is not a regression in typography and must not be overwritten.
  const appliedStates=new Map();
  if(canonical)p.on('response',async response=>{
    const url=new URL(response.url());
    if(url.origin!==new URL(base).origin||!url.pathname.endsWith('/design-state.php')||!response.ok())return;
    try{const {state}=await response.json();if(Number.isInteger(state?.revision))appliedStates.set(state.revision,state)}catch{}
  });
  readAppliedState=async(page,expectedRevision)=>{
    if(!canonical)return {};
    const revision=expectedRevision??await page.evaluate(()=>Number(document.documentElement.dataset.wDesignRevision??
      document.getElementById('desktop')?.contentDocument?.documentElement?.dataset.wDesignRevision));
    for(let i=0;i<80;i++){
      if(appliedStates.has(revision))return appliedStates.get(revision);
      await new Promise(resolve=>setTimeout(resolve,25));
    }
    throw Error('No observed public design state for applied revision '+revision);
  };
  const expectClock=async(selector,factory)=>{
    const seen=await p.$eval(selector,node=>({
      source:window.weddingCopySource(node),text:node.textContent.trim(),
      parts:window.getWeddingTextFragments(node),revision:Number(document.documentElement.dataset.wDesignRevision)
    }));
    assert.equal(seen.source,factory,'The factory source of '+selector+' must remain identifiable');
    assert.ok(seen.parts.length>0,selector+' must expose its exact saved-copy identity');
    const state=await readAppliedState(p,seen.revision);
    const expected=seen.parts.map(({key,source})=>{
      const saved=state.textContent?.[key];
      return saved?.source===source?saved.value:source;
    }).join('').trim();
    assert.equal(seen.text,expected,'The displayed time must match the applied saved copy, or its factory fallback: '+selector);
  };
  for(const [width,height] of [[320,660],[390,844],[1366,920]]){
    await p.setViewport({width,height,deviceScaleFactor:1,isMobile:width<701,hasTouch:width<701});
    for(const lang of ['ru','en']){
      await open(p,'/?lang='+lang,'.welcome-date');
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
        assert.equal(fixtureInviteRequests,0,'synthetic preview must not contact the invitation backend');
      }finally{fixtureActive=false;}
      for(const day of ['17','18','19','20']){
        await open(p,`/program.html?day=${day}&lang=${lang}`,'.programme-description .pd-date');
        const selectors='.programme-tabs button';
        assert.equal(await p.$eval(selectors+'[aria-selected=true]',b=>b.dataset.day),day);
        await inspect(p,selectors+'[aria-selected=true]','spot');
        await inspect(p,selectors+'[aria-selected=false]','plain',null,3);
        await inspect(p,'.programme-description .pd-date','spot');
        if(width===320&&day==='17'){
          // Apply the largest date type to all four controls on an actual page.
          await p.evaluate(()=>window.previewWeddingDateTypes({'programme.selected-day':'date-large'}));
          await p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
          const bounds=selector=>p.$$eval(selector,buttons=>buttons.map((e,i)=>{
            const r=e.getBoundingClientRect(),next=buttons[i+1]?.getBoundingClientRect();
            const rr=new Range();rr.selectNodeContents(e);
            const glyphs=[...rr.getClientRects()].map(g=>g.toJSON()),style=getComputedStyle(e);
            return {text:e.textContent,type:e.dataset.wDateType,rect:r.toJSON(),glyphs,size:style.fontSize,leading:style.lineHeight,
              fits:e.dataset.wDateType==='date-large'&&r.height>=43.9&&(!next||r.right<=next.left+.5)&&r.right<=innerWidth+.5&&
              glyphs.length>0&&glyphs.every(g=>g.left>=r.left+.5&&g.right<=r.right-.5&&g.top>=r.top-1&&g.bottom<=r.bottom+1)};
          }));
          const cover=await bounds('.hero .programme-tabs button');
          assert.ok(cover.length===4&&cover.every(t=>t.fits),'largest cover tabs at 320px: '+JSON.stringify(cover));
          await p.evaluate(()=>scrollTo({top:document.querySelector('.hero').getBoundingClientRect().bottom+scrollY+180,behavior:'instant'}));
          await p.waitForSelector('.pd-sticky-tabs button[aria-pressed=true]',{visible:true});
          const sticky=await bounds('.pd-sticky-tabs button');
          assert.ok(sticky.length===4&&sticky.every(t=>t.fits),'largest sticky tabs at 320px: '+JSON.stringify(sticky));
          await p.evaluate(()=>{window.previewWeddingDateTypes(null);scrollTo({top:0,behavior:'instant'})});
        }
        if(day==='17'||day==='20'){
          await inspect(p,'.pd-fact-clock','spot');
          await expectClock('.pd-fact-clock',day==='17'?'14:00':'16:00–23:00');
        }else await inspect(p,'.pd-fact-time','plain');
        if(day==='17')await expectClock('.pd-steps time[data-date-time-kind=clock]','~13:00');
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
  if(canonical)await p.waitForFunction(()=>{
    const docs=['desktop','mobile'].map(id=>document.getElementById(id)?.contentDocument);
    const revisions=docs.map(d=>d?.documentElement?.dataset.wDesignRevision);
    return revisions[0]!==undefined&&revisions[0]===revisions[1]&&docs.every(d=>d?.querySelector('.programme-tabs [aria-selected=true]')?.dataset.day==='17');
  });
  await p.waitForFunction(choices=>['desktop','mobile'].every(id=>{
    const f=document.getElementById(id),d=f?.contentDocument,w=f?.contentWindow;
    const date=d?.querySelector('.programme-description .pd-date'),clock=d?.querySelector('.pd-fact-clock');
    const active=d?.querySelector('.programme-tabs [aria-selected=true]');
    return date&&clock&&active?.dataset.day==='17'&&[date,clock,active].every(e=>{const role=w.weddingDateTimeScope?.(e);return role&&w.getComputedStyle(e).getPropertyValue('--w-date-time-variant').trim()===(choices[role.id]||role.defaultVariant)});
  }),{},(await readAppliedState(p)).dateTimeVariants||{});
  const typeMetrics=()=>p.evaluate(()=>['desktop','mobile'].map(id=>{
    const f=document.getElementById(id),d=f.contentDocument,w=f.contentWindow;
    const read=n=>{const c=w.getComputedStyle(n);return {size:parseFloat(c.fontSize),line:parseFloat(c.lineHeight),role:n.dataset.wType,dateRole:n.dataset.wDateType||null,
      family:c.fontFamily,weight:c.fontWeight,style:c.fontStyle,letter:c.letterSpacing,appearance:c.getPropertyValue('--w-date-time-variant').trim(),paint:c.backgroundColor,text:n.textContent.trim()}};
    const tile=d.querySelector('.pd-steps li'),clock=tile.querySelector('time[data-date-time-kind=clock]');
    const tokens=w.getComputedStyle(d.documentElement);
    const expected=Object.fromEntries(['font-size','line-height','font-family','font-weight','font-style'].map(k=>[k,tokens.getPropertyValue('--w-type-date-small-'+k).trim()]));
    return {fact:read(d.querySelector('.pd-fact-clock')),clock:read(clock),date:read(d.querySelector('.pd-date')),expected,row:tile.getBoundingClientRect().height};
  }));
  const before=await typeMetrics();
  await p.evaluate(()=>document.getElementById('mobile').contentDocument.querySelector('.pd-steps time[data-date-time-kind=clock]').click());
  await p.waitForSelector('[data-date-time-role="programme.clock"] #inspector-date-type',{visible:true});
  assert.deepEqual(await p.$eval('#inspector-date-type',e=>[...e.options].map(n=>n.value)),['','date-large','date-medium','date-small']);
  await p.select('#inspector-date-type','date-small');
  const current=await typeMetrics();
  for(const [i,result] of current.entries()){
    const type=result.expected,size=parseFloat(type['font-size']);
    assert.deepEqual(result.date,before[i].date,'Changing clock typography cannot change the date above the heading');
    for(const target of ['fact','clock']){
      assert.equal(result[target].dateRole,'date-small');
      assert.equal(result[target].role,before[i][target].role);
      assert.equal(result[target].text,before[i][target].text);
      assert.equal(result[target].appearance,before[i][target].appearance);
      assert.equal(result[target].paint,before[i][target].paint);
      assert.equal(result[target].size,size);
      assert.equal(result[target].family.replace(/['"\s]/g,''),type['font-family'].replace(/['"\s]/g,''));
      assert.equal(result[target].weight,type['font-weight']);
      assert.equal(result[target].style,type['font-style']);
      assert.ok(Math.abs(result[target].line-size*parseFloat(type['line-height']))<.15);
    }
    if(!canonical)assert.ok(result.row<=before[i].row+1,'small shared typography must not enlarge the factory schedule row');
  }
  console.log('DATE_TYPOGRAPHY_ACTUAL_CLOCK_TIMELINE_AND_FACT_KEEP_APPEARANCE_AND_COPY_OK',JSON.stringify({before,current}));
  await p.click('#inspector-open-date-types');
  await p.waitForSelector('#date-time-typography #style-date-small .catalog-fields',{visible:true});
  assert.deepEqual(await p.$$eval('#date-time-typography .type-card h3',rows=>rows.map(e=>e.textContent.split(' · ')[0])),['Крупный','Средний','Мелкий']);
  assert.deepEqual(await p.$$eval('#style-date-small [data-property]',inputs=>inputs.map(e=>e.dataset.property)),['font-family','font-size','font-weight','font-style','line-height','letter-spacing']);
  await p.waitForSelector('#date-time-variants [data-date-time-variant=spot]',{visible:true});
  assert.deepEqual(await p.$$eval('#date-time-variants [data-date-time-variant] h3',labels=>labels.map(e=>e.textContent)),['Обычный','Пятно']);
  console.log('DATE_TIME_EDITOR_CATALOG_OK');
}finally{await browser.close()}

import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync,existsSync,mkdtempSync,mkdirSync,rmSync,copyFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import puppeteer from 'puppeteer-core';
const root=process.env.PAGE_ROOT, base=process.env.BASE_URL;
const liveOnly=process.env.LIVE_ONLY==='1';
const pages=JSON.parse(readFileSync(join(root,'site-pages.json'),'utf8'));
const manifest=JSON.parse(readFileSync(join(root,'components.json'),'utf8'));
const fixture='__design-system-acceptance.html';
if(!liveOnly){
const source=process.env.GITHUB_WORKSPACE||fileURLToPath(new URL('../',import.meta.url));
const stageScript=join(source,'design-system','stage-pages.py');
const scratch=mkdtempSync(join(tmpdir(),'wedding-stage-qa-'));
const staged=join(scratch,'staged');
const sourcePages=join(scratch,'mvp-site','pages');
const shell=(title,body='')=>`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head><body>${body}</body></html>`;
try {
 mkdirSync(staged);mkdirSync(sourcePages,{recursive:true});
 for(const name of ['index.html','program.html','day-17.html','petersburg-guide.html'])writeFileSync(join(staged,name),shell(name));
 writeFileSync(join(staged,'components.json'),JSON.stringify(manifest));
 writeFileSync(join(sourcePages,fixture),shell('New guest page acceptance','<main><section><h2>New page section</h2><p>No page-specific design code.</p><div data-ui="card"><a data-ui="button" href="#sample">Shared action</a><label>Shared field<input data-ui="field" placeholder="Sample"></label></div></section><section><h2>Another section</h2><p>Inherits the system.</p></section></main>'));
 for(const phase of ['discover','bind'])execFileSync('python3',[stageScript,staged,phase],{cwd:scratch});
 const entry=JSON.parse(readFileSync(join(staged,'site-pages.json'),'utf8')).find(p=>p.file===fixture);
 assert.equal(entry?.kind,'standard','new guest URL must be discovered automatically');
 assert.ok(JSON.parse(readFileSync(join(staged,'components.json'),'utf8')).sitePages.some(p=>p.file===fixture),'new guest URL must be listed for the editor');
 const html=readFileSync(join(staged,fixture),'utf8');
 for(const asset of ['fonts/fonts.css','typography-global.css','typography-bindings.js','navigation-shared.css'])assert.ok(html.includes(asset),`new guest URL lacks ${asset}`);
 copyFileSync(join(staged,fixture),join(root,fixture));
 // A private stylesheet on a future page must fail the same staging entry point.
 writeFileSync(join(sourcePages,'bad-local-style.html'),shell('Rejected custom theme','<main style="font-size:7px">Forbidden</main>'));
 unlinkSync(join(staged,fixture));
 execFileSync('python3',[stageScript,staged,'discover'],{cwd:scratch});
 assert.throws(()=>execFileSync('python3',[stageScript,staged,'bind'],{cwd:scratch,stdio:'pipe'}), /inline styles are not allowed/);
} finally {rmSync(scratch,{force:true,recursive:true})}
}
const fontKey=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
async function verifyPaintedFonts(p,label){
 const targets=await p.evaluate(()=>{
  let index=0;
  return [...document.querySelectorAll('[data-w-type],[data-w-date-type]')].flatMap(e=>{
   const css=getComputedStyle(e),family=css.fontFamily.split(',')[0].replace(/["']/g,'').trim();
   if(!e.getClientRects().length||css.visibility!=='visible'||!/^(?:Cormorant Garamond|Great Vibes|Literata)$/i.test(family)||![...e.childNodes].some(n=>n.nodeType===3&&/\p{L}/u.test(n.nodeValue)))return [];
   const id=e.dataset.wQaGlyph='g'+(++index);
   return [{id,family,role:e.dataset.wDateType||e.dataset.wType}];
  });
 });
 const session=await p.createCDPSession();
 try {
  await session.send('DOM.enable');await session.send('CSS.enable');
  const {root}=await session.send('DOM.getDocument',{depth:0});
  let mixed=0;
  for(let i=0;i<targets.length;i+=16)await Promise.all(targets.slice(i,i+16).map(async target=>{
   const {nodeId}=await session.send('DOM.querySelector',{nodeId:root.nodeId,selector:`[data-w-qa-glyph="${target.id}"]`});
   assert.ok(nodeId,`${label}: disappeared font target ${target.role}`);
   const {fonts}=await session.send('CSS.getPlatformFontsForNode',{nodeId});
   const wanted=fontKey(target.family);
   const actual=fonts.filter(f=>f.glyphCount>0);
   const preferred=f=>[f.familyName,f.postScriptName||''].some(name=>fontKey(name).startsWith(wanted));
   assert.ok(actual.some(f=>f.isCustomFont&&preferred(f)),`${label}: CSS specified ${target.family} for ${target.role}, browser rendered ${JSON.stringify(actual)}`);
   if(actual.some(f=>!preferred(f)))mixed++;
  }));
  console.log('PLATFORM_FONT_CHECK',label,JSON.stringify({targets:targets.length,mixed}));
  assert.equal(mixed,0,`${label}: a checked web-font element paints with a fallback font`);
 } finally {
  await session.detach();
  await p.evaluate(()=>document.querySelectorAll('[data-w-qa-glyph]').forEach(e=>delete e.dataset.wQaGlyph));
 }
}
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(path=>path&&existsSync(path));
const b=await puppeteer.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 const routes=[...pages.map(p=>({file:p.file,query:p.file==='petersburg-guide.html'?'lang=en':'lang=ru'})),...['17','18','19','20'].map(day=>({file:'program.html',query:'lang=ru&day='+day})),{file:'index.html',query:'lang=ru#rsvp'},...(liveOnly?[]:[{file:fixture,query:''}])];
 const distributedFamilies=new Map();
 for(const width of [320,390,1366]){
  const p=await b.newPage();await p.setViewport({width,height:844,deviceScaleFactor:1});
  for(const r of routes){
   // Observe exactly the public design response this page applied, rather
   // than assuming that a successfully published page has factory defaults.
   const liveResponse=liveOnly?p.waitForResponse(response=>new URL(response.url()).pathname.endsWith('/design-state.php')&&response.ok(),{timeout:20000}):null;
   await p.goto(base+'/'+r.file+'?'+r.query,{waitUntil:'domcontentloaded'});
   const liveState=liveOnly?(await (await liveResponse).json()).state:null;
   if(liveOnly){
    assert.ok(Number.isInteger(liveState?.revision),'Expected a public design revision');
    await p.waitForFunction(rev=>document.documentElement.dataset.wDesignRevision===String(rev),{timeout:20000},liveState.revision);
   }
   await p.waitForFunction(()=>document.documentElement.dataset.wTypographyReady==='true'&&(!document.querySelector('.wedding-boot')||document.documentElement.dataset.weddingBoot==='ready'),{timeout:20000});
   if(r.file==='program.html'||r.file==='day-17.html')await p.waitForSelector('.programme-detail .pd-section',{visible:true,timeout:20000});
   await p.evaluate(()=>document.fonts.ready);
   // The pre-activation /mvp guest alias redirects to the previous canonical site.
   // Assert new card geometry in the local build and after canonical activation.
   if(r.file==='index.html'&&(!liveOnly||new URL(base).pathname.replace(/\/$/,'')==='')){
    const locations=await p.$$eval('.program .day-copy small',nodes=>nodes.map(el=>{
     const icon=el.querySelector('svg').getBoundingClientRect();
     const label=el.querySelector('span:not([aria-hidden])');
     const text=label.getBoundingClientRect();
     const firstLine=parseFloat(getComputedStyle(label).lineHeight);
     return {name:label.textContent,offset:icon.top+icon.height/2-text.top-firstLine/2};
    }));
    const spacing=await p.$eval('.welcome',(section,state)=>{
     const css=getComputedStyle(section);
     const shared=window.weddingSpacingScope?.(section)?.key,legacy=window.weddingElementIdentity?.(section);
     const map=state?.spacingAssignments||{};
     const migration=window.weddingVisualMigrations?.spacing?.[shared];
     const changes={...(migration===legacy?map[migration]:{}),...map[shared]};
     const active=changes['padding-top']||'welcome-top';
     return {binding:css.getPropertyValue('--w-bound-padding-top').trim(),value:css.paddingTop,
      expected:css.getPropertyValue('--w-space-'+active).trim(),fallback:css.getPropertyValue('--w-space-welcome-top').trim(),
      bottom:css.getPropertyValue('--w-bound-padding-bottom').trim()};
    },liveState);
    assert.equal(spacing.binding,'welcome-top','welcome has its own shared adaptive top token');
    assert.equal(spacing.bottom,'section','bottom retains the ordinary section spacing');
    assert.equal(spacing.value,spacing.expected);
    const device=width<=700?'mobile':'desktop';
    assert.equal(spacing.fallback,liveState?.changes?.['space.welcome-top']?.[device]?.value||(device==='mobile'?'24px':'80px'));
    assert.equal(locations.length,4,'The homepage must retain four day locations');
    assert.ok(locations.every(x=>Math.abs(x.offset)<=0.5),`Location pin must center on the first line at ${width}px: ${JSON.stringify(locations)}`);
   }
   await verifyPaintedFonts(p,`${width} ${r.file}?${r.query}`);
   const report=await p.evaluate(({roles,dateRoles,nav,headingRoles,liveState})=>{
    const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
    const sections=[...document.querySelectorAll('[data-w-layout~=section]')].filter(visible);
    const spacingProps=['margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left','row-gap','column-gap'];
    const assignments=liveState?.spacingAssignments||{};
    const exclusions='svg,script,style,iframe,canvas,template,.material-symbols-rounded,.material-symbols-outlined,.material-icons,.pd-transport-icon,.pd-fact-icon,[aria-hidden="true"]';
    const spacingErrors=[];
    const visibleBody=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&!e.closest(exclusions));
    const spacingTargets=[];
    const sectionSet=new Set(sections);
    for(const e of visibleBody){
     const key=window.weddingSpacingScope?.(e)?.key;
     const legacyKey=window.weddingElementIdentity?.(e);
     const old=window.weddingVisualMigrations?.spacing?.[key];
     const expected={...(old===legacyKey?assignments[old]:{}),...assignments[key]};
     const targets=sectionSet.has(e)?['padding-top','padding-bottom']:[];
     for(const prop of spacingProps){
      const assigned=Object.hasOwn(expected,prop)?expected[prop]:null;
      const attr=e.getAttribute('data-w-space-'+prop);
      if(attr!==assigned)spacingErrors.push({key,legacyKey,prop,expected:assigned,actual:attr});
      if(typeof assigned==='string'&&!targets.includes(prop))targets.push(prop);
     }
     if(targets.length)spacingTargets.push({e,key,expected,targets});
    }
    const token=()=>getComputedStyle(document.documentElement).getPropertyValue('--w-space-section').trim();
    const read=()=>spacingTargets.flatMap(({e,key,expected,targets})=>{
      const c=getComputedStyle(e);
      return targets.map(prop=>{
       const role=expected[prop]||c.getPropertyValue('--w-bound-'+prop).trim()||'section';
       const wanted=c.getPropertyValue('--w-space-'+role).trim(),actual=c.getPropertyValue(prop);
       return {key,prop,role,wanted,actual};
      });
    });
    const beforeValues=read();
    const probe=document.createElement('style');
    // Match Cascade Layer precedence even when a live revision already edits
    // this global token with !important.
    probe.textContent='@layer weddingVisualDraft{:root{--w-space-section:93px!important}}';document.head.append(probe);
    const probedToken=token(),afterValues=read();probe.remove();
    for(const [stage,values] of [['baseline',beforeValues],['probe',afterValues]])
      for(const row of values)if(!row.wanted||row.actual!==row.wanted)spacingErrors.push({...row,stage});
    const sectionProbe=afterValues.filter(row=>row.role==='section').length;
    const type=[...document.querySelectorAll('[data-w-type]')].filter(visible);
    const h0Roots=type.filter(e=>e.dataset.wType==='h0'&&!e.parentElement?.closest('[data-w-type=h0]'));
    if(h0Roots.some(e=>!e.matches('html:not(.programme-view) .hero .hero-text h1'))||h0Roots.length>1)throw Error('H0 reserved for homepage hero title');
    const errors=type.flatMap(e=>{const c=getComputedStyle(e),dateRole=e.dataset.wDateType,role=dateRole||e.dataset.wType;if(!(dateRole?dateRoles:roles).includes(role))return [role];if(dateRole){const scope=window.weddingDateTimeScope?.(e);if(!scope||liveState?.dateTimeTypographyRoles?.[scope.id]!==dateRole)return [{dateRole,slot:scope?.id,reason:'Date typography must equal saved shared slot'}];}const token=parseFloat(c.getPropertyValue('--w-type-'+role+'-font-size')),scale=1;const tab=e.matches('.programme-tabs button,.pd-sticky-tabs button'),tabLimit=innerWidth<=700?Math.max(18,Math.min(innerWidth*.05,28)):Infinity;const expected=dateRole?tab?Math.max(parseFloat(c.getPropertyValue('--w-type-nav')),Math.min(token,tabLimit)):token:innerWidth<=700&&e.matches(nav.bottomCaptionSelector)?nav.bottomCaptionValue:innerWidth>700&&nav.desktopHeaderSelector&&e.matches(nav.desktopHeaderSelector)?Math.max(nav.desktopHeaderMin,Math.min(nav.desktopHeaderMax,innerWidth*nav.desktopHeaderFluidVw/100)):innerWidth<=700&&e.matches(nav.compactSelector)?nav.compactValue:e.matches(nav.selector)?Math.max(nav.value,parseFloat(c.getPropertyValue('--w-type-button-font-size'))*scale):token*scale;const failures=[];if(!Number.isFinite(expected)||Math.abs(expected-parseFloat(c.fontSize))>=.1)failures.push({property:'font-size',expected,actual:c.fontSize});const probe=document.createElement('span');probe.style.cssText='position:absolute;visibility:hidden;';for(const prop of ['font-family','font-weight','font-style','line-height','letter-spacing'])probe.style.setProperty(prop,c.getPropertyValue('--w-type-'+role+'-'+prop).trim());probe.style.fontSize=c.fontSize;document.body.append(probe);const reference=getComputedStyle(probe);for(const prop of ['font-family','font-weight','font-style','line-height','letter-spacing']){const actual=c.getPropertyValue(prop),wanted=reference.getPropertyValue(prop);if(actual!==wanted)failures.push({property:prop,expected:wanted,actual});}probe.remove();return failures.map(f=>({...f,role,selector:e.className?.toString().slice(0,100)}))});
    const owning=[...document.querySelectorAll('body *')].filter(e=>visible(e)&&!e.closest(exclusions)&&([...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim())||e.matches('input[placeholder],textarea[placeholder]')));
    const unbound=owning.filter(e=>!roles.includes(e.dataset.wType)&&!dateRoles.includes(e.dataset.wDateType)).map(e=>[e.tagName,e.id,String(e.className)]);
    const samples=[...document.querySelectorAll('[data-ui]')].map(e=>{
      const c=getComputedStyle(e),cs=e.dataset.ui;return [cs,c.backgroundColor,c.borderRadius,cs==='card'?null:c.minHeight];
    });
    const headings=[...document.querySelectorAll('[data-w-heading-key]')];
    const roleKeys=headings.map(e=>e.dataset.wHeadingKey);
    const liveHeadings=liveState?.headingRoles||{},liveSlots=liveState?.componentHeadingRoles||{};
    const roleOverride=v=>v!=='h0'&&roles.includes(v)?v:null;
    const migration=window.weddingVisualMigrations?.heading||{};
    // The scope resolver identifies the registered slot; the audit reads the
    // authoritative public choices independently from the DOM's applied role.
    const expectedHeading=(e,elementDefault=e.dataset.wHeadingDefault)=>{
      const scope=window.weddingComponentTypographyScope?.(e);
      const slotKey=scope&&[scope.id,scope.legacyId].find(id=>id&&Object.hasOwn(liveSlots,id));
      if(slotKey)return roleOverride(liveSlots[slotKey])||scope.defaultRole;
      const migrated=scope&&migration[scope.id]?.find(k=>k===e.dataset.wHeadingKey&&Object.hasOwn(liveHeadings,k));
      const safe=window.weddingRepeatedVisual?.(e)?null:roleOverride(migrated?liveHeadings[migrated]:headingRoles[e.dataset.wHeadingKey]);
      return safe||elementDefault;
    };
    const headingErrors=headings.flatMap(e=>{
      const expected=expectedHeading(e),actual=e.dataset.wType;
      return actual===expected?[]:[{key:e.dataset.wHeadingKey,expected,actual}];
    });
    const dates=[...document.querySelectorAll('.day-copy h3')].filter(visible).map(e=>({role:e.dataset.wType,expected:expectedHeading(e,'h4'),font:getComputedStyle(e).fontFamily}));
    // Structural discovery: a container must group at least two meaningful
    // children. Navigation lists and plain one-text-node list bullets are not cards.
    const semanticFamilies=[
      ['day-card','.day-shell'],['timeline-row','.pd-steps>li'],['facts','.pd-fact'],
      ['programme-activity','.pd-activity'],['programme-info','.pd-item:not(.pd-activity)'],
      ['programme-transport','.pd-transport-card'],['programme-photo','.pd-photo'],
      ['guide-card','.guide-card'],['guide-extra','.guide-extra'],
      ['guest-day','#guest-rsvp .guest-schedule-row'],['generic-card','[data-ui="card"]']
    ];
    const repeatedFamilies=Object.fromEntries(semanticFamilies.map(([id,q])=>[id,[...document.querySelectorAll(q)].filter(visible).length]));
    const orphanedFamilies=semanticFamilies.flatMap(([id,q])=>[...document.querySelectorAll(q)].filter(e=>visible(e)&&!window.weddingRepeatedVisual?.(e)).map(e=>[id,e.className]));
    const candidateSelector='main article,main li,main div[class],main section[class],section article,section li,section div[class],section section[class],[data-component-family]';
    function discoverCompounds(){
     const compound=new Map();
     for(const node of document.querySelectorAll(candidateSelector)){
      if(!visible(node)||node.closest('nav,footer,header,form,dialog,[hidden],[aria-hidden=true]')||window.weddingRepeatedVisual?.(node))continue;
      const scope=window.weddingSpacingScope?.(node)?.key;
      if(scope&&(/\.layout\.\d+$/.test(scope)||scope.startsWith('component.generic.block.')))continue;
      const childTags=[...node.children].filter(x=>x.textContent.trim()||x.matches('img,figure,time')).map(x=>x.localName);
      if(childTags.length<2||!childTags.some(t=>/^h[1-6]$|^(time|img|figure)$/.test(t)))continue;
      const family=node.getAttribute('data-component-family')||[node.localName,[...node.classList].filter(x=>!x.startsWith('is-')).sort().join('.'),childTags.join('/')].join(':');
      compound.set(family,(compound.get(family)||0)+1);
     }
     return compound;
    }
    const compound=discoverCompounds();
    let syntheticRepeatAudit=null;
    if(location.pathname.endsWith('/__design-system-acceptance.html')){
     const sample=document.createElement('section');
     sample.innerHTML='<div class="qa-authored-card"><h2>Title</h2><p>Text</p></div>'.repeat(3);
     document.querySelector('main').append(sample);
     syntheticRepeatAudit=discoverCompounds().get('div:qa-authored-card:h2/p')||0;
     sample.remove();
    }
    const unregisteredRepeaters=[...compound].filter(([,n])=>n>=3);
    return {repeatedFamilies,orphanedFamilies,unregisteredRepeaters,syntheticRepeatAudit,compoundCandidates:[...compound],sections:sections.length,spacingChecked:beforeValues.length,sectionProbe,probedToken,spacingErrors,typed:type.length,ownedText:owning.length,unbound,errors,samples,dates,headingErrors,duplicateHeadingKeys:roleKeys.length-new Set(roleKeys).size,overflow:document.documentElement.scrollWidth>innerWidth+1};
   },{roles:manifest.typography.map(x=>x.id),dateRoles:(manifest.dateTime.typography||[]).map(x=>x.id),nav:manifest.navigationMinimum,headingRoles:manifest.headingRoles||{},liveState});
   console.log('CANONICAL_PAGE',width,r.file,r.query,JSON.stringify(report));
   assert.ok(report.sections>0&&report.typed>0,JSON.stringify(report));
   assert.ok(report.spacingChecked>=report.sections*2,JSON.stringify(report));
   assert.deepEqual(report.spacingErrors,[],JSON.stringify(report));
   assert.equal(report.probedToken,'93px');
   if(!liveOnly)assert.ok(report.sectionProbe>0,'predeployment fixtures must exercise shared section padding');
   assert.deepEqual(report.errors,[],JSON.stringify(report));
   assert.deepEqual(report.unbound,[],JSON.stringify(report));
   assert.deepEqual(report.orphanedFamilies,[],JSON.stringify(report));
   assert.deepEqual(report.unregisteredRepeaters,[],JSON.stringify(report));
   if(width===390&&r.file!==fixture){
    const route=r.file==='day-17.html'?'program.html?day=17':r.file==='program.html'?'program.html?day='+(/[?&]day=(17|18|19|20)/.exec('?'+r.query)?.[1]||'20'):r.file;
    for(const [family,count] of report.compoundCandidates){
      if(family.includes('::'))continue; // no authored class/id: not a cross-route identifier
      const routesOfFamily=distributedFamilies.get(family)||new Map();routesOfFamily.set(route,Math.max(routesOfFamily.get(route)||0,count));distributedFamilies.set(family,routesOfFamily);
    }
   }
   assert.deepEqual(report.headingErrors,[],JSON.stringify(report));
   assert.equal(report.duplicateHeadingKeys,0,JSON.stringify(report));
   assert.ok(report.dates.every(x=>x.role===x.expected),JSON.stringify(report.dates));
   if(r.file===fixture){
    assert.equal(report.syntheticRepeatAudit,3,'Three authored div groups must be detected');
    assert.deepEqual(report.samples,[
      ['card','rgb(255, 253, 247)','26px 26px 18px',null],
      ['button','rgb(52, 72, 47)','30px','54px'],
      ['field','rgb(255, 250, 240)','8px','44px'],
    ]);
   }
   assert.equal(report.overflow,false,JSON.stringify(report));
  }
  await p.close()
 }
 const crossRouteMissing=[...distributedFamilies].filter(([,counts])=>counts.size>=2&&[...counts.values()].reduce((a,b)=>a+b,0)>=3).map(([id,counts])=>[id,[...counts]]);
 assert.deepEqual(crossRouteMissing,[],'Unregistered repeated groups shared across canonical routes');
}finally{await b.close();if(!liveOnly)unlinkSync(join(root,fixture))}

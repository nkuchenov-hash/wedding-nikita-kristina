import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';
const root=process.env.PAGE_ROOT, base=process.env.BASE_URL;
const pages=JSON.parse(readFileSync(join(root,'site-pages.json'),'utf8'));
const manifest=JSON.parse(readFileSync(join(root,'components.json'),'utf8'));
const fixture='__design-system-acceptance.html';
writeFileSync(join(root,fixture),'<!doctype html><html lang="en" data-w-page-kind="standard"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>New guest page acceptance</title><link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="typography-global.css"><script defer src="typography-bindings.js"></script></head><body><main><section><h2>New page section</h2><p>No page-specific design code.</p></section><section><h2>Another section</h2><p>Inherits the system.</p></section></main></body></html>');
const chrome=['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(existsSync);
const b=await puppeteer.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
try {
 const routes=[...pages.map(p=>({file:p.file,query:p.file==='petersburg-guide.html'?'lang=en':'lang=ru'})),...['17','18','19','20'].map(day=>({file:'program.html',query:'lang=ru&day='+day})),{file:fixture,query:''}];
 for(const width of [390,1366]){
  const p=await b.newPage();await p.setViewport({width,height:844,deviceScaleFactor:1});
  for(const r of routes){
   await p.goto(base+'/'+r.file+'?'+r.query,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.documentElement.dataset.wTypographyReady==='true'&&(!document.querySelector('.wedding-boot')||document.documentElement.dataset.weddingBoot==='ready'),{timeout:20000});
   if(r.file==='program.html'||r.file==='day-17.html')await p.waitForSelector('.programme-detail .pd-section',{visible:true,timeout:20000});
   await p.evaluate(()=>document.fonts.ready);
   const report=await p.evaluate(({roles,nav,modifiers})=>{
    const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible'&&getComputedStyle(e).display!=='none';
    const sections=[...document.querySelectorAll('[data-w-layout~=section]')].filter(visible);
    const token=()=>getComputedStyle(document.documentElement).getPropertyValue('--w-space-section').trim();
    const read=()=>sections.map(e=>{const c=getComputedStyle(e);return [c.paddingTop,c.paddingBottom]});
    const before={token:token(),values:read()};
    const probe=document.createElement('style');probe.textContent=':root{--w-space-section:93px!important}';document.head.append(probe);
    const after={token:token(),values:read()};probe.remove();
    const type=[...document.querySelectorAll('[data-w-type]')].filter(visible);
    const errors=type.flatMap(e=>{const c=getComputedStyle(e),role=e.dataset.wType;if(!roles.includes(role))return [role];const token=parseFloat(c.getPropertyValue('--w-type-'+role+'-font-size')),scale=parseFloat(c.getPropertyValue('--w-layout-font-scale'))||1;const expected=innerWidth<=700&&e.matches(nav.compactSelector)?nav.compactValue:e.matches(nav.selector)?Math.max(nav.value,parseFloat(c.getPropertyValue('--w-type-button-font-size'))*scale):token*scale;const failures=[];if(!Number.isFinite(expected)||Math.abs(expected-parseFloat(c.fontSize))>=.1)failures.push({property:'font-size',expected,actual:c.fontSize});const probe=document.createElement('span');probe.style.cssText='position:absolute;visibility:hidden;';for(const prop of ['font-family','font-weight','font-style','line-height','letter-spacing'])probe.style.setProperty(prop,c.getPropertyValue('--w-type-'+role+'-'+prop).trim());probe.style.fontSize=c.fontSize;for(const mod of modifiers)if(e.classList.contains(mod.class))for(const [prop,value] of Object.entries(mod.properties))probe.style.setProperty(prop,value);if(e.matches('.welcome-before strong[data-w-type]'))probe.style.fontWeight='700';document.body.append(probe);const reference=getComputedStyle(probe);for(const prop of ['font-family','font-weight','font-style','line-height','letter-spacing']){const actual=c.getPropertyValue(prop),wanted=reference.getPropertyValue(prop);if(actual!==wanted)failures.push({property:prop,expected:wanted,actual});}probe.remove();return failures.map(f=>({...f,role,selector:e.className?.toString().slice(0,100)}))});
    return {sections:sections.length,before,after,typed:type.length,errors,overflow:document.documentElement.scrollWidth>innerWidth+1};
   },{roles:manifest.typography.map(x=>x.id),nav:manifest.navigationMinimum,modifiers:manifest.typographyModifiers||[]});
   console.log('CANONICAL_PAGE',width,r.file,r.query,JSON.stringify(report));
   assert.ok(report.sections>0&&report.typed>0,JSON.stringify(report));
   for(const a of [report.before,report.after])assert.ok(a.values.every(x=>x[0]===a.token&&x[1]===a.token),JSON.stringify(report));
   assert.equal(report.after.token,'93px');
   assert.deepEqual(report.errors,[],JSON.stringify(report));
   assert.equal(report.overflow,false,JSON.stringify(report));
  }
  await p.close()
 }
}finally{await b.close();unlinkSync(join(root,fixture))}

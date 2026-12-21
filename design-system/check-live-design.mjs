import assert from 'node:assert/strict';
import puppeteer from 'puppeteer-core';
import {existsSync} from 'node:fs';
const browser=await puppeteer.launch({executablePath:['/usr/bin/google-chrome','/usr/bin/chromium'].find(existsSync),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const base='https://nikitakristina.ru';
try{
 const index=await fetch(base+'/site-pages.json').then(r=>r.json());
 for(const width of [390,1366]){
  const p=await browser.newPage();await p.setViewport({width,height:900});
  for(const entry of index.filter(e=>!e.redirect)){
   await p.goto(base+'/'+entry.file+'?lang=ru&v='+Date.now(),{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.documentElement.dataset.wTypographyReady==='true'&&document.documentElement.dataset.wDesignRevision!==undefined,{timeout:45000});
   const r=await p.evaluate(()=>{
    const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible';
    const h0=[...document.querySelectorAll('[data-w-type=h0]')].filter(e=>visible(e)&&!e.parentElement?.closest('[data-w-type=h0]'));
    const selectors=['.welcome-text h2','.program>h2','.rsvp h2','.pd-main-title','.guide-hero h1','main>h1','main header h1'];
    const titles=selectors.flatMap(q=>[...document.querySelectorAll(q)].filter(visible).map(e=>[q,e.dataset.wHeadingDefault||e.dataset.wType]));
    const venue=document.querySelector('.welcome-main-day');let borders=null;if(venue){const c=getComputedStyle(venue);borders=[parseFloat(c.borderTopWidth),parseFloat(c.borderBottomWidth)]}
    return {h0:h0.map(e=>e.matches('html:not(.programme-view) .hero .hero-text h1')),titles,borders}
   });
   assert.deepEqual(r.h0,entry.file==='index.html'?[true]:[],entry.file);
   for(const [q,role] of r.titles)assert.equal(role,'h1',entry.file+' '+q);
   if(entry.file==='index.html')assert.ok(r.borders?.every(n=>n>0),JSON.stringify(r));
   console.log('LIVE_DESIGN_PAGE_OK',width,entry.file,JSON.stringify(r));
  }
  await p.close();
 }
 // Editor loads the production design revision and performs only authenticated direct saves.
 const p=await browser.newPage();await p.setViewport({width:1366,height:900});
 await p.goto(base+'/editor/index.html?check='+Date.now(),{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.documentElement.dataset.editorReady==='true',{timeout:45000});
 console.log('LIVE_EDITOR_READY');
 await p.close();
}finally{await browser.close()}

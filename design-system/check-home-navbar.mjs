// Read-only Chromium smoke on locally staged or canonical public guest routes.
import assert from 'node:assert/strict';
import {existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import puppeteer from 'puppeteer-core';

const base=process.env.BASE_URL||'https://nikitakristina.ru';
const screenshots=process.env.QA_SCREENSHOTS;
if(screenshots)mkdirSync(screenshots,{recursive:true});
const chrome=[process.env.CHROME_BIN,'/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(x=>x&&existsSync(x));
const browser=await puppeteer.launch({executablePath:chrome,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
const homes=['/?lang=ru','/index.html?lang=en','/index.html?lang=ru#guest-rsvp','/index.html?lang=ru&typographyPreview=1','/mvp/?lang=ru','/mvp/index.html?lang=en#guest-rsvp'];
const other=[['/program.html?lang=ru',1],['/program.html?day=19&lang=en',1],['/day-17.html?lang=ru',1],
  ['/photos.html?lang=ru',2],['/guests.html?lang=ru',3],['/petersburg-guide.html?lang=en',4]];
async function checkWelcomeSpacing(p,padding,regular,outer){
  // These exact values are defaults for the staged fixture. Production may
  // apply deliberate user-authored spacing, checked separately by check-pages.
  if(new URL(base).hostname!=='127.0.0.1')return;
  await p.waitForFunction(()=>document.documentElement.dataset.wTypographyReady==='true');
  const box=await p.evaluate(()=>{
    const welcome=getComputedStyle(document.querySelector('.welcome'));
    const program=getComputedStyle(document.querySelector('.program'));
    return {top:welcome.paddingTop,bottom:welcome.paddingBottom,outer:welcome.marginTop,program:program.paddingTop};
  });
  assert.deepEqual(box,{top:padding,bottom:regular,outer,program:regular});
}
try{
  const p=await browser.newPage();
  for(const [width,height] of [[320,660],[390,844],[430,844]]){
    await p.setViewport({width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true});
    for(const route of homes){
      // /mvp is only an HTTP compatibility alias on the deployed host.
      if(route.startsWith('/mvp/')&&new URL(base).hostname!=='nikitakristina.ru')continue;
      await p.goto(base+route,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>document.querySelector('.wedding-site-header button.menu')&&
        (!document.querySelector('#wedding-boot-style')||document.documentElement.dataset.weddingBoot==='ready'),{timeout:30000});
      const result=await p.evaluate(()=>{
        const menu=document.querySelector('.wedding-site-header button.menu'),cta=document.querySelector('.hero-cta');
        return {lower:document.querySelectorAll('.wedding-bottom-nav').length,
          menu:!!menu?.getClientRects().length&&getComputedStyle(menu).visibility==='visible'&&!menu.disabled,
          cta:!!cta?.getClientRects().length&&getComputedStyle(cta).visibility==='visible'};
      });
      assert.deepEqual(result,{lower:0,menu:true,cta:true},width+' '+route);
      if(!route.includes('#')){
        if(screenshots&&width===390&&route==='/?lang=ru')await p.screenshot({path:join(screenshots,'home-mobile.png')});
        const hit=await p.evaluate(()=>{
          const cta=document.querySelector('.hero-cta');
          let r=cta.getBoundingClientRect(),mid=r.top+r.height/2;
          if(mid<0||mid>=innerHeight){
            cta.scrollIntoView({block:'center',behavior:'instant'});
            r=cta.getBoundingClientRect();mid=r.top+r.height/2;
          }
          return cta.contains(document.elementFromPoint(r.left+r.width/2,mid));
        });
        assert.ok(hit,width+' '+route+': home invitation CTA receives the touch');
        if(route==='/?lang=ru'){
          await checkWelcomeSpacing(p,'24px','56px','20px');
          await p.evaluate(()=>window.scrollTo({top:500,behavior:'instant'}));
          await p.waitForSelector('.wedding-site-header.is-scrolled',{visible:true});
          const fade=await p.$eval('.wedding-site-header.is-scrolled',header=>{
            const blur=getComputedStyle(header,'::before'),tint=getComputedStyle(header,'::after');
            const css=getComputedStyle(header);
            return {blurBottom:blur.bottom,tintBottom:tint.bottom,blurMask:blur.maskImage,
              tintBackground:tint.backgroundImage,menu:getComputedStyle(header.querySelector('button.menu')).visibility,
              oldTail:css.getPropertyValue('--w-ui-header-fade-size').trim()};
          });
          assert.equal(fade.blurBottom,'-14px');
          assert.equal(fade.tintBottom,'-14px');
          assert.equal(fade.oldTail,'28px','the independent programme fade token remains unchanged');
          assert.match(fade.blurMask,/linear-gradient.*0\.26.*72%.*100%/);
          assert.match(fade.tintBackground,/linear-gradient.*0\.42.*56%.*0\.14.*77%.*0\.02.*94%.*100%/);
          assert.equal(fade.menu,'visible');
          if(screenshots&&width===390){
            await p.evaluate(()=>{const invitation=document.querySelector('.welcome-invitation .welcome-call');
              if(invitation)window.scrollBy({top:invitation.getBoundingClientRect().top-85,behavior:'instant'});});
            await p.screenshot({path:join(screenshots,'home-mobile-scrolled.png')});
          }
        }
      }
    }
    for(const [route,active] of other){
      await p.goto(base+route,{waitUntil:'domcontentloaded'});
      await p.waitForSelector('.wedding-bottom-nav a[aria-current="page"]',{visible:true,timeout:30000});
      const result=await p.$eval('.wedding-bottom-nav',bar=>({
        links:[...bar.querySelectorAll('a')].map(a=>new URL(a.href).pathname.split('/').pop()),
        active:[...bar.querySelectorAll('a')].findIndex(a=>a.getAttribute('aria-current')==='page'),
        display:getComputedStyle(bar).display
      }));
      assert.deepEqual(result,{links:['index.html','program.html','photos.html','guests.html','petersburg-guide.html'],active,display:'grid'},width+' '+route);
    }
    console.log('HOME_BOTTOM_NAV_REMOVED_OTHER_ROUTES_RETAINED',width,height);
  }
  await p.setViewport({width:1366,height:900,deviceScaleFactor:1,isMobile:false,hasTouch:false});
  await p.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('.wedding-site-header');
  await checkWelcomeSpacing(p,'80px','80px','32px');
  await p.evaluate(()=>window.scrollTo({top:500,behavior:'instant'}));
  await p.waitForSelector('.wedding-site-header.is-scrolled',{visible:true});
  assert.notEqual(await p.$eval('.wedding-site-header.is-scrolled',e=>getComputedStyle(e,'::after').bottom),'-14px',
    'the scoped mobile fade must not change the desktop header');
}finally{await browser.close()}

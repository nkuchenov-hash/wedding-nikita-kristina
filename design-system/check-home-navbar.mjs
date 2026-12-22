// Read-only Chromium smoke on locally staged or canonical public guest routes.
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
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
// Sample painted output, not merely the presence of a clip-path declaration.
// A formerly visible rectangular background behind a correctly clipped raster
// returned green here where the page should transition to paper.
async function checkProgrammeCover(p,width,height){
  await p.setViewport({width,height,deviceScaleFactor:1,isMobile:width<=700,hasTouch:width<=700});
  for(const day of [17,18,19,20]){
    const route='/program.html?day='+day+'&lang='+(day===19?'en':'ru');
    await p.goto(base+route,{waitUntil:'domcontentloaded'});
    await p.waitForFunction(()=>document.querySelector('.pd-cover-art img')?.naturalWidth>0&&
      !!document.querySelector('.hero .programme-tabs [aria-selected=true]')&&
      document.documentElement.dataset.weddingBoot==='ready');
    const box=await p.$eval('.hero',e=>{
      const r=e.getBoundingClientRect(),c=getComputedStyle(e),art=e.querySelector('.pd-cover-art');
      return {y:r.top,height:r.height,bg:c.backgroundColor,raster:art.querySelector('img').currentSrc,
        clip:getComputedStyle(art).clipPath,selected:e.querySelector('[aria-selected=true]').dataset.day};
    });
    assert.equal(box.selected,String(day));
    assert.equal(box.bg,'rgba(0, 0, 0, 0)');
    assert.ok(box.raster.endsWith(width<=700?'programme-mobile-field.webp':'programme-reference-background.webp')&&
      box.clip.includes('100% 87%')&&box.clip.endsWith('0px 100%)'),JSON.stringify(box));
    const filename=screenshots&&day===19?join(screenshots,'programme-cover-edge-'+width+'.png'):undefined;
    // Keep evidence unmodified. For pixel sampling alone, hide foreground
    // controls/foliage without removing their boxes. A tab can sit at this Y
    // with an owner-saved font choice; its highlight is not the raster color.
    if(filename)await p.screenshot({path:filename,captureBeyondViewport:false});
    const foreground=await p.addStyleTag({content:
      '.hero[data-w-programme-cover] > :not(.pd-cover-art), .hero[data-w-programme-cover] > :not(.pd-cover-art) *{visibility:hidden!important}'
    });
    let frame;
    try{frame=await p.screenshot({captureBeyondViewport:false})}
    finally{await foreground.evaluate(style=>style.remove());}
    const ppm=execFileSync('convert',['png:-','-depth','8','rgb:-'],{input:frame,maxBuffer:width*height*3+1024});
    assert.equal(ppm.length,width*height*3);
    const pixel=(x,y)=>Array.from(ppm.subarray((Math.floor(y)*width+Math.floor(x))*3,(Math.floor(y)*width+Math.floor(x))*3+3));
    const delta=(a,b)=>a.reduce((max,v,i)=>Math.max(max,Math.abs(v-b[i])),0);
    for(const x of [.60,.94]){
      const paper=pixel(width*x,box.y+box.height+10), below=pixel(width*x,box.y+.96*box.height), above=pixel(width*x,box.y+.87*box.height);
      assert.ok(delta(below,paper)<26&&delta(above,paper)>44,
        'painted programme edge must expose page paper at '+width+' '+day+' x='+x+' '+JSON.stringify({paper,below,above}));
    }
    const left=width*.06,leftPaper=pixel(left,box.y+box.height+10), leftArtwork=pixel(left,box.y+.96*box.height);
    assert.ok(delta(leftArtwork,leftPaper)>44,'left artwork must extend below right '+width+' '+day);
  }
  console.log('PROGRAMME_PAINTED_COVER_EDGE_OK',width,'days 17,18,19,20');
}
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
  await p.setCacheEnabled(false);
  const dock='.wedding-bottom-nav';
  for(const [width,height] of [[320,660],[390,844],[430,844]]){
    await p.setViewport({width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true});
    if(width===390)await p.setUserAgent('Mozilla/5.0 (Linux; arm_64; Android 15; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.7390.123 YaBrowser/25.12.0.0 Mobile Safari/537.36');
    for(const route of homes){
      // /mvp is only an HTTP compatibility alias on the deployed host.
      if(route.startsWith('/mvp/')&&new URL(base).hostname!=='nikitakristina.ru')continue;
      await p.goto(base+route,{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>document.querySelector('.wedding-site-header button.menu')&&
        (!document.querySelector('#wedding-boot-style')||document.documentElement.dataset.weddingBoot==='ready'),{timeout:30000});
      await p.waitForSelector(dock+' a[aria-current="page"]');
      const current=await p.$eval(dock,bar=>({
        links:[...bar.querySelectorAll('a')].map(a=>new URL(a.href).pathname.split('/').pop()),
        active:[...bar.querySelectorAll('a')].findIndex(a=>a.getAttribute('aria-current')==='page'),
        label:bar.querySelector('a[aria-current="page"]').getAttribute('aria-label'),
        menu:!!document.querySelector('.wedding-site-header button.menu')?.getClientRects().length,
        pad:parseFloat(getComputedStyle(document.body).paddingBottom)
      }));
      assert.deepEqual(current.links,['index.html','program.html','photos.html','guests.html','petersburg-guide.html']);
      assert.equal(current.active,0);assert.equal(current.label,route.includes('lang=en')?'Home':'Главная');
      assert.ok(current.menu&&current.pad>=88,'existing menu and footer clearance for the home dock: '+route);
      const waitDock=(visible)=>p.waitForFunction(show=>{
        const nav=document.querySelector('.wedding-bottom-nav'),hero=document.querySelector('.hero');
        const cover=hero.getBoundingClientRect().bottom-(visualViewport?.offsetTop??0);
        const painted=nav.getClientRects().length>0&&getComputedStyle(nav).display==='grid';
        return show?cover<=0&&painted&&!nav.hidden&&!nav.inert:cover>0&&!painted&&nav.hidden&&nav.inert;
      },{},visible);
      const slide=gap=>p.evaluate(gap=>{
        const hero=document.querySelector('.hero'),edge=hero.getBoundingClientRect().bottom+scrollY;
        window.scrollTo({top:edge+gap,behavior:'instant'});
      },gap);
      if(route.includes('#guest-rsvp')){
        await waitDock(true);
        assert.ok(await p.$eval('.rsvp',e=>Math.abs(e.getBoundingClientRect().top)<innerHeight),'direct RSVP route lands near the RSVP content');
      }else{
        await waitDock(false);
        if(route==='/?lang=ru'){
          const stale=await p.evaluate(()=>{
            const n=document.querySelector('.wedding-bottom-nav'),h=document.querySelector('.hero'),v=visualViewport;
            // Reproduced against the previously published site: the old gate treats
            // this offset alone as if the cover had been crossed, at scrollY=0.
            Object.defineProperty(v,'offsetTop',{configurable:true,value:h.getBoundingClientRect().bottom+3});
            v.dispatchEvent(new Event('resize'));v.dispatchEvent(new Event('scroll'));
            const hidden=n.hidden&&n.inert&&getComputedStyle(n).display==='none'&&scrollY===0;
            delete v.offsetTop;
            const old=n.cloneNode(true);old.removeAttribute('hidden');old.removeAttribute('inert');old.removeAttribute('data-w-home-dock');old.removeAttribute('style');
            document.body.append(old);
            const staleDockBlocked=getComputedStyle(old).display==='none'&&getComputedStyle(old).pointerEvents==='none';
            old.remove();
            return {hidden,staleDockBlocked};
          });
          assert.deepEqual(stale,{hidden:true,staleDockBlocked:true});
        }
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
        await slide(-3);await waitDock(false);
        await slide(4);await waitDock(true);
        if(route==='/?lang=ru'&&width===390){
          const session=await p.createCDPSession();
          await session.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.75});
          await p.waitForFunction(()=>visualViewport.scale>1.2&&document.querySelector('.wedding-bottom-nav').hidden);
          await session.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});
          await waitDock(true);
          await session.detach();
          await p.setViewport({width,height:height-140,deviceScaleFactor:1,isMobile:true,hasTouch:true});
          await slide(-3);await waitDock(false);
          await p.setViewport({width,height,deviceScaleFactor:1,isMobile:true,hasTouch:true});
          await slide(4);await waitDock(true);
          const frozen=await p.evaluate(()=>{
            dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
            const n=document.querySelector('.wedding-bottom-nav');
            const safe=n.hidden&&n.inert&&getComputedStyle(n).display==='none';
            dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
            return safe&&n.hidden&&!document.documentElement.hasAttribute('data-w-home-dock');
          });
          assert.equal(frozen,true,'a restored page begins fail-closed before reveal');
          await waitDock(true);
        }
        assert.ok(await p.$eval(dock,n=>getComputedStyle(n).pointerEvents!=='none'&&n.querySelector('[aria-current=page]').getClientRects().length>0));
        await p.$eval(dock,n=>n.querySelector('a').focus({preventScroll:true}));
        await slide(-3);await waitDock(false);
        assert.ok(await p.$eval(dock,n=>!n.contains(document.activeElement)),'the hidden dock cannot keep keyboard focus');
        await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));await waitDock(false);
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
    const topBar=async()=>await p.$eval('.wedding-site-header',h=>{
      const r=h.getBoundingClientRect(),brand=h.querySelector('.wedding-site-brand'),menu=h.querySelector('button.menu'),language=h.querySelector('.mvp-language');
      const boxes=[brand,language,menu].map(x=>x.getBoundingClientRect());
      const m=boxes[2],hit=document.elementFromPoint(m.left+m.width/2,m.top+m.height/2);
      return {headTop:r.top,headHeight:r.height,shown:getComputedStyle(h).visibility==='visible'&&menu.contains(hit)&&m.top>=r.top&&m.bottom<=r.bottom,
        order:boxes[0].right<=boxes[1].left+1&&boxes[1].right<=boxes[2].left+1,
        brandType:['font-family','font-size','line-height'].map(p=>getComputedStyle(brand).getPropertyValue(p)),menuWidth:m.width,menuHeight:m.height,
        languages:[...language.querySelectorAll('button')].map(b=>b.dataset.lang)};
    });
    const checkMobileMenu=async(lang,switchLanguage=false)=>{
      const trigger='.wedding-site-header button.menu',popup='#mobile-wedding-menu';
      await p.waitForFunction(()=>document.querySelector('.wedding-site-header button.menu')?.getAttribute('aria-controls')==='mobile-wedding-menu');
      await p.click(trigger);
      await p.waitForSelector(popup+'[open]',{visible:true});
      await p.waitForFunction(()=>document.querySelector('#mobile-wedding-menu').getBoundingClientRect().right<=innerWidth+1);
      const labels=['Главная','Программа','Ответить','Гид (EN)'], english=['Home','Schedule','RSVP','City guide'];
      const read=()=>p.$eval(popup,d=>({
        text:[...d.querySelectorAll('.mwm-link')].map(e=>e.firstElementChild.textContent.trim()),
        selected:d.querySelector('[data-menu-lang][aria-pressed=true]')?.dataset.menuLang,
        focus:d.contains(document.activeElement)
      }));
      assert.deepEqual(await read(),{text:lang==='en'?english:labels,selected:lang,focus:true});
      if(switchLanguage){
        const next=lang==='ru'?'en':'ru',contentLanguage=await p.evaluate(()=>document.documentElement.lang);
        await p.click(popup+' [data-menu-lang='+next+']');
        assert.deepEqual(await read(),{text:next==='en'?english:labels,selected:next,focus:true});
        assert.equal(await p.$eval('.wedding-site-header',h=>h.lang),next);
        assert.equal(await p.evaluate(()=>document.documentElement.lang),contentLanguage,'switch navigation language, not the existing article language');
        await p.click(popup+' [data-menu-lang='+lang+']');
      }
      await p.keyboard.press('Escape');
      await p.waitForFunction(()=>!document.querySelector('#mobile-wedding-menu').open);
      assert.ok(await p.$eval(trigger,b=>b===document.activeElement&&b.getAttribute('aria-expanded')==='false'));
    };
    let sharedTopBar;
    await p.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});
    await p.waitForSelector('.wedding-site-header button.menu',{visible:true});
    sharedTopBar=await topBar();
    assert.ok(sharedTopBar.shown&&sharedTopBar.order);
    assert.deepEqual(sharedTopBar.languages,['ru','en']);
    if(width<=390)await checkMobileMenu('ru');
    for(const [route,active] of other){
      await p.goto(base+route,{waitUntil:'domcontentloaded'});
      await p.waitForSelector('.wedding-bottom-nav a[aria-current="page"]',{visible:true,timeout:30000});
      const result=await p.$eval('.wedding-bottom-nav',bar=>({
        links:[...bar.querySelectorAll('a')].map(a=>new URL(a.href).pathname.split('/').pop()),
        active:[...bar.querySelectorAll('a')].findIndex(a=>a.getAttribute('aria-current')==='page'),
        display:getComputedStyle(bar).display
      }));
      assert.deepEqual(result,{links:['index.html','program.html','photos.html','guests.html','petersburg-guide.html'],active,display:'grid'},width+' '+route);
      await p.waitForSelector('.wedding-site-header button.menu',{visible:true});
      const before=await topBar();assert.deepEqual(before,sharedTopBar,'shared top controls on '+route);
      if(active===1){
        await p.waitForSelector('.pd-main-title');
        const programme=await p.evaluate(()=>({
          crossedBlock:!!document.querySelector('.hero :is(.hero-text,.hero-date,.pd-reference-kicker)'),
          tabs:[...document.querySelectorAll('.hero .programme-tabs [role=tab]')].length,
          title:!!document.querySelector('.hero .pd-main-title')?.getClientRects().length,
          brand:!!document.querySelector('.wedding-site-header .wedding-site-brand')?.getClientRects().length
        }));
        assert.deepEqual(programme,{crossedBlock:false,tabs:4,title:true,brand:true});
        await p.evaluate(()=>{const e=document.querySelector('.hero');window.scrollTo({top:e.getBoundingClientRect().bottom+scrollY+180,behavior:'instant'})});
        await p.waitForSelector('.programme-sticky .pd-sticky-tabs',{visible:true});
        assert.deepEqual(await topBar(),before,'top menu and RU/EN stay interactive after sticky programmes');
        if(width<=390)await checkMobileMenu(route.includes('lang=en')?'en':'ru');
        const row=await p.evaluate(()=>{
          const h=document.querySelector('.wedding-site-header'),s=document.querySelector('.programme-sticky'),a=s.querySelector('[aria-pressed=true]');
          return {offset:s.getBoundingClientRect().top-h.getBoundingClientRect().bottom,height:s.offsetHeight,count:s.querySelectorAll('.pd-sticky-tabs button').length,
            active:a?.dataset.day,menu:s.querySelectorAll('.pd-sticky-menu,.pd-sticky-nav').length,topTitle:getComputedStyle(s.querySelector('.pd-sticky-green')).display,
            primaryInert:document.querySelector('.hero .programme-tabs').inert,extraFade:getComputedStyle(s,'::after').display};
        });
        assert.ok(Math.abs(row.offset)<=1&&row.height<=62&&row.count===4&&row.active&&row.menu===0&&row.topTitle==='none'&&row.primaryInert&&row.extraFade==='none',JSON.stringify(row));
        if(screenshots&&width===390&&route==='/program.html?day=19&lang=en')await p.screenshot({path:join(screenshots,'programme-sticky-shared-header.png')});
        await p.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
        await p.waitForFunction(()=>document.querySelector('.programme-sticky').hidden&&!document.querySelector('.hero .programme-tabs').inert);
      }else if(width<=390)await checkMobileMenu(route.includes('lang=en')?'en':'ru',true);
    }
    if(width===320&&new URL(base).hostname==='127.0.0.1'){
      await p.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>window.previewWeddingHeadingRoles&&document.querySelectorAll('.day-copy small span[data-w-heading-key]').length===4);
      const offsets=await p.evaluate(()=>{
        const labels=[...document.querySelectorAll('.day-copy small span[data-w-heading-key]')];
        const id=labels[2].dataset.wHeadingKey,other=labels[0].dataset.wHeadingKey;
        const old=root=>root.map(label=>{
          const icon=label.parentElement.querySelector('.day-place-pin svg').getBoundingClientRect();
          return {role:label.dataset.wType,row:label.parentElement.dataset.wType,
            offset:icon.top+icon.height/2-label.getBoundingClientRect().top-parseFloat(getComputedStyle(label).lineHeight)/2};
        });
        document.documentElement.style.setProperty('--w-type-body-font-size','19px');
        document.documentElement.style.setProperty('--w-type-body-line-height','1.3');
        window.previewWeddingHeadingRoles({[id]:'caption',[other]:'h4'});
        const legacy=old(labels);
        window.previewWeddingHeadingRoles({[id]:'caption',[other]:'h4'},{'schedule.place':'h2'});
        const shared=old(labels);
        return {legacy,shared};
      });
      assert.ok(offsets.legacy.every(v=>v.role==='body'&&v.row==='body'),'The same location slot cannot diverge through legacy one-offs');
      assert.ok(offsets.shared.every(v=>v.role==='h2'&&v.row==='h2'));
      assert.ok([...offsets.legacy,...offsets.shared].every(x=>Math.abs(x.offset)<=0.5),JSON.stringify(offsets));
      console.log('HOME_LOCATION_PIN_CENTERS_WITH_LOCAL_OVERRIDES_MASKED_AND_SHARED_ROLES');
    }
    if(width===390){
      const navigate=async selector=>{
        const ready=p.waitForNavigation({waitUntil:'domcontentloaded'});
        await p.click(selector);
        await ready;
      };
      const assertNatural=()=>p.waitForFunction(()=>{
        const h=document.querySelector('.hero'),n=document.querySelector('.wedding-bottom-nav');
        return document.documentElement.hasAttribute('data-w-home-cover')&&h?.getBoundingClientRect().bottom>0&&n?.hidden&&n.inert&&getComputedStyle(n).display==='none';
      });
      await p.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});await assertNatural();
      await p.evaluate(()=>scrollTo({top:document.querySelector('.hero').getBoundingClientRect().bottom+scrollY+50,behavior:'instant'}));
      await p.waitForSelector('.wedding-bottom-nav a:nth-child(2)',{visible:true});
      await navigate('.wedding-bottom-nav a:nth-child(2)');
      await p.waitForSelector('.wedding-bottom-nav a:first-child',{visible:true});
      await navigate('.wedding-bottom-nav a:first-child');await assertNatural();
      await p.goBack({waitUntil:'domcontentloaded'});
      await p.waitForSelector('.wedding-bottom-nav a:first-child',{visible:true});
      await p.$eval('.wedding-site-header button.menu',e=>e.click());
      await p.waitForSelector('#mobile-wedding-menu[open] .mwm-link:first-of-type',{visible:true});
      await p.waitForFunction(()=>{
        const a=document.querySelector('#mobile-wedding-menu[open] .mwm-link:first-of-type');
        if(!a)return false;
        const r=a.getBoundingClientRect();
        return r.left>=0&&r.right<=innerWidth+1&&a.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
      });
      await navigate('#mobile-wedding-menu[open] .mwm-link:first-of-type');await assertNatural();
      // Real history path back to a home page scrolled below the cover. The
      // browser may restore scroll or use HTTP navigation; both outcomes must
      // match the current painted cover, not the previously visible dock.
      await p.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});await assertNatural();
      await p.evaluate(()=>scrollTo({top:document.querySelector('.hero').getBoundingClientRect().bottom+scrollY+50,behavior:'instant'}));
      await p.waitForSelector('.wedding-bottom-nav a:nth-child(2)',{visible:true});
      await navigate('.wedding-bottom-nav a:nth-child(2)');
      await p.goBack({waitUntil:'domcontentloaded'});
      await p.waitForFunction(()=>{
        const n=document.querySelector('.wedding-bottom-nav'),h=document.querySelector('.hero');
        if(!n||!h||!document.documentElement.hasAttribute('data-w-home-cover'))return false;
        const covered=h.getBoundingClientRect().bottom>0;
        return covered?n.hidden&&n.inert&&getComputedStyle(n).display==='none':!n.hidden&&getComputedStyle(n).display==='grid';
      });
      await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await assertNatural();
      console.log('HOME_DOCK_ANDROID_YANDEX_UA_STALE_VISUAL_OFFSET_ZOOM_RESIZE_BACK_AND_ROUTE_CTA_OK');
    }
    console.log('HOME_DOCK_AFTER_COVER_AND_OTHER_ROUTES_RETAINED',width,height);
  }
  await p.setViewport({width:1366,height:900,deviceScaleFactor:1,isMobile:false,hasTouch:false});
  await p.goto(base+'/?lang=ru',{waitUntil:'domcontentloaded'});
  await p.waitForSelector('.wedding-site-header');
  await p.waitForSelector('.wedding-bottom-nav');
  assert.equal(await p.$eval('.wedding-bottom-nav',n=>n.hidden&&n.inert&&getComputedStyle(n).display==='none'),true);
  await p.evaluate(()=>window.scrollTo({top:document.querySelector('.hero').getBoundingClientRect().bottom+scrollY+50,behavior:'instant'}));
  assert.equal(await p.$eval('.wedding-bottom-nav',n=>n.hidden&&n.inert&&getComputedStyle(n).display==='none'),true);
  await checkWelcomeSpacing(p,'80px','80px','32px');
  await p.evaluate(()=>window.scrollTo({top:500,behavior:'instant'}));
  await p.waitForSelector('.wedding-site-header.is-scrolled',{visible:true});
  assert.notEqual(await p.$eval('.wedding-site-header.is-scrolled',e=>getComputedStyle(e,'::after').bottom),'-14px',
    'the scoped mobile fade must not change the desktop header');
  assert.ok(await p.$eval('.hero',e=>!e.querySelector('.pd-cover-art')&&getComputedStyle(e).clipPath.startsWith('polygon(')),
    'the separate approved homepage mask stays untouched');
  for(const [w,h] of [[320,660],[390,844],[1366,900]])await checkProgrammeCover(p,w,h);
  await p.goto(base+'/editor/index.html',{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>['desktop','mobile'].every(id=>{
    const f=document.getElementById(id);return f?.contentDocument?.documentElement?.dataset.visualEditorReady==='true'&&f.contentDocument.querySelector('.wedding-bottom-nav')?.hidden;
  }));
  await p.evaluate(()=>['desktop','mobile'].forEach(id=>{
    const f=document.getElementById(id),w=f.contentWindow,hero=f.contentDocument.querySelector('.hero');
    w.scrollTo({top:hero.getBoundingClientRect().bottom+w.scrollY+5,behavior:'instant'});
  }));
  await p.waitForFunction(()=>{
    const dl=document.getElementById('desktop').contentDocument.querySelector('.wedding-bottom-nav');
    const ml=document.getElementById('mobile').contentDocument.querySelector('.wedding-bottom-nav');
    return dl.hidden&&dl.inert&&!ml.hidden&&!ml.inert&&ml.querySelector('a[aria-current=page]')?.getAttribute('aria-label')==='Главная';
  });
  console.log('HOME_DOCK_EDITOR_RESPONSIVE_PREVIEWS_OK');
}finally{await browser.close()}

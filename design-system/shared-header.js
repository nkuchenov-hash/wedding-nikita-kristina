function bindSharedMobileMenu(root,trigger,links,language,getLanguage){
  const mobile=matchMedia('(max-width:700px)');
  if(!links.length||!('showModal' in HTMLDialogElement.prototype)){
    trigger.onclick=()=>trigger.setAttribute('aria-expanded',String(trigger.closest('header').classList.toggle('shared-menu-open')));
    return ()=>{};
  }
  const style=document.createElement('style');
  style.textContent=`
@media(max-width:700px){
  html.mvp-mobile-nav-open,html.mvp-mobile-nav-open body{overflow:hidden!important;overscroll-behavior:none}
}
#mobile-wedding-menu:not([open]){display:none!important}
#mobile-wedding-menu[open]{
  position:fixed!important;inset:0 0 0 auto!important;display:flex!important;flex-direction:column!important;
  width:min(80vw,420px)!important;max-width:100%!important;height:100%!important;height:100dvh!important;
  max-height:none!important;min-height:0!important;margin:0!important;border:0!important;border-radius:0!important;
  box-sizing:border-box!important;padding:0!important;background:#30442e!important;color:#faf4e5!important;
  box-shadow:-12px 0 40px #17241640!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;
  text-align:left!important;
}
#mobile-wedding-menu::backdrop{background:rgba(22,31,20,.43)!important}
#mobile-wedding-menu[open]{animation:mwm-slide-in .26s cubic-bezier(.22,.75,.22,1) both}
@keyframes mwm-slide-in{from{transform:translateX(100%)}to{transform:translateX(0)}}
@media(prefers-reduced-motion:reduce){#mobile-wedding-menu[open]{animation:none}}
#mobile-wedding-menu *{box-sizing:border-box}
#mobile-wedding-menu .mwm-inner{display:flex;flex-direction:column;flex:1;min-height:100%;width:100%;padding:calc(18px + env(safe-area-inset-top,0px)) max(24px,env(safe-area-inset-right,0px)) calc(26px + env(safe-area-inset-bottom,0px)) max(24px,env(safe-area-inset-left,0px));}
#mobile-wedding-menu .mwm-top{display:flex;align-items:center;justify-content:space-between;gap:16px;width:100%}
#mobile-wedding-menu .mwm-languages{display:flex;gap:3px;align-items:center;border:1px solid #f8f1e580;border-radius:999px;padding:3px}
#mobile-wedding-menu button{font-family:inherit;cursor:pointer;color:inherit}
#mobile-wedding-menu .mwm-language{font:500 16px/1.2 system-ui,sans-serif!important;min-width:45px;min-height:44px;border:0;border-radius:999px;background:transparent;color:inherit;padding:8px}
#mobile-wedding-menu .mwm-language[aria-pressed=true]{background:#faf4e5;color:#30442e}
#mobile-wedding-menu .mwm-close{display:grid;place-items:center;flex:none;width:48px;height:48px;border-radius:50%;border:1px solid #faf4e580;background:transparent;color:inherit;font:400 30px/1 system-ui,sans-serif!important;padding:0}
#mobile-wedding-menu .mwm-list{display:flex!important;flex-direction:column!important;justify-content:center;align-items:stretch!important;flex:1;gap:0!important;width:100%!important;padding:40px 0!important;margin:0!important;position:static!important;inset:auto!important;background:none!important;border:0!important;box-shadow:none!important}
#mobile-wedding-menu .mwm-link{display:flex!important;align-items:center;justify-content:space-between;gap:12px;width:100%;text-align:left!important;padding:20px 0!important;min-height:64px;border:0;border-bottom:1px solid #faf4e540;border-radius:0;background:transparent;color:#faf4e5!important;font:400 clamp(25px,7vw,34px)/1.2 var(--serif,serif)!important;letter-spacing:-.01em!important;text-decoration:none}
#mobile-wedding-menu .mwm-link[aria-current=page]{color:#e1e9c7!important}
#mobile-wedding-menu .mwm-arrow{font:400 24px/1 system-ui,sans-serif;opacity:.7}
#mobile-wedding-menu .mwm-footer{font-family:inherit!important;font-size:18px!important;font-weight:400!important;font-style:normal!important;line-height:1.45!important;letter-spacing:normal!important;color:#faf4e5cc;text-align:left;margin:0;padding:0}
#mobile-wedding-menu button:focus-visible{outline:2px solid #faf4e5;outline-offset:3px}
@media(max-height:480px){#mobile-wedding-menu .mwm-list{padding:20px 0!important}#mobile-wedding-menu .mwm-link{padding:12px 0!important;min-height:48px}}
`;
  document.head.append(style);
  const dlg=document.createElement('dialog');dlg.id='mobile-wedding-menu';dlg.setAttribute('aria-modal','true');
  dlg.innerHTML='<div class="mwm-inner"><div class="mwm-top"><div class="mwm-languages" role="group" aria-label="Язык / Language"><button class="mwm-language" type="button" lang="ru" data-menu-lang="ru">RU</button><button class="mwm-language" type="button" lang="en" data-menu-lang="en">EN</button></div><button class="mwm-close" type="button" autofocus><svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div><nav class="mwm-list"></nav><p class="mwm-footer"></p></div>';
  document.body.append(dlg);
  dlg.style.fontFamily='var(--w-type-body-font-family,serif)';
  const closeBtn=dlg.querySelector('.mwm-close'),list=dlg.querySelector('.mwm-list');
  const proxies=links.map((original,i)=>{
    const btn=document.createElement('button');btn.type='button';btn.className='mwm-link';
    const text=document.createElement('span'),arrow=document.createElement('span');arrow.className='mwm-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='→';btn.append(text,arrow);
    btn.addEventListener('click',()=>{closeMenu(false);original.click()});list.append(btn);return {btn,text,original,i};
  });
  function refresh(){
    const lang=getLanguage(),en=lang==='en';dlg.lang=lang;
    dlg.setAttribute('aria-label',en?'Navigation':'Навигация');list.setAttribute('aria-label',en?'Navigation':'Навигация');closeBtn.setAttribute('aria-label',en?'Close menu':'Закрыть меню');
    trigger.setAttribute('aria-label',en?'Open menu':'Открыть меню');
    for(const {btn,text,original} of proxies){text.textContent=original.textContent.trim();if(original.hasAttribute('aria-current'))btn.setAttribute('aria-current',original.getAttribute('aria-current'));else btn.removeAttribute('aria-current')}
    for(const b of dlg.querySelectorAll('[data-menu-lang]'))b.setAttribute('aria-pressed',String(b.dataset.menuLang===lang));
    dlg.querySelector('.mwm-footer').textContent=en?'17–20 June 2027 · Saint Petersburg':'17–20 июня 2027 · Санкт-Петербург';
  }
  function openMenu(){if(!mobile.matches||dlg.open)return;refresh();dlg.showModal();root.classList.add('mvp-mobile-nav-open');trigger.setAttribute('aria-expanded','true');closeBtn.focus({preventScroll:true})}
  function closeMenu(restore=true){if(dlg.open)dlg.close();root.classList.remove('mvp-mobile-nav-open');trigger.setAttribute('aria-expanded','false');if(restore&&mobile.matches)trigger.focus({preventScroll:true})}
  trigger.setAttribute('aria-controls',dlg.id);trigger.setAttribute('aria-expanded','false');
  // Intercept the old mobile dropdown before its own event handler executes.
  document.addEventListener('click',e=>{if(!mobile.matches||!trigger.contains(e.target))return;e.preventDefault();e.stopImmediatePropagation();openMenu()},true);
  closeBtn.addEventListener('click',()=>closeMenu());
  dlg.addEventListener('click',e=>{if(e.target!==dlg)return;const b=dlg.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeMenu()});
  dlg.addEventListener('cancel',e=>{e.preventDefault();closeMenu()});
  dlg.addEventListener('close',()=>{if(!dlg.open){root.classList.remove('mvp-mobile-nav-open');trigger.setAttribute('aria-expanded','false')}});
  dlg.querySelectorAll('[data-menu-lang]').forEach(b=>b.addEventListener('click',()=>{language.querySelector('[data-lang="'+b.dataset.menuLang+'"]')?.click();refresh()}));
  mobile.addEventListener('change',e=>{if(!e.matches)closeMenu(false)});
  new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['lang']});
  root.classList.add('mvp-mobile-nav-ready');refresh();return refresh;
}
;(()=>{
 const init=()=>{
 const root=document.documentElement,hero=document.querySelector('.hero');
 const requested=new URLSearchParams(location.search).get('lang');
 let headerLanguage=!hero&&['ru','en'].includes(requested)?requested:null;
 const headerLang=()=>headerLanguage||(root.lang==='en'?'en':'ru');
 let refreshMenu=()=>{};


 const style=document.createElement('style');
 style.textContent=`
 :root{--w-header-surface:rgba(38,53,17,.65);--w-header-ink:#fff9ed;--w-header-height:68px}
 html{scroll-padding-top:calc(var(--w-header-height) + var(--w-space-sm,8px))}
 html body .wedding-site-header,html.programme-view body .pd-sitebar,html.programme-view body .pd-sitebar.pd-scrolled{
   background:var(--w-header-surface)!important;color:var(--w-header-ink)!important;
   -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);border-bottom:0!important;
 }
 html body .wedding-site-header{
   position:fixed!important;inset:0 0 auto!important;z-index:100!important;box-sizing:border-box;
   height:var(--w-header-height);display:flex;flex-wrap:nowrap;align-items:center;justify-content:center;
   padding-block:0;padding-inline:var(--w-space-gutter,56px);isolation:isolate;
 }
 html body .wedding-site-header nav.nav{
   position:static!important;inset:auto!important;display:flex!important;align-items:center!important;justify-content:center!important;
   width:auto!important;max-width:none!important;margin:0!important;padding:0!important;transform:none!important;
   background:none!important;border:0!important;box-shadow:none!important;gap:var(--w-space-lg,24px)!important;
 }
 html body .wedding-site-header nav.nav a{color:inherit!important;white-space:nowrap!important;text-decoration:none!important}
 html body .wedding-site-header .mvp-language{
   position:absolute!important;inset:auto var(--w-space-gutter,56px) auto auto!important;display:flex!important;
   align-items:center!important;gap:2px!important;padding:3px!important;margin:0!important;border:1px solid #fff9ed66!important;
   border-radius:999px!important;background:transparent!important;color:inherit!important;box-shadow:none!important;transform:none!important;
 }
 /* The full-width header surface starts only after scrolling the homepage. */
 html body .wedding-site-header:not(.is-scrolled){
   background:transparent!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
   border:0!important;box-shadow:none!important;pointer-events:none;
 }
 html body .wedding-site-header:not(.is-scrolled) :is(nav,button,.mvp-language,.wedding-site-brand){pointer-events:auto}

 /* Shared wordmark, unobtrusive semantic navigation style. */
 html body .wedding-site-header .wedding-site-brand,html.programme-view body .pd-sitebar .pd-sitebrand{
   color:var(--w-header-ink)!important;text-decoration:none!important;white-space:nowrap;
   max-width:100%;min-width:0;line-height:1.2;
 }
 html body .wedding-site-header .wedding-site-brand{
   position:absolute;left:var(--w-space-gutter,56px);top:50%;transform:translateY(-50%);display:block;
 }
 html body .wedding-site-header .wedding-site-brand span{display:inline}
 @media(min-width:701px) and (max-width:1100px){
   html body .wedding-site-header .wedding-site-brand span{display:block}
   html.programme-view body .pd-sitebar .pd-sitebrand{white-space:normal;max-width:180px}
 }
 @media(max-width:700px){
   html body .wedding-site-header .wedding-site-brand{position:static;transform:none;margin-right:auto;white-space:normal;line-height:1.12}
   html body .wedding-site-header .wedding-site-brand span{display:block;white-space:nowrap}
 }
 /* Organic lower edge of the photographic hero itself, not the navigation bar. */
 html:not(.programme-view) body .hero.hero-approved{
   clip-path:polygon(0 0,100% 0,100.00% calc(100% - 8.39px),98.75% calc(100% - 7.82px),97.50% calc(100% - 7.32px),96.25% calc(100% - 6.89px),95.00% calc(100% - 6.55px),93.75% calc(100% - 6.29px),92.50% calc(100% - 6.11px),91.25% calc(100% - 6.01px),90.00% calc(100% - 5.99px),88.75% calc(100% - 6.03px),87.50% calc(100% - 6.14px),86.25% calc(100% - 6.29px),85.00% calc(100% - 6.49px),83.75% calc(100% - 6.72px),82.50% calc(100% - 6.96px),81.25% calc(100% - 7.21px),80.00% calc(100% - 7.45px),78.75% calc(100% - 7.68px),77.50% calc(100% - 7.88px),76.25% calc(100% - 8.05px),75.00% calc(100% - 8.17px),73.75% calc(100% - 8.24px),72.50% calc(100% - 8.26px),71.25% calc(100% - 8.23px),70.00% calc(100% - 8.13px),68.75% calc(100% - 7.99px),67.50% calc(100% - 7.79px),66.25% calc(100% - 7.54px),65.00% calc(100% - 7.26px),63.75% calc(100% - 6.94px),62.50% calc(100% - 6.60px),61.25% calc(100% - 6.25px),60.00% calc(100% - 5.90px),58.75% calc(100% - 5.56px),57.50% calc(100% - 5.25px),56.25% calc(100% - 4.98px),55.00% calc(100% - 4.75px),53.75% calc(100% - 4.59px),52.50% calc(100% - 4.49px),51.25% calc(100% - 4.47px),50.00% calc(100% - 4.53px),48.75% calc(100% - 4.68px),47.50% calc(100% - 4.93px),46.25% calc(100% - 5.27px),45.00% calc(100% - 5.70px),43.75% calc(100% - 6.22px),42.50% calc(100% - 6.82px),41.25% calc(100% - 7.49px),40.00% calc(100% - 8.23px),38.75% calc(100% - 9.03px),37.50% calc(100% - 9.87px),36.25% calc(100% - 10.73px),35.00% calc(100% - 11.61px),33.75% calc(100% - 12.49px),32.50% calc(100% - 13.35px),31.25% calc(100% - 14.17px),30.00% calc(100% - 14.95px),28.75% calc(100% - 15.66px),27.50% calc(100% - 16.30px),26.25% calc(100% - 16.85px),25.00% calc(100% - 17.31px),23.75% calc(100% - 17.65px),22.50% calc(100% - 17.89px),21.25% calc(100% - 18.01px),20.00% calc(100% - 18.02px),18.75% calc(100% - 17.91px),17.50% calc(100% - 17.68px),16.25% calc(100% - 17.35px),15.00% calc(100% - 16.92px),13.75% calc(100% - 16.40px),12.50% calc(100% - 15.79px),11.25% calc(100% - 15.12px),10.00% calc(100% - 14.40px),8.75% calc(100% - 13.63px),7.50% calc(100% - 12.84px),6.25% calc(100% - 12.04px),5.00% calc(100% - 11.25px),3.75% calc(100% - 10.47px),2.50% calc(100% - 9.73px),1.25% calc(100% - 9.04px),0.00% calc(100% - 8.39px))!important;
 }
 @media(max-width:700px){html:not(.programme-view) body .hero.hero-approved{
   clip-path:polygon(0 0,100% 0,100.00% calc(100% - 4.61px),98.75% calc(100% - 4.30px),97.50% calc(100% - 4.03px),96.25% calc(100% - 3.79px),95.00% calc(100% - 3.60px),93.75% calc(100% - 3.46px),92.50% calc(100% - 3.36px),91.25% calc(100% - 3.31px),90.00% calc(100% - 3.29px),88.75% calc(100% - 3.32px),87.50% calc(100% - 3.38px),86.25% calc(100% - 3.46px),85.00% calc(100% - 3.57px),83.75% calc(100% - 3.70px),82.50% calc(100% - 3.83px),81.25% calc(100% - 3.97px),80.00% calc(100% - 4.10px),78.75% calc(100% - 4.22px),77.50% calc(100% - 4.33px),76.25% calc(100% - 4.43px),75.00% calc(100% - 4.49px),73.75% calc(100% - 4.53px),72.50% calc(100% - 4.54px),71.25% calc(100% - 4.53px),70.00% calc(100% - 4.47px),68.75% calc(100% - 4.39px),67.50% calc(100% - 4.28px),66.25% calc(100% - 4.15px),65.00% calc(100% - 3.99px),63.75% calc(100% - 3.82px),62.50% calc(100% - 3.63px),61.25% calc(100% - 3.44px),60.00% calc(100% - 3.25px),58.75% calc(100% - 3.06px),57.50% calc(100% - 2.89px),56.25% calc(100% - 2.74px),55.00% calc(100% - 2.61px),53.75% calc(100% - 2.52px),52.50% calc(100% - 2.47px),51.25% calc(100% - 2.46px),50.00% calc(100% - 2.49px),48.75% calc(100% - 2.57px),47.50% calc(100% - 2.71px),46.25% calc(100% - 2.90px),45.00% calc(100% - 3.14px),43.75% calc(100% - 3.42px),42.50% calc(100% - 3.75px),41.25% calc(100% - 4.12px),40.00% calc(100% - 4.53px),38.75% calc(100% - 4.97px),37.50% calc(100% - 5.43px),36.25% calc(100% - 5.90px),35.00% calc(100% - 6.39px),33.75% calc(100% - 6.87px),32.50% calc(100% - 7.34px),31.25% calc(100% - 7.79px),30.00% calc(100% - 8.22px),28.75% calc(100% - 8.61px),27.50% calc(100% - 8.97px),26.25% calc(100% - 9.27px),25.00% calc(100% - 9.52px),23.75% calc(100% - 9.71px),22.50% calc(100% - 9.84px),21.25% calc(100% - 9.91px),20.00% calc(100% - 9.91px),18.75% calc(100% - 9.85px),17.50% calc(100% - 9.72px),16.25% calc(100% - 9.54px),15.00% calc(100% - 9.31px),13.75% calc(100% - 9.02px),12.50% calc(100% - 8.68px),11.25% calc(100% - 8.32px),10.00% calc(100% - 7.92px),8.75% calc(100% - 7.50px),7.50% calc(100% - 7.06px),6.25% calc(100% - 6.62px),5.00% calc(100% - 6.19px),3.75% calc(100% - 5.76px),2.50% calc(100% - 5.35px),1.25% calc(100% - 4.97px),0.00% calc(100% - 4.61px))!important;
 }}
 html body .wedding-site-header button.menu{display:none!important}
 html body .wedding-site-header :is(a,button):focus-visible{outline:2px solid #fff9ed;outline-offset:3px}
 @media(max-width:700px){
   :root{--w-header-height:64px}
   html body .wedding-site-header{justify-content:flex-end;gap:var(--w-space-sm,8px);padding-inline:var(--w-space-md,12px)}
   html body .wedding-site-header nav.nav{display:none!important}
   html body .wedding-site-header .mvp-language{position:static!important;inset:auto!important}
   html body .wedding-site-header button.menu{
     position:static!important;inset:auto!important;display:grid!important;place-items:center!important;
     flex:none;width:44px!important;height:44px!important;min-width:44px!important;
     padding:8px!important;margin:0!important;border:0!important;background:none!important;
     color:inherit!important;box-shadow:none!important;transform:none!important;
   }
   html body .wedding-site-header button.menu svg{width:26px;height:26px;color:inherit!important;stroke:currentColor!important}
   html.programme-view body .hero::before{
     content:''!important;display:block!important;position:absolute!important;inset:0 0 auto!important;
     height:var(--w-header-height)!important;z-index:3!important;pointer-events:none;
     background:var(--w-header-surface)!important;backdrop-filter:blur(8px);
   }
   html.programme-view body .programme-sticky:not([hidden]){
     background:var(--w-header-surface)!important;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
     border-bottom:0!important;color:var(--w-header-ink)!important;
   }
   html.programme-view body .programme-sticky .pd-sticky-green{background:none!important;color:var(--w-header-ink)!important}
   html.programme-view body .programme-sticky .pd-sticky-tabs{background:none!important;color:var(--w-header-ink)!important}
   html.programme-view body .programme-sticky .pd-sticky-tabs button{color:var(--w-header-ink)!important}
   html.programme-view body .programme-sticky .pd-sticky-tabs button[aria-pressed=true]{background:#788644!important}
 }
 @media(min-width:701px){
   html.programme-view body .pd-sitebar{height:var(--w-header-height)}
 }
 `;
 style.textContent+="\n /* The programme uses the very same header DOM and layout as the homepage. */\n html body .wedding-site-header nav.nav a[aria-current=\"page\"]{background:#657c44!important;border-radius:999px}\n html.programme-view body .hero::before{display:none!important;content:none!important}\n";
 document.head.append(style);

 const existing=hero?.querySelector('nav.nav'),existingLanguage=hero?.querySelector('.mvp-language'),existingMenu=hero?.querySelector('button.menu');
 const nav=existing||document.createElement('nav'),language=existingLanguage||document.createElement('div'),menu=existingMenu||document.createElement('button');
 nav.className='nav';language.className='mvp-language';menu.className='menu';menu.type='button';
 const routes=[['index.html','Главная','Home'],['program.html','Программа','Schedule'],['index.html#guest-rsvp','Ответить','RSVP'],['petersburg-guide.html','Гид (EN)','City guide']];
 const current=location.pathname.split('/').pop()||'index.html';
 const urlFor=(file)=>{const u=new URL(file,location.href);const q=new URLSearchParams(location.search);q.delete('day');q.set('lang',headerLang());u.search=q.toString();return u.href};
 if(!existing)routes.forEach(([file,ru,en],i)=>{const a=document.createElement('a');a.textContent=headerLang()==='en'?en:ru;a.href=urlFor(file);if(i===0)a.id='back-home';if(i===1)a.id='back-program';if(current===file)a.setAttribute('aria-current','page');nav.append(a)});
 if(!existingLanguage){language.innerHTML='<button type="button" lang="ru" data-lang="ru">RU</button><button type="button" lang="en" data-lang="en">EN</button>';language.querySelectorAll('button').forEach(button=>{button.onclick=()=>{headerLanguage=button.lang;const url=new URL(location.href);url.searchParams.set('lang',headerLanguage);history.replaceState(null,'',url.href);localizeHeader()}})}
 if(!nav||!language||!menu)return;
 const header=document.createElement('header');header.className='wedding-site-header';
 const brand=document.createElement('a');brand.className='wedding-site-brand';brand.href=urlFor('index.html');const names=document.createTextNode('');const suffix=document.createElement('span');brand.append(names,suffix);
 const localizeHeader=()=>{const lang=headerLang(),en=lang==='en';header.lang=lang;root.dataset.wHeaderLang=lang;brand.href=urlFor('index.html');if(!existing)routes.forEach(([file,ru,eng],i)=>{nav.children[i].textContent=en?eng:ru;nav.children[i].href=urlFor(file)});names.nodeValue=en?'Nikita & Kristina ':'Никита и Кристина ';suffix.textContent=en?'Wedding':'Свадьба';brand.setAttribute('aria-label',names.nodeValue+suffix.textContent);nav.setAttribute('aria-label',en?'Navigation':'Навигация');language.setAttribute('aria-label',en?'Language':'Язык');if(!existingLanguage)language.querySelectorAll('button').forEach(button=>button.setAttribute('aria-pressed',String(button.lang===lang)));refreshMenu();window.dispatchEvent(new Event('wedding-header-language'))};
 document.body.prepend(header);header.append(brand,nav,language,menu);
 const syncHeader=()=>header.classList.toggle('is-scrolled',!hero||window.scrollY>16);
 window.addEventListener('scroll',syncHeader,{passive:true});window.addEventListener('pageshow',syncHeader);syncHeader();
 localizeHeader();
 new MutationObserver(localizeHeader).observe(root,{attributes:true,attributeFilter:['lang']});
 const menuIcon='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 7h18M3 12h18M9 17h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
 menu.innerHTML=menuIcon;
 const sharedLinks=existing?[...nav.querySelectorAll('.mvp-compact-nav-link,.mvp-guide-nav-link')]:[...nav.querySelectorAll('a')];
 refreshMenu=bindSharedMobileMenu(root,menu,sharedLinks,language,headerLang);
 const controls=document.createElement('style');controls.textContent=`
 /* Equal-size language segments and a matching, optically centered menu control. */
 html body .wedding-site-header .mvp-language,
 html body #mobile-wedding-menu .mwm-languages{
   box-sizing:border-box!important;display:inline-grid!important;grid-template-columns:repeat(2,44px)!important;
   align-items:center!important;justify-content:center!important;gap:0!important;
   height:44px!important;width:96px!important;min-width:96px!important;flex:0 0 96px!important;
   padding:3px!important;border:1px solid #fff9ed80!important;border-radius:999px!important;
   background:transparent!important;box-shadow:none!important;
 }
 html body .wedding-site-header .mvp-language button,
 html body #mobile-wedding-menu .mwm-languages button{
   box-sizing:border-box!important;display:grid!important;place-items:center!important;align-self:center!important;
   width:44px!important;min-width:44px!important;max-width:44px!important;height:36px!important;min-height:36px!important;
   margin:0!important;padding:0!important;border:0!important;border-radius:999px!important;
   background:transparent!important;color:inherit!important;text-align:center!important;text-decoration:none!important;
   box-shadow:none!important;letter-spacing:0!important;line-height:1!important;
 }
 html body .wedding-site-header .mvp-language button::before,
 html body .wedding-site-header .mvp-language button::after{content:none!important;display:none!important}
 html body .wedding-site-header .mvp-language button[aria-pressed=true],
 html body #mobile-wedding-menu .mwm-languages button[aria-pressed=true]{background:#faf4e5!important;color:#30442e!important}
 @media(max-width:700px){
   html body .wedding-site-header button.menu{
     box-sizing:border-box!important;display:grid!important;place-items:center!important;flex:none!important;
     width:44px!important;height:44px!important;min-width:44px!important;min-height:44px!important;
     padding:0!important;border:1px solid #fff9ed80!important;border-radius:50%!important;
     background:transparent!important;color:inherit!important;box-shadow:none!important;
   }
   html body .wedding-site-header button.menu::before,html body .wedding-site-header button.menu::after{
     content:none!important;display:none!important;
   }
   html body .wedding-site-header button.menu svg{
     display:block!important;width:24px!important;height:24px!important;margin:0!important;fill:none!important;
     transform:none!important;stroke:currentColor!important;
   }
   html body .wedding-site-header button.menu svg path{
     fill:none!important;stroke:currentColor!important;stroke-width:1.6!important;stroke-linecap:round!important;
   }
   html body .wedding-site-header .wedding-site-brand{overflow-wrap:normal;line-height:1.15!important}
 }
 `;document.head.append(controls);
 // The complete header is ready in this same frame; don't leave it briefly
 // untyped when the base page's initial typography pass ran before mounting.
 window.refreshWeddingTypography?.();
 };
 if(document.readyState==='loading'||document.readyState==='interactive')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
;(()=>{const s=document.createElement('style');s.textContent='@media(max-width:700px){html body .wedding-site-header.shared-menu-open nav.nav{display:flex!important;position:absolute!important;inset:100% 0 auto!important;flex-direction:column!important;background:var(--w-header-surface)!important;padding:var(--w-space-gutter)!important;pointer-events:auto!important}} html[data-w-page-kind=standard] body{padding-top:var(--w-header-height,68px)}';document.head.append(s)})();

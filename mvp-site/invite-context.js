;(()=>{
  if(window.weddingLiveSite!==undefined)return;
  const live=['nikitakristina.ru','www.nikitakristina.ru'].includes(location.hostname)&&!new URLSearchParams(location.search).has('typographyPreview');
  window.weddingLiveSite=live;
  if(!live)return;
  const endpoint='/mvp/invite-api.php';
  async function request(data,csrf){
    const res=await fetch(endpoint,{method:data?'POST':'GET',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(10000),
      headers:{'Accept':'application/json',...(data?{'Content-Type':'application/json'}:{}),...(csrf?{'X-CSRF-Token':csrf}:{})},body:data?JSON.stringify(data):undefined});
    let result;try{result=await res.json()}catch{throw Error('Сервис приглашений временно недоступен');}
    if(!res.ok||!result.ok){const err=Error(result.message||'Сервис приглашений временно недоступен');err.status=res.status;throw err;}
    return result;
  }
  window.weddingInviteRequest=request;
  const token=location.hash.startsWith('#invite/')?[location.hash,location.hash.slice(8)]:null;
  window.weddingInviteContext=request(token?{action:'open',token:token[1].toLowerCase()}:null).then(info=>{if(token)history.replaceState(null,'',location.pathname+location.search);return info;}).catch(error=>({error:error.message,invalid:!!token}));
  window.weddingInviteContext.then(info=>{
    if(!info.guest)return;
    const update=()=>{
      for(const a of document.querySelectorAll('a[href*="#guest-rsvp"],a[href*="#rsvp"],.mvp-compact-nav-link')){
        const t=a.textContent.trim();
        if(['Ответить','RSVP','Моё приглашение','My invitation'].includes(t))a.textContent=document.documentElement.lang==='en'?'My invitation':'Моё приглашение';
      }
    };
    update();new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    document.addEventListener('DOMContentLoaded',update,{once:true});
  });
})();

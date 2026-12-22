;(async()=>{
const $=id=>document.getElementById(id);
const catalogFontSheet=document.createElement('link');catalogFontSheet.rel='stylesheet';catalogFontSheet.href=new URL('../fonts/fonts.css',location.href).href;document.head.append(catalogFontSheet);
const registry=JSON.parse(document.getElementById('wedding-registry').textContent);
const production=['nikitakristina.ru','www.nikitakristina.ru'].includes(location.hostname);
let liveState={revision:0,changes:{},headingRoles:{},textContent:{}};
let liveAvailable=false;
const faceKeys=['font-family','font-style','letter-spacing','font-weight'];
const sharedKeys=exception=>exception?faceKeys.slice(0,-1):faceKeys;
const fromBoth=(devices,k)=>devices?.desktop?.[k]??devices?.mobile?.[k];
const familyOf=devices=>fromBoth(devices,'font-family');
const weightDraftKey='wedding-explicit-responsive-weight-v1';
let weightDraft={};
try{weightDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(weightDraftKey)||'{}')).filter(([id,flag])=>[...registry.typography,...(registry.dateTime?.typography||[])].some(t=>t.id===id)&&typeof flag==='boolean'))}catch{}
const weightException=role=>weightDraft[role]??liveState.weightExceptions?.[role]??false;
function sharedFaceDraft(devices,exception){
 for(const prop of sharedKeys(exception)){
  const value=fromBoth(devices,prop);if(value===undefined)continue;
  (devices.desktop??={})[prop]=value;if(devices.mobile)delete devices.mobile[prop];
 }
}
try{
 const response=await fetch(new URL('../design-state.php',location.href),{cache:'no-store',credentials:'omit'});
 if(!response.ok)throw Error('Live design unavailable');
 const data=await response.json();if(!data.ok)throw Error('Live design unavailable');
 liveState=data.state;liveAvailable=true;
 for(const role of [...registry.typography,...(registry.dateTime?.typography||[])]){
  const ds=liveState.changes?.['type.'+role.id];
  const exception=liveState.weightExceptions?.[role.id]===true;
  const keys=sharedKeys(exception);
  // Preserve the saved choice from either viewport; only actual conflicting edits prefer desktop.
  for(const key of keys)role.properties[key]=fromBoth(ds,key)??fromBoth(role,key)??role.properties[key];
  for(const d of ['desktop','mobile']){
   Object.assign(role[d],ds?.[d]||{});
   for(const key of keys)delete role[d][key];
  }
  if(exception&&role.desktop['font-weight']&&!role.mobile['font-weight'])role.mobile['font-weight']=role.desktop['font-weight'];
 }
 registry.spacing=[...(registry.spacing||[]), ...Object.entries(liveState.spacingTokens||{}).map(([id,t])=>({id,...t}))];
 for(const space of registry.spacing)for(const d of ['desktop','mobile']){
  const v=liveState.changes?.['space.'+space.id]?.[d]?.value;if(v!==undefined)space[d]=parseInt(v,10);
 }
 registry.headingRoles={...(registry.headingRoles||{}),...(liveState.headingRoles||{})};
}catch(e){console.warn(e)}

const revision=document.querySelector('meta[name="wedding-editor-revision"]').content;
const styles=registry.components.flatMap(c=>[...c.selectors.map((q,i)=>({id:c.id+'.layout.'+i,label:'Контейнер '+(i+1),description:'Общий контейнер компонента · '+q,selectors:[q],component:c,container:true})),...c.styles.map(s=>({...s,component:c}))]);
const byId=Object.fromEntries(styles.map(s=>[s.id,s]));
const roles=registry.typography,dateTypes=registry.dateTime?.typography||[];
const roleById=Object.fromEntries([...roles,...dateTypes].map(t=>[t.id,t])),dateTypeIds=new Set(dateTypes.map(t=>t.id));
const typeProps=['font-family','font-size','font-weight','font-style','line-height','letter-spacing'];
const spacingRoles=registry.spacing||[],spacingById=Object.fromEntries(spacingRoles.map(t=>[t.id,t]));
const spacingProps=/^(margin|padding)(-|$)|^(gap|row-gap|column-gap)$/;
const spacingBindings=registry.spacingBindings||[];
const devs=['desktop','mobile'];
const dateTimeVariants=registry.dateTime?.variants||{};
const dateTimeById=Object.fromEntries((registry.dateTime?.bindings||[]).filter(binding=>binding.editable===true).map(binding=>[binding.id,binding]));
const dateTimeDraftKey='wedding-shared-date-time-draft-v1';
const savedDateTime=Object.fromEntries(Object.entries(liveState.dateTimeVariants||{}).filter(([id,value])=>Object.hasOwn(dateTimeById,id)&&Object.hasOwn(dateTimeVariants,value)));
let dateTimeDraft={};
try{dateTimeDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(dateTimeDraftKey)||'{}')).filter(([id,value])=>Object.hasOwn(dateTimeById,id)&&Object.hasOwn(dateTimeVariants,value)&&value!==(savedDateTime[id]??dateTimeById[id].variant)))}catch{}
const currentDateTime=role=>dateTimeDraft[role.id]??savedDateTime[role.id]??role.variant;
const dateTypeDraftKey='wedding-date-type-draft-v1',savedDateTypes=liveState.dateTimeTypographyRoles||{};
let dateTypeDraft={};
try{dateTypeDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(dateTypeDraftKey)||'{}')).filter(([id,value])=>Object.hasOwn(dateTimeById,id)&&(value===null||dateTypeIds.has(value))&&value!==(savedDateTypes[id]??null)))}catch{}
const currentDateType=id=>Object.hasOwn(dateTypeDraft,id)?dateTypeDraft[id]:savedDateTypes[id]??null;
function dateScopeFor(e){
 const scope=e.ownerDocument.defaultView.weddingDateTimeScope;
 const date=e.matches('.welcome-event')?e.querySelector('.welcome-date'):null;
 return scope?.(e)||(date?scope?.(date):null);
}
function openDateTypography(id){
 $('search').value='';catalogHighlight=null;catalogExpanded=id||null;catalogDevice=target;
 showMode('system');
 requestAnimationFrame(()=>document.getElementById(id?'style-'+id:'date-time-typography')?.scrollIntoView({block:'start'}));
}
const spacingDraftKey='wedding-component-spacing-assignment-draft-v2',tokenDraftKey='wedding-spacing-token-draft-v1';
const savedSpacing=liveState.spacingAssignments||{};
const spacingFields=[...['margin','padding'].flatMap((category)=>[['top','Верх'],['right','Право'],['bottom','Низ'],['left','Лево']].map(([side,label])=>[category+'-'+side,(category==='margin'?'Снаружи · ':'Внутри · ')+label])),['row-gap','Между рядами'],['column-gap','Между колонками']];
let spacingDraft={},tokenDraft={};
try{
 tokenDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(tokenDraftKey)||'{}')).filter(([id,t])=>/^custom-[a-z0-9][a-z0-9-]{0,39}$/.test(id)&&!Object.hasOwn(spacingById,id)&&t&&typeof t.label==='string'&&typeof t.description==='string'&&devs.every(d=>Number.isInteger(t[d])&&t[d]>=0&&t[d]<=240)));
 for(const [id,t] of Object.entries(tokenDraft)){const token={id,...t};spacingById[id]=token;spacingRoles.push(token)}
 spacingDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(spacingDraftKey)||'{}')||{}).filter(([id,props])=>/^component\.[a-z][a-z0-9._-]*$/.test(id)&&props&&typeof props==='object'&&!Array.isArray(props)));
}catch{}
const sizes={desktop:[1366,860],mobile:[390,844]};
const loaded=new WeakSet(), selectedSamples={}, unmatchedSamples={};
let page='home',view='both',selected=null,target='desktop',changes={},mode='edit',catalogHighlight=null,spacingSide=null;
const key='wedding-visual-editor-draft-v2';
const headingDraftKey='wedding-visual-heading-draft-v1';
let headingDraft={};
try{headingDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(headingDraftKey)||'{}')).filter(([k,v])=>k.includes('~')&&(v===null||(v!=='h0'&&Object.hasOwn(roleById,v)))))}catch{}
const savedHeadings=registry.headingRoles||{};
const componentHeadingKey='wedding-component-heading-draft-v1';
const savedComponentHeadings=liveState.componentHeadingRoles||{};
let componentHeadingDraft={};
try{componentHeadingDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(componentHeadingKey)||'{}')).filter(([id,v])=>byId[id]?.sharedTypography&&(v===null||(v!=='h0'&&Object.hasOwn(roleById,v)))&&(!Object.hasOwn(savedComponentHeadings,id)||savedComponentHeadings[id]!==v)))}catch{}
const copyDraftKey='wedding-visual-copy-draft-v1';
let copyDraft={};
try{copyDraft=Object.fromEntries(Object.entries(JSON.parse(localStorage.getItem(copyDraftKey)||'{}')).filter(([k,v])=>k.includes('~')&&(v===null||typeof v?.source==='string'&&typeof v?.value==='string')))}catch{}

for(const [k,v] of Object.entries(headingDraft))if(v===(savedHeadings[k]??null))delete headingDraft[k];

try{const draft=JSON.parse(localStorage.getItem(key)||'{}');if(draft&&typeof draft==='object'&&!Array.isArray(draft))for(const [id,ds] of Object.entries(draft)){if(!ds||typeof ds!=='object'||Array.isArray(ds))continue;const cleaned={};for(const d of devs){if(ds[d]&&typeof ds[d]==='object'&&!Array.isArray(ds[d]))cleaned[d]=ds[d]}if(id.startsWith('type.'))sharedFaceDraft(cleaned,weightException(id.slice(5)));changes[id]=cleaned}}catch{}
for(const [id,ds] of Object.entries(changes))if(!id.startsWith('space.'))for(const props of Object.values(ds))for(const p of Object.keys(props))if(spacingProps.test(p))delete props[p];
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fonts=['Great Vibes','Cormorant Garamond','EB Garamond','Lora','Playfair Display','Literata','PT Serif','Source Serif 4','Manrope','Georgia','Arial','system-ui'];
const editorialFont='Cormorant Garamond Italic';
const editorialPreset={'font-family':'"Cormorant Garamond",serif','font-style':'italic','font-weight':'400'};
const status=s=>$('status').textContent=s;
const frame=d=>$(d);
const discovered=registry.sitePages||[];
for(const entry of discovered){if(['index.html','program.html','day-17.html'].includes(entry.file)||entry.redirect)continue;$('page').append(new Option(entry.file==='petersburg-guide.html'?'Гид':entry.title,entry.file))}
function url(p){const standard=discovered.find(x=>x.file===p);const u=new URL(standard?'../'+standard.file:p==='home'||p==='rsvp'?'../index.html':'../program.html',location.href);u.searchParams.set('lang',p==='petersburg-guide.html'?'en':$('copy-language').value==='en'?'en':'ru');u.searchParams.set('typographyPreview','1');u.searchParams.set('v',revision);if(/^\d+$/.test(p))u.searchParams.set('day',p);if(p==='rsvp')u.hash='rsvp';return u}
const zoomKey='wedding-preview-zoom-v1';
const previewZoom={desktop:null,mobile:null};
const validZoom=n=>Number.isInteger(n)&&n>=10&&n<=200;
try{
 const saved=JSON.parse(localStorage.getItem(zoomKey)||'{}');
 for(const d of devs)if(validZoom(saved?.[d]))previewZoom[d]=saved[d];
}catch{}
function fit(){
 if(mode!=='edit')return;
 const canvas=$('canvas'),visible=devs.filter(d=>view==='both'||view===d);
 const gap=parseFloat(getComputedStyle(canvas).columnGap)||0;
 const space=canvas.clientWidth-gap*(visible.length-1)-2*visible.length;
 const availableHeight=Math.max(280,innerHeight-canvas.getBoundingClientRect().top-50)-2;
 const auto=visible.filter(d=>previewZoom[d]===null);
 const reserved=visible.filter(d=>previewZoom[d]!==null).reduce((sum,d)=>sum+sizes[d][0]*previewZoom[d]/100,0);
 const total=auto.reduce((sum,d)=>sum+sizes[d][0],0);
 const autoFactor=auto.length?Math.max(.10,Math.min(1,(space-reserved)/total,availableHeight/Math.max(...auto.map(d=>sizes[d][1])))):1;
 for(const d of devs){
  const f=frame(d),s=f.closest('.screen'),[fw,fh]=sizes[d],input=$('zoom-'+d),autoButton=$('zoom-auto-'+d);
  const automatic=previewZoom[d]===null,shown=visible.includes(d);
  const factor=automatic?autoFactor:previewZoom[d]/100,percent=Math.round(factor*100);
  s.hidden=!shown;
  s.style.width=Math.ceil(fw*factor+2)+'px';f.parentElement.style.width=s.style.width;
  f.parentElement.style.height=Math.ceil(fh*factor+2)+'px';
  f.style.transform='scale('+factor+')';
  s.querySelector('.screen-label').textContent=(d==='desktop'?'Компьютер':'Телефон')+' · '+fw+' px · '+percent+'%';
  if(document.activeElement!==input)input.value=String(percent);
  autoButton.setAttribute('aria-pressed',String(automatic));
 }
}
function setPreviewZoom(d,value){
 previewZoom[d]=value;
 try{localStorage.setItem(zoomKey,JSON.stringify(previewZoom))}catch{}
 fit();
}
for(const d of devs){
 const input=$('zoom-'+d);
 const restore=()=>{const f=frame(d);input.value=String(Math.round(new DOMMatrixReadOnly(getComputedStyle(f).transform).a*100))};
 input.addEventListener('change',()=>{
  if(validZoom(input.valueAsNumber))setPreviewZoom(d,input.valueAsNumber);else restore();
 });
 input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();input.blur()}});
 $('zoom-auto-'+d).addEventListener('click',()=>setPreviewZoom(d,null));
}
new ResizeObserver(fit).observe($('canvas'));addEventListener('resize',fit);
function saveDraft(){try{localStorage.setItem(key,JSON.stringify(changes));localStorage.setItem(weightDraftKey,JSON.stringify(weightDraft));localStorage.setItem(headingDraftKey,JSON.stringify(headingDraft));localStorage.setItem(componentHeadingKey,JSON.stringify(componentHeadingDraft));localStorage.setItem(copyDraftKey,JSON.stringify(copyDraft));localStorage.setItem(spacingDraftKey,JSON.stringify(spacingDraft));localStorage.setItem(tokenDraftKey,JSON.stringify(tokenDraft));localStorage.setItem(dateTimeDraftKey,JSON.stringify(dateTimeDraft));localStorage.setItem(dateTypeDraftKey,JSON.stringify(dateTypeDraft))}catch{}$('save').disabled=!Object.keys(dateTimeDraft).length&&!Object.keys(dateTypeDraft).length&&!Object.keys(weightDraft).length&&!Object.keys(tokenDraft).length&&!Object.keys(spacingDraft).length&&!Object.keys(copyDraft).length&&!Object.keys(headingDraft).length&&!Object.keys(componentHeadingDraft).length&&!Object.values(changes).some(ds=>Object.values(ds).some(p=>Object.keys(p).length));}
function css(d){const newTokens=Object.entries(tokenDraft).map(([id,t])=>'--w-space-'+id+':'+(changes['space.'+id]?.[d]?.value??t[d]+'px')+'!important;').join('');return (newTokens?':root{'+newTokens+'}\n':'')+Object.entries(changes).flatMap(([id,ds])=>{const props=id.startsWith('type.')&&roleById[id.slice(5)]?roleValues(id.slice(5),d):ds[d];if(!props||!Object.keys(props).length)return[];if(id.startsWith('type.')&&roleById[id.slice(5)])return ':root{'+Object.entries(props).filter(([k])=>typeProps.includes(k)).map(([k,v])=>'--w-type-'+id.slice(5)+'-'+k+':'+v+'!important').join(';')+'}';if(id.startsWith('space.')&&spacingById[id.slice(6)])return ':root{--w-space-'+id.slice(6)+':'+props.value+'!important}';const s=byId[id];if(!s)return[];return s.selectors.join(',')+'{'+Object.entries(props).filter(([k])=>!typeProps.includes(k)&&!spacingProps.test(k)).map(([k,v])=>k+':'+v+'!important').join(';')+'}'}).join('\n')}
function apply(doc,d){if(!doc?.head)return;if(doc.defaultView.previewWeddingDateTypes&&doc._wDateTypeDraft!==dateTypeDraft){doc._wDateTypeDraft=dateTypeDraft;doc.defaultView.previewWeddingDateTypes({...savedDateTypes,...dateTypeDraft})}if(doc.defaultView.previewWeddingDateTime&&doc._wDateTimeDraft!==dateTimeDraft){doc._wDateTimeDraft=dateTimeDraft;doc.defaultView.previewWeddingDateTime({...savedDateTime,...dateTimeDraft})}if(doc.defaultView.previewWeddingSpacing&&doc._wSpacingDraft!==spacingDraft){doc._wSpacingDraft=spacingDraft;doc.defaultView.previewWeddingSpacing(spacingDraft)}if(doc.defaultView.previewWeddingCopy&&doc._wCopyDraft!==copyDraft){doc._wCopyDraft=copyDraft;doc.defaultView.previewWeddingCopy(copyDraft)}if(doc.defaultView.previewWeddingHeadingRoles&&(doc._wHeadingDraft!==headingDraft||doc._wComponentHeadingDraft!==componentHeadingDraft)){doc._wHeadingDraft=headingDraft;doc._wComponentHeadingDraft=componentHeadingDraft;doc.defaultView.previewWeddingHeadingRoles(headingDraft,{...savedComponentHeadings,...componentHeadingDraft})}let st=doc.getElementById('visual-editor-override');if(!st){st=doc.createElement('style');st.id='visual-editor-override';doc.head.prepend(st)}const rules='@layer weddingVisualDraft{'+css(d)+'}';if(st.textContent!==rules)st.textContent=rules;const requires=Object.values(changes).some(ds=>familyOf(ds));let link=doc.getElementById('visual-editor-fonts');if(requires&&!link){link=doc.createElement('link');link.rel='stylesheet';link.id='visual-editor-fonts';link.href=new URL('../fonts/fonts.css',location.href).href;doc.head.append(link)}else if(!requires&&link)link.remove()}
function applyAll(){for(const d of devs)try{apply(frame(d).contentDocument,d)}catch{}saveDraft()}
function visible(el){return !!(el&&el.getClientRects().length&&el.ownerDocument.defaultView.getComputedStyle(el).visibility!=='hidden'&&el.getBoundingClientRect().width>0)}
function computed(el){const c=el.ownerDocument.defaultView.getComputedStyle(el),out={};for(const p of ['font-family','font-size','font-weight','font-style','line-height','letter-spacing','color','text-align','background-color','border-radius','padding-top','padding-right','padding-bottom','padding-left','margin-top','margin-bottom','gap','width','max-width','height','opacity','border-color','border-width','border-style'])out[p]=c.getPropertyValue(p);return out}
const repeatedItems=registry.components.filter(c=>c.editorWrapper||c.editorKind==='repeat-item');
const repeatedSelector=c=>c.editorWrapper||c.selectors[0];
const cardSelector=['.day-shell,.guide-card,.pd-activity,.pd-transport-card,.pd-fact,.pd-item,[data-ui="card"]',...repeatedItems.map(repeatedSelector)].join(',');
const cardFor=e=>e.closest('.day-shell')||e.closest(cardSelector);
const ownText=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());
const containerStyles=styles.filter(s=>s.container);
const photoBlocks='figure,.photo-shell,.photo-frame,.day-photo,.welcome-collage,.pd-photo,.pd-activity-photos,.guide-hero';
function layoutParent(e){
 let p=e.parentElement;
 while(p&&p!==e.ownerDocument.body){
   const display=p.ownerDocument.defaultView.getComputedStyle(p).display;
   if(p.localName!=='picture'&&display!=='contents'&&display!=='none')return p;
   p=p.parentElement;
 }
 return null;
}

function containerStyle(e){return containerStyles.find(s=>s.selectors.some(q=>e.matches(q)))||null}
function domAddress(e){
 const parts=[];
 for(let n=e;n&&n!==e.ownerDocument.body;n=n.parentElement){
   let i=1;
   for(let p=n.previousElementSibling;p;p=p.previousElementSibling)if(p.localName===n.localName)i++;
   parts.unshift(n.localName+':nth-of-type('+i+')');
 }
 return 'body>'+parts.join('>');
}
function selectionFor(e,kind,extra={}){return {el:e,kind,address:domAddress(e),...extra}}
function blockSelection(e,photo=false){
 return selectionFor(e,'container',{style:containerStyle(e),label:photo||e.matches(photoBlocks)?'Блок изображения':'Контейнер'});
}
function cardSelection(e){const family=repeatedItems.find(c=>e.matches(repeatedSelector(c)));return selectionFor(e,'card',{style:containerStyle(e)||containerStyle(e.querySelector(':scope > .day')||e),label:family?.label})}
function imageLabel(e){
 if(e.matches('img')){
   const alt=e.getAttribute('alt')?.trim();if(alt)return alt;
   const src=e.currentSrc||e.getAttribute('src')||'';
   if(!src.startsWith('data:'))try{return decodeURIComponent(new URL(src,e.baseURI).pathname.split('/').pop())||'Изображение'}catch{}
 }
 return 'Изображение';
}
const gapMedia='.hero,.hero-approved,.welcome-collage,.welcome-card-estate,.welcome-card-city,.welcome-program-divider,.bridge-scene,.day-photo,.pd-photo,.pd-activity-photos,.guide-hero,figure';
const gapPeer=gapMedia+',.welcome,.welcome-grid,.welcome-text,.welcome-text h2,.hero-cta,.program,.program>h2,.rsvp,.pd-activity,.pd-activity>p,.pd-section>h4,.pd-section>p,.guide-card,.guide-card>p';
const gapNumber=n=>String(Math.round(n*10)/10)+' px';
const containsPoint=(r,x,y)=>x>=r.left&&x<=r.right&&y>=r.top&&y<=r.bottom;
function textAtPoint(el,x,y){
 const holder=el.closest('[data-w-type],h1,h2,h3,h4,h5,h6,p,li,figcaption,label');
 if(!holder)return false;
 const doc=el.ownerDocument,range=doc.createRange(),walker=doc.createTreeWalker(holder,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  if(!walker.currentNode.data.trim())continue;range.selectNodeContents(walker.currentNode);
  if([...range.getClientRects()].some(r=>r.width>0&&r.height>0&&containsPoint(r,x,y)))return true;
 }
 return false;
}
function gapPair(a,b,axis){
 const r=a.getBoundingClientRect(),s=b.getBoundingClientRect();
 if(!r.width||!r.height||!s.width||!s.height)return null;
 const start=axis==='y'?r.bottom:r.right,end=axis==='y'?s.top:s.left;
 const crossStart=axis==='y'?Math.max(r.left,s.left):Math.max(r.top,s.top),crossEnd=axis==='y'?Math.min(r.right,s.right):Math.min(r.bottom,s.bottom);
 return end-start>=3&&crossEnd>crossStart?{start,end,crossStart,crossEnd,value:end-start}:null;
}
function gapTarget(el,x,y){
 if(!el?.closest||el.closest('img,svg,button,a,input,time,textarea,select,dialog,form,nav,.wedding-site-header,.programme-sticky,[role=tab],[contenteditable]')||textAtPoint(el,x,y))return null;
 const doc=el.ownerDocument;
 const boxes=[...doc.querySelectorAll(gapPeer)].filter(n=>visible(n)&&parseFloat(doc.defaultView.getComputedStyle(n).opacity)>0);
 let best=null,score=Infinity;
 for(const axis of ['y','x']){
  const main=axis==='y'?y:x,cross=axis==='y'?x:y;
  const before=[],after=[];
  for(const node of boxes){
   const b=node.getBoundingClientRect();
   const lo=axis==='y'?b.top:b.left,hi=axis==='y'?b.bottom:b.right;
   const c1=axis==='y'?b.left:b.top,c2=axis==='y'?b.right:b.bottom;
   if(cross<c1||cross>c2)continue;
   if(main>hi&&main-hi<240)before.push({node,delta:main-hi});
   if(main<lo&&lo-main<240)after.push({node,delta:lo-main});
  }
  before.sort((a,b)=>a.delta-b.delta);after.sort((a,b)=>a.delta-b.delta);
  for(const a of before.slice(0,6))for(const b of after.slice(0,6)){
   if(!a.node.matches(gapMedia)&&!b.node.matches(gapMedia))continue;
   if(a.node.contains(b.node)||b.node.contains(a.node))continue;
   if(a.delta+b.delta>=score||!gapPair(a.node,b.node,axis))continue;
   score=a.delta+b.delta;best={before:a.node,after:b.node,axis};
  }
 }
 if(!best)return null;
 const pair=[domAddress(best.before),domAddress(best.after)];
 if(!pair.every(Boolean))return null;
 return selectionFor(best.before,'gap',{pair,axis:best.axis});
}
function renderGap(host,fields){
 let current=null;
 for(const d of devs){
  const doc=frame(d).contentDocument;
  const nodes=selected.pair.map(q=>doc?.querySelector(q));
  const box=nodes.every(visible)&&gapPair(nodes[0],nodes[1],selected.axis);
  const p=document.createElement('p');p.className='usage-note';p.dataset.gapDevice=d;
  if(box){p.dataset.gapPx=box.value.toFixed(3);p.dataset.gapBefore=selected.pair[0];p.dataset.gapAfter=selected.pair[1];p.dataset.gapAxis=selected.axis;}
  p.textContent=(d==='desktop'?'ПК: ':'Телефон: ')+(box?gapNumber(box.value):'на этом экране такого промежутка нет');
  fields.append(p);
  if(d===target&&box)current=nodes;
 }
 host.innerHTML='<h2>Промежуток между блоками</h2><p>Фактическое расстояние от края до края, в CSS-пикселях. Это не один отступ из дизайн-системы.</p>';
 $('controls').hidden=false;$('open-style').hidden=true;$('reset-style').hidden=true;
 document.querySelectorAll('[data-target]').forEach(b=>{b.classList.toggle('active',b.dataset.target===target);b.setAttribute('aria-pressed',String(b.dataset.target===target))});
 const desc=document.createElement('p');desc.className='usage-note';desc.textContent='Прозрачное место внутри файла изображения и декоративная обрезка не входят в этот замер. Если отступы соседей схлопываются, их нельзя просто сложить.';fields.append(desc);
 if(!current)return;
 const [before,after]=current,axis=selected.axis;
 let parent=before.parentElement;while(parent&&!parent.contains(after))parent=parent.parentElement;
 const sideA=axis==='y'?'bottom':'right',sideB=axis==='y'?'top':'left';
 const candidates=[],seen=new Set();
 const offer=(node,prop,label)=>{
  if(!node||!visible(node))return;
  const key=domAddress(node)+' '+prop;if(seen.has(key))return;seen.add(key);
  const css=node.ownerDocument.defaultView.getComputedStyle(node),scope=spacingScopeFor(node);
  const token=knownSpacingId(node.getAttribute('data-w-space-'+prop)||css.getPropertyValue('--w-bound-'+prop).trim());
  const value=css.getPropertyValue(prop).trim();
  if(!Number.isFinite(parseFloat(value))||Math.abs(parseFloat(value))<.05)return;
  candidates.push({node,prop,label,token,value,scope});
 };
 const child=(node)=>{while(node.parentElement&&node.parentElement!==parent)node=node.parentElement;return node};
 const a=parent?child(before):before,b=parent?child(after):after;
 offer(before,'margin-'+sideA,'Отступ первого блока');
 offer(after,'margin-'+sideB,'Отступ второго блока');
 if(a!==before){offer(a,'margin-'+sideA,'Отступ контейнера первого блока');offer(a,'padding-'+sideA,'Внутренний отступ контейнера первого блока');}
 if(b!==after){offer(b,'margin-'+sideB,'Отступ контейнера второго блока');offer(b,'padding-'+sideB,'Внутренний отступ контейнера второго блока');}
 if(parent&&a!==b&&/(grid|flex)/.test(parent.ownerDocument.defaultView.getComputedStyle(parent).display))
   offer(parent,axis==='y'?'row-gap':'column-gap','Интервал общего контейнера');
 const section=document.createElement('fieldset');section.className='group';section.innerHTML='<legend>Связанные настройки</legend>';
 const explanation=document.createElement('p');explanation.className='usage-note';explanation.textContent=candidates.length?'Значения около выбранных границ. Итог также зависит от геометрии и размещения блоков.':'У выбранных краёв нет ненулевого отступа или интервала. Расстояние может задаваться размерами, расположением или пустой областью внутри контейнера.';section.append(explanation);
 for(const {node,prop,label,token,value,scope} of candidates){
   const row=document.createElement(scope.key?'button':'p');row.dataset.gapControl=prop;
   row.textContent=label+' · '+value+(token?' · '+spacingById[token].label:'');
   if(scope.key){row.type='button';row.onclick=()=>{pick(blockSelection(node),target);spacingSide={key:scope.key,prop};renderSelection();fields.querySelector('[data-spacing-property="'+prop+'"]')?.focus();};}
   else row.className='usage-note';
   section.append(row);
 }
 fields.append(section);
}
function identify(el){
 if(!el?.closest)return null;
 const card=cardFor(el);
 if(card===el&&repeatedItems.some(c=>el.matches(repeatedSelector(c))))return cardSelection(card);
 const image=el.closest('img');
 if(image)return selectionFor(image,'image');
 if(card&&el.closest('.day-card-hit'))return cardSelection(card);
 // The date and title are selectable separately; only the outer whitespace selects the group.
 const welcomeDate=el.closest('.welcome-event .welcome-date'),welcomeTitle=el.closest('.welcome-event .welcome-day-title');
 const weddingDay=welcomeDate||welcomeTitle||el.closest('.welcome-event')||(el.matches('.welcome-main-day')?el.querySelector(':scope > .welcome-event'):null);
 if(weddingDay)return selectionFor(weddingDay,'text',{style:byId[weddingDay.dataset.wComponent]||null,role:weddingDay.dataset.wType||'h4',headingKey:weddingDay.dataset.wHeadingKey,welcomePart:welcomeDate?'.welcome-event .welcome-date':welcomeTitle?'.welcome-event .welcome-day-title':'.welcome-event'});
 const heading=el.closest('[data-w-heading-key]');
 const typed=heading||el.closest('[data-w-type]');
 if(typed&&(!card||card.contains(typed)&&typed!==card)){
   const role=typed.dataset.wType;
   const wrapper=card&&typed.querySelector('[data-w-type],img')&&!ownText(typed)&&!heading;
   if(roleById[role]&&!wrapper){
     const component=byId[typed.dataset.wComponent];
     return selectionFor(typed,'text',{style:component?.typography?component:null,role,headingKey:typed.dataset.wHeadingKey});
   }
 }
 // Plain captions and specialist editorial tags may have no style binding yet.
 if(ownText(el)&&el.ownerDocument.defaultView.getWeddingTextFragments?.(el).length)
   return selectionFor(el,'text',{role:roleById[el.dataset.wType]?.id||null,headingKey:el.dataset.wHeadingKey});
 const photo=el.closest(photoBlocks);
 if(photo&&(!card||card.contains(photo)))return blockSelection(photo,true);
 if(card)return cardSelection(card);
 // Real CSS background images can be inspected without treating gradients as pictures.
 if(/(?:url|image-set)\(/.test(el.ownerDocument.defaultView.getComputedStyle(el).backgroundImage))return selectionFor(el,'background');
 for(let n=el;n&&n!==el.ownerDocument.body;n=n.parentElement){
   const style=containerStyle(n);if(style||n.hasAttribute('data-w-layout')||n.hasAttribute('data-ui'))return blockSelection(n);
 }
 return el.closest('main')?blockSelection(el):null;
}
function collect(d){}
function refreshInspectorMode(){
 for(const d of devs)try{
  const doc=frame(d).contentDocument;
  doc?.documentElement?.toggleAttribute('data-editor-inspecting',$('inspect').checked);
  if(!$('inspect').checked)doc?.querySelector('[data-editor-hover]')?.removeAttribute('data-editor-hover');
 }catch{}
}
$('inspect').addEventListener('change',refreshInspectorMode);
function bindFrame(f,d){let doc;try{doc=f.contentDocument;if(!doc?.body)return}catch{return}apply(doc,d);if(!loaded.has(doc)){loaded.add(doc);const st=doc.createElement('style');st.textContent='[data-editor-selected]{outline:2px solid #6c9854!important;outline-offset:3px!important}[data-editor-hover]:not([data-editor-selected]){outline:1px dashed #6c9854!important;outline-offset:2px!important;cursor:crosshair!important}[data-editor-inspecting] :is(iframe,.day-card-hit){pointer-events:none!important}[data-editor-inspecting] img{pointer-events:auto!important}';doc.head.append(st);let hover=null;
doc.addEventListener('pointermove',ev=>{hover?.removeAttribute('data-editor-hover');hover=null;if(!$('inspect').checked)return;hover=identify(ev.target)?.el||null;hover?.setAttribute('data-editor-hover','')});
doc.addEventListener('pointerleave',()=>{hover?.removeAttribute('data-editor-hover');hover=null});
// Capture on Window before guest handlers on Document or individual controls.
const win=doc.defaultView;
function intercept(ev){
 if(!$('inspect').checked)return;
 if(ev.type==='keydown'||ev.type==='keyup'){
  if(!['Enter',' '].includes(ev.key)||!ev.target.closest?.('a,button,input,select,textarea,summary,[role="button"],video,[contenteditable]'))return;
 }
 ev.stopImmediatePropagation();
 // Leave touch scrolling native. Cancel activation and mouse focus, not gestures.
 if(ev.cancelable&&!ev.type.startsWith('touch'))ev.preventDefault();
 if(ev.type!=='click'&&!(ev.type==='keydown'&&!ev.repeat))return;
 const found=(ev.type==='click'&&ev.detail>0?gapTarget(ev.target,ev.clientX,ev.clientY):null)||identify(ev.target);
 if(found){pick(found,d);status('');return}
 selected?.el?.removeAttribute('data-editor-selected');
 selected=null;
 renderSelection();
 status('У этого элемента нет настроек. Выберите текст или компонент.');
}
for(const type of ['pointerdown','pointerup','mousedown','mouseup','touchstart','touchend','click','auxclick','dblclick','keydown','keyup'])win.addEventListener(type,intercept,{capture:true,passive:false});
doc.addEventListener('submit',ev=>{ev.preventDefault();ev.stopImmediatePropagation()},true);
const ob=new MutationObserver(records=>{if(records.some(x=>x.type==='childList'&&x.target.closest?.('main,.programme-detail,.rsvp'))){requestAnimationFrame(()=>{apply(doc,d);collect(d)})}});ob.observe(doc.body,{childList:true,subtree:true});
doc.documentElement.dataset.visualEditorReady='true';refreshInspectorMode();}collect(d);doc.fonts.ready.then(()=>{collect(d);if(mode==='system')renderCatalog()});if(page==='rsvp')setTimeout(()=>doc.querySelector('.rsvp')?.scrollIntoView(),100)}
for(const d of devs)frame(d).onload=()=>bindFrame(frame(d),d);
setInterval(()=>{for(const d of devs)try{const f=frame(d),doc=f.contentDocument;if(doc?.documentElement?.dataset.wTypographyReady&&!loaded.has(doc))bindFrame(f,d)}catch{}},150);
function load(p){page=p;$('page').value=p;$('copy-language').options[0].textContent='Язык страницы · '+(p==='petersburg-guide.html'?'English':'Русский');selected?.el?.removeAttribute('data-editor-selected');selected=null;renderSelection();for(const d of devs){const f=frame(d),href=url(p).href;if(f.src!==href)f.src=href;}}
window.showWeddingPage=(path,day,hash)=>{const file=new URL(path,location.href).pathname.split('/').pop();load(discovered.some(x=>x.file===file&&!['index.html','program.html','day-17.html'].includes(file))?file:path.includes('program')?(day||'20'):hash?.includes('rsvp')?'rsvp':'home')};
window.syncWeddingDay=(day,source)=>{if(page===day)return;if(selected?.el?.closest('#programme-panel')){selected.el.removeAttribute('data-editor-selected');selected=null;renderSelection()}page=day;$('page').value=day;for(const d of devs){const w=frame(d).contentWindow;if(w!==source&&typeof w.setWeddingProgrammeDay==='function')w.setWeddingProgrammeDay(day)}};
function pick(found,d){if(!found?.el?.isConnected||!found.el.ownerDocument.defaultView||found.el.ownerDocument!==frame(d).contentDocument)return;selected?.el?.removeAttribute('data-editor-selected');spacingSide=null;selected=found;target=d;if(found.kind!=='gap')found.el.setAttribute('data-editor-selected','');renderSelection()}
function matchTarget(){if(!selected)return null;const doc=frame(target).contentDocument;if(!doc?.defaultView)return null;if(selected.el.ownerDocument===doc&&selected.el.isConnected)return selected.el;if(selected.welcomePart){const part=doc.querySelector(selected.welcomePart);return visible(part)?part:null;}if(selected.headingKey)return [...doc.querySelectorAll('[data-w-heading-key]')].find(e=>e.dataset.wHeadingKey===selected.headingKey&&visible(e))||null;const same=selected.address&&doc.querySelector(selected.address);if(visible(same))return same;if(selected.kind==='image'||selected.kind==='background'||selected.kind==='card'||selected.kind==='container')return null;const selectors=selected.style?.selectors.join(',')||('[data-w-type="'+selected.role+'"]');return [...doc.querySelectorAll(selectors)].find(visible)}
const typography=[['font-family','Шрифт · общий для ПК и телефона','font'],['font-size','Размер, px','px'],['font-weight','Насыщенность','weight'],['font-style','Начертание','style'],['line-height','Межстрочный, %','line'],['letter-spacing','Межбуквенный, em','em']];
const layout=[['color','Цвет текста','color'],['text-align','Выравнивание','align'],['max-width','Макс. ширина','max'],['background-color','Фон','color'],['border-radius','Скругление','px0'],['opacity','Прозрачность, %','opacity']];
function rgbHex(v){const m=v.match(/[\d.]+/g);return m&&m.length>=3?'#'+m.slice(0,3).map(n=>Math.round(+n).toString(16).padStart(2,'0')).join(''):'#000000'}
function formValue(prop,kind,c){const v=c[prop]??'';if(kind==='em')return v.endsWith('em')?parseFloat(v):Math.round((parseFloat(v)||0)/parseFloat(c['font-size'])*1000)/1000;if(kind==='font')return v.split(',')[0].trim().replace(/["']/g,'');if(kind==='color')return rgbHex(v);if(kind==='line')return Math.round((parseFloat(v)||parseFloat(c['font-size'])*1.2)/parseFloat(c['font-size'])*1000)/10;if(kind==='opacity')return Math.round(parseFloat(v)*100);if(['px','px0','signed','spacing','max'].includes(kind))return parseFloat(v)||0;return v}
function convert(kind,v){if(kind==='font')return '"'+v+'",'+(v==='Great Vibes'?'cursive':['Manrope','Arial','system-ui'].includes(v)?'sans-serif':'serif');if(kind==='em')return (+v)+'em';if(kind==='line')return String(+v/100);if(kind==='opacity')return String(+v/100);if(['px','px0','signed','spacing'].includes(kind))return (+v)+'px';if(kind==='max')return +v===0?'none':(+v)+'px';return v}
function roleValues(role,d){
 const t=roleById[role],draft=changes['type.'+role],exception=weightException(role);
 const merged={...t.properties,...t[d],...(draft?.[d]||{})};
 for(const k of sharedKeys(exception)){
  merged[k]=fromBoth(draft,k)??(k==='font-weight'?t.desktop[k]??t.mobile[k]:undefined)??t.properties[k];
 }
 return merged;
}
function roleControls(role,d){const c=roleValues(role,d);return {...c,'line-height':parseFloat(c['line-height'])*parseFloat(c['font-size'])+'px'}}
function setChange(id,d,prop,value){
 changes[id]??={};
 const assign=(k,v)=>{const device=id.startsWith('type.')&&sharedKeys(weightException(id.slice(5))).includes(k)?'desktop':d;(changes[id][device]??={})[k]=v};
 if(prop==='font-family'&&value===editorialFont){for(const [k,v] of Object.entries(editorialPreset))assign(k,v);}
 else assign(prop,value);
 applyAll();status('Изменения не сохранены в дизайн-систему.');
}
function appendWeightException(parent,role,rerender){
 const label=document.createElement('label');label.className='usage-note weight-override';
 const toggle=document.createElement('input');toggle.type='checkbox';toggle.dataset.weightException=role;toggle.checked=weightException(role);
 toggle.addEventListener('change',()=>{
   const desktopWeight=roleValues(role,'desktop')['font-weight'],mobileWeight=roleValues(role,'mobile')['font-weight'];
   weightDraft[role]=toggle.checked;
   const id='type.'+role,draft=changes[id]??={};
   (draft.desktop??={})['font-weight']=desktopWeight;
   if(toggle.checked)(draft.mobile??={})['font-weight']=mobileWeight;
   else if(draft.mobile)delete draft.mobile['font-weight'];
   applyAll();rerender();status('Изменения не сохранены в дизайн-систему.');
   document.querySelector((mode==='system'?'#system-view ':'#fields ')+'[data-weight-exception="'+role+'"]')?.focus();
 });
 label.append(toggle,document.createTextNode(' Раздельная насыщенность для ПК и телефона (исключение)'));parent.append(label);
}

function put(prop,value){if(!selected)return;if(typeProps.includes(prop)){if(selected.role)setChange('type.'+selected.role,target,prop,value)}else if(selected.style&&!spacingProps.test(prop))setChange(selected.style.id,target,prop,value)}
function addField(parent,desc,c,onValue=put){const [prop,label,kind]=desc;const wrap=document.createElement('label');wrap.className='field'+(kind==='font'?' wide':'');const caption=document.createElement('span');caption.textContent=label;wrap.append(caption);let input;const v=formValue(prop,kind,c);
const options=kind==='font'?[...new Set([v,...fonts,editorialFont])]:kind==='weight'?['100','200','300','400','500','600','700','800','900']:kind==='style'?['normal','italic','oblique']:kind==='align'?['start','left','center','right','end','justify']:null;
if(options){input=document.createElement('select');for(const opt of options)input.add(new Option(opt===editorialFont?'Cormorant Garamond · курсив 400':opt==='normal'?'Прямое':opt==='italic'?'Курсив':opt,opt));input.value=String(v)}else{input=document.createElement('input');input.type=kind==='color'?'color':'number';if(input.type==='number'){input.step=kind==='em'?'.005':kind==='spacing'||kind==='px'||kind==='line'?'.1':'1';input.min=kind==='em'?'-0.15':kind==='px'?'16':kind==='line'?'60':kind==='signed'?'-500':kind==='spacing'?'-20':'0';input.max=kind==='em'?'0.2':kind==='line'?'250':kind==='opacity'?'100':kind==='px'?'200':kind==='spacing'?'20':'2000'}input.value=String(v)}
input.dataset.property=prop;input.addEventListener('input',()=>{if(input.value===''||!input.checkValidity())return;if(kind==='font'&&input.value===editorialFont){
  onValue(prop,editorialFont);input.value='Cormorant Garamond';
  for(const key of ['font-style','font-weight']){const field=parent.querySelector('[data-property="'+key+'"]');if(field)field.value=editorialPreset[key]}
}else{
  onValue(prop,convert(kind,input.value));

}});wrap.append(input);parent.append(wrap)}
// Read actual browser-computed values, never label the configured token as a measured value.
function measuredSpacing(e,prop){return e.ownerDocument.defaultView.getComputedStyle(e).getPropertyValue(prop).trim()||'—'}
function expectedSpacing(id,d){return changes['space.'+id]?.[d]?.value??spacingById[id][d]+'px'}
function sectionActual(d,id){
 const doc=frame(d).contentDocument;
 if(!doc?.documentElement?.dataset.wTypographyReady||doc.defaultView.innerWidth!==sizes[d][0])return 'Предпросмотр ещё не загружен';
 const values=[...doc.querySelectorAll('[data-w-layout~=section]')].flatMap(e=>{
   const css=doc.defaultView.getComputedStyle(e);
   if(!e.getClientRects().length||css.display==='none')return [];
   return ['padding-top','padding-bottom'].filter(p=>(e.getAttribute('data-w-space-'+p)||css.getPropertyValue('--w-bound-'+p).trim())===id).map(p=>css.getPropertyValue(p));
 });
 if(!values.length)return 'На этой странице нет применений';
 return 'Факт: '+[...new Set(values)].join(' · ')+' · сторон: '+values.length+(values.every(v=>v===expectedSpacing(id,d))?'':' · расхождение');
}
function nodeForDevice(e,d,key){
 const doc=frame(d).contentDocument;
 if(!doc?.defaultView?.weddingElementIdentity)return null;
 if(doc===e.ownerDocument)return e;
 const path=domAddress(e);
 let matching=null;
 try{matching=path?doc.querySelector(path):null}catch{}
 if(matching&&doc.defaultView.weddingElementIdentity(matching)===key)return matching;
 return [...doc.body.querySelectorAll(e.localName)].find(node=>doc.defaultView.weddingElementIdentity(node)===key)||null;
}
function currentSpace(id,prop){return Object.hasOwn(spacingDraft[id]||{},prop)?spacingDraft[id][prop]:savedSpacing[id]?.[prop]}
function editSpaceAssignment(id,prop,value){
 const draft={...spacingDraft[id]};
 const previous=savedSpacing[id]||{};
 if(Object.hasOwn(previous,prop)&&previous[prop]===value)delete draft[prop];else draft[prop]=value;
 spacingDraft={...spacingDraft};
 if(Object.keys(draft).length)spacingDraft[id]=draft;else delete spacingDraft[id];
 applyAll();renderSelection();status('Отступ изменён у всех элементов этого компонента, на обоих экранах.');
}
function editSpacingToken(id){
 catalogHighlight=null;showMode('system');
 requestAnimationFrame(()=>document.getElementById('space-'+id)?.scrollIntoView({block:'center'}));
}
// The box diagram does not own persistence. A shared role can use the
// same control with a different scope resolver and reset measurement.
function spacingScopeFor(e){
 const scope=e.ownerDocument.defaultView.weddingSpacingScope?.(e);
 const key=scope?.key?.startsWith('component.')?scope.key:null;
 return {
   key, label:scope?.label?'Отступы · '+scope.label:'Отступы элемента', shared:!!key,
   current:prop=>{
     if(!key)return null;
     if(Object.hasOwn(spacingDraft[key]||{},prop)||Object.hasOwn(savedSpacing[key]||{},prop))return currentSpace(key,prop);
     return e.getAttribute('data-w-space-'+prop);
   },
   apply:(prop,token)=>{if(key)editSpaceAssignment(key,prop,token)},
   systemValue(node,prop){
     if(!node)return 'не отображается';
     const attr='data-w-space-'+prop,assignment=node.getAttribute(attr);
     if(assignment===null)return measuredSpacing(node,prop);
     // Measure the actual CSS cascade without this side’s assignment. Do not
     // reset any other side or publish anything; restore within the same task.
     node.removeAttribute(attr);
     try{return measuredSpacing(node,prop)}finally{node.setAttribute(attr,assignment)}
   },
 };
}
function layoutMeasurements(e,fields){
 const key=e.ownerDocument.defaultView.weddingElementIdentity?.(e);
 const scope=spacingScopeFor(e);
 const box=document.createElement('fieldset');box.className='group';box.id='inspector-layout-measurements';
 const title=document.createElement('legend');title.textContent=scope.label;
 const help=document.createElement('p');help.className='usage-note';
 help.textContent='Нажмите на сторону прямоугольника. Значение на схеме — для выбранного экрана. '+(scope.shared?'Назначение действует на все элементы этого стиля, на обоих экранах.':'Для этого блока нет отдельного стиля отступов. Выберите его общий компонент.');
 box.append(title,help);
 const nodes=Object.fromEntries(devs.map(d=>[d,nodeForDevice(e,d,key)]));
 const css=e.ownerDocument.defaultView.getComputedStyle(e);
 const labels=Object.fromEntries(spacingFields);
 const showGap=devs.some(d=>nodes[d]&&/(grid|flex)/.test(nodes[d].ownerDocument.defaultView.getComputedStyle(nodes[d]).display))||/(grid|flex)/.test(css.display);
 const active=spacingSide&&spacingSide.key===scope.key&&(showGap||!spacingSide.prop.endsWith('gap'))?spacingSide.prop:null;
 const prefix={desktop:'ПК: ',mobile:'Телефон: '};
 const read=(node,prop)=>node?measuredSpacing(node,prop):'не отображается';
 const describe=a=>devs.map(d=>prefix[d]+a[d]).join(' · ');
 const labelSide=(prop)=>labels[prop];
 const outer=document.createElement('div'),inner=document.createElement('div');
 for(const [frame,style,caption] of [[outer,'outside','Внешние отступы'],[inner,'inside','Внутренние отступы']]){
   frame.className='box-model-frame '+style;frame.setAttribute('role','group');frame.setAttribute('aria-label',caption);
 }
 const legend=document.createElement('div');legend.className='box-model-key';
 for(const [className,title] of [['outside','Снаружи'],['inside','Внутри']]){
   const label=document.createElement('span');label.className=className;label.textContent=title;legend.append(label);
 }
 box.append(legend);
 function side(prop){
   const b=document.createElement('button');b.type='button';b.className='box-model-side';b.dataset.spacingSide=prop;
   const val=Object.fromEntries(devs.map(d=>[d,read(nodes[d],prop)]));
   const span=document.createElement('span');
   span.textContent=nodes[target]?val[target]:'—';b.append(span);
   const full=document.createElement('span');full.className='box-model-a11y';full.dataset.layoutMeasure=prop;full.textContent=describe(val);b.append(full);
   b.setAttribute('aria-label',labelSide(prop)+'; '+describe(val));
   b.setAttribute('aria-controls','spacing-token-editor');
   b.setAttribute('aria-expanded',String(active===prop));b.disabled=!scope.key;
   b.onclick=()=>{spacingSide={key:scope.key,prop};renderSelection();document.querySelector('[data-spacing-property="'+prop+'"]')?.focus()};
   return b;
 }
 for(const name of ['top','right','bottom','left']){
   const m=side('margin-'+name),p=side('padding-'+name);m.style.gridArea=name;p.style.gridArea=name;outer.append(m);inner.append(p);
 }
 const center=document.createElement('span');center.className='box-model-element';center.textContent='Блок';inner.append(center);
 outer.append(inner);box.append(outer);
 if(showGap){
   const gaps=document.createElement('div');gaps.className='box-model-gaps';
   for(const prop of ['row-gap','column-gap']){
     const field=document.createElement('div');field.className='box-model-gap';
     const caption=document.createElement('span');caption.textContent=labelSide(prop);field.append(caption,side(prop));gaps.append(field);
   }
   box.append(gaps);
 }
 const editor=document.createElement('div');editor.id='spacing-token-editor';editor.className='spacing-token-editor';editor.hidden=!active;box.append(editor);
 if(active){
   const standard=knownSpacingId(css.getPropertyValue('--w-bound-'+active).trim());
   const use=scope.current(active);
   const liveValues=Object.fromEntries(devs.map(d=>[d,read(nodes[d],active)]));
   const system=Object.fromEntries(devs.map(d=>[d,scope.systemValue(nodes[d],active)]));
   const field=document.createElement('label');field.className='field';
   const cap=document.createElement('span');cap.textContent=labelSide(active);
   const select=document.createElement('select');select.dataset.spacingProperty=active;
   select.add(new Option('Система'+(standard?' · '+spacingById[standard].label:'')+' · '+describe(system),''));
   for(const t of spacingRoles)select.add(new Option(t.label+' · '+expectedSpacing(t.id,'desktop')+' / '+expectedSpacing(t.id,'mobile'),t.id));
   select.value=use||'';select.disabled=!scope.key;
   select.onchange=()=>{scope.apply(active,select.value||null);document.querySelector('[data-spacing-property="'+active+'"]')?.focus()};
   select.onkeydown=ev=>{if(ev.key==='Escape'){ev.preventDefault();spacingSide=null;renderSelection();document.querySelector('[data-spacing-side="'+active+'"]')?.focus()}};
   const actual=document.createElement('p');actual.className='usage-note';actual.textContent=describe(liveValues);
   field.append(cap,select,actual);editor.append(field);
   const token=use||standard;
   if(spacingById[token]){const link=document.createElement('button');link.type='button';link.textContent='Общий токен';link.dataset.spacingRole=token;link.onclick=()=>editSpacingToken(token);editor.append(link)}
 }
 fields.append(box);
}
function knownSpacingId(key){return Object.hasOwn(spacingById,key)?key:null}
function dateTimeFields(e,fields){
 const scope=dateScopeFor(e);
 const binding=scope&&dateTimeById[scope.id];if(!binding)return false;
 const box=document.createElement('fieldset');box.className='group';box.dataset.dateTimeRole=binding.id;
 const title=document.createElement('legend');title.textContent='Дата и время · '+binding.label;
 const typeLabel=document.createElement('label'),typeCaption=document.createElement('span'),typeSelect=document.createElement('select');
 typeLabel.className='field wide';typeCaption.textContent='Шрифт и настройки текста';typeSelect.id='inspector-date-type';
 typeSelect.add(new Option('Существующая типографика',''));
 for(const type of dateTypes)typeSelect.add(new Option(type.label+' · '+type.name,type.id));
 typeSelect.value=currentDateType(binding.id)||'';
 typeSelect.onchange=()=>{
   const value=typeSelect.value||null;
   dateTypeDraft={...dateTypeDraft};
   if(value===(savedDateTypes[binding.id]??null))delete dateTypeDraft[binding.id];
   else dateTypeDraft[binding.id]=value;
   applyAll();renderSelection();
   status('Типографика применена к общей роли: '+binding.label+'. Оформление и текст не изменены.');
 };
 const editTypes=document.createElement('button');editTypes.type='button';editTypes.id='inspector-open-date-types';editTypes.textContent='Шрифты и настройки дат';
 editTypes.onclick=()=>openDateTypography(currentDateType(binding.id));
 typeLabel.append(typeCaption,typeSelect);
 const note=document.createElement('p');note.className='usage-note';
 note.textContent=binding.id==='programme.selected-day'
   ?'Типографика применяется ко всем вкладкам дат. Оформление меняет только выделение выбранной вкладки.'
   :'Применяется ко всем элементам этой роли на сайте, на компьютере и телефоне.';
 const label=document.createElement('label');label.className='field';
 const caption=document.createElement('span');caption.textContent='Оформление';
 const select=document.createElement('select');select.id='inspector-date-time-variant';
 for(const [id,preset] of Object.entries(dateTimeVariants)){const op=document.createElement('option');op.value=id;op.textContent=preset.label;select.append(op)}
 select.value=currentDateTime(binding);
 const fallback=dateTimeVariants[binding.variant],reset=document.createElement('button');reset.type='button';reset.id='inspector-reset-date-appearance';
 reset.textContent='Вернуть «'+fallback.label+'»';reset.disabled=select.value===binding.variant;
 const choose=value=>{
  if(!Object.hasOwn(dateTimeVariants,value))return;
  dateTimeDraft={...dateTimeDraft};
  if(value===(savedDateTime[binding.id]??binding.variant))delete dateTimeDraft[binding.id];
  else dateTimeDraft[binding.id]=value;
  select.value=value;reset.disabled=value===binding.variant;
  applyAll();status('«'+dateTimeVariants[value].label+'» применено к общей роли: '+binding.label+'.');
 };
 select.onchange=()=>choose(select.value);reset.onclick=()=>choose(binding.variant);
 label.append(caption,select);box.append(title,note,typeLabel,editTypes,label,reset);fields.append(box);return true;
}
function renderSelection(){const host=$('selection'),fields=$('fields');fields.replaceChildren();if(!selected){host.innerHTML='<h2>Выберите элемент</h2><p>Нажмите на текст или компонент сайта.</p>';$('controls').hidden=true;return}
if(selected.kind==='gap'){renderGap(host,fields);return;}
const picked=matchTarget()||selected.el;if(!picked.isConnected||!picked.ownerDocument.defaultView){selected=null;return renderSelection()}
const s=selected.style,e=picked,role=roleById[selected.role],media=selected.kind==='image'||selected.kind==='background';
const kindLabel=media?(selected.kind==='background'?'Фоновое изображение':'Изображение'):selected.kind==='card'?(selected.label||'Карточка'):selected.kind==='container'?(selected.label||'Контейнер'):'Текст сайта';
const label=media||selected.kind==='card'||selected.kind==='container'?kindLabel:role?role.label+' · '+role.name:(s?.label||kindLabel);
const imageCaption=media?imageLabel(e):null;
const slot=selected.kind==='text'?e.ownerDocument.defaultView.weddingComponentTypographyScope?.(e):null;
const breadcrumb=slot?slot.component+' → '+slot.label:s?s.component.label+' / '+s.label:kindLabel;
host.innerHTML='<div class="crumb">'+esc(breadcrumb)+(role?' / '+esc(role.label):'')+'</div><h2>'+esc(label)+'</h2><p>'+esc(role?.description||s?.description||'')+'</p>'+(imageCaption?'<p class="usage-note">'+esc(imageCaption)+'</p>':'');
const dateRole=dateScopeFor(e),hasDateType=!!(dateRole&&currentDateType(dateRole.id));
$('controls').hidden=false;$('open-style').hidden=!role||hasDateType;$('reset-style').hidden=(!role&&!s)||hasDateType;
document.querySelectorAll('[data-target]').forEach(b=>(b.classList.toggle('active',b.dataset.target===target),b.setAttribute('aria-pressed',String(b.dataset.target===target))));
dateTimeFields(e,fields);
const layoutNode=selected.kind==='background'?e:layoutParent(e);
if(layoutNode){const note=document.createElement('p');note.className='usage-note';note.textContent='Родитель: '+(containerStyle(layoutNode)?.component?.label||layoutNode.getAttribute('aria-label')||layoutNode.localName+(layoutNode.id?' #'+layoutNode.id:''));fields.append(note)}
if(layoutNode&&(media||selected.kind==='container'||selected.kind==='card')){
 const parentButton=document.createElement('button');parentButton.type='button';parentButton.id='inspector-select-image-block';
 parentButton.textContent=media?'Выбрать блок изображения':'Выбрать внешний блок';
 parentButton.onclick=()=>pick(!media&&layoutNode.matches(cardSelector)?cardSelection(layoutNode):blockSelection(layoutNode,media),target);fields.append(parentButton);
}
const enclosingCard=cardFor(e);
if(enclosingCard&&selected.kind!=='card'){
 const button=document.createElement('button');button.type='button';button.id='inspector-select-card';const family=repeatedItems.find(c=>enclosingCard.matches(repeatedSelector(c)));button.textContent=family?'Выбрать '+family.label.toLowerCase():'Выбрать карточку';button.onclick=()=>pick(cardSelection(enclosingCard),target);fields.append(button);
}
if(media){
 const css=e.ownerDocument.defaultView.getComputedStyle(e),box=document.createElement('fieldset');
 box.className='group';box.innerHTML='<legend>Изображение в предпросмотре</legend>';
 const details=document.createElement('p');details.className='usage-note';
 details.textContent='Размер на экране: '+Math.round(e.offsetWidth)+' × '+Math.round(e.offsetHeight)+' px';
 if(e.matches('img'))details.textContent+=' · Исходник: '+(e.naturalWidth?e.naturalWidth+' × '+e.naturalHeight+' px':'не загружен')+' · Вписывание: '+css.objectFit;
 else details.textContent+=' · Фон: '+css.backgroundSize;
 box.append(details);if(e.matches('img')){const note=document.createElement('p');note.className='usage-note';note.textContent='Пустое место внутри самого фото не является отступом; для проверки расстояния нажмите между блоками.';box.append(note);}fields.append(box);
}
if(selected.kind==='text'){
 const parts=e.ownerDocument.defaultView.getWeddingTextFragments?.(e)||[];
 if(parts.length){
   const box=document.createElement('fieldset');box.className='group selected-copy-editor';box.innerHTML='<legend>Редактировать текст</legend>';
   const hint=document.createElement('p');hint.className='usage-note';
   hint.textContent='Текст меняется на обоих экранах. Язык: '+(parts[0].lang==='en'?'English':'русский')+'. Для публикации нажмите «Сохранить».';
   box.append(hint);
   for(const [i,part] of parts.entries()){
     const label=document.createElement('label'),caption=document.createElement('span'),field=document.createElement('textarea');
     label.className='field wide';caption.textContent=part.label||(parts.length===1?'Текст на сайте':'Фрагмент текста '+(i+1));
     field.dataset.copyField=String(i);field.rows=parts.length===1?3:2;field.maxLength=1800;field.value=part.value;
     const update=edit=>{
       copyDraft={...copyDraft,[part.key]:edit};
       applyAll();
       status('Текст изменён в предпросмотре. Сохраните изменения для публикации.');
     };
     field.oninput=()=>{
       if(!field.value.trim()){field.setCustomValidity('Введите текст или восстановите исходный.');return}
       field.setCustomValidity('');
       const lead=part.source.match(/^\s*/)?.[0]||'',tail=part.source.match(/\s*$/)?.[0]||'';
       const value=lead+field.value.trim()+tail;
       update(value===part.source?null:{source:part.source,value});
     };
     label.append(caption,field);box.append(label);
     const reset=document.createElement('button');reset.type='button';reset.textContent=parts.length===1?'Вернуть исходный текст':'Вернуть фрагмент '+(i+1);
     reset.onclick=()=>{field.value=part.source;field.setCustomValidity('');update(null)};box.append(reset);
   }
   fields.prepend(box);
 }else{
   const hint=document.createElement('p');hint.className='usage-note';hint.dataset.copyLocked='true';
   hint.textContent='У этого элемента нет редактируемого текста. Служебные подписи и данные гостей здесь не меняются.';fields.prepend(hint);
 }
}else if(selected.kind==='card'||selected.kind==='container'){
 const readParts=e.ownerDocument.defaultView.getWeddingTextFragments;
 const candidates=[];
 if(readParts)for(const n of e.querySelectorAll('h1,h2,h3,h4,h5,h6,p,summary,a,li,[data-w-type]')){
   if(n.parentElement.closest('h1,h2,h3,h4,h5,h6,p')||n.closest('form,nav')||!visible(n))continue;
   const identified=identify(n);
   if(identified?.kind==='text'&&identified.el===n&&readParts(n).length)candidates.push(n);
   if(candidates.length===6)break;
 }
 const box=document.createElement('fieldset');box.className='group selected-copy-editor';box.innerHTML='<legend>Текст блока</legend>';
 const hint=document.createElement('p');hint.className='usage-note';hint.textContent=candidates.length?'Выберите нужную надпись, чтобы изменить её отдельно.':'Нажмите на нужную надпись в предпросмотре, чтобы редактировать её отдельно.';box.append(hint);
 for(const n of candidates){
   const b=document.createElement('button');b.type='button';b.dataset.copyTarget='true';
   b.textContent=(n.innerText||n.textContent).trim().replace(/\s+/g,' ').slice(0,65);
   if(!b.textContent)continue;
   b.onclick=()=>{const found=identify(n);if(found?.kind!=='text')return;pick(found,n.ownerDocument===frame('mobile').contentDocument?'mobile':'desktop');fields.querySelector('[data-copy-field]')?.focus();};box.append(b);
 }
 fields.prepend(box);
}
if(slot&&!hasDateType){
 const field=document.createElement('label'),caption=document.createElement('span'),select=document.createElement('select');
 field.className='field wide';caption.textContent=dateRole?'Базовый стиль текста компонента':'Стиль текста компонента';select.id='heading-role-select';
 const statedKey=[slot.id,slot.legacyId].find(id=>id&&(Object.hasOwn(componentHeadingDraft,id)||Object.hasOwn(savedComponentHeadings,id)));
 const stated=statedKey?(Object.hasOwn(componentHeadingDraft,statedKey)?componentHeadingDraft[statedKey]:savedComponentHeadings[statedKey]):undefined;
 const def=roleById[slot.defaultRole];
 select.add(new Option('Система · '+def.label+' · '+def.name,''));
 for(const t of roles.filter(t=>t.id!=='h0'))select.add(new Option(t.label+' · '+t.name,t.id));
 select.value=stated||'';
 const setSlot=value=>{
   componentHeadingDraft={...componentHeadingDraft};
   if(Object.hasOwn(savedComponentHeadings,slot.id)&&value===savedComponentHeadings[slot.id])delete componentHeadingDraft[slot.id];
   else componentHeadingDraft[slot.id]=value;
   applyAll();
   const current=matchTarget()||selected.el;
   if(current?.dataset.wType)selected.role=current.dataset.wType;
   renderSelection();
   status('Стиль слота изменён во всех экземплярах компонента в предпросмотре.');
 };
 select.onchange=()=>setSlot(select.value||null);
 field.append(caption,select);fields.append(field);
 const note=document.createElement('p');note.className='usage-note';note.dataset.componentTypography=slot.id;
 note.textContent='Общий стиль элемента «'+slot.label+'»: меняется во всех экземплярах компонента на обеих версиях. Текст и остальные элементы не меняются.';
 fields.append(note);
 if(stated||stated===undefined&&role?.id!==slot.defaultRole){
   const reset=document.createElement('button');reset.type='button';reset.textContent='Вернуть системный стиль · '+def.label;reset.onclick=()=>setSlot(null);fields.append(reset);
 }
}else if(selected.headingKey&&!hasDateType){
 const field=document.createElement('label'),caption=document.createElement('span'),select=document.createElement('select');
 field.className='field wide';caption.textContent=dateRole?'Базовый стиль элемента':'Стиль элемента';select.id='heading-role-select';
 const headingKey=selected.headingKey;
 const declared=roleById[e.dataset.wHeadingDefault];
 select.add(new Option(declared?'Система · '+declared.label+' · '+declared.name:'Стиль в разметке · '+(role?.label||e.localName),''));
 for(const t of roles.filter(t=>t.id!=='h0'))select.add(new Option(t.label+' · '+t.name,t.id));
 select.value=(Object.hasOwn(headingDraft,headingKey)?headingDraft[headingKey]:savedHeadings[headingKey])||'';
 select.onchange=()=>{
   const value=select.value||null;
   headingDraft={...headingDraft};
   if(value===(savedHeadings[headingKey]??null))delete headingDraft[headingKey];
   else headingDraft[headingKey]=value;
   applyAll();
   const current=matchTarget()||selected.el;
   if(current?.dataset.wType)selected.role=current.dataset.wType;
   renderSelection();
   status('Стиль элемента изменён в предпросмотре. Сохраните изменения для публикации.');
 };
 field.append(caption,select);fields.append(field);
 const note=document.createElement('p');note.className='usage-note';note.textContent='Только этот элемент, на обоих экранах. Размер, шрифт и интервалы берутся из общего стиля.';fields.append(note);
}
if(role&&!hasDateType){const box=document.createElement('fieldset');box.className='group';box.innerHTML='<legend>'+esc(role.label)+' · Общий стиль</legend><p class="usage-note">Семейство, начертание и межбуквенный интервал общие. Размер и межстрочный интервал настраиваются отдельно.</p>';const fixedNav=target==='desktop'&&registry.navigationMinimum?.desktopHeaderSelector&&e.matches(registry.navigationMinimum.desktopHeaderSelector);for(const f of typography)addField(box,f,roleControls(role.id,target));appendWeightException(box,role.id,renderSelection);if(fixedNav){box.querySelector('[data-property="font-size"]').disabled=true;const note=document.createElement('p');note.className='usage-note';note.textContent='Размер верхнего меню задаётся отдельной адаптивной шкалой навигации.';box.append(note)}const detail=document.createElement('p');detail.className='usage-note';const refresh=()=>{const key=e.ownerDocument.defaultView.weddingElementIdentity?.(e);detail.replaceChildren();for(const d of devs){const node=nodeForDevice(e,d,key);const c=node?computed(node):null;const line=document.createElement('span');line.className='computed-type-line';line.textContent=(d==='desktop'?'ПК: ':'Телефон: ')+(c?c['font-family']+' · '+c['font-size']+' · '+c['font-weight']+' · '+c['font-style']+' · строка '+c['line-height']+' · межбуквенный '+c['letter-spacing']:'—');detail.append(line)}};refresh();box.addEventListener('input',refresh);box.append(detail);fields.append(box)}
if(s){const detail=document.createElement('details');detail.open=!!s.container;detail.className='group';detail.innerHTML='<summary>Компонент · оформление</summary>';for(const f of layout)addField(detail,f,computed(e));fields.append(detail)}
layoutMeasurements(e,fields);
const visual=Object.entries(registry.visualTokens||{}).filter(([id])=>/^(page-|header-|card-|field-|action-|nav-|date-time-)/.test(id));
if(visual.length){const detail=document.createElement('details');detail.className='group';detail.innerHTML='<summary>Общие токены оформления</summary>';const list=document.createElement('dl');const css=e.ownerDocument.defaultView.getComputedStyle(e);for(const [id,value] of visual){const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=id;dd.textContent=css.getPropertyValue('--w-ui-'+id).trim()||value;list.append(dt,dd)}detail.append(list);fields.append(detail)}
}
function showMode(m){mode=m;$('edit-view').hidden=m!=='edit';$('system-view').hidden=m!=='system';$('mode-edit').classList.toggle('active',m==='edit');$('mode-system').classList.toggle('active',m==='system');if(m==='system')renderCatalog();else requestAnimationFrame(fit)}
let catalogExpanded=null,catalogDevice='desktop';
function catalogSample(el,t,d){const v=roleValues(t.id,d);for(const [k,val] of Object.entries(v))el.style.setProperty(k,val)}
function renderCatalog(highlight=catalogHighlight){const q=$('search').value.toLowerCase(),host=$('catalog');host.replaceChildren();
const dateStyles=registry.dateTime?.variants;
if(dateStyles){
 const panel=document.createElement('section');panel.className='component';panel.id='date-time-variants';
 panel.innerHTML='<h2>Дата и время · оформление</h2><p>Два общих варианта на всех экранах. Выберите дату или время в редакторе, чтобы изменить оформление общей роли. У вкладок меняется только выбранный день; пояснения остаются обычным текстом.</p>';
 for(const [id,preset] of Object.entries(dateStyles)){
  if(q&&!('дата время '+preset.label+' '+id).toLowerCase().includes(q))continue;
  const row=document.createElement('div');row.className='type-row';row.dataset.dateTimeVariant=id;
  const label=document.createElement('h3'),sample=document.createElement('div'),preview=document.createElement('span');
  label.textContent=preset.label;sample.className='type-sample';preview.textContent='17 июня · 14:00';
  const tokens=registry.visualTokens;
  if(preset.shapeToken){preview.style.borderRadius=tokens[preset.shapeToken];preview.style.backgroundColor=tokens[preset.backgroundToken];preview.style.color=tokens[preset.inkToken];preview.style.paddingInline=tokens[preset.paddingInlineToken]}
  sample.append(preview);row.append(label,sample);panel.append(row);
 }
 if(panel.querySelector('[data-date-time-variant]'))host.append(panel);
}
const section=document.createElement('section');section.className='component';section.innerHTML='<h2>Типографика</h2><p>Девять общих стилей. Для ПК и телефона отдельно задаются размер и межстрочный интервал; насыщенность может различаться только как исключение.</p>';
const dateSection=document.createElement('section');dateSection.className='component';dateSection.id='date-time-typography';
dateSection.innerHTML='<h2>Дата и время · типографика</h2><p>Крупный, средний и мелкий — отдельные от заголовков и основного текста стили. Семейство, начертание и межбуквенный интервал общие. Для компьютера и телефона можно настроить размер и междустрочный интервал.</p>';
for(const t of [...dateTypes,...roles]){const isDate=dateTypeIds.has(t.id);const usages=isDate?Object.keys(dateTimeById).filter(id=>currentDateType(id)===t.id).map(id=>dateTimeById[id].label):styles.filter(s=>s.typography===t.id).map(s=>s.component.label+' / '+s.label);if(q&&!(t.label+' '+t.name+' '+t.description+' '+usages.join(' ')).toLowerCase().includes(q))continue;
const card=document.createElement('article');card.className='type-card';card.id='style-'+t.id;if(highlight===t.id)card.classList.add('highlight');
const row=document.createElement('div');row.className='type-row';const desc=document.createElement('div');desc.innerHTML='<h3>'+esc(t.label+' · '+t.name)+'</h3><p>'+esc(t.description)+'</p>';const sample=document.createElement('div');sample.className='type-sample';sample.textContent=t.sample;catalogSample(sample,t,catalogDevice);const measure=document.createElement('div');measure.className='measure';const info=()=>{const d=roleValues(t.id,'desktop'),m=roleValues(t.id,'mobile');measure.textContent=d['font-family'].split(',')[0].replace(/["']/g,'')+' · '+d['font-weight']+'\nПК '+d['font-size']+' / телефон '+m['font-size']+'\nИнтервал '+Math.round(+d['line-height']*100)+'% / '+Math.round(+m['line-height']*100)+'%'};info();
const edit=document.createElement('button');edit.textContent=catalogExpanded===t.id?'Свернуть':'Настроить';edit.onclick=()=>{catalogExpanded=catalogExpanded===t.id?null:t.id;renderCatalog(t.id)};row.append(desc,sample,measure,edit);card.append(row);
const use=document.createElement('details');use.className='usage';use.innerHTML='<summary>Стандартные привязки · '+usages.length+'</summary><p>'+esc(usages.join(' · '))+'</p>';card.append(use);
if(catalogExpanded===t.id){const box=document.createElement('div');box.className='catalog-fields';const devices=document.createElement('div');devices.className='seg typography-device-swipe';devices.setAttribute('role','group');devices.setAttribute('aria-label','Экран для настроек типографики');for(const d of devs){const b=document.createElement('button');b.textContent=d==='desktop'?'Компьютер':'Телефон';b.classList.toggle('active',catalogDevice===d);b.setAttribute('aria-pressed',String(catalogDevice===d));b.onclick=()=>{catalogDevice=d;renderCatalog(t.id)};devices.append(b)}box.append(devices);bindDeviceSwipe(devices,d=>{if(catalogDevice!==d){catalogDevice=d;renderCatalog(t.id)}});for(const f of typography)addField(box,f,roleControls(t.id,catalogDevice),(prop,value)=>{setChange('type.'+t.id,catalogDevice,prop,value);catalogSample(sample,t,catalogDevice);info()});appendWeightException(box,t.id,()=>renderCatalog(t.id));card.append(box)}
(isDate?dateSection:section).append(card)}if(dateSection.querySelector('.type-card'))host.append(dateSection);host.append(section);
const spacingSection=document.createElement('section');spacingSection.className='component';spacingSection.innerHTML='<h2>Отступы</h2><p>Единая шкала для всех страниц. Изменение значения применяется ко всем связанным компонентам.</p>';
const create=document.createElement('form');create.className='spacing-token-form';
const heading=document.createElement('h3');heading.textContent='Новый общий отступ';create.append(heading);
for(const [name,label,kind] of [['label','Название','text'],['description','Назначение','text'],['desktop','Компьютер, px','number'],['mobile','Телефон, px','number']]){
 const field=document.createElement('label');field.className='field';field.textContent=label;
 const inp=document.createElement('input');inp.name=name;inp.required=true;inp.type=kind;
 if(kind==='number'){inp.min='0';inp.max='240';inp.step='1'}else inp.maxLength=name==='label'?42:170;
 field.append(inp);create.append(field);
}
const add=document.createElement('button');add.type='submit';add.textContent='Добавить отступ';create.append(add);
create.onsubmit=ev=>{
 ev.preventDefault();const f=new FormData(create),label=String(f.get('label')).trim(),description=String(f.get('description')).trim();
 if(!label||!description)return;
 if(spacingRoles.some(t=>t.label.toLocaleLowerCase()===label.toLocaleLowerCase())){status('Отступ с таким названием уже есть.');return}
 if(Object.keys(tokenDraft).length>=32||spacingRoles.filter(t=>t.id.startsWith('custom-')).length>=80){status('Достигнут лимит новых отступов.');return}
 const id='custom-'+crypto.randomUUID().replace(/-/g,'');
 const token={label,description,desktop:Number(f.get('desktop')),mobile:Number(f.get('mobile'))};
 tokenDraft={...tokenDraft,[id]:token};const entry={id,...token};spacingById[id]=entry;spacingRoles.push(entry);
 applyAll();renderCatalog();requestAnimationFrame(()=>document.getElementById('space-'+id)?.scrollIntoView({block:'center'}));status('Новый общий отступ добавлен в черновик.');
};
spacingSection.append(create);
for(const t of spacingRoles){const mapped=Object.entries({...savedSpacing,...spacingDraft}).flatMap(([key])=>spacingFields.filter(([prop])=>currentSpace(key,prop)===t.id).map(([prop])=>key+' ('+prop+')'));const uses=spacingBindings.filter(b=>Object.values(b.properties).includes(t.id));if(q&&!(t.label+' '+t.description+' '+t.id+' '+uses.map(b=>b.selector).join(' ')).toLowerCase().includes(q))continue;const card=document.createElement('article');card.className='type-card';card.id='space-'+t.id;const row=document.createElement('div');row.className='type-row';const desc=document.createElement('div');desc.innerHTML='<h3>'+esc(t.label)+'</h3><p>'+esc(t.description)+'</p>';row.append(desc);for(const d of devs){const field=document.createElement('label');field.className='field';field.textContent=(d==='desktop'?'Компьютер':'Телефон')+', px';const inp=document.createElement('input');inp.type='number';inp.min='0';inp.max='240';inp.step='1';inp.value=parseFloat(changes['space.'+t.id]?.[d]?.value??t[d]);inp.disabled=t.id==='none';const actual=['section','welcome-top'].includes(t.id)?document.createElement('span'):null;if(actual){actual.dataset.spacingActual=d;actual.textContent=sectionActual(d,t.id)}inp.oninput=()=>{if(inp.value!==''&&inp.checkValidity()){setChange('space.'+t.id,d,'value',inp.value+'px');if(actual)actual.textContent=sectionActual(d,t.id)}};field.append(inp);if(actual)field.append(actual);row.append(field)}card.append(row);const use=document.createElement('details');use.className='usage';use.innerHTML='<summary>Где используется · '+(uses.length+mapped.length)+'</summary><p>'+esc([...uses.map(b=>b.selector+' ('+Object.entries(b.properties).filter(([p,id])=>id===t.id).map(([p])=>p).join(', ')+')'),...mapped].join(' · '))+'</p>';card.append(use);spacingSection.append(card)}host.append(spacingSection);
if(highlight&&catalogHighlight!==highlight){catalogHighlight=highlight;requestAnimationFrame(()=>document.getElementById('style-'+highlight)?.scrollIntoView({block:'center'}))}
}
$('page').onchange=e=>load(e.target.value);$('copy-language').onchange=()=>load(page);document.querySelectorAll('[data-device]').forEach(b=>b.onclick=()=>{view=b.dataset.device;document.querySelectorAll('[data-device]').forEach(x=>x.classList.toggle('active',x===b));fit()});document.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>chooseTarget(b.dataset.target));
function chooseTarget(d){if(target===d)return;target=d;const part=selected?.welcomePart&&matchTarget();if(part){selected.el.removeAttribute('data-editor-selected');selected={...selected,el:part};part.setAttribute('data-editor-selected','');}renderSelection()}
function bindDeviceSwipe(area,select){
 let start=null;
 area.addEventListener('touchstart',e=>{const t=e.touches[0];start=e.touches.length===1?{id:t.identifier,x:t.clientX,y:t.clientY}:null;},{passive:true});
 area.addEventListener('touchcancel',()=>start=null,{passive:true});
 area.addEventListener('touchend',e=>{
  if(!start)return;
  const from=start;start=null;
  const t=[...e.changedTouches].find(t=>t.identifier===from.id);if(!t)return;
  const dx=t.clientX-from.x,dy=t.clientY-from.y;
  if(Math.abs(dx)>=42&&Math.abs(dx)>Math.abs(dy)*1.5){if(e.cancelable)e.preventDefault();select(dx<0?'mobile':'desktop');}
 },{passive:false});
}
const targetTabs=$('target-device');targetTabs.classList.add('typography-device-swipe');targetTabs.setAttribute('role','group');targetTabs.setAttribute('aria-label','Экран для настроек выбранного элемента');bindDeviceSwipe(targetTabs,chooseTarget);
$('mode-edit').onclick=()=>showMode('edit');$('mode-system').onclick=()=>{catalogHighlight=null;showMode('system')};$('search').oninput=()=>renderCatalog();$('open-style').onclick=()=>{const id=selected?.role;catalogHighlight=null;catalogExpanded=id;catalogDevice=target;showMode('system');renderCatalog(id)};$('reset-style').onclick=()=>{if(!selected)return;if(selected.role){delete changes['type.'+selected.role];delete weightDraft[selected.role];}if(selected.style)delete changes[selected.style.id]?.[target];applyAll();renderSelection();status('Изменения выбранного стиля отменены.')};
// Saving is explicit: don't depend on a popup after an async request. Keep
// drafts until the public read endpoint actually returns the acknowledged revision.
const publishAckKey='wedding-design-publish-ack-v1';
const publishViewKey='wedding-design-publish-view-v1';
let pendingPublish=null,publishBusy=false;
try{
 const ack=JSON.parse(sessionStorage.getItem(publishAckKey)||'null');
 if(Number.isSafeInteger(ack?.revision)&&ack.revision>0&&ack.payload?.schema===3)pendingPublish=ack;
}catch{}
function publication(state,message,action){
 const bar=$('publish-status');bar.hidden=false;bar.dataset.state=state;
 $('publish-message').textContent=message;
 $('publish-admin').hidden=action!=='auth';$('publish-refresh').hidden=action!=='refresh';
}
async function publishJson(response){
 if(!response.headers.get('content-type')?.includes('application/json'))return null;
 try{return await response.json()}catch{return null}
}
function makePublishPayload(){return {schema:3,revision:liveState.revision,changes,weightExceptions:weightDraft,headingRoles:headingDraft,componentHeadingRoles:componentHeadingDraft,textContent:copyDraft,spacingTokens:tokenDraft,spacingAssignments:spacingDraft,dateTimeVariants:dateTimeDraft,dateTimeTypographyRoles:dateTypeDraft}}
function reloadEditor(){
 try{sessionStorage.setItem(publishViewKey,JSON.stringify({page,lang:$('copy-language').value,view,mode}))}catch{}
 location.reload();
}
$('publish-refresh').onclick=reloadEditor;
function clearAcknowledgedDraft(payload){
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const remove=(now,ack)=>{for(const [k,v] of Object.entries(ack||{}))if(Object.hasOwn(now,k)&&same(now[k],v))delete now[k]};
 for(const [id,byDevice] of Object.entries(payload.changes||{}))for(const [d,props] of Object.entries(byDevice))remove(changes[id]?.[d]||{},props);
 for(const [id,props] of Object.entries(payload.spacingAssignments||{}))remove(spacingDraft[id]||{},props);
 for(const [now,ack] of [[weightDraft,payload.weightExceptions],[headingDraft,payload.headingRoles],[componentHeadingDraft,payload.componentHeadingRoles],[copyDraft,payload.textContent],[tokenDraft,payload.spacingTokens],[dateTimeDraft,payload.dateTimeVariants],[dateTypeDraft,payload.dateTimeTypographyRoles]])remove(now,ack);
 for(const [id,byDevice] of Object.entries(changes)){
  for(const d of devs)if(byDevice[d]&&!Object.keys(byDevice[d]).length)delete byDevice[d];
  if(!Object.keys(byDevice).length)delete changes[id];
 }
 for(const [id,props] of Object.entries(spacingDraft))if(!Object.keys(props).length)delete spacingDraft[id];
 saveDraft();
}
function acceptPublication(revision){
 clearAcknowledgedDraft(pendingPublish.payload);
 pendingPublish=null;
 try{sessionStorage.removeItem(publishAckKey);sessionStorage.setItem('wedding-design-published-v1',String(revision))}catch{}
}
async function verifyPublication(){
 const url=new URL('../design-state.php',location.href);
 const check=await fetch(url,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(14000)});
 const current=await publishJson(check);
 if(check.ok&&current?.ok&&Number.isSafeInteger(current.state?.revision)&&current.state.revision>pendingPublish.revision){
  pendingPublish=null;try{sessionStorage.removeItem(publishAckKey)}catch{}
  publication('error','После сохранения появились более свежие настройки. Черновик сохранён. Обновите редактор и проверьте предпросмотр перед повторной отправкой.','refresh');return;
 }
 if(check.ok&&current?.ok&&current.state?.revision===pendingPublish.revision){
  const revision=pendingPublish.revision;acceptPublication(revision);reloadEditor();return;
 }
 throw Error('Сервер принял изменения, но редактор не подтвердил опубликованную версию. Черновик сохранён. Нажмите «Проверить публикацию»: повторной отправки не будет.');
}
$('save').onclick=async()=>{
 if(publishBusy)return;
 const error=(message,action)=>publication('error',message,action);
 if(!pendingPublish){
  if(production&&liveState.typeFaceScope!=='shared'&&(Object.keys(weightDraft).length||Object.entries(changes).some(([id,ds])=>id.startsWith('type.')&&faceKeys.some(k=>fromBoth(ds,k)!==undefined))))return error('Сервер ещё не поддерживает сохранение общих шрифтов. Черновик сохранён.', 'refresh');
  if(!liveAvailable)return error('Публичная версия настроек недоступна. Черновик сохранён.', 'refresh');
  if(Object.keys(componentHeadingDraft).length&&production&&liveState.componentHeadingScope!=='component')return error('Сервер ещё не поддерживает сохранение общих стилей компонентов. Черновик сохранён.', 'refresh');
  if(production&&(Object.keys(dateTypeDraft).length||Object.keys(changes).some(id=>id.startsWith('type.date-'))||Object.keys(weightDraft).some(id=>dateTypeIds.has(id)))&&liveState.dateTimeTypographyScope!=='component')return error('Сервер ещё не поддерживает сохранение типографики дат. Черновик сохранён.', 'refresh');
  if(Object.keys(dateTimeDraft).length&&production&&liveState.dateTimeScope!=='component')return error('Сервер ещё не поддерживает сохранение оформления дат. Черновик сохранён.', 'refresh');
  if((Object.keys(tokenDraft).length||Object.keys(spacingDraft).length)&&production&&(!Object.hasOwn(liveState,'spacingAssignments')||!Object.hasOwn(liveState,'spacingTokens')||(Object.keys(spacingDraft).length&&liveState.spacingScope!=='component')))return error('Сервер ещё не поддерживает сохранение общих отступов. Черновик сохранён.','refresh');
 }
 const btn=$('save');btn.disabled=true;publishBusy=true;
 $('edit-view').inert=true;$('system-view').inert=true;
 publication('busy',pendingPublish?'Проверяем опубликованную версию…':'Проверяем вход в админку…');
 try{
  if(pendingPublish){await verifyPublication();return;}
  const auth=await fetch('/admin/index.php?api=auth/session',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(12000)});
  const session=await publishJson(auth);
  if(auth.status===401||auth.status===403){error('Нужно войти в админку. Черновик сохранён. После входа вернитесь сюда и нажмите «Сохранить изменения».','auth');return;}
  if(!auth.ok||!session?.csrf){error('Не удалось подтвердить сессию админки. Черновик сохранён. Откройте админку и проверьте, что вход выполнен, затем повторите.','auth');return;}
  const json=JSON.stringify(makePublishPayload()),payload=JSON.parse(json);
  publication('busy','Сохраняем изменения…');
  const response=await fetch('/admin/index.php?api=admin/design-system',{method:'POST',credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(20000),headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf},body:json});
  const data=await publishJson(response);
  if(response.status===401||response.status===403){error('Сессия админки закончилась или не подтверждена. Черновик сохранён. Войдите и повторите сохранение.','auth');return;}
  if(response.status===409){error('Настройки на сайте изменились. Черновик сохранён. Обновите редактор, проверьте предпросмотр и сохраните снова.','refresh');return;}
  if(!response.ok||!data?.ok){error(data?.message?'Не удалось сохранить: '+data.message+' Черновик сохранён.':'Сервер не подтвердил сохранение. Черновик сохранён. Обновите редактор и проверьте, применились ли изменения.','refresh');return;}
  if(data.state?.revision!==payload.revision+1){error('Ответ сервера не подтвердил новую версию. Черновик сохранён. Обновите редактор и проверьте изменения.','refresh');return;}
  pendingPublish={revision:data.state.revision,payload};
  try{sessionStorage.setItem(publishAckKey,JSON.stringify(pendingPublish))}catch{}
  publication('busy','Изменения приняты. Проверяем опубликованную версию…');
  await verifyPublication();
 }catch(e){
   if(pendingPublish)error('Сервер принял изменения, но публичную версию пока не удалось подтвердить. Черновик сохранён. Нажмите «Проверить публикацию», чтобы проверить без повторной отправки.');
   else error('Сервер не подтвердил сохранение. Черновик сохранён. Обновите редактор и проверьте изменения.','refresh');
 }finally{
  publishBusy=false;$('edit-view').inert=false;$('system-view').inert=false;
  btn.textContent=pendingPublish?'Проверить публикацию':'Сохранить изменения';
  saveDraft();
  if(pendingPublish)btn.disabled=false;
 }
};
let reopen={};
try{reopen=JSON.parse(sessionStorage.getItem(publishViewKey)||'{}')||{};sessionStorage.removeItem(publishViewKey)}catch{}
if(pendingPublish&&liveAvailable&&liveState.revision>pendingPublish.revision){
 pendingPublish=null;try{sessionStorage.removeItem(publishAckKey)}catch{}
 publication('error','На сайте появились более свежие настройки. Черновик сохранён. Проверьте предпросмотр перед повторным сохранением.');
}
if(pendingPublish&&liveAvailable&&liveState.revision===pendingPublish.revision)acceptPublication(pendingPublish.revision);
if(pendingPublish){$('save').textContent='Проверить публикацию';publication('error','Сервер принял изменения. Проверьте опубликованную версию. Повторной отправки не будет.')}
try{const published=sessionStorage.getItem('wedding-design-published-v1');if(published){sessionStorage.removeItem('wedding-design-published-v1');publication('success','Изменения опубликованы · версия '+published+'.')}}catch{}
if(['auto','ru','en'].includes(reopen.lang))$('copy-language').value=reopen.lang;
if(['desktop','mobile','both'].includes(reopen.view))document.querySelector('[data-device="'+reopen.view+'"]').click();

saveDraft();if(pendingPublish)$('save').disabled=false;load([...$('page').options].some(o=>o.value===reopen.page)?reopen.page:'home');if(reopen.mode==='system')showMode('system');fit();document.documentElement.dataset.editorReady='true';const startup=$('editor-startup');if(startup)startup.hidden=true;



})();

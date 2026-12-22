"""Compile the single semantic typography scale for the actual site and editor."""
import json, sys
from pathlib import Path
root=Path(__file__).resolve().parent
manifest=json.loads((root/'components.json').read_text())
out=Path(sys.argv[1])
out.mkdir(parents=True,exist_ok=True)
roles=manifest['typography']
ids=[r['id'] for r in roles]
assert ids==['h0','h1','h2','h3','h4','body','caption','button','label']
date_typography=manifest['dateTime']['typography']
date_type_ids=[r['id'] for r in date_typography]
assert date_type_ids==['date-large','date-medium','date-small']
keys=['font-family','font-size','font-weight','font-style','line-height','letter-spacing']
bindings=[]
component_typography={}
legacy_style={}
for component in manifest['components']:
    for style in component['styles']:
        assert style['typography'] in ids,style['id']
        bindings.append([style['id'],style['typography'],style['selectors']])
        if 'legacyStyle' in style:legacy_style[style['id']]=style['legacyStyle']
        if 'sharedTypography' in style:
            slot=style['sharedTypography']
            assert style['typography']!='h0' and set(slot)=={'component','label'} and all(isinstance(v,str) and v for v in slot.values()),style['id']
            component_typography[style['id']]={**slot,'defaultRole':style['typography']}
assert all(fallback_id in {binding[0] for binding in bindings} and new_id!=fallback_id for new_id,fallback_id in legacy_style.items())
# Scope selectors are defined by the site registry, never by a saved edit.
scope_config=manifest['spacingScopes']
def component_scope(id,label,selectors):
    return {'id':'component.'+id,'label':label,'selectors':selectors}
def valid_scope(scope):
    assert isinstance(scope['id'],str) and scope['id'].startswith('component.')
    assert scope['label'] and isinstance(scope['selectors'],list) and all(scope['selectors'])
    return scope
spacing_scopes=[]
for component in manifest['components']:
    for style in component['styles']:
        spacing_scopes.append(component_scope(style['id'],component['label']+' · '+style['label'],style['selectors']))
for component in manifest['components']:
    # The catch-all content layout already uses the generic shared layout scopes.
    if component['id']=='content':continue
    labels=scope_config['layoutLabels'][component['id']]
    assert len(labels)==len(component['selectors']),component['id']
    for i,selector in enumerate(component['selectors']):
        spacing_scopes.append(component_scope(component['id']+'.layout.'+str(i),labels[i],[selector]))
for group in ('named','layouts','text'):
    spacing_scopes.extend(scope_config[group])
spacing_scopes=[valid_scope(s) for s in spacing_scopes]
assert len({s['id'] for s in spacing_scopes})==len(spacing_scopes),'Duplicate spacing scope'
assert all(c['wrapperScope'] in {s['id'] for s in spacing_scopes} for c in manifest['components'] if c.get('editorWrapper')),'Editor wrapper requires a shared spacing scope'
def values(role,device):
    assert all(set(role[d]) <= {'font-size','line-height'} for d in ('desktop','mobile')),role['id']
    result={**role['properties'],**role[device]}
    assert set(result)==set(keys),role['id']
    return result
def tokens(device):
    return ':root{\n'+''.join('  --w-type-'+r['id']+'-'+k+':'+values(r,device)[k]+';\n' for r in roles+date_typography for k in keys if device=='desktop' or k in ('font-size','line-height'))+'}\n'
# All roles use the same six properties. Components supply only role bindings.
css='/* Generated from design-system/components.json. Do not edit. */\n@layer weddingVisualDraft,weddingLiveDesign,weddingElementSpacing,weddingDateTimeType,weddingDateTime,weddingGlobalTypography,weddingGlobalSpacing;\n'
visual=manifest['visualTokens']
assert all(isinstance(v,str) and not any(ch in v for ch in ';{}\n') for v in visual.values())
css+=':root{'+''.join('--w-ui-'+k+':'+v+';' for k,v in visual.items())+'}\n'
# Built from the registry on every route; variants change paint only, not type.
date_time=manifest['dateTime']
date_variants=date_time['variants']
assert set(date_variants)=={'plain','spot'}
assert len({mark['id'] for mark in date_time['bindings']})==len(date_time['bindings'])
spot=date_variants['spot']
assert all(spot[key] in visual for key in ('shapeToken','backgroundToken','inkToken','paddingInlineToken'))
shape='var(--w-ui-'+spot['shapeToken']+')'
ink='var(--w-ui-'+spot['inkToken']+')'
paint='var(--w-ui-'+spot['backgroundToken']+')'
pad='var(--w-ui-'+spot['paddingInlineToken']+')'
css+='@layer weddingDateTime{\n'
for mark in date_time['bindings']:
    assert mark['variant'] in date_variants and mark['selectors'],mark
    mark_selectors=mark['selectors']
    selector=','.join(mark_selectors)
    editable=mark.get('editable') is True
    assert not editable or isinstance(mark.get('label'),str) and mark['label'],mark
    layout=mark['layout']
    assert layout in ('inline','ruled','tab','column'),mark
    if layout=='tab':
        css+=','.join(s+':focus-visible' for s in mark['selectors'])+'{outline:2px solid currentColor!important;outline-offset:2px!important;}\n'
    if mark['variant']=='plain':
        css+=selector+'{--w-date-time-variant:plain;}\n'
        if not editable:continue
    # Defaults work with or without JavaScript; stored choices only override
    # the configured role, not every nearby date string or unselected tab.
    if editable:
        choice='[data-w-date-time-choice=plain]'
        plain_selectors=[s+choice for s in mark_selectors]
        css+=','.join(plain_selectors)+'{--w-date-time-variant:plain;}\n'
        if layout=='tab':
            css+=','.join(plain_selectors)+'{background:transparent!important;border-color:transparent!important;text-decoration:underline!important;text-underline-offset:.2em;color:var(--w-date-time-tab-ink,var(--w-ui-header-ink))!important;}\n'
            css+=','.join(s+'::before' for s in plain_selectors)+'{content:none!important;}\n'
        override=':not('+choice+')' if mark['variant']=='spot' else '[data-w-date-time-choice=spot]'
        mark_selectors=[s+override for s in mark_selectors]
        selector=','.join(mark_selectors)
    base='--w-date-time-variant:spot;color:'+ink+'!important;'
    background='background:'+paint+'!important;border-radius:'+shape+'!important;'
    if layout=='inline':
        # Text-only wrapping keeps all surrounding text, card geometry and links.
        base+=background+'display:inline!important;padding-inline:'+pad+'!important;box-decoration-break:clone;-webkit-box-decoration-break:clone;'
        if mark['id']=='schedule.card-date':
            # h3 remains its own row in the card, with paint just around the text.
            base=base.replace('display:inline!important;', 'display:table!important;width:fit-content!important;max-width:100%;')
    elif layout=='ruled':
        # Keep the existing rules, outside the label instead of inside its fill.
        base+=background+'position:relative;display:table!important;width:fit-content!important;max-width:calc(100% - 88px);margin-inline:auto!important;padding-inline:'+pad+'!important;'
        for pseudo,side in (('before','right'),('after','left')):
            css+=','.join(s+'::'+pseudo for s in mark_selectors)+'{position:absolute;'+side+':calc(100% + var(--w-space-sm));top:50%;pointer-events:none;}\n'
    elif layout=='tab':
        base+=background+'border-color:transparent!important;'
        # Old mobile sticky pill must not show underneath the shared active state.
        css+=','.join(s+'::before' for s in mark_selectors)+'{content:none!important;}\n'
    else:
        # Keep the RSVP divider and compact grid: paint behind only its date cell.
        base+='position:relative;isolation:isolate;'
        css+=','.join(s+'::before' for s in mark_selectors)+'{content:"";position:absolute;inset:0 var(--w-space-xs) 0 0;z-index:-1;pointer-events:none;'+background+'}\n'
        css+=','.join(s+'>:is(strong,small)' for s in mark_selectors)+'{color:inherit!important;}\n'
    css+=selector+'{'+base+'}\n'
css+='}\n'
css+=tokens('desktop')+'@media(max-width:700px){\n'+tokens('mobile')+'}\n'
css+='@layer weddingDateTimeType{\n'
for date_type in date_type_ids:
    selector='[data-w-date-type="'+date_type+'"]'
    css+=selector+'{'+''.join(k+':var(--w-type-'+date_type+'-'+k+')!important;' for k in keys)+'}\n'
    css+=':is(.programme-tabs,.pd-sticky-tabs) button'+selector+'{font-size:max(var(--w-type-nav),var(--w-type-'+date_type+'-font-size))!important;}\n'
    # A narrow four-way navigation row has a smaller usable text width than
    # a free-standing date, even though it uses the same chosen font face.
    css+='@media(max-width:700px){:is(.programme-tabs,.pd-sticky-tabs) button'+selector+'{font-size:max(var(--w-type-nav),min(var(--w-type-'+date_type+'-font-size),var(--w-ui-date-time-tab-size-fit)))!important;white-space:normal!important;overflow-wrap:anywhere;}}\n'
css+='}\n'
css+='@layer weddingGlobalTypography{\n'
for r in roles:
    rid=r['id']
    css+='[data-w-type="'+rid+'"]{'+''.join(k+':'+('var(--w-type-'+rid+'-'+k+')')+'!important;' for k in keys)+'}\n'
# The decorative pin tracks the label's actual first line, not the
# surrounding location row. Shared and historical inline roles both use the
# same tokens as the visible text; the pin itself stays aria-hidden.
for rid in ids:
    css+='.day-copy small:has(>span[data-w-type="'+rid+'"])>.day-place-pin{font-size:var(--w-type-'+rid+'-font-size)!important;line-height:var(--w-type-'+rid+'-line-height)!important;}\n'
nav=manifest['navigationMinimum']
css+=':root{--w-type-nav:'+str(nav['value'])+'px;--w-type-nav-compact:'+str(nav['compactValue'])+'px;}\n'
css+=nav['selector']+'{font-size:max(var(--w-type-nav),var(--w-type-button-font-size))!important;}\n'
css+='@media(max-width:700px){'+nav['compactSelector']+'{font-size:var(--w-type-nav-compact)!important;}}\n'
# Compact icon captions are intentionally distinct from content typography.
assert 12<=nav['bottomCaptionValue']<=16
css+=':root{--w-type-nav-caption:'+str(nav['bottomCaptionValue'])+'px;}\n'
css+='@media(max-width:700px){'+nav['bottomCaptionSelector']+'{font-size:var(--w-type-nav-caption)!important;}}\n'
# The header has its own responsive navigation scale; content buttons do not
# resize the fixed site header or force the wedding name under the menu.
if nav.get('desktopHeaderSelector'):
    mn,mx,fluid=(nav[k] for k in ('desktopHeaderMin','desktopHeaderMax','desktopHeaderFluidVw'))
    assert 16<=mn<=mx<=24 and 0<fluid<5
    css+=':root{--w-type-nav-header:clamp('+str(mn)+'px,'+str(fluid)+'vw,'+str(mx)+'px);}\n'
    css+='@media(min-width:701px){'+nav['desktopHeaderSelector']+'{font-size:var(--w-type-nav-header)!important;}}\n'


css+='[data-w-type]:is(h1,h2,h3,h4,h5,h6){text-wrap:balance;overflow-wrap:anywhere;-webkit-text-stroke:0!important;text-shadow:none!important;font-synthesis:none!important;}\n'
css+='}\n'
# Shared responsive layout spacing. Components reference roles, never private values.
spacing=manifest.get('spacing',[])
spacing_ids={r['id'] for r in spacing}
assert len(spacing_ids)==len(spacing)
for r in spacing:
    for d in ('desktop','mobile'):
        assert isinstance(r[d],(int,float)) and 0<=r[d]<=240,(r['id'],d)
def spacing_tokens(device):
    return ':root{\n'+''.join('  --w-space-'+r['id']+':'+str(r[device])+'px;\n' for r in spacing)+'}\n'
css+=spacing_tokens('desktop')+'@media(max-width:700px){\n'+spacing_tokens('mobile')+'}\n'
css+=':root{--w-layout-content-max:'+str(manifest['layoutDimensions']['contentMax'])+'px;--w-layout-reading-max:'+str(manifest['layoutDimensions']['readingMax'])+'px;}\n'
css+='html[data-w-page-kind="standard"] body{margin:0;background:var(--w-ui-page-background);color:var(--w-ui-page-ink);font-family:var(--w-type-body-font-family);font-size:var(--w-type-body-font-size);line-height:var(--w-type-body-line-height)}\n'
css+=r'''
html[data-w-page-kind="standard"] body>header:not(.wedding-site-header){display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;background:var(--w-ui-header-background);color:var(--w-ui-header-ink)}
html[data-w-page-kind="standard"] body>header:empty{display:none}
html[data-w-page-kind="standard"] :focus-visible{outline:2px solid var(--w-ui-focus-ring);outline-offset:var(--w-space-xs)}
[data-ui="card"]{background:var(--w-ui-card-background);border:1px solid var(--w-ui-card-border);border-radius:var(--w-ui-card-radius);padding:var(--w-space-lg)}
[data-ui="button"]{box-sizing:border-box;display:inline-flex;align-items:center;justify-content:center;min-height:var(--w-ui-action-min-height);border:0;border-radius:var(--w-ui-action-radius);padding:var(--w-space-control) var(--w-space-lg);background:var(--w-ui-action-background);color:var(--w-ui-action-ink);text-decoration:none}
[data-ui="field"]{box-sizing:border-box;width:100%;min-height:var(--w-ui-field-min-height);background:var(--w-ui-field-background);color:var(--w-ui-field-ink);border:1px solid var(--w-ui-field-border);border-radius:var(--w-ui-field-radius);padding:var(--w-space-control)}
'''
css+='@layer weddingElementSpacing;\n@layer weddingGlobalSpacing{\n[data-w-layout~="content"]{box-sizing:border-box;max-width:var(--w-layout-content-max)!important;margin-inline:auto!important}\n'

spacing_properties=('margin-top','margin-right','margin-bottom','margin-left','padding-top','padding-right','padding-bottom','padding-left','row-gap','column-gap')
def expanded_spacing(prop):
    if prop in spacing_properties:return (prop,)
    if prop=='gap':return ('row-gap','column-gap')
    kind=prop.split('-')[0]
    suffix=prop[len(kind):]
    sides={'':('top','right','bottom','left'),'-block':('top','bottom'),'-inline':('left','right'),'-inline-start':('left',),'-inline-end':('right',)}
    return tuple(kind+'-'+side for side in sides[suffix])
css+=':where(*){'+''.join('--w-bound-'+p+':initial;' for p in spacing_properties)+'}\n'
for binding in manifest.get('spacingBindings',[]):
    css+=binding['selector']+'{'
    for prop,role in binding['properties'].items():
        assert role in spacing_ids,(binding['selector'],prop,role)
        assert prop in ('gap','row-gap','column-gap','margin','margin-top','margin-bottom','margin-inline','margin-block','margin-inline-start','margin-inline-end','padding','padding-top','padding-bottom','padding-inline','padding-block','padding-inline-start','padding-inline-end'),prop
        css+=prop+':var(--w-space-'+role+')!important;'
        css+=''.join('--w-bound-'+p+':'+role+'!important;' for p in expanded_spacing(prop))
    css+='}\n'
css+='@media(max-width:700px){html.programme-view body :is(.hero .programme-tabs,.programme-sticky .pd-sticky-tabs){gap:var(--w-space-tabs-compact-gap)!important;--w-bound-row-gap:tabs-compact-gap!important;--w-bound-column-gap:tabs-compact-gap!important}}\n'
css+='}\n'
(out/'typography-global.css').write_text(css)
js=';(()=>{\nconst bindings='+json.dumps(bindings,ensure_ascii=False,separators=(',',':'))+';\nconst fallback='+json.dumps(manifest['fallbackTypography'],separators=(',',':'))+';\n'
js+='const dateTypeIds='+json.dumps(date_type_ids,separators=(',',':'))+';\n'
js+='const dateTimeMarks='+json.dumps([{'id':m['id'],'label':m['label'],'variant':m['variant'],'selectors':m.get('choiceSelectors',m['selectors'])} for m in date_time['bindings'] if m.get('editable') is True],ensure_ascii=False,separators=(',',':'))+';\n'
js+='const componentTypography='+json.dumps(component_typography,ensure_ascii=False,separators=(',',':'))+';\n'
js+='const layouts='+json.dumps(manifest['layoutRoles'],separators=(',',':'))+';\n'
js+='const legacyComponentStyle='+json.dumps(legacy_style,separators=(',',':'))+';\n'
js+='const singletonVisualMigrations='+json.dumps(manifest['singletonVisualMigrations'],separators=(',',':'))+';\n'
js+='const repeatVisualSelectors='+json.dumps(manifest['repeatVisualSelectors'],separators=(',',':'))+';\n'
js+='const spacingScopes='+json.dumps(spacing_scopes,ensure_ascii=False,separators=(',',':'))+';\n'
js+='const spacingProps='+json.dumps(spacing_properties,separators=(',',':'))+';\n'
heading_roles=manifest.get('headingRoles',{})
assert isinstance(heading_roles,dict)
assert all(isinstance(k,str) and v in ids for k,v in heading_roles.items())
js+='const headingRoles='+json.dumps(heading_roles,separators=(',',':'))+';\n'
copy_file=root/'editor-copy.json'
saved_copy=json.loads(copy_file.read_text()) if copy_file.exists() else {}
assert isinstance(saved_copy,dict)
js+='const savedCopy='+json.dumps(saved_copy,separators=(',',':'))+';\n'


js+=r"""
const excluded='svg,script,style,iframe,canvas,template,.material-symbols-rounded,.material-symbols-outlined,.material-icons,.pd-transport-icon,.pd-fact-icon,[aria-hidden="true"]';
const dateTimePainted=new Set();
let liveDateTime=Object.create(null),previewDateTime=null;
const dateTypePainted=new Set();
let liveDateTypes=Object.create(null),previewDateTypes=null;
function dateTimeScope(e){
 if(!e?.closest||e.closest(excluded))return null;
 const matches=dateTimeMarks.map(role=>[role,e.closest(role.selectors.join(','))]).filter(([,owner])=>owner);
 // Scope comes from the nearest filled component (e.g. numeral in an RSVP date
 // cell), not the text fragment or a page-specific element identity.
 const match=matches.find(([,owner])=>!matches.some(([,other])=>other!==owner&&owner.contains(other)));
 if(!match)return null;
 const [role]=match;return {id:role.id,label:role.label,defaultVariant:role.variant};
}
function refreshDateType(){
 const choices=previewDateTypes??liveDateTypes,next=new Set();let dateNavChanged=false;
 for(const role of dateTimeMarks){
  const value=choices[role.id];
  if(!dateTypeIds.includes(value))continue;
  for(const owner of document.querySelectorAll(role.selectors.join(','))){
   if(owner.closest(excluded)||dateTimeScope(owner)?.id!==role.id)continue;
   for(const node of [owner,...owner.querySelectorAll('span,time,strong,small,em,b,i,sup,sub')]){
    if(node.closest(excluded)||dateTimeScope(node)?.id!==role.id)continue;
    if(node.dataset.wDateType!==value){node.dataset.wDateType=value;if(node.matches('.programme-tabs button,.pd-sticky-tabs button'))dateNavChanged=true}
    next.add(node);
   }
  }
 }
 for(const node of dateTypePainted)if(!next.has(node)){delete node.dataset.wDateType;dateTypePainted.delete(node);if(node.matches('.programme-tabs button,.pd-sticky-tabs button'))dateNavChanged=true}
 for(const node of next)dateTypePainted.add(node);
 if(dateNavChanged)window.fitWeddingNavigation?.();
}
window.previewWeddingDateTypes=choices=>{previewDateTypes=choices??null;if(document.body)refreshDateType()};
function refreshDateTime(){
 const choices=previewDateTime??liveDateTime;
 const next=new Set();
 for(const role of dateTimeMarks){
  const value=choices[role.id];
  if(value===role.variant||(value!=='plain'&&value!=='spot'))continue;
  for(const node of document.querySelectorAll(role.selectors.join(','))){
   if(node.closest(excluded)||dateTimeScope(node)?.id!==role.id)continue;
   if(node.dataset.wDateTimeChoice!==value)node.dataset.wDateTimeChoice=value;
   next.add(node);
  }
 }
 for(const node of dateTimePainted)if(!next.has(node)){delete node.dataset.wDateTimeChoice;dateTimePainted.delete(node)}
 for(const node of next)dateTimePainted.add(node);
}
window.weddingDateTimeScope=dateTimeScope;
window.previewWeddingDateTime=choices=>{previewDateTime=choices??null;if(document.body)refreshDateTime()};
const properties=['font','font-family','font-size','font-weight','font-style','line-height','letter-spacing'];
const textNode=e=>[...e.childNodes].some(n=>n.nodeType===3&&n.nodeValue.trim());
function explicit(e){for(const [id,role,selectors] of bindings)if(selectors.some(s=>e.matches(s)))return [id,role];return null}
function assignLayout(e){
 const roles=new Set((e.getAttribute('data-layout')||'').split(/\s+/).filter(Boolean));
 for(const layout of layouts)if(e.matches(layout.selector))roles.add(layout.id);
 const value=[...roles].join(' ');
 if(value){if(e.getAttribute('data-w-layout')!==value)e.setAttribute('data-w-layout',value)}
 else if(e.hasAttribute('data-w-layout'))e.removeAttribute('data-w-layout');
}
// The legacy headingRoles map is also used for other text; keep the saved keys
// backward-compatible. Navigation sizing and the homepage H0 stay protected.
const selectableRoles=new Set(['h1','h2','h3','h4','body','caption','button','label']);
const fixedTypography='html:not(.programme-view) .hero .hero-text h1,.wedding-site-header,.wedding-bottom-nav,.guide-nav,.guide-top,.programme-tabs,.pd-sticky-tabs,.pd-sticky-content,.day-card-hit';
let headingDraft=Object.create(null),liveHeadings=Object.create(null),liveCopy=Object.create(null);
let componentHeadingDraft=Object.create(null),liveComponentHeadings=Object.create(null);
function componentTypographyScope(e){
 if(!e?.matches||e.closest(excluded)||e.closest(fixedTypography))return null;
 for(let owner=e;owner&&owner!==document.body;owner=owner.parentElement){
   const binding=explicit(owner);
   if(binding){
     const id=binding[0],slot=componentTypography[id];
     return slot?{id,...slot,owner,legacyId:legacyComponentStyle[id]}:null;
   }
   if(!owner.matches('span,strong,em,b,i,u,s,sup,sub,a,time'))return null;
 }
 return null;
}
window.weddingComponentTypographyScope=componentTypographyScope;
function headingKey(e){
 const file=document.documentElement.classList.contains('programme-view')?'program.html':(location.pathname.split('/').pop()||'index.html');
 const panel=e.closest('#programme-panel');
 const day=panel?.getAttribute('aria-labelledby')?.match(/^programme-tab-(17|18|19|20)$/)?.[1]||'all';
 const path=[];
 for(let node=e;node&&node!==document.body;node=node.parentElement){
   if(/^[A-Za-z][A-Za-z0-9_-]{0,79}$/.test(node.id)){
     path.unshift('id-'+node.id);
     break;
   }
   let n=1;
   for(let p=node.previousElementSibling;p;p=p.previousElementSibling)if(p.localName===node.localName)n++;
   path.unshift(node.localName+n);
 }
 return file+'~'+day+'~'+path.join('.');
}
let spacingDraft=Object.create(null),liveSpacing=Object.create(null),spaced=new Set();
const spacingScopeById=new Map(spacingScopes.map(s=>[s.id,s]));
function spacingScope(e){
 if(!e?.matches||e.closest(excluded))return null;
 const scope=spacingScopes.find(s=>s.selectors.some(q=>e.matches(q)));
 return scope?{key:scope.id,label:scope.label}:null;
}
function repeatedVisual(e){return !!e?.closest?.(repeatVisualSelectors.join(','));}
window.weddingRepeatedVisual=repeatedVisual;
window.weddingVisualMigrations=singletonVisualMigrations;
function refreshSpacing(){
 const shared=new Map(),legacy=new Map();
 for(const source of [liveSpacing,spacingDraft])for(const [id,props] of Object.entries(source)){
  if(!props||typeof props!=='object')continue;
  const target=spacingScopeById.has(id)?shared:id.startsWith('component.')?null:legacy;
  if(target)target.set(id,{...target.get(id),...props});
 }
 let candidates=[];
 if(legacy.size)candidates=document.body.querySelectorAll('*');
 else if(shared.size)candidates=document.body.querySelectorAll([...new Set([...shared].flatMap(([id])=>[...spacingScopeById.get(id).selectors,...Object.entries(legacyComponentStyle).filter(([,old])=>'component.'+old===id).flatMap(([next])=>spacingScopeById.get('component.'+next).selectors)]))].join(','));
 const next=new Set(),rules=new Set();
 const applied=new Map();
 for(const e of candidates){
  if(e.closest(excluded))continue;
  const legacyMigration=singletonVisualMigrations.spacing[spacingScope(e)?.key];
  const legacyProps=legacyMigration&&headingKey(e)===legacyMigration?legacy.get(legacyMigration):undefined;
  const scope=spacingScope(e)?.key;
  const old=legacyComponentStyle[scope?.slice(10)];
  const primary=shared.get(scope),inherited=old?shared.get('component.'+old):undefined;
  const sharedProps=primary||inherited?{...inherited,...primary}:undefined;
  if(!legacyProps&&!sharedProps)continue;
  // Archived one-off keys can only be read via an explicit, one-to-one
  // migration to a named singleton. Repeated component overrides stay archived.
  const props={...legacyProps,...sharedProps};
  applied.set(e,props);
  for(const p of spacingProps){
   const id=Object.hasOwn(props,p)?props[p]:null;
   if(typeof id!=='string'||!/^[a-z][a-z0-9-]{0,46}$/.test(id))continue;
   const attr='data-w-space-'+p;if(e.getAttribute(attr)!==id)e.setAttribute(attr,id);next.add(e);
   rules.add('['+attr+'="'+id+'"]{'+p+':var(--w-space-'+id+')!important;}');
  }
 }
 for(const e of spaced)for(const p of spacingProps){
  const attr='data-w-space-'+p, id=e.getAttribute(attr);if(!id)continue;
  if(!next.has(e)||applied.get(e)?.[p]!==id)e.removeAttribute(attr);
 }
 spaced=next;
 let style=document.getElementById('wedding-element-spacing');
 if(!style){style=document.createElement('style');style.id='wedding-element-spacing';document.head.append(style)}
 const css='@layer weddingElementSpacing{'+[...rules].join('')+'}';
 if(style.textContent!==css)style.textContent=css;
}
window.weddingElementIdentity=headingKey;
window.weddingSpacingScope=spacingScope;
window.previewWeddingSpacing=draft=>{spacingDraft=draft||Object.create(null);if(document.body)refreshSpacing()};
// Copy edits replace text nodes only. They never replace markup, links or
// RSVP data. The original source and language must match before applying.
const copyContext='main,article,.guide-hero,.hero,.welcome,.program,.programme-description,.rsvp';
const copyProtected='form,dialog,nav,iframe,script,style,noscript,svg,[data-guest-id],[data-guest-name],.guest-person-select,.guest-auth,.guest-session,[aria-hidden="true"],[role="tab"],[role="tablist"],.wedding-site-header,.wedding-bottom-nav,.guide-nav,.guide-top,.day-card-hit,.programme-sticky,.hero-cta,.guest-day-link,.programme-day-link';
let copyDraft=Object.create(null),copyTouched=false;
const copyApplied=new WeakMap();
const copyNonEditorialPage=['guests','guests.html'].includes(location.pathname.split('/').filter(Boolean).at(-1));
function eligibleCopy(node){
 const e=node.parentElement;
 return !!e&&!copyNonEditorialPage&&e.closest(copyContext)&&!e.closest(copyProtected)&&!!node.data.trim();
}
function copyPart(node){
 const e=node.parentElement,original=copyApplied.get(node);
 const lang=document.documentElement.lang==='en'?'en':'ru';
 const index=[...e.childNodes].filter(ch=>ch.nodeType===3).indexOf(node);
 const key=headingKey(e)+'~'+lang+'~'+index;
 const source=original&&original.value===node.data?original.source:node.data;
 const label=e.closest('.welcome-event .welcome-date')?'Дата в тексте':e.closest('.welcome-event .welcome-day-title')?'Название дня':undefined;
 return {key,lang,source,value:node.data,label};
}
function walkText(e,visit){
 const walker=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);
 while(walker.nextNode())visit(walker.currentNode);
}
function refreshCopy(){
 if(!copyTouched&&!Object.keys(savedCopy).length&&!Object.keys(copyDraft).length&&!Object.keys(liveCopy).length)return;
 walkText(document.body,node=>{
   if(!eligibleCopy(node))return;
   const {key,source}=copyPart(node);
   const patch=Object.hasOwn(copyDraft,key)?copyDraft[key]:Object.hasOwn(liveCopy,key)?liveCopy[key]:savedCopy[key];
   const value=patch?.source===source?patch.value:source;
   if(value===source)copyApplied.delete(node);
   else copyApplied.set(node,{source,value});
   if(node.data!==value)node.data=value;
 });
}
window.getWeddingTextFragments=e=>{
 const results=[];
 if(e)walkText(e,node=>{if(eligibleCopy(node))results.push(copyPart(node))});
 return results;
};
window.weddingCopySource=(e,raw=false)=>{
 let text='';
 const walk=node=>{
   if(node.nodeType===3){const p=copyApplied.get(node);text+=p?.value===node.data?p.source:node.data;return;}
   if(node.nodeType===1&&(node.matches('script,style,[hidden]')))return;
   if(node.nodeType===1&&node.tagName==='BR')text+='\n';
   if(node.nodeType===1&&/^(P|DIV|SECTION|H[1-6]|LI|ARTICLE)$/.test(node.tagName))text+=' ';
   for(const child of node.childNodes||[])walk(child);
 };
 walk(e);return raw?text:text.replace(/\s+/g,' ').trim();
};
window.previewWeddingCopy=draft=>{copyTouched=true;copyDraft=draft||Object.create(null);refreshCopy()};
function assign(e){
 if(!e.matches||e.closest(excluded))return;
 assignLayout(e);
 let binding=explicit(e),role=binding?.[1]||e.getAttribute('data-type'),component=binding?.[0];
 const tag=e.tagName.toLowerCase(),parent=e.parentElement;
 if(!role&&fallback[tag])role=fallback[tag];
 if(!role&&textNode(e)){role=parent?.closest('[data-w-type]')?.dataset.wType||'body';}
 // Nested inline text must keep the same role as its owning text element.
 if(!binding&&!e.hasAttribute('data-type')&&(/^(span|strong|em|b|i|u|s|sup|sub)$/.test(tag)||(tag==='a'&&parent?.closest('h1,h2,h3,h4,h5,h6')))&&parent?.closest('[data-w-type]')){
   role=parent.closest('[data-w-type]').dataset.wType;
 }
 if(role==='h0'){
  const canonicalHome=/(?:^|\/)(?:index\.html)?$/.test(location.pathname);
  const heroOwner=canonicalHome?document.querySelector('html:not(.programme-view) .hero .hero-text h1'):null;
  if(!(heroOwner&&heroOwner.contains(e)))role='h1';
 }
 const slot=componentTypographyScope(e);
 const slotKey=slot&&[slot.id,slot.legacyId].find(id=>id&&(Object.hasOwn(componentHeadingDraft,id)||Object.hasOwn(liveComponentHeadings,id)));
 const hasShared=!!slotKey;
 const shared=hasShared?(Object.hasOwn(componentHeadingDraft,slotKey)?componentHeadingDraft[slotKey]:liveComponentHeadings[slotKey]):undefined;
 const heading=/^h[1-6]$/.test(tag);
 const nestedHeading=parent?.closest('h1,h2,h3,h4,h5,h6');
 if(selectableRoles.has(role)&&!e.closest(fixedTypography)&&(heading||!nestedHeading&&textNode(e))){
   const key=headingKey(e);
   if(e.dataset.wHeadingKey!==key)e.dataset.wHeadingKey=key;
   if(e.dataset.wHeadingDefault!==role)e.dataset.wHeadingDefault=role;
   const singletonKeys=slot&&singletonVisualMigrations.heading[slot.id];
   const migrated=singletonKeys?.find(old=>old===key&&Object.hasOwn(liveHeadings,old));
   const choice=migrated?liveHeadings[migrated]:headingRoles[key];
   if(!hasShared&&!repeatedVisual(e)&&selectableRoles.has(choice))role=choice;
 }else if(e.hasAttribute('data-w-heading-key')){e.removeAttribute('data-w-heading-key');e.removeAttribute('data-w-heading-default');}
 if(hasShared)role=selectableRoles.has(shared)?shared:slot.defaultRole;
 if(!role){if(e.hasAttribute('data-w-type'))e.removeAttribute('data-w-type');if(e.hasAttribute('data-w-component'))e.removeAttribute('data-w-component');return}
 if(e.dataset.wType!==role)e.dataset.wType=role;
 if(component&&e.dataset.wComponent!==component)e.dataset.wComponent=component;
 else if(!component&&e.hasAttribute('data-w-component'))e.removeAttribute('data-w-component');
 // Remove legacy script-written typography only on registered text; keep layout and colors.
 for(const prop of properties)if(e.style.getPropertyValue(prop))e.style.removeProperty(prop);
}
let pending=false;
function refresh(){
 pending=false;
 if(!document.body)return;
 refreshCopy();
 refreshDateTime();
 refreshDateType();
 document.body.querySelectorAll('*').forEach(assign);
 refreshSpacing();
 document.documentElement.dataset.wTypographyReady='true';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.type==='characterData'||(r.type==='attributes'&&(['class','style','lang','aria-hidden','data-layout','data-ui','data-type'].includes(r.attributeName)))))schedule()}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style','lang','aria-hidden','data-layout','data-ui','data-type']});
window.refreshWeddingTypography=refresh;
window.previewWeddingHeadingRoles=(draft,slots)=>{headingDraft=draft||Object.create(null);if(slots!==undefined)componentHeadingDraft=slots||Object.create(null);refresh()};
// Live settings are independent of deploys and affect all guest pages, including open tabs.
let liveRevision=-1,livePending=false;
async function syncLiveDesign(){
 if(livePending||!['nikitakristina.ru','www.nikitakristina.ru'].includes(location.hostname))return;
 livePending=true;
 try{
  const response=await fetch(new URL('design-state.php',location.href),{cache:'no-store',credentials:'omit'});
  if(!response.ok)return;
  const {state}=await response.json();if(!state||!Number.isInteger(state.revision)||state.revision===liveRevision)return;
  liveRevision=state.revision;liveHeadings=state.headingRoles||{};liveComponentHeadings=state.componentHeadingRoles||{};liveCopy=state.textContent||{};liveSpacing=state.spacingAssignments||{};liveDateTime=state.dateTimeVariants||{};liveDateTypes=state.dateTimeTypographyRoles||{};
  let style=document.getElementById('wedding-live-design');
  if(!style){style=document.createElement('style');style.id='wedding-live-design';document.head.append(style)}
  style.textContent=state.css||'';refresh();
  document.documentElement.dataset.wDesignRevision=String(liveRevision);
 }catch(e){console.warn('Live design unavailable',e)}finally{livePending=false}
}
window.syncWeddingDesign=syncLiveDesign;
syncLiveDesign();setInterval(()=>{if(!document.hidden)syncLiveDesign()},5000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLiveDesign()});


})();
"""
(out/'typography-bindings.js').write_text(js)
(out/'components.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('GLOBAL_TYPOGRAPHY_COMPILED',len(roles),'roles',len(bindings),'component bindings')


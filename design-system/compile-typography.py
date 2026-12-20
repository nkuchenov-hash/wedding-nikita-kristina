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
keys=['font-family','font-size','font-weight','font-style','line-height','letter-spacing']
bindings=[]
for component in manifest['components']:
    for style in component['styles']:
        assert style['typography'] in ids,style['id']
        bindings.append([style['id'],style['typography'],style['selectors']])
def values(role,device):
    result={**role['properties'],**role[device]}
    assert set(result)==set(keys),role['id']
    return result
def tokens(device):
    return ':root{\n'+''.join('  --w-type-'+r['id']+'-'+k+':'+values(r,device)[k]+';\n' for r in roles for k in keys)+'}\n'
# All roles use the same six properties. Components supply only role bindings.
css='/* Generated from design-system/components.json. Do not edit. */\n'
css+=tokens('desktop')+'@media(max-width:700px){\n'+tokens('mobile')+'}\n'
css+='@layer weddingGlobalTypography{\n'
for r in roles:
    rid=r['id']
    css+='[data-w-type="'+rid+'"]{'+''.join(k+':'+('calc(var(--w-type-'+rid+'-'+k+') * var(--w-layout-font-scale,1))' if k=='font-size' else 'var(--w-type-'+rid+'-'+k+')')+'!important;' for k in keys)+'}\n'
css+='.welcome-before strong[data-w-type]{font-weight:700!important;}\n'
nav=manifest['navigationMinimum']
css+=':root{--w-type-nav:'+str(nav['value'])+'px;--w-type-nav-compact:'+str(nav['compactValue'])+'px;}\n'
css+=nav['selector']+'{font-size:max(var(--w-type-nav),calc(var(--w-type-button-font-size) * var(--w-layout-font-scale,1)))!important;}\n'
css+='@media(max-width:700px){'+nav['compactSelector']+'{font-size:var(--w-type-nav-compact)!important;}}\n'

for modifier in manifest.get('typographyModifiers',[]):
    assert modifier['class'].startswith('w-')
    assert set(modifier['properties']) <= {'font-style','font-weight','letter-spacing'}
    css+='[data-w-type].'+modifier['class']+'{'+''.join(k+':'+v+'!important;' for k,v in modifier['properties'].items())+'}\n'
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
css+='html[data-w-page-kind="standard"] body{margin:0;background:#f7f4eb;color:#304536;font-family:var(--w-type-body-font-family);font-size:var(--w-type-body-font-size);line-height:var(--w-type-body-line-height)}\n'
css+='@layer weddingGlobalSpacing{\n[data-w-layout~="content"]{box-sizing:border-box;max-width:var(--w-layout-content-max)!important;margin-inline:auto!important}\n'

for binding in manifest.get('spacingBindings',[]):
    css+=binding['selector']+'{'
    for prop,role in binding['properties'].items():
        assert role in spacing_ids,(binding['selector'],prop,role)
        assert prop in ('gap','row-gap','column-gap','margin','margin-top','margin-bottom','margin-inline','margin-block','margin-inline-start','margin-inline-end','padding','padding-top','padding-bottom','padding-inline','padding-block','padding-inline-start','padding-inline-end'),prop
        css+=prop+':var(--w-space-'+role+')!important;'
    css+='}\n'
css+='}\n'
(out/'typography-global.css').write_text(css)
js=';(()=>{\nconst bindings='+json.dumps(bindings,ensure_ascii=False,separators=(',',':'))+';\nconst fallback='+json.dumps(manifest['fallbackTypography'],separators=(',',':'))+';\n'
js+='const layouts='+json.dumps(manifest['layoutRoles'],separators=(',',':'))+';\n'
js+=r"""
const excluded='svg,script,style,iframe,canvas,template,.material-symbols-rounded,.material-symbols-outlined,.material-icons,.pd-transport-icon,.pd-fact-icon,[aria-hidden="true"]';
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
function assign(e){
 if(!e.matches||e.closest(excluded))return;
 assignLayout(e);
 let binding=explicit(e),role=binding?.[1]||e.getAttribute('data-type'),component=binding?.[0];
 const tag=e.tagName.toLowerCase(),parent=e.parentElement;
 if(!role&&fallback[tag])role=fallback[tag];
 if(!role&&textNode(e)){role=parent?.closest('[data-w-type]')?.dataset.wType||'body';}
 // Nested inline text must keep the same role as its owning text element.
 if(!binding&&!e.hasAttribute('data-type')&&/^(span|strong|em|b|i|u|s|sup|sub)$/.test(tag)&&parent?.closest('[data-w-type]')){
   role=parent.closest('[data-w-type]').dataset.wType;
 }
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
 document.body.querySelectorAll('*').forEach(assign);
 document.documentElement.dataset.wTypographyReady='true';
}
function schedule(){if(!pending){pending=true;requestAnimationFrame(refresh)}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
new MutationObserver(records=>{if(records.some(r=>r.type==='childList'||r.type==='characterData'||(r.type==='attributes'&&(r.attributeName==='class'||r.attributeName==='style'))))schedule()}).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class','style']});
window.refreshWeddingTypography=refresh;
})();
"""
(out/'typography-bindings.js').write_text(js)
(out/'components.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
print('GLOBAL_TYPOGRAPHY_COMPILED',len(roles),'roles',len(bindings),'component bindings')


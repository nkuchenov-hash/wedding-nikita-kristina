"""Merge explicitly approved editor property changes into the real shared CSS."""
import json, re, os, sys, math
from pathlib import Path
root=Path(os.environ.get('DESIGN_SYSTEM_ROOT','design-system'))
manifest=json.loads((root/'components.json').read_text())
selectors={}
for c in manifest['components']:
    for i,q in enumerate(c['selectors']):selectors[f"{c['id']}.layout.{i}"]=[q]
    for s in c['styles']:selectors[s['id']]=s['selectors']
roles={t['id']:t for t in manifest['typography']}
spacing={t['id']:t for t in manifest.get('spacing',[])}
def is_spacing(k):
    return k.startswith(('margin','padding')) or k in ('gap','row-gap','column-gap')
type_props={'font-family','font-size','font-weight','font-style','line-height','letter-spacing'}
fonts={'Great Vibes','Cormorant Garamond','EB Garamond','Lora','Playfair Display','Literata','PT Serif','Source Serif 4','Manrope','Georgia','Arial','system-ui','EB Garamond 12','FreeSerif','Times New Roman'}
def validate(k,v):
    v=str(v)
    if k=='font-family':
        m=re.fullmatch(r'"([A-Za-z0-9 -]+)",(serif|sans-serif|cursive)',v)
        assert m and m[1] in fonts,k
    elif k=='font-weight':
        assert re.fullmatch(r'[1-9]00',v),k
    elif k=='font-style':
        assert v in ('normal','italic','oblique'),k
    elif k=='text-align':
        assert v in ('start','left','center','right','end','justify'),k
    elif k in ('color','background-color'):
        assert re.fullmatch(r'#[0-9a-fA-F]{6}',v),k
    elif k in ('line-height','opacity'):
        n=float(v)
        assert math.isfinite(n) and (.6<=n<=2.5 if k=='line-height' else 0<=n<=1),k
        v=format(n,'.6g')
    elif k=='letter-spacing' and v.endswith('em'):
        n=float(v[:-2]);assert math.isfinite(n) and -.15<=n<=.2,k
        v=format(n,'.6g')+'em'
    elif k in ('font-size','letter-spacing','margin-top','margin-bottom','padding-top','padding-bottom','padding-left','padding-right','gap','max-width','border-radius'):
        if k=='max-width' and v=='none':return v
        assert re.fullmatch(r'-?\d+(?:\.\d+)?px',v),k
        n=float(v[:-2])
        low,high=(16,200) if k=='font-size' else (-20,20) if k=='letter-spacing' else (-500,2000) if k.startswith('margin') else (0,2000)
        assert low<=n<=high,k
        v=format(n,'.6g')+'px'
    else:raise ValueError('Unknown property '+k)
    return v
def merge(data):
    assert data['schema']==3 and isinstance(data['changes'],dict)
    path=root/'visual-settings.json'
    stored=json.loads(path.read_text()) if path.exists() else {}
    count=0
    # Migrate legacy component font overrides out of the layout settings.
    for ds in stored.values():
        for props in ds.values():
            for k in list(props):
                if k in type_props or is_spacing(k):props.pop(k,None)
    for id,devices in data['changes'].items():
        is_type=id.startswith('type.') and id[5:] in roles
        is_space=id.startswith('space.') and id[6:] in spacing
        assert (is_type or is_space or id in selectors) and isinstance(devices,dict),id
        for d,props in devices.items():
            assert d in ('desktop','mobile') and isinstance(props,dict)
            for k,v in props.items():
                if is_type:
                    assert k in type_props,'Only typography properties in a type role'
                    roles[id[5:]][d][k]=validate(k,v)
                elif is_space:
                    assert k=='value' and re.fullmatch(r'\d+px',str(v)),k
                    n=int(v[:-2]);assert 0<=n<=240 and (id!='space.none' or n==0),id
                    spacing[id[6:]][d]=n
                else:
                    assert k not in type_props and not is_spacing(k),'Typography and spacing must be edited via shared roles'
                    stored.setdefault(id,{}).setdefault(d,{})[k]=validate(k,v)
                count+=1
    # Assign only named system roles to canonical heading identities, never arbitrary selectors/CSS.
    heading_changes=data.get('headingRoles',{})
    assert isinstance(heading_changes,dict) and len(heading_changes)<=160
    if heading_changes:
        saved=manifest.setdefault('headingRoles',{})
        for key,role in heading_changes.items():
            assert len(key)<=512 and re.fullmatch(r'[A-Za-z0-9_-]+\.html~(?:all|17|18|19|20)~[A-Za-z0-9_.-]+',key),key
            assert role is None or (isinstance(role,str) and role in roles and role!='h0'),role
            if role is None:saved.pop(key,None)
            else:saved[key]=role
            count+=1
    # Content is saved separately from design tokens. Only plain text fragments
    # are accepted; the compiler's runtime checks original text before applying.
    copy_path=root/'editor-copy.json'
    copy_changes=data.get('textContent',{})
    assert isinstance(copy_changes,dict) and len(copy_changes)<=100
    if copy_changes:
        saved_copy=json.loads(copy_path.read_text()) if copy_path.exists() else {}
        for key,edit in copy_changes.items():
            assert len(key)<=540 and re.fullmatch(r'[A-Za-z0-9_-]+\.html~(?:all|17|18|19|20)~[A-Za-z0-9_.-]+~(?:ru|en)~[0-9]{1,3}',key),key
            if edit is None:saved_copy.pop(key,None)
            else:
                assert isinstance(edit,dict) and set(edit)=={'source','value'}
                assert all(isinstance(v,str) and 0<len(v.strip())<=1800 and len(v)<=2000 and '\0' not in v for v in edit.values())
                saved_copy[key]=edit
            count+=1
    assert count>0
    # Compile before writing either file, so an invalid update cannot leave a partial result.
    def rules(d):
        tokens=[];rules=[]
        for id,devices in sorted(stored.items()):
            assert id in selectors
            decl=[]
            for k,v in sorted(devices.get(d,{}).items()):
                v=validate(k,v)
                token='--w-visual-'+id.replace('.','-')+'-'+k
                tokens.append(token+':'+v)
                decl.append(k+':var('+token+')!important')
            if decl:rules.append(','.join(selectors[id])+'{'+ ';'.join(decl)+'}')
        return ':root{'+ ';'.join(tokens)+'}\n'+'\n'.join(rules)
    css=root/'typography.css'
    marker='/* BEGIN VISUAL DESIGN SYSTEM */'
    original=css.read_text().split(marker)[0].split('/* BEGIN SAVED TYPOGRAPHY STYLES */')[0].rstrip()
    new=original+'\n\n'+marker+'\n@layer weddingVisualSaved{\n@media(min-width:701px){\n'+rules('desktop')+'\n}\n@media(max-width:700px){\n'+rules('mobile')+'\n}\n}\n/* END VISUAL DESIGN SYSTEM */\n'
    (root/'components.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    path.write_text(json.dumps(stored,ensure_ascii=False,indent=2,sort_keys=True)+'\n')
    css.write_text(new)
    if copy_changes:copy_path.write_text(json.dumps(saved_copy,ensure_ascii=False,indent=2,sort_keys=True)+'\n')
    print('VISUAL_DESIGN_PROPERTIES_SAVED',count)
if __name__=='__main__':
    raw=os.environ.get('REQUEST') or sys.stdin.read()
    prefix='WEDDING_DESIGN_UPDATE_V3\n'
    assert raw.startswith(prefix) and len(raw)<40000
    merge(json.loads(raw[len(prefix):]))

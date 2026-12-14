"""Merge explicitly approved editor property changes into the real shared CSS."""
import json, re, os, sys, math
from pathlib import Path
root=Path(os.environ.get('DESIGN_SYSTEM_ROOT','design-system'))
manifest=json.loads((root/'components.json').read_text())
selectors={}
for c in manifest['components']:
    for i,q in enumerate(c['selectors']):selectors[f"{c['id']}.layout.{i}"]=[q]
    for s in c['styles']:selectors[s['id']]=s['selectors']
fonts={'Cormorant Garamond','EB Garamond','Lora','Playfair Display','Literata','PT Serif','Source Serif 4','Manrope','Georgia','Arial','system-ui','EB Garamond 12','FreeSerif','Times New Roman'}
def validate(k,v):
    v=str(v)
    if k=='font-family':
        m=re.fullmatch(r'"([A-Za-z0-9 -]+)",(serif|sans-serif)',v)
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
    assert data['schema']==2 and isinstance(data['changes'],dict)
    path=root/'visual-settings.json'
    stored=json.loads(path.read_text()) if path.exists() else {}
    count=0
    for id,devices in data['changes'].items():
        assert id in selectors and isinstance(devices,dict),id
        for d,props in devices.items():
            assert d in ('desktop','mobile') and isinstance(props,dict)
            for k,v in props.items():
                stored.setdefault(id,{}).setdefault(d,{})[k]=validate(k,v)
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
    original=css.read_text().split(marker)[0].rstrip()
    new=original+'\n\n'+marker+'\n@layer weddingVisualSaved{\n@media(min-width:701px){\n'+rules('desktop')+'\n}\n@media(max-width:700px){\n'+rules('mobile')+'\n}\n}\n/* END VISUAL DESIGN SYSTEM */\n'
    path.write_text(json.dumps(stored,ensure_ascii=False,indent=2,sort_keys=True)+'\n')
    css.write_text(new)
    print('VISUAL_DESIGN_PROPERTIES_SAVED',count)
if __name__=='__main__':
    raw=os.environ.get('REQUEST') or sys.stdin.read()
    prefix='WEDDING_DESIGN_UPDATE_V2\n'
    assert raw.startswith(prefix) and len(raw)<40000
    merge(json.loads(raw[len(prefix):]))

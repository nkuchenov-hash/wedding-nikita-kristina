"""One guest-page build entry point. Every staged guest HTML receives the same system.
Preview/editor tools are separate products, not guest routes."""
import html,json,re,shutil,sys
from pathlib import Path
root=Path(sys.argv[1])
phase=sys.argv[2]
diagnostics={'compare.html','welcome-compositions.html'}
legacy={'index.html','program.html','day-17.html'}
source=Path('mvp-site/pages')
if phase=='discover':
    for p in sorted(source.rglob('*.html')) if source.exists() else []:
        assert p.parent==source,'Guest pages must have a flat, unique URL: '+str(p)
        assert not (root/p.name).exists(), 'Duplicate guest URL '+p.name
        shutil.copyfile(p, root/p.name)
    pages=[]
    for p in sorted(root.glob('*.html')):
        if p.name in diagnostics:continue
        s=p.read_text()
        title=re.search(r'<title[^>]*>(.*?)</title>',s,re.S|re.I)
        assert title, f'Guest page requires a title: {p.name}'
        pages.append({'file':p.name,'title':html.unescape(title.group(1)).strip(),'kind':'legacy' if p.name in legacy else 'standard','redirect':bool(re.search(r'<meta[^>]+http-equiv=["\']refresh',s,re.I))})
    assert legacy|{'petersburg-guide.html'} <= {p['file'] for p in pages}
    (root/'site-pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2))
elif phase=='bind':
    pages=json.loads((root/'site-pages.json').read_text())
    for entry in pages:
        p=root/entry['file'];s=p.read_text()
        # A redirect is still inventoried and browser-checked at its destination.
        s,n=re.subn(r'<html\b([^>]*)>',lambda m:'<html'+m.group(1)+' data-w-page-kind="'+entry['kind']+'">',s,count=1,flags=re.I);assert n==1,p
        # The guide is a migrated legacy standalone page: remove private typography
        # and spacing declarations from its original inline stylesheet, retaining
        # its colours, illustrations, shapes, grid structure and content.
        if p.name=='petersburg-guide.html':
            def migrate(m):
                css=m.group(1)
                css=re.sub(r'(?<=[{;])\s*(?:font(?:-[\w-]+)?|line-height|letter-spacing|padding(?:-[\w-]+)?|margin(?:-[\w-]+)?|gap|row-gap|column-gap)\s*:[^;}]+;?', '',css)
                # Centered widths and geometry are layout, not rhythm.
                css=css.replace('main{max-width:1160px;', 'main{max-width:var(--w-layout-content-max);margin-inline:auto;')
                css=css.replace('max-width:850px;', 'max-width:var(--w-layout-reading-max);margin-inline:auto;')
                css=css.replace('.guide-hero img{display:block;', '.guide-hero img{display:block;margin-inline:auto;')
                css=css.replace('.guide-hero p{', '.guide-hero p{margin-inline:auto;')
                return '<style>'+css+'</style>'
            s=re.sub(r'<style>(.*?)</style>',migrate,s,count=1,flags=re.S)
            s=s.replace('class="guide-grid" style="margin-top:26px"','class="guide-grid w-separated"')
        # Normalize shared asset references, once, on every page, after all staging.
        shared=('fonts/fonts.css','typography-global.css','typography-bindings.js')
        for asset in shared:
            s=re.sub(r'<link\b(?=[^>]*\bhref=["\']'+re.escape(asset)+r'(?:\?[^"\']*)?["\'])[^>]*>', '',s,flags=re.I)
            s=re.sub(r'<script\b(?=[^>]*\bsrc=["\']'+re.escape(asset)+r'(?:\?[^"\']*)?["\'])[^>]*>\s*</script>', '',s,flags=re.I)
        if entry['kind']=='standard':
            s=s.replace('</head>','<link rel="stylesheet" href="navigation-shared.css"></head>',1)
        assets='<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="typography-global.css"><script defer src="typography-bindings.js"></script>'
        s,n=re.subn(r'</head>',lambda _:assets+'</head>',s,count=1,flags=re.I);assert n==1,p
        if entry['kind']=='standard' and p.name!='petersburg-guide.html':
            # New guest pages cannot define private styles for system-owned properties.
            for css in re.findall(r'<style[^>]*>(.*?)</style>',s,re.S|re.I)+re.findall(r'\bstyle=["\']([^"\']*)["\']',s,re.I):
                for prop,val in re.findall(r'(?:^|[;{])\s*((?:font|padding|margin)(?:-[\w-]+)?|line-height|letter-spacing|gap|row-gap|column-gap)\s*:\s*([^;}]+)',css,re.I):
                    assert 'var(--w-' in val or val.strip() in ('0','auto','inherit'), f'{p.name}: private {prop}: {val}; use canonical roles'
                assert not re.search(r'@layer\s+weddingGlobal|--w-(?:space|type)-[^:;]+\s*:',css),f'{p.name}: reserved design system layer/tokens'
        p.write_text(s)
    manifest=json.loads((root/'components.json').read_text());manifest['sitePages']=pages
    (root/'components.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print('GUEST_PAGES_BOUND',json.dumps(pages,ensure_ascii=False))
else:raise SystemExit('discover or bind')

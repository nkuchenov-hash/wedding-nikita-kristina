"""One guest-page build entry point. Every staged guest HTML receives the same system.
Preview/editor tools are separate products, not guest routes."""
import html,json,re,shutil,sys
from pathlib import Path
from html.parser import HTMLParser
root=Path(sys.argv[1])
phase=sys.argv[2]
diagnostics={'compare.html','welcome-compositions.html'}
legacy={'index.html','program.html','day-17.html'}
source=Path('mvp-site/pages')

class GuestPagePolicy(HTMLParser):
    def __init__(self,name):
        super().__init__()
        self.name=name
    def handle_starttag(self,tag,attributes):
        a=dict(attributes)
        assert tag not in ('base','style'), f'{self.name}: <{tag}> overrides the shared design system'
        assert 'style' not in a, f'{self.name}: inline styles are not allowed; use data-layout/data-type/data-ui'
        if tag=='link' and 'stylesheet' in (a.get('rel') or '').lower().split():
            assert a.get('href') in {'navigation-shared.css','fonts/fonts.css','typography-global.css'}, f'{self.name}: noncanonical stylesheet {a.get("href")}'
        if 'data-type' in a:
            assert a['data-type'] in {'h0','h1','h2','h3','h4','body','caption','button','label'}, f'{self.name}: unknown text role'
        if 'data-layout' in a:
            assert set((a['data-layout'] or '').split()) <= {'section','gutter','content','card','grid'}, f'{self.name}: unknown layout role'
        if 'data-ui' in a:
            assert a['data-ui'] in {'card','button','field'}, f'{self.name}: unknown component role'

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
    # Match the editor's revision so a warm browser cannot reuse the previous
    # typography tokens or element bindings after an owner's approved save.
    version=root/'version.json'
    rev=json.loads(version.read_text()).get('revision','') if version.exists() else ''
    assert not rev or re.fullmatch(r'[0-9a-f]{12,40}',rev), 'Invalid release revision'
    query='?v='+rev if rev else ''
    shared_header = """<header class="wedding-site-header is-scrolled"><a class="wedding-site-brand" href="index.html">Nikita &amp; Kristina <span>Wedding</span></a><nav class="nav" aria-label="Navigation"><a href="index.html">Главная</a><a href="program.html">План</a><a href="photos.html">Фото</a><a href="guests.html">Гости</a><a href="petersburg-guide.html">Гид</a></nav></header>"""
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
        # New pages use the shared system without a parallel stylesheet.
        if entry['kind']=='standard' and p.name!='petersburg-guide.html':
            GuestPagePolicy(p.name).feed(s)
        if entry['kind']=='standard':
            s=re.sub(r'<header\b[^>]*>.*?</header>','',s,count=1,flags=re.S|re.I)
            s=re.sub(r'<body\b[^>]*>',lambda m:m.group(0)+shared_header,s,count=1,flags=re.I)
            s=re.sub(r'</head>',lambda _:'<link rel="stylesheet" href="style.css'+query+'"><link rel="stylesheet" href="standard-header.css'+query+'"></head>',s,count=1,flags=re.I)
        # Normalize shared asset references, once, on every page, after all staging.
        shared=('fonts/fonts.css','typography-global.css','typography-bindings.js')
        for asset in shared:
            s=re.sub(r'<link\b(?=[^>]*\bhref=["\']'+re.escape(asset)+r'(?:\?[^"\']*)?["\'])[^>]*>', '',s,flags=re.I)
            s=re.sub(r'<script\b(?=[^>]*\bsrc=["\']'+re.escape(asset)+r'(?:\?[^"\']*)?["\'])[^>]*>\s*</script>', '',s,flags=re.I)
        if entry['kind']=='standard':
            s=re.sub(r'<link\b(?=[^>]*\bhref=["\']navigation-shared\.css(?:\?[^"\']*)?["\'])[^>]*>','',s,flags=re.I)
            s=re.sub(r'</head>',lambda _:'<link rel="stylesheet" href="navigation-shared.css"></head>',s,count=1,flags=re.I)
        assets=f'<link rel="stylesheet" href="fonts/fonts.css"><link rel="stylesheet" href="typography-global.css{query}"><script defer src="typography-bindings.js{query}"></script>'
        s,n=re.subn(r'</head>',lambda _:assets+'</head>',s,count=1,flags=re.I);assert n==1,p
        p.write_text(s)
    (root/'standard-header.css').write_text("""
html[data-w-page-kind=standard] body>.wedding-site-header{position:sticky;top:0;z-index:90;display:flex;align-items:center;justify-content:space-between;gap:var(--w-space-sm,8px);padding:12px var(--w-space-gutter,20px);background:var(--w-ui-header-background);color:var(--w-ui-header-ink)}
html[data-w-page-kind=standard] .wedding-site-header .nav{display:flex;gap:var(--w-space-md,16px);align-items:center}
html[data-w-page-kind=standard] .wedding-site-header a{color:inherit;text-decoration:none}
@media(max-width:700px){html[data-w-page-kind=standard] .wedding-site-header .nav{display:none!important}}
""")
    manifest=json.loads((root/'components.json').read_text());manifest['sitePages']=pages
    (root/'components.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
    print('GUEST_PAGES_BOUND',json.dumps(pages,ensure_ascii=False))
else:raise SystemExit('discover or bind')

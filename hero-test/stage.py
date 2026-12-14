#!/usr/bin/env python3
"""Stage a static, visual-only copy of the live MVP hero with the approved portrait fitting."""
from pathlib import Path
from urllib.request import Request, urlopen
from urllib.parse import urljoin, urlsplit
from html import escape
import re, shutil, hashlib, os
BASE='https://nikitakristina.ru/mvp/'
OUT=Path('_pages/hero-test')
OUT.mkdir(parents=True,exist_ok=True)
def get(url):
    with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0 (Wedding design preview)'}),timeout=30) as f:
        return f.read()
source=get(BASE+'index.html').decode('utf-8')
match=re.search(r'<section\b[^>]*class="hero(?:\s[^"]*)?"[^>]*>.*?</section>',source,re.S)
assert match,'Current homepage hero missing'
hero=match.group()
assert all(x in hero for x in ('hero-text','hero-skyline','hero-birch','hero-cta'))
hero=re.sub(r'<script\b[^>]*>.*?</script>','',hero,flags=re.S|re.I)
hero=re.sub(r'<img\b[^>]*class="hero-couple[^"]*"[^>]*>','',hero)
hero=re.sub(r'<span class="hero-scene-edge"[^>]*></span>','',hero)
head=source.split('</head>',1)[0]
styles=[]
cached={}
def local(raw,origin=BASE):
    raw=raw.strip()
    if not raw or raw.startswith(('#','data:','blob:')):return raw
    url=urljoin(origin,raw)
    u=urlsplit(url)
    if u.scheme!='https' or u.hostname not in ('nikitakristina.ru','fonts.googleapis.com','fonts.gstatic.com'):return raw
    if url in cached:return cached[url]
    name='assets/'+hashlib.sha256(url.encode()).hexdigest()[:12]+'-'+(Path(u.path).name or 'asset')
    name=re.sub(r'[^a-zA-Z0-9._/-]','_',name)
    cached[url]=name
    data=get(url)
    if u.path.endswith('.css') or u.hostname=='fonts.googleapis.com':
        name='stylesheet-'+hashlib.sha256(url.encode()).hexdigest()[:12]+'.css'
        cached[url]=name
        (OUT/name).write_text(css_local(data.decode('utf-8'),url),encoding='utf-8')
        return name
    p=OUT/name;p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes(data)
    return name
def css_local(css,origin):
    def rewrite(m):
        raw=m.group(2).strip()
        if raw.startswith(('#','data:')):return m.group(0)
        try:return 'url("'+local(raw,origin)+'")'
        except Exception as e:
            print('Unused stylesheet asset unavailable:',raw,str(e));return m.group(0)
    css=re.sub(r'''url\(\s*(["']?)(.*?)\1\s*\)''',rewrite,css,flags=re.I)
    return css
for m in re.finditer(r'<style\b[^>]*>(.*?)</style>|<link\b[^>]*>',head,re.S|re.I):
    if m.group(1) is not None:
        if 'id="integrated-green-hero-v3"' not in m.group(0):
            styles.append(css_local(m.group(1),BASE))
    elif re.search(r'\brel=["\']stylesheet["\']',m.group(0),re.I):
        href=re.search(r'\bhref=["\']([^"\']+)',m.group(0))
        if href:
            url=urljoin(BASE,href.group(1))
            styles.append(css_local(get(url).decode('utf-8'),url))
# Retain SVG clip-path definitions used by the original composition.
defs=[]
for svg in re.findall(r'<svg\b[^>]*>.*?</svg>',source,re.S|re.I):
    if '<clipPath' in svg and svg not in hero:
        defs.append(svg)
# Only the public visual hero is copied. No guest records, scripts, or forms.
hero=re.sub(r'\s(?:srcset|sizes|on\w+)="[^"]*"','',hero,flags=re.I)
hero=re.sub(r'\bsrc="([^"]+)"',lambda m:'src="'+local(m.group(1))+'"',hero)
hero=re.sub(r'\bstyle="([^"]*)"',lambda m:'style="'+css_local(m.group(1),BASE).replace('"','&quot;')+'"',hero)
hero=re.sub(r'\bhref="([^"]+)"',lambda m:'href="'+(m.group(1) if m.group(1).startswith('#') else '#preview-only')+'"',hero)
assert not re.search(r'<(?:form|iframe|script)\b',hero,re.I),'Unexpected interactive content'
src=Path('mvp-site/portrait-preview')
for device in ('desktop','mobile'):
    shutil.copyfile(src/f'portrait-dec14-{device}.webp',OUT/f'portrait-{device}.webp')
fit=(src/'portrait-dec14.html').read_text()
css=re.search(r'const css=\x60(.*?)\x60;',fit,re.S).group(1)
hero,n=re.subn(r'<img\b[^>]*class="hero-bg[^"]*"[^>]*>', '<img class="hero-bg hero-scene" src="portrait-desktop.webp" alt="Никита и Кристина">',hero,count=1)
assert n==1,'Background image missing'
styles.append(css)
styles.append('.hero .hero-scene{display:block!important}html,body{margin:0!important;max-width:100%;overflow-x:clip!important}.hero{overflow:hidden!important}.hero-test-label{position:fixed;bottom:0;right:0;font:12px system-ui;color:#fff;background:#263a27;padding:4px 8px;z-index:100;pointer-events:none}')
js="""const pic=document.querySelector('.hero-scene'),mq=matchMedia('(max-width:700px)');function swap(){pic.src=mq.matches?'portrait-mobile.webp':'portrait-desktop.webp'}mq.addEventListener('change',swap);swap();document.addEventListener('click',e=>{const a=e.target.closest('a');if(a){e.preventDefault()}const b=e.target.closest('button');if(b){e.preventDefault()}});"""
html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Примерка свадебного портрета</title><style>'+ '\n'.join(styles)+'</style></head><body>'+''.join(defs)+hero+'<script>'+js+'</script></body></html>'
(OUT/'index.html').write_text(html,encoding='utf-8')
(OUT/'version.txt').write_text(os.environ.get('GITHUB_SHA','local')[:12])
print('HERO_TEST_STAGED',len(html),len(cached))

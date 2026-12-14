"""Install the approved photographic hero into the real MVP, preserving live navigation and RSVP."""
from pathlib import Path
import json,re,shutil,subprocess,sys

path=Path(sys.argv[1])
root=Path(__file__).resolve().parent/'approved-hero'
cfg=json.loads((root/'layout.json').read_text())
assets=path.parent/'assets'
assets.mkdir(exist_ok=True)
for kind in ('desktop','mobile','city'):
    shutil.copyfile(root/(kind+'.webp'),assets/('approved-hero-'+kind+'.webp'))
subprocess.run(['rsvg-convert','-w','840','-h','86','-o',str(assets/'approved-hero-ornament.png'),str(root/'ornament.svg')],check=True)
html=path.read_text(encoding='utf-8')
m=re.search(r'<section\b[^>]*class="hero(?:\s[^"]*)?"[^>]*>.*?</section>',html,re.S)
assert m,'Homepage hero missing'
old=m.group()
assert all(x in old for x in ('hero-text','hero-cta','mvp-language','hero-skyline','hero-bg'))
hero=old.replace('class="hero"','class="hero hero-approved"',1)
def replace_img(cls,markup,required=True):
    global hero
    pattern=r'<img\b(?=[^>]*\bclass="[^"]*\b'+cls+r'\b[^"]*")[^>]*>'
    hero,n=re.subn(pattern,lambda _:markup,hero,count=1)
    if required: assert n==1,cls
replace_img('hero-bg','<img class="hero-bg hero-scene" src="assets/approved-hero-desktop.webp" data-desktop="assets/approved-hero-desktop.webp" data-mobile="assets/approved-hero-mobile.webp" alt="Иллюстративный портрет пары" data-photo-slot="couple" fetchpriority="high"><script>(()=>{const img=document.currentScript.previousElementSibling,m=matchMedia("(max-width:700px)");const change=()=>{img.src=m.matches?img.dataset.mobile:img.dataset.desktop};change();m.addEventListener("change",change)})();</script>')
replace_img('hero-couple','',False)
replace_img('hero-skyline','<img class="hero-skyline" src="assets/approved-hero-city.webp" alt="Панорама Петербурга">')
hero,n=re.subn(r'<h1\b[^>]*>.*?</h1>','<h1><span>Никита и</span><br><span>Кристина</span></h1>',hero,count=1,flags=re.S)
assert n==1
hero,n=re.subn(r'(<div\b[^>]*class="[^"]*\bdivider\b[^"]*"[^>]*>).*?(</div>)',r'\1<img src="assets/approved-hero-ornament.png" alt="">\2',hero,count=1,flags=re.S)
assert n==1,'Missing divider'
# Retain the existing language-switching, real navigation and RSVP hooks.
assert all(x in hero for x in ('hero-announcement','hero-date','hero-place','hero-cta','mvp-language','mvp-compact-nav-link','data-rsvp'))
if 'hero-place-mobile' not in hero:
    hero,n=re.subn(r'(<p\b[^>]*class="hero-place"[^>]*>).*?(</p>)',r'\1<span class="hero-place-desktop">Санкт-Петербург</span><span class="hero-place-mobile">Санкт-Петербург</span>\2',hero,count=1,flags=re.S)
    assert n==1
assert hero.count('data-photo-slot="couple"')==1
assert 'hero-approved' in hero and 'approved-hero-city.webp' in hero
html=html[:m.start()]+hero+html[m.end():]
style=(root/'layout.css').read_text()
for device,values in ((d,cfg[d]) for d in ('desktop','mobile')):
    for k,v in values.items():
        style=style.replace('@'+device+'-'+k+'@',str(v))
assert not re.search(r'@(desktop|mobile)-\w+@',style)
html=html.replace('</head>','<style id="approved-hero-layout">\n'+style+'\n</style>\n</head>',1)
path.write_text(html,encoding='utf-8')
print('APPROVED_HERO_INSTALLED',cfg['sourceRevision'])

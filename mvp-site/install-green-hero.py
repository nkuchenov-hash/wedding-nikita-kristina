"""Install the approved integrated green scene into the existing homepage only."""
from pathlib import Path
import re, sys

p = Path(sys.argv[1])
html = p.read_text(encoding="utf-8")
marker = 'id="integrated-green-hero-v3"'
if marker in html:
    assert 'scene-integrated-v3.webp' in html and not re.search(r'<img\b[^>]*class="hero-couple\b',html)
    print("GREEN_HERO_ALREADY_INSTALLED")
    sys.exit(0)
m = re.search(r'<section\b[^>]*class="hero(?:\s[^"]*)?"[^>]*>.*?</section>',html,re.S)
assert m, "Existing hero not found"
old = m.group()
bg = re.search(r'<img\b[^>]*class="hero-bg(?:\s[^"]*)?"[^>]*>',old)
couple = re.search(r'<img\b[^>]*class="hero-couple(?:\s[^"]*)?"[^>]*>',old)
assert bg and couple, "Original hero layers not found"
assert all(x in old for x in ('hero-skyline','hero-birch','hero-top-left','hero-leaves','hero-text','hero-cta','mvp-language'))
new_bg = '<img class="hero-bg hero-scene" src="portrait-preview/scene-integrated-v3.webp?v=6775cd7f" alt="Иллюстративный портрет пары" data-photo-slot="couple" fetchpriority="high">'
new = old.replace(bg.group(),new_bg,1).replace(couple.group(),'',1)
assert new.count('data-photo-slot="couple"') == 1
style = '''<style id="integrated-green-hero-v3">
/* One continuous scene; preserve the site's original live ornaments and layout. */
.hero .hero-scene{object-fit:cover!important;object-position:center center!important;filter:none!important;pointer-events:none}
@media(min-width:701px){
 .hero .hero-scene{inset:0!important;width:100%!important;height:100%!important;max-width:none!important;mask-image:none!important;clip-path:url(#hero-shape)!important}
}
@media(max-width:700px){
 .hero .hero-scene{left:0!important;right:auto!important;top:0!important;bottom:auto!important;width:165%!important;height:92.9cqw!important;max-width:none!important;object-fit:cover!important;object-position:left top!important;clip-path:none!important;mask-image:linear-gradient(to bottom,#000 0%,#000 73%,rgba(0,0,0,.94) 80%,transparent 100%)!important;z-index:-3!important}
 .hero::before{background:linear-gradient(155deg,#253a21,#30452b 65%,#253b23)!important}
}
</style>'''
result = html[:m.start()]+new+html[m.end():]
assert result.count('</head>') == 1
result = result.replace('</head>',style+'\n</head>',1)
# Verify that the exact original HTML outside the hero is retained.
rest = result.replace(style+'\n','',1).replace(new,old,1)
assert rest == html
p.write_text(result,encoding="utf-8")
print("GREEN_HERO_INSTALLED_ONLY")

"""Install the approved integrated green scene into the existing homepage only."""
from pathlib import Path
import re, sys

p = Path(sys.argv[1])
html = p.read_text(encoding="utf-8")
marker = 'id="integrated-green-hero-v3"'
style = '''<style id="integrated-green-hero-v3">
/* Preserve the approved photograph and desktop composition exactly. */
.hero .hero-scene{object-fit:cover!important;object-position:center center!important;filter:none!important;pointer-events:none}
.hero .hero-scene-edge{display:none!important}
@media(min-width:701px){
 .hero .hero-scene{inset:0!important;width:100%!important;height:100%!important;max-width:none!important;mask-image:none!important;clip-path:url(#hero-shape)!important}
}
@media(max-width:700px){
 /* Center the original pair by proportional scaling, with no mirrored strip. */
 .hero .hero-scene{left:0!important;right:auto!important;top:-2cqw!important;bottom:auto!important;width:200%!important;height:112.56cqw!important;max-width:none!important;object-fit:cover!important;object-position:left top!important;clip-path:none!important;mask-image:linear-gradient(to bottom,#000 0%,#000 55%,rgba(0,0,0,.92) 64%,rgba(0,0,0,.45) 80%,transparent 93%,transparent 100%)!important;z-index:-3!important}
 /* The existing site's own forest artwork and palette continue under the portrait.
    A low-contrast olive transition connects the garden colors to that artwork. */
 .hero::before{background:linear-gradient(180deg,#2c3e22 0%,#2c3e22 26%,rgba(44,62,34,.50) 49%,rgba(44,62,34,0) 68%),url("assets/forest.png") right center/auto 100% no-repeat,#30452b!important}
}
</style>'''

edge = '<span class="hero-scene-edge" aria-hidden="true"></span>'
if marker in html:
    assert 'scene-integrated-v3.webp' in html and not re.search(r'<img\b[^>]*class="hero-couple\b',html)
    previous = re.search(r'<style id="integrated-green-hero-v3">.*?</style>',html,re.S)
    assert previous, "Previous hero style missing"
    result = html.replace(previous.group(),style,1).replace(edge,'',1)
    # No change outside the exact style and removal of the reflected strip.
    assert result.replace(style,previous.group(),1) == html.replace(edge,'',1)
else:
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
    result = html[:m.start()]+new+html[m.end():]
    assert result.count('</head>') == 1
    result = result.replace('</head>',style+'\n</head>',1)
    assert result.replace(style+'\n','',1).replace(new,old,1) == html
p.write_text(result,encoding="utf-8")
print("GREEN_HERO_MOBILE_NO_REFLECTION_ORIGINAL_FOREST")

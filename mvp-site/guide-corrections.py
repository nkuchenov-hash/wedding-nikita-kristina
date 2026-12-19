"""Apply Kristina's 19 December guide corrections to the staged static page."""
import json,re,html
from pathlib import Path
from urllib.parse import quote

page=Path('_mvp/petersburg-guide.html')
s=page.read_text()
photos=json.loads(Path('mvp-site/guide-corrections-photos.json').read_text())
def replace_once(a,b):
    global s
    assert s.count(a)==1, a[:120]
    s=s.replace(a,b,1)
def card(title):
    hits=[m.group(0) for m in re.finditer(r'<article class="guide-card">.*?</article>',s,re.S) if '<h3>'+title+'</h3>' in m.group(0)]
    assert len(hits)==1, title
    return hits[0]
def link(url, label):
    return '<a href="'+html.escape(url,quote=True)+'" target="_blank" rel="noopener noreferrer">'+html.escape(label)+'</a>'
def photo(key,alt,source,label):
    p=photos[key]
    return '<figure><img src="data:image/webp;base64,'+p['base64']+'" width="'+str(p['width'])+'" height="'+str(p['height'])+'" alt="'+html.escape(alt,quote=True)+'" loading="lazy" decoding="async"><figcaption>'+link(source,'Photo: '+label)+'</figcaption></figure>'
# The old embedded WebP was a flat green rectangle, not the approved river engraving.
old=re.search(r'<img src="data:image/webp;base64,[^"]+" width="760" height="190" alt="Saint Petersburg skyline" loading="lazy" decoding="async">',s)
assert old
replace_once(old.group(0),'<img src="assets/bridge-panorama-v5.png" width="2211" height="396" alt="Illustration of the Neva and Saint Petersburg skyline" decoding="async">')
# Pair up the coffee cards before the list of Bolshecoffee locations.
surf=card('Surf Coffee')
replace_once(surf,'')
bolshe=card('Bolshecoffee Roasters')
replace_once(bolshe,bolshe+surf)
# Remove the duplicate heading above the second pair, not the first coffee heading.
duplicate='</div><h3 class="guide-category">Our favourite coffee spots</h3><div class="guide-grid">'+card('Sibaristica')
replace_once(duplicate,'</div><div class="guide-grid" style="margin-top:26px">'+card('Sibaristica'))
vse=card('Vseklassno Coffee Bar')
replace_once(vse,vse.replace('<article class="guide-card">','<article class="guide-card">'+photo('vse','Interior of Vse Klassno Coffee Bar at Vavilov Loft','https://www.restoclub.ru/spb/place/vse-klassno','Restoclub'),1))
replace_once('<h3 class="guide-category">Coffee, bars and breweries</h3>','<h3 class="guide-category">Bars and breweries</h3>')
fraer_map='https://yandex.ru/maps/?text='+quote('Толстый Фраер Санкт-Петербург')
fraer='<article class="guide-card">'+photo('fraer','Tolstyi Fraer beer restaurant on Vasilyevsky Island','https://eatout.ru/spb/place/set-pivnyih-restoranov-tolstyiy-fraer-id5235650/','EatOut')+'<div class="guide-copy"><h3>Tolstyi Fraer</h3><p>A local chain of old-school beer restaurants with Soviet-era interiors and pub food.</p><p class="guide-links">'+link(fraer_map,'Map')+' / '+link('https://tolstyi-fraer.ru/','Website')+'</p></div></article>'
replace_once(card('Start Coffee'),fraer)
bars=card('Bar streets')
replace_once(bars,bars.replace('<article class="guide-card">','<article class="guide-card">'+photo('nekrasova','View from the pavement into a Saint Petersburg bar, from the Nekrasova Street nightlife guide','https://www.sobaka.ru/bars/news/169562','Sobaka.ru'),1).replace('https://www.travel-frogs.ru/sankt-peterburg/v-pitere-pit-ili-top-5-tusovochnykh-ulits.html','https://www.travel-frogs.ru/v-pitere-pit-ili-top-5-tusovochnykh-ulits/'))
assert s.count('Our favourite coffee spots')==1
assert s.index('<h3>Bolshecoffee Roasters</h3>')<s.index('<h3>Surf Coffee</h3>')<s.index('Eight cafés, one love of coffee')
assert '<h3>Start Coffee</h3>' not in s
page.write_text(s)

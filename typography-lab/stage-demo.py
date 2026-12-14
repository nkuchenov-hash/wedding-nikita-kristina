from pathlib import Path
import zipfile,re,shutil
out=Path('_type-lab')
demo=out/'demo'
demo.mkdir(exist_ok=True)
assets=demo/'assets'
assets.mkdir(exist_ok=True)
# Only explicitly selected public illustrations; no guest HTML, records, or application scripts.
allow={'birch-top-left.png','ladybird.png','sprig.png','couple.png','skyline.png','bridge.png','flowers-left.png','flowers-right.png','day-maryino-reference.png','day-petersburg-reference.png','day-wedding-reference.png','petersburg-white-night-neva.jpg','petersburg-white-night-bridge.jpg','petersburg-summer-garden-alley.jpg','petersburg-summer-garden.jpg','wedding-tablescape-reference.jpg','wedding-flowers-candles-reference.jpg'}
for archive in ['site.zip','edge-fix.zip','botanical-patch.zip','botanical-v4.zip','botanical-v5.zip']:
    p=Path('mvp-site')/archive
    if not p.exists():continue
    with zipfile.ZipFile(p) as z:
        for n in z.namelist():
            name=Path(n).name
            if name in allow and '/assets/' in '/'+n:
                (assets/name).write_bytes(z.read(n))
for p in Path('mvp-site').rglob('*'):
    if p.is_file() and p.name in allow:
        shutil.copyfile(p,assets/p.name)
# Real programme renderer and headings from the repository, without guest records.
js=Path('mvp-site/programme.js').read_text()
# Maps are irrelevant to typography; suppress all external map frame requests.
js=js.replace('frame.src=src.replace(', 'frame.dataset.previewSrc=src.replace(')
(demo/'programme.js').write_text(js)
base=Path('design-system/typography.css').read_text()
(demo/'style.css').write_text(base+'''
:root{--serif:"Cormorant Garamond",Georgia,serif;--w-reading-font:Georgia,serif}
*{box-sizing:border-box}html{background:#f4f1e7;color:#34462b;overflow-x:hidden}
body{margin:0;font:400 20px/1.55 Georgia,serif;background:#f4f1e7;overflow-x:clip}
h1,h2,h3,h4,h5{font-family:var(--serif);font-weight:500;line-height:1.04;margin:0}
button,a{color:inherit}button{font:inherit;cursor:pointer}
.hero{position:relative;text-align:center;padding:64px 24px 48px;background:linear-gradient(145deg,#e4e9d3,#f4f1e7)}
.hero h1{font-size:clamp(54px,7vw,100px);font-style:italic;line-height:1.04}
.hero p{margin:15px 0}.hero .menu{position:absolute;top:15px;left:16px;background:none;border:0}
.hero .mvp-language{position:absolute;top:15px;right:15px}.hero .mvp-language button{border:0;background:none}
.program,.welcome,.rsvp{padding:42px clamp(16px,5vw,76px)}
.program>h2,.welcome h2,.rsvp h2{text-align:center;font-size:clamp(48px,6vw,80px);margin-bottom:28px}
.welcome-text,.rsvp-content{max-width:760px;margin:auto;text-align:center}
.welcome-text p,.rsvp-content p{margin:20px auto}
.days{max-width:1120px;margin:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:20px}
.day{border:1px solid #aeb69f;border-radius:20px;padding:24px;background:#fcfaf2}
.day-copy h3{font-size:36px}.day-copy p{font-size:26px;margin:12px 0}.day-copy small{font-size:18px}
.pd-map iframe{display:none!important}.pd-map{min-height:0!important}
@media(max-width:700px){body{font-size:18px}.days{grid-template-columns:1fr}.day-copy h3{font-size:32px}.day-copy p{font-size:22px}.hero h1{font-size:58px}}
''')
head='''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><meta http-equiv="Content-Security-Policy" content="default-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; frame-src 'none'; connect-src 'none';"><link rel="stylesheet" href="../fonts/fonts.css"><link rel="stylesheet" href="style.css"><script>document.documentElement.lang=new URLSearchParams(location.search).get('lang')==='en'?'en':'ru';</script></head><body>'''
hero='''<section class="hero"><button class="menu" aria-label="Меню">☰</button><div class="mvp-language"><button>RU</button><button>EN</button></div><div class="hero-text"><h1>Никита и Кристина</h1></div></section>'''
(demo/'program.html').write_text(head+hero+'<section class="program"><h2>Программа</h2></section><script>if(document.documentElement.lang==="en"){document.querySelector("h1").textContent="Nikita and Kristina";document.querySelector(".program>h2").textContent="Programme"}</script><script src="programme.js"></script></body></html>')
home=head+hero+'''<section class="welcome"><div class="welcome-text"><h2>Мы женимся!</h2><p>Приглашаем вас провести с нами три дня в Санкт-Петербурге. 20 июня мы отпразднуем нашу свадьбу в Александровском парке.</p></div></section><section class="program"><h2>Программа</h2><div class="days">'''
for date,title,loc in [('17 июня','Регистрация брака','Усадьба Марьино'),('18 июня','Белые ночи','Санкт-Петербург'),('19 июня','Свободный день','Санкт-Петербург'),('20 июня','Торжество','Александровский парк')]:
    home+=f'<article class="day"><div class="day-copy"><h3>{date}</h3><p>{title}</p><small>{loc}</small></div></article>'
home+='''</div></section><section class="rsvp"><div class="rsvp-content"><h2>Анкета гостя</h2><p>Будем рады видеть вас рядом в этот особенный день.</p></div></section></body></html>'''
(demo/'index.html').write_text(home)
p=out/'index.html'
s=p.read_text()
s=s.replace("current.pathname==='/mvp/program.html'","current.pathname.endsWith('/demo/program.html')")
s=s.replace("new URL(state.page==='home'?'/mvp/':'/mvp/program.html',location.origin)","new URL(state.page==='home'?'demo/index.html':'demo/program.html',location.href)")
s=s.replace("u.searchParams.set('guest','lyuba');","")
s=s.replace('на реальных страницах. Для гостей сайт не меняется.','на автономных демонстрационных страницах. Для гостей сайт не меняется.')
assert '/mvp/program.html' not in s
p.write_text(s)
print('STANDALONE_TYPOGRAPHY_DEMO_OK')

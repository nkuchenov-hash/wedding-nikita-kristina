"""Package editor with its own immutable manifest and cache-busted classic script."""
import json,sys,shutil
from pathlib import Path
src=Path(__file__).resolve().parent
out=Path(sys.argv[1])
manifest=Path(sys.argv[2])
revision=sys.argv[3][:12]
out.mkdir(parents=True,exist_ok=True)
data=json.loads(manifest.read_text())
assert len(data['typography'])==9
html=(src/'index.html').read_text()
html=html.replace('href="editor.css"',f'href="editor.{revision}.css"')
html=html.replace('src="editor.js"',f'src="editor.{revision}.js"')
html=html.replace('type="module" src=', 'defer src=')
html=html.replace('</head>','<meta name="wedding-editor-revision" content="'+revision+'"></head>',1)
payload=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')
html=html.replace('</body>','<script type="application/json" id="wedding-registry">'+payload+'</script></body>',1)
for device in ('desktop','mobile'):
    html=html.replace('id="'+device+'" width=', 'id="'+device+'" src="../index.html?lang=ru&amp;typographyPreview=1&amp;v='+revision+'" width=')
(out/'index.html').write_text(html)
for file in ('editor.js','editor.css'):
    shutil.copyfile(src/file,out/file)
    stem,suffix=file.split('.')
    shutil.copyfile(src/file,out/f'{stem}.{revision}.{suffix}')
(out/'version.txt').write_text(revision+'\n')
print('EDITOR_PACKAGED',revision)

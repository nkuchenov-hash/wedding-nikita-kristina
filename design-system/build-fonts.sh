#!/usr/bin/env bash
set -euo pipefail
export WEDDING_FONT_OUTPUT="${1:?font output directory}"
npm install --prefix /tmp/wedding-type-fonts --no-audit --no-fund --no-save --no-package-lock @fontsource/cormorant-garamond @fontsource/eb-garamond @fontsource/lora @fontsource/playfair-display @fontsource/literata @fontsource/pt-serif @fontsource/source-serif-4 @fontsource/manrope @fontsource/great-vibes puppeteer-core@24
python3 - <<'PY'
from pathlib import Path
import shutil,re,os
src=Path('/tmp/wedding-type-fonts/node_modules/@fontsource')
out=Path(os.environ['WEDDING_FONT_OUTPUT'])
out.mkdir(parents=True,exist_ok=True)
css=[]
for name in ['cormorant-garamond','eb-garamond','lora','playfair-display','literata','pt-serif','source-serif-4','manrope','great-vibes']:
    package=src/name
    target=out/name
    target.mkdir(exist_ok=True)
    for f in package.glob('*.css'):
        if not re.fullmatch(r'(?:latin|cyrillic|cyrillic-ext)-(?:300|400|500|600|700)(?:-italic)?',f.stem): continue
        content=f.read_text()
        for rel in set(re.findall(r'url\(["\']?(\./files/[^)"\']+)',content)):
            dest=target/rel
            dest.parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(package/rel,dest)
        css.append(content.replace('./files/',name+'/files/'))
    for license in package.glob('LICENSE*'): shutil.copyfile(license,target/license.name)
    assert list(target.rglob('*cyrillic*woff2')),name+' missing Cyrillic'
(out/'fonts.css').write_text('\n'.join(css))
PY


#!/usr/bin/env bash
# Every Pages publisher must carry the same editor, fonts and samples.
set -euo pipefail
rm -rf _type-lab
mkdir -p _type-lab/fonts
cp typography-lab/index.html _type-lab/index.html
npm install --prefix /tmp/wedding-type-fonts --no-audit --no-fund --no-save --no-package-lock @fontsource/cormorant-garamond @fontsource/eb-garamond @fontsource/lora @fontsource/playfair-display @fontsource/literata @fontsource/pt-serif @fontsource/source-serif-4 @fontsource/manrope puppeteer-core@24
python3 - <<'PY'
from pathlib import Path
import shutil,re
src=Path('/tmp/wedding-type-fonts/node_modules/@fontsource')
out=Path('_type-lab/fonts')
css=[]
for name in ['cormorant-garamond','eb-garamond','lora','playfair-display','literata','pt-serif','source-serif-4','manrope']:
    package=src/name
    target=out/name
    target.mkdir()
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

set -euo pipefail
cp design-system/typography.css _type-lab/typography.css
python3 typography-lab/stage-demo.py
rm -rf _pages/typography-lab
cp -a _type-lab _pages/typography-lab
printf '%s\n' "${GITHUB_SHA:0:12}" > _pages/typography-lab/version.txt

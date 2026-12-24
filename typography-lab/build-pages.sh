#!/usr/bin/env bash
# Every Pages publisher must carry the same editor, fonts and samples.
set -euo pipefail
rm -rf _type-lab
mkdir -p _type-lab/fonts
cp typography-lab/index.html _type-lab/index.html
# Preserve the standalone workshop without replacing the existing shared editor.
cp typography-lab/wedding-typography-workshop.html _type-lab/wedding-typography-workshop.html
cmp typography-lab/wedding-typography-workshop.html _type-lab/wedding-typography-workshop.html
bash design-system/build-fonts.sh _type-lab/fonts

set -euo pipefail
cp design-system/typography.css _type-lab/typography.css
python3 typography-lab/stage-demo.py
rm -rf _pages/typography-lab
cp -a _type-lab _pages/typography-lab
printf '%s\n' "${GITHUB_SHA:0:12}" > _pages/typography-lab/version.txt

# Confirm the exact source is present in the final Pages artifact.
cmp typography-lab/wedding-typography-workshop.html _pages/typography-lab/wedding-typography-workshop.html

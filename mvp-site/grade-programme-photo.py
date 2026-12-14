"""Non-generative, per-photo editorial colour correction. No pixels synthesized."""
import colorsys
import subprocess
import sys
from pathlib import Path

converter, source, target, day, credit = sys.argv[1:]
# Tone curve, shadow floor, blue softening, warmth, foliage hue correction.
settings = {
    '17': (.86, .018, .78, .075, -.027),
    '18': (.78, .016, .72, .042, -.008),
    '20': (.90, .011, .83, .029, -.015),
}
power, floor, blue_sat, warmth, green_shift = settings[day]
w,h=map(int,subprocess.check_output([converter,source,'-format','%w %h','info:'],text=True).split())
raw=subprocess.check_output([converter,source,'-colorspace','sRGB','-depth','8','rgb:-'])
assert len(raw)==w*h*3
result=bytearray(len(raw))
def clamp(x): return max(0.,min(1.,x))
for i in range(0,len(raw),3):
    r,g,b=(raw[i]/255,raw[i+1]/255,raw[i+2]/255)
    hue,light,sat=colorsys.rgb_to_hls(r,g,b)
    # Continuous local tone curve: opens shadows while retaining highlight detail.
    mid=4*light*(1-light)
    l=floor+(1-floor)*(light**power)
    if .50<hue<.76 and sat>.10:
        strength=min(1.,sat*2.5)*max(0.,1-abs(hue-.61)/.15)
        sat*=1+(blue_sat-1)*strength
        if day=='17':
            l+=.04*strength*(1-l)
            hue-=.018*strength
        if day=='18':
            l+=.070*strength*(1-l)
    elif .18<hue<.46 and sat>.12:
        strength=min(1.,sat*2.2)*max(0.,1-abs(hue-.30)/.18)
        hue+=green_shift*strength
        sat*=1-(.20 if day=='17' else .10)*strength
    elif .025<hue<.17:
        sat*=1-(.24 if day=='18' else .07)*mid
    r,g,b=colorsys.hls_to_rgb(hue%1,clamp(l),clamp(sat))
    # Warm mids and creamy highlights; protect true blues and white details.
    neutral=1-.60*sat if .50<hue<.76 else 1.
    amount=warmth*(.28+.72*mid)*neutral
    r+=amount*(1-r)
    g+=amount*.20*(1-g)
    b-=amount*.68*b
    result[i:i+3]=bytes(round(255*clamp(x)) for x in (r,g,b))
subprocess.run([converter,'-size',f'{w}x{h}','-depth','8','rgb:-','-set','colorspace','sRGB','-strip','-set','comment',credit,'-sampling-factor','4:4:4','-quality','94',target],input=result,check=True)

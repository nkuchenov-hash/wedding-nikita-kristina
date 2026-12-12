from pathlib import Path
p=Path('_mvp/index.html')
s=p.read_text()
small='<img class="welcome-small-left ornament" src="assets/welcome-small-left.png" alt="">'
berry='<img class="welcome-berry ornament" src="assets/strawberry.png" alt="">'
assert s.count(small)==1 and s.count(berry)==1
s=s.replace(small,'').replace(berry,'')
anchor='alt="Иллюстрация петербургской набережной"></figure></div>'
assert s.count(anchor)==1
s=s.replace(anchor,anchor.replace('</figure></div>','</figure>'+berry+'</div>'))
p.write_text(s)
css=Path('_mvp/style.css')
css.write_text(css.read_text()+'\n'+Path('mvp-site/welcome-spacing.css').read_text())

# Improve only the actual approved raster asset. No external dependencies.
from shutil import copyfile
import struct, zlib, math
qa=Path('_mvp-qa')
qa.mkdir(exist_ok=True)
asset=Path('_mvp/assets/skyline.png')
copyfile(asset,qa/'original-skyline.png')
raw=asset.read_bytes()
assert raw[:8]==b'\x89PNG\r\n\x1a\n'
pos=8
parts=[]
while pos<len(raw):
    n=struct.unpack_from('>I',raw,pos)[0]
    t=raw[pos+4:pos+8]
    data=raw[pos+8:pos+8+n]
    if t==b'IHDR':
        w,h,d,c,_,_,interlace=struct.unpack('>IIBBBBB',data)
        assert (d,c,interlace)==(8,6,0)
    if t==b'IDAT': parts.append(data)
    pos+=n+12
scan=zlib.decompress(b''.join(parts))
stride=w*4
rows=[]
prev=bytearray(stride)
def paeth(a,b,c):
    p=a+b-c
    pa,pb,pc=abs(p-a),abs(p-b),abs(p-c)
    return a if pa<=pb and pa<=pc else b if pb<=pc else c
for y in range(h):
    offset=y*(stride+1)
    mode=scan[offset]
    row=bytearray(scan[offset+1:offset+1+stride])
    for i in range(stride):
        a=row[i-4] if i>=4 else 0
        b=prev[i]
        c=prev[i-4] if i>=4 else 0
        if mode:
            v=a if mode==1 else b if mode==2 else (a+b)//2 if mode==3 else paeth(a,b,c)
            row[i]=(row[i]+v)&255
    rows.append(row)
    prev=row
# Lanczos-3 resampling in premultiplied alpha prevents dark borders.
scale=3
W,H=w*scale,h*scale
def sinc(x):
    return math.sin(math.pi*x)/(math.pi*x) if x else 1.
def weights(size):
    result=[]
    for i in range(size*scale):
        u=(i+.5)/scale-.5
        start=math.floor(u)-2
        pairs=[(max(0,min(size-1,j)),sinc(u-j)*sinc((u-j)/3)) for j in range(start,start+6)]
        den=sum(v for _,v in pairs)
        result.append([(j,v/den) for j,v in pairs])
    return result
xw,yw=weights(w),weights(h)
# Interpolate the transparent layer as four premultiplied channels.
horizontal=[]
for row in rows:
    pre=[(row[i]*row[i+3]/255,row[i+1]*row[i+3]/255,row[i+2]*row[i+3]/255,row[i+3]) for i in range(0,stride,4)]
    rr=[]
    for ww in xw:
        rr.append(tuple(sum(pre[j][k]*v for j,v in ww) for k in range(4)))
    horizontal.append(rr)
out=[]
for ww in yw:
    rr=[]
    for x in range(W):
        rr.append(tuple(sum(horizontal[j][x][k]*v for j,v in ww) for k in range(4)))
    out.append(rr)
def clip(v): return max(0,min(255,round(v)))
# Mild, bounded local sharpening of the actual ink edge, not new artwork.
# Preserve original colors and avoid halos by clamping to adjacent extrema.
encoded_rows=bytearray()
for y in range(H):
    encoded_rows.append(0)
    for x in range(W):
        r,g,b,a=out[y][x]
        neighbors=(out[max(0,y-1)][x][3],out[min(H-1,y+1)][x][3],out[y][max(0,x-1)][3],out[y][min(W-1,x+1)][3])
        mean=sum(neighbors)/4
        sharpened=max(min(a,*neighbors),min(max(a,*neighbors),a+.7*(a-mean)))
        # The extrema constraint above preserves the existing alpha silhouette;
        # enhance ink edge slope using the original local variation.
        variation=max(neighbors)-min(neighbors)
        if variation>5 and 12<a<243:
            sharpened=a+max(-7,min(7,(a-mean)*.65))
        if a<=.5:
            encoded_rows.extend((0,0,0,0))
        else:
            encoded_rows.extend((clip(r*255/a),clip(g*255/a),clip(b*255/a),clip(sharpened)))
def chunk(t,b):
    return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b)&0xffffffff)
encoded=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('>IIBBBBB',W,H,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(encoded_rows,7))+chunk(b'IEND',b'')
assert (W,H)==(w*3,h*3) and encoded!=raw
asset.write_bytes(encoded)
copyfile(asset,qa/'refined-skyline.png')
print('ORIGINAL_ART_RESAMPLED',w,h,'->',W,H,'bytes',len(raw),'->',len(encoded))


# Remove all old ornaments from the welcome block only; retain photo masks and divider.
import re
html=p.read_text()
start=re.search(r'<section\b[^>]*class="[^"]*\bwelcome\b[^"]*"[^>]*>',html)
assert start
end=html.index('</section>',start.end())
section=html[start.end():end]
section,count=re.subn(r'<img\b(?=[^>]*class="[^"]*\b(?:ornament|welcome-botanical)\b)[^>]*>', '',section)
assert count>=3, count
p.write_text(html[:start.end()]+section+html[end:])

# Approved V11: exact raster layers, original MVP card markup and paths.
names=('left-botanical','upper-white-blossoms','strawberry','foreground-hydrangea')
for name in names:
    src=Path('mvp-site/welcome-v11')/(name+'.png')
    b=src.read_bytes()
    assert b[:8]==b'\x89PNG\r\n\x1a\n' and b[25] in (4,6),name
    copyfile(src,Path('_mvp/assets')/('welcome-v11-'+name+'.png'))
html=p.read_text()
start=re.search(r'<section\b[^>]*class="[^"]*\bwelcome\b[^"]*"[^>]*>',html)
end=html.index('</section>',start.end())
section=html[start.end():end]
cards=list(re.finditer(r'<div class="photo-shell">\s*<figure class="photo-frame frame-(estate|city)">.*?</figure>\s*</div>',section,re.S))
assert len(cards)==2, 'Original card markup not found'
cardmap={m.group(1):m.group(0) for m in cards}
def plant(name):
    return '<img class="welcome-botanical plant-'+name+'" src="assets/welcome-v11-'+name+'.png" alt="" aria-hidden="true">'
def card(name,label):
    return '<div class="welcome-card welcome-card-'+name+'" role="button" tabindex="0" aria-label="Открыть фотографию: '+label+'">'+cardmap[name]+'</div>'
collage='<div class="welcome-collage">'+plant('left-botanical')+plant('upper-white-blossoms')+card('estate','Марьино')+card('city','Санкт-Петербург')+'<div class="welcome-lower-group">'+plant('strawberry')+plant('foreground-hydrangea')+'</div></div>'
for i,m in reversed(list(enumerate(cards))):
    section=section[:m.start()]+(collage if i==0 else '')+section[m.end():]
p.write_text(html[:start.end()]+section+html[end:])
script=Path('_mvp/script.js')
script.write_text(script.read_text()+'\n'+Path('mvp-site/welcome-v11/interaction.js').read_text())


# V17: use the exact, newly generated, independently composed sunny photos.
# These are creative retouchings of the places, not documentary photographs.
from hashlib import sha256
from html import escape
import shutil, subprocess
convert=shutil.which('magick') or shutil.which('convert')
assert convert
photos={
    'estate': ('welcome-estate-generated-v17.jpg','1122x1402','0722be2764dabef9ae0002672f4072a7c660e9faaec85c0e74916d4c605cb9d8','Усадьба Марьино — художественная визуализация'),
    'city': ('welcome-city-generated-v17.jpg','1337x1176','0fc6e05eb4ba739586e2f02a67e23490aa0b275be11611dce5e5474e6f9eed1a','Санкт-Петербург, Мойка и Исаакиевский собор — художественная визуализация')
}
html=p.read_text()
for kind,(name,dimensions,digest,alt) in photos.items():
    source=Path('mvp-site/welcome-v17')/name
    target=Path('_mvp/assets')/name
    assert sha256(source.read_bytes()).hexdigest()==digest, kind
    size=subprocess.check_output([convert,str(source),'-format','%wx%h','info:']).decode().strip()
    assert size==dimensions,(kind,size)
    copyfile(source,target)
    pattern=r'(<figure class="photo-frame frame-'+kind+r'">.*?)(<img\b[^>]*>)(.*?</figure>)'
    def replace_photo(m):
        img,n=re.subn(r'\bsrc="[^"]*"','src="assets/'+name+'"',m.group(2),count=1)
        assert n==1
        img=re.sub(r'\s(?:srcset|sizes|alt|style|width|height|data-photo-(?:credit|source|license|license-url|generated))="[^"]*"','',img)
        img=img.rstrip('>').rstrip('/')+' alt="'+escape(alt,quote=True)+'" style="object-position:50% 50%;filter:none!important;" data-photo-generated="true">'
        return m.group(1)+img+m.group(3)
    html,n=re.subn(pattern,replace_photo,html,count=1,flags=re.S)
    assert n==1,kind
    print('WELCOME_V17_GENERATED_PHOTO',kind,size,digest)
p.write_text(html)
js=script.read_text()
anchor='figure.append(image,caption);'
assert js.count(anchor)==1
js=js.replace(anchor,"if(source.dataset.photoGenerated){const note=document.createElement('small');note.style.cssText='display:block;margin-top:5px;font-size:12px';note.textContent='Художественная визуализация';caption.append(note);}\n  "+anchor)
script.write_text(js)

# V20: preserve the two original distinct branches, reconstruct only clipped
# silhouette tips. No rectangular fade: each boundary run is extended separately.
import math
def smoothstep(v):
    v=max(0.,min(1.,v))
    return v*v*(3.-2.*v)

def complete_shadow_edges(raw,w,h,W,H):
    # Keep every original alpha pixel. Complete clipped tips with individually
    # curved, tapered extensions following the local direction of the silhouette.
    ox,oy=(W-w)//2,(H-h)//2
    alpha=bytearray(W*H)
    for y in range(h):
        alpha[(oy+y)*W+ox:(oy+y)*W+ox+w]=raw[y*w:(y+1)*w]
    def repair(horizontal,reverse):
        n,d=(w,h) if horizontal else (h,w)
        def sample(t,k):
            k=d-1-k if reverse else k
            return raw[k*w+t] if horizontal else raw[t*w+k]
        t=0
        while t<n:
            if sample(t,0)<4:
                t+=1
                continue
            lo=t
            while t<n and sample(t,0)>=4: t+=1
            hi=t-1
            span=hi-lo+1
            mid=(lo+hi)/2
            # Infer tip lean from the immediately adjacent inner contour.
            inner=min(5,d-1)
            candidates=[q for q in range(max(0,lo-6),min(n,hi+7)) if sample(q,inner)>=4]
            lean=max(-.75,min(.75,(mid-(sum(candidates)/len(candidates) if candidates else mid))/max(1,inner)))
            margin=(oy if horizontal else ox)-12
            depth=min(margin,max(3,round(span*.65)))
            if depth<1: continue
            for k in range(1,depth+1):
                f=k/(depth+1)
                shrink=math.sqrt(max(0,1-f*f))
                center=mid+lean*k
                radius=(span/2)*shrink
                for q in range(math.floor(center-radius-1),math.ceil(center+radius+1)+1):
                    if abs(q-center)>radius+.5: continue
                    src=max(lo,min(hi,round(mid+(q-center)/max(shrink,.01))))
                    value=round(sample(src,0)*min(1,max(0,radius+.5-abs(q-center))))
                    if horizontal:
                        x=ox+q
                        y=oy+h-1+k if reverse else oy-k
                    else:
                        x=ox+w-1+k if reverse else ox-k
                        y=oy+q
                    if 12<=x<W-12 and 12<=y<H-12:
                        j=y*W+x
                        alpha[j]=max(alpha[j],value)
    for horizontal in (True,False):
        for reverse in (False,True): repair(horizontal,reverse)
    return alpha

# A single botanical branch: one continuous stem, alternating leaves and
# sparse lateral twigs. No crop, duplicated branch, or artificial edge caps.
def single_birch_shadow():
    stem='<path d="M602 210 C545 205 505 186 456 195 S370 226 322 211 S236 171 189 181 S116 211 66 192" fill="none" stroke="#000" stroke-width="4.4" stroke-linecap="round"/>'
    twigs=[
        ('M539 201 Q523 155 490 132',[(490,132,-135,45,24),(515,161,-70,43,23)]),
        ('M488 195 Q475 232 447 258',[(447,258,132,44,24),(468,230,58,40,22)]),
        ('M425 204 Q411 163 380 138',[(380,138,-140,46,24),(402,164,-73,42,22)]),
        ('M372 218 Q345 248 311 266',[(311,266,145,47,24),(344,245,65,41,23)]),
        ('M309 206 Q291 163 263 147',[(263,147,-130,43,23),(287,176,-75,38,21)]),
        ('M239 181 Q215 216 185 231',[(185,231,142,40,22),(214,206,62,35,19)]),
        ('M177 184 Q162 152 134 143',[(134,143,-144,39,20)]),
        ('M122 197 Q103 228 80 239',[(80,239,142,33,18)]),
    ]
    def leaf(x,y,angle,length,width):
        # Tapered birch-like leaf with a subtly irregular serrated outline.
        L=length; W=width
        outline='M0 0 Q '+str(.13*L)+' '+str(-.27*W)+' '+str(.26*L)+' '+str(-.41*W)
        for t,v in [(0.34,-.48),(.39,-.40),(.46,-.50),(.51,-.39),(.58,-.43),(.63,-.31),(.72,-.34),(.78,-.21),(.86,-.20),(1,0),(.86,.19),(.78,.20),(.72,.31),(.63,.29),(.58,.42),(.51,.37),(.46,.48),(.39,.39),(.34,.44)]:
            outline+=' L %.2f %.2f'%(t*L,v*W)
        outline+=' Q %.2f %.2f 0 0 Z'%(.12*L,.23*W)
        return '<path d="'+outline+'" transform="translate(%s %s) rotate(%s)" fill="#000"/>'%(x,y,angle)
    svg=['<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">',stem]
    for path,leaves in twigs:
        svg.append('<path d="'+path+'" stroke="#000" stroke-width="2.1" stroke-linecap="round" fill="none"/>')
        for args in leaves: svg.append(leaf(*args))
    svg.append(leaf(66,192,188,42,23))
    svg.append('</svg>')
    png=subprocess.check_output(['rsvg-convert','--format=png'],input=''.join(svg).encode())
    return subprocess.check_output([convert,'png:-','-alpha','extract','-depth','8','gray:-'],input=png)

for source,kind,flip in [('birch-top-left','upper',True),('birch-right','lower',False)]:
    source_file=Path('_mvp/assets')/(source+'.png')
    W,H=640,420
    if kind=='upper':
        restored=single_birch_shadow()
        assert len(restored)==W*H and max(restored)>200
    else:
        args=[convert,str(source_file),'-trim','+repage','-resize','592x344']
        w,h=map(int,subprocess.check_output(args+['-format','%w %h','info:']).split())
        raw=subprocess.check_output(args+['-alpha','extract','-depth','8','gray:-'])
        assert len(raw)==w*h and w<=592 and h<=344
        restored=complete_shadow_edges(raw,w,h,W,H)
    rgba=bytearray(W*H*4)
    rgba[3::4]=restored
    parts=[bytearray(W*H*4) for i in range(3)]
    for y in range(H):
        v=y/(H-1)
        for x in range(W):
            u=x/(W-1);j=(y*W+x)*4
            alpha=rgba[j+3]/255.
            # Do not attenuate the leaf silhouettes by any rectangular mask.
            # The transparent padded raster protects the soft shadow edges.
            root=smoothstep((u-.36)/.49)
            upper=1-smoothstep((v-.34)/.35)
            weights=[root,(1-root)*upper,(1-root)*(1-upper)]
            for k,w in enumerate(weights):
                parts[k][j:j+4]=bytes((79,82,51,round(255*alpha*w)))
            assert abs(sum(part[j+3] for part in parts)-rgba[j+3])<=2
    for k,raw in enumerate(parts):
        dest=Path('_mvp/assets')/f'welcome-shadow-{kind}-{k}-v21.png'
        subprocess.run([convert,'-size',f'{W}x{H}','-depth','8','rgba:-','-channel','A','-blur','0x2.6','+channel','-strip','PNG32:'+str(dest)],input=raw,check=True)
        assert dest.read_bytes()[:8]==b'\x89PNG\r\n\x1a\n'
        assert dest.stat().st_size<400000
        # All texture borders must be transparent, including the branch root.
        edge_alpha=subprocess.check_output([convert,str(dest),'-alpha','extract','-depth','8','gray:-'])
        assert max(edge_alpha[:W]+edge_alpha[-W:]+edge_alpha[::W]+edge_alpha[W-1::W])<=2, dest
script.write_text(script.read_text()+'\n'+"\n// Visibility only: no requestAnimationFrame, no animation-related JS.\n(()=>{\n const section=document.querySelector('.welcome');\n if(!section||section.querySelector('.welcome-shadow-layer'))return;\n const layer=document.createElement('div');layer.className='welcome-shadow-layer';layer.setAttribute('aria-hidden','true');\n for(const kind of ['upper','lower']){\n  const branch=document.createElement('div');branch.className='welcome-shadow-branch welcome-shadow-'+kind;\n  for(let i=0;i<3;i++){const img=document.createElement('img');img.className='welcome-shadow-piece';img.alt='';img.decoding='async';img.src='assets/welcome-shadow-'+kind+'-'+i+'-v21.png';img.draggable=false;branch.append(img)}\n  layer.append(branch);\n }\n section.prepend(layer);\n function align(){const r=section.getBoundingClientRect();layer.style.setProperty('--shadow-left',(-r.left)+'px');layer.style.setProperty('--shadow-width',document.documentElement.clientWidth+'px')}\n align();window.addEventListener('resize',align,{passive:true});\n if('ResizeObserver'in window)new ResizeObserver(align).observe(section);\n let visible=true;\n function sync(){layer.classList.toggle('is-visible',visible&&!document.hidden)}\n document.addEventListener('visibilitychange',sync);\n if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync()},{rootMargin:'0px'}).observe(section);\n sync();\n})();\n")

# Approved panorama replacement, 2026-11-26. Preserve the exact previous
# published skyline as a standalone rollback asset. No markup/CSS changes.
from hashlib import sha256
current_skyline=Path('_mvp/assets/skyline.png')
previous_skyline=Path('_mvp/assets/skyline-previous.png')
approved_skyline=Path('mvp-site/hero-panorama-approved-20261126.png')
expected='abee759cddcb265efefb00f1533428f56a318cf53567e8a9328a189583b2c72c'
assert sha256(approved_skyline.read_bytes()).hexdigest()==expected
assert approved_skyline.read_bytes()[25]==6
copyfile(current_skyline,previous_skyline)
copyfile(approved_skyline,current_skyline)
assert sha256(current_skyline.read_bytes()).hexdigest()==expected
assert current_skyline.read_bytes()!=previous_skyline.read_bytes()
print('HERO_PANORAMA_APPROVED',expected,'PREVIOUS_BACKUP',sha256(previous_skyline.read_bytes()).hexdigest())

# Mobile-only hero wording and restrained wave; retain the desktop shape and wording.
html=p.read_text()
shape=re.search(r'<clipPath\b[^>]*\bid=["\']hero-shape["\']',html)
assert shape, 'Original hero shape missing'
mobile_shape='<clipPath id="hero-mobile-shape" clipPathUnits="objectBoundingBox"><path d="M0 0H1V.964C.91 .946 .85 .962 .73 .979C.55 .998 .45 .989 .34 .982C.19 .965 .10 .96 0 .976Z"/></clipPath>'
html=html[:shape.start()]+mobile_shape+html[shape.start():]
def mobile_place(m):
    original=m.group(2)
    assert 'марьино' in original.lower() and 'санкт-петербург' in original.lower(),original
    return m.group(1)+'<span class="hero-place-desktop">'+original+'</span><span class="hero-place-mobile">Санкт-Петербург</span>'+m.group(3)
html,n=re.subn(r'(<(?:p|div|span)\b[^>]*class="[^"]*\bhero-place\b[^"]*"[^>]*>)([^<]*)(</(?:p|div|span)>)',mobile_place,html,count=1,flags=re.I)
assert n==1, 'Hero location label missing'
p.write_text(html)

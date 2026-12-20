import sys, glob
from PIL import Image, ImageFilter
raw = sorted(glob.glob('raw/r*.jpg'))
# source time = 6.0 + i/30 ; cx keys in source px (1920 wide), crop width 608
P = [(6.0,900),(8.0,880),(9.2,830),(10.6,860),(11.8,1040),(14.0,1080),(16.5,1140),(19.0,1180),(23.0,1200)]
def lerp(t):
    if t<=P[0][0]: return P[0][1]
    for (t0,a),(t1,b) in zip(P,P[1:]):
        if t0<=t<=t1:
            f=(t-t0)/(t1-t0); f=f*f*(3-2*f); return a+(b-a)*f
    return P[-1][1]
for i,p in enumerate(raw):
    t=6.0+i/30
    im=Image.open(p).convert('RGB'); cx=lerp(t); cw=608
    im=im.resize((1080,1920),box=(cx-cw/2,0,cx+cw/2,1080),resample=Image.LANCZOS)
    im=im.filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2))
    im.save(f'vf/v{i:05d}.jpg',quality=88)
print('done',len(raw))

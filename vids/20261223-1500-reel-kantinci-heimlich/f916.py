import sys, glob
from PIL import Image, ImageFilter, ImageDraw
raw = sorted(glob.glob('raw/r*.jpg'))
T0 = 5.45  # source time = T0 + i/30 ; cx keys in source px (1920 wide), crop width 608
P = [(5.4,1616),(5.86,1616),(5.95,1350),(9.0,1400),(11.0,1500),(14.0,1470),(16.38,1540),(16.42,740),(18.0,700),(18.8,430),(22.5,470)]
# blur boxes (source px): agency logo + location chip always; child's head on keyframes
STATIC = [((1590,140,1750,290), 0, 99), ((1580,10,1920,130), 0, 5.9), ((0,20,420,140), 16.4, 99)]
KID_A = [(2.2,1680,520,125),(2.4,1675,540,125),(3.5,1641,652,125),(5.0,1720,560,125),(5.87,1720,560,125)]
KID = [  # (t, cx, cy, r) source px, read off a gridded crop sheet
  (12.3,1551,427,115),(12.6,1551,427,115),(12.9,1520,484,115),(13.2,1391,587,125),(13.5,1415,515,125),(13.8,1435,439,120),
  (14.1,1450,428,120),(14.4,1471,467,135),(14.7,1440,507,140),(15.0,1452,587,140),(15.3,1425,600,140),(15.6,1330,630,130),
  (15.9,1315,765,130),(16.38,1315,765,130),
  (16.42,616,945,120),(16.5,616,945,120),(16.8,694,810,120),(17.1,760,810,120),(17.4,792,742,120),(17.7,746,675,120),
  (18.0,655,574,120),(18.3,564,517,120),(18.6,540,460,120),(19.0,500,500,120),(19.4,410,520,120),(19.8,440,540,120),(20.4,420,560,120),(21.0,460,580,120),(21.6,460,600,120),(22.3,500,620,120),(22.5,500,620,120)]
def lerp(t, K):
    if t<=K[0][0]: return K[0][1:]
    for a,b in zip(K,K[1:]):
        if a[0]<=t<=b[0]:
            f=(t-a[0])/(b[0]-a[0]); f=f*f*(3-2*f)
            return tuple(x+(y-x)*f for x,y in zip(a[1:],b[1:]))
    return K[-1][1:]
def cx_at(t): return lerp(t,[(a,b) for a,b in P])[0]
def blur_box(im, box, rad=18):
    box=tuple(int(v) for v in box); reg=im.crop(box).filter(ImageFilter.GaussianBlur(rad)); im.paste(reg, box[:2])
def blur_circle(im, cx, cy, r):
    box=(int(max(0,cx-r)),int(max(0,cy-r)),int(min(1920,cx+r)),int(min(1080,cy+r)))
    reg=im.crop(box); bl=reg.resize((max(1,reg.width//14),max(1,reg.height//14))).resize(reg.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(10))
    m=Image.new('L',reg.size,0); ImageDraw.Draw(m).ellipse((cx-r-box[0],cy-r-box[1],cx+r-box[0],cy+r-box[1]),fill=255); m=m.filter(ImageFilter.GaussianBlur(12))
    reg.paste(bl,(0,0),m); im.paste(reg,box[:2])
for i,p in enumerate(raw):
    t=T0+i/30
    im=Image.open(p).convert('RGB')
    for box,a,b in STATIC:
        if a<=t<=b: blur_box(im, box)
    for K in (KID_A, KID):
        if K[0][0]<=t<=K[-1][0]:
            cx_,cy_,r_=lerp(t,K); blur_circle(im,cx_,cy_,r_)
    cx=min(max(cx_at(t),304),1616); cw=608
    im=im.resize((1080,1920),box=(cx-cw/2,0,cx+cw/2,1080),resample=Image.LANCZOS)
    im=im.filter(ImageFilter.UnsharpMask(radius=2,percent=60,threshold=2))
    im.save(f'vf/v{i:05d}.jpg',quality=88)
print('done',len(raw))

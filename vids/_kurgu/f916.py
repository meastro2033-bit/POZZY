# 9:16 kesim şablonu: raw/r*.jpg (1920x1080 kaynak) → vf/v*.jpg (1080x1920)
# T0 = kaynakta klibin başladığı sn (tek parça; parçalı kurguda tmap.json kullanılır). Bütün zamanlar KAYNAK saniyesi, x/y KAYNAK pikseli.
import glob, json, os
from PIL import Image, ImageFilter, ImageDraw
raw = sorted(glob.glob('raw/r*.jpg'))
TMAP = json.load(open('tmap.json')) if os.path.exists('tmap.json') else None   # parçalı kurguda her karenin kaynak saniyesi (video.js yazar)
T0 = 0.0
CW = 608                       # 1080 yükseklikte 9:16 kesim genişliği
P = [(0.0, 960), (99, 960)]    # (t, kesim merkezi cx): aksiyonu takip et
STATIC = []                    # [((x0,y0,x1,y1), t_bas, t_bit)] ajans logosu, yer chip'i, plaka → kutu bulanıklığı
FACES = []                     # her yüz için ayrı liste: [[(t,cx,cy,r), ...], ...] (izinsiz çocuk yüzü vb.) → piksel+blur daire
if os.path.exists('f916.json'):   # video.js q.f916'dan yazar
    J = json.load(open('f916.json')); T0 = J.get('T0', T0); CW = J.get('CW', CW)
    P = [tuple(x) for x in J.get('P', P)]; STATIC = [(tuple(e[0]), e[1], e[2]) + tuple(e[3:]) for e in J.get('STATIC', STATIC)]
    FACES = [[tuple(k) for k in K] for K in J.get('FACES', FACES)]
    BOX = J.get('BOX')   # dikey/çerçeveli kaynak: kullanılacak iç alan [x0,y0,x1,y1] (yükseklik bunun yüksekliği, CW = yükseklik*9/16)
else: BOX = None
def lerp(t, K):
    if t <= K[0][0]: return K[0][1:]
    for a, b in zip(K, K[1:]):
        if a[0] <= t <= b[0]:
            f = (t - a[0]) / (b[0] - a[0]); f = f * f * (3 - 2 * f)
            return tuple(x + (y - x) * f for x, y in zip(a[1:], b[1:]))
    return K[-1][1:]
def blur_box(im, box, rad=18):
    box = tuple(int(v) for v in box); reg = im.crop(box).filter(ImageFilter.GaussianBlur(rad)); im.paste(reg, box[:2])
def blur_circle(im, cx, cy, r):
    box = (int(max(0, cx - r)), int(max(0, cy - r)), int(min(im.width, cx + r)), int(min(im.height, cy + r)))
    reg = im.crop(box); bl = reg.resize((max(1, reg.width // 14), max(1, reg.height // 14))).resize(reg.size, Image.BILINEAR).filter(ImageFilter.GaussianBlur(10))
    m = Image.new('L', reg.size, 0); ImageDraw.Draw(m).ellipse((cx - r - box[0], cy - r - box[1], cx + r - box[0], cy + r - box[1]), fill=255); m = m.filter(ImageFilter.GaussianBlur(12))
    reg.paste(bl, (0, 0), m); im.paste(reg, box[:2])
for i, p in enumerate(raw):
    t = TMAP[i] if TMAP else T0 + i / 30
    im = Image.open(p).convert('RGB')
    for box, a, b, *mode in STATIC:
        if a <= t <= b:
            if mode and mode[0] == 'up':   # üstteki zemini kopyala (ör. sitenin 'paylaş' düğmesi karda)
                h = box[3] - box[1]; im.paste(im.crop((box[0], box[1] - h, box[2], box[1])), box[:2]); blur_box(im, box, 6)
            else: blur_box(im, box)
    for K in FACES:
        if K and K[0][0] <= t <= K[-1][0]:
            cx_, cy_, r_ = lerp(t, K); blur_circle(im, cx_, cy_, r_)
    bx0, by0, bx1, by1 = BOX if BOX else (0, 0, im.width, im.height)
    cx = min(max(lerp(t, P)[0], bx0 + CW / 2), bx1 - CW / 2)
    im = im.resize((1080, 1920), box=(cx - CW / 2, by0, cx + CW / 2, by1), resample=Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=60, threshold=2))
    im.save(f'vf/v{i:05d}.jpg', quality=88)
print('done', len(raw))

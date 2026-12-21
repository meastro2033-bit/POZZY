# Manolo reel: kaynak zaten 9:16. 0–A sn normal hız, sonra sarılma anı ağır çekim tekrar (60 fps kaynaktan).
import glob, os, subprocess
from PIL import Image, ImageFilter
HQ = "https://scontent-iad3-2.cdninstagram.com/o1/v/t2/f2/m367/AQM-NVOn7A_6OmF7ZSYyBVJLGSWA53bp3l0cR4xAHHs1y-cTLb4dBKC88r3LLB4nKd7eosrG77Eug1PewiHPYbafnhKdBvc5ijT5JUA.mp4?_nc_cat=109&_nc_sid=9ca052&_nc_ht=scontent-iad3-2.cdninstagram.com&_nc_ohc=agfePwK1l8QQ7kNvwF38sf9&efg=eyJ2ZW5jb2RlX3RhZyI6ImlnLXhwdmRzLmNsaXBzLmlnd3d3LUMzLmRhc2hfcjJldmV2cDktcjFnZW4ydnA5LWhmcl9xOTAiLCJ2aWRlb19pZCI6bnVsbCwib2lsX3VybGdlbl9hcHBfaWQiOjkzNjYxOTc0MzM5MjQ1OSwiY2xpZW50X25hbWUiOiJpZyIsInhwdl9hc3NldF9pZCI6MTk0MTYzMzQ5Mzg2NzM0OSwiYXNzZXRfYWdlX2RheXMiOjMsInZpX3VzZWNhc2VfaWQiOjEwMDk5LCJkdXJhdGlvbl9zIjo5LCJiaXRyYXRlIjoxNjc1NTQ2LCJ1cmxnZW5fc291cmNlIjoid3d3In0%3D&ccb=17-1&_nc_gid=r9i45c29wYfA4Vidxg2fXA&_nc_map=urlgen_bucketless&_nc_zt=28&_nc_ct=FQQlBhUKLBwVBAAAAA&_nc_enc=U0ppElvfaOMlVfjMIvtWaRia3SMWGxiHzo9eKxBhXM0qqiByAivvlY758yc502RhjO_nQB9erNRZqbNKOdwD1c_Lmk9MPqn2lQ16XsdcIopICoSWCpFCb8G7e04&oh=00_AQXtQ2fsj1NdSmQZqxgrFOj4c5dl9lKhrmugUFApbwyhug&oe=6B2E8F8E"
FPS_OUT, NV, A = 30, 509, 9.4          # NV = CUT*30, A = normal kısmın sonu (= src.t)
R0, R1 = 3.7, 6.95                     # tekrar penceresi (kaynak sn) — 7.2'de hakem kadraja giriyor
os.makedirs('hq', exist_ok=True)
src60 = 'hq.mp4'
if not os.path.exists(src60):
    if subprocess.call(['curl', '-sSL', '--fail', '-A', 'Mozilla/5.0', '-o', src60, HQ]) != 0 or os.path.getsize(src60) < 100000:
        src60 = 'src.mp4'   # yedek: 30 fps kaynak
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', src60, '-vf', 'fps=60', '-q:v', '2', 'hq/h%05d.jpg'])
fr = sorted(glob.glob('hq/h*.jpg'))
sp = (R1 - R0) / ((NV - 1) / FPS_OUT - A)
cache = {}
for i in range(NV):
    t = i / FPS_OUT
    s = t if t < A else R0 + (t - A) * sp
    k = min(len(fr) - 1, int(round(s * 60)))
    im = Image.open(fr[k]).convert('RGB').resize((1080, 1920), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=50, threshold=2))
    im.save(f'vf/v{i:05d}.jpg', quality=88)
print('done', NV, 'src', src60, 'frames', len(fr), 'sp', round(sp, 3))

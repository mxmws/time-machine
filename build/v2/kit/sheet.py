import json, sys
from PIL import Image, ImageDraw
try:  # flag prominent faces, so portraits are easy to skip for non-people piles
    import cv2, numpy as np
    FACE = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
except Exception:
    FACE = None
def face_share(im):
    if FACE is None: return 0
    g = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2GRAY)
    fs = FACE.detectMultiScale(g, 1.1, 5, minSize=(18, 18))
    return max([w * h for (x, y, w, h) in fs], default=0) / float(g.shape[0] * g.shape[1])
d = sys.argv[1]
L = json.load(open(d + '/index.json', encoding='utf-8'))
W, cw, ch = 6, 250, 270
for s in range(0, len(L), 30):
    part = L[s:s + 30]
    sh = Image.new('RGB', (W * cw, ((len(part) + W - 1) // W) * ch), 'white')
    dr = ImageDraw.Draw(sh)
    for i, it in enumerate(part):
        x, y = (i % W) * cw, (i // W) * ch
        try:
            im = Image.open(it['thumb']).convert('RGB')
            f = face_share(im)
            im.thumbnail((cw - 8, ch - 34))
            sh.paste(im, (x + 4, y + 4))
            if f > 0.03:
                dr.rectangle((x + 4, y + 4, x + 54, y + 20), fill='yellow'); dr.text((x + 8, y + 6), 'FACE %d%%' % round(f * 100), fill='black')
        except Exception:
            dr.text((x + 10, y + 100), 'NO THUMBNAIL', fill='red')
        lab = ('%d %s %s' % (it['n'], it['slot'], it['f'].split('|')[0][5:])).encode('ascii', 'replace').decode()
        dr.text((x + 4, y + ch - 30), lab[:40], fill='red')
        dr.text((x + 4, y + ch - 17), lab[40:80], fill='red')
    sh.save('%s/sheet%d.png' % (d, s // 30))
print('sheets:', (len(L) + 29) // 30)

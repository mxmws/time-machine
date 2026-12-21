import json, sys
from PIL import Image, ImageDraw
out = sys.argv[1]
L = json.load(open(out + '/list.json', encoding='utf-8'))
W, cw, ch = 6, 250, 260
for s in range(0, len(L), 30):
    part = L[s:s + 30]
    sh = Image.new('RGB', (W * cw, ((len(part) + W - 1) // W) * ch), 'white')
    d = ImageDraw.Draw(sh)
    for i, (f, lab, *_) in enumerate(part):
        x, y = (i % W) * cw, (i // W) * ch
        try:
            im = Image.open(f).convert('RGB'); im.thumbnail((cw - 8, ch - 30)); sh.paste(im, (x + 4, y + 4))
        except Exception:
            pass
        d.text((x + 4, y + ch - 22), lab.encode('ascii', 'replace').decode()[:42], fill='red')
    sh.save(out + '/sheet%d.png' % (s // 30))
print(len(L))

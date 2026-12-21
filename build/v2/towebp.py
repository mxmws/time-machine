import os, sys
from PIL import Image
raw, out = sys.argv[1], sys.argv[2]
n = 0; size = 0
for name in os.listdir(raw):
    dst = os.path.join(out, name + '.webp')
    if os.path.exists(dst): continue
    try:
        im = Image.open(os.path.join(raw, name))
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        if im.width > 720: im = im.resize((720, round(im.height * 720 / im.width)), Image.LANCZOS)
        im.save(dst, 'WEBP', quality=80, method=5)
        n += 1; size += os.path.getsize(dst)
    except Exception as e:
        print('skip', name, e)
print('converted', n, 'pictures,', round(size / 1e6, 1), 'MB')

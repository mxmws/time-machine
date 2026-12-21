# Convert downloaded artworks to WebP, longest side at most 1600 px (art needs more detail than the city boards).
import os, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS = 400_000_000
raw, out = sys.argv[1], sys.argv[2]
n = 0; size = 0
for name in os.listdir(raw):
    dst = os.path.join(out, name + '.webp')
    if os.path.exists(dst): continue
    try:
        im = Image.open(os.path.join(raw, name)); im.seek(0)
        im = im.convert('RGBA' if im.mode in ('RGBA', 'LA', 'P') else 'RGB')
        s = 1600 / max(im.width, im.height)
        if s < 1: im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
        im.save(dst + '.tmp', 'WEBP', quality=80, method=5); os.replace(dst + '.tmp', dst)
        n += 1; size += os.path.getsize(dst)
    except Exception as e:
        print('skip', name, e)
print('converted', n, 'artworks,', round(size / 1e6, 1), 'MB')

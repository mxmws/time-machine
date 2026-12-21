# contact sheet of screenshots: python3 -I montage.py out.png cols width file...
import sys
from PIL import Image, ImageDraw
out, cols, W = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); files = sys.argv[4:]
ims = [Image.open(f).convert('RGB') for f in files]
w = W // cols; hs = [int(im.height * w / im.width) for im in ims]; rows = (len(ims) + cols - 1) // cols
H = sum(max(hs[r * cols:(r + 1) * cols]) + 14 for r in range(rows))
sheet = Image.new('RGB', (W, H), (40, 40, 40)); d = ImageDraw.Draw(sheet); y = 0
for r in range(rows):
    rh = max(hs[r * cols:(r + 1) * cols])
    for c in range(cols):
        i = r * cols + c
        if i >= len(ims): break
        sheet.paste(ims[i].resize((w - 4, hs[i] * (w - 4) // w)), (c * w + 2, y + 14))
        d.text((c * w + 4, y + 1), files[i].split('/')[-1][:60], fill=(255, 255, 0))
    y += rh + 14
sheet.save(out)

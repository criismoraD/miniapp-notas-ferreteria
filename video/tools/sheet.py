"""Une varios PNG de build/stills en una hoja de contacto con etiquetas de tiempo."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
files = sys.argv[2:] or sorted(glob.glob('build/stills/*.png'))
out = sys.argv[1]
ims = [Image.open(f).convert('RGB') for f in files]
w, h = ims[0].size
cols = min(len(ims), int(os.environ.get('COLS', 5)))
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols + 1) * 8, rows * (h + 30) + 8), (40, 40, 40))
d = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(zip(files, ims)):
    x = 8 + (i % cols) * (w + 8); y = 8 + (i // cols) * (h + 30)
    sheet.paste(im, (x, y + 22))
    d.text((x, y + 4), os.path.basename(f), fill=(255, 255, 255))
sheet.save(out)
print(out, sheet.size)

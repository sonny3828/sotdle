import os
from PIL import Image

for f in sorted(os.listdir('scratch/wiki_inspect')):
    if not f.endswith('.png'): continue
    im = Image.open(os.path.join('scratch/wiki_inspect', f))
    corners = [
        im.getpixel((0,0)),
        im.getpixel((im.width-1, 0)),
        im.getpixel((0, im.height-1)),
        im.getpixel((im.width-1, im.height-1))
    ]
    center = im.getpixel((im.width//2, im.height//2))
    print(f"{f}: size={im.size}, mode={im.mode}, corners={corners[0]}, center={center}")


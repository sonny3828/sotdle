from PIL import Image

im = Image.open('images/loot/boulet-de-canon.png')
print(f"Current boulet-de-canon.png: size={im.size}, mode={im.mode}")
# Check if it has transparency
if im.mode == 'RGBA':
    extrema = im.getextrema()
    print(f"Alpha range: {extrema[3]}")


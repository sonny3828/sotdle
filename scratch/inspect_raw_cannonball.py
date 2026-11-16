from PIL import Image

im = Image.open('scratch/wiki_inspect/Cannonball.png')
print("Dimensions:", im.size)
# Find bounding box of the actual cannonball in the image
# The background is the dial (around RGB ~ 85, 115, 119)
# Let's inspect rows/columns
width, height = im.size
print("Top left pixel:", im.getpixel((0,0)))
print("Center pixel:", im.getpixel((width//2, height//2)))


from PIL import Image
import numpy as np

im = Image.open('scratch/wiki_inspect/Cannonball.png')
print("Image size:", im.size, "Mode:", im.mode)

# Let's inspect the corner pixels
# Corners: (85, 115, 119)
# Let's find the bounding box where pixels differ significantly from the background
arr = np.array(im)
bg_color = arr[10, 10]
print("Background sample at (10,10):", bg_color)

# Difference from bg
diff = np.linalg.norm(arr.astype(float) - bg_color.astype(float), axis=2)
mask = diff > 25
ys, xs = np.where(mask)
if len(xs) > 0:
    bbox = (xs.min(), ys.min(), xs.max(), ys.max())
    print(f"Bounding box of foreground: {bbox}, width={bbox[2]-bbox[0]}, height={bbox[3]-bbox[1]}")


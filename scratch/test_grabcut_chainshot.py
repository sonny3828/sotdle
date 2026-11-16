import cv2
import numpy as np
from PIL import Image

# Read Chainshot
img = cv2.imread('scratch/wiki_inspect/Chainshot.png')
h, w = img.shape[:2]

# Crop top portion (above text)
# In Chainshot (573x689), text starts around y = 430
top_crop = img[0:430, :]
ch, cw = top_crop.shape[:2]

# Initial mask
mask = np.zeros((ch, cw), np.uint8)
bgdModel = np.zeros((1, 65), np.float64)
fgdModel = np.zeros((1, 65), np.float64)

# Bounding box of the chainshot roughly
rect = (20, 100, cw - 40, ch - 120)

cv2.grabCut(top_crop, mask, rect, bgdModel, fgdModel, 6, cv2.GC_INIT_WITH_RECT)

mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
result_rgba = cv2.cvtColor(top_crop, cv2.COLOR_BGR2BGRA)
result_rgba[:, :, 3] = mask2 * 255

# Feather edges slightly
mask_float = mask2.astype(float)
mask_blur = cv2.GaussianBlur(mask_float, (3, 3), 0)
result_rgba[:, :, 3] = (mask_blur * 255).astype(np.uint8)

cv2.imwrite('scratch/wiki_inspect/test_chainshot_cut.png', result_rgba)
print("Saved scratch/wiki_inspect/test_chainshot_cut.png")


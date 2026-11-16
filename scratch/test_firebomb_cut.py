import cv2
import numpy as np

img = cv2.imread('scratch/wiki_inspect/Firebomb.png')
# Firebomb text starts around 440
top_crop = img[0:450, :]
ch, cw = top_crop.shape[:2]

mask = np.zeros((ch, cw), np.uint8)
bgdModel = np.zeros((1, 65), np.float64)
fgdModel = np.zeros((1, 65), np.float64)

# Bounding box of the firebomb flask
rect = (80, 50, cw - 160, ch - 60)

cv2.grabCut(top_crop, mask, rect, bgdModel, fgdModel, 8, cv2.GC_INIT_WITH_RECT)

mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
result_rgba = cv2.cvtColor(top_crop, cv2.COLOR_BGR2BGRA)

mask_blur = cv2.GaussianBlur(mask2.astype(float), (3, 3), 0)
result_rgba[:, :, 3] = (mask_blur * 255).astype(np.uint8)

# Crop to non-transparent bbox
ys, xs = np.where(mask2 > 0)
x1, y1, x2, y2 = xs.min(), ys.min(), xs.max(), ys.max()
cropped = result_rgba[y1:y2+1, x1:x2+1]

cv2.imwrite('scratch/wiki_inspect/test_firebomb_cut.png', cropped)
print("Saved scratch/wiki_inspect/test_firebomb_cut.png")


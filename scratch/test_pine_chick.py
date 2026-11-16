import cv2
import numpy as np

# Pineapple
img_pine = cv2.imread('scratch/wiki_inspect/pineapple_panel.png')
# Text starts around 780
pine_top = img_pine[0:780, :]
ch, cw = pine_top.shape[:2]
mask = np.zeros((ch, cw), np.uint8)
bgdModel = np.zeros((1, 65), np.float64)
fgdModel = np.zeros((1, 65), np.float64)
rect = (200, 80, cw - 400, ch - 100)
cv2.grabCut(pine_top, mask, rect, bgdModel, fgdModel, 8, cv2.GC_INIT_WITH_RECT)
mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
res_pine = cv2.cvtColor(pine_top, cv2.COLOR_BGR2BGRA)
res_pine[:, :, 3] = (cv2.GaussianBlur(mask2.astype(float), (3, 3), 0) * 255).astype(np.uint8)
ys, xs = np.where(mask2 > 0)
x1, y1, x2, y2 = xs.min(), ys.min(), xs.max(), ys.max()
cv2.imwrite('scratch/wiki_inspect/test_pineapple_cut.png', res_pine[y1:y2+1, x1:x2+1])
print("Saved pineapple")

# Chicken
img_chick = cv2.imread('scratch/wiki_inspect/chicken_panel.png')
# Text starts around 780
chick_top = img_chick[0:780, :]
ch, cw = chick_top.shape[:2]
mask = np.zeros((ch, cw), np.uint8)
bgdModel = np.zeros((1, 65), np.float64)
fgdModel = np.zeros((1, 65), np.float64)
rect = (250, 100, cw - 500, ch - 120)
cv2.grabCut(chick_top, mask, rect, bgdModel, fgdModel, 8, cv2.GC_INIT_WITH_RECT)
mask2 = np.where((mask == 2) | (mask == 0), 0, 1).astype('uint8')
res_chick = cv2.cvtColor(chick_top, cv2.COLOR_BGR2BGRA)
res_chick[:, :, 3] = (cv2.GaussianBlur(mask2.astype(float), (3, 3), 0) * 255).astype(np.uint8)
ys, xs = np.where(mask2 > 0)
x1, y1, x2, y2 = xs.min(), ys.min(), xs.max(), ys.max()
cv2.imwrite('scratch/wiki_inspect/test_chicken_cut.png', res_chick[y1:y2+1, x1:x2+1])
print("Saved chicken")


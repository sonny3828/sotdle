import cv2
import numpy as np

img = cv2.imread('scratch/wiki_inspect/Cannonball.png')
# Cannonball is in top 800 rows of (1146, 1379)
top_crop = img[50:850, :]
ch, cw = top_crop.shape[:2]

# Let's detect the circle of the cannonball
gray = cv2.cvtColor(top_crop, cv2.COLOR_BGR2GRAY)
gray_blurred = cv2.GaussianBlur(gray, (9, 9), 2)

# Use Grabcut or HoughCircle
# The cannonball is nearly centered around cw//2
circles = cv2.HoughCircles(gray_blurred, cv2.HOUGH_GRADIENT, dp=1.2, minDist=100,
                           param1=50, param2=30, minRadius=250, maxRadius=450)

if circles is not None:
    circles = np.uint16(np.around(circles))
    cx, cy, r = circles[0][0]
    print(f"Detected circle: center=({cx}, {cy}), radius={r}")
    
    # Create smooth anti-aliased mask
    mask = np.zeros((ch, cw), np.uint8)
    cv2.circle(mask, (cx, cy), r, 255, -1)
    
    # Feather edge by 2px
    mask_blur = cv2.GaussianBlur(mask, (5, 5), 0)
    
    res = cv2.cvtColor(top_crop, cv2.COLOR_BGR2BGRA)
    res[:, :, 3] = mask_blur
    
    # Crop to bounding box of circle
    pad = 10
    x1, y1 = max(0, cx - r - pad), max(0, cy - r - pad)
    x2, y2 = min(cw, cx + r + pad), min(ch, cy + r + pad)
    cropped = res[y1:y2, x1:x2]
    cv2.imwrite('scratch/wiki_inspect/test_cannonball_cut.png', cropped)
    print("Saved scratch/wiki_inspect/test_cannonball_cut.png")
else:
    print("No circle detected, using GrabCut...")


import urllib.request
import io
from PIL import Image

headers = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

url = "https://seaofthieves.wiki.gg/images/Chainshot.png"
req = urllib.request.Request(url, headers=headers)
with urllib.request.urlopen(req, timeout=10) as resp:
    data = resp.read()

im = Image.open(io.BytesIO(data)).convert('RGB')
print("Image size:", im.size)

# Sample pixels inside the circle:
# Background is dark slate/brown/teal in Chainshot:
# Let's inspect center (286, 344)
print("Center:", im.getpixel((286, 344)))
print("Top (286, 150):", im.getpixel((286, 150)))
print("Left (100, 344):", im.getpixel((100, 344)))
print("Bottom (286, 550):", im.getpixel((286, 550)))
print("Between balls (200, 200):", im.getpixel((200, 200)))

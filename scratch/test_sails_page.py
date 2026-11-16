import subprocess, os

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html_path = os.path.abspath("sails.html")
screenshot_path = os.path.abspath("scratch/sails_screenshot.png")

cmd = [
    edge_path,
    "--headless=new",
    "--disable-gpu",
    "--window-size=1280,900",
    f"--screenshot={screenshot_path}",
    f"file:///{html_path}"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
print("Screenshot generated:", os.path.exists(screenshot_path))
if os.path.exists(screenshot_path):
    print("Screenshot size:", os.path.getsize(screenshot_path))


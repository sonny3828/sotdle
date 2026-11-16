import subprocess, os

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html_path = os.path.abspath("sails.html")

cmd = [
    edge_path,
    "--headless=new",
    "--disable-gpu",
    "--dump-dom",
    f"file:///{html_path}"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
dom = res.stdout
print("DOM size:", len(dom))
print("Has sail image src:", "images/sails/v_" in dom)
for line in dom.split("\n"):
    if "sail-display-img" in line:
        print("Image tag:", line.strip())
    if "blur-level-val" in line:
        print("Blur level tag:", line.strip())


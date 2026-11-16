import subprocess, os

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html_path = os.path.abspath("silhouette.html")

# Run headless Edge and check for any JS errors
cmd = [
    edge_path,
    "--headless=new",
    "--disable-gpu",
    "--enable-logging",
    "--v=1",
    f"file:///{html_path}"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
print("Finished headless run.")


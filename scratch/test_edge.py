import subprocess, os

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html_path = os.path.abspath("silhouette.html")
cmd = [edge_path, "--headless=new", "--disable-gpu", "--dump-dom", f"file:///{html_path}"]
res = subprocess.run(cmd, capture_output=True, text=True, timeout=15)
print("DOM length:", len(res.stdout))
print("Has silhouette-canvas:", 'id="silhouette-canvas"' in res.stdout)
print("Has Almendra:", "Almendra" in res.stdout)


import subprocess, os, time

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html_path = os.path.abspath("sails.html")

# Create a test HTML that interacts with sails.html logic
test_html = os.path.abspath("scratch/test_interactive.html")
with open(test_html, "w", encoding="utf-8") as f:
    f.write(f"""<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body>
<div id="output"></div>
<script src="../js/sails_data.js"></script>
<script>
const out = document.getElementById('output');
out.innerText += 'SAILS count: ' + SAILS.length + '\\n';

const target = getDailySailNormal(0);
out.innerText += 'Daily target: ' + target.name + ' (id: ' + target.id + ')\\n';

const lvl5Url = getSailImageUrl(target, 5);
out.innerText += 'Level 5 URL: ' + lvl5Url + '\\n';

const lvl4Url = getSailImageUrl(target, 4);
out.innerText += 'Level 4 URL: ' + lvl4Url + '\\n';

const guess = SAILS[0];
const comp = compareSail(guess, target);
out.innerText += 'Comparison with ' + guess.name + ': lum=' + comp.luminescent.status + ', promo=' + comp.promotion.status + ', curr=' + comp.currency.status + ', price=' + comp.price.status + ', date=' + comp.release_date.status + '\\n';
</script>
</body>
</html>""")

cmd = [
    edge_path,
    "--headless=new",
    "--disable-gpu",
    "--dump-dom",
    f"file:///{test_html}"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=10)
print("Interactive test output:\n" + res.stdout)


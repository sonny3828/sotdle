import subprocess, os

edge_path = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
html_path = os.path.abspath("sails.html")

# Create a test script that sets search input value, dispatches input event, and checks suggestions list
test_runner_html = os.path.abspath("scratch/test_runner.html")
with open(test_runner_html, "w", encoding="utf-8") as f:
    f.write(f"""<!DOCTYPE html>
<html>
<body>
<iframe id="game" src="file:///{html_path}" width="1200" height="900"></iframe>
<script>
window.addEventListener('message', () => {{}});
const iframe = document.getElementById('game');
iframe.onload = () => {{
  const doc = iframe.contentDocument;
  const input = doc.getElementById('search-input');
  input.value = 'Kraken';
  input.dispatchEvent(new Event('input', {{ bubbles: true }}));
  
  setTimeout(() => {{
    const list = doc.getElementById('suggestions-list');
    const items = list.querySelectorAll('li');
    console.log('Suggestions count:', items.length);
    items.forEach(it => console.log('  Item:', it.textContent));
    
    // Select first suggestion
    if (items.length > 0) {{
      items[0].dispatchEvent(new MouseEvent('mousedown', {{ bubbles: true }}));
      console.log('Selected value in input:', input.value);
      const guessBtn = doc.getElementById('guess-btn');
      console.log('Guess button disabled:', guessBtn.disabled);
      guessBtn.click();
      
      setTimeout(() => {{
        const rows = doc.querySelectorAll('.comparison-row');
        console.log('Comparison rows count:', rows.length);
        const img = doc.getElementById('sail-display-img');
        console.log('Image src after guess:', img.src);
        const levelVal = doc.getElementById('blur-level-val');
        console.log('Blur level text:', levelVal.textContent);
      }}, 100);
    }}
  }}, 100);
}};
</script>
</body>
</html>""")

cmd = [
    edge_path,
    "--headless=new",
    "--disable-gpu",
    "--enable-logging",
    f"file:///{test_runner_html}"
]

res = subprocess.run(cmd, capture_output=True, text=True, timeout=8)
print("Finished test runner.")


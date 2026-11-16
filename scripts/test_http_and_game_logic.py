# -*- coding: utf-8 -*-
import urllib.request
import json

base = "http://localhost:8000"

# 1. Test sails.html
print("[1] Testing sails.html HTTP status...")
resp = urllib.request.urlopen(f"{base}/sails.html")
assert resp.status == 200
html_content = resp.read().decode('utf-8')
assert "js/sails_data.js" in html_content
assert "js/sails.js" in html_content
print("  sails.html loaded OK (200).")

# 2. Test js/sails_data.js
print("[2] Testing js/sails_data.js...")
resp = urllib.request.urlopen(f"{base}/js/sails_data.js")
assert resp.status == 200
js_content = resp.read().decode('utf-8')
assert "const SAILS = [" in js_content
print("  js/sails_data.js loaded OK (200).")

# 3. Test sails data parsing
with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

print(f"[3] Testing images HTTP availability across 431 sails...")
# Test first, middle, last and random sails
test_indices = [0, 50, 100, 101, 150, 200, 250, 300, 350, 400, 430]

def fnv1a_sail(sail_id):
    s = f"sotdle_sails_{sail_id}_2026"
    h = 0x811c9dc5
    for ch in s:
        h = (h ^ ord(ch)) & 0xFFFFFFFF
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"v_{h:08x}"

for idx in test_indices:
    sail = sails[idx]
    shash = fnv1a_sail(sail['id'])
    
    # Test lvl5 and thumb via HTTP
    for ftype in ['lvl5', 'lvl0', 'thumb']:
        img_url = f"{base}/images/sails/{shash}_{ftype}.webp"
        req = urllib.request.urlopen(img_url)
        assert req.status == 200
        data = req.read()
        assert len(data) > 100
    print(f"  Sail {sail['id']:3} ({sail['englishName']:35}) -> images HTTP 200 OK")

print("\nALL HTTP AND ASSET TESTS PASSED CLEANLY!")


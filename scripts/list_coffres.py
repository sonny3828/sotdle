import json

with open("scripts/sotfr_tresors.json", "r", encoding="utf-8") as f:
    items = json.load(f)

coffres = [it for it in items if "coffre" in it['title'].lower() or "coffre" in it['slug'].lower()]
print(f"Total coffres: {len(coffres)}")
for c in coffres:
    print(f"  {c['title']} | slug: {c['slug']} | img: {c['img_url']}")

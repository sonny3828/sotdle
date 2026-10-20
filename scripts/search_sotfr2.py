import json

with open("scripts/sotfr_tresors.json", "r", encoding="utf-8") as f:
    items = json.load(f)

queries = ["crane", "place forte", "chant", "coffre de la fortune", "recherche", "sirene", "calice"]

for q in queries:
    m = [it for it in items if q in it['title'].lower() or q in it['slug'].lower()]
    print(f"=== Query '{q}' ({len(m)} matches) ===")
    for it in m:
        print(f"  {it['title']} (slug: {it['slug']}) | img: {it['img_url']}")

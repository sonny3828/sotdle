import json

with open("scripts/sotfr_tresors.json", "r", encoding="utf-8") as f:
    items = json.load(f)

# Let's search keywords in titles and slugs
keywords = ["marin", "pleur", "chagrin", "bastion", "legende", "fortune", "sordide", "disgracieux", "haineux", "infame", "sirene", "soie", "epice", "sucre", "minerai", "mineraux", "bouteille", "rhum", "tissu", "plante", "poudre", "calice", "coupe", "statuette", "reliquaire", "boite", "secret", "gemme"]

for kw in keywords:
    matches = [it for it in items if kw in it['title'].lower() or kw in it['slug'].lower()]
    print(f"=== Keyword '{kw}' ({len(matches)} matches) ===")
    for m in matches[:6]:
        print(f"  {m['title']} | slug: {m['slug']} | img: {bool(m['img_url'])}")

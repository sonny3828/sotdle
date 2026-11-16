# -*- coding: utf-8 -*-
import json
from sails_translator import SAILS_TRANSLATION_MAP, translate_sail_name

# 1. Update backend/data/sails.json
with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

updated_count = 0
for s in sails:
    en = s.get("englishName", "")
    old_fr = s.get("name", "")
    new_fr = translate_sail_name(en, old_fr)
    if new_fr != old_fr:
        s["name"] = new_fr
        updated_count += 1

with open("backend/data/sails.json", "w", encoding="utf-8") as f:
    json.dump(sails, f, ensure_ascii=False, indent=2)

print(f"Updated {updated_count} sails in backend/data/sails.json")

# 2. Update js/sails_data.js
with open("js/sails_data.js", "r", encoding="utf-8") as f:
    text = f.read()

start_marker = "const SAILS = "
start = text.find(start_marker)
end_marker = ";\n\n  // Dictionnaires"
end = text.find(end_marker, start)
if end == -1:
    end_marker = "];"
    end = text.find(end_marker, start) + 1

prefix = text[:start + len(start_marker)]
suffix = text[end:]

js_sails_str = json.dumps(sails, ensure_ascii=False, indent=2)
new_js_text = prefix + js_sails_str + suffix

with open("js/sails_data.js", "w", encoding="utf-8") as f:
    f.write(new_js_text)

print(f"Successfully updated js/sails_data.js with {len(sails)} translated sails")

# 3. Update backend/data/all_wiki_sails.json
with open("backend/data/all_wiki_sails.json", "r", encoding="utf-8") as f:
    all_sails = json.load(f)

all_updated = 0
for s in all_sails:
    en = s.get("englishName") or s.get("nameEn") or ""
    old_fr = s.get("name", "")
    new_fr = translate_sail_name(en, old_fr)
    if new_fr != old_fr:
        s["name"] = new_fr
        all_updated += 1

with open("backend/data/all_wiki_sails.json", "w", encoding="utf-8") as f:
    json.dump(all_sails, f, ensure_ascii=False, indent=2)

print(f"Updated {all_updated} sails in backend/data/all_wiki_sails.json")


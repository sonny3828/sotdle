import json

with open("js/sails_data.js", "r", encoding="utf-8") as f:
    text = f.read()

start = text.find("const SAILS = [") + len("const SAILS = ")
end = text.find(";\n\n  // Dictionnaires", start)
if end == -1:
    end = text.find("];", start) + 1
sails = json.loads(text[start:end].strip())

with open("scripts/sails_list.txt", "w", encoding="utf-8") as out:
    for s in sails:
        sid = s["id"]
        en = s.get("englishName", "")
        fr = s.get("name", "")
        out.write(f"{sid:3d} | {en:45s} | {fr}\n")

print(f"Exported {len(sails)} sails to scripts/sails_list.txt")


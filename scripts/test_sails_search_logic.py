# -*- coding: utf-8 -*-
import json
import unicodedata

with open("backend/data/sails.json", "r", encoding="utf-8") as f:
    sails = json.load(f)

def normalize_text(text):
    if not text:
        return ""
    nfd = unicodedata.normalize('NFD', text)
    return ''.join(c for c in nfd if unicodedata.category(c) != 'Mn').lower().strip()

print(f"Total sails loaded: {len(sails)}")

# Test search queries in French and English with accents stripped
queries = ["dragon", "cendre", "cendré", "kraken", "amiral", "admiral", "monkey", "gold", "or", "etoile", "étoile", "lodestar", "ferryman", "passeur", "pirate", "bleu", "blue", "faucheuse", "reaper"]

for q in queries:
    matches = []
    q_norm = normalize_text(q)
    for s in sails:
        name_match = q_norm in normalize_text(s['name'])
        eng_match = q_norm in normalize_text(s.get('englishName', ''))
        set_match = q_norm in normalize_text(s.get('set') or '')
        if name_match or eng_match or set_match:
            matches.append(s)
    assert len(matches) > 0, f"Query '{q}' returned 0 matches!"
    print(f"Query '{q:10}' -> {len(matches):3} matches (e.g. {matches[0]['name']} / {matches[0]['englishName']})")

print("\nAll normalized search queries matched successfully across the 431 sails!")

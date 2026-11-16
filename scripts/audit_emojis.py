import re
import unicodedata

# Unicode emoji range regex
EMOJI_PATTERN = re.compile(
    "["
    "\U0001F600-\U0001F64F"  # emoticons
    "\U0001F300-\U0001F5FF"  # symbols & pictographs
    "\U0001F680-\U0001F6FF"  # transport & map
    "\U0001F1E0-\U0001F1FF"  # flags (iOS)
    "\U00002702-\U000027B0"
    "\U000024C2-\U0001F251"
    "\U0001F900-\U0001F9FF"  # supplemental symbols
    "\U0001FA00-\U0001FA6F"  # chess symbols, symbols
    "\U0001FA70-\U0001FAFF"  # symbols and pictographs extended-a
    "]+",
    flags=re.UNICODE
)

files_to_check = [
    "sails.html",
    "js/sails.js",
    "js/sails_data.js",
    "css/sails.css",
    "backend/data/sails.json",
    "backend/data/all_wiki_sails.json"
]

total_found = 0
for fpath in files_to_check:
    with open(fpath, "r", encoding="utf-8") as f:
        content = f.read()
    matches = EMOJI_PATTERN.findall(content)
    if matches:
        print(f"FAILED: {fpath} contains {len(matches)} emojis: {matches[:5]}")
        total_found += len(matches)
    else:
        print(f"PASSED: {fpath} contains 0 emojis.")

if total_found == 0:
    print("ALL FILES STRICTLY FREE OF EMOJIS!")


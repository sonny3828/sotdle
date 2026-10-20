import math

LOOTS = []
# Let's parse LOOTS from js/loots.js
import re
with open('js/loots.js', encoding='utf-8') as f:
    code = f.read()

# Let's extract each loot object
import json
m = re.search(r'const LOOTS = (\[.*?\]);', code, re.DOTALL)
if m:
    # simple json parse
    # convert js keys to quotes
    raw_json = m.group(1)
    loots = json.loads(raw_json)
    print("Parsed loots count:", len(loots))

LAUNCH_EPOCH_DAYS = 20745

def getSotdleLootNumber(offsetDays = 0):
    # Today is 2026-10-20
    # in UTC+2
    # Date.UTC(2026, 9, 20) / 86400000
    # 2026-10-20 UTC:
    import datetime
    d = datetime.date(2026, 10, 20)
    epoch = datetime.date(1970, 1, 1)
    daysSinceEpoch = (d - epoch).days
    dayNumber = daysSinceEpoch - LAUNCH_EPOCH_DAYS + 1
    return max(dayNumber, 1)

def getPseudoRandomIndex(dayNumber, totalItems):
    hash_val = (dayNumber * 2654435761) ^ 0x5bfbf445
    hash_val = (hash_val & 0xFFFFFFFF)
    # JS: Math.imul(hash ^ (hash >>> 16), 2246822507)
    def imul(a, b):
        return ((a * b) & 0xFFFFFFFF)
    h1 = (hash_val ^ (hash_val >> 16)) & 0xFFFFFFFF
    hash_val = (h1 * 2246822507) & 0xFFFFFFFF
    h2 = (hash_val ^ (hash_val >> 13)) & 0xFFFFFFFF
    hash_val = (h2 * 3266489909) & 0xFFFFFFFF
    res = abs((hash_val ^ (hash_val >> 16))) % totalItems
    return res

sotdleNum = getSotdleLootNumber(0)
print("Sotdle Num for 2026-10-20:", sotdleNum)
normalIdx = getPseudoRandomIndex(sotdleNum, len(loots))
hardIdx = getPseudoRandomIndex(sotdleNum * 37 + 1009, len(loots))
if hardIdx == normalIdx:
    hardIdx = (hardIdx + 7) % len(loots)

print("Normal loot:", loots[normalIdx]['name'], "| image:", loots[normalIdx]['image'])
print("Hard loot:", loots[hardIdx]['name'], "| image:", loots[hardIdx]['image'])

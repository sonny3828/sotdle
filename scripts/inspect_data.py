import re
import json

with open('js/characters.js', 'r', encoding='utf-8') as f:
    char_content = f.read()

# Parse CHARACTERS array
m = re.search(r'const CHARACTERS = (\[.*?\]);', char_content, re.DOTALL)
if m:
    # replace single quotes with double quotes for json if needed or use regex
    pass

char_blocks = re.findall(r'\{([^{}]+)\}', char_content)
print(f"Total character objects found: {len(char_blocks)}")
for i, block in enumerate(char_blocks, 1):
    name_m = re.search(r'name:\s*["\'](.*?)["\']', block)
    fac_m = re.search(r'faction:\s*["\'](.*?)["\']', block)
    reg_m = re.search(r'region:\s*["\'](.*?)["\']', block)
    role_m = re.search(r'role:\s*["\'](.*?)["\']', block)
    spec_m = re.search(r'species:\s*["\'](.*?)["\']', block)
    gen_m = re.search(r'gender:\s*["\'](.*?)["\']', block)
    name = name_m.group(1) if name_m else "Unknown"
    fac = fac_m.group(1) if fac_m else ""
    reg = reg_m.group(1) if reg_m else ""
    role = role_m.group(1) if role_m else ""
    spec = spec_m.group(1) if spec_m else ""
    gen = gen_m.group(1) if gen_m else ""
    print(f"{i:2d}. {name:<26} | Fac: {fac:<18} | Reg: {reg:<18} | Role: {role:<16} | {spec} / {gen}")

with open('js/characters.js', 'r', encoding='utf-8') as f:
    c_text = f.read()

c_text_new = c_text.replace('.png"', '.webp"')
with open('js/characters.js', 'w', encoding='utf-8') as f:
    f.write(c_text_new)

with open('js/loots.js', 'r', encoding='utf-8') as f:
    l_text = f.read()

l_text_new = l_text.replace('.png"', '.webp"')
with open('js/loots.js', 'w', encoding='utf-8') as f:
    f.write(l_text_new)

print("Succès : Les chemins d'images dans characters.js et loots.js pointent désormais vers .webp !")

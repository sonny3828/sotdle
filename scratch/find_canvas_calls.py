with open('js/silhouette.js', encoding='utf-8') as f:
    for i, line in enumerate(f, 1):
        if 'rendersilhouettecanvas' in line.lower():
            print(f"{i}: {line.strip()}")

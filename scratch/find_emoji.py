with open('js/silhouette.js', encoding='utf-8') as f:
    for i, line in enumerate(f, 1):
        if 'emoji' in line.lower() or 'canvas' in line.lower() or 'procedural' in line.lower():
            print(f"{i}: {line.strip()}")

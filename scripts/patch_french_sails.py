# -*- coding: utf-8 -*-
import json

EXACT_FIXES = {
    "Collector's Lunar Festival Dragon Sails": "Voiles de Collectionneur du Dragon du Festival Lunaire",
    "Collector's Royal Sea Squirrel Sails": "Voiles de Collectionneur de l'Écureuil de Mer Royal",
    "Collector's Sea of Sands Sails": "Voiles de Collectionneur de la Mer des Sables",
    "Defaced Reaper's Mark Sails": "Voiles de la Marque de la Faucheuse Défigurée",
    "Dynasty of the Deep Collector's Sails": "Voiles de Collectionneur de la Dynastie des Profondeurs",
    "Dynasty of the Deep Sails": "Voiles de la Dynastie des Profondeurs",
    "Festival of the Damned Sails": "Voiles du Festival des Damnés",
    "Green Resolute Sails": "Voiles Résolues Vertes",
    "Legacy of Golden Sands Sails": "Voiles de l'Héritage des Sables d'Or",
    "Legend of Monkey Island Sails": "Voiles de la Légende de Monkey Island",
    "Lustrous Legend Sails": "Voiles de Légende Lustrée",
    "Pirate Pugilist Collector's Sails": "Voiles de Collectionneur du Pugiliste Pirate",
    "Pirate Pugilist Sails": "Voiles du Pugiliste Pirate",
    "Purple Resolute Sails": "Voiles Résolues Violettes",
    "Reaper's Heart Collector's Sails": "Voiles de Collectionneur du Cœur de la Faucheuse",
    "Reaper's Mark Sails": "Voiles de la Marque de la Faucheuse",
    "Relic of Darkness Sails": "Voiles de la Relique des Ténèbres",
    "Royal Sea Squirrel Sails": "Voiles de l'Écureuil de Mer Royal",
    "Ruby Reaper's Mark Sails": "Voiles de la Marque de la Faucheuse Rubis",
    "Sails of Bone and Blade": "Voiles d'Os et de Lame",
    "Sails of the Ancient Warrior": "Voiles du Guerrier Ancien",
    "Sails of the Ashen Winds": "Voiles des Vents Cendrés",
    "Sails of the Blue Horizon": "Voiles de l'Horizon Bleu",
    "Sails of the Bonny Belle": "Voiles de la Belle Bonny",
    "Sails of the Bristling Barnacle": "Voiles de l'Anatife Hérissé",
    "Sails of the Gilded Age": "Voiles de l'Âge d'Or",
    "Sails of the Ocean Deep": "Voiles des Abîmes Océaniques",
    "Sails of the Siren's Wrath": "Voiles du Courroux de la Sirène",
    "Saviour of Golden Sands Sails": "Voiles du Sauveur des Sables d'Or",
    "Sea of Sands Sails": "Voiles de la Mer des Sables",
    "Sea Serpent Collector's Sails": "Voiles de Collectionneur du Serpent de Mer",
    "Sea Serpent Sails": "Voiles du Serpent de Mer",
    "Shadow of the Fox Sails": "Voiles de l'Ombre du Renard",
    "Skull of Siren Song Sails": "Voiles du Crâne du Chant de la Sirène",
    "Spirit of Blackwyche Collector's Sails": "Voiles de Collectionneur de l'Esprit du Blackwyche",
    "Spirit of Blackwyche Sails": "Voiles de l'Esprit du Blackwyche",
    "The Ancient Isles Sails": "Voiles des Îles Anciennes",
    "The Inevitable Reaper Sails": "Voiles de la Faucheuse Inévitable",
    "The Serpent's Lie Sails": "Voiles du Mensonge du Serpent",
    "The Shipwreck Reaper Sails": "Voiles de la Faucheuse du Naufrage",
    "The Shores of Plenty Sails": "Voiles des Rivages de l'Abondance",
    "The Wandering Reaper Sails": "Voiles de la Faucheuse Vagabonde",
    "The Wilds Sails": "Voiles des Contrées Sauvages",
    "X Marks the Spot Sails": "Voiles de la Croix sur la Carte",
    "Yellow Resolute Sails": "Voiles Résolues Jaunes"
}

for fname in ['backend/data/sails.json', 'backend/data/all_wiki_sails.json']:
    with open(fname, 'r', encoding='utf-8') as f:
        data = json.load(f)
    cnt = 0
    for s in data:
        en = s['englishName']
        if en in EXACT_FIXES:
            s['name'] = EXACT_FIXES[en]
            cnt += 1
    with open(fname, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    print(f"Updated {cnt} translations in {fname}")


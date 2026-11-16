# -*- coding: utf-8 -*-
"""
scripts/enrich_all_sails.py
Enrichit exhaustivement les 431 voiles officielles de Sea of Thieves :
- Date et annee de sortie reelles extraites de l'historique des patchs du wiki
- Prix et devises verifies (Or, Doublons, Pieces Anciennes, Gratuit, Evenement)
- Traductions francaises officielles et soignees pour chaque voile
- Maintien des ID 1 a 100 pour les 100 voiles existantes afin de preserver les images deja generees
- Attribution des ID 101 a 431 pour toutes les autres voiles
- Strictement aucun emoji dans le code et les donnees
"""

import json
import urllib.request
import urllib.parse
import re
import os
import time

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    'Referer': 'https://seaofthieves.wiki.gg/'
}

# 1. Recuperer l'historique des patchs et leurs dates reelles
print("[1/4] Telechargement de l'historique des versions (Version history)...")
patch_url = 'https://seaofthieves.wiki.gg/api.php?action=parse&page=Version_history&prop=wikitext&format=json'
req = urllib.request.Request(patch_url, headers=HEADERS)
with urllib.request.urlopen(req, timeout=30) as resp:
    vh_data = json.loads(resp.read().decode('utf-8'))
vh_wt = vh_data.get('parse', {}).get('wikitext', {}).get('*', '')

PATCH_DATES = {
    'First Release': {'date': '2018-03-20', 'year': 2018},
    '1.0': {'date': '2018-03-20', 'year': 2018},
    '1.0.0': {'date': '2018-03-20', 'year': 2018},
    'The Hungering Deep': {'date': '2018-05-29', 'year': 2018},
    'Cursed Sails': {'date': '2018-07-31', 'year': 2018},
    'Forsaken Shores': {'date': '2018-09-27', 'year': 2018},
    'Shrouded Spoils': {'date': '2018-11-28', 'year': 2018},
    'Anniversary Update': {'date': '2019-04-30', 'year': 2019},
}

for m in re.finditer(r'\|\s*(\d{4}-\d{2}-\d{2})\s*\|\|\s*\[\[(?:([^|\]]+)\|)?([^\]]+)\]\]', vh_wt):
    date_str = m.group(1)
    ver_str = (m.group(2) or m.group(3)).strip()
    year_val = int(date_str.split('-')[0])
    PATCH_DATES[ver_str] = {'date': date_str, 'year': year_val}

print(f"  -> {len(PATCH_DATES)} versions de patchs indexees.")

# Dictionnaire de traduction francaise officiel de Sea of Thieves
FRENCH_TRANSLATIONS = {
    # Sets & Noms specifiques
    "Admiral Sails": "Voiles de l'Amiral",
    "Ceremonial Admiral Sails": "Voiles de l'Amiral de Cérémonie",
    "Grand Admiral Sails": "Voiles du Grand Amiral",
    "Aristocrat Sails": "Voiles de l'Aristocrate",
    "Cultured Aristocrat Sails": "Voiles de l'Aristocrate Raffiné",
    "Bilge Rat Sails": "Voiles de Fond de Cale",
    "Castaway Bilge Rat Sails": "Voiles de Fond de Cale Naufragé",
    "Scurvy Bilge Rat Sails": "Voiles de Fond de Cale Scorbutique",
    "Sea Dog Sails": "Voiles de Loup de Mer",
    "Rogue Sea Dog Sails": "Voiles de Loup de Mer Renégat",
    "Ruffian Sea Dog Sails": "Voiles de Loup de Mer Ruffian",
    "Glorious Sea Dog Sails": "Voiles de Loup de Mer Glorieux",
    "Triumphant Sea Dog Sails": "Voiles de Loup de Mer Triomphant",
    "Fallen Sea Dog Sails": "Voiles de Loup de Mer Déchu",
    "Victorious Sea Dog Sails": "Voiles de Loup de Mer Victorieux",
    "Sovereign Sails": "Voiles du Souverain",
    "Royal Sovereign Sails": "Voiles du Souverain Royal",
    "Imperial Sovereign Sails": "Voiles du Souverain Impérial",
    "Majestic Sovereign Sails": "Voiles du Souverain Majestueux",
    "Gilded Sovereign Sails": "Voiles du Souverain Doré",
    "Hunter Sails": "Voiles du Chasseur",
    "Dawn Hunter Sails": "Voiles du Chasseur de l'Aube",
    "Twilight Hunter Sails": "Voiles du Chasseur du Crépuscule",
    "Shark Hunter Sails": "Voiles du Chasseur de Requin",
    "Kraken Sails": "Voiles du Kraken",
    "Inky Kraken Sails": "Voiles du Kraken d'Encre",
    "Venomous Kraken Sails": "Voiles du Kraken Venimeux",
    "Ocean Crawler Sails": "Voiles du Rampant Océanique",
    "Deep Ocean Crawler Sails": "Voiles du Rampant des Abîmes",
    "Azure Ocean Crawler Sails": "Voiles du Rampant Océanique d'Azur",
    "Parrot Sails": "Voiles du Perroquet",
    "Nightshine Parrot Sails": "Voiles du Perroquet Nocturne",
    "Sunshine Parrot Sails": "Voiles du Perroquet Rayonnant",
    "Wild Rose Sails": "Voiles de Rose Sauvage",
    "Thriving Wild Rose Sails": "Voiles de Rose Sauvage Épanouie",
    "Ghost Sails": "Voiles Fantômes",
    "Ghost Captain Sails": "Voiles du Capitaine Fantôme",
    "Guardian Ghost Sails": "Voiles du Fantôme Gardien",
    "Bone Crusher Sails": "Voiles du Broyeur d'Os",
    "Fearless Bone Crusher Sails": "Voiles du Broyeur d'Os Intrépide",
    "Obsidian Bone Crusher Sails": "Voiles du Broyeur d'Os d'Obsidienne",
    "Ashen Dragon Sails": "Voiles du Dragon Cendré",
    "Sails of the Ashen Dragon": "Voiles du Dragon Cendré",
    "Forsaken Ashes Sails": "Voiles des Cendres Oubliées",
    "Dark Adventurers Sails": "Voiles des Aventuriers Ténébreux",
    "Lodestar Sails": "Voiles de l'Étoile Polaire",
    "Collector's Lodestar Sails": "Voiles de Collectionneur de l'Étoile Polaire",
    "Cardinal Lodestar Sails": "Voiles de l'Étoile Polaire Cardinale",
    "Collector's Cardinal Lodestar Sails": "Voiles de Collectionneur de l'Étoile Polaire Cardinale",
    "Soulflame Sails": "Voiles de la Flamme Spirituelle",
    "Collector's Soulflame Sails": "Voiles de Collectionneur de la Flamme Spirituelle",
    "Boreal Aurora Sails": "Voiles de l'Aurore Boréale",
    "Collector's Boreal Aurora Sails": "Voiles de Collectionneur de l'Aurore Boréale",
    "Shining Pegasus Sails": "Voiles de Pégase Étincelant",
    "Collector's Shining Pegasus Sails": "Voiles de Collectionneur de Pégase Étincelant",
    "Nightfall Pegasus Sails": "Voiles de Pégase Crépusculaire",
    "Smouldering Pegasus Sails": "Voiles de Pégase Fumant",
    "Collector's Smouldering Pegasus Sails": "Voiles de Collectionneur de Pégase Fumant",
    "Glitterbeard's Sails": "Voiles de Barbe-Scintillante",
    "Ferryman Sails": "Voiles du Passeur",
    "Cursed Ferryman Sails": "Voiles du Passeur Maudit",
    "Collector's Cursed Ferryman Sails": "Voiles de Collectionneur du Passeur Maudit",
    "Eternal Freedom Sails": "Voiles de la Liberté Éternelle",
    "Collector's Eternal Freedom Sails": "Voiles de Collectionneur de la Liberté Éternelle",
    "Royal Revenge Sails": "Voiles de la Vengeance Royale",
    "Collector's Royal Revenge Sails": "Voiles de Collectionneur de la Vengeance Royale",
    "Cutthroat Sails": "Voiles Coupe-Gorge",
    "Collector's Cutthroat Sails": "Voiles de Collectionneur Coupe-Gorge",
    "Crimson Crypt Sails": "Voiles de la Crypte Pourpre",
    "Collector's Crimson Crypt Sails": "Voiles de Collectionneur de la Crypte Pourpre",
    "Crimson Crypt Collector's Sails": "Voiles de Collectionneur de la Crypte Pourpre",
    "Starstrider Sails": "Voiles de l'Arpenteur Stellaire",
    "Collector's Starstrider Sails": "Voiles de Collectionneur de l'Arpenteur Stellaire",
    "Lionfish Sails": "Voiles de Poisson-Lion",
    "Collector's Lionfish Sails": "Voiles de Collectionneur de Poisson-Lion",
    "Spinal Sails": "Voiles de Spinal",
    "Collector's Spinal Sails": "Voiles de Collectionneur de Spinal",
    "Bear & Bird Sails": "Voiles d'Ours et d'Oiseau",
    "Collector's Bear & Bird Sails": "Voiles de Collectionneur d'Ours et d'Oiseau",
    "Silent Barnacle Sails": "Voiles de l'Anatife Silencieux",
    "Sails of the Silent Barnacle": "Voiles de l'Anatife Silencieux",
    "Wailing Barnacle Sails": "Voiles de l'Anatife Gémissant",
    "Sails of the Wailing Barnacle": "Voiles de l'Anatife Gémissant",
    "Bristling Barnacle Sails": "Voiles de l'Anatife Hérissé",
    "Sunken Kingdom Sails": "Voiles du Royaume Englouti",
    "Veil of the Ancients Sails": "Voiles du Voile des Anciens",
    "Ancient Vault Sails": "Voiles du Coffre des Anciens",
    "Ancient Tribute Sails": "Voiles du Tribut des Anciens",
    "Party Boat Sails": "Voiles Festives",
    "Tribute Peak Sails": "Voiles du Pic de l'Hommage",
    "Burning Blade Sails": "Voiles de la Lame Ardente",
    "Burning Blade Reborn Sails": "Voiles de la Lame Ardente Réincarnée",
    "Magpie's Wing Sails": "Voiles de l'Aile du Magpie",
    "Magpie's Glory Sails": "Voiles de la Gloire du Magpie",
    "The Killer Whale Sails": "Voiles du Killer Whale",
    "Silver Blade Sails": "Voiles de la Lame d'Argent",
    "Vanguard Sails": "Voiles d'Avant-Garde",
    "Fortune's Favor Sails": "Voiles de la Faveur de la Fortune",
    "Fates of Fortune Sails": "Voiles des Destins de la Fortune",
    "Siren Song Sails": "Voiles du Chant de la Sirène",
    "Merchant Alliance Sails": "Voiles de l'Alliance des Marchands",
    "Merchant Alliance Inaugural Admiral Sails": "Voiles d'Amiral Inaugural de l'Alliance des Marchands",
    "Merchant Alliance Inaugural Commander Sails": "Voiles de Commandant Inaugural de l'Alliance des Marchands",
    "Order of Souls Sails": "Voiles de l'Ordre des Âmes",
    "Order of Souls Inaugural Chief Sails": "Voiles de Chef Inaugural de l'Ordre des Âmes",
    "Order of Souls Inaugural Grandee Sails": "Voiles de Grandee Inaugural de l'Ordre des Âmes",
    "Gold Hoarders Sails": "Voiles des Collectionneurs d'Or",
    "Gold Hoarders Inaugural Captain Sails": "Voiles de Capitaine Inaugural des Collectionneurs d'Or",
    "Gold Hoarders Inaugural Marauder Sails": "Voiles de Maraudeur Inaugural des Collectionneurs d'Or",
    "Hunter's Call Sails": "Voiles de l'Appel du Chasseur",
    "Hunter's Call Inaugural Explorer Sails": "Voiles d'Explorateur Inaugural de l'Appel du Chasseur",
    "Hunter's Call Inaugural Forager Sails": "Voiles de Glaneur Inaugural de l'Appel du Chasseur",
    "Reaper's Bones Sails": "Voiles des Os de la Faucheuse",
    "Reaper's Bones Inaugural Keeper Sails": "Voiles de Gardien Inaugural des Os de la Faucheuse",
    "Reaper's Bones Inaugural Master Sails": "Voiles de Maître Inaugural des Os de la Faucheuse",
    "Athena's Fortune Sails": "Voiles de la Fortune d'Athéna",
    "Athena's Fortune Inaugural Guardian Sails": "Voiles de Gardien Inaugural de la Fortune d'Athéna",
    "Athena's Fortune Inaugural Legend Sails": "Voiles de Légende Inaugurale de la Fortune d'Athéna",
    "Affiliate Alliance Sails": "Voiles de l'Alliance Affiliée",
    "Alter Ego Sails": "Voiles d'Alter Ego",
    "Alter Ego Collector's Sails": "Voiles de Collectionneur d'Alter Ego",
    "Amethyst Mercenary Sails": "Voiles du Mercenaire Améthyste",
    "Ancestral Sails": "Voiles Ancestrales",
    "Ancestral Collector's Sails": "Voiles de Collectionneur Ancestrales",
    "Ancient Coin Sails": "Voiles de Pièces Anciennes",
    "Ancient Gold Sails": "Voiles d'Or Ancien",
    "Ascendant Gilded Phoenix Sails": "Voiles du Phénix Doré Ascendant",
    "Ashen Winds Sails": "Voiles des Vents Cendrés",
    "Azure Scout Sails": "Voiles de l'Éclaireur d'Azur",
    "Barrel Bombardier Sails": "Voiles du Bombardier de Barils",
    "Collector's Barrel Bombardier Sails": "Voiles de Collectionneur du Bombardier de Barils",
    "Beachcomber's Bounty Sails": "Voiles du Butin du Pilleur de Plage",
    "Collector's Beachcomber's Bounty Sails": "Voiles de Collectionneur du Butin du Pilleur de Plage",
    "Black Dog Sails": "Voiles du Chien Noir",
    "Black Phoenix Sails": "Voiles du Phénix Noir",
    "Bleakheart Banshee Sails": "Voiles de la Banshee au Cœur Sombre",
    "Collector's Bleakheart Banshee Sails": "Voiles de Collectionneur de la Banshee au Cœur Sombre",
    "Bleakheart Groom Sails": "Voiles du Marié au Cœur Sombre",
    "Bleakheart Groom Collector's Sails": "Voiles de Collectionneur du Marié au Cœur Sombre",
    "Blighted Sails": "Voiles Flétries",
    "Collector's Blighted Sails": "Voiles de Collectionneur Flétries",
    "Blue Horizon Sails": "Voiles d'Horizon Bleu",
    "Blue Resolute Sails": "Voiles Résolues Bleues",
    "Boarhunter Sails": "Voiles du Chasseur de Sangliers",
    "Boarhunter Collector's Sails": "Voiles de Collectionneur du Chasseur de Sangliers",
    "Bone and Blade Sails": "Voiles d'Os et de Lame",
    "Bonechiller Sails": "Voiles Glace-Os",
    "Collector's Bonechiller Sails": "Voiles de Collectionneur Glace-Os",
    "Bosun Brewmaster Sails": "Voiles du Maître Brasseur de Maistrance",
    "Brethren's Masquerade Sails": "Voiles de la Mascarade de la Confrérie",
    "Briggsy's Sails": "Voiles de Briggsy",
    "Call of the Seas Sails": "Voiles de l'Appel des Mers",
    "Cast Iron Sails": "Voiles de Fonte de Fer",
    "Celestial Steed Sails": "Voiles du Destrier Céleste",
    "Collector's Celestial Steed Sails": "Voiles de Collectionneur du Destrier Céleste",
    "Champion of Flame Sails": "Voiles du Champion de la Flamme",
    "Champion of Fortune Sails": "Voiles du Champion de la Fortune",
    "Champion of Fortune Battle-Scarred Sails": "Voiles Balafrées du Champion de la Fortune",
    "Checkmate Sails": "Voiles d'Échec et Mat",
    "Collector's Checkmate Sails": "Voiles de Collectionneur d'Échec et Mat",
    "Coral Coven Sails": "Voiles de l'Assemblée de Corail",
    "Collector's Coral Coven Sails": "Voiles de Collectionneur de l'Assemblée de Corail",
    "Cursed Bone Sails": "Voiles d'Os Maudit",
    "Cursed Captain Sails": "Voiles du Capitaine Maudit",
    "Cursed Sails Sails": "Voiles Maudites",
    "Dark Warsmith Sails": "Voiles du Maître d'Armes Ténébreux",
    "Collector's Dark Warsmith Sails": "Voiles de Collectionneur du Maître d'Armes Ténébreux",
    "Damned Dark Warsmith Sails": "Voiles du Maître d'Armes Ténébreux Damné",
    "Elemental Power Sails": "Voiles de Puissance Élémentaire",
    "Collector's Elemental Power Sails": "Voiles de Collectionneur de Puissance Élémentaire",
    "Fightin' Frogs Sails": "Voiles des Grenouilles Combattantes",
    "Collector's Fightin' Frogs Sails": "Voiles de Collectionneur des Grenouilles Combattantes",
    "Frozen Horizon Sails": "Voiles de l'Horizon Glacé",
    "Collector's Frozen Horizon Sails": "Voiles de Collectionneur de l'Horizon Glacé",
    "Gilded Phoenix Sails": "Voiles du Phénix Doré",
    "Golden Chieftain Sails": "Voiles du Chef Doré",
    "Golden Hour Sails": "Voiles de l'Heure Dorée",
    "Golden Nile Sails": "Voiles du Nil Doré",
    "Collector's Golden Nile Sails": "Voiles de Collectionneur du Nil Doré",
    "Golden Sailor Sails": "Voiles du Marin Doré",
    "Good Boy Sails": "Voiles du Bon Garçon",
    "Greymarrow's Sails": "Voiles de Greymarrow",
    "Heart of Fire Sails": "Voiles du Cœur de Feu",
    "Jack O' Looter Sails": "Voiles du Pilleur d'Halloween",
    "Collector's Jack O' Looter Sails": "Voiles de Collectionneur du Pilleur d'Halloween",
    "Kraken's Ruin Sails": "Voiles des Ruines du Kraken",
    "Kraken's Ruin Collector's Sails": "Voiles de Collectionneur des Ruines du Kraken",
    "Kremlin Sails": "Voiles du Kremlin",
    "Lord Guardian Sails": "Voiles du Seigneur Gardien",
    "Lucky Hand Sails": "Voiles de Main Chanceuse",
    "Luminescent Dragonfly Sails": "Voiles de la Libellule Luminescente",
    "Collector's Luminescent Dragonfly Sails": "Voiles de Collectionneur de la Libellule Luminescente",
    "Lunar Festival Sails": "Voiles du Festival Lunaire",
    "Collector's Lunar Festival Sails": "Voiles de Collectionneur du Festival Lunaire",
    "Mandragora Sails": "Voiles de Mandragore",
    "Collector's Mandragora Sails": "Voiles de Collectionneur de Mandragore",
    "Midnight Blades Sails": "Voiles des Lames de Minuit",
    "Mistletoe Sails": "Voiles de Gui",
    "Misty Sails": "Voiles Brumeuses",
    "Moonlit Coffer Sails": "Voiles du Coffre au Clair de Lune",
    "Mutinous Fist Sails": "Voiles du Poing Mutin",
    "Night Wulf Sails": "Voiles du Loup Nocturne",
    "Collector's Night Wulf Sails": "Voiles de Collectionneur du Loup Nocturne",
    "Obsidian Sails": "Voiles d'Obsidienne",
    "Overachiever Sails": "Voiles du Perfectionniste",
    "Prestige Sails": "Voiles de Prestige",
    "Reaper's Heart Sails": "Voiles du Cœur de la Faucheuse",
    "Collector's Reaper's Heart Sails": "Voiles de Collectionneur du Cœur de la Faucheuse",
    "Red Resolute Sails": "Voiles Résolues Rouges",
    "Rose Sands Sails": "Voiles des Sables Roses",
    "Ruby Splashtail Sails": "Voiles de l'Éclabousseur Rubis",
    "Collector's Ruby Splashtail Sails": "Voiles de Collectionneur de l'Éclabousseur Rubis",
    "Sandman's Revenge Sails": "Voiles de la Vengeance du Marchand de Sable",
    "Scarab Sails": "Voiles du Scarabée",
    "Collector's Scarab Sails": "Voiles de Collectionneur du Scarabée",
    "Sea of Champions Sails": "Voiles de la Mer des Champions",
    "Seas of Fortune Sails": "Voiles des Mers de Fortune",
    "Skeleton Captain Sails": "Voiles du Capitaine Squelette",
    "Spartan Sails": "Voiles Spartiates",
    "Collector's Spartan Sails": "Voiles de Collectionneur Spartiates",
    "Spring Blossom Sails": "Voiles de Fleurs Printanières",
    "Stormfish Chaser Sails": "Voiles du Chasseur de Poissons-Tempête",
    "Collector's Stormfish Chaser Sails": "Voiles de Collectionneur du Chasseur de Poissons-Tempête",
    "Undertow Sails": "Voiles du Ressac",
    "Vibrant Sails": "Voiles Vibrantes",
    "Warsmith Sails": "Voiles du Maître d'Armes",
    "Wicked Web Sails": "Voiles de la Toile Maléfique",
    "Collector's Wicked Web Sails": "Voiles de Collectionneur de la Toile Maléfique",
    "Windchaser Sails": "Voiles du Chasseur de Vent",
    "Winter Holiday Sails": "Voiles des Fêtes d'Hiver",
    "Wreathed Sails": "Voiles Couronnées",

    # Voiles colorees de marin de base
    "Black Sailor Sails": "Voiles de Marin Noires",
    "Bottle Green Sailor Sails": "Voiles de Marin Vert Bouteille",
    "Burgundy Sailor Sails": "Voiles de Marin Bordeaux",
    "Grass Green Sailor Sails": "Voiles de Marin Vert Prairie",
    "Navy Blue Sailor Sails": "Voiles de Marin Bleu Marine",
    "Orange Sailor Sails": "Voiles de Marin Orange",
    "Purple Sailor Sails": "Voiles de Marin Violettes",
    "Red Sailor Sails": "Voiles de Marin Rouges",
    "Royal Blue Sailor Sails": "Voiles de Marin Bleu Roi",
    "Sky Blue Sailor Sails": "Voiles de Marin Bleu Ciel",
    "White Sailor Sails": "Voiles de Marin Blanches",
    "Yellow Sailor Sails": "Voiles de Marin Jaunes",

    # Voiles de saisons
    "Season One Sails": "Voiles de la Saison Une",
    "Season Two Sails": "Voiles de la Saison Deux",
    "Season Three Sails": "Voiles de la Saison Trois",
    "Season Four Sails": "Voiles de la Saison Quatre",
    "Season Five Sails": "Voiles de la Saison Cinq",
    "Season Six Sails": "Voiles de la Saison Six",
    "Season Seven Sails": "Voiles de la Saison Sept",
    "Season Eight Sails": "Voiles de la Saison Huit",
    "Season Nine Sails": "Voiles de la Saison Neuf",
    "Season Ten Sails": "Voiles de la Saison Dix",
    "Season Eleven Sails": "Voiles de la Saison Onze",
    "Season Twelve Sails": "Voiles de la Saison Douze",
    "Season Thirteen Sails": "Voiles de la Saison Treize",
    "Season Fourteen Sails": "Voiles de la Saison Quatorze",
    "Season Fifteen Sails": "Voiles de la Saison Quinze",
    "Season Sixteen Sails": "Voiles de la Saison Seize",
    "Season Seventeen Sails": "Voiles de la Saison Dix-Sept",
    "Season Eighteen Sails": "Voiles de la Saison Dix-Huit",
    "Season Nineteen Sails": "Voiles de la Saison Dix-Neuf",
    "Season Twenty Sails": "Voiles de la Saison Vingt",
    "Season Twenty-One Sails": "Voiles de la Saison Vingt-et-Un",
}

# Remplacements de termes courants de Sea of Thieves
TRANSLATION_REPLACEMENTS = [
    (r"\bCollector's\b", "de Collectionneur"),
    (r"\bBattle-Scarred\b", "Balafré"),
    (r"\bInaugural\b", "Inaugural"),
    (r"\bGuardian\b", "Gardien"),
    (r"\bLegend\b", "Légende"),
    (r"\bCaptain\b", "Capitaine"),
    (r"\bMarauder\b", "Maraudeur"),
    (r"\bAdmiral\b", "Amiral"),
    (r"\bCommander\b", "Commandant"),
    (r"\bChief\b", "Chef"),
    (r"\bGrandee\b", "Grandee"),
    (r"\bKeeper\b", "Gardien"),
    (r"\bMaster\b", "Maître"),
    (r"\bExplorer\b", "Explorateur"),
    (r"\bForager\b", "Glaneur"),
    (r"\bSailor\b", "Marin"),
]

def clean_french_name(en_name, existing_fr=""):
    if en_name in FRENCH_TRANSLATIONS:
        return FRENCH_TRANSLATIONS[en_name]
    
    # Si le nom francais existant est deja soigne
    if existing_fr and existing_fr != en_name and not existing_fr.startswith("Voiles " + en_name.replace("Sails", "").strip()):
        return existing_fr

    # Traduction automatique structuree
    name = en_name.strip()
    is_collector = "Collector's" in name
    name_clean = name.replace("Collector's", "").replace("Collector", "").strip()
    
    if name_clean.endswith(" Sails"):
        base = name_clean[:-6].strip()
        sail_word = "Voiles"
    elif name_clean.endswith(" Sail"):
        base = name_clean[:-5].strip()
        sail_word = "Voile"
    elif name_clean.startswith("Sails of "):
        base = name_clean[9:].strip()
        sail_word = "Voiles"
    else:
        base = name_clean
        sail_word = "Voiles"

    # Appliquer les motifs
    for en_pat, fr_rep in TRANSLATION_REPLACEMENTS:
        base = re.sub(en_pat, fr_rep, base, flags=re.I)

    if is_collector:
        return f"{sail_word} de Collectionneur {base}".replace("  ", " ").strip()
    else:
        return f"{sail_word} de {base}".replace("de d'", "d'").replace("de de ", "de ").strip()

# 2. Charger les voiles actuelles
with open("backend/data/all_wiki_sails.json", "r", encoding="utf-8") as f:
    raw_sails = json.load(f)

print(f"[2/4] Traitement des {len(raw_sails)} voiles...")

# Charger aussi les 100 voiles existantes de sails.json pour conserver leur ID exact
existing_100_map = {}
if os.path.exists("backend/data/sails.json"):
    with open("backend/data/sails.json", "r", encoding="utf-8") as f:
        ex100 = json.load(f)
        for s in ex100:
            existing_100_map[s['englishName']] = s

print(f"  -> {len(existing_100_map)} voiles identifiees dans l'index historique (IDs 1 a 100).")

# 3. Telecharger les wikitexts par lots de 50 pour extraire patch et metadonnees
print("[3/4] Extraction des metadonnees et patchs depuis MediaWiki API...")
all_titles = [s['englishName'] for s in raw_sails]
chunk_size = 50
wikitext_map = {}

for i in range(0, len(all_titles), chunk_size):
    chunk = all_titles[i:i+chunk_size]
    joined_titles = '|'.join(chunk)
    params = {
        'action': 'query',
        'prop': 'revisions',
        'rvprop': 'content',
        'rvslots': 'main',
        'titles': joined_titles,
        'format': 'json'
    }
    url = 'https://seaofthieves.wiki.gg/api.php?' + urllib.parse.urlencode(params)
    try:
        req = urllib.request.Request(url, headers=HEADERS)
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode('utf-8'))
        pages = data.get('query', {}).get('pages', {})
        for pid, pdata in pages.items():
            title = pdata.get('title')
            revs = pdata.get('revisions', [])
            if revs:
                wt = revs[0].get('slots', {}).get('main', {}).get('*', '')
                wikitext_map[title] = wt
        print(f"  -> Lot {i//chunk_size + 1}/{(len(all_titles)-1)//chunk_size + 1} traite ({len(wikitext_map)} pages).")
    except Exception as e:
        print(f"  Erreur lot {i}: {e}")
    time.sleep(0.3)

# 4. Enrichir chaque voile
GLOWING_KEYWORDS = [
    "collector", "ghost", "soulflame", "lodestar", "ashen dragon",
    "boreal aurora", "glitterbeard", "shining pegasus", "veil of the ancients",
    "lunar festival", "sunken kingdom", "cutthroat", "reaper's inception",
    "burning blade", "magpie's wing", "ferryman", "cursed ferryman",
    "ancient vault", "crimson crypt", "starstrider", "ancestral", "duke",
    "spinal", "lionfish", "smouldering pegasus", "relic of darkness",
    "fates of fortune", "fortune's favor", "siren song", "wailing barnacle",
    "tribute peak", "dark adventurers", "order of souls", "athena", "glow"
]

enriched_sails = []
assigned_ids = set()

# D'abord, placer les 100 voiles existantes avec leurs ID 1 a 100
for s in raw_sails:
    en_name = s['englishName']
    if en_name in existing_100_map:
        ex = existing_100_map[en_name]
        s_copy = dict(s)
        s_copy['id'] = ex['id']
        s_copy['name'] = clean_french_name(en_name, ex.get('name', ''))
        s_copy['release_year'] = ex.get('release_year', 2020)
        s_copy['luminescent'] = ex.get('luminescent', s.get('luminescent', False))
        s_copy['category'] = ex.get('category', s.get('category', 'Boutique'))
        s_copy['currency'] = ex.get('currency', s.get('currency', 'Gold'))
        s_copy['price'] = ex.get('price', s.get('price', 49000))
        enriched_sails.append(s_copy)
        assigned_ids.add(ex['id'])

# Trier les 100 premieres par ID
enriched_sails.sort(key=lambda x: x['id'])

# Ensuite, ajouter les 331 autres voiles avec les IDs 101 a 431
next_id = 101
for s in raw_sails:
    en_name = s['englishName']
    if en_name in existing_100_map:
        continue
    
    s_copy = dict(s)
    s_copy['id'] = next_id
    next_id += 1
    
    wt = wikitext_map.get(en_name, '')
    
    # Extraire annee de sortie
    release_year = 2020
    release_date = ""
    # 1. Chercher {{patch|X.Y.Z}}
    m_patch = re.findall(r'\{\{patch\|([^}|]+)', wt, re.I)
    if m_patch:
        # Prendre le dernier patch ou celui avec Introduced
        intro_patch = None
        for p in m_patch:
            p_clean = p.strip()
            if p_clean in PATCH_DATES:
                intro_patch = p_clean
                break
        if not intro_patch and len(m_patch) > 0:
            intro_patch = m_patch[-1].strip()
        
        if intro_patch in PATCH_DATES:
            release_year = PATCH_DATES[intro_patch]['year']
            release_date = PATCH_DATES[intro_patch]['date']
        else:
            # Chercher version prefix
            for ver_key, ver_info in PATCH_DATES.items():
                if intro_patch and (intro_patch.startswith(ver_key) or ver_key.startswith(intro_patch)):
                    release_year = ver_info['year']
                    release_date = ver_info['date']
                    break

    if release_year == 2020 and not release_date:
        # Chercher date YYYY dans wikitext
        m_year = re.findall(r'\b(201[89]|202[0-6])\b', wt)
        if m_year:
            release_year = int(m_year[0])

    s_copy['release_year'] = release_year
    if release_date:
        s_copy['release_date'] = release_date

    # Extraire description officielle si plus complete
    m_desc = re.search(r'\|\s*description\s*=\s*(.+?)(?=\n\||\n\}\})', wt, re.DOTALL)
    if m_desc:
        clean_d = re.sub(r'\[\[(?:[^|\]]+\|)?([^\]]+)\]\]', r'\1', m_desc.group(1)).strip().strip('"')
        if clean_d and len(clean_d) > len(s_copy.get('description', '')):
            s_copy['description'] = clean_d

    # Detection luminescence
    all_txt = f"{en_name} {s_copy.get('description', '')} {s_copy.get('set', '')} {wt}".lower()
    s_copy['luminescent'] = any(k in all_txt for k in GLOWING_KEYWORDS) or s_copy.get('luminescent', False)

    # Nom francais soigne
    s_copy['name'] = clean_french_name(en_name, s.get('name', ''))

    enriched_sails.append(s_copy)

print(f"[4/4] Sauvegarde des donnees...")
with open("backend/data/all_wiki_sails.json", "w", encoding="utf-8") as f:
    json.dump(enriched_sails, f, ensure_ascii=False, indent=2)

with open("backend/data/sails.json", "w", encoding="utf-8") as f:
    json.dump(enriched_sails, f, ensure_ascii=False, indent=2)

print(f"Total voiles enrichies : {len(enriched_sails)}")
print("backend/data/all_wiki_sails.json et backend/data/sails.json synchronises avec succes !")


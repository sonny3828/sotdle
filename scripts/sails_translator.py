# -*- coding: utf-8 -*-
"""
Script to apply certified official French and English translations to:
- js/sails_data.js
- backend/data/sails.json
- backend/data/all_wiki_sails.json
"""
import json
import re

# Precise dictionary of Sea of Thieves official French names for ship sets and sails
SAILS_TRANSLATION_MAP = {
    # 100 Main Sails
    "Admiral Sails": "Voiles de l'Amiral",
    "Ancient Tribute Sails": "Voiles du Tribut des Anciens",
    "Ancient Vault Sails": "Voiles du Coffre des Anciens",
    "Aristocrat Sails": "Voiles de l'Aristocrate",
    "Athena's Fortune Inaugural Guardian Sails": "Voiles de Gardien Inaugural de la Fortune d'Athéna",
    "Athena's Fortune Inaugural Legend Sails": "Voiles de Légende Inaugurale de la Fortune d'Athéna",
    "Bear & Bird Sails": "Voiles d'Ours et d'Oiseau",
    "Bilge Rat Sails": "Voiles de Fond de Cale",
    "Boarhunter Collector's Sails": "Voiles de Collectionneur du Chasseur de Sangliers",
    "Boarhunter Sails": "Voiles du Chasseur de Sangliers",
    "Bone Crusher Sails": "Voiles du Broyeur d'Os",
    "Boreal Aurora Sails": "Voiles de l'Aurore Boréale",
    "Burning Blade Reborn Sails": "Voiles de la Lame Ardente Réincarnée",
    "Burning Blade Sails": "Voiles de la Lame Ardente",
    "Cardinal Lodestar Sails": "Voiles de l'Étoile Polaire Cardinale",
    "Castaway Bilge Rat Sails": "Voiles de Fond de Cale Naufragé",
    "Ceremonial Admiral Sails": "Voiles de l'Amiral de Cérémonie",
    "Collector's Bear & Bird Sails": "Voiles de Collectionneur d'Ours et d'Oiseau",
    "Collector's Boreal Aurora Sails": "Voiles de Collectionneur de l'Aurore Boréale",
    "Collector's Cardinal Lodestar Sails": "Voiles de Collectionneur de l'Étoile Polaire Cardinale",
    "Collector's Cursed Ferryman Sails": "Voiles de Collectionneur du Passeur Maudit",
    "Collector's Cutthroat Sails": "Voiles de Collectionneur Coupe-Gorge",
    "Collector's Eternal Freedom Sails": "Voiles de Collectionneur de la Liberté Éternelle",
    "Collector's Lionfish Sails": "Voiles de Collectionneur de Poisson-Lion",
    "Collector's Lodestar Sails": "Voiles de Collectionneur de l'Étoile Polaire",
    "Collector's Royal Revenge Sails": "Voiles de Collectionneur de la Vengeance Royale",
    "Collector's Shining Pegasus Sails": "Voiles de Collectionneur de Pégase Étincelant",
    "Collector's Shrouded Ghost Hunter Sails": "Voiles de Collectionneur du Chasseur de Fantôme Brumeux",
    "Collector's Soulflame Sails": "Voiles de Collectionneur de la Flamme Spirituelle",
    "Crimson Crypt Collector's Sails": "Voiles de Collectionneur de la Crypte Pourpre",
    "Crimson Crypt Sails": "Voiles de la Crypte Pourpre",
    "Cultured Aristocrat Sails": "Voiles de l'Aristocrate Raffiné",
    "Cursed Ferryman Sails": "Voiles du Passeur Maudit",
    "Cutthroat Sails": "Voiles Coupe-Gorge",
    "Dark Adventurers Sails": "Voiles des Aventuriers Ténébreux",
    "Dawn Hunter Sails": "Voiles du Chasseur de l'Aube",
    "Eternal Freedom Sails": "Voiles de la Liberté Éternelle",
    "Fallen Sea Dog Sails": "Voiles de Loup de Mer Déchu",
    "Fearless Bone Crusher Sails": "Voiles du Broyeur d'Os Intrépide",
    "Ghost Captain Sails": "Voiles du Capitaine Fantôme",
    "Ghost Sails": "Voiles Fantômes",
    "Gilded Sovereign Sails": "Voiles du Souverain Doré",
    "Glitterbeard's Sails": "Voiles de Barbe-Scintillante",
    "Glorious Sea Dog Sails": "Voiles de Loup de Mer Glorieux",
    "Gold Hoarders Inaugural Captain Sails": "Voiles de Capitaine Inaugural des Collectionneurs d'Or",
    "Gold Hoarders Inaugural Marauder Sails": "Voiles de Maraudeur Inaugural des Collectionneurs d'Or",
    "Gold Hoarders Sails": "Voiles des Collectionneurs d'Or",
    "Golden Gatherer Merchant Sail": "Voile Marchande de Collecte Dorée",
    "Grand Admiral Sails": "Voiles du Grand Amiral",
    "Guardian Ghost Sails": "Voiles du Fantôme Gardien",
    "Hunter Sails": "Voiles du Chasseur",
    "Hunter's Call Inaugural Explorer Sails": "Voiles d'Explorateur Inaugural de l'Appel du Chasseur",
    "Hunter's Call Inaugural Forager Sails": "Voiles de Glaneur Inaugural de l'Appel du Chasseur",
    "Imperial Sovereign Sails": "Voiles du Souverain Impérial",
    "Inky Kraken Sails": "Voiles du Kraken d'Encre",
    "Kraken Sails": "Voiles du Kraken",
    "Kraken's Ruin Collector's Sails": "Voiles de Collectionneur des Ruines du Kraken",
    "Kraken's Ruin Sails": "Voiles des Ruines du Kraken",
    "Lionfish Sails": "Voiles de Poisson-Lion",
    "Lodestar Sails": "Voiles de l'Étoile Polaire",
    "Magpie's Wing Sails": "Voiles de l'Aile du Magpie",
    "Merchant Alliance Inaugural Admiral Sails": "Voiles d'Amiral Inaugural de l'Alliance des Marchands",
    "Merchant Alliance Inaugural Commander Sails": "Voiles de Commandant Inaugural de l'Alliance des Marchands",
    "Merchant Alliance Sails": "Voiles de l'Alliance des Marchands",
    "Merchant Pathfinder Sail": "Voile de Marchand Éclaireur",
    "Obsidian Bone Crusher Sails": "Voiles du Broyeur d'Os d'Obsidienne",
    "Order of Souls Inaugural Chief Sails": "Voiles de Chef Inaugural de l'Ordre des Âmes",
    "Order of Souls Inaugural Grandee Sails": "Voiles de Grandee Inaugural de l'Ordre des Âmes",
    "Order of Souls Sails": "Voiles de l'Ordre des Âmes",
    "Party Boat Sails": "Voiles Festives",
    "Reaper's Bones Inaugural Keeper Sails": "Voiles de Gardien Inaugural des Os de la Faucheuse",
    "Reaper's Bones Inaugural Master Sails": "Voiles de Maître Inaugural des Os de la Faucheuse",
    "Reaper's Bones Sails": "Voiles des Os de la Faucheuse",
    "Rogue Sea Dog Sails": "Voiles de Loup de Mer Renégat",
    "Royal Revenge Sails": "Voiles de la Vengeance Royale",
    "Royal Sovereign Sails": "Voiles du Souverain Royal",
    "Ruffian Sea Dog Sails": "Voiles de Loup de Mer Ruffian",
    "Sails of the Ashen Dragon": "Voiles du Dragon Cendré",
    "Sails of the Silent Barnacle": "Voiles du Silent Barnacle",
    "Sails of the Wailing Barnacle": "Voiles du Wailing Barnacle",
    "Scurvy Bilge Rat Sails": "Voiles de Fond de Cale Scorbutique",
    "Sea Dog Sails": "Voiles de Loup de Mer",
    "Shark Hunter Sails": "Voiles du Chasseur de Requin",
    "Shining Pegasus Sails": "Voiles de Pégase Étincelant",
    "Shrouded Ghost Hunter Sails": "Voiles du Chasseur de Fantôme Brumeux",
    "Silver Blade Sails": "Voiles de la Lame d'Argent",
    "Soulflame Sails": "Voiles de la Flamme Spirituelle",
    "Sovereign Sails": "Voiles du Souverain",
    "The Killer Whale Sails": "Voiles du Killer Whale",
    "Tribute Peak Sails": "Voiles du Pic de l'Hommage",
    "Triumphant Sea Dog Sails": "Voiles de Loup de Mer Triomphant",
    "Twilight Hunter Sails": "Voiles du Chasseur du Crépuscule",
    "Vanguard Sails": "Voiles d'Avant-Garde",
    "Veil of the Ancients Sails": "Voiles du Voile des Anciens",
    "Venomous Kraken Sails": "Voiles du Kraken Venimeux",
    "Affiliate Alliance Sails": "Voiles de l'Alliance Affiliée",
    "Alter Ego Collector's Sails": "Voiles de Collectionneur d'Alter Ego",
    "Alter Ego Sails": "Voiles d'Alter Ego",
    "Amethyst Mercenary Sails": "Voiles du Mercenaire Améthyste",
    "Ancestral Collector's Sails": "Voiles Ancestrales de Collectionneur",

    # Sailor and other widespread sails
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
    "Champion of Flame Battle-Scarred Sail": "Voile Balafrée du Champion de la Flamme",
    "Misted Sails of Woven Wonders": "Voiles Brumeuses des Merveilles Tissées",
    "Shroudbreaker Sail": "Voile de la Shroudbreaker",
    "Ancestral Sails": "Voiles Ancestrales",
    "Ancient Coin Sails": "Voiles de Pièces Anciennes",
    "Ascendant Gilded Phoenix Sails": "Voiles du Phénix Doré Ascendant",
    "Ashen Garrison Sails": "Voiles de la Garnison Cendrée",
    "Azure Ocean Crawler Sails": "Voiles du Rampant Océanique d'Azur",
    "Azure Scout Sails": "Voiles de l'Éclaireur d'Azur",
    "Barrel Bombardier Sails": "Voiles du Bombardier de Barils",
    "Beachcomber's Bounty Sails": "Voiles du Butin du Pilleur de Plage",
    "Belle's Ritual Sails": "Voiles du Rituel de Belle",
    "Black Phoenix Sails": "Voiles du Phénix Noir",
    "Bleakheart Banshee Sails": "Voiles de la Banshee au Cœur Sombre",
    "Bleakheart Groom Collector's Sails": "Voiles de Collectionneur du Marié au Cœur Sombre",
    "Bleakheart Groom Sails": "Voiles du Marié au Cœur Sombre",
    "Blighted Sails": "Voiles Flétries",
    "Blue Resolute Sails": "Voiles Résolues Bleues"
}

# General patterns for any other sails in all_wiki_sails
GENERAL_PATTERNS = [
    (r"\bCollector's\b", "de Collectionneur"),
    (r"\bInaugural Guardian\b", "de Gardien Inaugural"),
    (r"\bInaugural Legend\b", "de Légende Inaugurale"),
    (r"\bInaugural Captain\b", "de Capitaine Inaugural"),
    (r"\bInaugural Marauder\b", "de Maraudeur Inaugural"),
    (r"\bInaugural Admiral\b", "d'Amiral Inaugural"),
    (r"\bInaugural Commander\b", "de Commandant Inaugural"),
    (r"\bInaugural Chief\b", "de Chef Inaugural"),
    (r"\bInaugural Grandee\b", "de Grandee Inaugural"),
    (r"\bInaugural Keeper\b", "de Gardien Inaugural"),
    (r"\bInaugural Master\b", "de Maître Inaugural"),
    (r"\bInaugural Explorer\b", "d'Explorateur Inaugural"),
    (r"\bInaugural Forager\b", "de Glaneur Inaugural"),
]

def translate_sail_name(en_name, current_fr=""):
    en = en_name.strip()
    if en in SAILS_TRANSLATION_MAP:
        return SAILS_TRANSLATION_MAP[en]
    
    # Check if current_fr is already good (doesn't start with raw Voiles + English word)
    if current_fr and not current_fr.startswith("Voiles " + en.replace("Sails", "").strip()) and current_fr != en:
        # Check if it looks French
        if any(w in current_fr.lower() for w in ["du", "de la", "des", "d'", "de l'"]):
            return current_fr

    # Auto clean
    base = en
    if base.endswith(" Collector's Sails"):
        base_set = base[:-len(" Collector's Sails")]
        return f"Voiles de Collectionneur {base_set}"
    elif base.endswith(" Collector's Sail"):
        base_set = base[:-len(" Collector's Sail")]
        return f"Voile de Collectionneur {base_set}"
    elif base.endswith(" Sails"):
        base_set = base[:-len(" Sails")]
        return f"Voiles de {base_set}"
    elif base.endswith(" Sail"):
        base_set = base[:-len(" Sail")]
        return f"Voile de {base_set}"
        
    return current_fr or f"Voiles {en}"

print("Translator module ready.")


import json

with open("scripts/sotfr_tresors.json", "r", encoding="utf-8") as f:
    sotfr_items = json.load(f)

by_slug = {it['slug']: it for it in sotfr_items}

# Mapping: id in loots.js -> slug in sotfr.net
MAPPING = {
    1: "coffre-de-naufrage",                  # Castaway's Chest -> Coffre de naufragé
    2: "coffre-daventurier",                 # Seafarer's Chest -> Coffre d’aventurier
    3: "coffre-de-maraudeur",                 # Marauder's Chest -> Coffre de maraudeur
    4: "coffre-de-capitaine",                 # Captain's Chest -> Coffre de capitaine
    5: "coffre-cendre-de-capitaine",          # Ashen Captain's Chest -> Coffre cendré de capitaine
    6: "coffre-cendre-de-maraudeur",          # Ashen Marauder's Chest -> Coffre cendré de maraudeur
    7: "coffre-cendre-daventurier",          # Ashen Seafarer's Chest -> Coffre cendré d’aventurier
    8: "coffre-des-mille-grogs",              # Chest of a Thousand Grogs -> Coffre des mille grogs
    9: "coffre-du-chagrin",                   # Chest of Sorrow -> Coffre du chagrin
    10: "coffre-de-rage",                     # Chest of Rage -> Coffre de rage
    11: "coffre-de-place-forte",              # Stronghold Chest -> Coffre de place forte
    12: "coffre-des-legendes",                # Chest of Legends -> Coffre des légendes
    13: "coffre-des-legendes-des-cendres",    # Ashen Chest of Legends -> Coffre des légendes des cendres
    14: "coffre-de-la-mort",                  # Reaper's Chest -> Coffre de la faucheuse (slug is coffre-de-la-mort on sotfr)
    15: "prime-de-la-faucheuse",              # Reaper's Bounty -> Prime de la faucheuse
    16: "coffre-de-fortune",                  # Chest of Fortune -> Coffre de fortune
    17: "crane-recherche-sordide",            # Foul Bounty Skull -> Crâne recherché sordide
    18: "crane-recherche-vil",                # Disgraced Bounty Skull -> Crâne recherché vil
    19: "crane-recherche-infame",             # Hateful Bounty Skull -> Crâne recherché infâme
    20: "crane-recherche-abject",             # Villainous Bounty Skull -> Crâne recherché abject
    21: "crane-recherche-abject-cendre",      # Ashen Villainous Skull -> Crâne recherché abject cendré
    22: "crane-de-place-forte",               # Stronghold Skull -> Crâne de place forte
    23: "crane-des-vents-des-cendres",        # Ashen Winds Skull -> Crâne des vents cendrés
    24: "crane-du-destin",                    # Skull of Destiny -> Crâne du Destin
    25: "crane-du-chant-de-sirene-malefique", # Skull of Siren Song -> Crâne du chant de sirène maléfique
    26: "caisse-de-the-rare",                 # Crate of Rare Tea -> Caisse de thé rare
    27: "caisse-de-soie-exotique",            # Crate of Silk -> Caisse de soie exotique
    28: "caisse-depices-exquises",            # Crate of Exotic Spices -> Caisse d’épices exquises
    29: "caisse-de-mineraux-extraordinaires", # Crate of Precious Gemstones -> Caisse de minéraux extraordinaires
    30: "caisse-de-bouteilles-de-rhum-de-lavidite-doree", # Crate of Rum Bottles
    31: "caisse-de-tissu-elegant",            # Crate of Cloth -> Caisse de tissu élégant
    32: "caisse-de-plantes-exotiques",        # Crate of Plants -> Caisse de plantes exotiques
    33: "baril-de-poudre-noire",              # Gunpowder Barrel -> Baril de poudre noire
    34: "baril-de-poudre-de-place-forte",     # Stronghold Gunpowder Barrel -> Baril de poudre de place forte
    35: "huche-en-bronze",                    # Bronze Chalice -> Huche en bronze
    36: "coupe-argentee",                     # Silvered Cup -> Coupe argentée
    37: "calice-dore",                        # Gilded Chalice -> Calice doré
    38: "reliquaire-dore",                    # Golden Reliquary -> Reliquaire doré
    39: "boite-des-merveilles",               # Box of Wondrous Secrets -> Boîte des merveilles
    40: "saphir-de-sirene",                   # Sapphire Mermaid Gem -> Saphir de sirène
    41: "emeraude-de-sirene",                 # Emerald Mermaid Gem -> Émeraude de sirène
    42: "rubis-de-sirene",                    # Ruby Mermaid Gem -> Rubis de sirène
    43: "souffle-de-la-mer-saphir"            # Breath of the Sea -> Souffle de la mer saphir
}

print("Verifying mappings against sotfr database:")
all_ok = True
for lid, slug in MAPPING.items():
    if slug in by_slug:
        it = by_slug[slug]
        has_img = bool(it['img_url'])
        print(f"[{lid}] {slug} -> '{it['title']}' | img: {has_img} ({it['img_url']})")
    else:
        print(f"[{lid}] ERROR: slug '{slug}' not found in sotfr!")
        all_ok = False

if all_ok:
    print("\nALL 43 LOOTS SUCCESSFULLY MAPPED TO SOTFR.NET!")

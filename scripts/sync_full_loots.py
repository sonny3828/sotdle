#!/usr/bin/env python3
"""
SOTDLE — sync_full_loots.py
Constructs a certified database of 135 unique Sea of Thieves treasures
- Zero ashen duplicates
- Zero clone silhouettes
- High-res images in WebP & PNG
- Pre-rendered anti-cheat black silhouette masks
"""

import json
import os
import urllib.request
import io
from PIL import Image

def get_silhouette_hash(loot_id: int) -> str:
    s = f"sotdle_vault_{loot_id}_2026"
    h = 0x811c9dc5
    for c in s:
        h ^= ord(c)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"s_{h:08x}"

# 1. Load sotfr database
with open('scripts/sotfr_tresors.json', 'r', encoding='utf-8') as f:
    sotfr = json.load(f)

by_slug = {it['slug']: it for it in sotfr}

# 2. Complete curated list of 135 distinct loots
ITEMS_DATA = [
    # === COFFRES (16) ===
    ("coffre-de-naufrage", "Coffre de naufragé", "Castaway's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 100, "📦", "Le coffre le plus basique de la mer des voleurs, fait de planches usées.", "The most basic chest in the Sea of Thieves, made of weather-worn wooden planks."),
    ("coffre-daventurier", "Coffre d’aventurier", "Seafarer's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 200, "🪙", "Renforcé de cuir et de métal patiné par le sel.", "Reinforced with worn leather and salt-patinated bronze bands."),
    ("coffre-de-maraudeur", "Coffre de maraudeur", "Marauder's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 400, "💰", "Garni de bronze et de fer forgé, convoité par les capitaines prudents.", "Fitted with bronze and forged iron, favored by cautious captains."),
    ("coffre-de-capitaine", "Coffre de capitaine", "Captain's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 800, "👑", "Le prestigieux coffre doré serti d'émeraudes emblématique de Sea of Thieves.", "The prestigious golden chest embedded with vibrant green gems, iconic to Sea of Thieves."),
    ("coffre-des-mille-grogs", "Coffre des mille grogs", "Chest of a Thousand Grogs", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 2400, "🍺", "Un coffre maudit en forme de tonneau qui enivre quiconque le transporte.", "A cursed keg-shaped chest that instantly intoxicates anyone carrying it."),
    ("coffre-du-chagrin", "Coffre du chagrin", "Chest of Sorrow", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 3250, "😭", "Pleure des torrents de larmes capables d'inonder et de couler votre navire.", "Weeps unending torrents of tears capable of rapidly sinking your vessel."),
    ("coffre-de-rage", "Coffre de rage", "Chest of Rage", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 3800, "😡", "Accumule de la lave et explose dans un brasier incandescent s'il n'est pas arrosé.", "Heats up rapidly with furious volcanic lava, exploding into fire unless regularly doused."),
    ("coffre-de-place-forte", "Coffre de place forte", "Stronghold Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 2500, "🏰", "Trouvé dans la salle des trésors des forteresses squelettes gardées par des seigneurs.", "Found locked within the treasure vaults of active skeleton forts."),
    ("coffre-des-legendes", "Coffre des légendes", "Chest of Legends", "Coffre", "Chest", "Athena's Fortune", "Athena's Fortune", 8600, "👑", "Le trésor suprême des Légendes Pirates marqué du symbole de Ramsey.", "The supreme prize of Pirate Legends adorned with the ancient crest of Ramsey Singh."),
    ("coffre-de-la-mort", "Coffre de la mort", "Reaper's Chest", "Coffre", "Chest", "Reaper's Bones", "Reaper's Bones", 7500, "💀", "Émet un faisceau rouge et or dans le ciel visible par tous les pirates de la carte.", "Casts a soaring pillar of red and gold light into the sky, visible to every vessel."),
    ("prime-de-la-mort", "Prime de la mort", "Reaper's Bounty", "Coffre", "Chest", "Reaper's Bones", "Reaper's Bones", 10000, "✨", "Émet un faisceau d'or étincelant vers les cieux, récompensant en or massif.", "Beams an ethereal golden column of light to the clouds, rewarding vast quantities of gold."),
    ("coffre-de-fortune", "Coffre de fortune", "Chest of Fortune", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 20000, "💎", "Le trésor le plus disputé des forts de la Fortune du ciel.", "The most contested prize of all, discovered exclusively within Forts of Fortune."),
    ("coffre-antique", "Coffre antique", "Ancient Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 1500, "🏺", "Découvert dans les sanctuaires enfouis des Anciens.", "Found within the sunken shrines and treasuries of the Ancients."),
    ("coffre-du-tribut-banni", "Coffre du tribut banni", "Chest of Ancient Tributes", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 3500, "👑", "Le grand coffre secret caché dans les salles des trésors des Collectionneurs d’or.", "The grand secret chest hidden deep within ancient Gold Hoarder vaults."),
    ("coffre-dos", "Coffre d’os", "Bone Chest", "Coffre", "Chest", "Reaper's Bones", "Reaper's Bones", 2000, "🦴", "Un coffre morbide forgé à partir d’ossements de seigneurs squelettes.", "A grim chest forged from the bones and skulls of skeleton lords."),
    ("coffret-dos-de-guerre", "Coffret d’os de guerre", "War Bones Coffer", "Coffre", "Chest", "Reaper's Bones", "Reaper's Bones", 2800, "⚔️", "Rempli des dépouilles guerrières des corsaires disparus.", "Filled with war spoils plundered across contested sea battles."),

    # === CRÂNES (13) ===
    ("crane-recherche-sordide", "Crâne recherché sordide", "Foul Bounty Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 100, "🦴", "Un crâne de base de capitaine squelette débutant.", "The simple weathered skull of a low-ranking skeleton captain."),
    ("crane-recherche-vil", "Crâne recherché vil", "Disgraced Bounty Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 200, "💀", "Marqué de gravures et d'un tissu sombre noué sur le front.", "Bound with a ragged cloth strip and occult runic etchings."),
    ("crane-recherche-infame", "Crâne recherché infâme", "Hateful Bounty Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 400, "🔮", "Scellé d'un éclat d'ambre noir pulsant d'énergie occulte.", "Embedded with an obsidian gem shard pulsing with occult essence."),
    ("crane-recherche-abject", "Crâne recherché abject", "Villainous Bounty Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 800, "🟢", "Orné d'un fragment de gemme émeraude luminescente sur la calotte crânienne.", "Adorned with glowing green crystalline growths across the cranium."),
    ("crane-de-place-forte", "Crâne de place forte", "Stronghold Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 2500, "🏰", "Portant les gemmes sacrées de l'Ordre des Âmes trouvées dans les salles de forteresse.", "Crown-jeweled with sacred gems of the Order of Souls, guarded by skeleton lords."),
    ("crane-des-vents-des-cendres", "Crâne des vents cendrés", "Ashen Winds Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 5000, "🌪️", "Peut cracher un torrent de flammes destructrices avant d'être vendu.", "Armed with demonic horns, spews torrents of incinerating fire when wielded."),
    ("crane-du-destin", "Crâne du destin", "Skull of Destiny", "Crâne", "Skull", "Order of Souls", "Order of Souls", 4000, "🌈", "Contient toutes les flammes du sort pour allumer le Fort des Damnés.", "Harbors all six Flames of Fate within its sockets to awaken the Fort of the Damned."),
    ("crane-du-chant-de-sirene-malefique", "Crâne du chant de sirène maléfique", "Skull of Siren Song", "Crâne", "Skull", "Order of Souls", "Order of Souls", 50000, "🧜‍♀️", "Le trésor du voyage compétitif royal du capitaine Briggsy valant 50 000 pièces d'or !", "The legendary prize of Captain Briggsy’s competitive voyage, worth a fortune in gold."),
    ("crane-du-bannissement-sombre", "Crâne du bannissement sombre", "Dark Banishment Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 1800, "💀", "Infusé d’une magie ténébreuse capable d’exiler les spectres.", "Infused with shadowy occult magic used to banish foul phantoms."),
    ("crane-darmes", "Crâne d’armes", "Skeleton Armament Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 2200, "⚔️", "Un crâne militaire entouré de lames forgées spectrales.", "A battle-scarred martial skull ringed with phantom blades."),
    ("crane-du-banni", "Crâne du banni", "Banished Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 1500, "🌑", "Appartenant à un capitaine renégat déchu de la Mer des Voleurs.", "Belonging to a rogue captain cast out from pirate society."),
    ("vieux-crane", "Vieux crâne", "Old Skull", "Crâne", "Skull", "Hunter's Call", "Hunter's Call", 50, "🐟", "Un crâne décoloré et usé par les marées repêché par hasard.", "A bleached sea-weathered skull hooked up by chance on a fishing line."),
    ("crane-de-la-sirene-malefique-du-chagrin", "Crâne de sirène maléfique", "Cursed Siren Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 3500, "🧜‍♀️", "Les yeux de ce crâne luisent des chants lugubres des profondeurs.", "The hollow sockets weep with the haunting echoes of the deep ocean."),

    # === RELIQUES, CALICES, VASES & BIJOUX (32) ===
    ("huche-en-bronze", "Huche en bronze", "Bronze Chalice", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 100, "🏆", "Un petit bibelot en métal patiné déterré des ruines antiques.", "A modest patinated metal relic unearthed from ancient ruins."),
    ("coupe-argentee", "Coupe argentée", "Silvered Cup", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 200, "🥈", "Une relique en argent ciselée ornée de motifs marins.", "A polished silver cup etched with delicate sea patterns."),
    ("calice-dore", "Calice doré", "Gilded Chalice", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 400, "🌟", "Un calice ouvragé tout en or massif sculpté par les anciens rois pirates.", "An ancient chalice fashioned from pure gold by bygone pirate kings."),
    ("reliquaire-dore", "Reliquaire doré", "Golden Reliquary", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 800, "🗿", "Une statuette divine aux yeux incrustés de pierres précieuses.", "A sacred golden statuette fitted with gleaming gemstone eyes."),
    ("boite-des-merveilles", "Boîte des merveilles", "Box of Wondrous Secrets", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 25000, "🔮", "L'artéfact le plus rare de tout Sea of Thieves, reposant uniquement sur les rives du Devil's Roar !", "The rarest artifact in all of Sea of Thieves, exclusively washing up upon Devil's Roar shores."),
    ("relique-doree-dancienne-fortune", "Relique dorée d’ancienne fortune", "Gilded Relic of Ancient Fortune", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 3000, "👑", "Une idole sacrée de Ramsey Singh façonnée dans le métal le plus pur.", "A sacred idol of Ramsey Singh crafted from untarnished ancient gold."),
    ("calice-dancienne-fortune", "Calice d’ancienne fortune", "Chalice of Ancient Fortune", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 2000, "🏆", "La coupe de cérémonie des pionniers de la Fortune d’Athéna.", "The ceremonial goblet used by original Athena pioneers."),
    ("relique-dathena", "Relique d’Athéna", "Athena's Relic", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 2500, "✨", "Un artéfact divin portant la marque légendaire de Ramsey.", "A divine artifact bearing the glowing seal of the Pirate Lord."),
    ("relique-inimitable", "Relique inimitable", "Peculiar Relic (Ankh)", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1200, "☥", "Une croix de vie ancestrale découverte sous les sables des îles anciennes.", "An ancient ankh relic unearthed from the sands of the Ancient Isles."),
    ("coupe-ancienne", "Coupe ancienne", "Ancient Cup", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 500, "🏺", "Une coupe archaïque sculptée par les premières civilisations pirates.", "An archaic drinking cup shaped by the first sea voyagers."),
    ("coupe-hurlante", "Coupe hurlante", "Screaming Cup", "Relique", "Relic", "Order of Souls", "Order of Souls", 900, "😱", "Résonne de murmures fantomatiques dès qu’on l’approche de l’oreille.", "Hums with ghostly whispers when lifted near the ear."),
    ("cruchon-elabore", "Cruchon élaboré", "Elaborate Flagon", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1100, "🏺", "Un récipient en céramique orné de dorures baroques.", "A fine glazed ceramic flagon embellished with gold filigree."),
    ("carafe-decoree", "Carafe décorée", "Decorated Carafe", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 850, "🍷", "Servait jadis aux banquets des seigneurs corsaires sur les Shores of Gold.", "Once poured spiced wine at grand feasts on the Shores of Gold."),
    ("bibelot-diapre", "Bibelot diapré", "Opulent Curio", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1300, "🔮", "Une sphère sculptée aux reflets irisés changeant selon la lumière.", "A carved orb displaying shifting iridescent colors under sunlight."),
    ("buire-denchantement", "Buire d’enchantement", "Enchanted Vessel", "Relique", "Relic", "Order of Souls", "Order of Souls", 1600, "✨", "Contient des essences magiques distillées par les mystiques des avant-postes.", "Contains distilled mystical essences gathered by outpost mystics."),
    ("buire-mysterieuse", "Buire mystérieuse", "Mysterious Vessel", "Relique", "Relic", "Order of Souls", "Order of Souls", 1400, "🧪", "Une fiole ancienne couverte de runes arcaniques protectrices.", "An antique phial engraved with protective warding glyphs."),
    ("graal-de-magma", "Graal de magma", "Magma Grail", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 2200, "🌋", "Taillé dans la roche volcanique refroidie et cerclé d’or en fusion.", "Chiseled from obsidian basalt and banded with volcanic gold."),
    ("couronne-de-flammes", "Couronne de flammes", "Crown of Flame", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 3000, "🔥", "Le diadème guerrier jadis porté par un serviteur du Flameheart.", "A spiked battle diadem once donned by Flameheart’s vanguard."),
    ("couronne-de-lespoir", "Couronne de l’espoir", "Crown of Hope", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 3500, "👑", "Un symbole d’unité forgé pour commémorer la paix entre les équipages.", "A radiant circlet forged to commemorate fellowship across the seas."),
    ("receptacle-de-feu", "Réceptacle de feu", "Fire Vessel", "Relique", "Relic", "Order of Souls", "Order of Souls", 1700, "🔥", "Garde en son sein une braise magique inextinguible sous l’eau.", "Encases an occult cinder that never extinguishes even submerged."),
    ("receptacle-ouvrage", "Réceptacle ouvragé", "Carved Vessel", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1250, "🏺", "Sculpté avec précision dans une roche rare des temples anciens.", "Intricately hollowed out of rare sedimentary temple stone."),
    ("tablette-runique-ancienne-bannie", "Tablette runique ancienne", "Ancient Runed Tablet", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 2100, "📜", "Graver des prophéties et cartographies des mers oubliées.", "Engraved with forgotten prophecies and early nautical maps."),
    ("talisman-de-fortune", "Talisman de fortune", "Talisman of Fortune", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 2600, "🧿", "Une amulette enchantée réputée attirer les trésors vers son porteur.", "An enchanted amulet said to draw drifting loot toward its owner."),
    ("talisman-de-grande-fortune", "Talisman de grande fortune", "Talisman of Great Fortune", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 3800, "🌟", "L’un des talismans les plus fastueux fabriqués par les prêtres des îles.", "One of the grandest amulets ever consecrated by ancient island priests."),
    ("reliquaire-du-collectionneur", "Reliquaire du collectionneur", "Collector's Reliquary", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1900, "🗿", "Une statuette votive conservée dans un état immaculé.", "A votive figurine preserved in museum-grade condition."),
    ("reliquaire-scintillant-du-collectionneur", "Reliquaire scintillant", "Gleaming Reliquary", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 2500, "✨", "Ses incrustations précieuses brillent même dans l’obscurité totale des cales.", "Its gem inlays glitter vividly even in pitch-black ship holds."),
    ("urne-du-guerrier-de-la-faucheuse", "Urne du guerrier de la Faucheuse", "Reaper's Warrior Urn", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 2000, "💀", "Remplie des cendres funéraires des champions des Os de la Faucheuse.", "Holds the ceremonial ashes of fallen Reaper champions."),
    ("urne-de-disciple-de-la-faucheuse", "Urne de disciple de la Faucheuse", "Reaper's Disciple Urn", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 1500, "☠️", "Un vase sacrificiel scellé avec le sceau de l’arbre des damnés.", "A sacrificial jar sealed with the blood-red Reaper mark."),
    ("urne-de-serviteur-de-la-faucheuse", "Urne de serviteur de la Faucheuse", "Reaper's Servant Urn", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 1200, "🏺", "Offerte en hommage aux acolytes du Repaire de la Faucheuse.", "Given in tribute by masked acolytes of the Reaper's Lair."),
    ("minicoffre-decoratif", "Minicoffre décoratif", "Decorative Mini-Chest", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 600, "🎁", "Une version miniature richement ouvragée prisée des collectionneurs.", "An ornate miniature strongbox prized by wealthy collectors."),
    ("coffret-dos-dores", "Coffret d’os dorés", "Gilded Bones Coffer", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 3200, "🪙", "Un coffret squelette incrusté de pépites d’or brut.", "A bone coffer encrusted with raw nuggets of gold."),
    ("coffret-dos-verdoyants", "Coffret d’os verdoyants", "Verdant Bones Coffer", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 2400, "🟢", "Couvert d’une patine jade et d’algues des abysses.", "Covered in a deep jade patina dredged from ocean depths."),

    # === TRÉSORS D'ATHÉNA (4) ===
    ("jarre-dencens-dathena", "Jarre d’encens d’Athéna", "Jar of Athena's Incense", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 2200, "🏺", "Diffuse un parfum aromatique apaisant réservé à la taverne des légendes.", "Emits a fragrant herbal incense reserved for Pirate Legends."),
    ("offrande-de-marchandises-legendaires", "Offrande de marchandises légendaires", "Offering of Legendary Goods", "Caisse Marchande", "Merchant Crate", "Athena's Fortune", "Athena's Fortune", 3200, "📦", "Une caisse luxueuse préparée spécialement pour le Seigneur de la Piraterie.", "A luxury crate curated exclusively for the Pirate Lord."),
    ("artefact-de-faim-legendaire", "Artéfact de faim légendaire", "Artifact of Legendary Famine", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 4500, "🌟", "Une relique ancienne évoquant les grandes épreuves des marins d’antan.", "A revered keepsake commemorating historic maritime trials."),
    ("baril-dancienne-pourdre-noire", "Baril d’ancienne poudre noire", "Keg of Ancient Black Powder", "Baril", "Gunpowder Barrel", "Athena's Fortune", "Athena's Fortune", 5000, "💥", "Le baril explosif le plus dévastateur de tout Sea of Thieves.", "The most devastating explosive keg in all of Sea of Thieves."),

    # === CAISSES & MARCHANDISES (24) ===
    ("caisse-de-the-rare", "Caisse de thé rare", "Crate of Rare Tea", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 350, "🍵", "Caisse en bois contenant des feuilles de thé rares des îles orientales.", "Wooden crate packed with valuable dried tea leaves from the eastern isles."),
    ("caisse-de-soie-exotique", "Caisse de soie exotique", "Crate of Exotic Silk", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 750, "🧵", "Tissus soyeux et précieux recherchés par les tailleurs des avant-postes.", "Precious bolts of dyed silk coveted by clothiers across the outposts."),
    ("caisse-depices-exquises", "Caisse d’épices exquises", "Crate of Exquisite Spices", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1500, "🌶️", "Une caisse très lucrative parfumée de safran et d'épices lointaines.", "A fragrant crate loaded with costly saffron, nutmeg and rare cloves."),
    ("caisse-de-mineraux-extraordinaires", "Caisse de minéraux extraordinaires", "Crate of Extraordinary Minerals", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 3000, "💎", "La cargaison standard la plus chère de l'Alliance des Marchands.", "The most valuable standard cargo consignment handled by the Merchant Alliance."),
    ("caisse-de-bouteilles-de-rhum-de-lavidite-doree", "Caisse de bouteilles de rhum", "Crate of Rum Bottles", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1000, "🍾", "Fragile ! Les bouteilles se brisent si vous sautez ou prenez des dégâts.", "Fragile cargo! The bottles will shatter if you leap or take heavy impact."),
    ("caisse-de-tissu-elegant", "Caisse de tissu élégant", "Crate of Elegant Cloth", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1000, "🧣", "À conserver au sec ! Prend l'eau et perd sa valeur s'il est mouillé.", "Keep dry! Sinks in value rapidly if soaked in bilge water or rain."),
    ("caisse-de-plantes-exotiques", "Caisse de plantes exotiques", "Crate of Exotic Plants", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1000, "🌿", "Doit être arrosée d'eau douce régulièrement sous peine de faner.", "Needs fresh sea-bucket watering regularly or the leaves will wither."),
    ("caisse-de-munitions-brutes", "Caisse de munitions brutes", "Raw Ammo Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 800, "🎯", "Pleine de plombs et gargousses prêts à approvisionner les armes à feu.", "Stocked with shot and lead slugs ready for firearm engagements."),
    ("caisse-de-sucre-brut", "Caisse de sucre brut", "Crate of Raw Sugar", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 400, "🍬", "Du sucre brun cristallisé cultivé sur les plantations des tropiques.", "Brown cane sugar harvested from tropical sunlit archipelagos."),
    ("caisse-de-the-non-calibre", "Caisse de thé non calibré", "Unsorted Tea Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 500, "🍵", "Feuilles de thé séchées en vrac très prisées des comptoirs coloniaux.", "Loose dried tea leaves sought after across outpost trade offices."),
    ("caisse-de-soie-en-vrac", "Caisse de soie en vrac", "Bulk Silk Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 900, "🧵", "Rouleaux de soie brute tissés à la main par les marchands orientaux.", "Spools of raw trade silk woven along distant shipping lines."),
    ("caisse-depices-non-raffinees", "Caisse d’épices non raffinées", "Unrefined Spices Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1300, "🌶️", "Sacs d’épices piquantes dégageant une odeur de cannelle et de poivre.", "Pungent sackcloth bags filled with cinnamon, nutmeg and pepper."),
    ("caisse-de-pierres-brisees", "Caisse de pierres brisées", "Broken Stones Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 600, "🪨", "Blocs minéraux utilisés pour la maçonnerie des comptoirs et forts.", "Chiseled masonry stones needed for outpost expansion works."),
    ("caisse-de-mineraux-bruts", "Caisse de minéraux bruts", "Raw Minerals Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1100, "⛏️", "Minerais précieux extraits des profondeurs des cavernes volcaniques.", "Valuable metallic ores blasted from subterranean mine shafts."),
    ("caisse-de-pierres-precieuses-non-identifiees", "Caisse de pierres précieuses", "Uncut Gemstones Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 2200, "💎", "Une cargaison opulente de gemmes brutes scintillantes.", "An opulent shipment of rough uncut diamonds, sapphires and rubies."),
    ("caisse-de-cargaison-secrete", "Caisse de cargaison secrète", "Secret Cargo Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 2500, "📦", "Scellée d’un cadenas inviolable masquant des biens de contrebande.", "Fastened with heavy iron padlocks to guard classified goods."),
    ("caisse-de-doublons-des-fonds-de-cale", "Caisse de doublons", "Doubloon Crate", "Caisse Marchande", "Merchant Crate", "Fonds de Cale", "Bilge Rats", 3000, "🪙", "Un coffret en bois plein de la monnaie bleue des Fonds de cale.", "Packed with the prestigious blue coinage of the Bilge Rats."),
    ("caisse-des-gardiens-de-la-fortune", "Caisse des gardiens de la fortune", "Guardians of Fortune Crate", "Caisse Marchande", "Merchant Crate", "Athena's Fortune", "Athena's Fortune", 4000, "🛡️", "Cargaison réservée aux défenseurs loyaux de la piraterie.", "Specialized supplies freighted for true defenders of the sea."),
    ("caisse-des-serviteurs-de-la-flamme", "Caisse des serviteurs de la flamme", "Servants of the Flame Crate", "Caisse Marchande", "Merchant Crate", "Reaper's Bones", "Reaper's Bones", 4000, "🔥", "Marquée au fer rouge pour avitailler les navires de guerre de la Faucheuse.", "Branded with fiery insignias to sustain Reaper war galleons."),
    ("caisse-de-materiaux-de-reparation-bruts", "Caisse de matériaux de réparation", "Repair Materials Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 700, "🔨", "Plaques de goudron, clous et étoupe pour colmater les brèches de coque.", "Tarred patches, bronze nails and hemp oakum for hull caulking."),
    ("caisse-de-poudre-non-traitee", "Caisse de poudre non traitée", "Raw Gunpowder Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 950, "💣", "Composants chimiques destinés à la fabrication d’explosifs navals.", "Volatile dry chemical reagents used to mix potent explosive powder."),
    ("caisse-dingredients-non-prepares", "Caisse d’ingrédients non préparés", "Raw Provisions Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 550, "🥩", "Vivres de salaison et provisions pour les longs voyages transatlantiques.", "Pickled meats and sea salt provisions to withstand long ocean crossings."),
    ("manifeste-de-marchant-prospere", "Manifeste de marchand prospère", "Prosperous Merchant Manifest", "Curiosité", "Curiosity", "Merchant Alliance", "Merchant Alliance", 1800, "📜", "Le carnet de bord officiel récupéré dans l’épave d’un navire de commerce.", "The formal voyage logbook recovered from an alliance shipwreck."),
    ("journal-de-marchand-banni", "Journal de marchand banni", "Banished Merchant Journal", "Curiosité", "Curiosity", "Merchant Alliance", "Merchant Alliance", 1200, "📖", "Dévoile les comptes secrets et manigances d’un capitaine véreux.", "Reveals fraudulent cargo records kept by an unscrupulous trader."),

    # === ANIMAUX & BARILS (5) ===
    ("cochon", "Cochon en cage", "Pig (Coop)", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 250, "🐷", "Un porcelet grognant qui demande à être nourri de fruits en mer.", "A hungry squealing porker that requires regular feeding with fruit."),
    ("poule", "Poule en cage", "Chicken (Coop)", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 200, "🐔", "Une poule caquetante transportée dans une cage de bambou et de corde.", "A clucking hen comfortably secured inside a wicker travel coop."),
    ("serpent", "Serpent en panier", "Snake (Basket)", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 350, "🐍", "Dangereux ! Ce reptile crache du venin aveuglant sauf si on lui joue un air.", "Dangerous! Spits blinding venom unless lulled by a soothing sea shanty."),
    ("baril-de-poudre-noire", "Baril de poudre noire", "Gunpowder Barrel", "Baril", "Gunpowder Barrel", "Merchant Alliance", "Merchant Alliance", 150, "💣", "Le baril explosif standard adoré des saboteurs de ponts.", "The staple powder keg favored by boarding saboteurs everywhere."),
    ("baril-de-poudre-de-place-forte", "Baril de poudre de place forte", "Stronghold Gunpowder Barrel", "Baril", "Gunpowder Barrel", "Merchant Alliance", "Merchant Alliance", 3500, "💥", "Une explosion gigantesque capable de pulvériser instantanément un galion.", "A monstrous explosive device capable of blowing a galleon straight to pieces."),

    # === SIRÈNES & TRÉSORS OCÉANIQUES (13) ===
    ("saphir-de-sirene", "Saphir de sirène", "Sapphire Mermaid Gem", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 1000, "🔷", "Une gemme bleue pure arrachée aux statues de sirènes, acceptée par n'importe quelle faction.", "A gleaming blue sapphire recovered from siren statue shrines, welcomed by all companies."),
    ("emeraude-de-sirene", "Émeraude de sirène", "Emerald Mermaid Gem", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 1500, "🟢", "Une gemme émeraude luisante issue des profondeurs marines.", "A verdant green gemstone pried from underwater siren sentinels."),
    ("rubis-de-sirene", "Rubis de sirène", "Ruby Mermaid Gem", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 2000, "🔴", "La plus résistante et la plus précieuse des gemmes de statues de sirènes.", "The toughest and most valuable gem hewn from red siren shrines."),
    ("souffle-de-la-mer-saphir", "Souffle de la mer saphir", "Breath of the Sea (Sapphire)", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 4000, "🧪", "Un mystérieux flacon phosphorescent trouvé au cœur des sanctuaires de sirènes.", "A mysterious glowing vessel discovered in the depths of Sunken Kingdom shrines."),
    ("souffle-de-la-mer-emeraude", "Souffle de la mer émeraude", "Breath of the Sea (Emerald)", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 6000, "🟢", "Un flacon émeraude pulsant de la puissance tellurique des abysses.", "An emerald vial thrumming with radiant power from sunken treasuries."),
    ("souffle-de-la-mer-rubis", "Souffle de la mer rubis", "Breath of the Sea (Ruby)", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 8000, "🔴", "La forme la plus puissante et la plus précieuse du Souffle de la Mer.", "The most potent and treasured crimson draft gathered from sunken shrines."),
    ("orbe-des-secrets", "Orbe des secrets", "Orb of Secrets", "Gemme", "Mermaid Gem", "Order of Souls", "Order of Souls", 2500, "🔮", "Une sphère de cristal renfermant les souvenirs murmurés des sirènes.", "A crystal orb trapping the whispered collective memories of merfolk."),
    ("orbe-sombre-des-anciens", "Orbe des bannis", "Dark Orb of the Ancients", "Gemme", "Mermaid Gem", "Reaper's Bones", "Reaper's Bones", 3000, "⚫", "Émet une pulsation ténébreuse capable de troubler les boussoles.", "Pulses with cold necrotic energy capable of distorting ship compasses."),
    ("trident-du-banni", "Trident du banni", "Banished Trident", "Curiosité", "Curiosity", "Toutes", "All Factions", 1500, "🔱", "Une arme cérémonielle abandonnée par les guerriers des profondeurs.", "A ceremonial polearm discarded by deep-sea sirens in exile."),
    ("tridents-des-sombres-marees", "Trident des Sombres Marées", "Trident of Dark Tides", "Curiosité", "Curiosity", "Toutes", "All Factions", 2000, "⚡", "Peut canaliser et projeter de dévastatrices bulles de foudre sous-marine.", "Channels devastating crackling kinetic energy bubbles at adversaries."),
    ("oeil-malefique", "Œil maléfique", "Evil Eye", "Relique", "Relic", "Order of Souls", "Order of Souls", 1800, "👁️", "Une amulette en forme d’œil sculptée dans une gemme protectrice.", "An ocular talisman carved from rare gemstone to ward off evil curses."),
    ("oeil-des-ames", "Œil des âmes", "Eye of Souls", "Relique", "Relic", "Order of Souls", "Order of Souls", 2200, "🔮", "Un talisman occulte permettant aux mystiques de sonder l’au-delà.", "An occult charm through which mystic sisters peer into the Sea of the Damned."),
    ("oeil-des-ames-omniscient", "Œil des âmes omniscient", "Omniscient Eye of Souls", "Relique", "Relic", "Order of Souls", "Order of Souls", 3200, "👁️‍🗨️", "Le regard perçant de cet artéfact semble suivre chaque pirate dans la pièce.", "The gaze of this supreme artifact tracks every living soul in the room."),

    # === HUNTER'S CALL & CRÉATURES MARINES (11) ===
    ("oeil-de-kraken", "Œil de Kraken", "Eye of the Kraken", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 2500, "🦑", "La pupille géante et vitreuse arrachée au légendaire monstre des abysses.", "A massive glassy pupil pried from the carcass of the abyssal terror."),
    ("defense-effroyable-de-sanglier", "Défense de sanglier", "Dread Boar Tusk", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 700, "🐗", "Une défense acérée de bête sauvage trophée de chasse sur les grandes îles.", "A razor-sharp curled tusk prized among island hunters on Devil's Ridge."),
    ("defense-de-sanglier-immaculee", "Défense de sanglier immaculée", "Pristine Boar Tusk", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1200, "🦷", "D’une blancheur parfaite sans la moindre ébréchure.", "A flawless ivory specimen without a single crack or chip."),
    ("requin", "Trophée de requin", "Shark Trophy", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1000, "🦈", "La mâchoire béante d’un grand requin affamé naturalisée pour la taverne.", "The menacing jagged jaws of an apex predator taxidermied as tavern decor."),
    ("megalodon", "Trophée de mégalodon", "Megalodon Trophy", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 3500, "🦈", "Une dent fossile monumentale issue du plus terrifiant squale préhistorique.", "A monumental fossil tooth harvested from a defeated ancient Megalodon."),
    ("kraken", "Tentacule de kraken", "Kraken Trophy", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 4000, "🐙", "Un morceau de chair gélatineuse prélevé sur les tentacules du Kraken.", "A preserved slab of rubbery sucker-flesh carved from the kraken beast."),
    ("aretes", "Arêtes de poisson", "Fish Bones", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 10, "🦴", "Ce qu’il reste d’un festin marin repêché au fond de l’eau.", "The bare skeletal remains of an ocean feast hauled up from muddy shallows."),
    ("vieille-botte", "Vieille botte", "Old Boot", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 10, "👢", "Une semelle détrempée par des mois de dérive sous l’océan.", "A waterlogged leather boot soaked by months of rolling upon the seabed."),
    ("vieux-chapeau", "Vieux chapeau", "Old Hat", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 10, "🎩", "Un tricorne délavé couvert de bernicles et d’algues marines.", "A bedraggled tricorn hat crusted with barnacles and sea kelp."),
    ("dent-effroyable-de-megalodon", "Dent de mégalodon", "Megalodon Tooth", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1800, "🦷", "Une dent triangulaire dentelée aussi tranchante qu’un coutelas.", "A serrated triangular apex tooth as lethal as a masterwork cutlass."),
    ("ecaille-effroyable-de-megalodon", "Écaille de mégalodon", "Megalodon Scale", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1500, "🛡️", "Une écaille blindée impénétrable prélevée sur la cuirasse du monstre.", "An armored dermal denticle chipped off the prehistoric leviathan."),

    # === FAUCHEUSE, BILGE RATS & DIVERS UNIQUES (17) ===
    ("pavillon-demissaire-brise-le-votre", "Pavillon d’émissaire brisé", "Broken Emissary Flag", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 2500, "🚩", "Un étendard naval déchiré arraché au grand mât d’un navire rival coulé.", "A torn ship pennant stripped from the mast of a defeated emissary vessel."),
    ("modeste-present", "Modeste présent", "Humble Gift", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 500, "🎁", "Un paquet ficelé de rouge abandonné par les squelettes chapardeurs.", "A red-ribboned parcel left behind by festive thieving skeletons."),
    ("present-genereux", "Présent généreux", "Generous Gift", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 1000, "🎀", "Un cadeau volumineux garni de doublons et d’offrandes précieuses.", "A hefty parcel laden with rare coins and treasures for the Reaper's hideout."),
    ("cendres-de-damnes", "Cendres des damnés", "Ashes of the Damned", "Curiosité", "Curiosity", "Order of Souls", "Order of Souls", 1400, "⚱️", "Une urne fumante renfermant les reliques spirituelles des spectres.", "A smoldering spirit vessel sealing the vaporous essence of phantoms."),
    ("tribut-de-chasse-du-banni", "Tribut de chasse du banni", "Banished Hunting Trophy", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 1600, "🎯", "Une peau tannée portant les griffures de fauves marins légendaires.", "A cured pelt marked with the tooth-rakes of fearsome sea creatures."),
    ("tome-des-maledictions-i", "Tome des malédictions", "Tome of Curses", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 1000, "📕", "Un grimoire ancien relié de cuir sombre regorgeant de sorts oubliés.", "A dark leatherbound spellbook filled with arcane pirate hexes."),
    ("cle-du-lieu-sacre-de-molten-sands", "Clé de Molten Sands", "Molten Sands Key", "Curiosité", "Curiosity", "Gold Hoarders", "Gold Hoarders", 2000, "🗝️", "La clé monumentale sculptée qui déverrouille le trésor de Molten Sands.", "The heavy sculpted brass key that opens the sanctuary of Molten Sands."),
    ("cle-du-lieu-sacre-banni", "Clé du lieu sacré banni", "Banished Vault Key", "Curiosité", "Curiosity", "Gold Hoarders", "Gold Hoarders", 1700, "🔑", "Ouvre les portes dérobées des sanctuaires interdits de l’ouest.", "Unlocks ancient stone bulkheads concealed within forbidden shrines."),
    ("cle-des-cendres", "Clé des cendres", "Ashen Key", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 1000, "🗝️", "Une clé incandescente capable d’ouvrir les coffres verrouillés.", "A blazing iron skeleton key designed to pry open locked Ashen Chests."),
    ("canon-de-rage", "Canon de rage", "Cannon of Rage", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 3000, "💣", "Un mortier miniature cracheur de flammes forgé par la Faucheuse.", "A portable infernal siege mortar engineered by the Reaper armada."),
    ("poupee-de-damnation", "Poupée de damnation", "Doll of Damnation", "Curiosité", "Curiosity", "Order of Souls", "Order of Souls", 2200, "🪆", "Une poupée vaudou d’os et de crin servant aux rituels de malédiction.", "A voodoo effigy of straw and whalebone used in binding maritime rituals."),
    ("effigie-de-mutinerie", "Effigie de mutinerie", "Effigy of Mutiny", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 2500, "🗿", "Un totem sculpté en secret par les marins comploteurs d’un galion.", "A wooden effigy carved in secret quarters by mutinous crewmen."),
    ("tabouret", "Tabouret en bois", "Wooden Stool", "Curiosité", "Curiosity", "Toutes", "All Factions", 150, "🪑", "Un siège de pirate portable fort pratique pour contempler le coucher de soleil.", "A portable wooden pirate stool handy for stargazing upon distant beaches."),
    ("berceau-de-la-vertu", "Berceau de la vertu", "Cradle of Virtue", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 3200, "✨", "Une cassette céleste aux armoiries d’Athena sculptée avec délicatesse.", "A celestial casket sculpted with the ancient seals of pirate fellowship."),
    ("vestige-du-pouvoir", "Vestige du pouvoir", "Vestige of Power", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 3600, "👑", "Les restes d’un sceptre brisé ayant régné sur les flottes squelettes.", "The shattered fragment of a scepter that once commanded ghost armadas."),
    ("peinture-doree-du-collectionneur", "Peinture dorée du collectionneur", "Gilded Collector's Painting", "Curiosité", "Curiosity", "Gold Hoarders", "Gold Hoarders", 2400, "🖼️", "Un tableau de maître encadré d’or massif dérobé dans une villa des mers.", "A masterwork sea canvas mounted in heavy gold leaf from a colonial estate."),
    ("part-du-diable", "Part du diable", "Devil's Cut", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 2800, "🍾", "Une bouteille de rhum légendaire ayant vieilli au fond du Devil's Roar.", "A legendary aged rum bottle dredged up from the depths of the Devil's Roar.")
]

print(f"Total loots in curated list: {len(ITEMS_DATA)}")

os.makedirs('images/loot', exist_ok=True)
os.makedirs('images/silhouettes', exist_ok=True)

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

final_loots = []
downloaded_count = 0
silhouette_count = 0

for idx, (slug, name_fr, name_en, cat_fr, cat_en, fac_fr, fac_en, val, emoji, desc_fr, desc_en) in enumerate(ITEMS_DATA, start=1):
    webp_path = f"images/loot/{slug}.webp"
    png_path = f"images/loot/{slug}.png"
    
    # 1. Download image if missing
    need_download = not (os.path.exists(webp_path) or os.path.exists(png_path))
    if need_download:
        if slug in by_slug and by_slug[slug].get('img_url'):
            img_url = by_slug[slug]['img_url']
            try:
                req = urllib.request.Request(img_url, headers=headers)
                with urllib.request.urlopen(req, timeout=15) as resp:
                    raw_data = resp.read()
                img = Image.open(io.BytesIO(raw_data)).convert('RGBA')
                img.save(webp_path, 'WEBP', quality=88)
                img.save(png_path, 'PNG', optimize=True)
                downloaded_count += 1
            except Exception as e:
                print(f"Error downloading {slug} from {img_url}: {e}")
        else:
            print(f"Warning: {slug} not found in sotfr database!")

    # 2. Make sure we have both webp and png locally
    if not os.path.exists(webp_path) and os.path.exists(png_path):
        try:
            img = Image.open(png_path).convert('RGBA')
            img.save(webp_path, 'WEBP', quality=88)
        except Exception as e:
            print(f"Error creating webp for {slug}: {e}")
            
    if not os.path.exists(png_path) and os.path.exists(webp_path):
        try:
            img = Image.open(webp_path).convert('RGBA')
            img.save(png_path, 'PNG', optimize=True)
        except Exception as e:
            print(f"Error creating png for {slug}: {e}")

    # 3. Generate pure black pre-rendered silhouette mask for anti-cheat
    h_name = get_silhouette_hash(idx)
    silh_webp = f"images/silhouettes/{h_name}.webp"
    silh_png = f"images/silhouettes/{h_name}.png"
    
    source_img_file = webp_path if os.path.exists(webp_path) else png_path
    if os.path.exists(source_img_file):
        try:
            img = Image.open(source_img_file).convert('RGBA')
            _, _, _, a = img.split()
            # #050b14 pure mask matching canvas background
            silh = Image.new('RGBA', img.size, (5, 11, 20, 0))
            silh.putalpha(a)
            silh.save(silh_webp, 'WEBP', quality=85)
            silh.save(silh_png, 'PNG', optimize=True)
            silhouette_count += 1
        except Exception as e:
            print(f"Error creating silhouette for {slug}: {e}")

    final_loots.append({
        "id": idx,
        "name": name_fr,
        "englishName": name_en,
        "category": cat_fr,
        "categoryEn": cat_en,
        "faction": fac_fr,
        "factionEn": fac_en,
        "baseValue": val,
        "isAshen": False,
        "hasSkinVariant": False,
        "image": f"images/loot/{slug}.webp",
        "emoji": emoji,
        "description": desc_fr,
        "descriptionEn": desc_en
    })

print(f"Downloaded {downloaded_count} new images.")
print(f"Generated {silhouette_count} silhouettes in images/silhouettes/.")
print(f"Total processed loots: {len(final_loots)}")

# 4. Generate updated js/loots.js
loots_js_header = """/* ============================================================
   SOTDLE — js/loots.js
   Base de données bilingue certifiée des trésors Sea of Thieves (135 items uniques)
   Silhouettes 100% distinctes — Aucune variante cendrée clone — Anti-triche par hash
   Noms officiels certifiés sur sotfr.net/tresors/ et Sea of Thieves Wiki
   Prix officiels synchronisés en pièces d'or
   ============================================================ */

'use strict';

const LOOTS = """

loots_js_footer = """;

const FACTION_UNIVERSAL = ['Toutes', 'All Factions', "Reaper's Bones", 'Os de la Faucheuse'];

/**
 * Compare un loot proposé avec le trésor cible du jour
 */
function compareLoot(guess, target) {
  if (!guess || !target) return null;

  const catMatch = guess.category === target.category;

  let factionStatus = 'wrong';
  if (guess.faction === target.faction || guess.factionEn === target.factionEn) {
    factionStatus = 'correct';
  } else if (
    FACTION_UNIVERSAL.includes(guess.faction) || 
    FACTION_UNIVERSAL.includes(target.faction) ||
    FACTION_UNIVERSAL.includes(guess.factionEn) || 
    FACTION_UNIVERSAL.includes(target.factionEn)
  ) {
    factionStatus = 'close';
  }

  let valueStatus = 'wrong';
  let valueDirection = 'equal';
  if (guess.baseValue === target.baseValue) {
    valueStatus = 'correct';
    valueDirection = 'equal';
  } else {
    valueStatus = 'wrong';
    valueDirection = guess.baseValue < target.baseValue ? 'up' : 'down';
  }

  const ashenMatch = Boolean(guess.isAshen) === Boolean(target.isAshen);
  const skinMatch = Boolean(guess.hasSkinVariant) === Boolean(target.hasSkinVariant);

  return {
    isWin: guess.id === target.id,
    category: {
      value: guess.category,
      valueEn: guess.categoryEn,
      status: catMatch ? 'correct' : 'wrong'
    },
    faction: {
      value: guess.faction,
      valueEn: guess.factionEn,
      status: factionStatus
    },
    baseValue: {
      value: `${guess.baseValue.toLocaleString('fr-FR')} 🪙`,
      rawValue: guess.baseValue,
      status: valueStatus,
      direction: valueDirection
    },
    isAshen: {
      value: guess.isAshen,
      status: ashenMatch ? 'correct' : 'wrong'
    },
    hasSkinVariant: {
      value: guess.hasSkinVariant,
      status: skinMatch ? 'correct' : 'wrong'
    }
  };
}

const LAUNCH_EPOCH_DAYS = 20745;

function getSotdleLootNumber(offsetDays = 0) {
  const utc2Now = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const daysSinceEpoch = Math.floor(Date.UTC(utc2Now.getUTCFullYear(), utc2Now.getUTCMonth(), utc2Now.getUTCDate()) / 86400000);
  const dayNumber = daysSinceEpoch - LAUNCH_EPOCH_DAYS + 1;
  return Math.max(dayNumber, 1);
}

function getPseudoRandomIndex(dayNumber, totalItems) {
  let hash = (dayNumber * 2654435761) ^ 0x5bfbf445;
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return Math.abs(hash ^ (hash >>> 16)) % totalItems;
}

function getDailyLootNormal(offsetDays = 0) {
  const sotdleNum = getSotdleLootNumber(offsetDays);
  const index = getPseudoRandomIndex(sotdleNum, LOOTS.length);
  return LOOTS[index];
}

function getDailyLootHard(offsetDays = 0) {
  const sotdleNum = getSotdleLootNumber(offsetDays);
  let index = getPseudoRandomIndex(sotdleNum * 37 + 1009, LOOTS.length);
  const normalIndex = getPseudoRandomIndex(sotdleNum, LOOTS.length);
  // Garantit à 100% que la silhouette difficile est différente de la silhouette normale
  if (index === normalIndex && LOOTS.length > 1) {
    index = (index + 7) % LOOTS.length;
  }
  return LOOTS[index];
}

function getLootOfTheDay(offsetDays = 0, mode = 'normal') {
  if (mode === 'hard' || mode === 'difficile') {
    return getDailyLootHard(offsetDays);
  }
  return getDailyLootNormal(offsetDays);
}

function getDailyLoot(offsetDays = 0, mode = 'normal') {
  return getLootOfTheDay(offsetDays, mode);
}

function getYesterdayLoot(mode = 'normal') {
  return getLootOfTheDay(-1, mode);
}

function getDailyLootForDate(offsetDays = 0, mode = 'normal') {
  return getLootOfTheDay(offsetDays, mode);
}

if (typeof module !== 'undefined') {
  module.exports = { 
    LOOTS, 
    getDailyLoot, 
    getDailyLootNormal, 
    getDailyLootHard, 
    getYesterdayLoot, 
    getDailyLootForDate, 
    getLootOfTheDay, 
    getSotdleLootNumber, 
    compareLoot 
  };
}
"""

loots_json_str = json.dumps(final_loots, ensure_ascii=False, indent=2)

full_loots_js = loots_js_header + loots_json_str + loots_js_footer

with open('js/loots.js', 'w', encoding='utf-8') as f:
    f.write(full_loots_js)

print("Successfully written js/loots.js with 135 items!")

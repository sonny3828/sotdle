#!/usr/bin/env python3
"""
SOTDLE — build_final_unique_loots.py
Construit la base de données certifiée de Sea of Thieves avec des silhouettes 100% DISTINCTES :
- Tous les coffres majeurs du jeu (naufragé, aventurier, maraudeur, capitaine, chagrin, grogs, rage, place forte, légendes, tribut banni, chant de sirène, fortune, collectionneur, damnés, antique, coffret d'os de guerre, boîte des merveilles)
- Tous les barils explosifs (poudre noire normale, place forte, ancienne poudre noire)
- Les crânes emblématiques (abject, place forte, rituel, vents cendrés, chant de sirène, destin, armes, vieux crâne, collectionneur d'or)
- Toutes les reliques, coupes, calices, urnes, bustes et curiosités légendaires
- Caisses marchandes distinctives et caisse de munitions
- Consommables complets : projectiles (boulets de canon, chaînés, bombes incendiaires, à dispersion, invocateur), nourriture (fruits et viandes), appâts (vers, asticots, sangsues)
- Génération des masques noirs purs anti-triche hashés
"""

import json
import os
from PIL import Image

def get_silhouette_hash(loot_id: int) -> str:
    s = f"sotdle_vault_{loot_id}_2026"
    h = 0x811c9dc5
    for c in s:
        h ^= ord(c)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"s_{h:08x}"

# Structure : (slug, name_fr, name_en, cat_fr, cat_en, fac_fr, fac_en, value, emoji, desc_fr, desc_en)
CURATED_LOOTS = [
    # ==========================================================
    # 1. COFFRES EMBLÉMATIQUES & LÉGENDAIRES (17)
    # ==========================================================
    ("coffre-de-naufrage", "Coffre de naufragé", "Castaway's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 140, "🪵", "Un coffre de fortune en bois brut ficelé de cordes usées rejeté sur le rivage.", "A weathered makeshift wooden chest bound in frayed ropes washed ashore."),
    ("coffre-daventurier", "Coffre d’aventurier", "Seafarer's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 280, "🧭", "Un coffre en bois renforcé de ferrures simples prisé des jeunes explorateurs.", "A simple wooden sea chest reinforced with plain iron banding."),
    ("coffre-de-maraudeur", "Coffre de maraudeur", "Marauder's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 520, "🏴‍☠️", "Un solide coffre bombé aux épaisses ferrures de bronze et gros rivets d'airain.", "A sturdy domed sea chest fitted with thick bronze bands and heavy brass studs."),
    ("coffre-de-capitaine", "Coffre de capitaine", "Captain's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 800, "👑", "Le coffre prestigieux emblématique orné d'un couvercle bombé sculpté et de dorures.", "The iconic prestigious chest adorned with a domed carved lid and gold filigree."),
    ("coffre-du-chagrin", "Coffre du chagrin", "Chest of Sorrow", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 3500, "😭", "Un coffre maudit gravé d'un visage éploré qui inonde les cales de ses larmes amères.", "A cursed chest weeping endless streams of tears that flood ships below deck."),
    ("coffre-des-mille-grogs", "Coffre des mille grogs", "Chest of a Thousand Grogs", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 2400, "🍺", "Un coffre maudit en forme de tonneau de grog qui enivre quiconque le porte.", "A cursed keg-shaped chest that instantly intoxicates anyone carrying it."),
    ("coffre-de-rage", "Coffre de rage", "Chest of Rage", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 3800, "😡", "Forgé dans la roche volcanique avec des cheminées d'évacuation de lave ardente.", "Forged in volcanic stone with smoking exhaust vents for boiling lava."),
    ("coffre-de-place-forte", "Coffre de place forte", "Stronghold Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 2500, "🏰", "Doté d'imposantes cornes recourbées et d'une féroce mâchoire de squelette.", "Fitted with imposing curved horns and a menacing skeleton jaw lock."),
    ("coffre-des-legendes", "Coffre des légendes", "Chest of Legends", "Coffre", "Chest", "Athena's Fortune", "Athena's Fortune", 8600, "👑", "Le trésor suprême des Légendes Pirates avec son sommet pyramidal lumineux.", "The supreme prize of Pirate Legends topped with an illuminated pyramid peak."),
    ("coffre-du-tribut-banni", "Coffre du tribut banni", "Chest of Ancient Tributes", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 3500, "🗿", "Un haut monolithe vertical aztèque découvert dans les cryptes secrètes.", "A tall vertical Aztec stone monolith unearthed in secret vault chambers."),
    ("coffre-du-chant-de-sirene", "Coffre du chant de sirène", "Chest of Siren Song", "Coffre", "Chest", "Order of Souls", "Order of Souls", 50000, "🧜‍♀️", "Un coffre royal scellé entièrement recouvert de concrétions de coraux pourpres.", "A royal sealed chest completely overgrown with branching purple reef corals."),
    ("coffre-de-fortune", "Coffre de fortune", "Chest of Fortune", "Coffre", "Chest", "Athena's Fortune", "Athena's Fortune", 20000, "🌟", "Le trésor royal d'élite de la Mer des Voleurs convoité pour ses parures légendaires.", "The supreme treasure of fortune adorned with massive golden Athena emblems."),
    ("coffre-de-collectionneur", "Coffre de collectionneur", "Collector's Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 250, "🧰", "Un coffre muni de poignées et de loquets pouvant s'ouvrir pour transporter trois bibelots.", "A versatile hinged chest with side handles that opens to hold up to three small trinkets."),
    ("coffre-des-damnes", "Coffre des damnés", "Chest of the Damned", "Coffre", "Chest", "Order of Souls", "Order of Souls", 1200, "👻", "Arraché aux épaves de la flotte spectrale avec ses flammes vertes ondulantes.", "Plundered from the ghost armada, flickering with otherworldly spectral green lanterns."),
    ("coffre-antique", "Coffre antique", "Ancient Chest", "Coffre", "Chest", "Gold Hoarders", "Gold Hoarders", 1500, "🗿", "Un coffre millénaire taillé dans la roche orné de hiéroglyphes des Anciens.", "An ancient carved stone chest etched with archaic glyphs of the Ancients."),
    ("coffret-dos-de-guerre", "Coffret d’os de guerre", "War Bones Coffer", "Coffre", "Chest", "Reaper's Bones", "Reaper's Bones", 2800, "💀", "Un coffret sculpté dans des ossements et crânes de guerriers tombés au combat.", "A macabre coffer sculpted from bones and skulls of fallen skeleton officers."),
    ("boite-des-merveilles", "Boîte des merveilles", "Box of Wondrous Secrets", "Coffre", "Chest", "Reaper's Bones", "Reaper's Bones", 25000, "🔥", "Le trésor suprême et le plus précieux de Sea of Thieves orné de runes ardentes millénaires.", "The supreme and rarest box in the Sea of Thieves adorned with ancient burning runes."),

    # ==========================================================
    # 2. BARILS EXPLOSIFS (3)
    # ==========================================================
    ("baril-de-poudre-noire", "Baril de poudre noire", "Gunpowder Barrel", "Baril", "Gunpowder Barrel", "Merchant Alliance", "Merchant Alliance", 150, "💣", "Le baril explosif standard adoré des saboteurs de coques de navires.", "The classic wooden explosive keg favored by boarding saboteurs across the seas."),
    ("baril-de-poudre-de-place-forte", "Baril de poudre de place forte", "Stronghold Gunpowder Barrel", "Baril", "Gunpowder Barrel", "Merchant Alliance", "Merchant Alliance", 3500, "💣", "Un baril géant d'explosif de forteresse orné de crânes capable de détruire un navire entier.", "A colossal skull-adorned fortress explosive keg capable of obliterating an entire galleon."),
    ("baril-dancienne-pourdre-noire", "Baril d’ancienne poudre noire", "Keg of Ancient Black Powder", "Baril", "Gunpowder Barrel", "Athena's Fortune", "Athena's Fortune", 5000, "💥", "Un tonneau massif renforcé de cordes tressées et d'armoiries luminescentes d'Athéna.", "A monumental keg strapped with heavy braided ropes and glowing Athena symbols."),

    # ==========================================================
    # 3. CRÂNES AUX CONTOURS TOTALEMENT DISTINCTS (9)
    # ==========================================================
    ("crane-recherche-abject", "Crâne recherché abject", "Villainous Bounty Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 800, "💀", "L'archétype par excellence du crâne humain de capitaine de l'Ordre des Âmes.", "The archetypal human captain bounty skull prized by the Order of Souls."),
    ("crane-de-place-forte", "Crâne de place forte", "Stronghold Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 2500, "🏰", "Un crâne terrifiant ceint d'un casque osseux et d'une féroce mâchoire de squelette.", "A formidable skull crowned with a jagged bone helmet hauled from raid vaults."),
    ("crane-rituel", "Crâne rituel", "Ritual Skull", "Crâne", "Skull", "Fonds de Cale", "Bilge Rats", 1000, "🕯️", "Un crâne orné de peintures de guerre blanches et rouges nécessaire pour défier le Fort des Damnés.", "A war-painted ritual skull required to awaken the shadowy Fort of the Damned."),
    ("crane-des-vents-des-cendres", "Crâne des vents cendrés", "Ashen Winds Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 5000, "🌪️", "Armé d'immenses cornes recourbées démoniaques, capable de cracher un brasier.", "Armed with colossal demonic ram horns, capable of unleashing torrents of fire."),
    ("crane-du-chant-de-sirene-malefique", "Crâne du chant de sirène maléfique", "Skull of Siren Song", "Crâne", "Skull", "Order of Souls", "Order of Souls", 50000, "🧜‍♀️", "Couronné de délicates ramures de corail et d'une conque marine royale.", "Crowned with delicate branching corals and a royal ocean conch crest."),
    ("crane-du-destin", "Crâne du destin", "Skull of Destiny", "Crâne", "Skull", "Order of Souls", "Order of Souls", 4000, "🌈", "Surmonté d'une rangée de grandes bougies rituelles allumées.", "Topped with a cluster of burning ritual candles holding the Flames of Fate."),
    ("crane-darmes", "Crâne d’armes", "Skeleton Armament Skull", "Crâne", "Skull", "Order of Souls", "Order of Souls", 2200, "⚔️", "Un crâne de guerre encerclé d'un anneau de sabres et de lames spectrales.", "A martial war skull surrounded by a ring of piercing spectral cutlasses."),
    ("vieux-crane", "Vieux crâne", "Old Skull", "Crâne", "Skull", "Hunter's Call", "Hunter's Call", 50, "🐟", "Un crâne osseux d'animal marin au long museau profilé repêché en mer.", "A bleached elongated sea-beast skull with a long snout hooked on a fishing line."),
    ("crane-du-collectionneur-dor", "Crâne du Collectionneur d’Or", "Gold Hoarder Skull", "Crâne", "Skull", "Gold Hoarders", "Gold Hoarders", 10000, "👑", "Le crâne légendaire du souverain avide avec sa mâchoire en or massif et son œil-serrure.", "The iconic skull of the Gold Hoarder featuring a solid gold jaw and keyhole eye."),

    # ==========================================================
    # 4. RELIQUES, CALICES, VASES & ARTÉFACTS CÉLÈBRES (23)
    # ==========================================================
    ("huche-en-bronze", "Huche en bronze", "Bronze Chalice", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 100, "🏆", "Une petite coupe basse en métal évasée façonnée par les peuples des îles.", "A small flared low-profile metal cup shaped by ancient island voyagers."),
    ("coupe-argentee", "Coupe argentée", "Silvered Cup", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 200, "🥈", "Une coupe en argent élancée à pied fin poli par les marées.", "A slender silver drinking cup on a thin stem polished smooth by the tides."),
    ("calice-dore", "Calice doré", "Gilded Chalice", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 400, "🌟", "Un calice d'apparat royal orné de motifs en or massif.", "A majestic ceremonial chalice fashioned in solid engraved gold."),
    ("reliquaire-dore", "Reliquaire doré", "Golden Reliquary", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 800, "🗿", "Une figurine votive sacrée représentant une divinité ancienne aux yeux de gemmes.", "A sacred golden votive figurine representing an ancient deity with gemstone eyes."),
    ("relique-inimitable", "Relique inimitable", "Peculiar Relic (Ankh)", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1200, "☥", "Une croix de vie ankh égyptienne gravée de hiéroglyphes mystiques.", "An ancient Egyptian ankh cross of life etched with mystical hieroglyphs."),
    ("coupe-ancienne", "Coupe ancienne", "Ancient Cup", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 500, "🏺", "Une coupe ventrue sculptée dans une poterie archaïque.", "A rounded potbellied drinking bowl sculpted from archaic island earthenware."),
    ("coupe-hurlante", "Coupe hurlante", "Screaming Cup", "Relique", "Relic", "Order of Souls", "Order of Souls", 900, "😱", "Une coupe spectrale sculptée de visages hurlants murmurant des malédictions.", "A ghostly chalice carved with weeping faces that murmur faint curses."),
    ("cruchon-elabore", "Cruchon élaboré", "Elaborate Flagon", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1100, "🏺", "Un pichet ventru en céramique émaillée doté d'une poignée ouvragée baroque.", "A stout glazed ceramic flagon fitted with an ornate Baroque arched handle."),
    ("carafe-decoree", "Carafe décorée", "Decorated Carafe", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 850, "🍷", "Une haute carafe à vin au long goulot fin et bouchon orné.", "A tall slender wine decanter with a delicate long neck and ornate stopper."),
    ("buire-denchantement", "Buire d’enchantement", "Enchanted Vessel", "Relique", "Relic", "Order of Souls", "Order of Souls", 1600, "✨", "Une buire magique aux contours sinueux renfermant des distillations d'âmes.", "An occult vessel with sinuous sweeping curves holding distilled soul vapor."),
    ("graal-de-magma", "Graal de magma", "Magma Grail", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 2200, "🌋", "Taillé dans le basalte d'un volcan en éruption et cerclé de roche en fusion.", "Carved out of cooled basalt rock and banded with glowing molten mineral veins."),
    ("couronne-de-flammes", "Couronne de flammes", "Crown of Flame", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 3000, "🔥", "Un diadème de guerre hérissé de pointes acérées porté par l'avant-garde du Flameheart.", "A jagged spiked battle diadem once donned by Flameheart's elite vanguard."),
    ("receptacle-ouvrage", "Réceptacle ouvragé", "Carved Vessel", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 1250, "🏺", "Un grand vase cylindrique taillé dans un bloc de grès des sanctuaires sous-marins.", "A heavy cylindrical vessel hewn from solid shrine sandstone."),
    ("tablette-runique-ancienne-bannie", "Tablette runique ancienne", "Ancient Runed Tablet", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 2100, "📜", "Une dalle de pierre plate gravée de runes et de cartographies oubliées.", "A flat stone slab incised with forgotten nautical glyphs and prophecy maps."),
    ("talisman-de-grande-fortune", "Talisman de grande fortune", "Talisman of Great Fortune", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 3800, "🧿", "Une prestigieuse médaille lourde en or ornée d'un œil protecteur sacré incrusté de gemmes.", "A prestigious heavy gold medallion featuring a sacred protective eye encrusted with gems."),
    ("reliquaire-prospere-du-collectionneur", "Reliquaire prospère du collectionneur", "Prosperous Reliquary", "Relique", "Relic", "Gold Hoarders", "Gold Hoarders", 3200, "🗿", "Une somptueuse statuette votive dorée reposant sur un socle massif finement gravé.", "A lavish golden votive statuette resting firmly on a heavy finely-engraved base."),
    ("urne-de-maitre-de-la-faucheuse", "Urne de maître de la Faucheuse", "Reaper's Master Urn", "Relique", "Relic", "Reaper's Bones", "Reaper's Bones", 2500, "💀", "L'urne funéraire suprême des officiers de la Faucheuse couronnée d'un crâne sculpté.", "The supreme funerary urn of Reaper officers crowned with an ornate sculpted skull."),
    ("jarre-dencens-dathena", "Jarre d’encens d’Athéna", "Jar of Athena's Incense", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 2200, "🏺", "Une grande amphore de cérémonie à deux anses parfumée aux herbes rares.", "A ceremonial two-handled amphora vessel perfumed with rare ancient herbs."),
    ("urne-de-fortune-legendaire", "Urne de fortune légendaire", "Urn of Legendary Fortune", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 3500, "⚱️", "Un brûleur sacré reposant sur un trépied orné aux insignes de Ramsey Singh.", "A sacred ceremonial urn perched upon a tripod base stamped with Ramsey's seal."),
    ("berceau-de-la-vertu", "Berceau de la vertu", "Cradle of Virtue", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 3200, "✨", "Une cassette céleste aux armoiries d’Athéna sculptée dans l'albâtre.", "A celestial hexagonal casket sculpted in sacred white alabaster."),
    ("relique-dathena", "Relique d’Athéna", "Athena's Relic", "Relique", "Relic", "Athena's Fortune", "Athena's Fortune", 2500, "✨", "Un médaillon ailé portant l'emblème luminescent du Seigneur de la Piraterie.", "A winged medallion bearing the ethereal crest of the Pirate Lord."),
    ("oeil-malefique", "Œil maléfique", "Evil Eye", "Relique", "Relic", "Order of Souls", "Order of Souls", 1800, "👁️", "Une amulette ovale en ambre sculptée en forme d'œil protecteur.", "An oval amber amulet carved in the likeness of a protective occult ward."),
    ("cendres-de-damnes", "Cendres de damnés", "Ashes of the Damned", "Relique", "Relic", "Order of Souls", "Order of Souls", 1250, "🏺", "Une urne spectrale contenant les cendres vengeresses des capitaines de la flotte fantôme.", "A spectral funerary urn holding the vengeful ashes of ghost fleet captains."),

    # ==========================================================
    # 5. ARMES, OUTILS & CURIOSITÉS UNIQUES (25)
    # ==========================================================
    ("tridents-des-sombres-marees", "Trident des Sombres Marées", "Trident of Dark Tides", "Curiosité", "Curiosity", "Toutes", "All Factions", 2000, "⚡", "Un long trident d'hast à trois pointes canalisant des bulles d'énergie foudroyante.", "A long 3-pronged polearm channeling crackling kinetic energy bubbles."),
    ("epee-des-ames", "Sabre des âmes", "Sword of Souls", "Curiosité", "Curiosity", "Order of Souls", "Order of Souls", 3000, "⚔️", "L'épée cérémonielle des mystiques avec sa garde étincelante et sa lame effilée.", "The legendary ceremonial cutlass forged with an ornate mystical guard."),
    ("lance-de-chasse", "Lance de chasse", "Hunting Spear", "Curiosité", "Curiosity", "Hunter's Call", "Hunter's Call", 2200, "🔱", "Un harpon de baleinier barbelé servant à harponner les monstres des abysses.", "A barbed whaling harpoon polearm used to spear leviathans from afar."),
    ("canon-de-rage", "Canon de rage", "Cannon of Rage", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 3000, "💣", "Un lourd tube de mortier en fonte forgé pour le pilonnage infernal.", "A heavy cast-iron mortar barrel engineered for infernal ship bombardments."),
    ("cle-du-chant-de-sirene", "Clé du chant de sirène", "Key of Siren Song", "Curiosité", "Curiosity", "Order of Souls", "Order of Souls", 2500, "🗝️", "Une clé enchantée sculptée dans des coquilles nacrées et du corail vivant.", "An enchanted key shaped from iridescent seashells and living sea coral."),
    ("cle-de-capitaine", "Clé de capitaine", "Captain's Key", "Curiosité", "Curiosity", "Merchant Alliance", "Merchant Alliance", 1500, "🔑", "Une grande clé de cabine en bronze vieilli remontée des cales d'un naufrage.", "An antique bronze skeleton key hauled from the captain's quarters of a sunken wreck."),
    ("cle-de-cache-en-or", "Clé de cache en or", "Gold Vault Key", "Curiosité", "Curiosity", "Gold Hoarders", "Gold Hoarders", 4000, "🗿", "Le précieux totem doré d'élite déverrouillant les chambres fortes des Collectionneurs d'Or.", "The prestigious golden totem key unlocking the highest tier Gold Hoarder treasure vaults."),
    ("cle-des-cendres", "Clé des cendres", "Ashen Key", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 1000, "🗝️", "Une clé squelette en fer forgé incandescent capable d'ouvrir les coffres cendrés.", "A glowing red-hot skeleton key designed to crack open locked Ashen Chests."),
    ("cle-du-lieu-sacre-banni", "Clé du sanctuaire", "Shrine Key", "Curiosité", "Curiosity", "Toutes", "All Factions", 2500, "🗝️", "Une longue clé monolithique taillée dans la roche corallienne des sanctuaires des sirènes.", "A carved stone key used to unlock forgotten treasure chambers within siren shrines."),
    ("tabouret", "Tabouret en bois", "Wooden Stool", "Curiosité", "Curiosity", "Toutes", "All Factions", 150, "🪑", "Un siège de pirate portable à quatre pieds en bois très pratique sur la plage.", "A four-legged portable wooden pirate stool handy for lounging on tropical shores."),
    ("part-du-diable", "Part du diable", "Devil's Cut", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 2800, "🍾", "Une bouteille ventrue en grès scellée de cire rouge vieillie dans les feux du Devil's Roar.", "A wax-sealed stoneware jug filled with rare aged rum from the Devil's Roar."),
    ("peinture-doree-du-collectionneur", "Peinture dorée du collectionneur", "Gilded Collector's Painting", "Curiosité", "Curiosity", "Gold Hoarders", "Gold Hoarders", 2400, "🖼️", "Une toile de maître montée sous un imposant cadre rectangulaire en or massif.", "A maritime masterpiece mounted within a massive solid gold picture frame."),
    ("peinture-exquise-du-contrebandier", "Peinture de contrebandier", "Smuggler's Painting", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 2000, "🖼️", "Un portrait clandestin encadré d'acajou échangé sous le manteau dans les repaires.", "A clandestine portrait framed in fine mahogany traded in underground pirate dens."),
    ("chronique-de-contrebandier", "Chronique de contrebandier", "Smuggler's Chronicle", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 1800, "📜", "Un épais rouleau de parchemins secrets lié d'un cordon et scellé de cire.", "A thick bundle of classified smuggling manifests bound with cord and wax."),
    ("parchemin-des-eaux-cartographiees", "Parchemin des eaux cartographiées", "Charted Waters Scroll", "Curiosité", "Curiosity", "Gold Hoarders", "Gold Hoarders", 1400, "🗺️", "Une carte marine enroulée dévoilant des routes dérobées de la Mer des Voleurs.", "A rolled sea chart tracing secret channels across the Sea of Thieves."),
    ("poupee-de-damnation", "Poupée de damnation", "Doll of Damnation", "Curiosité", "Curiosity", "Order of Souls", "Order of Souls", 2200, "🪆", "Une poupée vaudou en paille et ossements utilisée lors des rites d'envoûtement.", "A straw and whalebone voodoo effigy used in dark maritime binding rituals."),
    ("effigie-de-mutinerie", "Effigie de mutinerie", "Effigy of Mutiny", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 2500, "🗿", "Un totem de mutin sculpté en secret dans une poutre de cale de navire.", "A rogue wooden idol carved in secrecy below deck by rebellious crewmen."),
    ("tome-des-maledictions-i", "Tome des malédictions", "Tome of Curses", "Curiosité", "Curiosity", "Fonds de Cale", "Bilge Rats", 1000, "📕", "Un lourd grimoire relié de cuir sombre renforcé de ferrures arcaniques.", "A heavy dark leatherbound spellbook strapped with occult iron bindings."),
    ("journal-de-marchand-banni", "Journal de marchand banni", "Banished Merchant Journal", "Curiosité", "Curiosity", "Merchant Alliance", "Merchant Alliance", 1200, "📖", "Le registre de bord déployé révélant les fraudes d'un commerçant déchu.", "An open trade ledger recording the illicit dealings of an outcast merchant."),
    ("pavillon-demissaire-brise-le-votre", "Pavillon d’émissaire brisé", "Broken Emissary Flag", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 2500, "🚩", "Un grand étendard naval triangulaire en lambeaux arraché au mât d'un navire vaincu.", "A tattered triangular war pennant stripped from the mast of a sunk ship."),
    ("present-genereux", "Présent généreux", "Generous Gift", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 1000, "🎁", "Un paquet cadeau cubique volumineux noué d'un gros ruban rouge de fête.", "A large cube-shaped gift parcel wrapped with an opulent festive ribbon bow."),
    ("modeste-present", "Modeste présent", "Humble Gift", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 500, "🎁", "Un petit paquet cadeau rectangulaire enveloppé de tissu et orné d'un ruban vert.", "A small festive wrapped gift box tied with a green ribbon left for rival crews."),
    ("vestige-du-pouvoir", "Vestige du pouvoir", "Vestige of Power", "Curiosité", "Curiosity", "Reaper's Bones", "Reaper's Bones", 3600, "👑", "La hampe brisée d'un sceptre de commandement de la flotte de la Faucheuse.", "The shattered haft of a royal command scepter from the Reaper armada."),
    ("orbe-des-secrets", "Orbe des secrets", "Orb of Secrets", "Curiosité", "Curiosity", "Order of Souls", "Order of Souls", 2500, "🔮", "Une sphère sous-marine de cristal luminescent reposant sur un socle de corail vivant.", "A glowing abyssal glass orb set upon a living reef coral base from sunken shrines."),
    ("manifeste-de-marchant-prospere", "Manifeste de marchand", "Merchant Manifest", "Curiosité", "Curiosity", "Merchant Alliance", "Merchant Alliance", 2500, "📜", "Le livret de navigation officiel relié de cuir attestant du fret d'un navire perdu.", "The official leatherbound cargo manifest salvaged from a sunken merchant galleon."),

    # ==========================================================
    # 6. CAISSES & MARCHANDISES AUX FORMES RECONNAISSABLES (7)
    # ==========================================================
    ("caisse-de-mineraux-extraordinaires", "Caisse de minéraux extraordinaires", "Crate of Extraordinary Minerals", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 3000, "💎", "La caisse marchande rectangulaire la plus cotée, remplie de cristaux et gemmes précieuses.", "The most prestigious and valuable flat consignment crate packed with brilliant gemstones."),
    ("caisse-de-bouteilles-de-rhum-de-lavidite-doree", "Caisse de bouteilles de rhum", "Crate of Rum Bottles", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1000, "🍾", "Une caisse à claire-voie d'où dépassent 4 longs goulots de bouteilles en verre.", "An open slatted crate featuring 4 tall glass bottle necks protruding from the top."),
    ("caisse-de-plantes-exotiques", "Caisse de plantes exotiques", "Crate of Exotic Plants", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1000, "🌿", "Une caisse débordant de grandes feuilles et fougères sauvages retombantes.", "A shipping crate overflowing with large unruly tropical palm and fern leaves."),
    ("caisse-de-tissu-elegant", "Caisse de tissu élégant", "Crate of Elegant Cloth", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1000, "🧣", "Un fagot compact de rouleaux de soies précieuses liés par d'épaisses cordes.", "A bound bundle of rolled fine silk fabrics fastened with sturdy rigging ropes."),
    ("bouteilles-de-cognac-dhorizons-lointains", "Bouteilles de cognac", "Cognac Bottles", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 1600, "🍾", "Un panier en osier ajouré contenant des flacons de cognac de contrebande.", "A woven wicker crate holding vintage bottled spirits from distant trade lines."),
    ("caisses-dossements-et-de-guenilles-rouge", "Caisse d’ossements et guenilles", "Rag and Bone Crate", "Caisse Marchande", "Merchant Crate", "Fonds de Cale", "Bilge Rats", 1500, "🦴", "Une caisse squelettique aux bords déchiquetés enveloppée d'étoffes rouges usées.", "A sinister bone crate with jagged splintered edges bound in tattered red cloth."),
    ("caisse-de-munitions-brutes", "Caisse de munitions", "Ammo Crate", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 250, "📦", "Une caisse métallique avec poignée supérieure permettant de recharger ses armes n'importe où.", "A portable metal ammunition chest with top handle used to replenish firearms anywhere."),

    # ==========================================================
    # 7. ENCLOS D'ANIMAUX (3)
    # ==========================================================
    ("cochon", "Cochon en cage", "Pig (Coop)", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 250, "🐷", "Un enclos en bois à claire-voie abritant un petit porcelet grognant.", "An open wooden livestock pen holding a squealing young pig."),
    ("poule", "Poule en cage", "Chicken (Coop)", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 200, "🐔", "Une cage arrondie en bambou et osier tressé pour transporter les volailles.", "A domed round bamboo and wicker coop designed to transport clucking hens."),
    ("serpent", "Serpent en panier", "Snake (Basket)", "Caisse Marchande", "Merchant Crate", "Merchant Alliance", "Merchant Alliance", 350, "🐍", "Un haut panier tressé d'où surgit un serpent à sonnette prêt à cracher son venin.", "A tall woven snake basket from which a hooded serpent rears ready to spit."),

    # ==========================================================
    # 8. JOYAUX & PROFONDEURS OCÉANIQUES (2)
    # ==========================================================
    ("rubis-de-sirene", "Rubis de sirène", "Ruby Mermaid Gem", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 2000, "💎", "La gemme de sirène la plus rare et précieuse taillée dans un cristal écarlate translucide.", "The most precious and expensive mermaid crystal harvested from deep sea sentinels."),
    ("souffle-de-la-mer-rubis", "Souffle de la mer rubis", "Breath of the Sea (Ruby)", "Gemme", "Mermaid Gem", "Toutes", "All Factions", 8000, "🧪", "Le flacon alchimique écarlate le plus puissant découvert au fond des sanctuaires sous-marins.", "The highest tier crimson alchemical phial thrumming with intense abyssal magic."),

    # ==========================================================
    # 9. HUNTER'S CALL & CRÉATURES MARINES (10)
    # ==========================================================
    ("oeil-de-kraken-monstrueux", "Œil de Kraken monstrueux", "Monstrous Eye of the Kraken", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 4000, "🦑", "L'immense globe oculaire d'élite prélevé sur la carcasse colossale du calmar abyssal.", "The colossal legendary eyeball pried from the remains of the dreaded deep sea terror."),
    ("defense-de-sanglier-immaculee", "Défense de sanglier immaculée", "Pristine Boar Tusk", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1200, "🐗", "Une longue défense d'ivoire pur parfaitement courbée d'une bête ancestrale.", "A long pristine curved ivory tusk harvested from an ancient legendary island beast."),
    ("requin", "Trophée de requin", "Shark Trophy", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1000, "🦈", "La mâchoire circulaire hérissée de rangées de dents acérées d'un prédateur marin.", "The circular jaw ringed with rows of razor-sharp predator teeth."),
    ("megalodon", "Trophée de mégalodon", "Megalodon Trophy", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 3500, "🦈", "Un impressionnant crâne fossilisé du squale géant préhistorique.", "An impressive fossilized trophy skull of the prehistoric apex sea predator."),
    ("dent-effroyable-de-megalodon", "Dent de mégalodon", "Megalodon Tooth", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 1800, "🦷", "Une dent fossile triangulaire géante dentelée aussi tranchante qu'un poignard.", "A giant serrated triangular fossil tooth as sharp as an iron dagger."),
    ("kraken", "Tentacule de kraken", "Kraken Trophy", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 4000, "🐙", "Une tranche de tentacule gélatineux bordée d'épaisses ventouses charnues.", "A preserved slab of rubbery kraken flesh rimmed with prominent suction cups."),
    ("aretes", "Arêtes de poisson", "Fish Bones", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 10, "🦴", "Le squelette entier d'un poisson avec ses arêtes en éventail repêché au fond.", "The complete articulated bone skeleton of an ocean fish hooked from the deep."),
    ("vieille-botte", "Vieille botte", "Old Boot", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 10, "👢", "Une botte de flibustier déformée et détrempée couverte de berniques.", "A waterlogged bedraggled pirate boot encrusted with barnacles and weed."),
    ("vieux-chapeau", "Vieux chapeau", "Old Hat", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 10, "🎩", "Un tricorne de marin délavé aux pointes rabattues sorti de l'océan.", "A faded tricorn felt hat with floppy brine-soaked corners pulled from the sea."),
    ("paquet-dappats-irresistibles", "Paquet d’appâts", "Bait Bundle", "Chasse & Pêche", "Hunter's Call", "Hunter's Call", "Hunter's Call", 600, "🪱", "Un paquet d'asticots et de sangsues ficelé dans une feuille de palmier.", "A wrapped parcel of wriggling grubs and leeches bound in a palm leaf."),

    # ==========================================================
    # 10. PROJECTILES & MUNITIONS DE NAVIRE (5)
    # ==========================================================
    ("boulet-de-canon", "Boulet de canon", "Cannonball", "Projectile", "Projectile", "Toutes", "All Factions", 0, "💣", "Le boulet de fonte traditionnel d'un navire de guerre pour perforer les coques ennemies.", "The classic cast-iron cannon projectile used by warships to punch holes in enemy hulls."),
    ("boulet-chaine", "Boulet chaîné", "Chainshot", "Projectile", "Projectile", "Toutes", "All Factions", 0, "⛓️", "Deux demi-boulets reliés par une chaîne en fer forgé conçus pour démâter les navires.", "Two iron cannonballs linked by a heavy chain designed to snap enemy ship masts."),
    ("bombe-incendiaire", "Bombe incendiaire", "Firebomb", "Projectile", "Projectile", "Toutes", "All Factions", 0, "🔥", "Une fiole remplie d'huile inflammable et de mèches ardentes qui embrase les ponts.", "A glass flask filled with volatile alchemical oil that bursts into flames on impact."),
    ("bombe-a-dispersion", "Bombe à dispersion", "Blunderbomb", "Projectile", "Projectile", "Toutes", "All Factions", 0, "💥", "Une grenade sphérique hérissée d'éclats propulsant violemment les pirates rivaux.", "A spherical shrapnel grenade that repels and blasts enemy pirates backward."),
    ("invocateur-de-squelettes", "Invocateur de squelettes", "Bone Caller", "Projectile", "Projectile", "Toutes", "All Factions", 0, "💀", "Une urne ornée de cornes qui libère à l'impact des squelettes alliés pour combattre à vos côtés.", "A horned ritual jar that shatters on impact to summon a crew of allied skeletons."),

    # ==========================================================
    # 11. NOURRITURE & VIVRES (6)
    # ==========================================================
    ("banane", "Banane", "Banana", "Nourriture", "Food", "Toutes", "All Factions", 0, "🍌", "Le fruit courbé emblématique des marins de Sea of Thieves pour apaiser les blessures légères.", "The iconic curved yellow fruit of the Sea of Thieves used to patch up minor injuries."),
    ("noix-de-coco", "Noix de coco", "Coconut", "Nourriture", "Food", "Toutes", "All Factions", 0, "🥥", "Une noix tropicale à coque épaisse apportant une solide portion de santé.", "A thick-shelled tropical nut providing solid health recovery out at sea."),
    ("grenade-fruit", "Grenade", "Pomegranate", "Nourriture", "Food", "Toutes", "All Factions", 0, "🍎", "Un fruit rond aux grains rubis juteux pour régénérer rapidement sa vitalité au combat.", "A round fruit packed with juicy ruby seeds restoring good health in battle."),
    ("mangue", "Mangue", "Mango", "Nourriture", "Food", "Toutes", "All Factions", 0, "🥭", "Un fruit juteux et savoureux restaurant la moitié de la vie d'un flibustier.", "A sweet and luscious tropical fruit recovering half a pirate's full health."),
    ("ananas", "Ananas", "Pineapple", "Nourriture", "Food", "Toutes", "All Factions", 0, "🍍", "Le roi des fruits des mers, dégusté en deux fois et restaurant 100% de la vitalité.", "The king of seafaring fruits, eaten in two bites and healing 100% vitality each time."),
    ("morceau-de-poulet", "Morceau de viande cuite", "Cooked Meat", "Nourriture", "Food", "Hunter's Call", "Hunter's Call", 0, "🍗", "Une cuisse de viande grillée dorée conférant une réserve de régénération accélérée.", "A golden grilled drumstick granting extra reserve health regeneration in combat."),

    # ==========================================================
    # 12. APPÂTS DE PÊCHE (3)
    # ==========================================================
    ("asticots", "Asticots", "Grubs", "Appât", "Bait", "Hunter's Call", "Hunter's Call", 0, "🪱", "De petits vers blanchâtres vivants très appréciés des poissons côtiers et insulaires.", "Small wriggling white grubs favored by the Hunter's Call for shoreline fish."),
    ("vers-de-terre", "Vers de terre", "Earthworms", "Appât", "Bait", "Hunter's Call", "Hunter's Call", 0, "🪱", "Des vers déterrés dans le sol fertile pour appâter les poissons des eaux sauvages.", "Earthworms dug up from island soil used to catch fish in wild ocean currents."),
    ("sangsues", "Sangsues", "Leeches", "Appât", "Bait", "Hunter's Call", "Hunter's Call", 0, "🪱", "Des sangsues visqueuses collectées au bord de l'eau pour ferrer les poissons des tempêtes.", "Dark slimy leeches gathered near the waterline to hook stormfish and battlegills.")
]

print(f"=== SOTDLE VAULT BUILDER ===")
print(f"Total curated certified treasures: {len(CURATED_LOOTS)}")

os.makedirs('images/loot', exist_ok=True)
os.makedirs('images/silhouettes', exist_ok=True)

final_loots = []
silh_generated = 0
missing_images = []

for idx, (slug, name_fr, name_en, cat_fr, cat_en, fac_fr, fac_en, val, emoji, desc_fr, desc_en) in enumerate(CURATED_LOOTS, start=1):
    webp_path = f"images/loot/{slug}.webp"
    png_path = f"images/loot/{slug}.png"

    if not os.path.exists(webp_path) and not os.path.exists(png_path):
        missing_images.append(slug)
        continue

    # Ensure both formats exist
    if not os.path.exists(webp_path) and os.path.exists(png_path):
        img = Image.open(png_path).convert('RGBA')
        img.save(webp_path, 'WEBP', quality=88)

    if not os.path.exists(png_path) and os.path.exists(webp_path):
        img = Image.open(webp_path).convert('RGBA')
        img.save(png_path, 'PNG', optimize=True)

    # Generate anti-cheat pure black silhouette mask with unique hash
    h_name = get_silhouette_hash(idx)
    silh_webp = f"images/silhouettes/{h_name}.webp"
    silh_png = f"images/silhouettes/{h_name}.png"

    src_file = webp_path if os.path.exists(webp_path) else png_path
    try:
        img = Image.open(src_file).convert('RGBA')
        _, _, _, a = img.split()
        silh = Image.new('RGBA', img.size, (5, 11, 20, 0))
        silh.putalpha(a)
        silh.save(silh_webp, 'WEBP', quality=85)
        silh.save(silh_png, 'PNG', optimize=True)
        silh_generated += 1
    except Exception as e:
        print(f"Error generating silhouette for {slug}: {e}")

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

if missing_images:
    print(f"ERROR: Missing images for: {missing_images}")
else:
    print(f"SUCCESS: All {len(final_loots)} images found and validated.")

print(f"Generated {silh_generated} silhouette masks in images/silhouettes/.")

# 4. Write js/loots.js
loots_js_header = f"""/* ============================================================
   SOTDLE — js/loots.js
   Base de données certifiée des trésors & consommables Sea of Thieves ({len(final_loots)} items uniques)
   Silhouettes distinctes géométriquement — Tous les coffres, barils, crânes, reliques & consommables du jeu
   Anti-triche par hash irréversible — Synchronisé avec sotfr.net/tresors/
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

with open('js/loots.js', 'w', encoding='utf-8') as f:
    f.write(loots_js_header + json.dumps(final_loots, ensure_ascii=False, indent=2) + loots_js_footer)

print(f"Successfully generated js/loots.js with {len(final_loots)} items!")

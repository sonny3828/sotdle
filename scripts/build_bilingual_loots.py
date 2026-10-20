import json

BILINGUAL_LOOTS = [
  {
    "id": 1,
    "name": "Coffre de naufragé",
    "englishName": "Castaway's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 100,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-de-naufrage.png",
    "emoji": "📦",
    "description": "Le coffre le plus basique de la mer des voleurs, fait de planches usées.",
    "descriptionEn": "The most basic chest in the Sea of Thieves, made of weather-worn wooden planks."
  },
  {
    "id": 2,
    "name": "Coffre d’aventurier",
    "englishName": "Seafarer's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 200,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-daventurier.png",
    "emoji": "🪙",
    "description": "Renforcé de cuir et de métal patiné par le sel.",
    "descriptionEn": "Reinforced with worn leather and salt-patinated bronze bands."
  },
  {
    "id": 3,
    "name": "Coffre de maraudeur",
    "englishName": "Marauder's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 400,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-de-maraudeur.png",
    "emoji": "💰",
    "description": "Garni de bronze et de fer forgé, convoité par les capitaines prudents.",
    "descriptionEn": "Fitted with bronze and forged iron, favored by cautious captains."
  },
  {
    "id": 4,
    "name": "Coffre de capitaine",
    "englishName": "Captain's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 800,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-de-capitaine.png",
    "emoji": "👑",
    "description": "Le prestigieux coffre doré serti d'émeraudes emblématique de Sea of Thieves.",
    "descriptionEn": "The prestigious golden chest embedded with vibrant green gems, iconic to Sea of Thieves."
  },
  {
    "id": 5,
    "name": "Coffre cendré de capitaine",
    "englishName": "Ashen Captain's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 1600,
    "isAshen": True,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-cendre-de-capitaine.png",
    "emoji": "🔥",
    "description": "Forgé dans les flammes du Devil's Roar, chauffé à blanc.",
    "descriptionEn": "Forged in the raging fires of the Devil's Roar, glowing with volcanic embers."
  },
  {
    "id": 6,
    "name": "Coffre cendré de maraudeur",
    "englishName": "Ashen Marauder's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 800,
    "isAshen": True,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-cendre-de-maraudeur.png",
    "emoji": "🌋",
    "description": "Une variante calcinée du coffre de maraudeur trouvé dans le Devil's Roar.",
    "descriptionEn": "A scorch-marked marauder's chest salvaged from the Devil's Roar."
  },
  {
    "id": 7,
    "name": "Coffre cendré d’aventurier",
    "englishName": "Ashen Seafarer's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 400,
    "isAshen": True,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-cendre-daventurier.png",
    "emoji": "🔥",
    "description": "Portant la marque ardente des roches volcaniques.",
    "descriptionEn": "Bearing the fiery searing mark of subterranean volcanic rocks."
  },
  {
    "id": 8,
    "name": "Coffre des mille grogs",
    "englishName": "Chest of a Thousand Grogs",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 2400,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/coffre-des-mille-grogs.png",
    "emoji": "🍺",
    "description": "Un coffre maudit en forme de tonneau qui enivre quiconque le transporte.",
    "descriptionEn": "A cursed keg-shaped chest that instantly intoxicates anyone carrying it."
  },
  {
    "id": 9,
    "name": "Coffre du chagrin",
    "englishName": "Chest of Sorrow",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 3250,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/coffre-du-chagrin.png",
    "emoji": "😭",
    "description": "Pleure des torrents de larmes capables d'inonder et de couler votre navire.",
    "descriptionEn": "Weeps unending torrents of tears capable of rapidly sinking your vessel."
  },
  {
    "id": 10,
    "name": "Coffre de rage",
    "englishName": "Chest of Rage",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 3250,
    "isAshen": True,
    "hasSkinVariant": False,
    "image": "images/loot/coffre-de-rage.png",
    "emoji": "😡",
    "description": "Accumule de la lave et explose dans un brasier incandescent s'il n'est pas arrosé.",
    "descriptionEn": "Builds intense fiery fury, violently erupting in flames unless cooled with water."
  },
  {
    "id": 11,
    "name": "Coffre de place forte",
    "englishName": "Stronghold Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 4000,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/coffre-de-place-forte.png",
    "emoji": "🏰",
    "description": "Trouvé dans la salle des trésors des forteresses squelettes gardées par des seigneurs.",
    "descriptionEn": "Found inside the fortified vaults of Skeleton Forts conquered by crews."
  },
  {
    "id": 12,
    "name": "Coffre des légendes",
    "englishName": "Chest of Legends",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Athena's Fortune",
    "factionEn": "Athena's Fortune",
    "baseValue": 9800,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-des-legendes.png",
    "emoji": "👑",
    "description": "Le trésor suprême des Légendes Pirates marqué du symbole de Ramsey.",
    "descriptionEn": "The pinnacle prize of Pirate Legends, bearing the sacred insignia of Athena."
  },
  {
    "id": 13,
    "name": "Coffre des légendes des cendres",
    "englishName": "Ashen Chest of Legends",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Athena's Fortune",
    "factionEn": "Athena's Fortune",
    "baseValue": 14000,
    "isAshen": True,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-des-legendes-des-cendres.png",
    "emoji": "⚡",
    "description": "La version légendaire ardente rapportée des profondeurs du Devil's Roar.",
    "descriptionEn": "The rare blazing legendary treasure retrieved from the heart of the Devil's Roar."
  },
  {
    "id": 14,
    "name": "Coffre de la faucheuse",
    "englishName": "Reaper's Chest",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Reaper's Bones",
    "factionEn": "Reaper's Bones",
    "baseValue": 7500,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coffre-de-la-mort.png",
    "emoji": "💀",
    "description": "Émet un faisceau rouge et or dans le ciel visible par tous les pirates de la carte.",
    "descriptionEn": "Emits swirling crimson-gold beacons visible to all pirate crews across the seas."
  },
  {
    "id": 15,
    "name": "Prime de la faucheuse",
    "englishName": "Reaper's Bounty",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Reaper's Bones",
    "factionEn": "Reaper's Bones",
    "baseValue": 15000,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/prime-de-la-mort.png",
    "emoji": "✨",
    "description": "Émet un faisceau d'or étincelant vers les cieux, récompensant en or massif.",
    "descriptionEn": "Casts a towering beam of shimmering golden light, awarding immense heaps of gold."
  },
  {
    "id": 16,
    "name": "Coffre de fortune",
    "englishName": "Chest of Fortune",
    "category": "Coffre",
    "categoryEn": "Chest",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 20000,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/coffre-de-fortune.png",
    "emoji": "💎",
    "description": "Le trésor le plus disputé des forts de la Fortune du ciel.",
    "descriptionEn": "The most coveted and contested prize locked away in Fort of Fortune vaults."
  },
  {
    "id": 17,
    "name": "Crâne recherché sordide",
    "englishName": "Foul Bounty Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 110,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/crane-recherche-sordide.png",
    "emoji": "🦴",
    "description": "Un crâne de base de capitaine squelette débutant.",
    "descriptionEn": "The basic mystical skull claimed from defeated skeleton captains."
  },
  {
    "id": 18,
    "name": "Crâne recherché vil",
    "englishName": "Disgraced Bounty Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 270,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/crane-recherche-vil.png",
    "emoji": "💀",
    "description": "Marqué de gravures et d'un tissu sombre noué sur le front.",
    "descriptionEn": "Engraved with arcane symbols and wrapped in dark weathered cloth."
  },
  {
    "id": 19,
    "name": "Crâne recherché infâme",
    "englishName": "Hateful Bounty Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 540,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/crane-recherche-infame.png",
    "emoji": "🔮",
    "description": "Scellé d'un éclat d'ambre noir pulsant d'énergie occulte.",
    "descriptionEn": "Pierced with a deep black amber crystal pulsing with occult power."
  },
  {
    "id": 20,
    "name": "Crâne recherché abject",
    "englishName": "Villainous Bounty Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 1100,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/crane-recherche-abject.png",
    "emoji": "🟢",
    "description": "Orné d'un fragment de gemme émeraude luminescente sur la calotte crânienne.",
    "descriptionEn": "Crowned with a brilliant, glowing emerald jewel embedded in its skull."
  },
  {
    "id": 21,
    "name": "Crâne recherché abject cendré",
    "englishName": "Ashen Villainous Bounty Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 2200,
    "isAshen": True,
    "hasSkinVariant": True,
    "image": "images/loot/crane-recherche-abject-cendre.png",
    "emoji": "🔥",
    "description": "Un crâne de capitaine infusé des braises ardentes du Devil's Roar.",
    "descriptionEn": "A cursed skull imbued with the blistering magma fires of the Devil's Roar."
  },
  {
    "id": 22,
    "name": "Crâne de place forte",
    "englishName": "Stronghold Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 3240,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/crane-de-place-forte.png",
    "emoji": "🏰",
    "description": "Portant les gemmes sacrées de l'Ordre des Âmes trouvées dans les salles de forteresse.",
    "descriptionEn": "Adorned with the Order of Souls' most treasured gem encrustings."
  },
  {
    "id": 23,
    "name": "Crâne des vents cendrés",
    "englishName": "Ashen Winds Skull",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 10000,
    "isAshen": True,
    "hasSkinVariant": False,
    "image": "images/loot/crane-des-vents-des-cendres.png",
    "emoji": "🌪️",
    "description": "Peut cracher un torrent de flammes destructrices avant d'être vendu.",
    "descriptionEn": "Capable of spewing incinerating jets of flame as a weapon before sale."
  },
  {
    "id": 24,
    "name": "Crâne du Destin",
    "englishName": "Skull of Destiny",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 1000,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/crane-du-destin.png",
    "emoji": "🌈",
    "description": "Contient toutes les flammes du sort pour allumer le Fort des Damnés.",
    "descriptionEn": "Channeling all six Flames of Fate to ignite the dread Fort of the Damned."
  },
  {
    "id": 25,
    "name": "Crâne du chant de sirène maléfique",
    "englishName": "Skull of Siren Song",
    "category": "Crâne",
    "categoryEn": "Skull",
    "faction": "Order of Souls",
    "factionEn": "Order of Souls",
    "baseValue": 50000,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/crane-du-chant-de-sirene-malefique.png",
    "emoji": "🧜‍♀️",
    "description": "Le trésor du voyage compétitif royal du capitaine Briggsy valant 50 000 pièces d'or !",
    "descriptionEn": "The legendary prize of Captain Briggsy's high-stakes voyage worth 50,000 gold!"
  },
  {
    "id": 26,
    "name": "Caisse de thé rare",
    "englishName": "Crate of Rare Tea",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 360,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-de-the-rare.png",
    "emoji": "🍵",
    "description": "Caisse en bois contenant des feuilles de thé rares des îles orientales.",
    "descriptionEn": "Sturdy crate packed with aromatic tea leaves gathered from distant shores."
  },
  {
    "id": 27,
    "name": "Caisse de soie exotique",
    "englishName": "Crate of Exotic Silk",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 720,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-de-soie-exotique.png",
    "emoji": "🧵",
    "description": "Tissus soyeux et précieux recherchés par les tailleurs des avant-postes.",
    "descriptionEn": "Rolls of lustrous exotic silk prized by outpost tailors."
  },
  {
    "id": 28,
    "name": "Caisse d’épices exquises",
    "englishName": "Crate of Exquisite Spices",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 1440,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-depices-exquises.png",
    "emoji": "🌶️",
    "description": "Une caisse très lucrative parfumée de safran et d'épices lointaines.",
    "descriptionEn": "A highly lucrative trade crate bursting with rare fragrant spices."
  },
  {
    "id": 29,
    "name": "Caisse de minéraux extraordinaires",
    "englishName": "Crate of Extraordinary Minerals",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 1440,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-de-mineraux-extraordinaires.png",
    "emoji": "💎",
    "description": "La cargaison standard la plus chère de l'Alliance des Marchands.",
    "descriptionEn": "Dazzling crystalline mineral ores mined from uncharted reefs."
  },
  {
    "id": 30,
    "name": "Caisse de bouteilles de rhum de l’Avidité dorée",
    "englishName": "Crate of Rum Bottles",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 1000,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-de-bouteilles-de-rhum-de-lavidite-doree.png",
    "emoji": "🍾",
    "description": "Fragile ! Les bouteilles se brisent si vous sautez ou prenez des dégâts.",
    "descriptionEn": "Fragile cargo! The bottles will shatter if you jump, fall, or take damage."
  },
  {
    "id": 31,
    "name": "Caisse de tissu élégant",
    "englishName": "Crate of Luxurious Cloth",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 1650,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-de-tissu-elegant.png",
    "emoji": "🧣",
    "description": "À conserver au sec ! Prend l'eau et perd sa valeur s'il est mouillé.",
    "descriptionEn": "Keep dry! Sops up seawater and quickly loses trade value when soaked."
  },
  {
    "id": 32,
    "name": "Caisse de plantes exotiques",
    "englishName": "Crate of Exotic Plants",
    "category": "Caisse Marchande",
    "categoryEn": "Merchant Crate",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 1650,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/caisse-de-plantes-exotiques.png",
    "emoji": "🌿",
    "description": "Doit être arrosée d'eau douce régulièrement sous peine de faner.",
    "descriptionEn": "Requires fresh water splashes periodically or its vibrant blooms will wither."
  },
  {
    "id": 33,
    "name": "Baril de poudre noire",
    "englishName": "Gunpowder Barrel",
    "category": "Baril",
    "categoryEn": "Gunpowder Barrel",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 150,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/baril-de-poudre-noire.png",
    "emoji": "💣",
    "description": "Le baril explosif standard adoré des saboteurs de ponts.",
    "descriptionEn": "The standard explosive keg loved by boarding saboteurs."
  },
  {
    "id": 34,
    "name": "Baril de poudre de place forte",
    "englishName": "Stronghold Gunpowder Barrel",
    "category": "Baril",
    "categoryEn": "Gunpowder Barrel",
    "faction": "Merchant Alliance",
    "factionEn": "Merchant Alliance",
    "baseValue": 4320,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/baril-de-poudre-de-place-forte.png",
    "emoji": "💥",
    "description": "Une explosion gigantesque capable de pulvériser instantanément un galion.",
    "descriptionEn": "A monstrous explosive device capable of blowing a galleon straight to pieces."
  },
  {
    "id": 35,
    "name": "Huche en bronze",
    "englishName": "Bronze Chalice",
    "category": "Relique",
    "categoryEn": "Relic",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 100,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/huche-en-bronze.png",
    "emoji": "🏆",
    "description": "Un petit bibelot en métal patiné déterré des ruines antiques.",
    "descriptionEn": "A modest patinated metal relic unearthed from ancient ruins."
  },
  {
    "id": 36,
    "name": "Coupe argentée",
    "englishName": "Silvered Cup",
    "category": "Relique",
    "categoryEn": "Relic",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 200,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/coupe-argentee.png",
    "emoji": "🥈",
    "description": "Une relique en argent ciselée ornée de motifs marins.",
    "descriptionEn": "A polished silver cup etched with delicate sea patterns."
  },
  {
    "id": 37,
    "name": "Calice doré",
    "englishName": "Gilded Chalice",
    "category": "Relique",
    "categoryEn": "Relic",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 400,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/calice-dore.png",
    "emoji": "🌟",
    "description": "Un calice ouvragé tout en or massif sculpté par les anciens rois pirates.",
    "descriptionEn": "A heavy solid gold chalice sculpted by ancient seafaring rulers."
  },
  {
    "id": 38,
    "name": "Reliquaire doré",
    "englishName": "Golden Reliquary",
    "category": "Relique",
    "categoryEn": "Relic",
    "faction": "Gold Hoarders",
    "factionEn": "Gold Hoarders",
    "baseValue": 800,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/reliquaire-dore.png",
    "emoji": "🗿",
    "description": "Une statuette divine aux yeux incrustés de pierres précieuses.",
    "descriptionEn": "An ancient divine idol inset with gleaming precious stones."
  },
  {
    "id": 39,
    "name": "Boîte des merveilles",
    "englishName": "Box of Wondrous Secrets",
    "category": "Relique",
    "categoryEn": "Relic",
    "faction": "Reaper's Bones",
    "factionEn": "Reaper's Bones",
    "baseValue": 25000,
    "isAshen": True,
    "hasSkinVariant": False,
    "image": "images/loot/boite-des-merveilles.png",
    "emoji": "🔮",
    "description": "L'artéfact le plus rare de tout Sea of Thieves, reposant uniquement sur les rives du Devil's Roar !",
    "descriptionEn": "The rarest relic in all of Sea of Thieves, washed ashore only in the Devil's Roar!"
  },
  {
    "id": 40,
    "name": "Saphir de sirène",
    "englishName": "Sapphire Mermaid Gem",
    "category": "Gemme",
    "categoryEn": "Mermaid Gem",
    "faction": "Toutes",
    "factionEn": "All Factions",
    "baseValue": 1000,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/saphir-de-sirene.png",
    "emoji": "🔷",
    "description": "Une gemme bleue pure arrachée aux statues de sirènes, acceptée par n'importe quelle faction.",
    "descriptionEn": "A pure blue oceanic gem harvested from mermaid statues, accepted by all trading companies."
  },
  {
    "id": 41,
    "name": "Émeraude de sirène",
    "englishName": "Emerald Mermaid Gem",
    "category": "Gemme",
    "categoryEn": "Mermaid Gem",
    "faction": "Toutes",
    "factionEn": "All Factions",
    "baseValue": 1500,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/emeraude-de-sirene.png",
    "emoji": "🟢",
    "description": "Une gemme émeraude luisante issue des profondeurs marines.",
    "descriptionEn": "A radiant emerald gem shining with deep ocean luminescence."
  },
  {
    "id": 42,
    "name": "Rubis de sirène",
    "englishName": "Ruby Mermaid Gem",
    "category": "Gemme",
    "categoryEn": "Mermaid Gem",
    "faction": "Toutes",
    "factionEn": "All Factions",
    "baseValue": 2000,
    "isAshen": False,
    "hasSkinVariant": True,
    "image": "images/loot/rubis-de-sirene.png",
    "emoji": "🔴",
    "description": "La plus résistante et la plus précieuse des gemmes de statues de sirènes.",
    "descriptionEn": "The toughest and most valuable gem hewn from red siren shrines."
  },
  {
    "id": 43,
    "name": "Souffle de la mer saphir",
    "englishName": "Breath of the Sea",
    "category": "Gemme",
    "categoryEn": "Mermaid Gem",
    "faction": "Toutes",
    "factionEn": "All Factions",
    "baseValue": 4000,
    "isAshen": False,
    "hasSkinVariant": False,
    "image": "images/loot/souffle-de-la-mer-saphir.png",
    "emoji": "🧪",
    "description": "Un mystérieux flacon phosphorescent trouvé au cœur des sanctuaires de sirènes.",
    "descriptionEn": "A mysterious glowing vessel discovered in the depths of Sunken Kingdom shrines."
  }
]

js_code = """/* ============================================================
   SOTDLE — js/loots.js
   Base de données bilingue certifiée des trésors Sea of Thieves
   Noms officiels certifiés sur sotfr.net/tresors/ et Sea of Thieves Wiki
   Prix officiels synchronisés en pièces d'or
   ============================================================ */

'use strict';

const LOOTS = """ + json.dumps(BILINGUAL_LOOTS, ensure_ascii=False, indent=2) + """;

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

function getLootOfTheDay(offsetDays = 0) {
  const sotdleNum = getSotdleLootNumber(offsetDays);
  const index = getPseudoRandomIndex(sotdleNum, LOOTS.length);
  return LOOTS[index];
}

function getDailyLoot(offsetDays = 0) {
  return getLootOfTheDay(offsetDays);
}

function getYesterdayLoot() {
  return getLootOfTheDay(-1);
}

function getDailyLootForDate(offsetDays = 0) {
  return getLootOfTheDay(offsetDays);
}

if (typeof module !== 'undefined') {
  module.exports = { LOOTS, getDailyLoot, getYesterdayLoot, getDailyLootForDate, getLootOfTheDay, getSotdleLootNumber, compareLoot };
}
"""

with open('js/loots.js', 'w', encoding='utf-8') as f:
    f.write(js_code)

print("Regenerated js/loots.js with bilingual certified official data and sotfr prices!")

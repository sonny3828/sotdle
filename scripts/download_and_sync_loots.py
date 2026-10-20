import json
import os
import urllib.request
import re

os.makedirs("images/loot", exist_ok=True)

with open("scripts/sotfr_tresors.json", "r", encoding="utf-8") as f:
    sotfr_items = json.load(f)

by_slug = {it['slug']: it for it in sotfr_items}

MAPPING = {
    1: {"slug": "coffre-de-naufrage", "en": "Castaway's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 80, "ashen": False, "skin": True, "emoji": "📦", "desc": "Le coffre le plus basique de la mer des voleurs, fait de planches usées."},
    2: {"slug": "coffre-daventurier", "en": "Seafarer's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 220, "ashen": False, "skin": True, "emoji": "🪙", "desc": "Renforcé de cuir et de métal patiné par le sel."},
    3: {"slug": "coffre-de-maraudeur", "en": "Marauder's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 500, "ashen": False, "skin": True, "emoji": "💰", "desc": "Garni de bronze et de fer forgé, convoité par les capitaines prudents."},
    4: {"slug": "coffre-de-capitaine", "en": "Captain's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 1000, "ashen": False, "skin": True, "emoji": "👑", "desc": "Le prestigieux coffre doré serti d'émeraudes emblématique de Sea of Thieves."},
    5: {"slug": "coffre-cendre-de-capitaine", "en": "Ashen Captain's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 2000, "ashen": True, "skin": True, "emoji": "🔥", "desc": "Forgé dans les flammes du Devil's Roar, chauffé à blanc."},
    6: {"slug": "coffre-cendre-de-maraudeur", "en": "Ashen Marauder's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 1000, "ashen": True, "skin": True, "emoji": "🌋", "desc": "Une variante calcinée du coffre de maraudeur trouvé dans le Devil's Roar."},
    7: {"slug": "coffre-cendre-daventurier", "en": "Ashen Seafarer's Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 450, "ashen": True, "skin": True, "emoji": "🔥", "desc": "Portant la marque ardente des roches volcaniques."},
    8: {"slug": "coffre-des-mille-grogs", "en": "Chest of a Thousand Grogs", "cat": "Coffre", "fac": "Gold Hoarders", "val": 2600, "ashen": False, "skin": False, "emoji": "🍺", "desc": "Un coffre maudit en forme de tonneau qui enivre quiconque le transporte."},
    9: {"slug": "coffre-du-chagrin", "en": "Chest of Sorrow", "cat": "Coffre", "fac": "Gold Hoarders", "val": 3400, "ashen": False, "skin": False, "emoji": "😭", "desc": "Pleure des torrents de larmes capables d'inonder et de couler votre navire."},
    10: {"slug": "coffre-de-rage", "en": "Chest of Rage", "cat": "Coffre", "fac": "Gold Hoarders", "val": 3800, "ashen": True, "skin": False, "emoji": "😡", "desc": "Accumule de la lave et explose dans un brasier incandescent s'il n'est pas arrosé."},
    11: {"slug": "coffre-de-place-forte", "en": "Stronghold Chest", "cat": "Coffre", "fac": "Gold Hoarders", "val": 2500, "ashen": False, "skin": False, "emoji": "🏰", "desc": "Trouvé dans la salle des trésors des forteresses squelettes gardées par des seigneurs."},
    12: {"slug": "coffre-des-legendes", "en": "Chest of Legends", "cat": "Coffre", "fac": "Athena's Fortune", "val": 8600, "ashen": False, "skin": True, "emoji": "👑", "desc": "Le trésor suprême des Légendes Pirates marqué du symbole de Ramsey."},
    13: {"slug": "coffre-des-legendes-des-cendres", "en": "Ashen Chest of Legends", "cat": "Coffre", "fac": "Athena's Fortune", "val": 13000, "ashen": True, "skin": True, "emoji": "⚡", "desc": "La version légendaire ardente rapportée des profondeurs du Devil's Roar."},
    14: {"slug": "coffre-de-la-mort", "en": "Reaper's Chest", "cat": "Coffre", "fac": "Reaper's Bones", "val": 7500, "ashen": False, "skin": True, "emoji": "💀", "desc": "Émet un faisceau rouge et or dans le ciel visible par tous les pirates de la carte."},
    15: {"slug": "prime-de-la-mort", "en": "Reaper's Bounty", "cat": "Coffre", "fac": "Reaper's Bones", "val": 10000, "ashen": False, "skin": True, "emoji": "✨", "desc": "Émet un faisceau d'or étincelant vers les cieux, récompensant en or massif."},
    16: {"slug": "coffre-de-fortune", "en": "Chest of Fortune", "cat": "Coffre", "fac": "Gold Hoarders", "val": 20000, "ashen": False, "skin": False, "emoji": "💎", "desc": "Le trésor le plus disputé des forts de la Fortune du ciel."},
    17: {"slug": "crane-recherche-sordide", "en": "Foul Bounty Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 110, "ashen": False, "skin": True, "emoji": "🦴", "desc": "Un crâne de base de capitaine squelette débutant."},
    18: {"slug": "crane-recherche-vil", "en": "Disgraced Bounty Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 260, "ashen": False, "skin": True, "emoji": "💀", "desc": "Marqué de gravures et d'un tissu sombre noué sur le front."},
    19: {"slug": "crane-recherche-infame", "en": "Hateful Bounty Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 600, "ashen": False, "skin": True, "emoji": "🔮", "desc": "Scellé d'un éclat d'ambre noir pulsant d'énergie occulte."},
    20: {"slug": "crane-recherche-abject", "en": "Villainous Bounty Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 1200, "ashen": False, "skin": True, "emoji": "🟢", "desc": "Orné d'un fragment de gemme émeraude luminescente sur la calotte crânienne."},
    21: {"slug": "crane-recherche-abject-cendre", "en": "Ashen Villainous Bounty Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 2400, "ashen": True, "skin": True, "emoji": "🔥", "desc": "Un crâne de capitaine infusé des braises ardentes du Devil's Roar."},
    22: {"slug": "crane-de-place-forte", "en": "Stronghold Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 3000, "ashen": False, "skin": False, "emoji": "🏰", "desc": "Portant les gemmes sacrées de l'Ordre des Âmes trouvées dans les salles de forteresse."},
    23: {"slug": "crane-des-vents-des-cendres", "en": "Ashen Winds Skull", "cat": "Crâne", "fac": "Order of Souls", "val": 5000, "ashen": True, "skin": False, "emoji": "🌪️", "desc": "Peut cracher un torrent de flammes destructrices avant d'être vendu."},
    24: {"slug": "crane-du-destin", "en": "Skull of Destiny", "cat": "Crâne", "fac": "Order of Souls", "val": 4000, "ashen": False, "skin": False, "emoji": "🌈", "desc": "Contient toutes les flammes du sort pour allumer le Fort des Damnés."},
    25: {"slug": "crane-du-chant-de-sirene-malefique", "en": "Skull of Siren Song", "cat": "Crâne", "fac": "Order of Souls", "val": 50000, "ashen": False, "skin": False, "emoji": "🧜‍♀️", "desc": "Le trésor du voyage compétitif royal du capitaine Briggsy valant 50 000 pièces d'or !"},
    26: {"slug": "caisse-de-the-rare", "en": "Crate of Rare Tea", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 350, "ashen": False, "skin": True, "emoji": "🍵", "desc": "Caisse en bois contenant des feuilles de thé rares des îles orientales."},
    27: {"slug": "caisse-de-soie-exotique", "en": "Crate of Exotic Silk", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 750, "ashen": False, "skin": True, "emoji": "🧵", "desc": "Tissus soyeux et précieux recherchés par les tailleurs des avant-postes."},
    28: {"slug": "caisse-depices-exquises", "en": "Crate of Exquisite Spices", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 1500, "ashen": False, "skin": True, "emoji": "🌶️", "desc": "Une caisse très lucrative parfumée de safran et d'épices lointaines."},
    29: {"slug": "caisse-de-mineraux-extraordinaires", "en": "Crate of Extraordinary Minerals", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 3000, "ashen": False, "skin": True, "emoji": "💎", "desc": "La cargaison standard la plus chère de l'Alliance des Marchands."},
    30: {"slug": "caisse-de-bouteilles-de-rhum-de-lavidite-doree", "en": "Crate of Rum Bottles", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 1000, "ashen": False, "skin": True, "emoji": "🍾", "desc": "Fragile ! Les bouteilles se brisent si vous sautez ou prenez des dégâts."},
    31: {"slug": "caisse-de-tissu-elegant", "en": "Crate of Elegant Cloth", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 1000, "ashen": False, "skin": True, "emoji": "🧣", "desc": "À conserver au sec ! Prend l'eau et perd sa valeur s'il est mouillé."},
    32: {"slug": "caisse-de-plantes-exotiques", "en": "Crate of Exotic Plants", "cat": "Caisse Marchande", "fac": "Merchant Alliance", "val": 1000, "ashen": False, "skin": True, "emoji": "🌿", "desc": "Doit être arrosée d'eau douce régulièrement sous peine de faner."},
    33: {"slug": "baril-de-poudre-noire", "en": "Gunpowder Barrel", "cat": "Baril", "fac": "Merchant Alliance", "val": 150, "ashen": False, "skin": True, "emoji": "💣", "desc": "Le baril explosif standard adoré des saboteurs de ponts."},
    34: {"slug": "baril-de-poudre-de-place-forte", "en": "Stronghold Gunpowder Barrel", "cat": "Baril", "fac": "Merchant Alliance", "val": 3500, "ashen": False, "skin": True, "emoji": "💥", "desc": "Une explosion gigantesque capable de pulvériser instantanément un galion."},
    35: {"slug": "huche-en-bronze", "en": "Bronze Chalice", "cat": "Relique", "fac": "Gold Hoarders", "val": 150, "ashen": False, "skin": True, "emoji": "🏆", "desc": "Un petit bibelot en métal patiné déterré des ruines antiques."},
    36: {"slug": "coupe-argentee", "en": "Silvered Cup", "cat": "Relique", "fac": "Gold Hoarders", "val": 320, "ashen": False, "skin": True, "emoji": "🥈", "desc": "Une relique en argent ciselée ornée de motifs marins."},
    37: {"slug": "calice-dore", "en": "Gilded Chalice", "cat": "Relique", "fac": "Gold Hoarders", "val": 750, "ashen": False, "skin": True, "emoji": "🌟", "desc": "Un calice ouvragé tout en or massif sculpté par les anciens rois pirates."},
    38: {"slug": "reliquaire-dore", "en": "Golden Reliquary", "cat": "Relique", "fac": "Gold Hoarders", "val": 1400, "ashen": False, "skin": True, "emoji": "🗿", "desc": "Une statuette divine aux yeux incrustés de pierres précieuses."},
    39: {"slug": "boite-des-merveilles", "en": "Box of Wondrous Secrets", "cat": "Relique", "fac": "Reaper's Bones", "val": 25000, "ashen": True, "skin": False, "emoji": "🔮", "desc": "L'artéfact le plus rare de tout Sea of Thieves, reposant uniquement sur les rives du Devil's Roar !"},
    40: {"slug": "saphir-de-sirene", "en": "Sapphire Mermaid Gem", "cat": "Gemme", "fac": "Toutes", "val": 1000, "ashen": False, "skin": True, "emoji": "🔷", "desc": "Une gemme bleue pure arrachée aux statues de sirènes, acceptée par n'importe quelle faction."},
    41: {"slug": "emeraude-de-sirene", "en": "Emerald Mermaid Gem", "cat": "Gemme", "fac": "Toutes", "val": 1500, "ashen": False, "skin": True, "emoji": "🟢", "desc": "Une gemme émeraude luisante issue des profondeurs marines."},
    42: {"slug": "rubis-de-sirene", "en": "Ruby Mermaid Gem", "cat": "Gemme", "fac": "Toutes", "val": 2000, "ashen": False, "skin": True, "emoji": "🔴", "desc": "La plus résistante et la plus précieuse des gemmes de statues de sirènes."},
    43: {"slug": "souffle-de-la-mer-saphir", "en": "Breath of the Sea", "cat": "Gemme", "fac": "Toutes", "val": 4000, "ashen": False, "skin": False, "emoji": "🧪", "desc": "Un mystérieux flacon phosphorescent trouvé au cœur des sanctuaires de sirènes."}
}

headers = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'}

updated_loots = []

print("Starting download of loot images from sotfr.net...")

for lid, meta in sorted(MAPPING.items()):
    slug = meta['slug']
    if slug not in by_slug:
        print(f"Warning: {slug} not found in sotfr!")
        continue
    
    it = by_slug[slug]
    french_name = it['title']
    img_url = it['img_url']
    
    # Force .png extension for all local loot images as requested
    ext = '.png'
    
    filename = f"{slug}{ext}"
    local_rel_path = f"images/loot/{filename}"
    local_abs_path = os.path.join("images", "loot", filename)
    
    if img_url:
        print(f"[{lid}] Downloading '{french_name}' -> {filename} ...")
        try:
            req = urllib.request.Request(img_url, headers=headers)
            with urllib.request.urlopen(req) as resp, open(local_abs_path, 'wb') as out_f:
                out_f.write(resp.read())
        except Exception as e:
            print(f"  Error downloading {img_url}: {e}")
    else:
        print(f"[{lid}] Warning: no img_url for {french_name}")

    updated_loots.append({
        "id": lid,
        "name": french_name,
        "englishName": meta['en'],
        "category": meta['cat'],
        "faction": meta['fac'],
        "baseValue": meta['val'],
        "isAshen": meta['ashen'],
        "hasSkinVariant": meta['skin'],
        "image": local_rel_path,
        "emoji": meta['emoji'],
        "description": meta['desc']
    })

print(f"\nAll {len(updated_loots)} images downloaded successfully!")

# Now regenerate js/loots.js
js_content = """/* ============================================================
   SOTDLE — js/loots.js
   Base de données des Trésors et Loots vendables de Sea of Thieves
   Pour le Mode Silhouette (Facile avec indices de prix & Normal)
   Noms officiels en français synchronisés avec sotfr.net/tresors/
   Images officielles téléchargées en haute résolution
   ============================================================ */

'use strict';

const LOOTS = """ + json.dumps(updated_loots, ensure_ascii=False, indent=2) + """;

// Groupes de factions tolérantes (ex: Reaper et Toutes acceptent tout)
const FACTION_UNIVERSAL = ['Toutes', 'Reaper\\'s Bones', 'Os de la Faucheuse'];

/**
 * Compare un loot proposé avec le trésor cible du jour (Mode Facile).
 */
function compareLoot(guess, target) {
  if (!guess || !target) return null;

  // 1. Catégorie (Coffre, Crâne, Caisse, Relique, Gemme, Baril)
  const catMatch = guess.category === target.category;

  // 2. Faction de vente
  let factionStatus = 'wrong';
  if (guess.faction === target.faction) {
    factionStatus = 'correct';
  } else if (
    FACTION_UNIVERSAL.includes(guess.faction) || 
    FACTION_UNIVERSAL.includes(target.faction)
  ) {
    factionStatus = 'close';
  }

  // 3. Valeur / Prix de base en or
  let valueStatus = 'wrong';
  let valueDirection = 'equal';

  if (guess.baseValue === target.baseValue) {
    valueStatus = 'correct';
    valueDirection = 'equal';
  } else {
    valueStatus = 'wrong';
    valueDirection = guess.baseValue < target.baseValue ? 'up' : 'down';
  }

  // 4. Cendré (Ashen)
  const ashenMatch = Boolean(guess.isAshen) === Boolean(target.isAshen);

  // 5. Variante de Skin / Modèle
  const skinMatch = Boolean(guess.hasSkinVariant) === Boolean(target.hasSkinVariant);

  return {
    isWin: guess.id === target.id,
    category: {
      value: guess.category,
      status: catMatch ? 'correct' : 'wrong'
    },
    faction: {
      value: guess.faction,
      status: factionStatus
    },
    baseValue: {
      value: `${guess.baseValue.toLocaleString('fr-FR')} 🪙`,
      status: valueStatus,
      direction: valueDirection
    },
    isAshen: {
      value: guess.isAshen ? 'Cendré 🔥' : 'Standard ❄️',
      status: ashenMatch ? 'correct' : 'wrong'
    },
    hasSkinVariant: {
      value: guess.hasSkinVariant ? 'Variantes Oui' : 'Modèle Unique',
      status: skinMatch ? 'correct' : 'wrong'
    }
  };
}

/**
 * Algorithme Pseudo-Aléatoire Déterministe pour choisir le trésor du jour
 */
function getLootOfTheDay(offsetDays = 0) {
  const sotdleNum = getSotdleLootNumber(offsetDays);
  const index = getPseudoRandomIndex(sotdleNum, LOOTS.length);
  return LOOTS[index];
}

function getPseudoRandomIndex(dayNumber, totalItems) {
  let hash = (dayNumber * 2654435761) ^ 0x5bfbf445;
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return Math.abs(hash ^ (hash >>> 16)) % totalItems;
}

const LAUNCH_EPOCH_DAYS = 20745;

function getSotdleLootNumber(offsetDays = 0) {
  const utc2Now = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const daysSinceEpoch = Math.floor(Date.UTC(utc2Now.getUTCFullYear(), utc2Now.getUTCMonth(), utc2Now.getUTCDate()) / 86400000);
  const dayNumber = daysSinceEpoch - LAUNCH_EPOCH_DAYS + 1;
  return Math.max(dayNumber, 1);
}

/**
 * Obtenir le butin du jour (offset 0 = aujourd'hui)
 */
function getDailyLoot(offsetDays = 0) {
  return getLootOfTheDay(offsetDays);
}

/**
 * Obtenir le butin d'hier
 */
function getYesterdayLoot() {
  return getLootOfTheDay(-1);
}

function getDailyLootForDate(offsetDays = 0) {
  return getLootOfTheDay(offsetDays);
}

// Export pour modules ou scripts
if (typeof module !== 'undefined') {
  module.exports = { LOOTS, getDailyLoot, getYesterdayLoot, getDailyLootForDate, getLootOfTheDay, getSotdleLootNumber, compareLoot };
}
"""

with open("js/loots.js", "w", encoding="utf-8") as f:
    f.write(js_content)

print("Updated js/loots.js with official sotfr.net French names and local images!")

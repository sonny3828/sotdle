/* ============================================================
   SOTDLE — characters.js
   Base de données des personnages Sea of Thieves
   Noms propres (factions, régions, noms) gardés en anglais.
   ============================================================ */

const CHARACTERS = [
  {
    id: 1,
    name: "Captain Flameheart",
    faction: "Reaper's Bones",
    region: "The Ancient Isles",
    role: "Chef",
    species: "Squelette",
    gender: "Homme",
    emoji: "🔥",
    image: "images/characters/flameheart.png"
  },
  {
    id: 2,
    name: "Belle",
    faction: "Indépendant",
    region: "Partout",
    role: "Donneuse de quête",
    species: "Humain",
    gender: "Femme",
    emoji: "🧭",
    image: "images/characters/belle.png"
  },
  {
    id: 3,
    name: "Ramsey",
    faction: "Athena's Fortune",
    region: "The Shores of Gold",
    role: "Chef",
    species: "Spectre",
    gender: "Homme",
    emoji: "👑",
    image: "images/characters/ramsey.png",
    aliases: ["Pirate Lord"]
  },
  {
    id: 4,
    name: "Captain Rathbone",
    faction: "Gold Hoarders",
    region: "The Shores of Gold",
    role: "Antagoniste",
    species: "Squelette",
    gender: "Homme",
    emoji: "💀",
    image: "images/characters/rathbone.png",
    aliases: ["The Gold Hoarder", "Gold Hoarder"]
  },
  {
    id: 5,
    name: "Captain Briggsy",
    faction: "Indépendant",
    region: "The Wilds",
    role: "Antagoniste",
    species: "Squelette",
    gender: "Femme",
    emoji: "💀",
    image: "images/characters/briggsy.png",
    aliases: ["Briggsy"]
  },
  {
    id: 6,
    name: "Stitcher Jim",
    faction: "Reaper's Bones",
    region: "The Wilds",
    role: "Traître",
    species: "Humain",
    gender: "Homme",
    emoji: "🪡",
    image: "images/characters/stitcher-jim.png"
  },
  {
    id: 7,
    name: "Madame Olivia",
    faction: "Order of Souls",
    region: "The Ancient Isles",
    role: "Vendeuse",
    species: "Humain",
    gender: "Femme",
    emoji: "🔮",
    image: "images/characters/madame-olivia.png"
  },
  {
    id: 8,
    name: "Duke",
    faction: "Bilge Rats",
    region: "Partout",
    role: "Vendeur",
    species: "Humain",
    gender: "Homme",
    emoji: "🐀",
    image: "images/characters/duke.png"
  },
  {
    id: 9,
    name: "Larinna",
    faction: "Bilge Rats",
    region: "Partout",
    role: "Chef",
    species: "Humain",
    gender: "Femme",
    emoji: "⚔️",
    image: "images/characters/larinna.png"
  },
  {
    id: 10,
    name: "Merrick",
    faction: "Hunter's Call",
    region: "The Ancient Isles",
    role: "Vendeur",
    species: "Humain",
    gender: "Homme",
    emoji: "🎣",
    image: "images/characters/merrick.png"
  },
  {
    id: 11,
    name: "Chief Trader Mollie",
    faction: "Merchant Alliance",
    region: "The Shores of Plenty",
    role: "Chef",
    species: "Humain",
    gender: "Femme",
    emoji: "📦",
    image: "images/characters/trader-mollie.png",
    aliases: ["Mollie"]
  },
  {
    id: 12,
    name: "Wanda",
    faction: "Reaper's Bones",
    region: "The Devil's Roar",
    role: "Antagoniste",
    species: "Squelette",
    gender: "Femme",
    emoji: "🔧",
    image: "images/characters/wanda.png",
    aliases: ["Warsmith", "Captain Warsmith"]
  },
  {
    id: 13,
    name: "Umbra",
    faction: "Indépendant",
    region: "The Shores of Plenty",
    role: "Chroniqueuse",
    species: "Humain",
    gender: "Femme",
    emoji: "📜",
    image: "images/characters/umbra.png"
  },
  {
    id: 14,
    name: "The Servant of the Flame",
    faction: "Reaper's Bones",
    region: "The Ancient Isles",
    role: "Chef",
    species: "Humain",
    gender: "Homme",
    emoji: "🕯️",
    image: "images/characters/servant-of-the-flame.png",
    aliases: ["Flameheart Jr"]
  },
  {
    id: 15,
    name: "Sudds",
    faction: "Indépendant",
    region: "The Shores of Plenty",
    role: "Astronome",
    species: "Humain",
    gender: "Homme",
    emoji: "⭐",
    image: "images/characters/sudds.png"
  },
  {
    id: 16,
    name: "Sir Arthur Pendragon",
    faction: "Athena's Fortune",
    region: "Partout",
    role: "Explorateur",
    species: "Spectre",
    gender: "Homme",
    emoji: "⚔️",
    image: "images/characters/pendragon.png",
    aliases: ["Pendragon"]
  },
  {
    id: 17,
    name: "Salty",
    faction: "Indépendant",
    region: "The Ancient Isles",
    role: "Compagnon",
    species: "Perroquet",
    gender: "Indéterminé",
    emoji: "🦜",
    image: "images/characters/salty.png"
  },
  {
    id: 18,
    name: "DeMarco Singh",
    faction: "Sea Dogs",
    region: "The Wilds",
    role: "Chef",
    species: "Humain",
    gender: "Homme",
    emoji: "🏆",
    image: "images/characters/demarco-singh.png",
    aliases: ["DeMarco"]
  },
  {
    id: 19,
    name: "Lesedi Singh",
    faction: "Sea Dogs",
    region: "The Wilds",
    role: "Chef",
    species: "Humain",
    gender: "Femme",
    emoji: "⚔️",
    image: "images/characters/lesedi-singh.png",
    aliases: ["Lesedi"]
  },
  {
    id: 20,
    name: "Tasha",
    faction: "Bilge Rats",
    region: "The Ancient Isles",
    role: "Tavernière",
    species: "Humain",
    gender: "Femme",
    emoji: "🍺",
    image: "images/characters/tasha.png"
  },
  {
    id: 21,
    name: "Grace Morrow",
    faction: "Merchant Alliance",
    region: "The Devil's Roar",
    role: "Exploratrice",
    species: "Humain",
    gender: "Femme",
    emoji: "🌋",
    image: "images/characters/grace-morrow.png",
    aliases: ["Captain Morrow"]
  },
  {
    id: 22,
    name: "Serik",
    faction: "Hunter's Call",
    region: "The Ancient Isles",
    role: "Vendeuse",
    species: "Humain",
    gender: "Femme",
    emoji: "🎣",
    image: "images/characters/serik.png"
  },
  {
    id: 23,
    name: "Tallulah",
    faction: "Indépendant",
    region: "The Devil's Roar",
    role: "Tavernière",
    species: "Humain",
    gender: "Femme",
    emoji: "🍺",
    image: "images/characters/tallulah.png"
  },
  {
    id: 24,
    name: "The Masked Stranger",
    faction: "Reaper's Bones",
    region: "The Ancient Isles",
    role: "Mystérieuse",
    species: "Humain",
    gender: "Femme",
    emoji: "🎭",
    image: "images/characters/masked-stranger.png"
  },
  {
    id: 25,
    name: "The Ferryman",
    faction: "Indépendant",
    region: "The Sea of the Damned",
    role: "Capitaine",
    species: "Spectre",
    gender: "Homme",
    emoji: "⛵",
    image: "images/characters/ferryman.png"
  },
  {
    id: 26,
    name: "Lord Graymarrow",
    faction: "Indépendant",
    region: "The Wilds",
    role: "Antagoniste",
    species: "Squelette",
    gender: "Homme",
    emoji: "💀",
    image: "images/characters/graymarrow.png",
    aliases: ["Graymarrow"]
  },
  {
    id: 27,
    name: "Mysterious Stranger",
    faction: "Athena's Fortune",
    region: "Partout",
    role: "Mystérieux",
    species: "Humain",
    gender: "Homme",
    emoji: "🗝️",
    image: "images/characters/mysterious-stranger.png"
  },
  {
    id: 28,
    name: "Amaranta",
    faction: "Sea Dogs",
    region: "The Shores of Plenty",
    role: "Antagoniste",
    species: "Humain",
    gender: "Femme",
    emoji: "🗡️",
    image: "images/characters/amaranta.png"
  },
  {
    id: 29,
    name: "Wild Rose",
    faction: "Indépendant",
    region: "The Shores of Plenty",
    role: "Exploratrice",
    species: "Spectre",
    gender: "Femme",
    emoji: "🌹",
    image: "images/characters/wild-rose.png",
    aliases: ["Rose"]
  },
  {
    id: 30,
    name: "George",
    faction: "Indépendant",
    region: "The Shores of Plenty",
    role: "Explorateur",
    species: "Spectre",
    gender: "Homme",
    emoji: "💍",
    image: "images/characters/george.png"
  },
  {
    id: 31,
    name: "Davy Jones",
    faction: "Dark Brethren",
    region: "The Sea of the Damned",
    role: "Antagoniste",
    species: "Monstre",
    gender: "Homme",
    emoji: "🐙",
    image: "images/characters/davy-jones.png"
  },
  {
    id: 32,
    name: "Captain Jack Sparrow",
    faction: "Indépendant",
    region: "Partout",
    role: "Explorateur",
    species: "Humain",
    gender: "Homme",
    emoji: "🧭",
    image: "images/characters/jack-sparrow.png",
    aliases: ["Jack Sparrow"]
  },
  {
    id: 33,
    name: "Joshamee Gibbs",
    faction: "Indépendant",
    region: "Partout",
    role: "Compagnon",
    species: "Humain",
    gender: "Homme",
    emoji: "📜",
    image: "images/characters/gibbs.png",
    aliases: ["Gibbs"]
  },
  {
    id: 34,
    name: "Calypso",
    faction: "Indépendant",
    region: "The Shores of Plenty",
    role: "Mystique",
    species: "Humain",
    gender: "Femme",
    emoji: "🦀",
    image: "images/characters/calypso.png",
    aliases: ["The Castaway", "Tia Dalma"]
  },
  {
    id: 35,
    name: "The Siren Queen",
    faction: "Indépendant",
    region: "The Ancient Isles",
    role: "Antagoniste",
    species: "Sirène",
    gender: "Femme",
    emoji: "🧜‍♀️",
    image: "images/characters/siren-queen.png",
    aliases: ["Siren Queen"]
  },
  {
    id: 36,
    name: "Humphrey the Hoarder",
    faction: "Gold Hoarders",
    region: "The Shores of Plenty",
    role: "Vendeur",
    species: "Humain",
    gender: "Homme",
    emoji: "💰",
    image: "images/characters/humphrey.png",
    aliases: ["Humphrey"]
  },
  {
    id: 37,
    name: "Madame Olive",
    faction: "Order of Souls",
    region: "The Shores of Plenty",
    role: "Vendeuse",
    species: "Humain",
    gender: "Femme",
    emoji: "🔮",
    image: "images/characters/madame-olive.png"
  },
  {
    id: 38,
    name: "Sovereign Margot",
    faction: "Sovereigns",
    region: "The Shores of Plenty",
    role: "Vendeuse",
    species: "Humain",
    gender: "Femme",
    emoji: "👑",
    image: "images/characters/sovereign-margot.png"
  },
  {
    id: 39,
    name: "The Bonesmith",
    faction: "Reaper's Bones",
    region: "The Ancient Isles",
    role: "Vendeur",
    species: "Squelette",
    gender: "Homme",
    emoji: "🦴",
    image: "images/characters/bonesmith.png"
  },
  {
    id: 40,
    name: "Blind Bob",
    faction: "Athena's Fortune",
    region: "The Shores of Plenty",
    role: "Tavernier",
    species: "Humain",
    gender: "Homme",
    emoji: "🍺",
    image: "images/characters/blind-bob.png"
  }
];

// Groupes "proches" pour les indices jaunes (espèces non-vivantes)
const CLOSE_GROUPS = {
  species: [
    ["Spectre", "Squelette"] // Les deux sont "non-vivants"
  ]
};

/**
 * Calcule le numéro de l'édition du Sotdle (incrémenté de 1 chaque jour à minuit UTC+2).
 * Aujourd'hui = #1, demain = #2, etc.
 */
function getSotdleNumber(offsetDays = 0) {
  const utc2 = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const y = utc2.getUTCFullYear();
  const m = utc2.getUTCMonth();
  const d = utc2.getUTCDate();
  const epochDays = Math.floor(Date.UTC(y, m, d) / 86400000);

  // Date de lancement officielle de Sotdle : 19 octobre 2026 = Jour 1 (#1)
  const LAUNCH_EPOCH_DAYS = 20744;
  return Math.max(epochDays - LAUNCH_EPOCH_DAYS, 1);
}

/**
 * Retourne le personnage d'un jour donné (offset 0 = aujourd'hui, -1 = hier, etc.)
 * Synchronisé sur le fuseau horaire Europe (Minuit UTC+2).
 */
function getDailyCharacterForDate(offsetDays = 0) {
  const utc2 = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const y = utc2.getUTCFullYear();
  const m = utc2.getUTCMonth();
  const d = utc2.getUTCDate();

  // Nombre de jours écoulés depuis l'époque UTC (1er janvier 1970)
  const epochDays = Math.floor(Date.UTC(y, m, d) / 86400000);

  // Générateur linéaire congruentiel à permutation complète (pgcd(17, CHARACTERS.length) = 1)
  const a = 17;
  const c = 11;
  const index = ((epochDays * a + c) % CHARACTERS.length + CHARACTERS.length) % CHARACTERS.length;
  return CHARACTERS[index];
}

/**
 * Retourne le personnage du jour (Sotdle du jour).
 */
function getDailyCharacter() {
  return getDailyCharacterForDate(0);
}

/**
 * Retourne le personnage de la veille (Sotdle d'hier).
 */
function getYesterdayCharacter() {
  return getDailyCharacterForDate(-1);
}

/**
 * Compare un attribut entre guess et answer.
 * Retourne "correct" | "close" | "wrong"
 */
function compareAttribute(attr, guessValue, answerValue) {
  if (guessValue === answerValue) return "correct";

  // Vérifier si les valeurs sont "proches"
  if (CLOSE_GROUPS[attr]) {
    for (const group of CLOSE_GROUPS[attr]) {
      if (group.includes(guessValue) && group.includes(answerValue)) {
        return "close";
      }
    }
  }

  return "wrong";
}

/**
 * Compare un personnage deviné contre le personnage cible.
 * Retourne un objet avec le résultat pour chaque attribut.
 */
function compareCharacters(guess, answer) {
  const attrs = ["faction", "region", "role", "species", "gender"];
  const result = { name: guess.name, emoji: guess.emoji, image: guess.image };

  for (const attr of attrs) {
    result[attr] = {
      value: guess[attr],
      status: compareAttribute(attr, guess[attr], answer[attr])
    };
  }

  result.isCorrect = attrs.every(a => result[a].status === "correct");
  return result;
}

// Export pour usage dans classic.js
if (typeof module !== 'undefined') {
  module.exports = { CHARACTERS, getDailyCharacter, getYesterdayCharacter, getDailyCharacterForDate, getSotdleNumber, compareCharacters };
}

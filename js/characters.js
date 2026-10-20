/* ============================================================
   SOTDLE — js/characters.js
   Base de données bilingue certifiée des personnages Sea of Thieves
   Noms officiels en Anglais (EN) et Français (FR)
   ============================================================ */

'use strict';

const CHARACTERS = [
  {
    "id": 1,
    "name": "Captain Flameheart",
    "nameFr": "Capitaine Flameheart",
    "faction": "Reaper's Bones",
    "region": "The Ancient Isles",
    "role": "Chef",
    "species": "Squelette",
    "gender": "Homme",
    "emoji": "🔥",
    "image": "images/characters/flameheart.webp",
    "aliases": [
      "Flameheart",
      "Flamme-du-cœur"
    ]
  },
  {
    "id": 2,
    "name": "Belle",
    "nameFr": "Belle",
    "faction": "Indépendant",
    "region": "Partout",
    "role": "Donneuse de quête",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🧭",
    "image": "images/characters/belle.webp",
    "aliases": [
      "The Legend of the Deep"
    ]
  },
  {
    "id": 3,
    "name": "The Pirate Lord",
    "nameFr": "Le Seigneur de la Piraterie",
    "faction": "Athena's Fortune",
    "region": "The Shores of Gold",
    "role": "Chef",
    "species": "Spectre",
    "gender": "Homme",
    "emoji": "👑",
    "image": "images/characters/ramsey.webp",
    "aliases": [
      "Ramsey",
      "Ramsey Singh",
      "Pirate Lord"
    ]
  },
  {
    "id": 4,
    "name": "The Gold Hoarder",
    "nameFr": "Le Collectionneur d'Or",
    "faction": "Gold Hoarders",
    "region": "The Shores of Gold",
    "role": "Antagoniste",
    "species": "Squelette",
    "gender": "Homme",
    "emoji": "💀",
    "image": "images/characters/rathbone.webp",
    "aliases": [
      "Captain Rathbone",
      "Rathbone",
      "Gold Hoarder"
    ]
  },
  {
    "id": 5,
    "name": "Captain Briggsy",
    "nameFr": "Capitaine Briggsy",
    "faction": "Indépendant",
    "region": "The Wilds",
    "role": "Antagoniste",
    "species": "Squelette",
    "gender": "Femme",
    "emoji": "🗡️",
    "image": "images/characters/briggsy.webp",
    "aliases": [
      "Briggsy"
    ]
  },
  {
    "id": 6,
    "name": "Stitcher Jim",
    "nameFr": "Jim le Rafistoleur",
    "faction": "Reaper's Bones",
    "region": "The Wilds",
    "role": "Traître",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🐍",
    "image": "images/characters/stitcher-jim.webp",
    "aliases": [
      "Jim",
      "Herald of the Flame"
    ]
  },
  {
    "id": 7,
    "name": "Madame Olivia",
    "nameFr": "Madame Olivia",
    "faction": "Order of Souls",
    "region": "The Ancient Isles",
    "role": "Vendeuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🔮",
    "image": "images/characters/madame-olivia.webp",
    "aliases": [
      "Olivia"
    ]
  },
  {
    "id": 8,
    "name": "Duke",
    "nameFr": "Duke",
    "faction": "Bilge Rats",
    "region": "Partout",
    "role": "Vendeur",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🍺",
    "image": "images/characters/duke.webp",
    "aliases": [
      "Bilge Rat Duke"
    ]
  },
  {
    "id": 9,
    "name": "Larinna",
    "nameFr": "Larinna",
    "faction": "Bilge Rats",
    "region": "Partout",
    "role": "Chef",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "📜",
    "image": "images/characters/larinna.webp",
    "aliases": []
  },
  {
    "id": 10,
    "name": "Merrick",
    "nameFr": "Merrick",
    "faction": "Hunter's Call",
    "region": "The Ancient Isles",
    "role": "Vendeur",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🦈",
    "image": "images/characters/merrick.webp",
    "aliases": [
      "Old Merrick"
    ]
  },
  {
    "id": 11,
    "name": "Chief Trader Mollie",
    "nameFr": "Marchande en chef Mollie",
    "faction": "Merchant Alliance",
    "region": "The Shores of Plenty",
    "role": "Chef",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "📦",
    "image": "images/characters/mollie.webp",
    "aliases": [
      "Senior Trader Mollie",
      "Mollie"
    ]
  },
  {
    "id": 12,
    "name": "The Masked Stranger",
    "nameFr": "L'Étrangère Masquée",
    "faction": "Dark Brethren",
    "region": "Inconnue",
    "role": "Antagoniste",
    "species": "Squelette",
    "gender": "Femme",
    "emoji": "🎭",
    "image": "images/characters/masked-stranger.webp",
    "aliases": [
      "L'Etrangere Masquee",
      "Etrangere Masquee",
      "Étrangère Masquée",
      "Masked Stranger",
      "Wanda",
      "The Warsmith",
      "Warsmith",
      "La Maîtresse des Armes"
    ]
  },
  {
    "id": 13,
    "name": "Umbra",
    "nameFr": "Umbra",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Chroniqueuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "📖",
    "image": "images/characters/umbra.webp",
    "aliases": [
      "The Chronicler"
    ]
  },
  {
    "id": 14,
    "name": "The Servant of the Flame",
    "nameFr": "Le Serviteur de la Flamme",
    "faction": "Reaper's Bones",
    "region": "The Ancient Isles",
    "role": "Chef",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🕯️",
    "image": "images/characters/servant-of-the-flame.webp",
    "aliases": [
      "Servant of the Flame",
      "Flameheart Jr"
    ]
  },
  {
    "id": 15,
    "name": "Sudds",
    "nameFr": "Sudds",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Astronome",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "⭐",
    "image": "images/characters/sudds.webp",
    "aliases": []
  },
  {
    "id": 16,
    "name": "Sir Arthur Pendragon",
    "nameFr": "Sir Arthur Pendragon",
    "faction": "Athena's Fortune",
    "region": "Partout",
    "role": "Explorateur",
    "species": "Spectre",
    "gender": "Homme",
    "emoji": "🗡️",
    "image": "images/characters/pendragon.webp",
    "aliases": [
      "Pendragon",
      "Arthur Pendragon"
    ]
  },
  {
    "id": 17,
    "name": "Salty",
    "nameFr": "Salty",
    "faction": "Indépendant",
    "region": "The Ancient Isles",
    "role": "Compagnon",
    "species": "Perroquet",
    "gender": "Indéterminé",
    "emoji": "🦜",
    "image": "images/characters/salty.webp",
    "aliases": [
      "Salty the Parrot"
    ]
  },
  {
    "id": 18,
    "name": "DeMarco Singh",
    "nameFr": "DeMarco Singh",
    "faction": "Sea Dogs",
    "region": "The Wilds",
    "role": "Chef",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🏆",
    "image": "images/characters/demarco.webp",
    "aliases": [
      "DeMarco"
    ]
  },
  {
    "id": 19,
    "name": "Lesedi Singh",
    "nameFr": "Lesedi Singh",
    "faction": "Sea Dogs",
    "region": "The Wilds",
    "role": "Chef",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🎯",
    "image": "images/characters/lesedi.webp",
    "aliases": [
      "Lesedi"
    ]
  },
  {
    "id": 20,
    "name": "Tasha",
    "nameFr": "Tasha",
    "faction": "Bilge Rats",
    "region": "The Ancient Isles",
    "role": "Tavernière",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🍺",
    "image": "images/characters/tasha.webp",
    "aliases": []
  },
  {
    "id": 21,
    "name": "Captain Grace Morrow",
    "nameFr": "Capitaine Grace Morrow",
    "faction": "Merchant Alliance",
    "region": "The Devil's Roar",
    "role": "Exploratrice",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🌋",
    "image": "images/characters/grace-morrow.webp",
    "aliases": [
      "Grace Morrow",
      "Captain Morrow"
    ]
  },
  {
    "id": 22,
    "name": "Serik",
    "nameFr": "Serik",
    "faction": "Hunter's Call",
    "region": "The Ancient Isles",
    "role": "Vendeuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🎣",
    "image": "images/characters/serik.webp",
    "aliases": []
  },
  {
    "id": 23,
    "name": "Tallulah",
    "nameFr": "Tallulah",
    "faction": "Indépendant",
    "region": "The Devil's Roar",
    "role": "Tavernière",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🍻",
    "image": "images/characters/tallulah.webp",
    "aliases": []
  },
  {
    "id": 24,
    "name": "The Ferryman",
    "nameFr": "Le Passeur",
    "faction": "Indépendant",
    "region": "The Sea of the Damned",
    "role": "Capitaine",
    "species": "Spectre",
    "gender": "Homme",
    "emoji": "⛵",
    "image": "images/characters/ferryman.webp",
    "aliases": [
      "Ferryman",
      "Passeur des Damnés"
    ]
  },
  {
    "id": 25,
    "name": "Lord Graymarrow",
    "nameFr": "Seigneur Graymarrow",
    "faction": "Indépendant",
    "region": "The Wilds",
    "role": "Antagoniste",
    "species": "Squelette",
    "gender": "Homme",
    "emoji": "💀",
    "image": "images/characters/graymarrow.webp",
    "aliases": [
      "Graymarrow"
    ]
  },
  {
    "id": 26,
    "name": "Mysterious Stranger",
    "nameFr": "Le Mystérieux Étranger",
    "faction": "Athena's Fortune",
    "region": "Partout",
    "role": "Mystérieux",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "👁️",
    "image": "images/characters/mysterious-stranger.webp",
    "aliases": [
      "Stranger"
    ]
  },
  {
    "id": 27,
    "name": "Amaranta",
    "nameFr": "Amaranta",
    "faction": "Sea Dogs",
    "region": "The Shores of Plenty",
    "role": "Antagoniste",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🗡️",
    "image": "images/characters/amaranta.webp",
    "aliases": []
  },
  {
    "id": 28,
    "name": "Wild Rose",
    "nameFr": "Rose Sauvage",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Exploratrice",
    "species": "Spectre",
    "gender": "Femme",
    "emoji": "🌹",
    "image": "images/characters/wild-rose.webp",
    "aliases": [
      "Rose"
    ]
  },
  {
    "id": 29,
    "name": "George",
    "nameFr": "George",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Explorateur",
    "species": "Spectre",
    "gender": "Homme",
    "emoji": "💍",
    "image": "images/characters/george.webp",
    "aliases": []
  },
  {
    "id": 30,
    "name": "Davy Jones",
    "nameFr": "Davy Jones",
    "faction": "Dark Brethren",
    "region": "The Sea of the Damned",
    "role": "Antagoniste",
    "species": "Monstre",
    "gender": "Homme",
    "emoji": "🐙",
    "image": "images/characters/davy-jones.webp",
    "aliases": []
  },
  {
    "id": 31,
    "name": "Captain Jack Sparrow",
    "nameFr": "Capitaine Jack Sparrow",
    "faction": "Indépendant",
    "region": "Partout",
    "role": "Explorateur",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🧭",
    "image": "images/characters/jack-sparrow.webp",
    "aliases": [
      "Jack Sparrow",
      "Jack"
    ]
  },
  {
    "id": 32,
    "name": "Joshamee Gibbs",
    "nameFr": "Joshamee Gibbs",
    "faction": "Indépendant",
    "region": "Partout",
    "role": "Compagnon",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🗺️",
    "image": "images/characters/gibbs.webp",
    "aliases": [
      "Gibbs"
    ]
  },
  {
    "id": 33,
    "name": "Calypso",
    "nameFr": "Calypso",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Mystique",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🌊",
    "image": "images/characters/calypso.webp",
    "aliases": [
      "Tia Dalma"
    ]
  },
  {
    "id": 34,
    "name": "The Siren Queen",
    "nameFr": "La Reine des Sirènes",
    "faction": "Indépendant",
    "region": "The Ancient Isles",
    "role": "Antagoniste",
    "species": "Sirène",
    "gender": "Femme",
    "emoji": "🧜‍♀️",
    "image": "images/characters/siren-queen.webp",
    "aliases": [
      "Siren Queen"
    ]
  },
  {
    "id": 35,
    "name": "Humphrey the Hoarder",
    "nameFr": "Humphrey le Collectionneur",
    "faction": "Gold Hoarders",
    "region": "The Shores of Plenty",
    "role": "Vendeur",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "💰",
    "image": "images/characters/humphrey.webp",
    "aliases": [
      "Humphrey"
    ]
  },
  {
    "id": 36,
    "name": "Madame Olive",
    "nameFr": "Madame Olive",
    "faction": "Order of Souls",
    "region": "The Shores of Plenty",
    "role": "Vendeuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🔮",
    "image": "images/characters/madame-olive.webp",
    "aliases": [
      "Olive"
    ]
  },
  {
    "id": 37,
    "name": "Sovereign Margot",
    "nameFr": "Margot la Souveraine",
    "faction": "Sovereigns",
    "region": "The Shores of Plenty",
    "role": "Vendeuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "👑",
    "image": "images/characters/sovereign-margot.webp",
    "aliases": [
      "Margot"
    ]
  },
  {
    "id": 38,
    "name": "The Bonesmith",
    "nameFr": "Le Forgeron d'Os",
    "faction": "Reaper's Bones",
    "region": "The Ancient Isles",
    "role": "Vendeur",
    "species": "Squelette",
    "gender": "Homme",
    "emoji": "🦴",
    "image": "images/characters/bonesmith.webp",
    "aliases": [
      "Bonesmith"
    ]
  },
  {
    "id": 39,
    "name": "Blind Bob",
    "nameFr": "Bob l'Aveugle",
    "faction": "Athena's Fortune",
    "region": "The Shores of Plenty",
    "role": "Tavernier",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🍺",
    "image": "images/characters/blind-bob.webp",
    "aliases": [
      "Bob"
    ]
  }
];

// Groupes "proches" pour les indices jaunes (espèces non-vivantes)
const CLOSE_GROUPS = {
  species: [
    ["Spectre", "Squelette"],
    ["Ghost", "Skeleton"]
  ]
};

/**
 * Calcule le numéro de l'édition du Sotdle Classique
 * Lancement du Mode Classique : 19 octobre 2026 = Jour 1 (#1).
 */
function getSotdleNumber(offsetDays = 0) {
  const utc2 = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const epochDays = Math.floor(Date.UTC(utc2.getUTCFullYear(), utc2.getUTCMonth(), utc2.getUTCDate()) / 86400000);
  const LAUNCH_EPOCH_DAYS = 20744;
  return Math.max(epochDays - LAUNCH_EPOCH_DAYS, 1);
}

/**
 * Retourne le personnage du jour
 */
function getDailyCharacterForDate(offsetDays = 0) {
  const utc2 = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const epochDays = Math.floor(Date.UTC(utc2.getUTCFullYear(), utc2.getUTCMonth(), utc2.getUTCDate()) / 86400000);
  const a = 17;
  const c = 11;
  const index = ((epochDays * a + c) % CHARACTERS.length + CHARACTERS.length) % CHARACTERS.length;
  return CHARACTERS[index];
}

function getDailyCharacter() {
  return getDailyCharacterForDate(0);
}

function getYesterdayCharacter() {
  return getDailyCharacterForDate(-1);
}

function compareAttribute(attr, guessValue, answerValue) {
  if (guessValue === answerValue) return "correct";

  if (CLOSE_GROUPS[attr]) {
    for (const group of CLOSE_GROUPS[attr]) {
      if (group.includes(guessValue) && group.includes(answerValue)) {
        return "close";
      }
    }
  }

  return "wrong";
}

function compareCharacters(guess, answer) {
  const attrs = ["faction", "region", "role", "species", "gender"];
  const result = { 
    name: guess.name, 
    nameFr: guess.nameFr,
    emoji: guess.emoji, 
    image: guess.image 
  };

  for (const attr of attrs) {
    result[attr] = {
      value: guess[attr],
      status: compareAttribute(attr, guess[attr], answer[attr])
    };
  }

  result.isCorrect = guess.id === answer.id;
  return result;
}

if (typeof module !== 'undefined') {
  module.exports = { CHARACTERS, getDailyCharacter, getYesterdayCharacter, getDailyCharacterForDate, getSotdleNumber, compareCharacters };
}

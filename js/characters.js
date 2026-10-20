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
    "image": "images/characters/flameheart.png",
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
    "image": "images/characters/belle.png",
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
    "image": "images/characters/ramsey.png",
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
    "image": "images/characters/rathbone.png",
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
    "image": "images/characters/briggsy.png",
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
    "image": "images/characters/stitcher-jim.png",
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
    "image": "images/characters/madame-olivia.png",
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
    "image": "images/characters/duke.png",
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
    "image": "images/characters/larinna.png",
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
    "image": "images/characters/merrick.png",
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
    "image": "images/characters/mollie.png",
    "aliases": [
      "Senior Trader Mollie",
      "Mollie"
    ]
  },
  {
    "id": 12,
    "name": "Wanda",
    "nameFr": "Wanda",
    "faction": "Reaper's Bones",
    "region": "The Devil's Roar",
    "role": "Antagoniste",
    "species": "Squelette",
    "gender": "Femme",
    "emoji": "⚔️",
    "image": "images/characters/wanda.png",
    "aliases": [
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
    "image": "images/characters/umbra.png",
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
    "image": "images/characters/servant-of-the-flame.png",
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
    "image": "images/characters/sudds.png",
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
    "image": "images/characters/pendragon.png",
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
    "image": "images/characters/salty.png",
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
    "image": "images/characters/demarco.png",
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
    "image": "images/characters/lesedi.png",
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
    "image": "images/characters/tasha.png",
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
    "image": "images/characters/grace-morrow.png",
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
    "image": "images/characters/serik.png",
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
    "image": "images/characters/tallulah.png",
    "aliases": []
  },
  {
    "id": 24,
    "name": "The Masked Stranger",
    "nameFr": "L'Étrangère Masquée",
    "faction": "Reaper's Bones",
    "region": "The Ancient Isles",
    "role": "Mystérieuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🎭",
    "image": "images/characters/masked-stranger.png",
    "aliases": [
      "Masked Stranger",
      "Amaranta masked"
    ]
  },
  {
    "id": 25,
    "name": "The Ferryman",
    "nameFr": "Le Passeur",
    "faction": "Indépendant",
    "region": "The Sea of the Damned",
    "role": "Capitaine",
    "species": "Spectre",
    "gender": "Homme",
    "emoji": "⛵",
    "image": "images/characters/ferryman.png",
    "aliases": [
      "Ferryman",
      "Passeur des Damnés"
    ]
  },
  {
    "id": 26,
    "name": "Lord Graymarrow",
    "nameFr": "Seigneur Graymarrow",
    "faction": "Indépendant",
    "region": "The Wilds",
    "role": "Antagoniste",
    "species": "Squelette",
    "gender": "Homme",
    "emoji": "💀",
    "image": "images/characters/graymarrow.png",
    "aliases": [
      "Graymarrow"
    ]
  },
  {
    "id": 27,
    "name": "Mysterious Stranger",
    "nameFr": "Le Mystérieux Étranger",
    "faction": "Athena's Fortune",
    "region": "Partout",
    "role": "Mystérieux",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "👁️",
    "image": "images/characters/mysterious-stranger.png",
    "aliases": [
      "Stranger"
    ]
  },
  {
    "id": 28,
    "name": "Amaranta",
    "nameFr": "Amaranta",
    "faction": "Sea Dogs",
    "region": "The Shores of Plenty",
    "role": "Antagoniste",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🗡️",
    "image": "images/characters/amaranta.png",
    "aliases": []
  },
  {
    "id": 29,
    "name": "Wild Rose",
    "nameFr": "Rose Sauvage",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Exploratrice",
    "species": "Spectre",
    "gender": "Femme",
    "emoji": "🌹",
    "image": "images/characters/wild-rose.png",
    "aliases": [
      "Rose"
    ]
  },
  {
    "id": 30,
    "name": "George",
    "nameFr": "George",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Explorateur",
    "species": "Spectre",
    "gender": "Homme",
    "emoji": "💍",
    "image": "images/characters/george.png",
    "aliases": []
  },
  {
    "id": 31,
    "name": "Davy Jones",
    "nameFr": "Davy Jones",
    "faction": "Dark Brethren",
    "region": "The Sea of the Damned",
    "role": "Antagoniste",
    "species": "Monstre",
    "gender": "Homme",
    "emoji": "🐙",
    "image": "images/characters/davy-jones.png",
    "aliases": []
  },
  {
    "id": 32,
    "name": "Captain Jack Sparrow",
    "nameFr": "Capitaine Jack Sparrow",
    "faction": "Indépendant",
    "region": "Partout",
    "role": "Explorateur",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🧭",
    "image": "images/characters/jack-sparrow.png",
    "aliases": [
      "Jack Sparrow",
      "Jack"
    ]
  },
  {
    "id": 33,
    "name": "Joshamee Gibbs",
    "nameFr": "Joshamee Gibbs",
    "faction": "Indépendant",
    "region": "Partout",
    "role": "Compagnon",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🗺️",
    "image": "images/characters/gibbs.png",
    "aliases": [
      "Gibbs"
    ]
  },
  {
    "id": 34,
    "name": "Calypso",
    "nameFr": "Calypso",
    "faction": "Indépendant",
    "region": "The Shores of Plenty",
    "role": "Mystique",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🌊",
    "image": "images/characters/calypso.png",
    "aliases": [
      "Tia Dalma"
    ]
  },
  {
    "id": 35,
    "name": "The Siren Queen",
    "nameFr": "La Reine des Sirènes",
    "faction": "Indépendant",
    "region": "The Ancient Isles",
    "role": "Antagoniste",
    "species": "Sirène",
    "gender": "Femme",
    "emoji": "🧜‍♀️",
    "image": "images/characters/siren-queen.png",
    "aliases": [
      "Siren Queen"
    ]
  },
  {
    "id": 36,
    "name": "Humphrey the Hoarder",
    "nameFr": "Humphrey le Collectionneur",
    "faction": "Gold Hoarders",
    "region": "The Shores of Plenty",
    "role": "Vendeur",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "💰",
    "image": "images/characters/humphrey.png",
    "aliases": [
      "Humphrey"
    ]
  },
  {
    "id": 37,
    "name": "Madame Olive",
    "nameFr": "Madame Olive",
    "faction": "Order of Souls",
    "region": "The Shores of Plenty",
    "role": "Vendeuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "🔮",
    "image": "images/characters/madame-olive.png",
    "aliases": [
      "Olive"
    ]
  },
  {
    "id": 38,
    "name": "Sovereign Margot",
    "nameFr": "Margot la Souveraine",
    "faction": "Sovereigns",
    "region": "The Shores of Plenty",
    "role": "Vendeuse",
    "species": "Humain",
    "gender": "Femme",
    "emoji": "👑",
    "image": "images/characters/sovereign-margot.png",
    "aliases": [
      "Margot"
    ]
  },
  {
    "id": 39,
    "name": "The Bonesmith",
    "nameFr": "Le Forgeron d'Os",
    "faction": "Reaper's Bones",
    "region": "The Ancient Isles",
    "role": "Vendeur",
    "species": "Squelette",
    "gender": "Homme",
    "emoji": "🦴",
    "image": "images/characters/bonesmith.png",
    "aliases": [
      "Bonesmith"
    ]
  },
  {
    "id": 40,
    "name": "Blind Bob",
    "nameFr": "Bob l'Aveugle",
    "faction": "Athena's Fortune",
    "region": "The Shores of Plenty",
    "role": "Tavernier",
    "species": "Humain",
    "gender": "Homme",
    "emoji": "🍺",
    "image": "images/characters/blind-bob.png",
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

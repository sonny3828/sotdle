/* ============================================================
   SOTDLE — js/i18n.js
   Système Internationalisation Bilingue (Français 🇫🇷 / Anglais 🇬🇧)
   Détection automatique par le navigateur + Sélecteur manuel persistant
   Noms officiels certifiés pour Sea of Thieves (Wiki & sotfr.net)
   ============================================================ */

'use strict';

const I18N_LANG_KEY = 'sotdle_preferred_language';

const TRANSLATIONS = {
  fr: {
    // Navigation
    nav_home: "Accueil",
    nav_classic: "Mode Classique",
    nav_silhouette: "Mode Silhouette",
    nav_how: "Comment Jouer",
    nav_board: "Classement",
    nav_profile: "Mon Profil",
    nav_play: "Jouer",
    lang_toggle_btn: "FR",
    lang_toggle_title: "Changer de langue (Passer en Anglais)",

    // Header & Badges
    badge_classic: "MODE CLASSIQUE •",
    badge_silhouette: "MODE SILHOUETTE •",
    classic_title: "Quel est ce Pirate ?",
    classic_subtitle: "Devinez le personnage mystère de Sea of Thieves en utilisant les indices après chaque essai.",
    silhouette_title: "Quel est ce Trésor ?",
    silhouette_subtitle: "Reconnaissez le butin Sea of Thieves à partir de sa silhouette.<br/>Coffres, crânes maudits, caisses marchandes, reliques ou barils explosifs !",

    // Difficulté Silhouette
    diff_easy: "✨ Mode Facile",
    diff_easy_badge: "RECOMMANDÉ",
    diff_normal: "🎯 Mode Normal",
    diff_easy_desc: "Silhouette + indices sur la catégorie, la faction et le prix en or après chaque essai.",
    diff_normal_desc: "Silhouette pure et intransigeante sans aucun indice de prix ou de catégorie.",

    // Compteurs & Solvers
    solvers_today: "pirates ont découvert le trésor aujourd'hui",
    solvers_today_char: "pirates ont trouvé le pirate du jour",
    next_reset_in: "Prochain pirate dans :",
    next_reset_loot_in: "Prochain trésor dans :",

    // Recherche
    search_char_placeholder: "Tapez le nom d'un pirate (Flameheart, Belle, Ramsey...)",
    search_loot_placeholder: "Tapez le nom d'un trésor (coffre, crâne, caisse, relique...)",
    btn_guess: "Deviner",
    empty_guesses_char: "Aucune devinette pour l'instant.<br/>Commencez par proposer un personnage célèbre de Sea of Thieves !",
    empty_guesses_loot: "Aucune devinette pour l'instant.<br/>Examinez la silhouette ci-dessus et faites votre première proposition !",

    // Colonnes Classique
    col_char: "Personnage",
    col_faction: "Faction",
    col_region: "Région",
    col_role: "Rôle",
    col_species: "Espèce",
    col_gender: "Genre",

    // Colonnes Silhouette
    col_loot: "Trésor",
    col_category: "Catégorie",
    col_sell_faction: "Faction Vente",
    col_gold_price: "Prix en Or",
    col_ashen: "Cendré ?",
    col_skin_variant: "Variante Modèle",

    // Indices et Clues
    clue_higher: "⬆️ Plus cher",
    clue_lower: "⬇️ Moins cher",
    clue_exact: "✓ Exact",
    clue_ashen_yes: "Cendré 🔥",
    clue_ashen_no: "Standard ❄️",
    clue_variant_yes: "Variantes Oui",
    clue_variant_no: "Modèle Unique",
    clue_correct: "Correct ✓",
    clue_wrong: "Incorrect ✗",
    clue_close: "Partiel ~",

    // Légende
    legend_correct: "Correct",
    legend_close: "Partiel / Proche",
    legend_wrong: "Incorrect",
    legend_price_arrows: "Prix plus cher ou moins cher",

    // Victoire & Modal
    win_title_char: "Victoire Légendaire !",
    win_title_loot: "Trésor Découvert !",
    win_rank_text: "Tu es le <strong>{rank}</strong> pirate à avoir trouvé le défi d'aujourd'hui !",
    win_btn_share: "Partager mon score",
    win_btn_copied: "Résultat copié dans le presse-papiers ! 🏴‍☠️",
    win_char_of_day: "Pirate du jour • Sotdle #{num}",
    win_loot_of_day: "Trésor du jour • Mode Silhouette #{num}",
    win_attempts: "Tentative",
    win_attempts_plural: "Tentatives",
    win_stat_streak: "Série Actuelle",
    win_stat_max_streak: "Série Max",
    win_stat_winrate: "Taux de Victoire",
    win_stat_played: "Parties Jouées",
    win_next_sotdle: "Prochain défi dans",
    btn_reopen_result: "👑 Revoir le résultat du jour",

    // Panneau Admin
    admin_banner_char: "PANNEAU ADMIN (Sonny SIMONE) : Vous testez \"{name}\". Aucune stat envoyée.",
    admin_banner_loot: "PANNEAU ADMIN (Sonny SIMONE) : Vous testez \"{name}\". Aucune stat envoyée.",
    admin_btn_quit: "Quitter le test ✕",
    admin_select_char: "Choisir un personnage...",
    admin_select_loot: "Choisir un trésor...",
    admin_mode_test: "MODE TEST ACTIF",

    // Modale Profil
    profile_title: "Mon Profil Pirate",
    profile_name_label: "Nom de Pirate (Classement)",
    profile_status_default: "Ce nom sera affiché publiquement au Panthéon des pirates.",
    profile_status_stored: "Nom actuel : \"{name}\". Tu peux le modifier librement !",
    profile_placeholder: "Ex: Capitaine Flamme...",
    profile_btn_save: "Valider",
    profile_linked: "Compte Lié ✓",
    profile_signout: "Déconnexion",
    profile_or_link: "OU LIER UN COMPTE (FACULTATIF)",
    profile_link_desc: "Pour sécuriser ton pseudo et synchroniser tes stats entre tous tes appareils :",

    // UI Commun, Accueil & Fiche Hier
    daily_challenge_label: "Défi du Jour",
    attempts_label: "Tentatives :",
    pedestal_caption: "🛡️ Silhouette générée automatiquement sans lueur ni halos",
    banner_loot_found: "Trésor Découvert avec Succès !",
    banner_char_found: "Pirate du jour démasqué !",
    banner_next_loot: "Prochain butin dans",
    banner_next_char: "Prochain pirate dans",
    yesterday_tag: "📜 HIER",
    yesterday_loot_prefix: "Trésor d'hier :",
    yesterday_char_prefix: "Personnage d'hier :",
    yesterday_view_sheet: "Voir la fiche",
    yesterday_hide_sheet: "Masquer la fiche",
    hero_badge: "DÉFI QUOTIDIEN DISPONIBLE",
    hero_tagline: "Prouvez que vous êtes un vrai pirate des Sept Mers.<br />Devinez le personnage secret et gravez votre nom dans la légende.",
    hero_btn_play: "Jouer maintenant",
    hero_btn_how: "Comment jouer",
    hero_stat_streak: "Série actuelle",
    hero_stat_played: "Parties jouées",
    hero_stat_wins: "% de victoires",
    modes_eyebrow: "☠ EMBARQUEZ ☠",
    modes_title: "Choisissez votre Défi",
    modes_subtitle: "Trois façons de prouver que vous connaissez les Sept Mers mieux que quiconque",
    mode_classic_card_desc: "Devinez le personnage caché à partir d'indices sur sa faction, sa région, et son rôle dans les Sept Mers.",
    mode_silhouette_card_desc: "Reconnaissez le trésor Sea of Thieves à partir de sa silhouette. Mode Facile avec indices de prix 🪙 et variantes, ou Mode Normal pur !",
    mode_quote_card_desc: "Reconnaissez qui a prononcé cette réplique légendaire.",
    card_badge_new: "NOUVEAU • DÉFI #1",
    card_badge_daily: "Défi du Jour",
    meta_loot_chests: "💎 Butins & Coffres",
    meta_quotes: "📜 Citations",
    coming_soon: "Bientôt disponible",

    // Factions (Traductions Officielles)
    factions: {
      "Gold Hoarders": "Collectionneurs d'Or",
      "Order of Souls": "Ordre des Âmes",
      "Merchant Alliance": "Alliance des Marchands",
      "Reaper's Bones": "Os de la Faucheuse",
      "Athena's Fortune": "Fortune d'Athéna",
      "Hunter's Call": "Appel du Chasseur",
      "Sea Dogs": "Loups de Mer",
      "Sovereigns": "Souverains",
      "Dark Brethren": "Frères de l'Ombre",
      "Bilge Rats": "Fonds de Cale",
      "Indépendant": "Indépendant",
      "Toutes": "Toutes"
    },

    // Régions (Traductions Officielles)
    regions: {
      "The Shores of Plenty": "Les Rives Végétales",
      "The Ancient Isles": "Les Îles Anciennes",
      "The Wilds": "Les Contrées Sauvages",
      "The Devil's Roar": "Le Rugissement du Diable",
      "The Shores of Gold": "Les Rives d'Or",
      "The Sea of the Damned": "La Mer des Damnés",
      "Partout": "Partout"
    },

    // Rôles
    roles: {
      "Chef": "Chef",
      "Donneuse de quête": "Donneuse de quête",
      "Donneur de quête": "Donneur de quête",
      "Antagoniste": "Antagoniste",
      "Traître": "Traître",
      "Vendeuse": "Vendeuse",
      "Vendeur": "Vendeur",
      "Chroniqueuse": "Chroniqueuse",
      "Astronome": "Astronome",
      "Explorateur": "Explorateur",
      "Exploratrice": "Exploratrice",
      "Compagnon": "Compagnon",
      "Tavernière": "Tavernière",
      "Tavernier": "Tavernier",
      "Mystérieuse": "Mystérieuse",
      "Mystérieux": "Mystérieux",
      "Capitaine": "Capitaine",
      "Mystique": "Mystique"
    },

    // Espèces
    species: {
      "Humain": "Humain",
      "Squelette": "Squelette",
      "Spectre": "Spectre",
      "Monstre": "Monstre",
      "Perroquet": "Perroquet",
      "Sirène": "Sirène"
    },

    // Genres
    genders: {
      "Homme": "Homme",
      "Femme": "Femme",
      "Indéterminé": "Indéterminé"
    },

    // Catégories de Trésors
    categories: {
      "Coffre": "Coffre",
      "Crâne": "Crâne",
      "Caisse Marchande": "Caisse Marchande",
      "Baril": "Baril",
      "Relique": "Relique",
      "Gemme": "Gemme"
    }
  },

  en: {
    // Navigation
    nav_home: "Home",
    nav_classic: "Classic Mode",
    nav_silhouette: "Silhouette Mode",
    nav_how: "How to Play",
    nav_board: "Leaderboard",
    nav_profile: "My Profile",
    nav_play: "Play",
    lang_toggle_btn: "EN",
    lang_toggle_title: "Change language (Switch to French)",

    // Header & Badges
    badge_classic: "CLASSIC MODE •",
    badge_silhouette: "SILHOUETTE MODE •",
    classic_title: "Who is this Pirate?",
    classic_subtitle: "Guess the mystery Sea of Thieves character using clues revealed after each attempt.",
    silhouette_title: "What is this Treasure?",
    silhouette_subtitle: "Identify the Sea of Thieves loot from its shadow silhouette.<br/>Chests, cursed skulls, merchant crates, relics or explosive kegs!",

    // Difficulté Silhouette
    diff_easy: "✨ Easy Mode",
    diff_easy_badge: "RECOMMENDED",
    diff_normal: "🎯 Normal Mode",
    diff_easy_desc: "Silhouette + clue indicators for category, sell faction and gold price after each guess.",
    diff_normal_desc: "Pure hardcore silhouette without any category or price hints.",

    // Compteurs & Solvers
    solvers_today: "pirates found the treasure today",
    solvers_today_char: "pirates guessed the pirate today",
    next_reset_in: "Next pirate in:",
    next_reset_loot_in: "Next treasure in:",

    // Recherche
    search_char_placeholder: "Type a pirate name (Flameheart, Belle, Ramsey...)",
    search_loot_placeholder: "Type a treasure name (chest, skull, crate, relic...)",
    btn_guess: "Guess",
    empty_guesses_char: "No guesses yet.<br/>Start by proposing a famous Sea of Thieves character!",
    empty_guesses_loot: "No guesses yet.<br/>Examine the silhouette above and submit your first guess!",

    // Colonnes Classique
    col_char: "Character",
    col_faction: "Faction",
    col_region: "Region",
    col_role: "Role",
    col_species: "Species",
    col_gender: "Gender",

    // Colonnes Silhouette
    col_loot: "Treasure",
    col_category: "Category",
    col_sell_faction: "Sell Faction",
    col_gold_price: "Gold Value",
    col_ashen: "Ashen?",
    col_skin_variant: "Model Variant",

    // Indices et Clues
    clue_higher: "⬆️ Higher",
    clue_lower: "⬇️ Lower",
    clue_exact: "✓ Exact",
    clue_ashen_yes: "Ashen 🔥",
    clue_ashen_no: "Standard ❄️",
    clue_variant_yes: "Variants Yes",
    clue_variant_no: "Unique Model",
    clue_correct: "Correct ✓",
    clue_wrong: "Wrong ✗",
    clue_close: "Close ~",

    // Légende
    legend_correct: "Correct",
    legend_close: "Close / Partial",
    legend_wrong: "Wrong",
    legend_price_arrows: "Higher or Lower gold price",

    // Victoire & Modal
    win_title_char: "Legendary Victory!",
    win_title_loot: "Treasure Discovered!",
    win_rank_text: "You are the <strong>{rank}</strong> pirate to solve today's challenge!",
    win_btn_share: "Share My Score",
    win_btn_copied: "Result copied to clipboard! 🏴‍☠️",
    win_char_of_day: "Pirate of the Day • Sotdle #{num}",
    win_loot_of_day: "Treasure of the Day • Silhouette Mode #{num}",
    win_attempts: "Attempt",
    win_attempts_plural: "Attempts",
    win_stat_streak: "Current Streak",
    win_stat_max_streak: "Max Streak",
    win_stat_winrate: "Win Rate",
    win_stat_played: "Played",
    win_next_sotdle: "Next puzzle in",
    btn_reopen_result: "👑 View today's result",

    // Panneau Admin
    admin_banner_char: "ADMIN PANEL (Sonny SIMONE): Testing \"{name}\". No stats sent.",
    admin_banner_loot: "ADMIN PANEL (Sonny SIMONE): Testing \"{name}\". No stats sent.",
    admin_btn_quit: "Quit test ✕",
    admin_select_char: "Select a character...",
    admin_select_loot: "Select a treasure...",
    admin_mode_test: "TEST MODE ACTIVE",

    // Modale Profil
    profile_title: "My Pirate Profile",
    profile_name_label: "Pirate Name (Leaderboard)",
    profile_status_default: "This name will be publicly displayed on the Hall of Fame.",
    profile_status_stored: "Current name: \"{name}\". You can change it anytime!",
    profile_placeholder: "Ex: Captain Flame...",
    profile_btn_save: "Save",
    profile_linked: "Account Linked ✓",
    profile_signout: "Sign Out",
    profile_or_link: "OR LINK AN ACCOUNT (OPTIONAL)",
    profile_link_desc: "To protect your username and sync your stats across all devices:",

    // UI Common, Home & Yesterday Drawer
    daily_challenge_label: "Daily Challenge",
    attempts_label: "Attempts:",
    pedestal_caption: "🛡️ Automatically generated silhouette with zero glow or halos",
    banner_loot_found: "Treasure Successfully Discovered!",
    banner_char_found: "Pirate of the Day Unmasked!",
    banner_next_loot: "Next treasure in",
    banner_next_char: "Next pirate in",
    yesterday_tag: "📜 YESTERDAY",
    yesterday_loot_prefix: "Yesterday's treasure:",
    yesterday_char_prefix: "Yesterday's character:",
    yesterday_view_sheet: "View sheet",
    yesterday_hide_sheet: "Hide sheet",
    hero_badge: "DAILY CHALLENGE AVAILABLE",
    hero_tagline: "Prove you're a true pirate of the Seven Seas.<br />Guess the secret character and carve your name into legend.",
    hero_btn_play: "Play Now",
    hero_btn_how: "How to Play",
    hero_stat_streak: "Current Streak",
    hero_stat_played: "Games Played",
    hero_stat_wins: "Win Rate",
    modes_eyebrow: "☠ EMBARK ☠",
    modes_title: "Choose your Challenge",
    modes_subtitle: "Three ways to prove you know the Seven Seas better than anyone",
    mode_classic_card_desc: "Guess the hidden character from clues about their faction, region, and role in the Seven Seas.",
    mode_silhouette_card_desc: "Recognize Sea of Thieves treasure from its silhouette. Easy Mode with price 🪙 and variant clues, or pure Normal Mode!",
    mode_quote_card_desc: "Identify who spoke this legendary line.",
    card_badge_new: "NEW • CHALLENGE #1",
    card_badge_daily: "Daily Challenge",
    meta_loot_chests: "💎 Loot & Chests",
    meta_quotes: "📜 Quotes",
    coming_soon: "Coming Soon",

    // Factions (Official Game Terms)
    factions: {
      "Gold Hoarders": "Gold Hoarders",
      "Order of Souls": "Order of Souls",
      "Merchant Alliance": "Merchant Alliance",
      "Reaper's Bones": "Reaper's Bones",
      "Athena's Fortune": "Athena's Fortune",
      "Hunter's Call": "Hunter's Call",
      "Sea Dogs": "Sea Dogs",
      "Sovereigns": "Sovereigns",
      "Dark Brethren": "Dark Brethren",
      "Bilge Rats": "Bilge Rats",
      "Indépendant": "Independent",
      "Toutes": "All Factions"
    },

    // Régions (Official Game Terms)
    regions: {
      "The Shores of Plenty": "The Shores of Plenty",
      "The Ancient Isles": "The Ancient Isles",
      "The Wilds": "The Wilds",
      "The Devil's Roar": "The Devil's Roar",
      "The Shores of Gold": "The Shores of Gold",
      "The Sea of the Damned": "The Sea of the Damned",
      "Partout": "Everywhere"
    },

    // Rôles
    roles: {
      "Chef": "Leader",
      "Donneuse de quête": "Quest Giver",
      "Donneur de quête": "Quest Giver",
      "Antagoniste": "Antagonist",
      "Traître": "Traitor",
      "Vendeuse": "Vendor",
      "Vendeur": "Vendor",
      "Chroniqueuse": "Chronicler",
      "Astronome": "Astronomer",
      "Explorateur": "Explorer",
      "Exploratrice": "Explorer",
      "Compagnon": "Companion",
      "Tavernière": "Barkeeper",
      "Tavernier": "Barkeeper",
      "Mystérieuse": "Mysterious",
      "Mystérieux": "Mysterious",
      "Capitaine": "Captain",
      "Mystique": "Mystic"
    },

    // Espèces
    species: {
      "Humain": "Human",
      "Squelette": "Skeleton",
      "Spectre": "Ghost",
      "Monstre": "Monster",
      "Perroquet": "Parrot",
      "Sirène": "Siren"
    },

    // Genres
    genders: {
      "Homme": "Male",
      "Femme": "Female",
      "Indéterminé": "Undetermined"
    },

    // Catégories de Trésors
    categories: {
      "Coffre": "Chest",
      "Crâne": "Skull",
      "Caisse Marchande": "Merchant Crate",
      "Baril": "Gunpowder Barrel",
      "Relique": "Relic",
      "Gemme": "Mermaid Gem"
    }
  }
};

let currentLang = 'fr';

/**
 * Détection initiale :
 * 1. Préférence enregistrée dans localStorage/cookie
 * 2. Si aucune, détection de la langue du navigateur (fr* -> 'fr', sinon 'en')
 */
function detectInitialLanguage() {
  try {
    const saved = localStorage.getItem(I18N_LANG_KEY);
    if (saved === 'fr' || saved === 'en') return saved;
  } catch (e) {}

  const navLang = (navigator.language || (navigator.languages && navigator.languages[0]) || 'fr').toLowerCase();
  return navLang.startsWith('fr') ? 'fr' : 'en';
}

currentLang = detectInitialLanguage();

function getLanguage() {
  return currentLang;
}

function t(key, params = {}) {
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.fr;
  let text = dict[key] || TRANSLATIONS.fr[key] || key;
  if (typeof text === 'string') {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
    }
  }
  return text;
}

function getLocalizedField(obj, fieldName) {
  if (!obj) return '';
  if (currentLang === 'en') {
    if (fieldName === 'name') return obj.englishName || obj.nameEn || obj.name;
    if (fieldName === 'description') return obj.descriptionEn || obj.description;
    if (fieldName === 'category') return TRANSLATIONS.en.categories[obj.category] || obj.category;
    if (fieldName === 'faction') return TRANSLATIONS.en.factions[obj.faction] || obj.faction;
    if (fieldName === 'region') return TRANSLATIONS.en.regions[obj.region] || obj.region;
    if (fieldName === 'role') return TRANSLATIONS.en.roles[obj.role] || obj.role;
    if (fieldName === 'species') return TRANSLATIONS.en.species[obj.species] || obj.species;
    if (fieldName === 'gender') return TRANSLATIONS.en.genders[obj.gender] || obj.gender;
  }
  // Français par défaut
  if (fieldName === 'name') return obj.nameFr || obj.name;
  if (fieldName === 'category') return TRANSLATIONS.fr.categories[obj.category] || obj.category;
  if (fieldName === 'faction') return TRANSLATIONS.fr.factions[obj.faction] || obj.faction;
  if (fieldName === 'region') return TRANSLATIONS.fr.regions[obj.region] || obj.region;
  if (fieldName === 'role') return TRANSLATIONS.fr.roles[obj.role] || obj.role;
  if (fieldName === 'species') return TRANSLATIONS.fr.species[obj.species] || obj.species;
  if (fieldName === 'gender') return TRANSLATIONS.fr.genders[obj.gender] || obj.gender;
  return obj[fieldName] || '';
}

function setLanguage(lang) {
  if (lang !== 'fr' && lang !== 'en') return;
  currentLang = lang;
  try {
    localStorage.setItem(I18N_LANG_KEY, lang);
  } catch (e) {}

  document.documentElement.lang = lang;
  applyLanguageToDOM();

  // Émettre un événement personnalisé pour que classic.js et silhouette.js mettent à jour leur affichage
  window.dispatchEvent(new CustomEvent('languagechange', { detail: { lang } }));
}

function toggleLanguage() {
  const nextLang = currentLang === 'fr' ? 'en' : 'fr';
  setLanguage(nextLang);
}

/**
 * Met à jour dynamiquement tous les éléments ayant l'attribut data-i18n
 */
function applyLanguageToDOM() {
  // 1. Bouton de langue dans la navbar
  const langFlags = document.querySelectorAll('.lang-flag');
  const langCodes = document.querySelectorAll('.lang-code');
  const mnavLangFlag = document.getElementById('mnav-lang-flag');
  const mnavLangText = document.getElementById('mnav-lang-text');

  langFlags.forEach(el => el.textContent = currentLang === 'fr' ? '🇫🇷' : '🇬🇧');
  langCodes.forEach(el => el.textContent = currentLang.toUpperCase());
  if (mnavLangFlag) mnavLangFlag.textContent = currentLang === 'fr' ? '🇫🇷' : '🇬🇧';
  if (mnavLangText) mnavLangText.textContent = currentLang === 'fr' ? 'Passer en Anglais (EN)' : 'Switch to French (FR)';

  // 2. Éléments avec data-i18n
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    const trans = t(key);
    if (trans) {
      if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
        el.placeholder = trans;
      } else {
        el.innerHTML = trans;
      }
    }
  });

  // 3. Éléments avec data-i18n-title ou data-i18n-aria
  document.querySelectorAll('[data-i18n-title]').forEach(el => {
    const key = el.getAttribute('data-i18n-title');
    el.title = t(key);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.getAttribute('data-i18n-placeholder');
    el.placeholder = t(key);
  });

  // 4. Mettre à jour la balise HTML lang
  document.documentElement.lang = currentLang;
}

/**
 * Initialisation au chargement de la page
 */
function initI18n() {
  applyLanguageToDOM();

  // Attacher les écouteurs sur tous les boutons de changement de langue
  document.querySelectorAll('#nav-lang-btn, .btn-lang-toggle, #mnav-lang-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleLanguage();
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initI18n);
} else {
  initI18n();
}

if (typeof module !== 'undefined') {
  module.exports = { TRANSLATIONS, getLanguage, setLanguage, toggleLanguage, t, getLocalizedField, initI18n };
}

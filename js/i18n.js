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
    classic_subtitle: "Devinez le personnage de Sea of Thieves avec les indices de couleur.",
    silhouette_title: "Quel est ce Trésor ?",
    silhouette_subtitle: "Devinez le trésor de Sea of Thieves à partir de sa silhouette.",

    // Difficulté Silhouette
    diff_easy: "Mode Facile",
    diff_easy_badge: "RECOMMANDÉ",
    diff_normal: "Mode Normal",
    diff_easy_desc: "Silhouette + indices sur la catégorie, la faction et le prix en or après chaque essai.",
    diff_normal_desc: "Silhouette pure sans aucun indice de prix ou de catégorie.",

    // Compteurs & Solvers
    solvers_today: "trouvés",
    solvers_today_char: "trouvés",
    solvers_today_short: "trouvés",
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
    tab_stats: "Statistiques",
    tab_history: "Journal de Bord",
    total_fleet: "Total Flotte (Tous Modes)",
    mode_classic_title: "Classique",
    mode_silhouette_title: "Silhouette",
    history_empty: "Aucune partie enregistrée dans le journal de bord pour l'instant.",
    history_try_one: "1 essai",
    history_try_plural: "{n} essais",
    // Classement
    lb_eyebrow: "☠ CLASSEMENT ☠",
    lb_title: "Classement des Pirates",
    lb_subtitle: "Les meilleurs pirates de Sea of Thieves",
    lb_col_rank: "#",
    lb_col_pirate: "Pirate",
    lb_col_games: "Parties jouées",
    lb_col_streak: "Série (Streak)",
    lb_wins: "Victoires",
    lb_rank_1: "🥇 1er",
    lb_rank_2: "🥈 2ème",
    lb_rank_3: "🥉 3ème",
    lb_open_slot: "Place libre",
    lb_stat_games_empty: "⚓ -- parties",
    lb_stat_streak_empty: "🔥 -- streak",
    lb_podium_you: "C'EST VOUS",
    lb_you_pill: "(Vous)",
    lb_stat_games: "parties",
    lb_stat_streak: "streak",
    lb_tooltip_played: "Nombre total de parties jouées",
    lb_tooltip_streak: "Série de victoires en cours",
    lb_empty_msg: "⚓ Les prochaines places du classement sont ouvertes ! Jouez une partie pour inscrire votre nom.",
    lb_unranked_notice: "⚓ Vous n'êtes pas encore classé. Jouez une partie pour entrer dans le classement !",

    // LoLdle Style Navigation & Progression
    modes_bar_classic: "Classique",
    modes_bar_silhouette: "Silhouette",
    modes_bar_sails: "Voiles",
    modes_bar_shanty: "Shanty",
    modes_bar_quote: "Citation",
    mode_status_to_play: "À JOUER",
    mode_status_completed: "COMPLÉTÉ ✓",
    mode_btn_play: "Jouer ➔",
    mode_btn_review: "Revoir ➔",
    daily_prog_label: "Défis du Jour",
    btn_rules_label: "Comment Jouer",
    rules_got_it: "Compris, à l'abordage ! ➔",
    rules_classic_title: "Comment Jouer — Mode Classique",
    rules_classic_sub: "Découvrez le pirate mystère de Sea of Thieves chaque jour",
    rules_classic_step1_title: "Choisissez un Pirate",
    rules_classic_step1_desc: "Tapez les premières lettres d'un personnage de Sea of Thieves et sélectionnez-le dans les suggestions.",
    rules_classic_step2_title: "Analysez les 5 Attributs",
    rules_classic_step2_desc: "Chaque essai teste 5 critères : <strong>Faction</strong>, <strong>Région</strong>, <strong>Rôle</strong>, <strong>Espèce</strong> et <strong>Genre</strong>.",
    rules_classic_step3_title: "Suivez le Code Couleur",
    rules_color_green: "🟩 Vert = Exact (Attribut parfait)",
    rules_color_yellow: "🟨 Jaune = Partiel (Faction ou région proche)",
    rules_color_red: "🟥 Rouge = Incorrect",
    rules_silhouette_title: "Comment Jouer — Mode Silhouette",
    rules_silhouette_sub: "Identifiez le trésor ou butin de Sea of Thieves à partir de son ombre",
    rules_silhouette_step1_title: "Observez l'Ombre",
    rules_silhouette_step1_desc: "Une silhouette noire et opaque d'un butin marin est affichée sur le piédestal.",
    rules_silhouette_step2_title: "Choisissez la Difficulté",
    rules_silhouette_step2_desc: "<strong>Normal :</strong> Disposez d'indices de valeur en pièces d'or 🪙 (plus cher ⬆️ ou moins cher ⬇️).<br/><strong>Difficile :</strong> Silhouette pure sans indices de prix pour les corsaires aguerris !",
    rules_silhouette_step3_title: "Devinez le Trésor",
    rules_silhouette_step3_desc: "Tapez le nom du trésor pour le démasquer en un minimum d'essais. Chaque jour propose 2 butins uniques (Normal & Difficile) !",
    daily_progress_title: "Défis Quotidiens",
    daily_progress_summary: "{completed} sur {total} terminés",
    daily_progress_all_done: "Tous les défis du jour complétés !",
    daily_reset_in: "Nouveaux défis dans :",
    win_next_mode_header: "DÉFI SUIVANT",
    win_next_mode_classic_title: "Classique",
    win_next_mode_classic_desc: "Devine le pirate secret avec des indices !",
    win_next_mode_silhouette_title: "Silhouette",
    win_next_mode_silhouette_desc: "Devine le trésor secret à partir de sa silhouette !",
    win_next_mode_sails_title: "Voiles Floutées",
    win_next_mode_sails_desc: "Devine la voile secrète en 5 essais !",
    win_btn_next: "Défi Suivant ➔",
    win_all_modes_title: "Tous les défis réussis",
    win_all_modes_desc: "Bravo ! Tu as résolu tous les défis d'aujourd'hui. Reviens demain pour les prochains !",
    win_btn_logbook: "📜 Journal de Bord",
    win_btn_home: "⚓ Accueil",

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
    hero_badge: "DEFIS QUOTIDIENS DISPONIBLES",
    hero_badge_all_done: "TOUS LES DEFIS DU JOUR SONT TERMINES",
    hero_desc: "Quatre defis quotidiens directs et accessibles a tous les pirates, sans inscription et sans classement.",
    card_classic_title: "Classique",
    card_silhouette_title: "Silhouette",
    card_sails_title: "Voiles Floutees",
    card_shanty_title: "Shanty",
    card_classic_desc: "Devinez le pirate mystere.",
    card_silhouette_desc: "Devinez le tresor secret.",
    card_sails_desc: "Identifiez la voile floutee.",
    card_shanty_desc: "Reconnaissez le chant pirate.",
    card_btn_play: "Jouer -&gt;",
    footer_fan_disclaimer: "Sotdle est un projet fan non officiel inspire de Sea of Thieves.",
    footer_rights_disclaimer: "Rare Ltd. et Microsoft sont proprietaires de l'ensemble des droits sur Sea of Thieves.",
    btn_settings_title: "Parametres",
    hero_tagline: "Devinez les personnages et trésors de Sea of Thieves chaque jour.",
    hero_btn_play: "Jouer maintenant",
    hero_btn_how: "Comment jouer",
    hero_stat_today: "Parties aujourd'hui",
    hero_stat_total: "Parties au total",
    hero_stat_solvers: "Victoires aujourd'hui",
    hero_stat_streak: "Série actuelle",
    hero_stat_played: "Parties jouées",
    hero_stat_wins: "% de victoires",
    profile_stats_title: "Mes Statistiques Personnelles",
    modes_eyebrow: "☠ EMBARQUEZ ☠",
    modes_title: "Choisissez votre Défi",
    modes_subtitle: "Devinez les personnages et trésors de Sea of Thieves chaque jour.",
    mode_classic_card_desc: "Devinez le personnage avec des indices.",

    // Comment Jouer (2 Modes)
    how_to_eyebrow: "☠ COMMENT JOUER ☠",
    how_to_title: "Comment Jouer",
    how_to_subtitle: "Règles des défis quotidiens de Sea of Thieves",
    how_tab_classic: "Mode Classique (Pirate)",
    how_tab_silhouette: "Mode Silhouette (Trésor)",
    how_classic_step1_title: "01. Choisissez un Pirate",
    how_classic_step1_desc: "Tapez le nom d'un personnage de Sea of Thieves.",
    how_classic_step2_title: "02. Analysez les Attributs",
    how_classic_step2_desc: "Faction, région, rôle, espèce et genre sont testés.",
    how_classic_step3_title: "03. Suivez les Couleurs",
    how_classic_step3_desc: "🟩 Vert = Exact • 🟨 Jaune = Partiel • 🟥 Rouge = Faux.",
    how_classic_preview_title: "Aperçu d'une partie Mode Classique",
    how_silh_step1_title: "01. Observez l'Ombre",
    how_silh_step1_desc: "Une silhouette de trésor est affichée.",
    how_silh_step2_title: "02. Choisissez la Difficulté",
    how_silh_step2_desc: "Normal (indices de prix 🪙) ou Difficile (silhouette pure) - 2 jeux en 1 !",
    how_silh_step3_title: "03. Devinez le Trésor",
    how_silh_step3_desc: "Tapez le nom du butin en un minimum d'essais.",
    diff_normal: "Mode Normal",
    diff_hard: "Mode Difficile",
    mode_silhouette_card_desc: "Devinez le trésor à partir de son ombre.",
    mode_quote_card_desc: "Reconnaissez qui a prononcé cette réplique légendaire.",
    card_badge_new: "NOUVEAU",
    card_badge_daily: "Défi du Jour",
    meta_loot_chests: "💎 Butins & Coffres",
    meta_quotes: "📜 Citations",
    coming_soon: "Bientôt disponible",

    // Mode Voiles Floutées
    sails_title: "Quelle est cette Voile ?",
    sails_subtitle: "Identifiez la voile de Sea of Thieves en 5 essais maximum. L'image devient plus nette après chaque tentative.",
    sails_diff_normal: "Mode Normal",
    sails_diff_hard: "Mode Difficile",
    sails_diff_normal_title: "Mode Normal : Voile + indices (prix, promotion, monnaie, luminescence, date)",
    sails_diff_hard_title: "Mode Difficile : Voile pure sans aucun indice",
    sails_diff_normal_check: "Défi Normal réussi aujourd'hui !",
    sails_diff_hard_check: "Défi Difficile réussi aujourd'hui !",
    sails_solvers_title: "Pirates ayant découvert la voile aujourd'hui",
    sails_attempts: "Tentative",
    sails_attempts_of: "sur",
    sails_blur_level: "Flou : Niveau",
    sails_blur_sharp: "Nette (0)",
    sails_search_placeholder: "Tapez le nom d'une voile (ex: Kraken, Lodestar, Amiral...)",
    sails_btn_guess: "Deviner",
    sails_empty_title: "Aucune proposition pour l'instant.<br/>Examinez la voile sur le piédestal et proposez votre premier skin !",
    sails_col_sail: "Voile",
    sails_col_luminescent: "Luminescente",
    sails_col_promotion: "Promotion",
    sails_col_currency: "Monnaie",
    sails_col_price: "Prix",
    sails_col_release_date: "Date de sortie",
    sails_legend_close: "Partiel ~ (ex: Année proche ±1 an)",
    sails_banner_win: "Voile Identifiée avec Succès !",
    sails_banner_win_sub: "Trouvée en {attempts} tentative(s). Félicitations pirate !",
    sails_banner_lose: "Défaite ! Nombre maximum d'essais atteint",
    sails_banner_lose_sub: "La voile secrète était : {name}.",
    sails_reopen_btn: "Revoir le résultat du jour",
    sails_rules_btn: "Comment Jouer ?",
    sails_rules_btn_title: "Comment jouer au Mode Voiles",
    sails_rules_title: "Comment Jouer — Mode Voiles Floutées",
    sails_rules_sub: "Identifiez la voile de Sea of Thieves en 5 essais maximum",
    sails_rules_step1_title: "Observez le Piédestal",
    sails_rules_step1_desc: "Au premier essai, l'image est floutée au niveau 5. À chaque erreur, la voile s'affine et devient plus nette.",
    sails_rules_step2_title: "Consultez les Indices (Mode Normal)",
    sails_rules_step2_desc: "Comparez 5 critères essentiels : Luminescence, Promotion requise, Monnaie, Prix et Date de sortie avec indicateurs de direction.",
    sails_rules_step3_title: "Mode Difficile pour les Légendes",
    sails_rules_step3_desc: "Aucun indice textuel ni tableau comparatif. Seul le défloutage progressif vous guide vers la victoire !",
    sails_rules_gotit: "Compris, à l'abordage !",
    sails_clue_newer: "↑ Plus récent",
    sails_clue_older: "↓ Plus ancien",
    sails_clue_higher: "↑ Plus cher",
    sails_clue_lower: "↓ Moins cher",
    sails_clue_yes: "Oui",
    sails_clue_no: "Non",
    sails_currency_gold: "Or",
    sails_currency_doubloons: "Doublons",
    sails_currency_ancient_coins: "Pièces Anciennes",
    sails_currency_na: "N/A",
    sails_win_of_day: "Voile du Jour • Mode {mode}",
    sails_win_currency: "Monnaie :",
    sails_win_price: "Prix :",
    sails_win_released: "Sortie en",
    sails_win_luminescent: "Luminescente :",
    sails_win_found_pill: "(TROUVÉ !)",
    sails_win_modal_title: "Voile Identifiée !",
    sails_win_modal_sub: "Trouvée en {attempts} tentative(s) sur 5 !",
    sails_lose_modal_title: "Partie Terminée",
    sails_lose_modal_sub: "Tous les essais ont été épuisés.",
    sails_btn_share: "Copier le résultat",
    sails_btn_continue: "Continuer",
    sails_btn_copied: "Résultat copié dans le presse-papiers !",
    sails_toast_already: "Cette voile a déjà été proposée lors de cette partie.",
    sails_toast_no_match: "Aucune voile correspondante trouvée.",
    sails_copy_error: "Erreur lors de la copie.",

    // Mode Shanty
    shanty_title: "Quelle est cette Shanty ?",
    shanty_subtitle: "Écoutez l'extrait musical et devinez la Shanty en 5 tentatives. La durée d'écoute augmente à chaque échec.",
    shanty_unlocked_time: "Durée débloquée",
    shanty_search_placeholder: "Rechercher une Shanty de Sea of Thieves...",
    shanty_btn_skip: "Passer",
    shanty_btn_guess: "Proposer",
    shanty_attempt: "Essai",
    shanty_win_modal_title: "Triomphe Musical !",
    shanty_win_modal_sub: "Vous avez reconnu la Shanty en {attempts} essai(s) !",
    shanty_lose_modal_title: "Échec en Mer !",
    shanty_lose_modal_sub: "La Shanty mystère était : {name}",
    shanty_modal_shanty_label: "Shanty :",
    shanty_modal_orig_title: "Titre Original :",
    shanty_modal_source: "Origine :",
    shanty_btn_replay: "Rejouer l'extrait complet (20s)",
    shanty_btn_share: "Partager le résultat",
    shanty_btn_close: "Fermer",
    shanty_slot_skipped: "PASSE",
    shanty_slot_correct: "CORRECT",
    shanty_slot_wrong: "FAUX",
    shanty_toast_select: "Veuillez choisir une Shanty dans la liste.",
    shanty_toast_unknown: "Nom de Shanty inconnu dans les registres.",
    shanty_toast_already: "Cette Shanty a déjà été proposée lors de cette partie.",
    shanty_copied: "Résultat copié dans le presse-papier !",
    shanty_waveform_tip: "Cliquez pour naviguer dans l'extrait",
    shanty_play_title: "Lecture / Pause",
    shanty_play_aria: "Lecture",
    shanty_volume_title: "Régler le volume",
    shanty_mute_title: "Couper / Activer le son",
    shanty_daily_date_title: "Défi Shanty du jour",
    shanty_solvers_title: "Pirates ayant deviné la Shanty aujourd'hui",
    solvers_label: "trouvés aujourd'hui",
    result_reset_in: "Reset dans :",
    sails_next_in: "Prochaine voile dans :",
    shanty_next_in: "Prochaine shanty dans :",
    shanty_reopen_btn: "Revoir le résultat du jour",
    shanty_rules_btn: "Comment Jouer ?",
    shanty_rules_btn_title: "Comment jouer au Mode Shanty",
    shanty_rules_title: "Comment Jouer — Mode Chant de Marin",
    shanty_rules_sub: "Reconnaissez le chant pirate de Sea of Thieves en 5 essais maximum",
    shanty_rules_step1_title: "Écoutez les Premières Notes",
    shanty_rules_step1_desc: "Au départ, vous ne disposez que d'un court extrait d'une seconde pour identifier la mélodie pirate.",
    shanty_rules_step2_title: "Débloquez Plus de Temps",
    shanty_rules_step2_desc: "À chaque essai incorrect ou passé, la durée d'écoute augmente : 1s ➔ 3s ➔ 6s ➔ 10s ➔ 20s !",
    shanty_rules_step3_title: "Proposez Votre Titre",
    shanty_rules_step3_desc: "Recherchez le chant dans la liste déroulante et validez pour voir si vous avez l'oreille d'un vrai loup de mer !",
    shanty_rules_gotit: "Compris, à l'abordage ! ➔",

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
      "Fonds de Cale": "Fonds de Cale",
      "Indépendant": "Indépendant",
      "Toutes": "Toutes"
    },

    // Régions (Dans Sea of Thieves en VF, les régions conservent leurs noms officiels en anglais)
    regions: {
      "The Shores of Plenty": "The Shores of Plenty",
      "The Ancient Isles": "The Ancient Isles",
      "The Wilds": "The Wilds",
      "The Devil's Roar": "The Devil's Roar",
      "The Shores of Gold": "The Shores of Gold",
      "The Sea of the Damned": "The Sea of the Damned",
      "Partout": "Partout",
      "Inconnue": "Inconnue",
      "Inconnu": "Inconnue",
      "Unknown": "Inconnue",
      // Rétrocompatibilité si d'anciens termes français sont stockés
      "Les Rives Végétales": "The Shores of Plenty",
      "Les Îles Anciennes": "The Ancient Isles",
      "Les Contrées Sauvages": "The Wilds",
      "Le Rugissement du Diable": "The Devil's Roar",
      "Les Rives d'Or": "The Shores of Gold",
      "La Mer des Damnés": "The Sea of the Damned"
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
      "Gemme": "Gemme",
      "Curiosité": "Curiosité",
      "Chasse & Pêche": "Chasse & Pêche",
      "Projectile": "Projectile",
      "Nourriture": "Nourriture",
      "Appât": "Appât"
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
    classic_subtitle: "Guess the Sea of Thieves character using color clues.",
    silhouette_title: "What is this Treasure?",
    silhouette_subtitle: "Guess the Sea of Thieves treasure from its silhouette.",

    // Difficulté Silhouette
    diff_easy: "Easy Mode",
    diff_easy_badge: "RECOMMENDED",
    diff_normal: "Normal Mode",
    diff_easy_desc: "Silhouette + clue indicators for category, sell faction and gold price after each guess.",
    diff_normal_desc: "Pure silhouette without price or category hints.",

    // Compteurs & Solvers
    solvers_today: "solved",
    solvers_today_char: "solved",
    solvers_today_short: "solved",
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
    tab_stats: "Statistics",
    tab_history: "Logbook",
    total_fleet: "Total Fleet (All Modes)",
    mode_classic_title: "Classic",
    mode_silhouette_title: "Silhouette",
    history_empty: "No games recorded in your logbook yet.",
    history_try_one: "1 try",
    history_try_plural: "{n} tries",
    // Leaderboard
    lb_eyebrow: "☠ LEADERBOARD ☠",
    lb_title: "Pirate Leaderboard",
    lb_subtitle: "The greatest pirates of Sea of Thieves",
    lb_col_rank: "#",
    lb_col_pirate: "Pirate",
    lb_col_games: "Games Played",
    lb_col_streak: "Streak",
    lb_wins: "Wins",
    lb_rank_1: "🥇 1st",
    lb_rank_2: "🥈 2nd",
    lb_rank_3: "🥉 3rd",
    lb_open_slot: "Open slot",
    lb_stat_games_empty: "⚓ -- games",
    lb_stat_streak_empty: "🔥 -- streak",
    lb_podium_you: "THAT'S YOU",
    lb_you_pill: "(You)",
    lb_stat_games: "games",
    lb_stat_streak: "streak",
    lb_tooltip_played: "Total games played",
    lb_tooltip_streak: "Current winning streak",
    lb_empty_msg: "⚓ Next spots on the leaderboard are wide open! Play a game to carve your name.",
    lb_unranked_notice: "⚓ You are not yet ranked. Play a game to carve your name!",

    // LoLdle Style Navigation & Progression
    modes_bar_classic: "Classic",
    modes_bar_silhouette: "Silhouette",
    modes_bar_sails: "Sails",
    modes_bar_shanty: "Shanty",
    modes_bar_quote: "Quote",
    mode_status_to_play: "TO PLAY",
    mode_status_completed: "SOLVED ✓",
    mode_btn_play: "Play ➔",
    mode_btn_review: "Review ➔",
    daily_prog_label: "Daily Challenges",
    btn_rules_label: "How to Play",
    rules_got_it: "Got it, anchors aweigh! ➔",
    rules_classic_title: "How to Play — Classic Mode",
    rules_classic_sub: "Uncover the mystery Sea of Thieves pirate every day",
    rules_classic_step1_title: "Choose a Pirate",
    rules_classic_step1_desc: "Type the first letters of a Sea of Thieves character and pick them from suggestions.",
    rules_classic_step2_title: "Analyze the 5 Attributes",
    rules_classic_step2_desc: "Each guess checks 5 criteria: <strong>Faction</strong>, <strong>Region</strong>, <strong>Role</strong>, <strong>Species</strong>, and <strong>Gender</strong>.",
    rules_classic_step3_title: "Follow the Color Code",
    rules_color_green: "🟩 Green = Exact Match (Perfect)",
    rules_color_yellow: "🟨 Yellow = Partial Match (Close faction or region)",
    rules_color_red: "🟥 Red = Incorrect",
    rules_silhouette_title: "How to Play — Silhouette Mode",
    rules_silhouette_sub: "Identify the Sea of Thieves treasure from its shadow",
    rules_silhouette_step1_title: "Observe the Shadow",
    rules_silhouette_step1_desc: "A solid black silhouette of a nautical loot is displayed on the pedestal.",
    rules_silhouette_step2_title: "Choose Your Difficulty",
    rules_silhouette_step2_desc: "<strong>Normal:</strong> Value clues in gold coins 🪙 (higher ⬆️ or lower ⬇️).<br/><strong>Hard:</strong> Pure silhouette without price clues for seasoned sailors!",
    rules_silhouette_step3_title: "Guess the Treasure",
    rules_silhouette_step3_desc: "Type the treasure's name to unmask it in the fewest tries. Every day features 2 unique loots (Normal & Hard)!",
    daily_progress_title: "Daily Challenges",
    daily_progress_summary: "{completed} of {total} completed",
    daily_progress_all_done: "All daily challenges solved!",
    daily_reset_in: "New challenges in:",
    win_next_mode_header: "NEXT CHALLENGE",
    win_next_mode_classic_title: "Classic",
    win_next_mode_classic_desc: "Guess today's secret pirate with clues!",
    win_next_mode_silhouette_title: "Silhouette",
    win_next_mode_silhouette_desc: "Identify the hidden treasure from its silhouette!",
    win_next_mode_sails_title: "Blurred Sails",
    win_next_mode_sails_desc: "Guess today's secret sail in 5 tries!",
    win_btn_next: "Next Challenge ➔",
    win_all_modes_title: "All daily challenges solved!",
    win_all_modes_desc: "Well done! You solved all today's puzzles. Come back tomorrow for new challenges!",
    win_btn_logbook: "📜 View Logbook",
    win_btn_home: "⚓ Home",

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
    hero_badge: "DAILY CHALLENGES AVAILABLE",
    hero_badge_all_done: "ALL DAILY CHALLENGES COMPLETED",
    hero_desc: "Four daily challenges direct and accessible to all pirates, no registration and no leaderboard.",
    card_classic_title: "Classic",
    card_silhouette_title: "Silhouette",
    card_sails_title: "Blurred Sails",
    card_shanty_title: "Shanty",
    card_classic_desc: "Guess the mystery pirate.",
    card_silhouette_desc: "Guess the secret treasure.",
    card_sails_desc: "Identify the blurred sail.",
    card_shanty_desc: "Recognize the pirate shanty.",
    card_btn_play: "Play -&gt;",
    footer_fan_disclaimer: "Sotdle is an unofficial fan project inspired by Sea of Thieves.",
    footer_rights_disclaimer: "Rare Ltd. and Microsoft own all rights to Sea of Thieves.",
    btn_settings_title: "Settings",
    hero_tagline: "Guess Sea of Thieves characters and treasures every day.",
    hero_btn_play: "Play Now",
    hero_btn_how: "How to Play",
    hero_stat_today: "Games played today",
    hero_stat_total: "Total games played",
    hero_stat_solvers: "Victories today",
    hero_stat_streak: "Current Streak",
    hero_stat_played: "Games Played",
    hero_stat_wins: "Win Rate",
    profile_stats_title: "My Personal Pirate Stats",
    modes_eyebrow: "☠ EMBARK ☠",
    modes_title: "Choose your Challenge",
    modes_subtitle: "Guess Sea of Thieves characters and treasures every day.",
    mode_classic_card_desc: "Guess the character with clues.",

    // How to Play (2 Modes)
    how_to_eyebrow: "☠ HOW TO PLAY ☠",
    how_to_title: "How to Play",
    how_to_subtitle: "Rules for daily Sea of Thieves challenges",
    how_tab_classic: "Classic Mode (Pirate)",
    how_tab_silhouette: "Silhouette Mode (Treasure)",
    how_classic_step1_title: "01. Choose a Pirate",
    how_classic_step1_desc: "Type the name of any Sea of Thieves character.",
    how_classic_step2_title: "02. Analyze the Attributes",
    how_classic_step2_desc: "Faction, region, role, species, and gender are tested.",
    how_classic_step3_title: "03. Follow the Colors",
    how_classic_step3_desc: "🟩 Green = Correct • 🟨 Yellow = Partial • 🟥 Red = Wrong.",
    how_classic_preview_title: "Classic Mode Game Preview",
    how_silh_step1_title: "01. Inspect the Shadow",
    how_silh_step1_desc: "A mystery treasure silhouette is displayed.",
    how_silh_step2_title: "02. Choose Difficulty",
    how_silh_step2_desc: "Normal (price clues 🪙) or Hard (pure silhouette) - 2 games in 1!",
    how_silh_step3_title: "03. Guess the Treasure",
    how_silh_step3_desc: "Type the treasure name in as few attempts as possible.",
    diff_normal: "Normal Mode",
    diff_hard: "Hard Mode",
    mode_silhouette_card_desc: "Guess the treasure from its silhouette.",
    mode_quote_card_desc: "Identify who spoke this legendary line.",
    card_badge_new: "NEW",
    card_badge_daily: "Daily Challenge",
    meta_loot_chests: "💎 Loot & Chests",
    meta_quotes: "📜 Quotes",
    coming_soon: "Coming Soon",

    // Mode Voiles Floutées (Blurred Sails Mode)
    sails_title: "What is this Sail?",
    sails_subtitle: "Identify the Sea of Thieves sail in up to 5 attempts. The image gets clearer after each try.",
    sails_diff_normal: "Normal Mode",
    sails_diff_hard: "Hard Mode",
    sails_diff_normal_title: "Normal Mode: Sail + clues (price, promotion, currency, luminescence, date)",
    sails_diff_hard_title: "Hard Mode: Pure sail without any clue",
    sails_diff_normal_check: "Normal Challenge completed today!",
    sails_diff_hard_check: "Hard Challenge completed today!",
    sails_solvers_title: "Pirates who found today's sail",
    sails_attempts: "Attempt",
    sails_attempts_of: "of",
    sails_blur_level: "Blur: Level",
    sails_blur_sharp: "Sharp (0)",
    sails_search_placeholder: "Type a sail name (e.g. Kraken, Lodestar, Admiral...)",
    sails_btn_guess: "Guess",
    sails_empty_title: "No guesses yet.<br/>Examine the sail on the pedestal and propose your first skin!",
    sails_col_sail: "Sail",
    sails_col_luminescent: "Luminescent",
    sails_col_promotion: "Promotion",
    sails_col_currency: "Currency",
    sails_col_price: "Price",
    sails_col_release_date: "Release Date",
    sails_legend_close: "Partial ~ (e.g. Year within ±1 year)",
    sails_banner_win: "Sail Identified Successfully!",
    sails_banner_win_sub: "Solved in {attempts} attempt(s). Well done pirate!",
    sails_banner_lose: "Defeat! Maximum attempts reached",
    sails_banner_lose_sub: "The secret sail was: {name}.",
    sails_reopen_btn: "View today's result",
    sails_rules_btn: "How to Play?",
    sails_rules_btn_title: "How to play Sails Mode",
    sails_rules_title: "How to Play — Blurred Sails Mode",
    sails_rules_sub: "Identify the Sea of Thieves sail in 5 attempts maximum",
    sails_rules_step1_title: "Observe the Pedestal",
    sails_rules_step1_desc: "On your first attempt, the image is blurred at level 5. With each mistake, the sail clears up and gets sharper.",
    sails_rules_step2_title: "Check the Clues (Normal Mode)",
    sails_rules_step2_desc: "Compare 5 key criteria: Luminescence, Required Promotion, Currency, Price, and Release Date with directional arrows.",
    sails_rules_step3_title: "Hard Mode for Legends",
    sails_rules_step3_desc: "No textual clues or comparison grid. Only the progressive unblurring guides you to victory!",
    sails_rules_gotit: "Got it, anchors aweigh!",
    sails_clue_newer: "↑ Newer",
    sails_clue_older: "↓ Older",
    sails_clue_higher: "↑ Higher",
    sails_clue_lower: "↓ Lower",
    sails_clue_yes: "Yes",
    sails_clue_no: "No",
    sails_currency_gold: "Gold",
    sails_currency_doubloons: "Doubloons",
    sails_currency_ancient_coins: "Ancient Coins",
    sails_currency_na: "N/A",
    sails_win_of_day: "Sail of the Day • {mode} Mode",
    sails_win_currency: "Currency:",
    sails_win_price: "Price:",
    sails_win_released: "Released in",
    sails_win_luminescent: "Luminescent:",
    sails_win_found_pill: "(FOUND!)",
    sails_win_modal_title: "Sail Identified!",
    sails_win_modal_sub: "Solved in {attempts} attempt(s) of 5!",
    sails_lose_modal_title: "Game Over",
    sails_lose_modal_sub: "All attempts were exhausted.",
    sails_btn_share: "Share result",
    sails_btn_continue: "Continue",
    sails_btn_copied: "Result copied to clipboard!",
    sails_toast_already: "This sail has already been guessed in this game.",
    sails_toast_no_match: "No matching sail found.",
    sails_copy_error: "Error copying to clipboard.",

    // Shanty Mode
    shanty_title: "What is this Shanty?",
    shanty_subtitle: "Listen to the musical clip and guess the Shanty in 5 attempts. Clip duration extends after each failure.",
    shanty_unlocked_time: "Unlocked duration",
    shanty_search_placeholder: "Search for a Sea of Thieves Shanty...",
    shanty_btn_skip: "Skip",
    shanty_btn_guess: "Guess",
    shanty_attempt: "Attempt",
    shanty_win_modal_title: "Musical Triumph!",
    shanty_win_modal_sub: "You guessed the Shanty in {attempts} attempt(s)!",
    shanty_lose_modal_title: "Lost at Sea!",
    shanty_lose_modal_sub: "The mystery Shanty was: {name}",
    shanty_modal_shanty_label: "Shanty:",
    shanty_modal_orig_title: "Original Title:",
    shanty_modal_source: "Source:",
    shanty_btn_replay: "Replay full track (20s)",
    shanty_btn_share: "Share Result",
    shanty_btn_close: "Close",
    shanty_slot_skipped: "SKIPPED",
    shanty_slot_correct: "CORRECT",
    shanty_slot_wrong: "WRONG",
    shanty_toast_select: "Please select a Shanty from the list.",
    shanty_toast_unknown: "Unknown Shanty name in records.",
    shanty_toast_already: "This Shanty has already been guessed in this game.",
    shanty_copied: "Result copied to clipboard!",
    shanty_waveform_tip: "Click to scrub the audio clip",
    shanty_play_title: "Play / Pause",
    shanty_play_aria: "Play",
    shanty_volume_title: "Adjust volume",
    shanty_mute_title: "Mute / Unmute",
    shanty_daily_date_title: "Today's Shanty challenge",
    shanty_solvers_title: "Pirates who guessed today's Shanty",
    solvers_label: "solved today",
    result_reset_in: "Reset in:",
    sails_next_in: "Next sail in:",
    shanty_next_in: "Next shanty in:",
    shanty_reopen_btn: "View today's result",
    shanty_rules_btn: "How to Play?",
    shanty_rules_btn_title: "How to play Shanty Mode",
    shanty_rules_title: "How to Play — Sea Shanty Mode",
    shanty_rules_sub: "Identify the Sea of Thieves shanty in 5 attempts maximum",
    shanty_rules_step1_title: "Listen to the Opening Notes",
    shanty_rules_step1_desc: "At first, you only have a short 1-second clip to identify the pirate melody.",
    shanty_rules_step2_title: "Unlock More Listening Time",
    shanty_rules_step2_desc: "With each incorrect guess or skip, clip duration extends: 1s ➔ 3s ➔ 6s ➔ 10s ➔ 20s!",
    shanty_rules_step3_title: "Submit Your Guess",
    shanty_rules_step3_desc: "Search for the shanty in the dropdown list and submit to prove you have the ears of a true sea captain!",
    shanty_rules_gotit: "Got it, anchors aweigh! ➔",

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
      "Fonds de Cale": "Bilge Rats",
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
      "Partout": "Everywhere",
      "Everywhere": "Everywhere",
      "Inconnue": "Unknown",
      "Inconnu": "Unknown",
      "Unknown": "Unknown"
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
      "Gemme": "Mermaid Gem",
      "Curiosité": "Curiosity",
      "Chasse & Pêche": "Hunter's Call",
      "Projectile": "Projectile",
      "Nourriture": "Food",
      "Appât": "Bait"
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

  langFlags.forEach(el => el.textContent = currentLang.toUpperCase());
  langCodes.forEach(el => el.textContent = currentLang.toUpperCase());
  if (mnavLangFlag) mnavLangFlag.textContent = currentLang.toUpperCase();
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
  document.querySelectorAll('[data-i18n-aria]').forEach(el => {
    const key = el.getAttribute('data-i18n-aria');
    el.setAttribute('aria-label', t(key));
  });

  // 4. Mettre à jour la balise HTML lang
  document.documentElement.lang = currentLang;
}

/**
 * Initialisation au chargement de la page
 */
function initI18n() {
  applyLanguageToDOM();

  // Attacher les écouteurs sur tous les boutons de changement de langue (sans doublon)
  document.querySelectorAll('#nav-lang-btn, .btn-lang-toggle, #mnav-lang-btn').forEach(btn => {
    if (btn.dataset.i18nBound === 'true') return;
    btn.dataset.i18nBound = 'true';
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

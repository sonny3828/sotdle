/* ============================================================
   SOTDLE — backend.js
   Connexion Base de Données Cloud Supabase (100% gratuit, sans serveur)
   ============================================================ */

'use strict';

const SUPABASE_CONFIG = {
  url: 'https://urmkjycevfgizsfxroky.supabase.co',
  anonKey: 'sb_publishable_kYFgzAahl8HA19EQ-t-KFA_eRVaiFUc'
};

let supabaseClient = null;

function getSupabase() {
  if (!supabaseClient && typeof window.supabase !== 'undefined') {
    if (SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey) {
      try {
        const cleanUrl = SUPABASE_CONFIG.url.replace(/\/rest\/v1\/?$/, '').replace(/\/+$/, '');
        supabaseClient = window.supabase.createClient(cleanUrl, SUPABASE_CONFIG.anonKey);
      } catch (e) {
        console.warn('Supabase non configuré:', e);
      }
    }
  }
  return supabaseClient;
}

/**
 * Échappe les caractères HTML dangereux pour neutraliser tout risque d'attaque XSS
 */
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}
if (typeof window !== 'undefined') {
  window.escapeHtml = escapeHtml;
}

/**
 * Date du jour au format YYYY-MM-DD (fuseau heure de Paris / UTC+2)
 */
function getTodayDateString() {
  const utc2 = new Date(Date.now() + 2 * 3600000);
  const y = utc2.getUTCFullYear();
  const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Récupère les statistiques mondiales réelles de Sotdle depuis Supabase :
 * - gamesToday: nombre de parties jouées aujourd'hui
 * - gamesTotal: total des parties jouées depuis la création du site
 * - solversToday: pirates ayant triomphé des défis du jour (Classic + Silhouette)
 */
async function fetchSupabaseGlobalStats() {
  const sb = getSupabase();
  const today = getTodayDateString();

  let gamesTotal = 0;
  let gamesToday = 0;
  let solversToday = 0;

  // Repli local en cas de déconnexion ou lecture rapide
  try {
    const raw = localStorage.getItem('sotdle_cached_global_stats');
    if (raw) {
      const cached = JSON.parse(raw);
      if (typeof cached.gamesTotal === 'number') gamesTotal = cached.gamesTotal;
      if (cached.today === today && typeof cached.gamesToday === 'number') gamesToday = cached.gamesToday;
      if (cached.today === today && typeof cached.solversToday === 'number') solversToday = cached.solversToday;
    }
  } catch (e) {}

  if (!sb) {
    return { gamesToday, gamesTotal, solversToday };
  }

  try {
    const keys = [
      'games_total',
      `games_${today}`,
      today,
      `silhouette_${today}`,
      `silhouette_normal_${today}`,
      `silhouette_hard_${today}`
    ];
    const { data, error } = await sb
      .from('daily_solvers')
      .select('date, solvers_count')
      .in('date', keys);

    if (error) throw error;

    let classicSolvers = 0;
    let silhouetteSolvers = 0;
    let fetchedGamesToday = null;
    let fetchedGamesTotal = null;

    if (Array.isArray(data)) {
      data.forEach(row => {
        const count = Number(row.solvers_count) || 0;
        if (row.date === 'games_total') {
          fetchedGamesTotal = count;
        } else if (row.date === `games_${today}`) {
          fetchedGamesToday = count;
        } else if (row.date === today) {
          classicSolvers = count;
        } else if (
          row.date === `silhouette_${today}` ||
          row.date === `silhouette_normal_${today}` ||
          row.date === `silhouette_hard_${today}`
        ) {
          silhouetteSolvers += count;
        }
      });
    }

    solversToday = classicSolvers + silhouetteSolvers;
    if (fetchedGamesToday !== null) {
      gamesToday = fetchedGamesToday;
    }
    if (fetchedGamesTotal !== null) {
      gamesTotal = fetchedGamesTotal;
    }
    // Cohérence : il ne peut pas y avoir moins de parties jouées que de victoires
    if (solversToday > gamesToday) {
      gamesToday = solversToday;
    }
    if (gamesToday > gamesTotal) {
      gamesTotal = gamesToday;
    }

    try {
      localStorage.setItem('sotdle_cached_global_stats', JSON.stringify({
        today,
        gamesToday,
        gamesTotal,
        solversToday,
        timestamp: Date.now()
      }));
    } catch (e) {}

    return { gamesToday, gamesTotal, solversToday };
  } catch (err) {
    console.warn('Erreur lecture statistiques globales:', err);
    return { gamesToday, gamesTotal, solversToday };
  }
}

/**
 * Incrémente le compteur de parties jouées (aujourd'hui et total) dans Supabase
 */
async function incrementSupabaseGamesPlayed(modeKey = 'classic') {
  const today = getTodayDateString();
  const sessionKey = `sotdle_counted_${modeKey || today}`;

  try {
    if (sessionStorage.getItem(sessionKey) === 'true') {
      return null;
    }
    sessionStorage.setItem(sessionKey, 'true');
  } catch (e) {}

  const sb = getSupabase();
  if (!sb) return null;

  try {
    const p1 = sb.rpc('increment_daily_solver', { target_date: `games_${today}` });
    const p2 = sb.rpc('increment_daily_solver', { target_date: 'games_total' });
    const [r1, r2] = await Promise.allSettled([p1, p2]);

    let newGamesToday = null;
    let newGamesTotal = null;

    if (r1.status === 'fulfilled' && !r1.value.error && typeof r1.value.data === 'number') {
      newGamesToday = r1.value.data;
    }
    if (r2.status === 'fulfilled' && !r2.value.error && typeof r2.value.data === 'number') {
      newGamesTotal = r2.value.data;
    }

    // Mettre à jour immédiatement le cache local localStorage
    try {
      const raw = localStorage.getItem('sotdle_cached_global_stats');
      let cached = raw ? JSON.parse(raw) : {};
      if (newGamesToday !== null) {
        cached.gamesToday = newGamesToday;
      } else if (typeof cached.gamesToday === 'number') {
        cached.gamesToday += 1;
      }
      if (newGamesTotal !== null) {
        cached.gamesTotal = newGamesTotal;
      } else if (typeof cached.gamesTotal === 'number') {
        cached.gamesTotal += 1;
      }
      cached.today = today;
      cached.timestamp = Date.now();
      localStorage.setItem('sotdle_cached_global_stats', JSON.stringify(cached));
    } catch (e) {}

    // Émettre un événement pour synchronisation instantanée de l'UI
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sotdle_stats_updated', {
        detail: { gamesToday: newGamesToday, gamesTotal: newGamesTotal }
      }));
    }

    return { gamesToday: newGamesToday, gamesTotal: newGamesTotal };
  } catch (err) {
    console.warn('Erreur incrementSupabaseGamesPlayed:', err);
    return null;
  }
}

/**
 * Récupère le nombre réel de joueurs ayant trouvé le pirate du jour depuis Supabase.
 */
async function fetchSupabaseDailySolvers(dateStr) {
  const sb = getSupabase();
  if (!sb) return null;

  try {
    const { data, error } = await sb
      .from('daily_solvers')
      .select('solvers_count')
      .eq('date', dateStr)
      .maybeSingle();

    if (error) throw error;
    return data ? Number(data.solvers_count) || 0 : 0;
  } catch (err) {
    console.warn('Erreur lecture Supabase solvers:', err);
    return null;
  }
}

/**
 * Incrémente le compteur mondial de victoires du jour dans Supabase.
 */
async function incrementSupabaseDailySolver(dateStr) {
  const sb = getSupabase();
  if (!sb) return null;

  // 1. Tenter la fonction RPC PostgreSQL sécurisée
  try {
    const { data: rpcData, error: rpcErr } = await sb.rpc('increment_daily_solver', { target_date: dateStr });
    if (!rpcErr && typeof rpcData === 'number') {
      return rpcData;
    }
  } catch (e) {}

  // 2. Repli direct
  try {
    const current = await fetchSupabaseDailySolvers(dateStr);
    const newCount = (current || 0) + 1;

    const { data, error } = await sb
      .from('daily_solvers')
      .upsert({ date: dateStr, solvers_count: newCount }, { onConflict: 'date' })
      .select('solvers_count')
      .single();

    if (error) throw error;
    return data ? Number(data.solvers_count) : newCount;
  } catch (err) {
    console.warn('Erreur incrément Supabase solvers:', err);
    return null;
  }
}

/**
 * Date d'hier au format YYYY-MM-DD (fuseau Europe / UTC+2)
 */
function getYesterdayDateString() {
  const utc2 = new Date(Date.now() + 2 * 3600000 - 86400000);
  const y = utc2.getUTCFullYear();
  const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Clé de stockage local unifiée pour les statistiques de flotte du joueur (tous modes confondus)
 */
const FLEET_STATS_STORAGE_KEY = 'sotdle_fleet_player_stats';

/**
 * Récupère les statistiques consolidées du joueur.
 * Règle métier : Si un joueur loupe une journée sans aucune victoire, sa streak est réinitialisée à 0.
 */
function getPlayerFleetStats() {
  let stats = {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    lastWinDate: null
  };

  try {
    const raw = localStorage.getItem(FLEET_STATS_STORAGE_KEY);
    if (raw) {
      stats = { ...stats, ...JSON.parse(raw) };
    } else {
      // Migration automatique depuis les statistiques locales existantes
      let classic = {};
      let silh = {};
      try { classic = JSON.parse(localStorage.getItem('sotdle_player_stats')) || {}; } catch (e) {}
      try { silh = JSON.parse(localStorage.getItem('sotdle_silhouette_stats')) || {}; } catch (e) {}

      stats.played = (Number(classic.played) || 0) + (Number(silh.played) || 0);
      stats.wins = (Number(classic.wins) || 0) + (Number(silh.wins) || 0);
      stats.maxStreak = Math.max(Number(classic.maxStreak) || 0, Number(silh.maxStreak) || 0);
      stats.currentStreak = Number(classic.currentStreak) || Number(silh.currentStreak) || 0;
      stats.lastWinDate = classic.lastWinDate || silh.lastWinDate || null;
    }
  } catch (e) {}

  // Règle métier : Si aucune victoire n'a eu lieu ni aujourd'hui ni hier, réinitialisation de la streak à 0
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  if (stats.lastWinDate && stats.lastWinDate !== today && stats.lastWinDate !== yesterday) {
    stats.currentStreak = 0;
  }

  return stats;
}

function savePlayerFleetStats(stats) {
  try {
    localStorage.setItem(FLEET_STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (e) {}
}

/**
 * Enregistre qu'une partie a été jouée par le joueur.
 * Règle métier : Un joueur peut jouer jusqu'à 3 parties par jour (1 classic + 2 silhouette).
 */
async function recordUserGamePlayed(modeKey) {
  const today = getTodayDateString();
  const key = `sotdle_user_counted_play_${modeKey}_${today}`;
  try {
    if (localStorage.getItem(key) === 'true') {
      return getPlayerFleetStats();
    }
    localStorage.setItem(key, 'true');
  } catch (e) {}

  const stats = getPlayerFleetStats();
  stats.played = (stats.played || 0) + 1;
  savePlayerFleetStats(stats);

  syncUserFleetStats(stats);
  return stats;
}

/**
 * Enregistre une victoire du joueur.
 * Règle métier : La streak augmente dès lors que le joueur réalise au moins une victoire dans la journée.
 */
async function recordUserGameWin(modeKey) {
  const today = getTodayDateString();
  const yesterday = getYesterdayDateString();
  const key = `sotdle_user_counted_win_${modeKey}_${today}`;

  try {
    if (localStorage.getItem(key) === 'true') {
      return getPlayerFleetStats();
    }
    localStorage.setItem(key, 'true');
  } catch (e) {}

  const stats = getPlayerFleetStats();
  stats.wins = (stats.wins || 0) + 1;

  if (stats.lastWinDate !== today) {
    if (stats.lastWinDate === yesterday) {
      stats.currentStreak = (stats.currentStreak || 0) + 1;
    } else {
      stats.currentStreak = 1;
    }
    stats.lastWinDate = today;
    if (stats.currentStreak > (stats.maxStreak || 0)) {
      stats.maxStreak = stats.currentStreak;
    }
  }

  savePlayerFleetStats(stats);
  syncUserFleetStats(stats);
  return stats;
}

/**
 * Synchronise les statistiques de flotte vers Supabase
 */
async function syncUserFleetStats(stats) {
  const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
  const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
  const pseudo = authUser?.displayName || stored;
  if (!pseudo || typeof saveSupabaseScore !== 'function') return;

  try {
    await saveSupabaseScore(pseudo, stats);
  } catch (e) {}
}

/**
 * Récupère les données du classement avec tri principal par nombre de parties jouées (décroissant).
 * Fournit le Top 10 ainsi que l'affichage contextuel (joueur précédent, joueur lui-même, joueur suivant)
 * pour les utilisateurs au-delà du Top 10.
 */
async function fetchSupabaseLeaderboardData() {
  const sb = getSupabase();
  if (!sb) return null;

  try {
    const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
    const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
    const currentName = authUser?.displayName || stored;
    const currentUserId = authUser?.id || null;

    const isCurrentUser = (p) => {
      if (!p) return false;
      if (p.is_you === true) return true;
      if (currentUserId && p.user_id && p.user_id === currentUserId) return true;
      if (currentName && p.pseudo && p.pseudo.trim().toLowerCase() === currentName.trim().toLowerCase()) return true;
      return false;
    };

    const selectCols = 'id, pseudo, parties, streak, score, victoires, avatar_url, auth_provider, is_admin, is_verified, is_you';
    let allPlayers = null;
    let totalCount = null;

    // 1. Tenter la lecture via la vue publique sécurisée (exclut totalement user_id)
    const { data: pubData, error: pubErr, count: pubCount } = await sb
      .from('leaderboard_public')
      .select(selectCols, { count: 'exact' })
      .order('parties', { ascending: false })
      .order('streak', { ascending: false })
      .order('score', { ascending: false })
      .limit(300);

    if (!pubErr && pubData) {
      allPlayers = pubData;
      totalCount = pubCount;
    } else {
      // Repli si la vue leaderboard_public n'a pas encore été créée dans Supabase
      const { data: rawData, error: rawErr, count: rawCount } = await sb
        .from('leaderboard')
        .select('id, pseudo, parties, streak, score, victoires, avatar_url, auth_provider', { count: 'exact' })
        .order('parties', { ascending: false })
        .order('streak', { ascending: false })
        .order('score', { ascending: false })
        .limit(300);
      if (rawErr) throw rawErr;
      allPlayers = rawData;
      totalCount = rawCount;
    }

    const cleanPlayers = (allPlayers || []).filter(p => p.pseudo && !p.pseudo.startsWith('Capitaine Test'));
    const top10 = cleanPlayers.slice(0, 10);
    const userIndex = cleanPlayers.findIndex(isCurrentUser);

    let userContext = null;

    if (userIndex !== -1) {
      const userRank = userIndex + 1;
      const isInTop10 = userRank <= 10;

      userContext = {
        rank: userRank,
        isInTop10: isInTop10,
        player: cleanPlayers[userIndex],
        prevPlayer: userIndex > 0 ? { ...cleanPlayers[userIndex - 1], rank: userIndex } : null,
        nextPlayer: userIndex < cleanPlayers.length - 1 ? { ...cleanPlayers[userIndex + 1], rank: userIndex + 2 } : null
      };
    } else if (currentName || currentUserId) {
      // Pour les joueurs au-delà du Top 300
      try {
        const targetTable = !pubErr ? 'leaderboard_public' : 'leaderboard';
        const cols = !pubErr ? selectCols : 'id, pseudo, parties, streak, score, victoires, avatar_url, auth_provider';

        let userQuery = sb.from(targetTable).select(cols);
        if (currentUserId && !pubErr) {
          userQuery = userQuery.eq('is_you', true);
        } else if (currentUserId && pubErr) {
          userQuery = userQuery.eq('user_id', currentUserId);
        } else {
          userQuery = userQuery.ilike('pseudo', currentName.trim());
        }
        const { data: userRow } = await userQuery.maybeSingle();

        if (userRow) {
          const { count: aheadCount } = await sb
            .from(targetTable)
            .select('id', { count: 'exact', head: true })
            .or(`parties.gt.${userRow.parties || 0},and(parties.eq.${userRow.parties || 0},streak.gt.${userRow.streak || 0}),and(parties.eq.${userRow.parties || 0},streak.eq.${userRow.streak || 0},score.gt.${userRow.score || 0})`);

          const userRank = (aheadCount || 0) + 1;

          const { data: prevData } = await sb
            .from(targetTable)
            .select(cols)
            .neq('id', userRow.id)
            .or(`parties.gt.${userRow.parties || 0},and(parties.eq.${userRow.parties || 0},streak.gt.${userRow.streak || 0}),and(parties.eq.${userRow.parties || 0},streak.eq.${userRow.streak || 0},score.gte.${userRow.score || 0})`)
            .order('parties', { ascending: true })
            .order('streak', { ascending: true })
            .order('score', { ascending: true })
            .limit(1);

          const { data: nextData } = await sb
            .from(targetTable)
            .select(cols)
            .neq('id', userRow.id)
            .or(`parties.lt.${userRow.parties || 0},and(parties.eq.${userRow.parties || 0},streak.lt.${userRow.streak || 0}),and(parties.eq.${userRow.parties || 0},streak.eq.${userRow.streak || 0},score.lte.${userRow.score || 0})`)
            .order('parties', { ascending: false })
            .order('streak', { ascending: false })
            .order('score', { ascending: false })
            .limit(1);

          userContext = {
            rank: userRank,
            isInTop10: userRank <= 10,
            player: userRow,
            prevPlayer: prevData && prevData[0] ? { ...prevData[0], rank: userRank - 1 } : null,
            nextPlayer: nextData && nextData[0] ? { ...nextData[0], rank: userRank + 1 } : null
          };
        }
      } catch (e) {
        console.warn('Erreur contexte utilisateur éloigné:', e);
      }
    }

    return {
      top10,
      userContext,
      totalPlayers: totalCount || cleanPlayers.length,
      currentName,
      authUser
    };
  } catch (err) {
    console.warn('Erreur fetchSupabaseLeaderboardData:', err);
    return null;
  }
}

if (typeof window !== 'undefined') {
  window.getPlayerFleetStats = getPlayerFleetStats;
  window.savePlayerFleetStats = savePlayerFleetStats;
  window.recordUserGamePlayed = recordUserGamePlayed;
  window.recordUserGameWin = recordUserGameWin;
  window.syncUserFleetStats = syncUserFleetStats;
  window.fetchSupabaseLeaderboardData = fetchSupabaseLeaderboardData;
}

/**
 * Récupère le classement multijoueur trié par parties jouées décroissantes (ordre principal) puis streak.
 */
async function fetchSupabaseLeaderboard(limit = 10) {
  const sb = getSupabase();
  if (!sb) return null;

  try {
    const selectCols = 'id, pseudo, parties, streak, score, victoires, avatar_url, auth_provider, is_admin, is_verified, is_you';
    let { data, error } = await sb
      .from('leaderboard_public')
      .select(selectCols)
      .order('parties', { ascending: false })
      .order('streak', { ascending: false })
      .order('score', { ascending: false })
      .limit(limit);

    if (error || !data) {
      const res = await sb
        .from('leaderboard')
        .select('id, pseudo, parties, streak, score, victoires, avatar_url, auth_provider')
        .order('parties', { ascending: false })
        .order('streak', { ascending: false })
        .order('score', { ascending: false })
        .limit(limit);
      data = res.data;
    }

    return (data || []).filter(p => p.pseudo && !p.pseudo.startsWith('Capitaine Test'));
  } catch (err) {
    console.warn('Erreur lecture classement Supabase:', err);
    return null;
  }
}

/**
 * Vérifie si un nom de pirate est valide et disponible dans Supabase.
 * Empêche formellement l'usurpation des pseudos déjà réservés par d'autres joueurs.
 * @param {string} rawPseudo
 * @returns {Promise<{ available: boolean, reason: string, message: string, cleanPseudo: string }>}
 */
async function checkPseudoAvailability(rawPseudo) {
  if (!rawPseudo || typeof rawPseudo !== 'string') {
    return { available: false, reason: 'empty', message: 'Veuillez saisir un nom de pirate.', cleanPseudo: '' };
  }

  const raw = rawPseudo.trim();

  // Détection explicite immédiate des caractères de script, balises ou symboles de code
  if (/[<>{}\\;=()"'`]|script/i.test(raw)) {
    return { 
      available: false, 
      reason: 'forbidden_chars', 
      message: 'Caractères non autorisés détectés (<, >, {, }, script, etc.) ! Seuls les lettres, chiffres, tirets et espaces sont permis.',
      cleanPseudo: '' 
    };
  }

  const clean = raw.replace(/[\r\n\t]/g, '');

  if (clean.length < 2) {
    return { available: false, reason: 'too_short', message: 'Le nom de pirate doit contenir au moins 2 caractères.', cleanPseudo: clean };
  }
  if (clean.length > 24) {
    return { available: false, reason: 'too_long', message: 'Le nom de pirate ne peut pas dépasser 24 caractères.', cleanPseudo: clean };
  }

  const validRegex = /^[a-zA-Z0-9 _\-àâäéèêëîïôöùûüçÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ.]{2,24}$/;
  if (!validRegex.test(clean)) {
    return { 
      available: false, 
      reason: 'invalid_chars', 
      message: 'Caractères non autorisés ! Utilisez uniquement des lettres, chiffres, tirets et espaces.',
      cleanPseudo: clean 
    };
  }

  if (clean.toLowerCase().startsWith('capitaine test')) {
    return { available: false, reason: 'reserved', message: 'Ce nom de pirate est réservé.', cleanPseudo: clean };
  }

  const sb = getSupabase();
  if (!sb) {
    return { available: true, reason: 'offline', message: 'Nom valide.', cleanPseudo: clean };
  }

  try {
    const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
    const currentStored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';

    // Si le joueur connecté ressaisit son propre nom actuel, il est autorisé
    if (authUser?.displayName && authUser.displayName.trim().toLowerCase() === clean.toLowerCase()) {
      return { available: true, reason: 'self', message: 'C\'est votre nom actuel.', cleanPseudo: clean };
    }
    // Si l'invité ressaisit le nom déjà enregistré sur son propre navigateur
    if (currentStored && currentStored.trim().toLowerCase() === clean.toLowerCase()) {
      return { available: true, reason: 'self', message: 'C\'est votre nom actuel.', cleanPseudo: clean };
    }

    // 1. Tenter la fonction RPC Supabase si disponible
    try {
      const { data: isAvail, error: rpcErr } = await sb.rpc('is_pseudo_available', {
        candidate_pseudo: clean,
        requesting_user_id: authUser?.id || null
      });
      if (!rpcErr && typeof isAvail === 'boolean') {
        if (!isAvail) {
          return {
            available: false,
            reason: 'taken',
            message: 'Ce nom de pirate est déjà utilisé par un autre corsaire !',
            cleanPseudo: clean
          };
        }
        return { available: true, reason: 'ok', message: 'Ce nom de pirate est disponible !', cleanPseudo: clean };
      }
    } catch (e) {}

    // 2. Vérification dans la vue publique (exclut totalement user_id)
    let data = null;
    const { data: pubData, error: pubErr } = await sb
      .from('leaderboard_public')
      .select('id, pseudo, auth_provider, is_verified, is_you')
      .ilike('pseudo', clean)
      .limit(1);

    if (!pubErr && pubData) {
      data = pubData;
    } else {
      const res = await sb
        .from('leaderboard')
        .select('id, pseudo, auth_provider')
        .ilike('pseudo', clean)
        .limit(1);
      data = res.data;
    }

    if (Array.isArray(data) && data.length > 0) {
      const existing = data[0];
      // Si la ligne appartient au compte connecté actuel
      if (existing.is_you === true || (authUser && authUser.id && existing.user_id === authUser.id)) {
        return { available: true, reason: 'self', message: 'C\'est votre nom actuel.', cleanPseudo: clean };
      }

      const isVerified = Boolean(existing.is_verified) || existing.auth_provider === 'discord' || existing.auth_provider === 'google';
      const msg = isVerified
        ? 'Ce nom de pirate appartient déjà à un compte officiel vérifié !'
        : 'Ce nom de pirate est déjà pris par un autre joueur. Choisissez un autre pseudonyme !';

      return { available: false, reason: 'taken', message: msg, cleanPseudo: clean };
    }

    return { available: true, reason: 'ok', message: 'Ce nom de pirate est disponible !', cleanPseudo: clean };
  } catch (err) {
    console.warn('Erreur checkPseudoAvailability:', err);
    return { available: true, reason: 'unknown', message: 'Nom valide.', cleanPseudo: clean };
  }
}
if (typeof window !== 'undefined') {
  window.checkPseudoAvailability = checkPseudoAvailability;
}

/**
 * Enregistre ou met à jour le score d'un joueur dans le classement multijoueur.
 * Garantit qu'aucun invité ne peut usurper ou écraser le score d'un autre joueur !
 */
async function saveSupabaseScore(pseudo, stats) {
  const sb = getSupabase();
  if (!sb || !pseudo) return null;

  try {
    const cleanPseudo = String(pseudo)
      .replace(/<[^>]*>/g, '')
      .replace(/[\r\n\t]/g, '')
      .trim()
      .slice(0, 24);

    if (!cleanPseudo || cleanPseudo.length < 2) return false;

    // Bornage strict des valeurs pour éviter le trucage de score
    const played = Math.max(1, Math.min(Number(stats.played) || 1, 100000));
    const wins = Math.max(0, Math.min(Number(stats.wins) || 0, played));
    const streak = (typeof stats.currentStreak === 'number')
      ? Math.max(0, Math.min(stats.currentStreak, 10000))
      : Math.max(0, Math.min(Number(stats.streak || stats.maxStreak) || 0, 10000));
    const score = wins * 100 + streak * 50;
    const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
    const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';

    const safeAvatar = (authUser?.avatarUrl && /^https?:\/\//i.test(authUser.avatarUrl)) ? authUser.avatarUrl : null;

    const determinedProvider = (authUser && authUser.id)
      ? ((authUser.provider === 'google' || authUser.provider === 'discord')
          ? authUser.provider
          : (safeAvatar?.includes('google') ? 'google' : (safeAvatar?.includes('discord') ? 'discord' : (authUser.provider || 'compte'))))
      : 'guest';

    // 1. CAS UTILISATEUR CONNECTÉ (Discord / Google)
    if (authUser && authUser.id) {
      const { data: existingUserRow } = await sb
        .from('leaderboard')
        .select('id, pseudo, score, victoires, parties, streak')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (existingUserRow) {
        // Mettre à jour sa propre ligne liée à son compte
        const updatePayload = {
          pseudo: cleanPseudo,
          score: Math.max(existingUserRow.score || 0, score),
          parties: Math.max(existingUserRow.parties || 0, played),
          victoires: Math.max(existingUserRow.victoires || 0, wins),
          streak: streak,
          avatar_url: safeAvatar,
          auth_provider: determinedProvider,
          updated_at: new Date().toISOString()
        };
        const { error: updErr } = await sb
          .from('leaderboard')
          .update(updatePayload)
          .eq('id', existingUserRow.id);

        if (!updErr) {
          setStoredPiratePseudo(cleanPseudo);
          return true;
        }
      }
    }

    // 2. VÉRIFICATION D'EXISTENCE DU PSEUDO DANS LE CLASSEMENT
    let existingPseudoRow = null;
    const { data: pubPseudoRow } = await sb
      .from('leaderboard_public')
      .select('id, pseudo, score, victoires, parties, streak, auth_provider, is_verified, is_you')
      .ilike('pseudo', cleanPseudo)
      .maybeSingle();

    if (pubPseudoRow) {
      existingPseudoRow = pubPseudoRow;
    } else {
      const { data: rawPseudoRow } = await sb
        .from('leaderboard')
        .select('id, pseudo, score, victoires, parties, streak, auth_provider')
        .ilike('pseudo', cleanPseudo)
        .maybeSingle();
      existingPseudoRow = rawPseudoRow;
    }

    if (existingPseudoRow) {
      // Si la ligne appartient à un compte vérifié (Google, Discord, ou marqué vérifié)
      const isVerifiedRow = existingPseudoRow.is_verified || existingPseudoRow.auth_provider === 'google' || existingPseudoRow.auth_provider === 'discord';
      if (isVerifiedRow) {
        if (!existingPseudoRow.is_you && (!authUser || !authUser.id)) {
          console.warn('Usurpation d\'un compte vérifié refusée:', cleanPseudo);
          return false;
        }
      } else {
        // Si la ligne appartient à un invité, vérifier que ce navigateur est bien le propriétaire
        if (!authUser && (!stored || stored.trim().toLowerCase() !== cleanPseudo.toLowerCase())) {
          console.warn('Ce pseudo appartient déjà à un autre invité:', cleanPseudo);
          return false;
        }
      }

      // Mise à jour de sa propre ligne existante
      const updatePayload = {
        score: Math.max(existingPseudoRow.score || 0, score),
        parties: Math.max(existingPseudoRow.parties || 0, played),
        victoires: Math.max(existingPseudoRow.victoires || 0, wins),
        streak: streak,
        updated_at: new Date().toISOString()
      };
      if (authUser && authUser.id) {
        updatePayload.user_id = authUser.id;
        updatePayload.avatar_url = safeAvatar;
        updatePayload.auth_provider = determinedProvider;
      }

      const { error: updErr } = await sb
        .from('leaderboard')
        .update(updatePayload)
        .eq('id', existingPseudoRow.id);

      if (!updErr) {
        setStoredPiratePseudo(cleanPseudo);
        return true;
      }
    }

    // 3. NOUVEAU PSEUDO UNIQUE : INSERTION PROPRE
    const insertPayload = {
      pseudo: cleanPseudo,
      score: score,
      parties: played,
      victoires: wins,
      streak: streak,
      updated_at: new Date().toISOString()
    };

    if (authUser && authUser.id) {
      insertPayload.user_id = authUser.id;
      insertPayload.avatar_url = safeAvatar;
      insertPayload.auth_provider = determinedProvider;
    } else {
      insertPayload.auth_provider = 'guest';
    }

    let { error } = await sb.from('leaderboard').insert(insertPayload);
    if (error) {
      if (error.code === '23505') {
        console.warn('Collision pseudo unique:', cleanPseudo);
        return false;
      }
      throw error;
    }

    setStoredPiratePseudo(cleanPseudo);
    return true;
  } catch (err) {
    console.warn('Erreur enregistrement score Supabase:', err);
    return false;
  }
}

/* ============================================================
   AUTHENTIFICATION HYBRIDE & PROFILS (DISCORD / GOOGLE / LOCAL)
   ============================================================ */

const PIRATE_PSEUDO_KEY = 'sotdle_pirate_pseudo';

/**
 * Récupère le pseudo pirate enregistré (en local ou depuis le compte connecté)
 */
function getStoredPiratePseudo() {
  try {
    const local = localStorage.getItem(PIRATE_PSEUDO_KEY);
    if (local && local.trim()) return local.trim();
  } catch (e) {}

  // Vérifier dans les cookies
  try {
    const match = document.cookie.match(new RegExp('(^| )' + encodeURIComponent(PIRATE_PSEUDO_KEY) + '=([^;]+)'));
    if (match) return decodeURIComponent(match[2]).trim();
  } catch (e) {}

  return '';
}

/**
 * Enregistre le pseudo pirate localement (localStorage + cookie)
 */
function setStoredPiratePseudo(pseudo) {
  if (!pseudo) return;
  const clean = pseudo.trim().slice(0, 24);
  try {
    localStorage.setItem(PIRATE_PSEUDO_KEY, clean);
  } catch (e) {}
  try {
    const d = new Date();
    d.setTime(d.getTime() + (365 * 24 * 60 * 60 * 1000));
    document.cookie = `${encodeURIComponent(PIRATE_PSEUDO_KEY)}=${encodeURIComponent(clean)};expires=${d.toUTCString()};path=/;SameSite=Lax`;
  } catch (e) {}
}

/**
 * Détecte de manière exhaustive et fiable le fournisseur d'authentification (google, discord, compte ou guest)
 */
function extractUserProvider(user) {
  if (!user) return 'guest';

  // 1. app_metadata.provider
  const directProvider = (user.app_metadata?.provider || '').toLowerCase();
  if (directProvider === 'google' || directProvider === 'discord') return directProvider;

  // 2. app_metadata.providers (tableau Supabase)
  if (Array.isArray(user.app_metadata?.providers)) {
    if (user.app_metadata.providers.includes('google')) return 'google';
    if (user.app_metadata.providers.includes('discord')) return 'discord';
  }

  // 3. identities (tableau d'identités OAuth)
  if (Array.isArray(user.identities)) {
    for (const ident of user.identities) {
      const p = (ident.provider || '').toLowerCase();
      if (p === 'google' || p === 'discord') return p;
    }
  }

  // 4. Analyse des URLs d'avatar et métadonnées émetteur (iss)
  const meta = user.user_metadata || {};
  const iss = (meta.iss || '').toLowerCase();
  const pic = (meta.avatar_url || meta.picture || '').toLowerCase();

  if (iss.includes('google') || pic.includes('googleusercontent.com') || pic.includes('google')) {
    return 'google';
  }
  if (iss.includes('discord') || pic.includes('discordapp.com') || pic.includes('discord.com') || meta.custom_claims?.global_name) {
    return 'discord';
  }

  // 5. Compte authentifié générique
  if (user.id) {
    if (directProvider && directProvider !== 'email') return directProvider;
    return 'compte';
  }

  return 'guest';
}
if (typeof window !== 'undefined') {
  window.extractUserProvider = extractUserProvider;
}

/**
 * Récupère l'utilisateur connecté actuellement via Supabase Auth
 * Lit instantanément le cache local de session avant de vérifier l'API
 */
async function getSupabaseAuthUser() {
  if (typeof window !== 'undefined' && window.__sotdleAuthUser) {
    return window.__sotdleAuthUser;
  }

  // 1. Lecture synchrone depuis le cache persistant sotdle_auth_user (0ms)
  try {
    const cached = localStorage.getItem('sotdle_auth_user');
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.id && parsed.displayName) {
        if (typeof window !== 'undefined') window.__sotdleAuthUser = parsed;
        return parsed;
      }
    }
  } catch (e) {}

  // 2. Lecture synchrone du jeton Supabase dans localStorage (0ms)
  try {
    const sbKey = 'sb-urmkjycevfgizsfxroky-auth-token';
    let raw = localStorage.getItem(sbKey);
    if (!raw) {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
          raw = localStorage.getItem(k);
          if (raw) break;
        }
      }
    }
    if (raw) {
      const data = JSON.parse(raw);
      const user = data && (data.user || (data.currentSession && data.currentSession.user));
      if (user && user.id) {
        const meta = user.user_metadata || {};
        const displayName = meta.full_name || meta.name || meta.user_name || meta.custom_claims?.global_name || user.email?.split('@')[0] || 'Capitaine';
        const avatarUrl = meta.avatar_url || meta.picture || '';
        const provider = extractUserProvider(user);
        const authUser = {
          id: user.id,
          email: user.email,
          displayName: displayName,
          avatarUrl: avatarUrl,
          provider: provider
        };
        try { localStorage.setItem('sotdle_auth_user', JSON.stringify(authUser)); } catch (e) {}
        if (typeof window !== 'undefined') window.__sotdleAuthUser = authUser;
        return authUser;
      }
    }
  } catch (e) {}

  const sb = getSupabase();
  if (!sb || !sb.auth) return null;

  try {
    const { data: { session } } = await sb.auth.getSession();
    const user = session?.user;
    if (user) {
      const meta = user.user_metadata || {};
      const displayName = meta.full_name || meta.name || meta.user_name || meta.custom_claims?.global_name || user.email?.split('@')[0] || 'Capitaine';
      const avatarUrl = meta.avatar_url || meta.picture || '';
      const provider = extractUserProvider(user);
      const authUser = {
        id: user.id,
        email: user.email,
        displayName: displayName,
        avatarUrl: avatarUrl,
        provider: provider
      };
      try { localStorage.setItem('sotdle_auth_user', JSON.stringify(authUser)); } catch (e) {}
      if (typeof window !== 'undefined') window.__sotdleAuthUser = authUser;
      return authUser;
    }
  } catch (err) {}

  return null;
}

/**
 * Démarre la connexion OAuth avec Discord ou Google
 */
async function signInWithOAuthProvider(provider) {
  const sb = getSupabase();
  if (!sb || !sb.auth) {
    return { error: new Error('Supabase n\'est pas disponible') };
  }

  try {
    let redirectUrl = window.location.origin + window.location.pathname;

    // Les navigateurs et OAuth bloquent les redirections vers file:///
    if (window.location.protocol === 'file:') {
      alert("⚠️ Attention : Discord et Google exigent une adresse web (http:// ou https://). Pour tester en local, utilise Live Server dans VS Code (http://127.0.0.1:5500) ou teste sur ton site hébergé en ligne.");
    }

    const { data, error } = await sb.auth.signInWithOAuth({
      provider: provider,
      options: {
        redirectTo: redirectUrl
      }
    });

    if (error) throw error;
    return { data };
  } catch (err) {
    console.warn(`Erreur de connexion ${provider}:`, err);
    return { error: err };
  }
}

/**
 * Déconnexion Supabase
 */
async function signOutSupabaseUser() {
  if (typeof window !== 'undefined') window.__sotdleAuthUser = null;
  try { localStorage.removeItem('sotdle_auth_user'); } catch (e) {}
  const sb = getSupabase();
  if (!sb || !sb.auth) return;
  try {
    await sb.auth.signOut();
  } catch (e) {
    console.warn('Erreur déconnexion:', e);
  }
}

/**
 * Écoute les connexions pour synchroniser automatiquement le profil dès qu'un utilisateur se connecte via Discord ou Google
 */
function initAuthAutoSync() {
  const sb = getSupabase();
  if (!sb || !sb.auth) return;

  try {
    sb.auth.onAuthStateChange(async (event, session) => {
      // 1. Déconnexion explicite uniquement
      if (event === 'SIGNED_OUT') {
        if (typeof window !== 'undefined') window.__sotdleAuthUser = null;
        try { localStorage.removeItem('sotdle_auth_user'); } catch (e) {}
        refreshProfileBadge();
        if (document.getElementById('modal-guest-section') || document.getElementById('modal-connected-row')) {
          setupResultPirateCard(null, 'modal');
        }
        return;
      }

      // 2. Connexion, session initiale restaurée ou mise à jour
      if (session && session.user && (event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION' || event === 'TOKEN_REFRESHED')) {
        const authUser = await getSupabaseAuthUser();
        if (authUser) {
          if (typeof window !== 'undefined') window.__sotdleAuthUser = authUser;
          try { localStorage.setItem('sotdle_auth_user', JSON.stringify(authUser)); } catch (e) {}
          try {
            const raw = localStorage.getItem('sotdle_player_stats');
            const stats = raw ? JSON.parse(raw) : { played: 0, wins: 0, maxStreak: 0 };
            await saveSupabaseScore(authUser.displayName, stats);
          } catch (e) {}

          refreshProfileBadge();

          // Si le modal de victoire est affiché, le synchroniser immédiatement avec l'état connecté
          if (document.getElementById('modal-guest-section') || document.getElementById('modal-connected-row')) {
            setupResultPirateCard(null, 'modal');
          }
        }
      }
    });
  } catch (e) {
    console.warn('Erreur écoute auth:', e);
  }
}



// ==========================================================
// GESTION UNIFIÉE DU BADGE NAV ET DU PROFIL PIRATE
// ==========================================================

/**
 * Met à jour le badge de la barre de navigation sur toutes les pages
 */
async function refreshProfileBadge() {
  const badge = document.getElementById('nav-auth-badge');
  const badgeText = document.getElementById('nav-auth-text');
  const badgeIcon = document.getElementById('nav-auth-icon');
  const mBadge = document.getElementById('mnav-auth-badge');
  const mBadgeText = document.getElementById('mnav-auth-text');

  const authUser = await getSupabaseAuthUser();
  if (authUser) {
    const name = authUser.displayName;
    if (badgeText) badgeText.textContent = name;
    if (mBadgeText) mBadgeText.textContent = name;
    if (badge) {
      badge.classList.add('is-connected');
      badge.title = `Connecté : ${name}`;
    }
    if (mBadge) mBadge.classList.add('is-connected');

    if (badgeIcon) {
      if (authUser.avatarUrl && /^https?:\/\//i.test(authUser.avatarUrl)) {
        badgeIcon.innerHTML = `<img src="${escapeHtml(authUser.avatarUrl)}" class="nav-avatar-img" alt="${escapeHtml(name)}" />`;
      } else {
        badgeIcon.textContent = '⚓';
      }
    }

    // Synchronisation automatique dans le leaderboard Supabase pour le compte connecté
    try {
      const raw = localStorage.getItem('sotdle_player_stats');
      const stats = raw ? JSON.parse(raw) : { played: 0, wins: 0, maxStreak: 0 };
      if (typeof saveSupabaseScore === 'function') {
        saveSupabaseScore(authUser.displayName, stats);
      }
      const youRow = document.getElementById('lb-row-you');
      if (youRow) {
        const nameCell = youRow.querySelector('.lb-name');
        if (nameCell) nameCell.innerHTML = `👤 ${escapeHtml(authUser.displayName)} <span style="font-size:0.85em;">${authUser.provider === 'discord' ? '🎮' : '🌐'}</span>`;
      }
    } catch (e) {}

    return;
  }

  // Non connecté
  if (badge) {
    badge.classList.remove('is-connected');
    badge.title = "Mon Profil Pirate & Sauvegarde";
  }
  if (mBadge) mBadge.classList.remove('is-connected');
  if (badgeIcon) badgeIcon.textContent = '🏴‍☠️';

  const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
  const defaultLabel = typeof t === 'function' ? t('nav_profile') : 'Mon Profil';
  if (stored) {
    if (badgeText) badgeText.textContent = stored;
    if (mBadgeText) mBadgeText.textContent = stored;
  } else {
    if (badgeText) badgeText.textContent = defaultLabel;
    if (mBadgeText) mBadgeText.textContent = typeof t === 'function' ? t('nav_profile') : 'Mon Profil Pirate';
  }
}

// ==========================================================
// JOURNAL DE BORD : HISTORIQUE DES PARTIES JOUÉES
// ==========================================================

const GAMES_HISTORY_KEY = 'sotdle_games_history';

/**
 * Récupère la liste de toutes les parties jouées, avec rétro-remplissage automatique des parties déjà gagnées
 */
function getGameHistory() {
  let list = [];
  try {
    const raw = localStorage.getItem(GAMES_HISTORY_KEY);
    if (raw) list = JSON.parse(raw);
    if (!Array.isArray(list)) list = [];
  } catch (e) {
    list = [];
  }

  let backfilled = false;

  // 1. Rétro-remplissage depuis Mode Classique (sotdle_classic)
  try {
    const classicRaw = localStorage.getItem('sotdle_classic');
    if (classicRaw) {
      const cGame = JSON.parse(classicRaw);
      if (cGame && cGame.won && Array.isArray(cGame.guesses) && cGame.guesses.length > 0) {
        const cDate = cGame.date || (typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0]);
        const exists = list.some(item => item.mode === 'classic' && item.date === cDate);
        if (!exists) {
          const lastGuess = cGame.guesses[cGame.guesses.length - 1];
          const charName = lastGuess.name || 'Pirate Secret';
          let charImage = lastGuess.image || '';
          let charSub = 'Pirate de Sea of Thieves';
          if (typeof CHARACTERS !== 'undefined' && Array.isArray(CHARACTERS)) {
            const found = CHARACTERS.find(c => c.name === charName || c.nameFr === charName || c.id === lastGuess.id);
            if (found) {
              charImage = found.image || charImage;
              charSub = `${found.role || ''} • ${found.faction || ''}`.replace(/^ • | • $/g, '');
            }
          }
          list.push({
            id: `classic_${cDate}`,
            mode: 'classic',
            date: cDate,
            name: lastGuess.nameFr || charName,
            englishName: lastGuess.name || charName,
            image: charImage,
            sub: charSub,
            attempts: cGame.guesses.length,
            won: true,
            timestamp: new Date(cDate).getTime() || Date.now()
          });
          backfilled = true;
        }
      }
    }
  } catch (e) {}

  // 2. Rétro-remplissage depuis Mode Silhouette (sotdle_silhouette_game_*)
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('sotdle_silhouette_game_')) {
        const sRaw = localStorage.getItem(key);
        if (sRaw) {
          const sGame = JSON.parse(sRaw);
          if (sGame && sGame.won) {
            const sDate = sGame.date || key.replace('sotdle_silhouette_game_', '');
            const exists = list.some(item => item.mode === 'silhouette' && item.date === sDate);
            if (!exists) {
              const target = sGame.target || {};
              list.push({
                id: `silhouette_${sDate}`,
                mode: 'silhouette',
                date: sDate,
                name: target.name || 'Trésor',
                englishName: target.englishName || target.name || 'Treasure',
                image: target.image || '',
                sub: `${target.category || ''} • ${target.company || ''}`.replace(/^ • | • $/g, ''),
                attempts: Array.isArray(sGame.guesses) ? sGame.guesses.length : 1,
                won: true,
                timestamp: new Date(sDate).getTime() || Date.now()
              });
              backfilled = true;
            }
          }
        }
      }
    }
  } catch (e) {}

  list.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));

  if (backfilled) {
    try {
      localStorage.setItem(GAMES_HISTORY_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  return list;
}

/**
 * Enregistre une partie dans le journal de bord
 */
function recordGameHistory(entry) {
  if (!entry || !entry.mode) return;
  try {
    const list = getGameHistory();
    const date = entry.date || (typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0]);
    const id = entry.id || `${entry.mode}_${date}`;

    const existingIdx = list.findIndex(item => item.id === id || (item.mode === entry.mode && item.date === date));
    const newEntry = {
      id: id,
      mode: entry.mode,
      date: date,
      name: entry.name || 'Défi',
      englishName: entry.englishName || entry.name || 'Challenge',
      image: entry.image || '',
      sub: entry.sub || '',
      attempts: entry.attempts || 1,
      won: entry.won !== false,
      timestamp: Date.now()
    };

    if (existingIdx >= 0) {
      list[existingIdx] = { ...list[existingIdx], ...newEntry };
    } else {
      list.unshift(newEntry);
    }

    const trimmed = list.slice(0, 60);
    localStorage.setItem(GAMES_HISTORY_KEY, JSON.stringify(trimmed));
  } catch (e) {
    console.warn('Erreur recordGameHistory:', e);
  }
}

// ==========================================================
// RENDU DU CONTENU DE LA MODALE PROFIL (STATS & HISTORIQUE)
// ==========================================================

function initProfileTabs() {
  const tabStatsBtn = document.getElementById('ptab-btn-stats');
  const tabHistoryBtn = document.getElementById('ptab-btn-history');
  const paneStats = document.getElementById('ptab-pane-stats');
  const paneHistory = document.getElementById('ptab-pane-history');

  if (!tabStatsBtn || !tabHistoryBtn || !paneStats || !paneHistory) return;

  tabStatsBtn.onclick = () => {
    tabStatsBtn.classList.add('active');
    tabStatsBtn.setAttribute('aria-selected', 'true');
    tabHistoryBtn.classList.remove('active');
    tabHistoryBtn.setAttribute('aria-selected', 'false');
    paneStats.style.display = 'block';
    paneHistory.style.display = 'none';
  };

  tabHistoryBtn.onclick = () => {
    tabHistoryBtn.classList.add('active');
    tabHistoryBtn.setAttribute('aria-selected', 'true');
    tabStatsBtn.classList.remove('active');
    tabStatsBtn.setAttribute('aria-selected', 'false');
    paneStats.style.display = 'none';
    paneHistory.style.display = 'block';
  };
}

async function renderProfileModalContent() {
  const overlay = document.getElementById('profile-overlay');
  if (!overlay) return;

  const authUser = await getSupabaseAuthUser();
  const inputRow = document.getElementById('profile-pseudo-row');
  const connRow = document.getElementById('profile-connected-row');
  const guestSec = document.getElementById('profile-guest-section');
  const authOpt = document.getElementById('profile-auth-optional');
  const pseudoInput = document.getElementById('profile-pseudo-input');
  const statusEl = document.getElementById('profile-modal-status');

  // 1. STATISTIQUES DU MODE CLASSIQUE
  let classic = { played: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  try {
    const raw = localStorage.getItem('sotdle_player_stats');
    if (raw) classic = JSON.parse(raw);
  } catch (e) {}

  const cPlayed = document.getElementById('classic-stat-played');
  const cWins = document.getElementById('classic-stat-wins');
  const cWinrate = document.getElementById('classic-stat-winrate');
  const cStreak = document.getElementById('classic-stat-streak');
  const cMaxstreak = document.getElementById('classic-stat-maxstreak');

  const cRate = (classic.played > 0) ? Math.round(((classic.wins || 0) / classic.played) * 100) : 0;
  if (cPlayed) cPlayed.textContent = (classic.played || 0).toLocaleString('fr-FR');
  if (cWins) cWins.textContent = (classic.wins || 0).toLocaleString('fr-FR');
  if (cWinrate) cWinrate.textContent = `${cRate}%`;
  if (cStreak) cStreak.textContent = (classic.currentStreak || 0).toLocaleString('fr-FR');
  if (cMaxstreak) cMaxstreak.textContent = (classic.maxStreak || 0).toLocaleString('fr-FR');

  // 2. STATISTIQUES DU MODE SILHOUETTE
  let silhouette = { played: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  try {
    const raw = localStorage.getItem('sotdle_silhouette_stats');
    if (raw) silhouette = JSON.parse(raw);
  } catch (e) {}

  const sPlayed = document.getElementById('silhouette-stat-played');
  const sWins = document.getElementById('silhouette-stat-wins');
  const sWinrate = document.getElementById('silhouette-stat-winrate');
  const sStreak = document.getElementById('silhouette-stat-streak');
  const sMaxstreak = document.getElementById('silhouette-stat-maxstreak');

  const sRate = (silhouette.played > 0) ? Math.round(((silhouette.wins || 0) / silhouette.played) * 100) : 0;
  if (sPlayed) sPlayed.textContent = (silhouette.played || 0).toLocaleString('fr-FR');
  if (sWins) sWins.textContent = (silhouette.wins || 0).toLocaleString('fr-FR');
  if (sWinrate) sWinrate.textContent = `${sRate}%`;
  if (sStreak) sStreak.textContent = (silhouette.currentStreak || 0).toLocaleString('fr-FR');
  if (sMaxstreak) sMaxstreak.textContent = (silhouette.maxStreak || 0).toLocaleString('fr-FR');

  // 3. STATISTIQUES TOTAL FLOTTE (TOUS MODES)
  const totalPlayed = (classic.played || 0) + (silhouette.played || 0);
  const totalWins = (classic.wins || 0) + (silhouette.wins || 0);
  const totalRate = totalPlayed > 0 ? Math.round((totalWins / totalPlayed) * 100) : 0;
  const bestStreak = Math.max(classic.maxStreak || 0, silhouette.maxStreak || 0);

  const fPlayed = document.getElementById('fleet-stat-played');
  const fWins = document.getElementById('fleet-stat-wins');
  const fWinrate = document.getElementById('fleet-stat-winrate');
  const fStreak = document.getElementById('fleet-stat-streak');

  if (fPlayed) fPlayed.textContent = totalPlayed.toLocaleString('fr-FR');
  if (fWins) fWins.textContent = totalWins.toLocaleString('fr-FR');
  if (fWinrate) fWinrate.textContent = `${totalRate}%`;
  if (fStreak) fStreak.textContent = bestStreak.toLocaleString('fr-FR');

  // Rétrocompatibilité avec les éléments d'anciennes versions
  const pStreak = document.getElementById('profile-stat-streak');
  const pPlayed = document.getElementById('profile-stat-played');
  const pWins = document.getElementById('profile-stat-wins');
  const pMaxStreak = document.getElementById('profile-stat-maxstreak');
  if (pStreak) pStreak.textContent = (classic.currentStreak || 0).toLocaleString('fr-FR');
  if (pPlayed) pPlayed.textContent = (classic.played || 0).toLocaleString('fr-FR');
  if (pWins) pWins.textContent = `${cRate}%`;
  if (pMaxStreak) pMaxStreak.textContent = (classic.maxStreak || 0).toLocaleString('fr-FR');

  // 4. ÉTAT AUTHENTIFICATION / PSEUDO
  if (authUser) {
    if (guestSec) guestSec.style.display = 'none';
    if (inputRow) inputRow.style.display = 'none';
    if (authOpt) authOpt.style.display = 'none';
    if (connRow) {
      connRow.style.display = 'flex';
      const nameEl = document.getElementById('profile-user-name');
      const avEl = document.getElementById('profile-user-avatar');
      if (nameEl) nameEl.textContent = authUser.displayName;
      if (avEl) {
        if (authUser.avatarUrl) {
          avEl.src = authUser.avatarUrl;
          avEl.style.display = 'block';
        } else {
          avEl.style.display = 'none';
        }
      }
    }
  } else {
    if (guestSec) guestSec.style.display = 'block';
    if (inputRow) inputRow.style.display = 'flex';
    if (authOpt) authOpt.style.display = 'block';
    if (connRow) connRow.style.display = 'none';
    const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
    if (pseudoInput) pseudoInput.value = stored;
    if (statusEl) {
      statusEl.textContent = stored 
        ? `Nom actuel : "${stored}". Tu peux le modifier librement !`
        : 'Ce nom sera affiché publiquement au Panthéon des pirates.';
    }
  }

  // 5. RENDU DU JOURNAL DE BORD (HISTORIQUE)
  renderHistoryTab();
}

function renderHistoryTab() {
  const historyList = document.getElementById('profile-history-list');
  const historyCountBadge = document.getElementById('profile-history-count');
  const history = getGameHistory();

  if (historyCountBadge) {
    historyCountBadge.textContent = history.length;
  }

  if (!historyList) return;

  if (history.length === 0) {
    historyList.innerHTML = `
      <div class="profile-history-empty" style="text-align:center; padding: 1.5rem 0.5rem; color: var(--text-dim); font-size: 0.82rem; line-height: 1.5;">
        <div style="font-size: 2rem; margin-bottom: 0.4rem;">📜</div>
        <p data-i18n="history_empty">${typeof t === 'function' ? t('history_empty') : "Aucune partie enregistrée dans le journal de bord pour l'instant.<br/>Lancez une partie pour inscrire votre légende !"}</p>
      </div>
    `;
    return;
  }

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const todayStr = typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0];

  historyList.innerHTML = history.map(item => {
    const isClassic = item.mode === 'classic';
    const modeBadgeClass = isClassic ? 'mode-classic' : 'mode-silhouette';
    const modeIcon = isClassic ? '<img src="images/icons/mode_classic.svg" class="history-mode-icon" alt="" />' : '<img src="images/icons/mode_silhouette.svg" class="history-mode-icon" alt="" />';
    const modeLabel = isClassic ? `${modeIcon} Classique` : `${modeIcon} Silhouette`;

    let dateLabel = item.date;
    if (item.date === todayStr) {
      dateLabel = isFr ? "Aujourd'hui" : "Today";
    } else if (item.date) {
      const parts = item.date.split('-');
      if (parts.length === 3) {
        dateLabel = isFr ? `${parts[2]}/${parts[1]}/${parts[0]}` : `${parts[1]}/${parts[2]}/${parts[0]}`;
      }
    }

    const name = isFr ? (item.name || item.englishName) : (item.englishName || item.name);
    const triesText = item.attempts === 1 
      ? (isFr ? '1 essai' : '1 try') 
      : `${item.attempts} ${isFr ? 'essais' : 'tries'}`;

    return `
      <div class="profile-history-item">
        <div class="profile-history-avatar">
          ${item.image ? `<img src="${item.image}" alt="${name}" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='inline';">` : ''}
          <span style="${item.image ? 'display:none;' : ''}; font-size:1.15rem;">${modeIcon}</span>
        </div>
        <div class="profile-history-main">
          <div class="profile-history-top">
            <span class="profile-mode-badge ${modeBadgeClass}">${modeLabel}</span>
            <span class="profile-history-date">${dateLabel}</span>
          </div>
          <div class="profile-history-name" title="${name}">${name}</div>
          ${item.sub ? `<div class="profile-history-sub">${item.sub}</div>` : ''}
        </div>
        <div class="profile-history-meta">
          <span class="profile-history-tries">🎯 ${triesText}</span>
          <span class="profile-history-status status-${item.won ? 'win' : 'loss'}">
            ${item.won ? (isFr ? '✓ Trouvé' : '✓ Solved') : (isFr ? '✗ Manqué' : '✗ Missed')}
          </span>
        </div>
      </div>
    `;
  }).join('');
}

/**
 * Initialise le comportement de la modale Profil sur toutes les pages
 */
function initUnifiedProfileModal() {
  const overlay = document.getElementById('profile-overlay');
  const openBtn = document.getElementById('nav-auth-badge');
  const mOpenBtn = document.getElementById('mnav-auth-badge');
  const closeBtn = document.getElementById('profile-corner-close');
  if (!overlay) return;

  if (overlay.dataset.initialized === 'true') return;
  overlay.dataset.initialized = 'true';

  initProfileTabs();

  const openModal = async () => {
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    await renderProfileModalContent();
  };

  const closeModal = () => {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
  };

  openBtn?.addEventListener('click', openModal);
  mOpenBtn?.addEventListener('click', () => {
    const mNav = document.getElementById('mobile-nav');
    if (mNav) mNav.classList.remove('open');
    openModal();
  });

  closeBtn?.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Valider pseudo invité avec vérification d'unicité
  const saveBtn = document.getElementById('profile-save-pseudo-btn');
  const pseudoInput = document.getElementById('profile-pseudo-input');

  // Conteneur de retour visuel sur la disponibilité du nom
  let feedbackEl = document.getElementById('profile-pseudo-feedback');
  if (!feedbackEl && pseudoInput?.parentNode) {
    feedbackEl = document.createElement('div');
    feedbackEl.id = 'profile-pseudo-feedback';
    feedbackEl.style.cssText = 'display:none;font-size:0.83rem;margin-top:6px;line-height:1.3;font-weight:600;transition:all 0.2s ease;';
    pseudoInput.parentNode.after(feedbackEl);
  }

  // Écouteur en temps réel avec debounce
  let debounceTimer = null;
  pseudoInput?.addEventListener('input', () => {
    clearTimeout(debounceTimer);
    const val = pseudoInput.value.trim();
    if (!val) {
      if (feedbackEl) feedbackEl.style.display = 'none';
      pseudoInput.style.borderColor = '';
      return;
    }

    // Détection instantanée (0ms) des mauvais caractères pour avertissement immédiat
    if (/[<>{}\\;=()"'`]|script/i.test(val)) {
      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.color = '#ef4444';
        feedbackEl.textContent = '❌ Caractères non autorisés (<, >, {, }, script...) ! Lettres et chiffres uniquement.';
      }
      pseudoInput.style.borderColor = '#ef4444';
      return;
    }

    if (feedbackEl) {
      feedbackEl.style.display = 'block';
      feedbackEl.style.color = '#f59e0b';
      feedbackEl.textContent = '⏳ Vérification de la disponibilité...';
    }
    pseudoInput.style.borderColor = '#f59e0b';

    debounceTimer = setTimeout(async () => {
      const check = await checkPseudoAvailability(val);
      if (!feedbackEl) return;
      feedbackEl.style.display = 'block';
      if (check.available) {
        feedbackEl.style.color = '#10b981';
        feedbackEl.textContent = `✔️ ${check.message || 'Ce nom de pirate est disponible !'}`;
        pseudoInput.style.borderColor = '#10b981';
      } else {
        feedbackEl.style.color = '#ef4444';
        feedbackEl.textContent = `❌ ${check.message}`;
        pseudoInput.style.borderColor = '#ef4444';
      }
    }, 350);
  });

  const handleSave = async () => {
    if (!pseudoInput) return;
    const val = pseudoInput.value.trim();
    if (val.length < 2) {
      if (typeof showToast === 'function') {
        showToast('Le nom de pirate doit contenir au moins 2 caractères.', 'error');
      }
      return;
    }
    if (val.length > 24) {
      if (typeof showToast === 'function') {
        showToast('Le nom de pirate ne peut pas dépasser 24 caractères.', 'error');
      }
      return;
    }

    if (saveBtn) {
      saveBtn.disabled = true;
      saveBtn.textContent = 'Vérification...';
    }

    const check = await checkPseudoAvailability(val);
    if (!check.available) {
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Valider';
      }
      if (feedbackEl) {
        feedbackEl.style.display = 'block';
        feedbackEl.style.color = '#ef4444';
        feedbackEl.textContent = `❌ ${check.message}`;
      }
      if (typeof showToast === 'function') {
        showToast(check.message, 'error');
      }
      pseudoInput.focus();
      return;
    }

    const finalPseudo = check.cleanPseudo || val;

    if (typeof setStoredPiratePseudo === 'function') {
      setStoredPiratePseudo(finalPseudo);
    }
    try {
      const raw = localStorage.getItem('sotdle_player_stats');
      const stats = raw ? JSON.parse(raw) : { played: 0, wins: 0, maxStreak: 0 };
      if (typeof saveSupabaseScore === 'function') {
        await saveSupabaseScore(finalPseudo, stats);
      }
    } catch (e) {}

    refreshProfileBadge();
    if (saveBtn) {
      saveBtn.disabled = false;
      saveBtn.textContent = 'Valider';
    }
    if (typeof showToast === 'function') {
      showToast(`Nom de pirate enregistré : ${finalPseudo} 🏴‍☠️`, 'success');
    }

    const youRow = document.getElementById('lb-row-you');
    if (youRow) {
      const nameCell = youRow.querySelector('.lb-name');
      if (nameCell) nameCell.textContent = `👤 ${finalPseudo}`;
    }

    closeModal();
  };

  saveBtn?.addEventListener('click', handleSave);
  pseudoInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSave();
  });

  // Déconnexion
  document.getElementById('profile-btn-signout')?.addEventListener('click', async () => {
    if (typeof signOutSupabaseUser === 'function') {
      await signOutSupabaseUser();
      if (typeof showToast === 'function') {
        showToast('Tu as été déconnecté.', 'info');
      }
      refreshProfileBadge();
      renderProfileModalContent();
    }
  });

  // OAuth Discord & Google
  const handleOAuth = async (provider) => {
    if (typeof signInWithOAuthProvider === 'function') {
      const res = await signInWithOAuthProvider(provider);
      if (res && res.error) {
        if (typeof showToast === 'function') {
          showToast(`La connexion ${provider} nécessite l'activation du provider dans Supabase !`, 'error');
        }
      }
    }
  };

  document.getElementById('profile-oauth-discord')?.addEventListener('click', () => handleOAuth('discord'));
  document.getElementById('profile-oauth-google')?.addEventListener('click', () => handleOAuth('google'));
}

// ==========================================================
// NAVIGATION & PROGRESSION STYLE LOLDLE
// ==========================================================

/**
 * Calcul universel et deterministe de la date du jour (fuseau Europe / UTC+2 Sea of Thieves)
 */
function getTodayString() {
  const utc2 = new Date(Date.now() + 2 * 3600000);
  const y = utc2.getUTCFullYear();
  const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
if (typeof window !== 'undefined') {
  window.getTodayString = getTodayString;
}

function isClassicSolvedToday() {
  try {
    const today = getTodayString();
    if (localStorage.getItem(`sotdle_finished_classic_${today}`) === 'true') return true;
    if (localStorage.getItem(`sotdle_won_${today}`) === 'true') return true;
    const raw = localStorage.getItem('sotdle_classic');
    if (raw) {
      const data = JSON.parse(raw);
      return Boolean(data && (data.won || data.gameOver) && (data.date === today || !data.date));
    }
  } catch (e) {}
  return false;
}

function isSilhouetteNormalSolvedToday() {
  try {
    const today = getTodayString();
    if (localStorage.getItem(`sotdle_finished_silhouette_normal_${today}`) === 'true') return true;
    if (localStorage.getItem(`sotdle_won_silhouette_normal_${today}`) === 'true') return true;
    const rawNormal = localStorage.getItem(`sotdle_silhouette_normal_${today}`);
    if (rawNormal) {
      const data = JSON.parse(rawNormal);
      if (data && (data.won || data.gameOver)) return true;
    }
    const rawLegacy = localStorage.getItem(`sotdle_silhouette_game_${today}`);
    if (rawLegacy) {
      const data = JSON.parse(rawLegacy);
      if (data && (data.won || data.gameOver) && (data.difficulty === 'easy' || data.difficulty === 'normal' || !data.difficulty)) return true;
    }
  } catch (e) {}
  return false;
}

function isSilhouetteHardSolvedToday() {
  try {
    const today = getTodayString();
    if (localStorage.getItem(`sotdle_finished_silhouette_hard_${today}`) === 'true') return true;
    if (localStorage.getItem(`sotdle_won_silhouette_hard_${today}`) === 'true') return true;
    const rawHard = localStorage.getItem(`sotdle_silhouette_hard_${today}`);
    if (rawHard) {
      const data = JSON.parse(rawHard);
      if (data && (data.won || data.gameOver)) return true;
    }
    const rawLegacy = localStorage.getItem(`sotdle_silhouette_game_${today}`);
    if (rawLegacy) {
      const data = JSON.parse(rawLegacy);
      if (data && (data.won || data.gameOver) && data.difficulty === 'hard') return true;
    }
  } catch (e) {}
  return false;
}

function isSilhouetteSolvedToday() {
  // Les deux modes (Normal et Difficile) doivent etre termines pour considerer Silhouette complete a 100%
  return isSilhouetteNormalSolvedToday() && isSilhouetteHardSolvedToday();
}

function isSilhouetteAnySolvedToday() {
  return isSilhouetteNormalSolvedToday() || isSilhouetteHardSolvedToday();
}

function isSailsNormalSolvedToday() {
  try {
    const today = getTodayString();
    if (localStorage.getItem(`sotdle_finished_sails_normal_${today}`) === 'true') return true;
    if (localStorage.getItem(`sotdle_won_sails_normal_${today}`) === 'true') return true;
    const rawNormal = localStorage.getItem(`sotdle_sails_game_normal_${today}`);
    if (rawNormal) {
      const data = JSON.parse(rawNormal);
      if (data && (data.won || data.gameOver)) return true;
    }
    const rawLegacy = localStorage.getItem(`sotdle_sails_game_${today}`);
    if (rawLegacy) {
      const data = JSON.parse(rawLegacy);
      if (data && (data.won || data.gameOver)) return true;
    }
  } catch (e) {}
  return false;
}

function isSailsHardSolvedToday() {
  try {
    const today = getTodayString();
    if (localStorage.getItem(`sotdle_finished_sails_hard_${today}`) === 'true') return true;
    if (localStorage.getItem(`sotdle_won_sails_hard_${today}`) === 'true') return true;
    const rawHard = localStorage.getItem(`sotdle_sails_game_hard_${today}`);
    if (rawHard) {
      const data = JSON.parse(rawHard);
      if (data && (data.won || data.gameOver)) return true;
    }
  } catch (e) {}
  return false;
}

function isSailsSolvedToday() {
  // Les deux modes (Normal et Difficile) doivent etre termines pour considerer Voiles complete a 100%
  return isSailsNormalSolvedToday() && isSailsHardSolvedToday();
}

function isSailsAnySolvedToday() {
  return isSailsNormalSolvedToday() || isSailsHardSolvedToday();
}

function isShantySolvedToday() {
  try {
    const today = getTodayString();
    if (localStorage.getItem(`sotdle_finished_shanty_${today}`) === 'true') return true;
    if (localStorage.getItem(`sotdle_won_shanty_${today}`) === 'true') return true;
    const raw = localStorage.getItem(`sotdle_shanty_game_${today}`);
    if (raw) {
      const data = JSON.parse(raw);
      if (data && (data.won || data.gameOver)) return true;
    }
  } catch (e) {}
  return false;
}
if (typeof window !== 'undefined') {
  window.isShantySolvedToday = isShantySolvedToday;
}

/**
 * Calcul universel du numéro d'édition (#1, #2, ...) basé sur la date de lancement de Sotdle
 */
function getSotdleNumber(offsetDays = 0) {
  const utc2 = new Date(Date.now() + 2 * 3600000 + offsetDays * 86400000);
  const epochDays = Math.floor(Date.UTC(utc2.getUTCFullYear(), utc2.getUTCMonth(), utc2.getUTCDate()) / 86400000);
  const LAUNCH_EPOCH_DAYS = 20744;
  return Math.max(epochDays - LAUNCH_EPOCH_DAYS, 1);
}
if (typeof window !== 'undefined' && !window.getSotdleNumber) {
  window.getSotdleNumber = getSotdleNumber;
}

function getDailyModesStatus() {
  const classic = isClassicSolvedToday();
  const silhNormal = isSilhouetteNormalSolvedToday();
  const silhHard = isSilhouetteHardSolvedToday();
  const silhCount = (silhNormal ? 1 : 0) + (silhHard ? 1 : 0);
  const silhouette = silhNormal && silhHard;
  const sailsNormal = isSailsNormalSolvedToday();
  const sailsHard = isSailsHardSolvedToday();
  const sailsCount = (sailsNormal ? 1 : 0) + (sailsHard ? 1 : 0);
  const sails = sailsNormal && sailsHard;
  const shanty = isShantySolvedToday();

  const classicDone = classic ? 1 : 0;
  const silhDone = silhouette ? 1 : 0;
  const sailsDone = sails ? 1 : 0;
  const shantyDone = shanty ? 1 : 0;
  const completedCount = classicDone + silhDone + sailsDone + shantyDone;

  return {
    classic,
    silhNormal,
    silhHard,
    silhouette,
    silhCount,
    sailsNormal,
    sailsHard,
    sails,
    sailsCount,
    shanty,
    completedCount,
    totalCount: 4 // 4 modes de jeu quotidiens : Classique, Silhouette, Voiles, Shanty
  };
}

/**
 * Met à jour dynamiquement la barre de sélection des modes (style LoLdle)
 * Gestion stricte : Vert si 2/2 réussis, Orange si 1/2 réussi, Masqué si 0/2
 */
function updateLoldleModesBar() {
  const status = getDailyModesStatus();
  const currentPath = window.location.pathname.toLowerCase();
  const isClassicPage = currentPath.includes('classic.html');
  const isSilhouettePage = currentPath.includes('silhouette.html');
  const isSailsPage = currentPath.includes('sails.html');
  const isShantyPage = currentPath.includes('shanty.html');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  // 1. Bouton / Pillule Mode Classique (1 seul mode)
  const pillClassic = document.getElementById('mpill-classic');
  const checkClassic = document.getElementById('mcheck-classic');
  if (pillClassic) {
    pillClassic.classList.toggle('active', isClassicPage);
    pillClassic.classList.toggle('is-completed', Boolean(status.classic));
    pillClassic.classList.remove('is-partial');
    const iconImg = pillClassic.querySelector('.mode-pill-img');
    if (iconImg) {
      iconImg.src = isClassicPage ? 'images/icons/mode_classic_active.svg' : 'images/icons/mode_classic.svg';
    }
  }
  if (checkClassic) {
    if (status.classic) {
      checkClassic.style.display = 'inline-flex';
      checkClassic.classList.add('check-completed');
      checkClassic.classList.remove('check-partial');
      checkClassic.title = isFr ? "Défi Classique complété aujourd'hui" : "Classic daily completed today";
    } else {
      checkClassic.style.display = 'none';
      checkClassic.classList.remove('check-completed', 'check-partial');
    }
  }

  // 2. Bouton / Pillule Mode Silhouette (2 jeux en 1 : Normal & Difficile)
  const pillSilhouette = document.getElementById('mpill-silhouette');
  const checkSilhouette = document.getElementById('mcheck-silhouette');
  if (pillSilhouette) {
    pillSilhouette.classList.toggle('active', isSilhouettePage);
    pillSilhouette.classList.toggle('is-completed', Boolean(status.silhCount === 2));
    pillSilhouette.classList.toggle('is-partial', Boolean(status.silhCount === 1));
    const iconImg = pillSilhouette.querySelector('.mode-pill-img');
    if (iconImg) {
      iconImg.src = isSilhouettePage ? 'images/icons/mode_silhouette_active.svg' : 'images/icons/mode_silhouette.svg';
    }
  }
  if (checkSilhouette) {
    if (status.silhCount === 2) {
      // Les 2 sont finis : COCHE VERTE
      checkSilhouette.style.display = 'inline-flex';
      checkSilhouette.classList.add('check-completed');
      checkSilhouette.classList.remove('check-partial');
      checkSilhouette.title = isFr ? "Défi Silhouette complété aujourd'hui (2/2)" : "Silhouette daily completed (2/2)";
    } else if (status.silhCount === 1) {
      // 1 seul sur 2 est fini : COCHE ORANGE
      checkSilhouette.style.display = 'inline-flex';
      checkSilhouette.classList.add('check-partial');
      checkSilhouette.classList.remove('check-completed');
      const whichDone = status.silhHard ? (isFr ? 'Difficile' : 'Hard') : (isFr ? 'Normal' : 'Normal');
      checkSilhouette.title = isFr ? `1/2 défi Silhouette complété (${whichDone})` : `1/2 Silhouette completed (${whichDone})`;
    } else {
      // Aucun fini : masqué
      checkSilhouette.style.display = 'none';
      checkSilhouette.classList.remove('check-completed', 'check-partial');
    }
  }

  // 3. Bouton / Pillule Mode Voiles (2 jeux en 1 : Normal & Difficile)
  const pillSails = document.getElementById('mpill-sails');
  const checkSails = document.getElementById('mcheck-sails');
  if (pillSails) {
    pillSails.classList.toggle('active', isSailsPage);
    pillSails.classList.toggle('is-completed', Boolean(status.sailsCount === 2));
    pillSails.classList.toggle('is-partial', Boolean(status.sailsCount === 1));
    const iconImg = pillSails.querySelector('.mode-pill-img');
    if (iconImg) {
      iconImg.src = isSailsPage ? 'images/icons/mode_sails_active.svg' : 'images/icons/mode_sails.svg';
    }
  }
  if (checkSails) {
    if (status.sailsCount === 2) {
      // Les 2 sont finis : COCHE VERTE
      checkSails.style.display = 'inline-flex';
      checkSails.classList.add('check-completed');
      checkSails.classList.remove('check-partial');
      checkSails.title = isFr ? "Défi Voiles complété aujourd'hui (2/2)" : "Sails daily completed (2/2)";
    } else if (status.sailsCount === 1) {
      // 1 seul sur 2 est fini : COCHE ORANGE
      checkSails.style.display = 'inline-flex';
      checkSails.classList.add('check-partial');
      checkSails.classList.remove('check-completed');
      const whichDone = status.sailsHard ? (isFr ? 'Difficile' : 'Hard') : (isFr ? 'Normal' : 'Normal');
      checkSails.title = isFr ? `1/2 défi Voiles complété (${whichDone})` : `1/2 Sails completed (${whichDone})`;
    } else {
      // Aucun fini : masqué
      checkSails.style.display = 'none';
      checkSails.classList.remove('check-completed', 'check-partial');
    }
  }

  // 4. Bouton / Pillule Mode Shanty (1 seul mode)
  const pillShanty = document.getElementById('mpill-shanty');
  const checkShanty = document.getElementById('mcheck-shanty');
  if (pillShanty) {
    pillShanty.classList.toggle('active', isShantyPage);
    pillShanty.classList.toggle('is-completed', Boolean(status.shanty));
    pillShanty.classList.remove('is-partial');
    const iconImg = pillShanty.querySelector('.mode-pill-img');
    if (iconImg) {
      iconImg.src = isShantyPage ? 'images/icons/mode_shanty.svg' : 'images/icons/mode_shanty.svg';
    }
  }
  if (checkShanty) {
    if (status.shanty) {
      checkShanty.style.display = 'inline-flex';
      checkShanty.classList.add('check-completed');
      checkShanty.classList.remove('check-partial');
      checkShanty.title = isFr ? "Défi Shanty complété aujourd'hui" : "Shanty daily completed today";
    } else {
      checkShanty.style.display = 'none';
      checkShanty.classList.remove('check-completed', 'check-partial');
    }
  }

  // 5. Jauge de progression globale (4 défis quotidiens : Classique, Silhouette, Voiles, Shanty)
  const fractionEl = document.getElementById('modes-prog-fraction');
  const fillEl = document.getElementById('modes-prog-fill');
  const fullyCompleted = (status.classic ? 1 : 0) + (status.silhCount === 2 ? 1 : 0) + (status.sailsCount === 2 ? 1 : 0) + (status.shanty ? 1 : 0);
  const progressScore = (status.classic ? 1 : 0) + (status.silhCount * 0.5) + (status.sailsCount * 0.5) + (status.shanty ? 1 : 0);

  if (fractionEl) {
    fractionEl.textContent = `${fullyCompleted} / 4`;
  }
  if (fillEl) {
    fillEl.style.width = `${Math.min(100, (progressScore / 4) * 100)}%`;
  }

  // 6. Bouton Mode Suivant (bien en évidence)
  const nextBtn = document.getElementById('btn-next-mode-action');
  const nextText = document.getElementById('btn-next-mode-text');
  if (nextBtn && nextText) {
    if (isClassicPage) {
      nextBtn.href = 'silhouette.html';
      if (status.classic) {
        nextBtn.classList.add('highlight');
      } else {
        nextBtn.classList.remove('highlight');
      }
      nextText.textContent = isFr ? 'Silhouette ➔' : 'Silhouette ➔';
    } else if (isSilhouettePage) {
      nextBtn.href = 'sails.html';
      if (status.silhouette || status.silhCount > 0) {
        nextBtn.classList.add('highlight');
      } else {
        nextBtn.classList.remove('highlight');
      }
      nextText.textContent = isFr ? 'Voiles ➔' : 'Sails ➔';
    } else if (isSailsPage) {
      nextBtn.href = 'shanty.html';
      if (status.sails || status.sailsCount > 0) {
        nextBtn.classList.add('highlight');
      } else {
        nextBtn.classList.remove('highlight');
      }
      nextText.textContent = isFr ? 'Shanty ➔' : 'Shanty ➔';
    } else if (isShantyPage) {
      nextBtn.href = 'classic.html';
      if (status.shanty) {
        nextBtn.classList.add('highlight');
      } else {
        nextBtn.classList.remove('highlight');
      }
      nextText.textContent = isFr ? 'Classique ➔' : 'Classic ➔';
    }
  }

  // Rétro-compatibilité anciens sélecteurs
  const btnClassic = document.getElementById('lmode-btn-classic');
  const checkClassicOld = document.getElementById('lcheck-classic');
  if (btnClassic) {
    btnClassic.classList.toggle('active', isClassicPage);
    btnClassic.classList.toggle('is-completed', status.classic);
  }
  if (checkClassicOld) {
    checkClassicOld.style.display = status.classic ? 'flex' : 'none';
  }

  const btnSilhouette = document.getElementById('lmode-btn-silhouette');
  const checkSilhouetteOld = document.getElementById('lcheck-silhouette');
  if (btnSilhouette) {
    btnSilhouette.classList.toggle('active', isSilhouettePage);
    btnSilhouette.classList.toggle('is-completed', status.silhouette);
  }
  if (checkSilhouetteOld) {
    checkSilhouetteOld.style.display = status.silhouette ? 'flex' : 'none';
  }

  // 5. Widget d'Accueil (si présent sur index.html)
  updateDailyHomeCards(status);
}

/**
 * Met à jour l'affichage des cartes et du widget de progression sur la page d'accueil
 */
function updateDailyHomeCards(status) {
  if (!status) status = getDailyModesStatus();
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  // Widget de progression
  const compCountEl = document.getElementById('daily-completed-count');
  const barEl = document.getElementById('daily-progress-bar');
  const statusTextEl = document.getElementById('daily-progress-text');

  if (compCountEl) compCountEl.textContent = status.completedCount;
  if (barEl) barEl.style.width = `${(status.completedCount / status.totalCount) * 100}%`;
  if (statusTextEl) {
    if (status.completedCount === status.totalCount) {
      statusTextEl.innerHTML = `<span style="color:#22c55e;font-weight:700;">${isFr ? 'Tous réussis ! (3/3)' : 'All Solved! (3/3)'}</span>`;
    } else {
      statusTextEl.innerHTML = `<span id="daily-completed-count">${status.completedCount}</span> / ${status.totalCount} ${isFr ? 'Complétés' : 'Completed'}`;
    }
  }

  // Pilule Classique dans le widget
  const progClassic = document.getElementById('prog-status-classic');
  const pillClassic = document.getElementById('prog-pill-classic');
  if (progClassic) {
    if (status.classic) {
      progClassic.textContent = isFr ? 'COMPLÉTÉ ✓' : 'SOLVED ✓';
      progClassic.className = 'prog-pill-status completed';
      if (pillClassic) pillClassic.classList.add('is-completed');
    } else {
      progClassic.textContent = isFr ? 'À jouer ➔' : 'Play ➔';
      progClassic.className = 'prog-pill-status to-play';
      if (pillClassic) pillClassic.classList.remove('is-completed');
    }
  }

  // Pilule Silhouette dans le widget (2 jeux en 1)
  const progSilh = document.getElementById('prog-status-silhouette');
  const pillSilh = document.getElementById('prog-pill-silhouette');
  if (progSilh) {
    if (status.silhCount === 2) {
      progSilh.textContent = isFr ? 'COMPLÉTÉ ✓ (2/2)' : 'SOLVED ✓ (2/2)';
      progSilh.className = 'prog-pill-status completed';
      if (pillSilh) pillSilh.classList.add('is-completed');
    } else if (status.silhCount === 1) {
      progSilh.textContent = isFr ? '1/2 TERMINÉ ➔' : '1/2 SOLVED ➔';
      progSilh.className = 'prog-pill-status to-play';
      if (pillSilh) pillSilh.classList.remove('is-completed');
    } else {
      progSilh.textContent = isFr ? 'À jouer ➔ (0/2)' : 'Play ➔ (0/2)';
      progSilh.className = 'prog-pill-status to-play';
      if (pillSilh) pillSilh.classList.remove('is-completed');
    }
  }

  // Carte Mode Classique sur la page d'accueil
  const cardClassic = document.getElementById('card-classic');
  const badgeClassic = document.getElementById('home-badge-classic');
  const btnClassic = document.getElementById('btn-classic-play');
  const checkClassic = document.getElementById('card-check-classic');

  if (cardClassic) {
    cardClassic.classList.toggle('card-completed', status.classic);
  }
  if (badgeClassic) {
    if (status.classic) {
      badgeClassic.textContent = isFr ? 'COMPLÉTÉ ✓' : 'SOLVED ✓';
      badgeClassic.className = 'card-badge card-badge-completed';
    } else {
      badgeClassic.textContent = isFr ? 'DÉFI DU JOUR' : 'DAILY CHALLENGE';
      badgeClassic.className = 'card-badge card-badge-daily';
    }
  }
  if (checkClassic) {
    checkClassic.style.display = status.classic ? 'inline-flex' : 'none';
  }
  if (btnClassic) {
    btnClassic.innerHTML = status.classic
      ? (isFr ? 'Revoir ➔' : 'Review ➔')
      : (isFr ? 'Jouer ➔' : 'Play ➔');
    btnClassic.classList.toggle('is-completed', status.classic);
  }

  // Carte Mode Silhouette sur la page d'accueil (2 jeux en 1)
  const cardSilh = document.getElementById('card-silhouette');
  const badgeSilh = document.getElementById('home-badge-silhouette');
  const btnSilh = document.getElementById('btn-silhouette-play');
  const checkSilh = document.getElementById('card-check-silhouette');

  if (cardSilh) {
    cardSilh.classList.toggle('card-completed', status.silhCount === 2);
  }
  if (badgeSilh) {
    if (status.silhCount === 2) {
      badgeSilh.textContent = isFr ? 'COMPLÉTÉ (2/2) ✓' : 'SOLVED (2/2) ✓';
      badgeSilh.className = 'card-badge card-badge-completed';
    } else if (status.silhCount === 1) {
      badgeSilh.textContent = isFr ? '1/2 TERMINÉ' : '1/2 SOLVED';
      badgeSilh.className = 'card-badge card-badge-daily';
    } else {
      badgeSilh.textContent = isFr ? '2 DÉFIS DU JOUR' : '2 DAILY CHALLENGES';
      badgeSilh.className = 'card-badge card-badge-new';
    }
  }
  if (checkSilh) {
    checkSilh.style.display = status.silhCount === 2 ? 'inline-flex' : 'none';
  }
  if (btnSilh) {
    if (status.silhCount === 2) {
      btnSilh.innerHTML = isFr ? 'Revoir (2/2) ➔' : 'Review (2/2) ➔';
      btnSilh.classList.add('is-completed');
    } else if (status.silhCount === 1) {
      btnSilh.innerHTML = isFr ? 'Continuer (1/2) ➔' : 'Continue (1/2) ➔';
      btnSilh.classList.remove('is-completed');
    } else {
      btnSilh.innerHTML = isFr ? 'Jouer (2 en 1) ➔' : 'Play (2 in 1) ➔';
      btnSilh.classList.remove('is-completed');
    }
  }

  // Carte Mode Voiles sur la page d'accueil (2 jeux en 1 : Normal & Difficile)
  const cardSails = document.getElementById('card-sails');
  const checkSails = document.getElementById('card-check-sails');
  const btnSails = document.getElementById('btn-sails-play');

  if (cardSails) {
    cardSails.classList.toggle('card-completed', status.sailsCount === 2);
  }
  if (checkSails) {
    checkSails.style.display = status.sailsCount === 2 ? 'inline-flex' : 'none';
  }
  if (btnSails) {
    if (status.sailsCount === 2) {
      btnSails.innerHTML = isFr ? '<span>Revoir (2/2)</span> ➔' : '<span>Review (2/2)</span> ➔';
      btnSails.classList.add('is-completed');
    } else if (status.sailsCount === 1) {
      btnSails.innerHTML = isFr ? '<span>Continuer (1/2)</span> ➔' : '<span>Continue (1/2)</span> ➔';
      btnSails.classList.remove('is-completed');
    } else {
      btnSails.innerHTML = isFr ? '<span>Jouer</span> ➔' : '<span>Play</span> ➔';
      btnSails.classList.remove('is-completed');
    }
  }

  // Carte Mode Shanty sur la page d'accueil
  const cardShanty = document.getElementById('card-shanty');
  const checkShanty = document.getElementById('card-check-shanty');
  const btnShanty = document.getElementById('btn-shanty-play');

  if (cardShanty) {
    cardShanty.classList.toggle('card-completed', Boolean(status.shanty));
  }
  if (checkShanty) {
    checkShanty.style.display = status.shanty ? 'inline-flex' : 'none';
  }
  if (btnShanty) {
    if (status.shanty) {
      btnShanty.innerHTML = isFr ? '<span>Revoir</span> ➔' : '<span>Review</span> ➔';
      btnShanty.classList.add('is-completed');
    } else {
      btnShanty.innerHTML = isFr ? '<span>Jouer</span> ➔' : '<span>Play</span> ➔';
      btnShanty.classList.remove('is-completed');
    }
  }

  // Masquer le badge "DÉFI QUOTIDIEN DISPONIBLE" sur la page d'accueil si TOUS les 3 défis sont finis
  const heroBadge = document.getElementById('hero-badge');
  if (heroBadge) {
    const allDone = Boolean(status.completedCount === status.totalCount);
    heroBadge.style.display = allDone ? 'none' : '';
  }
}

/**
 * Génère le code HTML complet de la carte profil pirate pour les écrans de victoire (Classique & Silhouette).
 * Propose la saisie de pseudo invité OU la connexion directe Discord / Google.
 */
function getResultPirateCardHtml(isFr = true, prefix = 'modal') {
  // Détection synchrone ultra-rapide (0ms) pour éviter tout flash d'état invité si l'utilisateur est déjà connecté
  let authUser = (typeof window !== 'undefined' && window.__sotdleAuthUser) ? window.__sotdleAuthUser : null;
  if (!authUser && typeof localStorage !== 'undefined') {
    try {
      const cached = localStorage.getItem('sotdle_auth_user');
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && parsed.id && parsed.displayName) {
          authUser = parsed;
          if (typeof window !== 'undefined') window.__sotdleAuthUser = authUser;
        }
      }
    } catch (e) {}
  }
  if (!authUser && typeof localStorage !== 'undefined') {
    try {
      const sbKey = 'sb-urmkjycevfgizsfxroky-auth-token';
      let raw = localStorage.getItem(sbKey);
      if (!raw) {
        for (let i = 0; i < localStorage.length; i++) {
          const k = localStorage.key(i);
          if (k && k.startsWith('sb-') && k.endsWith('-auth-token')) {
            raw = localStorage.getItem(k);
            if (raw) break;
          }
        }
      }
      if (raw) {
        const data = JSON.parse(raw);
        const user = data && (data.user || (data.currentSession && data.currentSession.user));
        if (user && user.id) {
          const meta = user.user_metadata || {};
          const displayName = meta.full_name || meta.name || meta.user_name || meta.custom_claims?.global_name || user.email?.split('@')[0] || 'Capitaine';
          const avatarUrl = meta.avatar_url || meta.picture || '';
          const provider = (typeof extractUserProvider === 'function') ? extractUserProvider(user) : 'compte';
          authUser = {
            id: user.id,
            email: user.email,
            displayName: displayName,
            avatarUrl: avatarUrl,
            provider: provider
          };
          try { localStorage.setItem('sotdle_auth_user', JSON.stringify(authUser)); } catch (e) {}
          if (typeof window !== 'undefined') window.__sotdleAuthUser = authUser;
        }
      }
    } catch (e) {}
  }

  const isConnected = Boolean(authUser);
  const badgeLabel = isConnected 
    ? (authUser.provider === 'discord' ? 'Discord ✓' : authUser.provider === 'google' ? 'Google ✓' : (isFr ? 'Compte Lié ✓' : 'Linked Account ✓'))
    : (isFr ? 'Compte Lié ✓' : 'Linked Account ✓');
  const storedPseudo = (!isConnected && typeof getStoredPiratePseudo === 'function') ? getStoredPiratePseudo() : '';

  return `
    <div class="result-pirate-card" style="margin-top: 0.6rem;">
      <!-- ÉTAT 1 : UTILISATEUR CONNECTÉ (DISCORD / GOOGLE) -->
      <div class="pirate-connected-row" id="${prefix}-connected-row" style="display: ${isConnected ? 'flex' : 'none'};">
        <img id="${prefix}-user-avatar" class="connected-user-avatar" src="${escapeHtml(authUser?.avatarUrl || '')}" alt="Avatar" style="${authUser?.avatarUrl ? '' : 'display: none;'}" />
        <div class="connected-user-info">
          <div class="connected-user-name" id="${prefix}-user-name">${escapeHtml(authUser?.displayName || '')}</div>
          <div class="connected-user-badge" id="${prefix}-user-badge">${badgeLabel}</div>
        </div>
        <button type="button" id="${prefix}-btn-signout" class="btn-signout" title="${isFr ? 'Se déconnecter' : 'Sign out'}">${isFr ? 'Déconnexion' : 'Logout'}</button>
      </div>

      <!-- ÉTAT 2 : INVITÉ (SAISIE PSEUDO + CONNEXION DISCORD / GOOGLE) -->
      <div id="${prefix}-guest-section" style="display: ${isConnected ? 'none' : 'block'};">
        <div class="pirate-pseudo-input-row" id="${prefix}-pseudo-row" style="display: ${isConnected ? 'none' : 'flex'};">
          <input type="text" id="${prefix}-pseudo-input" class="pirate-pseudo-input" value="${escapeHtml(storedPseudo)}" placeholder="${isFr ? 'Ton nom de pirate (classement)...' : 'Your pirate name (leaderboard)...'}" maxlength="24" autocomplete="off" />
          <button type="button" id="${prefix}-save-pseudo-btn" class="save-pseudo-btn">${isFr ? 'Enregistrer' : 'Save'}</button>
        </div>

        <div class="pirate-auth-optional" id="${prefix}-auth-optional" style="margin-top: 0.5rem; display: ${isConnected ? 'none' : 'block'};">
          <div class="auth-optional-divider" style="margin: 0.4rem 0;">
            <span style="font-size: 0.68rem; letter-spacing: 0.5px;">${isFr ? 'OU CONNECTE-TOI POUR UN BADGE VÉRIFIÉ' : 'OR SIGN IN FOR A VERIFIED BADGE'}</span>
          </div>
          <div class="auth-oauth-btns" style="gap: 0.5rem;">
            <button type="button" class="btn-oauth btn-oauth-discord" id="${prefix}-oauth-discord">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor">
                <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.078.078 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
              </svg>
              <span>Discord</span>
            </button>
            <button type="button" class="btn-oauth btn-oauth-google" id="${prefix}-oauth-google">
              <svg width="15" height="15" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
              </svg>
              <span>Google</span>
            </button>
          </div>
        </div>
      </div>

      <div class="pirate-card-sub" id="${prefix}-pirate-status" style="font-size:0.75rem; text-align:center; margin-top:0.35rem; color:${isConnected ? '#10b981' : 'var(--text-dim)'};">${isConnected ? (isFr ? '✓ Score synchronisé automatiquement avec ton compte !' : '✓ Score automatically synced with your account!') : ''}</div>
    </div>
  `;
}

/**
 * Configure et attache les écouteurs d'événements pour la carte pirate de l'écran de victoire.
 * Fonctionne uniformément pour le Mode Classique et le Mode Silhouette.
 */
async function setupResultPirateCard(stats, prefix = 'modal') {
  const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
  const guestSec = document.getElementById(`${prefix}-guest-section`);
  const pseudoRow = document.getElementById(`${prefix}-pseudo-row`);
  const connRow = document.getElementById(`${prefix}-connected-row`);
  const authOpt = document.getElementById(`${prefix}-auth-optional`);
  const statusEl = document.getElementById(`${prefix}-pirate-status`);
  const inputEl = document.getElementById(`${prefix}-pseudo-input`);
  const saveBtn = document.getElementById(`${prefix}-save-pseudo-btn`);
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (authUser) {
    if (guestSec) guestSec.style.display = 'none';
    if (pseudoRow) pseudoRow.style.display = 'none';
    if (authOpt) authOpt.style.display = 'none';
    if (connRow) {
      connRow.style.display = 'flex';
      const nameEl = document.getElementById(`${prefix}-user-name`);
      const avEl = document.getElementById(`${prefix}-user-avatar`);
      const badgeEl = document.getElementById(`${prefix}-user-badge`);
      if (nameEl) nameEl.textContent = authUser.displayName;
      if (badgeEl) {
        if (authUser.provider === 'discord') {
          badgeEl.textContent = 'Discord ✓';
        } else if (authUser.provider === 'google') {
          badgeEl.textContent = 'Google ✓';
        } else {
          badgeEl.textContent = isFr ? 'Compte Lié ✓' : 'Linked Account ✓';
        }
      }
      if (avEl) {
        if (authUser.avatarUrl) {
          avEl.src = authUser.avatarUrl;
          avEl.style.display = 'block';
        } else {
          avEl.style.display = 'none';
        }
      }
    }
    const effectiveStats = (typeof getPlayerFleetStats === 'function') ? getPlayerFleetStats() : stats;
    if (statusEl) {
      statusEl.textContent = isFr ? '✓ Score synchronisé automatiquement avec ton compte !' : '✓ Score automatically synced with your account!';
      statusEl.style.color = '#10b981';
    }
    if (typeof saveSupabaseScore === 'function') {
      saveSupabaseScore(authUser.displayName, effectiveStats);
    }
  } else {
    if (guestSec) guestSec.style.display = 'block';
    if (pseudoRow) pseudoRow.style.display = 'flex';
    if (authOpt) authOpt.style.display = 'block';
    if (connRow) connRow.style.display = 'none';

    const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
    if (inputEl) inputEl.value = stored;

    if (stored) {
      const effectiveStats = (typeof getPlayerFleetStats === 'function') ? getPlayerFleetStats() : stats;
      if (statusEl) {
        statusEl.textContent = isFr ? `✓ Score synchronisé pour "${stored}" !` : `✓ Score synced for "${stored}"!`;
        statusEl.style.color = '#10b981';
      }
      if (typeof saveSupabaseScore === 'function') {
        saveSupabaseScore(stored, effectiveStats);
      }
    } else {
      if (statusEl) {
        statusEl.textContent = isFr ? 'Inscris ton nom ou connecte-toi pour figurer au classement !' : 'Enter your name or sign in to join the leaderboard!';
        statusEl.style.color = 'var(--text-dim)';
      }
    }

    let debounceVictoryTimer = null;
    inputEl?.addEventListener('input', () => {
      clearTimeout(debounceVictoryTimer);
      const val = inputEl.value.trim();
      if (!val || val === stored) {
        if (statusEl) {
          statusEl.textContent = stored 
            ? (isFr ? `✓ Nom actuel : "${stored}"` : `✓ Current name: "${stored}"`)
            : (isFr ? 'Inscris ton nom ou connecte-toi pour figurer au classement !' : 'Enter your name or sign in to join the leaderboard!');
          statusEl.style.color = stored ? '#10b981' : 'var(--text-dim)';
        }
        inputEl.style.borderColor = '';
        return;
      }

      // Détection instantanée (0ms) des mauvais caractères
      if (/[<>{}\\;=()"'`]|script/i.test(val)) {
        if (statusEl) {
          statusEl.textContent = isFr 
            ? '❌ Caractères non autorisés (<, >, {, }, script...) ! Lettres et chiffres uniquement.'
            : '❌ Forbidden characters (<, >, {, }, script...)! Letters and numbers only.';
          statusEl.style.color = '#ef4444';
        }
        inputEl.style.borderColor = '#ef4444';
        return;
      }

      if (statusEl) {
        statusEl.textContent = isFr ? '⏳ Vérification de la disponibilité...' : '⏳ Checking availability...';
        statusEl.style.color = '#f59e0b';
      }
      inputEl.style.borderColor = '#f59e0b';

      debounceVictoryTimer = setTimeout(async () => {
        if (typeof checkPseudoAvailability === 'function') {
          const check = await checkPseudoAvailability(val);
          if (!statusEl) return;
          if (check.available) {
            statusEl.textContent = `✔️ ${check.message || (isFr ? 'Ce nom de pirate est disponible !' : 'This pirate name is available!')}`;
            statusEl.style.color = '#10b981';
            inputEl.style.borderColor = '#10b981';
          } else {
            statusEl.textContent = `❌ ${check.message}`;
            statusEl.style.color = '#ef4444';
            inputEl.style.borderColor = '#ef4444';
          }
        }
      }, 350);
    });

    const handleSave = async () => {
      if (!inputEl) return;
      const val = inputEl.value.trim();
      if (val.length < 2) {
        if (typeof showToast === 'function') {
          showToast(isFr ? 'Le nom de pirate doit contenir au moins 2 caractères.' : 'Pirate name must be at least 2 characters.', 'error');
        }
        return;
      }
      if (val.length > 24) {
        if (typeof showToast === 'function') {
          showToast(isFr ? 'Le nom de pirate ne peut pas dépasser 24 caractères.' : 'Pirate name cannot exceed 24 characters.', 'error');
        }
        return;
      }

      if (saveBtn) {
        saveBtn.disabled = true;
        saveBtn.textContent = '...';
      }

      if (typeof checkPseudoAvailability === 'function') {
        const check = await checkPseudoAvailability(val);
        if (!check.available) {
          if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.textContent = isFr ? 'Enregistrer' : 'Save';
          }
          if (statusEl) {
            statusEl.textContent = `❌ ${check.message}`;
            statusEl.style.color = '#ef4444';
          }
          if (typeof showToast === 'function') {
            showToast(check.message, 'error');
          }
          inputEl.focus();
          return;
        }
      }

      if (typeof setStoredPiratePseudo === 'function') {
        setStoredPiratePseudo(val);
      }
      if (typeof saveSupabaseScore === 'function') {
        const effectiveStats = (typeof getPlayerFleetStats === 'function') ? getPlayerFleetStats() : stats;
        await saveSupabaseScore(val, effectiveStats);
      }
      if (statusEl) {
        statusEl.textContent = isFr ? `✓ Score synchronisé pour "${val}" !` : `✓ Score synced for "${val}"!`;
        statusEl.style.color = '#10b981';
      }
      if (saveBtn) {
        saveBtn.disabled = false;
        saveBtn.textContent = isFr ? 'Enregistrer' : 'Save';
      }
      if (typeof refreshProfileBadge === 'function') {
        refreshProfileBadge();
      }
      if (typeof showToast === 'function') {
        showToast(isFr ? `Score envoyé au classement pour ${val} ! 🏆` : `Score sent to leaderboard for ${val}! 🏆`, 'success');
      }
    };

    saveBtn?.addEventListener('click', handleSave);
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSave();
    });

    const handleOAuth = async (provider) => {
      if (typeof signInWithOAuthProvider === 'function') {
        const res = await signInWithOAuthProvider(provider);
        if (res && res.error) {
          if (typeof showToast === 'function') {
            showToast(isFr ? `La connexion ${provider} nécessite l'activation du provider dans Supabase !` : `${provider} sign-in requires enabling the provider in Supabase!`, 'error');
          }
        }
      }
    };

    document.getElementById(`${prefix}-oauth-discord`)?.addEventListener('click', () => handleOAuth('discord'));
    document.getElementById(`${prefix}-oauth-google`)?.addEventListener('click', () => handleOAuth('google'));
  }

  const signOutBtn = document.getElementById(`${prefix}-btn-signout`);
  if (signOutBtn) {
    signOutBtn.onclick = async () => {
      if (typeof signOutSupabaseUser === 'function') {
        await signOutSupabaseUser();
        if (typeof showToast === 'function') {
          showToast(isFr ? 'Tu as été déconnecté.' : 'You have been signed out.', 'info');
        }
        if (typeof refreshProfileBadge === 'function') {
          refreshProfileBadge();
        }
        setupResultPirateCard(stats, prefix);
      }
    };
  }
}

// ==========================================================
// DÉFILEMENT AUTOMATIQUE DU FOND D'ÉCRAN AUTHENTIQUE (SEA OF THIEVES)
// Persistance et synchronisation entre les pages sans réinitialisation
// ==========================================================
const SOT_BG_STORAGE_KEY = 'sotdle_bg_slide_idx';
const SOT_BG_TIME_KEY = 'sotdle_bg_slide_ts';
const SOT_BG_INTERVAL_MS = 8500; // 8.5 secondes par image

function initBackgroundSlideshow() {
  const slideshow = document.getElementById('sot-bg-slideshow');
  if (!slideshow) return;

  const slides = slideshow.querySelectorAll('.bg-slide');
  if (slides.length <= 1) return;

  // Déterminer la diapositive active actuelle (pré-configurée par le script inline de la page)
  let currentIndex = 0;
  slides.forEach((s, idx) => {
    if (s.classList.contains('active')) currentIndex = idx;
  });

  // Fonction de passage à la diapositive suivante
  function advanceSlide() {
    slides[currentIndex].classList.remove('active');
    currentIndex = (currentIndex + 1) % slides.length;
    slides[currentIndex].classList.add('active');

    try {
      localStorage.setItem(SOT_BG_STORAGE_KEY, currentIndex);
      localStorage.setItem(SOT_BG_TIME_KEY, Date.now());
    } catch (e) {}
  }

  // Nettoyer d'éventuels timers existants
  if (window._sotBgTimeout) {
    clearTimeout(window._sotBgTimeout);
    window._sotBgTimeout = null;
  }
  if (window._sotBgInterval) {
    clearInterval(window._sotBgInterval);
    window._sotBgInterval = null;
  }

  // Calculer le temps restant depuis le dernier switch si disponible
  let remainingMs = SOT_BG_INTERVAL_MS;
  try {
    const lastTs = parseInt(localStorage.getItem(SOT_BG_TIME_KEY), 10);
    if (lastTs && !isNaN(lastTs)) {
      const elapsed = Date.now() - lastTs;
      if (elapsed > 0 && elapsed < SOT_BG_INTERVAL_MS) {
        remainingMs = Math.max(500, SOT_BG_INTERVAL_MS - elapsed);
      }
    }
  } catch (e) {}

  // Lancement du cycle continu
  window._sotBgTimeout = setTimeout(() => {
    if (!document.hidden) {
      advanceSlide();
    }
    window._sotBgInterval = setInterval(() => {
      if (document.hidden) return;
      advanceSlide();
    }, SOT_BG_INTERVAL_MS);
  }, remainingMs);

  // Reprise fluide si l'utilisateur change d'onglet et revient
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      try {
        const lastTs = parseInt(localStorage.getItem(SOT_BG_TIME_KEY), 10);
        if (lastTs && Date.now() - lastTs >= SOT_BG_INTERVAL_MS) {
          advanceSlide();
          if (window._sotBgTimeout) clearTimeout(window._sotBgTimeout);
          if (window._sotBgInterval) clearInterval(window._sotBgInterval);
          window._sotBgInterval = setInterval(() => {
            if (document.hidden) return;
            advanceSlide();
          }, SOT_BG_INTERVAL_MS);
        }
      } catch (e) {}
    }
  });
}

// Exportation globale
window.getSupabase = getSupabase;
window.getSupabaseAuthUser = getSupabaseAuthUser;
window.signOutSupabaseUser = signOutSupabaseUser;
window.signInWithOAuthProvider = signInWithOAuthProvider;
window.getResultPirateCardHtml = getResultPirateCardHtml;
window.setupResultPirateCard = setupResultPirateCard;
window.refreshProfileBadge = refreshProfileBadge;
window.initUnifiedProfileModal = initUnifiedProfileModal;
window.initProfileModal = initUnifiedProfileModal;
window.renderProfileModalContent = renderProfileModalContent;
window.getGameHistory = getGameHistory;
window.recordGameHistory = recordGameHistory;
window.isClassicSolvedToday = isClassicSolvedToday;
window.isSilhouetteNormalSolvedToday = isSilhouetteNormalSolvedToday;
window.isSilhouetteHardSolvedToday = isSilhouetteHardSolvedToday;
window.isSilhouetteSolvedToday = isSilhouetteSolvedToday;
window.getDailyModesStatus = getDailyModesStatus;
window.updateLoldleModesBar = updateLoldleModesBar;
window.updateDailyHomeCards = updateDailyHomeCards;
window.initBackgroundSlideshow = initBackgroundSlideshow;

/**
 * Initialise le modal "Comment Jouer" intégré dans chaque mode de jeu
 */
function initRulesModal() {
  const openBtn = document.getElementById('btn-open-rules');
  const overlay = document.getElementById('rules-overlay');
  const closeBtn = document.getElementById('rules-corner-close');
  const gotItBtn = document.getElementById('rules-btn-gotit');

  if (!overlay || !openBtn) return;

  const openModal = () => {
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');
    openBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
    openBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (gotItBtn) gotItBtn.addEventListener('click', closeModal);

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay.classList.contains('visible')) {
      closeModal();
    }
  });
}
window.initRulesModal = initRulesModal;

// Auto-démarrage immédiat et résilient dès chargement du script
if (typeof document !== 'undefined') {
  const bootUnified = () => {
    initBackgroundSlideshow();
    initAuthAutoSync();
    initUnifiedProfileModal();
    refreshProfileBadge();
    initRulesModal();
    updateLoldleModesBar();
  };
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootUnified);
  } else {
    bootUnified();
  }

  window.addEventListener('languagechange', () => {
    try { updateLoldleModesBar(); } catch (e) {}
  });
}


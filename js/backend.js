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

  let gamesTotal = 52;
  let gamesToday = 18;
  let solversToday = 0;

  // Repli local en cas de déconnexion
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
    const keys = ['games_total', `games_${today}`, today, `silhouette_${today}`];
    const { data, error } = await sb
      .from('daily_solvers')
      .select('date, solvers_count')
      .in('date', keys);

    if (error) throw error;

    let classicSolvers = 0;
    let silhouetteSolvers = 0;

    if (Array.isArray(data)) {
      data.forEach(row => {
        const count = Number(row.solvers_count) || 0;
        if (row.date === 'games_total') {
          gamesTotal = Math.max(gamesTotal, count);
        } else if (row.date === `games_${today}`) {
          gamesToday = Math.max(gamesToday, count);
        } else if (row.date === today) {
          classicSolvers = count;
        } else if (row.date === `silhouette_${today}`) {
          silhouetteSolvers = count;
        }
      });
    }

    solversToday = classicSolvers + silhouetteSolvers;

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
async function incrementSupabaseGamesPlayed(mode = 'classic') {
  const today = getTodayDateString();
  const sessionKey = `sotdle_session_counted_${mode}_${today}`;

  try {
    if (sessionStorage.getItem(sessionKey) === 'true') {
      return;
    }
    sessionStorage.setItem(sessionKey, 'true');
  } catch (e) {}

  const sb = getSupabase();
  if (!sb) return;

  try {
    const { data } = await sb
      .from('daily_solvers')
      .select('date, solvers_count')
      .in('date', [`games_${today}`, 'games_total']);

    let curToday = 0;
    let curTotal = 52;

    if (Array.isArray(data)) {
      data.forEach(row => {
        const cnt = Number(row.solvers_count) || 0;
        if (row.date === `games_${today}`) curToday = cnt;
        if (row.date === 'games_total') curTotal = cnt;
      });
    }

    await sb.from('daily_solvers').upsert([
      { date: `games_${today}`, solvers_count: curToday + 1 },
      { date: 'games_total', solvers_count: Math.max(curTotal + 1, curToday + 1) }
    ], { onConflict: 'date' });
  } catch (err) {
    console.warn('Erreur incrementSupabaseGamesPlayed:', err);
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

  try {
    // 1. Lire la valeur actuelle
    const current = await fetchSupabaseDailySolvers(dateStr);
    const newCount = (current || 0) + 1;

    // 2. Mettre à jour ou insérer (upsert)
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
 * Récupère le top des pirates pour le classement multijoueur.
 */
async function fetchSupabaseLeaderboard(limit = 10) {
  const sb = getSupabase();
  if (!sb) return null;

  try {
    // Tenter avec les colonnes étendues (avatar_url, auth_provider, user_id)
    let { data, error } = await sb
      .from('leaderboard')
      .select('pseudo, score, parties, victoires, streak, avatar_url, auth_provider, user_id')
      .order('score', { ascending: false })
      .limit(limit);

    // Repli automatique si les colonnes supplémentaires ne sont pas encore créées
    if (error && (error.message?.includes('column') || error.code === 'PGRST204')) {
      const res = await sb
        .from('leaderboard')
        .select('pseudo, score, parties, victoires, streak')
        .order('score', { ascending: false })
        .limit(limit);
      data = res.data;
      error = res.error;
    }

    if (error) throw error;
    return data || [];
  } catch (err) {
    console.warn('Erreur lecture classement Supabase:', err);
    return null;
  }
}

/**
 * Enregistre ou met à jour le score d'un joueur dans le classement multijoueur.
 */
async function saveSupabaseScore(pseudo, stats) {
  const sb = getSupabase();
  if (!sb || !pseudo) return null;

  try {
    const cleanPseudo = pseudo.trim();
    if (!cleanPseudo) return false;

    const score = (stats.wins || 0) * 100 + (stats.maxStreak || 0) * 50;
    const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;

    // Si utilisateur connecté avec un user_id, vérifier s'il a déjà une ligne
    if (authUser && authUser.id) {
      const { data: existingUserRow } = await sb
        .from('leaderboard')
        .select('id, pseudo, score, victoires, parties, streak')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (existingUserRow) {
        const updatePayload = {
          pseudo: cleanPseudo,
          score: Math.max(existingUserRow.score || 0, score),
          parties: Math.max(existingUserRow.parties || 0, stats.played || 0),
          victoires: Math.max(existingUserRow.victoires || 0, stats.wins || 0),
          streak: Math.max(existingUserRow.streak || 0, stats.currentStreak || 0),
          avatar_url: authUser.avatarUrl || null,
          auth_provider: authUser.provider || 'compte',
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

    const payload = {
      pseudo: cleanPseudo,
      score: score,
      parties: stats.played || 1,
      victoires: stats.wins || 1,
      streak: stats.currentStreak || 1,
      updated_at: new Date().toISOString()
    };

    if (authUser && authUser.id) {
      payload.user_id = authUser.id;
      payload.avatar_url = authUser.avatarUrl || null;
      payload.auth_provider = authUser.provider || 'compte';
    } else {
      payload.auth_provider = 'guest';
    }

    let { error } = await sb
      .from('leaderboard')
      .upsert(payload, { onConflict: 'pseudo' });

    // Si les colonnes supplémentaires n'ont pas encore été créées, enregistrer le payload standard
    if (error && (error.message?.includes('column') || error.code === 'PGRST204')) {
      const basicPayload = {
        pseudo: cleanPseudo,
        score: score,
        parties: stats.played || 1,
        victoires: stats.wins || 1,
        streak: stats.currentStreak || 1,
        updated_at: new Date().toISOString()
      };
      const res = await sb.from('leaderboard').upsert(basicPayload, { onConflict: 'pseudo' });
      error = res.error;
    }

    if (error) throw error;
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
 * Récupère l'utilisateur connecté actuellement via Supabase Auth
 * Lit instantanément le cache local de session avant de vérifier l'API
 */
async function getSupabaseAuthUser() {
  // 1. Lecture synchrone ultra-rapide du jeton Supabase dans localStorage (0ms)
  try {
    const sbKey = 'sb-urmkjycevfgizsfxroky-auth-token';
    const raw = localStorage.getItem(sbKey);
    if (raw) {
      const data = JSON.parse(raw);
      const user = data && (data.user || (data.currentSession && data.currentSession.user));
      if (user && user.id) {
        const meta = user.user_metadata || {};
        const displayName = meta.full_name || meta.name || meta.user_name || meta.custom_claims?.global_name || user.email?.split('@')[0] || 'Capitaine';
        const avatarUrl = meta.avatar_url || meta.picture || '';
        const provider = user.app_metadata?.provider || 'compte';
        return {
          id: user.id,
          email: user.email,
          displayName: displayName,
          avatarUrl: avatarUrl,
          provider: provider
        };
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
      const provider = user.app_metadata?.provider || 'compte';
      return {
        id: user.id,
        email: user.email,
        displayName: displayName,
        avatarUrl: avatarUrl,
        provider: provider
      };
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
      // 1. Déconnexion : retirer immédiatement le widget admin et rafraîchir
      if (event === 'SIGNED_OUT' || !session || !session.user) {
        const widget = document.getElementById('dev-test-widget');
        if (widget) widget.remove();
        const banner = document.getElementById('dev-test-banner');
        if (banner) banner.remove();
        refreshProfileBadge();
        return;
      }

      // 2. Connexion, session initiale restaurée ou mise à jour
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED' || event === 'INITIAL_SESSION') && session.user) {
        const authUser = await getSupabaseAuthUser();
        if (authUser) {
          try {
            const raw = localStorage.getItem('sotdle_player_stats');
            const stats = raw ? JSON.parse(raw) : { played: 0, wins: 0, maxStreak: 0 };
            await saveSupabaseScore(authUser.displayName, stats);
          } catch (e) {}

          refreshProfileBadge();

          // Initialiser le widget pour les administrateurs
          const isAdmin = await checkSupabaseAdmin();
          if (isAdmin && typeof initTestModeWidget === 'function') {
            initTestModeWidget();
          }
        }
      }
    });
  } catch (e) {
    console.warn('Erreur écoute auth:', e);
  }
}

// ==========================================================
// VÉRIFICATION DU RÔLE ADMINISTRATEUR & SÉCURISATION DU MODE TEST
// ==========================================================

// Liste des identifiants uniques (UIDs) des administrateurs Supabase
const SOTDLE_ADMIN_UIDS = [
  '5bfbf445-5f28-4a07-8c2e-6868dd3196c6' // Admin principal
];

// Liste des adresses e-mail des administrateurs autorisés (pratique pour ajouter plusieurs admins)
const SOTDLE_ADMIN_EMAILS = [
  // Ajoutez les adresses e-mails de vos administrateurs ici :
  // 'mon_admin@exemple.com'
];

/**
 * Vérifie si un objet utilisateur Supabase possède les privilèges administrateur
 */
function isUserAdmin(user) {
  if (!user) return false;
  if (user.id && SOTDLE_ADMIN_UIDS.includes(user.id)) return true;
  if (user.email && SOTDLE_ADMIN_EMAILS.map(e => e.toLowerCase()).includes(user.email.toLowerCase())) return true;
  if (user.user_metadata?.role === 'admin' || user.app_metadata?.role === 'admin' || user.user_metadata?.is_admin === true) return true;
  return false;
}

/**
 * Renvoie true si l'environnement est en développement local (localhost, 127.0.0.1, file:)
 */
function isLocalDevEnvironment() {
  if (typeof window === 'undefined' || !window.location) return false;
  const host = window.location.hostname;
  const proto = window.location.protocol;
  return host === 'localhost' || host === '127.0.0.1' || proto === 'file:';
}

/**
 * Renvoie true si l'utilisateur est administrateur.
 * - En local (PC des développeurs) : toujours autorisé pour faciliter les tests
 * - En production (site public en ligne) : STRICTEMENT réservé aux comptes Supabase authentifiés avec rôle admin.
 *   Les paramètres d'URL (?admin=1, ?test=...) sont totalement inopérants pour les visiteurs non connectés comme admin.
 */
function isSotdleAdmin() {
  try {
    // 1. En environnement local (localhost, file:) : accès développeur ouvert
    if (isLocalDevEnvironment()) {
      return true;
    }

    // 2. En ligne : vérification stricte du compte Supabase dans la session locale
    const sbKey = 'sb-urmkjycevfgizsfxroky-auth-token';
    const raw = localStorage.getItem(sbKey);
    if (raw) {
      const data = JSON.parse(raw);
      const user = data && (data.user || (data.currentSession && data.currentSession.user));
      if (user && isUserAdmin(user)) {
        return true;
      }
    }
  } catch (e) {}

  return false;
}

/**
 * Vérification asynchrone sécurisée interrogeant directement la session Supabase Auth en temps réel.
 */
async function checkSupabaseAdmin() {
  if (isLocalDevEnvironment()) return true;

  const sb = getSupabase();
  if (!sb || !sb.auth) return false;

  try {
    const { data: { session }, error } = await sb.auth.getSession();
    if (error || !session || !session.user) return false;

    return isUserAdmin(session.user);
  } catch (e) {
    return false;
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
      if (authUser.avatarUrl) {
        badgeIcon.innerHTML = `<img src="${authUser.avatarUrl}" class="nav-avatar-img" alt="${name}" />`;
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
        if (nameCell) nameCell.innerHTML = `👤 ${authUser.displayName} <span style="font-size:0.85em;">${authUser.provider === 'discord' ? '🎮' : '🌐'}</span>`;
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
    const modeLabel = isClassic ? '🏴‍☠️ Classique' : '💎 Silhouette';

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
          <span style="${item.image ? 'display:none;' : ''}; font-size:1.15rem;">${isClassic ? '🏴‍☠️' : '💎'}</span>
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

  // Valider pseudo invité
  const saveBtn = document.getElementById('profile-save-pseudo-btn');
  const pseudoInput = document.getElementById('profile-pseudo-input');

  const handleSave = async () => {
    if (!pseudoInput) return;
    const val = pseudoInput.value.trim();
    if (val.length < 2) {
      if (typeof showToast === 'function') {
        showToast('Le nom de pirate doit contenir au moins 2 caractères.', 'error');
      }
      return;
    }
    if (typeof setStoredPiratePseudo === 'function') {
      setStoredPiratePseudo(val);
    }
    try {
      const raw = localStorage.getItem('sotdle_player_stats');
      const stats = raw ? JSON.parse(raw) : { played: 0, wins: 0, maxStreak: 0 };
      if (typeof saveSupabaseScore === 'function') {
        await saveSupabaseScore(val, stats);
      }
    } catch (e) {}

    refreshProfileBadge();
    if (typeof showToast === 'function') {
      showToast(`Nom de pirate enregistré : ${val} 🏴‍☠️`, 'success');
    }

    const youRow = document.getElementById('lb-row-you');
    if (youRow) {
      const nameCell = youRow.querySelector('.lb-name');
      if (nameCell) nameCell.textContent = `👤 ${val}`;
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

function isClassicSolvedToday() {
  try {
    const today = typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0];
    const raw = localStorage.getItem('sotdle_classic');
    if (raw) {
      const data = JSON.parse(raw);
      return Boolean(data && data.won && (data.date === today));
    }
  } catch (e) {}
  return false;
}

function isSilhouetteNormalSolvedToday() {
  try {
    const today = typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0];
    const rawNormal = localStorage.getItem(`sotdle_silhouette_normal_${today}`);
    if (rawNormal) {
      const data = JSON.parse(rawNormal);
      if (data && data.won) return true;
    }
    const rawLegacy = localStorage.getItem(`sotdle_silhouette_game_${today}`);
    if (rawLegacy) {
      const data = JSON.parse(rawLegacy);
      if (data && data.won && (data.difficulty === 'easy' || data.difficulty === 'normal' || !data.difficulty)) return true;
    }
  } catch (e) {}
  return false;
}

function isSilhouetteHardSolvedToday() {
  try {
    const today = typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0];
    const rawHard = localStorage.getItem(`sotdle_silhouette_hard_${today}`);
    if (rawHard) {
      const data = JSON.parse(rawHard);
      if (data && data.won) return true;
    }
    const rawLegacy = localStorage.getItem(`sotdle_silhouette_game_${today}`);
    if (rawLegacy) {
      const data = JSON.parse(rawLegacy);
      if (data && data.won && data.difficulty === 'hard') return true;
    }
  } catch (e) {}
  return false;
}

function isSilhouetteSolvedToday() {
  // Les deux modes (Normal et Difficile) doivent être réussis pour considérer Silhouette complété à 100%
  return isSilhouetteNormalSolvedToday() && isSilhouetteHardSolvedToday();
}

function isSilhouetteAnySolvedToday() {
  return isSilhouetteNormalSolvedToday() || isSilhouetteHardSolvedToday();
}

function getDailyModesStatus() {
  const classic = isClassicSolvedToday();
  const silhNormal = isSilhouetteNormalSolvedToday();
  const silhHard = isSilhouetteHardSolvedToday();
  const silhCount = (silhNormal ? 1 : 0) + (silhHard ? 1 : 0);
  const silhouette = silhNormal && silhHard;

  return {
    classic,
    silhNormal,
    silhHard,
    silhouette,
    silhCount,
    completedCount: (classic ? 1 : 0) + silhCount,
    totalCount: 3 // 1 Classique + 2 Silhouette (Normal & Difficile) = 3 jeux en tout !
  };
}

/**
 * Met à jour dynamiquement la barre de sélection des modes (style LoLdle)
 */
function updateLoldleModesBar() {
  const status = getDailyModesStatus();
  const currentPath = window.location.pathname.toLowerCase();
  const isClassicPage = currentPath.includes('classic.html');
  const isSilhouettePage = currentPath.includes('silhouette.html');

  // 1. Bouton Mode Classique
  const btnClassic = document.getElementById('lmode-btn-classic');
  const checkClassic = document.getElementById('lcheck-classic');
  if (btnClassic) {
    btnClassic.classList.toggle('active', isClassicPage);
    btnClassic.classList.toggle('is-completed', status.classic);
  }
  if (checkClassic) {
    checkClassic.style.display = status.classic ? 'flex' : 'none';
  }

  // 2. Bouton Mode Silhouette
  const btnSilhouette = document.getElementById('lmode-btn-silhouette');
  const checkSilhouette = document.getElementById('lcheck-silhouette');
  if (btnSilhouette) {
    btnSilhouette.classList.toggle('active', isSilhouettePage);
    btnSilhouette.classList.toggle('is-completed', status.silhouette);
  }
  if (checkSilhouette) {
    checkSilhouette.style.display = status.silhouette ? 'flex' : 'none';
  }

  // 3. Widget d'Accueil (si présent sur index.html)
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
      statusTextEl.innerHTML = `<span style="color:#22c55e;font-weight:700;">${isFr ? 'Tous réussis ! 🏆 (3/3)' : 'All Solved! 🏆 (3/3)'}</span>`;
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

  // Masquer le badge "DÉFI QUOTIDIEN DISPONIBLE" sur la page d'accueil si TOUS les 3 défis sont finis
  const heroBadge = document.getElementById('hero-badge');
  if (heroBadge) {
    const allDone = Boolean(status.completedCount === status.totalCount);
    heroBadge.style.display = allDone ? 'none' : '';
  }
}

// Exportation globale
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

// Auto-démarrage immédiat et résilient dès chargement du script
if (typeof document !== 'undefined') {
  const bootUnified = () => {
    initAuthAutoSync();
    initUnifiedProfileModal();
    refreshProfileBadge();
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


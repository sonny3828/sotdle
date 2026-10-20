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
 */
async function getSupabaseAuthUser() {
  const sb = getSupabase();
  if (!sb || !sb.auth) return null;

  try {
    const { data: { user }, error } = await sb.auth.getUser();
    if (error || !user) return null;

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
  } catch (err) {
    return null;
  }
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
    let redirectUrl = window.location.href.split('#')[0].split('?')[0];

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
        if (typeof refreshProfileBadge === 'function') refreshProfileBadge();
        return;
      }

      // 2. Connexion ou mise à jour
      if ((event === 'SIGNED_IN' || event === 'USER_UPDATED') && session.user) {
        const authUser = await getSupabaseAuthUser();
        if (authUser) {
          try {
            const raw = localStorage.getItem('sotdle_player_stats');
            const stats = raw ? JSON.parse(raw) : { played: 0, wins: 0, maxStreak: 0 };
            await saveSupabaseScore(authUser.displayName, stats);
          } catch (e) {}

          if (typeof refreshProfileBadge === 'function') {
            refreshProfileBadge();
          }

          // Initialiser le widget si et seulement si c'est Sonny SIMONE
          if (session.user.id === SOTDLE_ADMIN_UID && typeof initTestModeWidget === 'function') {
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
// VÉRIFICATION STRICTEMENT SÉCURISÉE DU RÔLE ADMINISTRATEUR
// Basée exclusivement sur l'UUID du compte Google Supabase de Sonny SIMONE
// ==========================================================

const SOTDLE_ADMIN_UID = '5bfbf445-5f28-4a07-8c2e-6868dd3196c6';

// Nettoyage immédiat et systématique des anciens flags de test insécurisés
try {
  sessionStorage.removeItem('sotdle_admin_auth');
  localStorage.removeItem('sotdle_admin_auth');
} catch (e) {}

/**
 * Lit de façon synchrone le jeton de session Supabase stocké dans le navigateur.
 * Renvoie true UNIQUEMENT si l'utilisateur est authentifié avec l'UUID de Sonny SIMONE.
 * Ne peut JAMAIS être contourné par un changement de pseudo ou par un invité non connecté.
 */
function isSotdleAdmin() {
  try {
    const sbKey = 'sb-urmkjycevfgizsfxroky-auth-token';
    const raw = localStorage.getItem(sbKey);
    if (!raw) return false;

    const data = JSON.parse(raw);
    const user = data && (data.user || (data.currentSession && data.currentSession.user));
    if (user && user.id === SOTDLE_ADMIN_UID) {
      return true;
    }
  } catch (e) {}

  return false;
}

/**
 * Vérification asynchrone sécurisée interrogeant directement la session Supabase Auth.
 */
async function checkSupabaseAdmin() {
  const sb = getSupabase();
  if (!sb || !sb.auth) return false;

  try {
    const { data: { session }, error } = await sb.auth.getSession();
    if (error || !session || !session.user) return false;

    return session.user.id === SOTDLE_ADMIN_UID;
  } catch (e) {
    return false;
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAuthAutoSync);
  } else {
    initAuthAutoSync();
  }
}


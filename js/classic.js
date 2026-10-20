/* ============================================================
   SOTDLE — classic.js
   Logique complète du Mode Classique
   ============================================================ */

'use strict';

// ==========================================================
// GESTIONNAIRE DE PERSISTANCE UNIFIÉ (LOCALSTORAGE + COOKIES)
// ==========================================================

function setCookie(name, value, days = 365) {
  try {
    const d = new Date();
    d.setTime(d.getTime() + (days * 24 * 60 * 60 * 1000));
    const expires = "expires=" + d.toUTCString();
    document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)};${expires};path=/;SameSite=Lax`;
  } catch (e) {}
}

function getCookie(name) {
  try {
    const cname = encodeURIComponent(name) + "=";
    const decoded = decodeURIComponent(document.cookie);
    const parts = decoded.split(';');
    for (let i = 0; i < parts.length; i++) {
      let c = parts[i].trim();
      if (c.indexOf(cname) === 0) return c.substring(cname.length, c.length);
    }
  } catch (e) {}
  return null;
}

const Storage = {
  get(key) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) return val;
    } catch (e) {}
    return getCookie(key);
  },
  set(key, val, days = 365) {
    try { localStorage.setItem(key, String(val)); } catch (e) {}
    setCookie(key, String(val), days);
  },
  getJSON(key) {
    const raw = this.get(key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  },
  setJSON(key, obj, days = 365) {
    this.set(key, JSON.stringify(obj), days);
  }
};

// ==========================================================
// ÉTAT DU JEU
// ==========================================================

const STORAGE_KEY = 'sotdle_classic';
const MAX_ATTRS   = ['faction', 'region', 'role', 'species', 'gender'];

let state = {
  answer:     null,     // personnage cible du jour
  guesses:    [],       // liste des devinettes
  gameOver:   false,    // partie terminée
  won:        false,    // victoire
  date:       '',       // date du défi (YYYY-MM-DD)
};

let selectedCharacter = null; // personnage actuellement sélectionné dans l'input
let highlightIndex    = -1;   // index dans la liste de suggestions

// ==========================================================
// INITIALISATION
// ==========================================================

document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initGame();
  initSearch();
  initDate();
  initSotdleNumber();
  initYesterdayCharacter();
  updateCountdown();
  refreshDailySolvers();
  initProfileModal();
  refreshProfileBadge();
  setInterval(updateCountdown, 1000);
});

// ==========================================================
// SYSTÈME DE TEST / DÉBOGAGE LOCAL DU MODE CLASSIQUE
// ==========================================================

function getActiveTestCharacter() {
  // Seul l'administrateur Sonny SIMONE a accès au mode test
  if (typeof isSotdleAdmin === 'function' && !isSotdleAdmin()) {
    return null;
  }

  const params = new URLSearchParams(window.location.search);
  const paramVal = params.get('test') || params.get('char');
  const sessionVal = sessionStorage.getItem('sotdle_test_char_id');
  const raw = paramVal || sessionVal;

  if (raw) {
    const found = CHARACTERS.find(c => 
      String(c.id) === String(raw) || 
      c.name.toLowerCase() === raw.toLowerCase() ||
      (c.aliases && c.aliases.some(a => a.toLowerCase() === raw.toLowerCase()))
    );
    if (found) return found;
  }
  return null;
}

function renderTestBanner(target) {
  const existing = document.getElementById('dev-test-banner');
  if (existing) existing.remove();

  if (!state.isTestMode) return;

  const main = document.getElementById('game-main');
  if (!main) return;

  const banner = document.createElement('div');
  banner.className = 'dev-test-banner';
  banner.id = 'dev-test-banner';
  banner.innerHTML = `
    <div class="dev-test-banner-text">
      <span>👑</span>
      <span><strong>PANNEAU ADMIN (Sonny SIMONE) :</strong> Vous testez "<strong>${target.name}</strong>". Aucune statistique n'est envoyée au classement.</span>
    </div>
    <button type="button" class="dev-test-banner-quit" id="btn-quit-test">Quitter le test ✕</button>
  `;

  main.insertBefore(banner, main.firstChild);

  const quitBtn = document.getElementById('btn-quit-test');
  if (quitBtn) {
    quitBtn.addEventListener('click', () => {
      sessionStorage.removeItem('sotdle_test_char_id');
      const url = new URL(window.location.href);
      url.searchParams.delete('test');
      url.searchParams.delete('char');
      window.location.href = url.pathname;
    });
  }
}

async function initTestModeWidget() {
  // Vérifier si l'utilisateur est admin (Sonny SIMONE)
  let isAdmin = typeof isSotdleAdmin === 'function' && isSotdleAdmin();
  if (!isAdmin && typeof checkSupabaseAdmin === 'function') {
    isAdmin = await checkSupabaseAdmin();
  }

  // Si pas administrateur, ne RIEN afficher aux joueurs
  if (!isAdmin) {
    const existing = document.getElementById('dev-test-widget');
    if (existing) existing.remove();
    return;
  }

  if (document.getElementById('dev-test-widget')) return;

  const widget = document.createElement('div');
  widget.className = 'dev-test-widget';
  widget.id = 'dev-test-widget';
  widget.innerHTML = `
    <button type="button" class="dev-test-toggle-btn" id="dev-test-toggle-btn" title="Panneau Admin (Sonny SIMONE)">
      👑 Test Admin
    </button>
    <div class="dev-test-panel" id="dev-test-panel">
      <div class="dev-test-header">
        <div class="dev-test-title">👑 Test Admin (Sonny)</div>
        <button type="button" class="dev-test-close" id="dev-test-close" aria-label="Fermer">✕</button>
      </div>
      <div class="dev-test-disclaimer">
        ⚡ <strong>Réservé à Sonny SIMONE :</strong> Choisissez n'importe quel personnage pour tester ses indices en direct. <em>Les autres joueurs voient toujours le vrai défi du jour.</em>
      </div>
      <div class="dev-test-form-group">
        <label class="dev-test-label" for="dev-test-select">Choisir un Personnage (${CHARACTERS.length} dispo) :</label>
        <select class="dev-test-select" id="dev-test-select"></select>
      </div>
      <div class="dev-test-actions">
        <button type="button" class="dev-test-btn dev-test-btn-apply" id="dev-test-apply-btn">
          🎯 Charger ce Personnage
        </button>
        <button type="button" class="dev-test-btn dev-test-btn-reset" id="dev-test-reset-btn">
          🔄 Revenir au Pirate du Jour
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(widget);

  const select = document.getElementById('dev-test-select');
  const sorted = [...CHARACTERS].sort((a, b) => a.name.localeCompare(b.name, 'fr'));
  sorted.forEach(char => {
    const opt = document.createElement('option');
    opt.value = char.id;
    opt.textContent = `${char.emoji || '🏴‍☠️'} ${char.name} (${char.faction} • ${char.role})`;
    if (state.answer && state.answer.id === char.id) {
      opt.selected = true;
    }
    select.appendChild(opt);
  });

  const toggleBtn = document.getElementById('dev-test-toggle-btn');
  const panel = document.getElementById('dev-test-panel');
  const closeBtn = document.getElementById('dev-test-close');

  toggleBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
  });

  closeBtn.addEventListener('click', () => {
    panel.classList.remove('open');
  });

  document.addEventListener('click', (e) => {
    if (!widget.contains(e.target)) {
      panel.classList.remove('open');
    }
  });

  document.getElementById('dev-test-apply-btn').addEventListener('click', () => {
    const chosenId = select.value;
    sessionStorage.setItem('sotdle_test_char_id', chosenId);
    const url = new URL(window.location.href);
    url.searchParams.set('test', chosenId);
    window.location.href = url.toString();
  });

  document.getElementById('dev-test-reset-btn').addEventListener('click', () => {
    sessionStorage.removeItem('sotdle_test_char_id');
    const url = new URL(window.location.href);
    url.searchParams.delete('test');
    url.searchParams.delete('char');
    window.location.href = url.pathname;
  });
}

function initGame() {
  const testChar = getActiveTestCharacter();
  if (testChar) {
    state.answer = testChar;
    state.isTestMode = true;
  } else {
    state.answer = getDailyCharacter();
    state.isTestMode = false;
  }

  renderTestBanner(state.answer);

  const today = getTodayString();
  const saved = loadState();

  if (saved && (state.isTestMode || saved.date === today)) {
    // Reprendre la partie
    state.guesses  = saved.guesses  || [];
    state.gameOver = saved.gameOver || false;
    state.won      = saved.won      || false;
    state.date     = today;
  } else {
    // Nouvelle partie
    state = { answer: state.answer, guesses: [], gameOver: false, won: false, date: today, isTestMode: state.isTestMode };
  }

  // Rendre toutes les devinettes précédentes (sans animation)
  state.guesses.forEach(g => renderGuessRow(g, false));
  updateAttemptCounter();

  // Si la partie est déjà terminée, appliquer l'UI
  if (state.gameOver) {
    applyGameOverUI();
    if (state.won && !state.isTestMode) {
      recordRealDailyWin();
    }
    setTimeout(() => showResultOverlay(), 600);
  }

  // Initialiser le panneau de test
  initTestModeWidget();
}

// ==========================================================
// NAVBAR — scroll & hamburger
// ==========================================================

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileNav    = document.getElementById('mobile-nav');

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 10);
  }, { passive: true });

  if (hamburgerBtn && mobileNav) {
    hamburgerBtn.addEventListener('click', () => {
      const open = mobileNav.classList.toggle('open');
      hamburgerBtn.setAttribute('aria-expanded', String(open));
      mobileNav.setAttribute('aria-hidden', String(!open));
    });
  }
}

// ==========================================================
// ==========================================================
// DATE & FUSEAU EUROPE (UTC+2)
// ==========================================================

/**
 * Retourne la date courante (YYYY-MM-DD) synchronisée sur le fuseau Europe (UTC+2).
 */
function getTodayString() {
  const utc2 = new Date(Date.now() + 2 * 3600000);
  const y = utc2.getUTCFullYear();
  const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function initDate() {
  const el = document.getElementById('date-display');
  if (!el) return;
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const utc2 = new Date(Date.now() + 2 * 3600000);
  el.textContent = utc2.toLocaleDateString(isFr ? 'fr-FR' : 'en-US', {
    timeZone: 'UTC',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

/**
 * Affiche le numéro de l'édition du Sotdle du jour (incrémenté de 1 chaque jour).
 */
function initSotdleNumber() {
  const sotdleNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
  const badgeNumEl = document.getElementById('sotdle-badge-number');
  if (badgeNumEl) badgeNumEl.textContent = `#${sotdleNum}`;
  const editionTagEl = document.getElementById('sotdle-edition-tag');
  if (editionTagEl) editionTagEl.textContent = `#${sotdleNum}`;
}

/**
 * Initialise l'affichage et l'accordéon du personnage d'hier.
 */
function initYesterdayCharacter() {
  const sotdleNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
  const card = document.getElementById('yesterday-card');
  const toggleBtn = document.getElementById('yesterday-toggle-btn');
  const drawer = document.getElementById('yesterday-drawer');
  const actionText = document.getElementById('yesterday-action-text');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  // Si nous sommes au Jour 1 (lancement), il n'y a pas encore de personnage d'hier
  if (sotdleNum <= 1) {
    const numEl = document.getElementById('yesterday-number');
    if (numEl) numEl.textContent = isFr ? 'Jour 1' : 'Day 1';
    const nameEl = document.getElementById('yesterday-char-name');
    if (nameEl) nameEl.textContent = isFr ? 'Premier jour de Sotdle ! 🎉' : 'First day of Sotdle! 🎉';
    if (actionText) actionText.textContent = isFr ? 'Lancement' : 'Launch';

    if (drawer) {
      drawer.innerHTML = `
        <div style="text-align: center; padding: 0.6rem 0.5rem; color: var(--gold-bright); font-family: var(--font-heading); font-size: 0.88rem; line-height: 1.5;">
          ${isFr ? `⚓ Bienvenue moussaillon ! Aujourd'hui marque le tout premier jour officiel de Sotdle (Défi #1).<br/>
          <span style="font-size: 0.8rem; color: var(--text-muted); font-family: var(--font-body);">Le personnage d'hier et ses indices apparaîtront ici dès demain à minuit (UTC+2) !</span>` : `⚓ Welcome sailor! Today marks the very first official day of Sotdle (Challenge #1).<br/>
          <span style="font-size: 0.8rem; color: var(--text-muted); font-family: var(--font-body);">Yesterday's character and clues will appear here starting tomorrow at midnight (UTC+2)!</span>`}
        </div>
      `;
    }

    if (toggleBtn && drawer && card) {
      toggleBtn.onclick = () => {
        const isOpen = card.classList.toggle('open');
        drawer.style.display = isOpen ? 'block' : 'none';
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
        if (actionText) actionText.textContent = isOpen ? (isFr ? 'Masquer' : 'Hide') : (isFr ? 'Lancement' : 'Launch');
      };
    }
    return;
  }

  const yesterdayChar = typeof getYesterdayCharacter === 'function' ? getYesterdayCharacter() : null;
  const yesterdayNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(-1) : 1;

  const numEl = document.getElementById('yesterday-number');
  if (numEl) numEl.textContent = `#${yesterdayNum}`;

  if (!yesterdayChar) return;

  const primaryName = isFr ? (yesterdayChar.nameFr || yesterdayChar.name) : yesterdayChar.name;
  const roleText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterdayChar, 'role') : yesterdayChar.role;
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterdayChar, 'faction') : yesterdayChar.faction;
  const regionText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterdayChar, 'region') : yesterdayChar.region;
  const speciesText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterdayChar, 'species') : yesterdayChar.species;
  const genderText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterdayChar, 'gender') : yesterdayChar.gender;

  const nameEl = document.getElementById('yesterday-char-name');
  if (nameEl) nameEl.textContent = primaryName;
  const fullNameEl = document.getElementById('yesterday-full-name');
  if (fullNameEl) fullNameEl.textContent = primaryName;
  const pillEl = document.getElementById('yesterday-role-pill');
  if (pillEl) pillEl.textContent = roleText;

  const imgEl = document.getElementById('yesterday-avatar-img');
  const fallbackEl = document.getElementById('yesterday-avatar-fallback');
  if (fallbackEl) {
    fallbackEl.textContent = yesterdayChar.emoji || '🏴‍☠️';
  }

  if (yesterdayChar.image && imgEl) {
    imgEl.src = yesterdayChar.image;
    imgEl.alt = primaryName;
    imgEl.style.display = 'block';
    if (fallbackEl) fallbackEl.style.display = 'none';
    imgEl.onerror = () => {
      imgEl.style.display = 'none';
      if (fallbackEl) fallbackEl.style.display = 'flex';
    };
  } else if (fallbackEl) {
    fallbackEl.style.display = 'flex';
    if (imgEl) imgEl.style.display = 'none';
  }

  const fEl = document.getElementById('yesterday-attr-faction');
  if (fEl) fEl.textContent = factionText || '—';
  const rEl = document.getElementById('yesterday-attr-region');
  if (rEl) rEl.textContent = regionText || '—';
  const sEl = document.getElementById('yesterday-attr-species');
  if (sEl) sEl.textContent = speciesText || '—';
  const gEl = document.getElementById('yesterday-attr-gender');
  if (gEl) gEl.textContent = genderText || '—';

  // Toggle accordéon fiche d'hier
  if (toggleBtn && drawer && card) {
    toggleBtn.onclick = () => {
      const isOpen = card.classList.toggle('open');
      drawer.style.display = isOpen ? 'block' : 'none';
      toggleBtn.setAttribute('aria-expanded', String(isOpen));
      if (actionText) actionText.textContent = isOpen ? (isFr ? 'Masquer' : 'Hide') : (isFr ? 'Voir la fiche' : 'View sheet');
    };
  }
}

/**
 * Formatage ordinal (1er / 1st, 2ème / 2nd, etc.).
 */
function formatOrdinal(n) {
  const num = parseInt(n, 10);
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  if (isFr) {
    if (isNaN(num) || num <= 1) return '1er';
    return `${num}ème`;
  } else {
    if (num === 1) return '1st';
    if (num === 2) return '2nd';
    if (num === 3) return '3rd';
    return `${num}th`;
  }
}

/**
 * Médaille correspondant au rang.
 */
function getRankMedal(n) {
  const num = parseInt(n, 10);
  if (num === 1) return '🥇';
  if (num === 2) return '🥈';
  if (num === 3) return '🥉';
  return '🏆';
}

/**
 * Récupère le rang enregistré du joueur pour le défi d'aujourd'hui.
 */
function getDailySolverRank() {
  const today = getTodayString();
  const stored = Storage.get(`sotdle_solver_rank_${today}`);
  return stored ? parseInt(stored, 10) : null;
}

/**
 * Calcule les millisecondes restantes avant minuit (00:00:00) UTC+2.
 */
function getMsUntilNextMidnightUTC2() {
  const utc2 = new Date(Date.now() + 2 * 3600000);
  const elapsedMs = (utc2.getUTCHours() * 3600 + utc2.getUTCMinutes() * 60 + utc2.getUTCSeconds()) * 1000 + utc2.getUTCMilliseconds();
  return 86400000 - elapsedMs;
}

function updateCountdown() {
  const diff = getMsUntilNextMidnightUTC2();

  // Nouveau jour à minuit UTC+2 -> rechargement de la page
  if (diff <= 1000) {
    location.reload();
    return;
  }

  const h = Math.floor(diff / 3600000);
  const m = Math.floor((diff % 3600000) / 60000);
  const s = Math.floor((diff % 60000) / 1000);
  const str = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;

  document.querySelectorAll('.next-countdown-val').forEach(el => {
    el.textContent = str;
  });
  const el = document.getElementById('next-countdown');
  if (el) el.textContent = str;
}

// ==========================================================
// COMPTEUR RÉEL DE PIRATES DU JOUR (AUCUNE SIMULATION)
// ==========================================================

const SOLVERS_CONFIG = {
  getDailyKey: () => `sotdle_v1_classic_${getTodayString()}`,
  apiBase: 'https://countapi.mileshilliard.com/api/v1'
};

let dailySolversCount = 0;

/**
 * Récupère le nombre réel de joueurs ayant trouvé le pirate du jour via le serveur central.
 * Synchronisé avec le fuseau Europe (Minuit UTC+2).
 */
async function refreshDailySolvers() {
  const key = SOLVERS_CONFIG.getDailyKey();
  const today = getTodayString();
  let count = null;

  // 1. Tenter la lecture depuis Supabase Cloud en priorité si configuré
  if (typeof fetchSupabaseDailySolvers === 'function') {
    try {
      const sbCount = await fetchSupabaseDailySolvers(today);
      if (typeof sbCount === 'number') {
        count = sbCount;
      }
    } catch (e) {}
  }

  // 2. Si Supabase n'est pas encore configuré, interroger le serveur CountAPI
  if (count === null) {
    try {
      const res = await fetch(`${SOLVERS_CONFIG.apiBase}/get/${encodeURIComponent(key)}`);
      if (res.ok) {
        const data = await res.json();
        count = typeof data.value === 'number' ? data.value : 0;
      } else if (res.status === 404) {
        count = 0;
      }
    } catch (e) {
      console.warn('API distante non joignable, lecture locale/cookies :', e);
      count = parseInt(Storage.get(key) || '0', 10);
    }
  }

  // Si le joueur actuel a déjà gagné aujourd'hui, le compteur ne peut PAS être inférieur à 1
  const wonToday = state.won || Storage.get(`sotdle_won_${today}`) === 'true';
  if (wonToday) {
    count = Math.max(count || 0, 1);
  }

  dailySolversCount = count || 0;
  Storage.set(key, String(dailySolversCount));
  updateSolversUI(dailySolversCount);
}

/**
 * Met à jour le badge de victoire si la fenêtre est ouverte.
 */
function updateWinRankBadge(myRank) {
  const badge = document.getElementById('result-solver-rank-badge');
  if (badge && myRank) {
    const medalEl = badge.querySelector('.rank-badge-medal');
    const ordinalEl = badge.querySelector('.rank-badge-ordinal');
    if (medalEl) medalEl.textContent = getRankMedal(myRank);
    if (ordinalEl) ordinalEl.textContent = formatOrdinal(myRank);
  }
}

/**
 * Enregistre une vraie victoire dans le compteur central en ligne.
 * Sauvegarde le rang du joueur (1er, 2ème, 20ème...) pour aujourd'hui.
 */
async function recordRealDailyWin() {
  if (state.isTestMode) {
    updateSolversUI(dailySolversCount, 1);
    showToast("🧪 Mode Test : Victoire test validée ! (Non enregistrée au serveur)");
    return 1;
  }

  const key = SOLVERS_CONFIG.getDailyKey();
  const today = getTodayString();
  const wonKey = `sotdle_won_${today}`;
  const sentKey = `sotdle_server_sent_${today}`;
  const rankKey = `sotdle_solver_rank_${today}`;

  // Enregistrer immédiatement la victoire
  Storage.set(wonKey, 'true');

  let myRank = parseInt(Storage.get(rankKey) || '0', 10);
  if (!myRank) {
    dailySolversCount = Math.max(dailySolversCount + 1, 1);
    myRank = dailySolversCount;
    Storage.set(rankKey, String(myRank));
  }

  Storage.set(key, String(dailySolversCount));
  updateSolversUI(dailySolversCount, myRank);

  // Vérifier si la requête au serveur distant a déjà été comptabilisée aujourd'hui
  if (Storage.get(sentKey) === 'true') {
    return myRank;
  }
  Storage.set(sentKey, 'true');

  // 1. Enregistrer dans Supabase Cloud si configuré
  if (typeof incrementSupabaseDailySolver === 'function') {
    try {
      const sbNew = await incrementSupabaseDailySolver(today);
      if (typeof sbNew === 'number') {
        dailySolversCount = Math.max(dailySolversCount, sbNew);
        Storage.set(key, String(dailySolversCount));
        myRank = sbNew;
        Storage.set(rankKey, String(myRank));
        updateSolversUI(dailySolversCount, myRank);
        updateWinRankBadge(myRank);
        return myRank;
      }
    } catch (e) {}
  }

  // 2. Repli automatique sur l'API CountAPI
  try {
    const res = await fetch(`${SOLVERS_CONFIG.apiBase}/hit/${encodeURIComponent(key)}`);
    if (res.ok) {
      const data = await res.json();
      if (typeof data.value === 'number') {
        dailySolversCount = Math.max(dailySolversCount, data.value);
        Storage.set(key, String(dailySolversCount));
        myRank = dailySolversCount;
        Storage.set(rankKey, String(myRank));
        updateSolversUI(dailySolversCount, myRank);
        updateWinRankBadge(myRank);
      }
    }
  } catch (e) {
    console.warn('API distante injoignable, incrément sauvegardé en local/cookies :', e);
  }

  return myRank;
}

function updateSolversUI(count, myRank) {
  const formatted = count.toLocaleString('fr-FR');
  const badgeCount = document.getElementById('solvers-count');
  if (badgeCount) badgeCount.textContent = formatted;
  const modalCount = document.getElementById('modal-solvers-count');
  if (modalCount) modalCount.textContent = formatted;

  const rank = myRank || getDailySolverRank();
  const bannerRank = document.getElementById('solved-banner-rank');
  if (bannerRank && rank) {
    bannerRank.innerHTML = `Tu as été le <strong>${formatOrdinal(rank)}</strong> pirate à trouver aujourd'hui !`;
    bannerRank.style.display = 'block';
  }
}

// ==========================================================
// STATISTIQUES RÉELLES DU JOUEUR (LOCALSTORAGE + COOKIES)
// ==========================================================

const PLAYER_STATS_KEY = 'sotdle_player_stats';

function getPlayerStats() {
  const saved = Storage.getJSON(PLAYER_STATS_KEY);
  if (saved) return saved;
  return {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    lastWinDate: null
  };
}

function getYesterdayString() {
  const utc2Yesterday = new Date(Date.now() + 2 * 3600000 - 86400000);
  const y = utc2Yesterday.getUTCFullYear();
  const m = String(utc2Yesterday.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2Yesterday.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function recordPlayerStats(won) {
  const stats = getPlayerStats();
  if (state.isTestMode) return stats; // Ne pas altérer les statistiques réelles du joueur

  const today = getTodayString();
  const recordedKey = `sotdle_stats_recorded_${today}`;

  if (Storage.get(recordedKey) === 'true') {
    return stats;
  }
  Storage.set(recordedKey, 'true');

  stats.played += 1;

  if (won) {
    stats.wins += 1;
    const yesterday = getYesterdayString();
    if (stats.lastWinDate === yesterday) {
      stats.currentStreak += 1;
    } else if (stats.lastWinDate === today) {
      // Déjà enregistré
    } else {
      stats.currentStreak = 1;
    }
    stats.lastWinDate = today;
    if (stats.currentStreak > stats.maxStreak) {
      stats.maxStreak = stats.currentStreak;
    }
  } else {
    stats.currentStreak = 0;
  }

  Storage.setJSON(PLAYER_STATS_KEY, stats);
  return stats;
}

// ==========================================================
// RECHERCHE & SUGGESTIONS
// ==========================================================

function initSearch() {
  const input       = document.getElementById('search-input');
  const clearBtn    = document.getElementById('search-clear');
  const guessBtn    = document.getElementById('guess-btn');
  const suggestions = document.getElementById('suggestions-list');

  if (!input) return;

  input.addEventListener('input', () => {
    const q = input.value.trim();
    selectedCharacter = null;
    guessBtn.disabled = true;
    input.classList.toggle('has-value', q.length > 0);

    if (q.length < 1) {
      hideSuggestions();
      return;
    }
    showSuggestions(q);
  });

  input.addEventListener('keydown', (e) => {
    const items = suggestions.querySelectorAll('.suggestion-item:not(.already-guessed)');
    if (!items.length) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      highlightIndex = Math.min(highlightIndex + 1, items.length - 1);
      updateHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      highlightIndex = Math.max(highlightIndex - 1, -1);
      updateHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightIndex >= 0 && items[highlightIndex]) {
        items[highlightIndex].click();
      } else if (selectedCharacter) {
        submitGuess();
      }
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    input.classList.remove('has-value');
    selectedCharacter = null;
    guessBtn.disabled = true;
    hideSuggestions();
    input.focus();
  });

  guessBtn?.addEventListener('click', submitGuess);

  // Fermer les suggestions en cliquant ailleurs
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-container')) hideSuggestions();
  });
}

function showSuggestions(query) {
  const list  = document.getElementById('suggestions-list');
  const input = document.getElementById('search-input');
  if (!list) return;

  const q       = query.toLowerCase();
  const isFr    = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const guessed = new Set(state.guesses.map(g => g.name));

  // Récupérer tous les personnages qui contiennent la recherche (nom FR, nom EN ou alias)
  const matches = CHARACTERS.filter(c =>
    (c.name && c.name.toLowerCase().includes(q)) ||
    (c.nameFr && c.nameFr.toLowerCase().includes(q)) ||
    (c.aliases && c.aliases.some(a => a.toLowerCase().includes(q)))
  );

  if (!matches.length) {
    hideSuggestions();
    return;
  }

  // Trier : correspondances prioritaires selon la langue active
  matches.sort((a, b) => {
    const aMain = (isFr ? (a.nameFr || a.name) : a.name).toLowerCase();
    const bMain = (isFr ? (b.nameFr || b.name) : b.name).toLowerCase();

    const getScore = (name) => {
      if (name.startsWith(q)) return 0;
      const words = name.split(/\s+/);
      if (words.some(w => w.startsWith(q))) return 1;
      if (name.includes(q)) return 2;
      return 3;
    };

    const diff = getScore(aMain) - getScore(bMain);
    if (diff !== 0) return diff;
    return aMain.localeCompare(bMain);
  });

  list.innerHTML = '';
  highlightIndex = -1;

  matches.forEach((char, i) => {
    const li = document.createElement('li');
    li.className = 'suggestion-item' + (guessed.has(char.name) ? ' already-guessed' : '');
    li.setAttribute('role', 'option');
    li.setAttribute('id', `suggestion-${i}`);
    li.setAttribute('aria-selected', 'false');

    const primaryName = isFr ? (char.nameFr || char.name) : char.name;
    const secondaryName = isFr ? char.name : (char.nameFr || '');

    const re = new RegExp(`(${escapeRegex(query)})`, 'gi');
    let nameHtml = primaryName.replace(re, '<span class="suggestion-highlight">$1</span>');

    if (secondaryName && secondaryName !== primaryName) {
      const aliasHighlighted = secondaryName.replace(re, '<span class="suggestion-highlight">$1</span>');
      nameHtml += ` <span class="suggestion-alias">(${aliasHighlighted})</span>`;
    }

    const hasImg = Boolean(char.image);

    li.innerHTML = `
      <div class="suggestion-avatar">
        ${hasImg ? `<img src="${char.image}" alt="${primaryName}" class="suggestion-img" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />` : ''}
        <span class="suggestion-emoji" style="${hasImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${char.emoji}</span>
      </div>
      <div class="suggestion-info">
        <span class="suggestion-name">${nameHtml}</span>
      </div>
    `;

    // Empêcher l'input de perdre le focus avant que le clic ne soit pris en compte
    li.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });

    li.addEventListener('click', (e) => {
      e.stopPropagation();
      if (guessed.has(char.name)) {
        showToast(isFr ? 'Ce personnage a déjà été deviné !' : 'This character has already been guessed!', 'error');
        return;
      }
      selectCharacter(char);
    });

    list.appendChild(li);
  });

  list.hidden = false;
  input.setAttribute('aria-expanded', 'true');
}

function hideSuggestions() {
  const list  = document.getElementById('suggestions-list');
  const input = document.getElementById('search-input');
  if (list)  list.hidden = true;
  if (input) input.setAttribute('aria-expanded', 'false');
  highlightIndex = -1;
}

function updateHighlight(items) {
  items.forEach((el, i) => {
    el.setAttribute('aria-selected', i === highlightIndex ? 'true' : 'false');
    if (i === highlightIndex) el.scrollIntoView({ block: 'nearest' });
  });
}

function selectCharacter(char) {
  selectedCharacter = char;
  const input    = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  const isFr     = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (input) {
    input.value = isFr ? (char.nameFr || char.name) : char.name;
    input.classList.add('has-value');
  }

  if (guessBtn) guessBtn.disabled = false;
  hideSuggestions();
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ==========================================================
// LOGIQUE DE JEU
// ==========================================================

function submitGuess() {
  if (!selectedCharacter || state.gameOver) return;

  const already = state.guesses.some(g => g.name === selectedCharacter.name);
  if (already) {
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    showToast(isFr ? 'Ce personnage a déjà été deviné !' : 'This character has already been guessed!', 'error');
    return;
  }

  // Comparer avec la réponse
  const result = compareCharacters(selectedCharacter, state.answer);

  // Ajouter à l'état
  state.guesses.push(result);

  if (result.isCorrect) {
    state.gameOver = true;
    state.won      = true;
    applyGameOverUI();
    recordRealDailyWin();
    recordPlayerStats(true);
  }

  // Sauvegarder
  saveState();
  updateAttemptCounter();

  // Vider l'input
  const input    = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  if (input)    { input.value = ''; input.classList.remove('has-value'); }
  if (guessBtn) guessBtn.disabled = true;
  selectedCharacter = null;
  hideSuggestions();

  // Masquer empty state
  const emptyState = document.getElementById('empty-state');
  if (emptyState) emptyState.style.display = 'none';

  // Rendre la ligne
  renderGuessRow(result, true);

  // Fin de partie
  if (state.gameOver) {
    setTimeout(() => showResultOverlay(), result.isCorrect ? 1400 : 600);
  }
}

// ==========================================================
// RENDU DES LIGNES
// ==========================================================

function renderGuessRow(result, animate) {
  const area = document.getElementById('guesses-area');
  if (!area) return;

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  // Masquer l'état vide
  const emptyState = document.getElementById('empty-state');
  if (emptyState) emptyState.style.display = 'none';

  const row = document.createElement('div');
  row.className = 'guess-row';
  row.setAttribute('role', 'row');

  // Cellule nom
  const nameCell = document.createElement('div');
  nameCell.className = 'guess-cell-name';
  nameCell.setAttribute('role', 'cell');
  const charData = typeof CHARACTERS !== 'undefined' ? CHARACTERS.find(c => c.name === result.name || c.id === result.id) : null;
  const primaryName = isFr ? (charData?.nameFr || result.nameFr || result.name) : (charData?.name || result.name);
  const secondaryName = isFr ? (charData?.name || result.name) : (charData?.nameFr || '');
  const imageSrc = result.image || (charData && charData.image) || '';
  const hasImg   = Boolean(imageSrc);

  nameCell.innerHTML = `
    <div class="guess-char-avatar">
      ${hasImg ? `<img src="${imageSrc}" alt="${primaryName}" class="guess-char-img" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />` : ''}
      <span class="guess-char-emoji" style="${hasImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${result.emoji}</span>
    </div>
    <div style="display:flex; flex-direction:column; line-height:1.2;">
      <span class="guess-char-name" title="${primaryName}">${primaryName}</span>
      ${secondaryName && secondaryName !== primaryName ? `<span style="font-size:0.65rem; color:var(--text-dim); font-family:var(--font-heading);">${secondaryName}</span>` : ''}
    </div>
  `;
  row.appendChild(nameCell);

  // Attributs
  const attrs = [
    { key: 'faction', label: isFr ? 'Faction' : 'Faction' },
    { key: 'region',  label: isFr ? 'Région' : 'Region' },
    { key: 'role',    label: isFr ? 'Rôle' : 'Role' },
    { key: 'species', label: isFr ? 'Espèce' : 'Species' },
    { key: 'gender',  label: isFr ? 'Genre' : 'Gender' },
  ];

  attrs.forEach(({ key, label }, idx) => {
    const attr = result[key];
    const cell = document.createElement('div');
    cell.className = `guess-cell cell-${attr.status}`;
    cell.setAttribute('role', 'cell');

    let localizedValue = attr.value;
    if (typeof getLocalizedField === 'function' && charData) {
      localizedValue = getLocalizedField(charData, key);
    }

    cell.setAttribute('aria-label', `${label}: ${localizedValue} - ${attr.status}`);

    // Icône de statut
    const statusIcon = document.createElement('span');
    statusIcon.className = 'cell-status-icon';
    statusIcon.setAttribute('aria-hidden', 'true');
    statusIcon.textContent = attr.status === 'correct' ? '✓' : attr.status === 'close' ? '~' : '✗';

    // Texte
    const text = document.createElement('span');
    text.textContent = localizedValue;

    cell.appendChild(statusIcon);
    cell.appendChild(text);

    if (animate) {
      cell.classList.add('flip');
      cell.style.animationDelay = `${idx * 0.12}s`;
    }

    row.appendChild(cell);
  });

  area.appendChild(row);

  // Scroll vers la nouvelle ligne
  if (animate) {
    setTimeout(() => {
      row.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 200);
  }
}

function rerenderAllGuesses() {
  const area = document.getElementById('guesses-area');
  if (!area) return;
  area.querySelectorAll('.guess-row').forEach(r => r.remove());
  state.guesses.forEach(g => renderGuessRow(g, false));
  const emptyState = document.getElementById('empty-state');
  if (emptyState) {
    emptyState.style.display = state.guesses.length === 0 ? 'block' : 'none';
  }
}

// Réagir immédiatement aux changements de langue
window.addEventListener('languagechange', () => {
  try { initDate(); } catch (e) {}
  try { rerenderAllGuesses(); } catch (e) {}
  try { initYesterdayCharacter(); } catch (e) {}
  if (state.gameOver) {
    const overlay = document.getElementById('result-overlay');
    if (overlay && overlay.classList.contains('visible')) {
      showResultOverlay();
    }
  }
});

function updateAttemptCounter() {
  const el = document.getElementById('attempts-used');
  if (el) el.textContent = state.guesses.length;
}

// ==========================================================
// OVERLAY RÉSULTAT
// ==========================================================

function showResultOverlay() {
  const overlay = document.getElementById('result-overlay');
  const card    = document.getElementById('result-card');
  if (!overlay || !card) return;

  const attempts  = state.guesses.length;
  const won       = state.won;
  const stats     = getPlayerStats();
  const sotdleNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
  const myRank    = getDailySolverRank() || dailySolversCount || 1;

  // Construire la grille emoji à partager
  const emojiGrid = buildShareGrid();

  const ans = state.answer;
  const hasAnsImg = Boolean(ans && ans.image);

  card.innerHTML = `
    <button class="result-close-corner" id="modal-corner-close" aria-label="Fermer la fenêtre" title="Fermer">✕</button>

    <div class="result-header">
      <div class="result-emoji" aria-hidden="true">${won ? '🏆' : '💀'}</div>
      <h2 class="result-title ${won ? 'win' : 'lose'}">
        ${won ? 'Victoire, Légende !' : 'Défaite, Pirate...'}
      </h2>
      ${won ? `
      <div class="result-solver-rank-badge" id="result-solver-rank-badge">
        <span class="rank-badge-medal">${getRankMedal(myRank)}</span>
        <div class="rank-badge-text">
          Tu es le <strong class="rank-badge-ordinal">${formatOrdinal(myRank)}</strong> pirate à avoir trouvé aujourd'hui !
        </div>
      </div>
      ` : ''}
    </div>

    <div class="result-answer">
      <div class="result-char-showcase">
        <div class="result-char-card">
          ${hasAnsImg ? `<img src="${ans.image}" alt="${ans.name}" class="result-char-full-img" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />` : ''}
          <span class="result-char-fallback-emoji" style="${hasAnsImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${ans ? ans.emoji : '🏴‍☠️'}</span>
        </div>
        <div class="result-answer-details">
          <div class="result-answer-label">Personnage du jour • Sotdle #${sotdleNum}</div>
          <div class="result-answer-name">${ans ? ans.name : ''}</div>
          <div class="result-answer-sub">${ans ? `${ans.faction} • ${ans.role}` : ''}</div>
          <div class="result-answer-sub">${ans ? `${ans.region}` : ''}</div>
        </div>
      </div>
    </div>

    <div class="result-stats">
      <div class="result-stat">
        <div class="result-stat-val">${attempts}</div>
        <div class="result-stat-label">Tentative${attempts > 1 ? 's' : ''}</div>
      </div>
      <div class="result-stat">
        <div class="result-stat-val">${won ? getScoreEmoji(attempts) : '☠️'}</div>
        <div class="result-stat-label">Score</div>
      </div>
      <div class="result-stat">
        <div class="result-stat-val">${stats.currentStreak}</div>
        <div class="result-stat-label">Série</div>
      </div>
      <div class="result-stat">
        <div class="result-stat-val">${stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 0}%</div>
        <div class="result-stat-label">Victoires</div>
      </div>
    </div>

    <div class="result-share-grid" aria-label="Résultat à partager">${emojiGrid}</div>

    <!-- Carte communauté et compte à rebours minuit UTC+2 -->
    <div class="result-community-card">
      <div class="result-community-solvers">
        <span class="live-pulse" aria-hidden="true"></span>
        <span><strong id="modal-solvers-count">${dailySolversCount.toLocaleString('fr-FR')}</strong> pirates ont trouvé</span>
      </div>
      <div class="result-reset-timer">
        <span>Reset dans :</span>
        <span class="next-countdown-val countdown-glow result-reset-val">--:--:--</span>
      </div>
    </div>

    <!-- Carte Profil Pirate & Classement -->
    <div class="result-pirate-card">
      <div class="pirate-card-header">
        <span class="pirate-card-icon">🏴‍☠️</span>
        <div class="pirate-card-title-group">
          <div class="pirate-card-title">Classement des Pirates</div>
          <div class="pirate-card-sub" id="modal-pirate-status">Enregistre ton nom pour figurer au Panthéon mondial !</div>
        </div>
      </div>

      <!-- Saisie du pseudo libre -->
      <div class="pirate-pseudo-input-row" id="modal-pseudo-row">
        <input type="text" id="modal-pseudo-input" class="pirate-pseudo-input" placeholder="Ton nom de pirate..." maxlength="22" autocomplete="off" />
        <button type="button" id="modal-save-pseudo-btn" class="save-pseudo-btn">Enregistrer</button>
      </div>

      <!-- État connecté -->
      <div class="pirate-connected-row" id="modal-connected-row" style="display: none;">
        <img id="modal-user-avatar" class="connected-user-avatar" src="" alt="Avatar" />
        <div class="connected-user-info">
          <div class="connected-user-name" id="modal-user-name"></div>
          <div class="connected-user-badge" id="modal-user-badge">Compte Lié ✓</div>
        </div>
        <button type="button" id="modal-btn-signout" class="btn-signout" title="Se déconnecter">Déconnexion</button>
      </div>

      <!-- Connexion facultative Discord & Google -->
      <div class="pirate-auth-optional" id="modal-auth-optional">
        <div class="auth-optional-divider">
          <span>OU LIER UN COMPTE (FACULTATIF)</span>
        </div>
        <p class="auth-optional-desc">Pour sécuriser ton pseudo et synchroniser tes victoires sur tous tes appareils :</p>
        <div class="auth-oauth-btns">
          <button type="button" class="btn-oauth btn-oauth-discord" id="modal-oauth-discord">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
            </svg>
            <span>Discord</span>
          </button>
          <button type="button" class="btn-oauth btn-oauth-google" id="modal-oauth-google">
            <svg width="18" height="18" viewBox="0 0 24 24">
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

    <div class="result-actions">
      <button class="result-btn result-btn-share" id="share-btn">
        📋 Copier résultat
      </button>
      <button class="result-btn result-btn-retry" id="close-overlay-btn">
        👁 Voir mes réponses
      </button>
    </div>
  `;

  overlay.classList.add('visible');
  overlay.setAttribute('aria-hidden', 'false');
  updateCountdown();
  updateSolversUI(dailySolversCount);

  // Initialiser la carte pirate du modal de victoire
  setupResultPirateCard(stats);

  // Focus trap
  card.querySelector('.result-btn-share')?.focus();

  // Bouton copier
  document.getElementById('share-btn')?.addEventListener('click', () => {
    copyResult(emojiGrid);
  });

  // Fermer overlay
  const closeModal = () => {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
  };

  document.getElementById('modal-corner-close')?.addEventListener('click', closeModal);
  document.getElementById('close-overlay-btn')?.addEventListener('click', closeModal);

  // Clic sur le fond
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) {
      closeModal();
    }
  });

  // Echap
  document.addEventListener('keydown', function closeOnEsc(e) {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', closeOnEsc);
    }
  });
}

function getScoreEmoji(attempts) {
  if (attempts === 1) return '⭐⭐⭐';
  if (attempts === 2) return '⭐⭐';
  if (attempts <= 4) return '⭐';
  return '🗝️';
}

// ==========================================================
// PARTAGE DES RÉSULTATS
// ==========================================================

function buildShareGrid() {
  const lines = state.guesses.map(g => {
    const icons = MAX_ATTRS.map(attr => {
      switch (g[attr].status) {
        case 'correct': return '🟩';
        case 'close':   return '🟨';
        default:        return '🟥';
      }
    });
    return icons.join('');
  });
  return lines.join('\n');
}

function copyResult(emojiGrid) {
  const today     = getTodayString();
  const attempts  = state.guesses.length;
  const sotdleNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
  const myRank    = getDailySolverRank();
  const rankLine  = (state.won && myRank) ? `🎯 ${formatOrdinal(myRank)} pirate à trouver aujourd'hui !` : '';

  const text = [
    `🏴‍☠️ Sotdle #${sotdleNum} — Mode Classique`,
    `📅 ${today}`,
    rankLine,
    `${state.won ? `✅ Trouvé en ${attempts} tentative${attempts > 1 ? 's' : ''}` : '❌ Non trouvé'}`,
    '',
    emojiGrid,
    '',
    '🌊 Joue sur : sotdle.fr'
  ].filter(Boolean).join('\n');

  navigator.clipboard?.writeText(text).then(() => {
    showToast('Résultat copié dans le presse-papiers !', 'success');
  }).catch(() => {
    showToast('Impossible de copier automatiquement.', 'error');
  });
}

// ==========================================================
// TOAST NOTIFICATION
// ==========================================================

let toastTimer = null;

function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;

  clearTimeout(toastTimer);

  toast.textContent = message;
  toast.className   = `toast toast-${type} show`;
  toast.setAttribute('aria-hidden', 'false');

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
    toast.setAttribute('aria-hidden', 'true');
  }, 2800);
}

// ==========================================================
// PERSISTANCE (localStorage)
// ==========================================================

function saveState() {
  const key = state.isTestMode && state.answer ? `sotdle_classic_test_${state.answer.id}` : STORAGE_KEY;
  Storage.setJSON(key, {
    date:     state.date,
    guesses:  state.guesses,
    gameOver: state.gameOver,
    won:      state.won,
  });
}

function loadState() {
  const key = state.isTestMode && state.answer ? `sotdle_classic_test_${state.answer.id}` : STORAGE_KEY;
  return Storage.getJSON(key);
}

// ==========================================================
// UI DE FIN DE PARTIE
// ==========================================================

function applyGameOverUI() {
  const solvedBanner = document.getElementById('solved-banner');
  if (solvedBanner && state.won) {
    solvedBanner.style.display = 'block';
  }
  const input = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  if (input) {
    input.disabled = true;
    input.placeholder = 'Défi du jour accompli ! Prochain pirate à minuit (UTC+2)';
    input.classList.add('is-completed');
  }
  if (guessBtn) {
    guessBtn.disabled = true;
  }
  const reopenBtn = document.getElementById('reopen-result-btn');
  if (reopenBtn) {
    reopenBtn.onclick = () => showResultOverlay();
  }
}

// ==========================================================
// GESTION DU PROFIL PIRATE & AUTHENTIFICATION HYBRIDE
// ==========================================================

async function refreshProfileBadge() {
  const badgeText = document.getElementById('nav-auth-text');
  const mBadgeText = document.getElementById('mnav-auth-text');
  const badgeIcon = document.getElementById('nav-auth-icon');

  const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
  if (authUser) {
    const name = authUser.displayName;
    if (badgeText) badgeText.textContent = name;
    if (mBadgeText) mBadgeText.textContent = name;
    if (badgeIcon && authUser.avatarUrl) {
      badgeIcon.innerHTML = `<img src="${authUser.avatarUrl}" style="width:18px;height:18px;border-radius:50%;object-fit:cover;vertical-align:middle;" alt="" />`;
    }

    // Synchronisation automatique dans le leaderboard Supabase pour le compte connecté
    try {
      const stats = getPlayerStats();
      if (typeof saveSupabaseScore === 'function') {
        saveSupabaseScore(authUser.displayName, stats);
      }
    } catch (e) {}

    return;
  }

  const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
  if (stored) {
    if (badgeText) badgeText.textContent = stored;
    if (mBadgeText) mBadgeText.textContent = stored;
  } else {
    if (badgeText) badgeText.textContent = 'Mon Profil';
    if (mBadgeText) mBadgeText.textContent = 'Mon Profil Pirate';
  }
}

function initProfileModal() {
  const overlay = document.getElementById('profile-overlay');
  const openBtn = document.getElementById('nav-auth-badge');
  const mOpenBtn = document.getElementById('mnav-auth-badge');
  const closeBtn = document.getElementById('profile-corner-close');
  if (!overlay) return;

  const openModal = async () => {
    overlay.classList.add('visible');
    overlay.setAttribute('aria-hidden', 'false');

    const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
    const inputRow = document.getElementById('profile-pseudo-row');
    const connRow = document.getElementById('profile-connected-row');
    const authOpt = document.getElementById('profile-auth-optional');
    const pseudoInput = document.getElementById('profile-pseudo-input');
    const statusEl = document.getElementById('profile-modal-status');

    if (authUser) {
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
      if (statusEl) statusEl.textContent = `Connecté via ${authUser.provider.toUpperCase()} (${authUser.displayName}). Score synchronisé !`;
    } else {
      if (inputRow) inputRow.style.display = 'flex';
      if (authOpt) authOpt.style.display = 'flex';
      if (connRow) connRow.style.display = 'none';
      const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
      if (pseudoInput) pseudoInput.value = stored;
      if (statusEl) statusEl.textContent = stored ? `Nom actuel : "${stored}". Tu peux le modifier librement !` : 'Ce nom sera affiché publiquement au Panthéon des pirates.';
    }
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

  // Valider pseudo
  const saveBtn = document.getElementById('profile-save-pseudo-btn');
  const pseudoInput = document.getElementById('profile-pseudo-input');

  const handleSave = async () => {
    if (!pseudoInput) return;
    const val = pseudoInput.value.trim();
    if (val.length < 2) {
      showToast('Le nom de pirate doit contenir au moins 2 caractères.', 'error');
      return;
    }
    if (typeof setStoredPiratePseudo === 'function') {
      setStoredPiratePseudo(val);
    }
    const stats = getPlayerStats();
    if (typeof saveSupabaseScore === 'function') {
      await saveSupabaseScore(val, stats);
    }
    refreshProfileBadge();
    showToast(`Nom de pirate enregistré : ${val} 🏴‍☠️`, 'success');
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
      showToast('Tu as été déconnecté.', 'info');
      refreshProfileBadge();
      openModal();
    }
  });

  // OAuth Discord & Google
  const handleOAuth = async (provider) => {
    if (typeof signInWithOAuthProvider === 'function') {
      const res = await signInWithOAuthProvider(provider);
      if (res && res.error) {
        showToast(`La connexion ${provider} nécessite l'activation du provider dans Supabase !`, 'error');
      }
    }
  };

  document.getElementById('profile-oauth-discord')?.addEventListener('click', () => handleOAuth('discord'));
  document.getElementById('profile-oauth-google')?.addEventListener('click', () => handleOAuth('google'));
}

async function setupResultPirateCard(stats) {
  const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
  const pseudoRow = document.getElementById('modal-pseudo-row');
  const connRow = document.getElementById('modal-connected-row');
  const authOpt = document.getElementById('modal-auth-optional');
  const statusEl = document.getElementById('modal-pirate-status');
  const inputEl = document.getElementById('modal-pseudo-input');
  const saveBtn = document.getElementById('modal-save-pseudo-btn');

  if (authUser) {
    if (pseudoRow) pseudoRow.style.display = 'none';
    if (authOpt) authOpt.style.display = 'none';
    if (connRow) {
      connRow.style.display = 'flex';
      const nameEl = document.getElementById('modal-user-name');
      const avEl = document.getElementById('modal-user-avatar');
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
    if (statusEl) statusEl.textContent = '✓ Score synchronisé automatiquement avec ton compte !';
    if (typeof saveSupabaseScore === 'function') {
      saveSupabaseScore(authUser.displayName, stats);
    }
  } else {
    if (pseudoRow) pseudoRow.style.display = 'flex';
    if (authOpt) authOpt.style.display = 'flex';
    if (connRow) connRow.style.display = 'none';

    const stored = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
    if (inputEl) inputEl.value = stored;

    if (stored) {
      if (statusEl) statusEl.textContent = `✓ Score synchronisé pour "${stored}" !`;
      if (typeof saveSupabaseScore === 'function') {
        saveSupabaseScore(stored, stats);
      }
    }

    const handleSave = async () => {
      if (!inputEl) return;
      const val = inputEl.value.trim();
      if (val.length < 2) {
        showToast('Le nom de pirate doit contenir au moins 2 caractères.', 'error');
        return;
      }
      if (typeof setStoredPiratePseudo === 'function') {
        setStoredPiratePseudo(val);
      }
      if (typeof saveSupabaseScore === 'function') {
        await saveSupabaseScore(val, stats);
      }
      if (statusEl) statusEl.textContent = `✓ Score synchronisé pour "${val}" !`;
      refreshProfileBadge();
      showToast(`Score envoyé au classement pour ${val} ! 🏆`, 'success');
    };

    saveBtn?.addEventListener('click', handleSave);
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSave();
    });

    const handleOAuth = async (provider) => {
      if (typeof signInWithOAuthProvider === 'function') {
        const res = await signInWithOAuthProvider(provider);
        if (res && res.error) {
          showToast(`La connexion ${provider} nécessite l'activation du provider dans Supabase !`, 'error');
        }
      }
    };

    document.getElementById('modal-oauth-discord')?.addEventListener('click', () => handleOAuth('discord'));
    document.getElementById('modal-oauth-google')?.addEventListener('click', () => handleOAuth('google'));
  }

  document.getElementById('modal-btn-signout')?.addEventListener('click', async () => {
    if (typeof signOutSupabaseUser === 'function') {
      await signOutSupabaseUser();
      showToast('Tu as été déconnecté.', 'info');
      refreshProfileBadge();
      setupResultPirateCard(stats);
    }
  });
}


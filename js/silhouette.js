/* ============================================================
   SOTDLE — js/silhouette.js
   Logique complète du Mode Silhouette (Trésors & Loots Sea of Thieves)
   Génération automatique anti-triche par Canvas avec élimination de lueur
   ============================================================ */

'use strict';

// ==========================================================
// GESTIONNAIRE DE PERSISTANCE UNIFIÉ (LOCALSTORAGE + COOKIES)
// ==========================================================

// Nettoyage immédiat des anciens cookies volumineux pour éliminer l'erreur HTTP 431
(function cleanLegacyBloatedCookies() {
  try {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      const eqPos = cookie.indexOf('=');
      const name = eqPos > -1 ? cookie.substr(0, eqPos) : cookie;
      const cleanName = decodeURIComponent(name.trim());
      if (cleanName.startsWith('sotdle_') && cleanName !== 'sotdle_pirate_pseudo') {
        document.cookie = `${encodeURIComponent(cleanName)}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Lax`;
        document.cookie = `${encodeURIComponent(cleanName)}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=;SameSite=Lax`;
      }
    }
  } catch (e) {}
})();

const Storage = {
  get(key) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) return val;
    } catch (e) {}
    return null;
  },
  set(key, val) {
    try {
      localStorage.setItem(key, String(val));
    } catch (e) {}
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch (e) {}
    try {
      document.cookie = `${encodeURIComponent(key)}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/;SameSite=Lax`;
    } catch (e) {}
  },
  getJSON(key) {
    const raw = this.get(key);
    if (!raw) return null;
    try { return JSON.parse(raw); } catch (e) { return null; }
  },
  setJSON(key, obj) {
    this.set(key, JSON.stringify(obj));
  }
};

// ==========================================================
// CONFIGURATION & ÉTAT DU JEU
// ==========================================================

const SILHOUETTE_STORAGE_PREFIX = 'sotdle_silhouette_game_';
const STATS_STORAGE_KEY = 'sotdle_silhouette_stats';
const DIFF_STORAGE_KEY = 'sotdle_silhouette_difficulty';

// Deux jeux en un : Mode Normal (indices + prix) et Mode Difficile (silhouette pure)
let currentDifficulty = 'normal'; // 'normal' | 'hard'

const modeStates = {
  normal: {
    target: null,           // Loot du jour Mode Normal (avec indices & prix)
    guesses: [],            // Tableau des devinettes { loot, comparison }
    difficulty: 'normal',
    gameOver: false,
    won: false,
    date: '',
    solverRank: null
  },
  hard: {
    target: null,           // Loot du jour Mode Difficile (silhouette différente pure)
    guesses: [],            // Tableau des devinettes { loot, comparison }
    difficulty: 'hard',
    gameOver: false,
    won: false,
    date: '',
    solverRank: null
  }
};

let gameState = modeStates.normal;
let winTimeout = null;

let selectedLoot = null;
let currentHighlightIndex = -1;
let dailySolversCount = 0;

// Configuration du compteur de victoires en ligne
const SOLVERS_CONFIG = {
  apiBase: 'https://api.countapi.xyz',
  namespace: 'sotdle-silhouette-prod',
  getDailyKey: () => `solvers_silhouette_${getTodayString()}`
};

// ==========================================================
// EFFETS SONORES (SYNTHÈSE WEB AUDIO API - AUCUN FICHIER REQUIS)
// ==========================================================

const SoundFx = {
  ctx: null,
  init() {
    if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  },
  playTone(freq, type, duration, delay = 0, gainLevel = 0.15) {
    try {
      this.init();
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
      gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(this.ctx.currentTime + delay);
      osc.stop(this.ctx.currentTime + delay + duration);
    } catch (e) {}
  },
  guess() {
    this.playTone(420, 'sine', 0.1, 0, 0.1);
    this.playTone(560, 'triangle', 0.12, 0.08, 0.1);
  },
  victory() {
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99]; // Do, Mi, Sol, Do, Mi, Sol
    notes.forEach((freq, idx) => {
      this.playTone(freq, 'triangle', 0.35, idx * 0.1, 0.2);
    });
  },
  wrong() {
    this.playTone(220, 'sawtooth', 0.2, 0, 0.08);
    this.playTone(180, 'sawtooth', 0.25, 0.15, 0.08);
  }
};

// ==========================================================
// INITIALISATION DE LA PAGE
// ==========================================================

function bootstrapSilhouettePage() {
  try { initNavbar(); } catch (e) { console.error('initNavbar error:', e); }
  try { initGame(); } catch (e) { console.error('initGame error:', e); }
  try { initDifficultyTabs(); } catch (e) { console.error('initDifficultyTabs error:', e); }
  try { initDateDisplay(); } catch (e) { console.error('initDateDisplay error:', e); }
  try { initSotdleNumber(); } catch (e) { console.error('initSotdleNumber error:', e); }
  try { initSearch(); } catch (e) { console.error('initSearch error:', e); }
  try { initYesterdayCard(); } catch (e) { console.error('initYesterdayCard error:', e); }
  try { updateCountdown(); } catch (e) { console.error('updateCountdown error:', e); }
  try { refreshDailySolvers(); } catch (e) { console.error('refreshDailySolvers error:', e); }
  try { initProfileModal(); } catch (e) { console.error('initProfileModal error:', e); }
  try { refreshProfileBadge(); } catch (e) { console.error('refreshProfileBadge error:', e); }
  setInterval(updateCountdown, 1000);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapSilhouettePage);
} else {
  bootstrapSilhouettePage();
}

// ==========================================================
// DATE & FUSEAU EUROPE (UTC+2)
// ==========================================================

function getTodayString() {
  const utc2 = new Date(Date.now() + 2 * 3600000);
  const y = utc2.getUTCFullYear();
  const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
  const d = String(utc2.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function initDateDisplay() {
  const dateEl = document.getElementById('date-display');
  if (!dateEl) return;
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const utc2 = new Date(Date.now() + 2 * 3600000);
  const options = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
  const str = utc2.toLocaleDateString(isFr ? 'fr-FR' : 'en-US', options);
  dateEl.textContent = str.charAt(0).toUpperCase() + str.slice(1);
}

function initSotdleNumber() {
  const num = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const badgeEl = document.getElementById('sotdle-badge-number');
  const tagEl = document.getElementById('sotdle-edition-tag');
  if (badgeEl) badgeEl.textContent = `#${num}`;
  if (tagEl) tagEl.textContent = `#${num}`;
}

// ==========================================================
// SÉLECTEUR DE DIFFICULTÉ (NORMAL vs DIFFICILE — 2 JEUX EN 1)
// ==========================================================

function initDifficultyTabs() {
  let savedDiff = Storage.get(DIFF_STORAGE_KEY) || 'normal';
  if (savedDiff === 'easy') savedDiff = 'normal';
  if (savedDiff !== 'normal' && savedDiff !== 'hard') savedDiff = 'normal';
  currentDifficulty = savedDiff;
  gameState = modeStates[currentDifficulty];

  applyDifficultyUI(currentDifficulty);
  updateDifficultyTabsBadges();

  const tabNormal = document.getElementById('tab-diff-normal');
  const tabHard = document.getElementById('tab-diff-hard');

  if (tabNormal) {
    tabNormal.addEventListener('click', () => setDifficulty('normal'));
  }
  if (tabHard) {
    tabHard.addEventListener('click', () => setDifficulty('hard'));
  }
}

function updateDifficultyTabsBadges() {
  const today = getTodayString();
  const checkNormal = document.getElementById('check-diff-normal');
  const checkHard = document.getElementById('check-diff-hard');

  let normalDone = Boolean(modeStates.normal && (modeStates.normal.won || modeStates.normal.gameOver));
  let hardDone = Boolean(modeStates.hard && (modeStates.hard.won || modeStates.hard.gameOver));

  if (!normalDone) {
    if (localStorage.getItem(`sotdle_finished_silhouette_normal_${today}`) === 'true') normalDone = true;
    if (localStorage.getItem(`sotdle_won_silhouette_normal_${today}`) === 'true') normalDone = true;
    const rawN = Storage.getJSON(`sotdle_silhouette_normal_${today}`);
    if (rawN && (rawN.won || rawN.gameOver)) normalDone = true;
    const rawLeg = Storage.getJSON(`${SILHOUETTE_STORAGE_PREFIX}${today}`);
    if (rawLeg && (rawLeg.won || rawLeg.gameOver)) normalDone = true;
  }
  if (!hardDone) {
    if (localStorage.getItem(`sotdle_finished_silhouette_hard_${today}`) === 'true') hardDone = true;
    if (localStorage.getItem(`sotdle_won_silhouette_hard_${today}`) === 'true') hardDone = true;
    const rawH = Storage.getJSON(`sotdle_silhouette_hard_${today}`);
    if (rawH && (rawH.won || rawH.gameOver)) hardDone = true;
  }

  if (checkNormal) {
    checkNormal.style.display = normalDone ? 'inline-flex' : 'none';
  }
  if (checkHard) {
    checkHard.style.display = hardDone ? 'inline-flex' : 'none';
  }
  if (typeof updateLoldleModesBar === 'function') {
    updateLoldleModesBar();
  }
}

function setDifficulty(diff) {
  if (diff !== 'normal' && diff !== 'hard') diff = 'normal';
  if (currentDifficulty === diff && gameState === modeStates[diff]) return;

  // Si un compte à rebours de victoire était en cours, l'annuler immédiatement
  if (winTimeout) {
    clearTimeout(winTimeout);
    winTimeout = null;
  }

  // Fermer la modale si elle était ouverte pour éviter de dévoiler le trésor du nouveau mode
  closeWinModal();

  // Sauvegarder l'état actuel avant de changer
  saveGameState();

  currentDifficulty = diff;
  gameState = modeStates[currentDifficulty];
  Storage.set(DIFF_STORAGE_KEY, currentDifficulty);

  // S'assurer que la cible du mode est bien chargée
  if (!gameState.target) {
    if (currentDifficulty === 'hard') {
      gameState.target = typeof getDailyLootHard === 'function' ? getDailyLootHard() : (typeof LOOTS !== 'undefined' ? (LOOTS[1] || LOOTS[0]) : null);
    } else {
      gameState.target = typeof getDailyLootNormal === 'function' ? getDailyLootNormal() : (typeof LOOTS !== 'undefined' ? LOOTS[0] : null);
    }
  }

  // Mettre à jour l'UI des onglets
  applyDifficultyUI(currentDifficulty);
  updateDifficultyTabsBadges();

  // Mettre à jour le canvas pour la cible du mode
  renderSilhouetteCanvas(gameState.target, gameState.won);

  // Mettre à jour l'historique des essais
  renderAllGuesses();
  updateAttemptsCounterUI();

  // Mettre à jour la barre de recherche / bannière résolu
  if (gameState.gameOver) {
    applyGameOverUI();
  } else {
    enableGameInputUI();
  }

  // Mettre à jour les solvers pour ce mode
  updateSolversUI(dailySolversCount, gameState.solverRank);
  try { initYesterdayCard(); } catch (e) {}

  // Réinitialiser la recherche
  const input = document.getElementById('search-input');
  if (input) {
    input.value = '';
    input.classList.remove('has-value');
    if (!gameState.gameOver) input.focus();
  }
  selectedLoot = null;
  hideSuggestions();
}

function applyDifficultyUI(diff) {
  const tabNormal = document.getElementById('tab-diff-normal');
  const tabHard = document.getElementById('tab-diff-hard');
  const hintEl = document.getElementById('difficulty-hint');
  const legendEl = document.getElementById('easy-legend');
  const tableHeaderEl = document.getElementById('guess-columns') || document.getElementById('guesses-table-header');
  const normalList = document.getElementById('guesses-list');
  const pureList = document.getElementById('pure-guesses-list');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (diff === 'normal') {
    if (tabNormal) { tabNormal.classList.add('active'); tabNormal.setAttribute('aria-selected', 'true'); }
    if (tabHard) { tabHard.classList.remove('active'); tabHard.setAttribute('aria-selected', 'false'); }
    if (hintEl) hintEl.textContent = isFr 
      ? "Mode Normal : Silhouette + indices de prix 🪙 et catégorie."
      : "Normal Mode: Silhouette + price 🪙 and category clues.";
    if (legendEl) legendEl.style.display = 'flex';
    if (tableHeaderEl) tableHeaderEl.style.display = 'grid';
    if (normalList) normalList.style.display = 'flex';
    if (pureList) pureList.style.display = 'none';
  } else {
    if (tabHard) { tabHard.classList.add('active'); tabHard.setAttribute('aria-selected', 'true'); }
    if (tabNormal) { tabNormal.classList.remove('active'); tabNormal.setAttribute('aria-selected', 'false'); }
    if (hintEl) hintEl.textContent = isFr 
      ? "Mode Difficile : Silhouette pure sans aucun indice."
      : "Hard Mode: Pure silhouette without clues.";
    if (legendEl) legendEl.style.display = 'none';
    if (tableHeaderEl) tableHeaderEl.style.display = 'none';
    if (normalList) normalList.style.display = 'none';
    if (pureList) pureList.style.display = 'flex';
  }
}



// ==========================================================
// LOGIQUE DU JEU & ÉTAT
// ==========================================================

function getStorageKeyForMode(mode) {
  const today = getTodayString();
  return mode === 'hard'
    ? `sotdle_silhouette_hard_${today}`
    : `sotdle_silhouette_normal_${today}`;
}

function initGame() {
  const today = getTodayString();

  // Initialisation des deux cibles quotidiennes (silhouettes indépendantes pour Normal et Difficile)
  modeStates.normal.target = typeof getDailyLootNormal === 'function'
    ? getDailyLootNormal()
    : (typeof getDailyLoot === 'function' ? getDailyLoot(0, 'normal') : (typeof LOOTS !== 'undefined' ? LOOTS[0] : null));

  modeStates.hard.target = typeof getDailyLootHard === 'function'
    ? getDailyLootHard()
    : (typeof getDailyLoot === 'function' ? getDailyLoot(0, 'hard') : (typeof LOOTS !== 'undefined' ? (LOOTS[1] || LOOTS[0]) : null));

  // Chargement des deux états de jeu indépendants (Normal et Difficile)
  ['normal', 'hard'].forEach(mode => {
    const key = getStorageKeyForMode(mode);
    let saved = Storage.getJSON(key);
    const state = modeStates[mode];

    // Rétrocompatibilité pour le mode normal si déjà joué sous l'ancien préfixe
    if (!saved && mode === 'normal') {
      saved = Storage.getJSON(`${SILHOUETTE_STORAGE_PREFIX}${today}`);
    }

    if (saved && saved.date === today && Array.isArray(saved.guesses)) {
      // Filtrage ultra-défensif : ignorer toute devinette corrompue ou incomplète
      state.guesses = saved.guesses.filter(g => {
        return g && g.loot && typeof g.loot.id !== 'undefined';
      });

      // Recalculer comparison si manquante
      state.guesses.forEach(g => {
        if (!g.comparison && state.target) {
          try {
            g.comparison = compareLoot(g.loot, state.target);
          } catch (e) {}
        }
      });

      state.gameOver = Boolean(saved.gameOver || saved.won);
      state.won = Boolean(saved.won);
      state.gameCounted = Boolean(saved.gameCounted);
      state.solverRank = saved.solverRank || null;
      state.date = today;

      // Nettoyer le storage si des devinettes corrompues ont été purgées
      if (state.guesses.length !== saved.guesses.length) {
        saveGameState();
      }
    } else {
      state.guesses = [];
      state.gameOver = false;
      state.won = false;
      state.gameCounted = false;
      state.date = today;
      state.solverRank = null;
    }
  });

  // Associer gameState à la difficulté active
  gameState = modeStates[currentDifficulty] || modeStates.normal;

  // S'assurer que gameState.target est toujours valide
  if (!gameState.target) {
    gameState.target = modeStates.normal.target || (typeof LOOTS !== 'undefined' ? LOOTS[0] : null);
  }

  // Rendu de la silhouette sur le Canvas anti-triche
  renderSilhouetteCanvas(gameState.target, gameState.won);

  // Rendu des essais
  renderAllGuesses();
  updateAttemptsCounterUI();
  updateDifficultyTabsBadges();

  // Si déjà résolu, afficher la bannière et réinitialiser les boutons
  if (gameState.guesses && gameState.guesses.length > 0 && typeof window.recordGameStarted === 'function') {
    window.recordGameStarted('silhouette', currentDifficulty);
  }

  if (gameState.gameOver) {
    applyGameOverUI();
    if (typeof window.recordGameFinished === 'function') {
      window.recordGameFinished('silhouette', Boolean(gameState.won), currentDifficulty);
    }
  } else {
    enableGameInputUI();
  }

  // Bouton revoir le résultat
  const reopenBtn = document.getElementById('reopen-result-btn');
  if (reopenBtn) {
    reopenBtn.onclick = () => {
      if (gameState && gameState.won) {
        showWinModal(currentDifficulty);
      }
    };
  }
}

function saveGameState() {
  const today = getTodayString();
  const state = modeStates[currentDifficulty];
  const storageKey = getStorageKeyForMode(currentDifficulty);

  const payload = {
    date: today,
    difficulty: currentDifficulty,
    guesses: state.guesses,
    gameOver: state.gameOver,
    won: state.won,
    gameCounted: Boolean(state.gameCounted),
    solverRank: state.solverRank
  };

  Storage.setJSON(storageKey, payload);

  // Pour le mode normal, synchroniser aussi la clé legacy
  if (currentDifficulty === 'normal') {
    Storage.setJSON(`${SILHOUETTE_STORAGE_PREFIX}${today}`, payload);
  }

  updateDifficultyTabsBadges();
}

// ==========================================================
// MOTEUR DU CANVAS : GÉNÉRATION DE LA SILHOUETTE NOIRE ET RÉVÉLATION COULEUR
// ANTI-CHEAT RÉSEAU F12 : HASH IRRÉVERSIBLE DU FICHIER ET MASK NOIR PUR PRÉ-CALCULÉ
// AUCUNE URL CONTENANT LE NOM DU TRÉSOR, AUCUNE COULEUR DANS LA RÉPONSE RÉSEAU AVANT VICTOIRE
// ==========================================================

function getSilhouetteHash(lootId) {
  const str = "sotdle_vault_" + lootId + "_2026";
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return "s_" + (h >>> 0).toString(16).padStart(8, '0');
}

function getLootSilhouetteUrl(loot) {
  if (!loot || typeof loot.id === 'undefined') return '';
  const hash = getSilhouetteHash(loot.id);
  return `images/silhouettes/${hash}.webp`;
}

function renderSilhouetteCanvas(loot, isWon) {
  const canvas = document.getElementById('silhouette-canvas');
  const revealedImg = document.getElementById('revealed-loot-img');
  if (!canvas || !loot) return;

  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (isWon) {
    // Si gagné : révéler la véritable illustration en couleur
    if (revealedImg) {
      revealedImg.src = loot.image;
      revealedImg.alt = loot.name;
      revealedImg.style.display = 'block';
      revealedImg.onerror = () => {
        if (revealedImg.src.endsWith('.webp')) {
          revealedImg.src = revealedImg.src.replace('.webp', '.png');
        }
      };
    }

    // Dessiner également directement le modèle en couleur sur le canvas
    const colorImg = new Image();
    colorImg.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const padding = 20;
      const maxW = canvas.width - padding * 2;
      const maxH = canvas.height - padding * 2;
      const scale = Math.min(maxW / colorImg.width, maxH / colorImg.height);
      const w = colorImg.width * scale;
      const h = colorImg.height * scale;
      const x = (canvas.width - w) / 2;
      const y = (canvas.height - h) / 2;
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(colorImg, x, y, w, h);
    };
    colorImg.onerror = () => {
      if (loot.image && loot.image.endsWith('.webp')) {
        colorImg.src = loot.image.replace('.webp', '.png');
      } else {
        renderProceduralColorLoot(ctx, loot, canvas.width, canvas.height);
      }
    };
    colorImg.src = loot.image;
    return;
  }

  // Masquer l'image révélée tant que la devinette n'est pas trouvée
  if (revealedImg) {
    revealedImg.style.display = 'none';
    revealedImg.src = '';
  }

  // Silhouette noire pré-générée avec nom de fichier hashé (ex: s_cff53b2a.webp)
  // AUCUN nom de trésor n'apparaît dans l'URL de la requête réseau
  // L'image reçue est déjà 100% noire opaque avec transparence alpha (aucune couleur à inspecter dans F12)
  const silhUrl = getLootSilhouetteUrl(loot);
  const offscreenImg = new Image();
  offscreenImg.onload = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const padding = 35;
    const maxW = canvas.width - padding * 2;
    const maxH = canvas.height - padding * 2;
    const scale = Math.min(maxW / offscreenImg.width, maxH / offscreenImg.height);
    const w = offscreenImg.width * scale;
    const h = offscreenImg.height * scale;
    const x = (canvas.width - w) / 2;
    const y = (canvas.height - h) / 2;

    // 1. Dessiner l'image de silhouette
    ctx.globalCompositeOperation = 'source-over';
    ctx.drawImage(offscreenImg, x, y, w, h);

    // 2. Renforcer avec du noir pur (#050b14) via la composition GPU (sécurité double couche)
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = '#050b14';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // 3. Rétablir le mode de fusion normal
    ctx.globalCompositeOperation = 'source-over';
  };

  offscreenImg.onerror = () => {
    // Si la version .webp échoue, essayer la version .png de la même silhouette hashée
    if (offscreenImg.src && offscreenImg.src.endsWith('.webp')) {
      offscreenImg.src = offscreenImg.src.replace('.webp', '.png');
    } else {
      // Fallback vectoriel pur si le fichier est inaccessible (ne charge jamais loot.image)
      renderVectorSilhouette(ctx, loot.category, canvas.width, canvas.height);
    }
  };

  offscreenImg.src = silhUrl;
}

/**
 * Générateur vectoriel procédural de silhouettes de Sea of Thieves
 * Garantit que le jeu est 100% fonctionnel et somptueux même avant l'ajout des fichiers PNG
 */
function renderVectorSilhouette(ctx, category, w, h) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#000000';
  ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
  ctx.shadowBlur = 12;

  const cx = w / 2;
  const cy = h / 2;

  if (category === 'Coffre') {
    // Coffre de pirate avec couvercle bombé, serrures et ferrures
    ctx.beginPath();
    // Corps
    ctx.roundRect(cx - 95, cy - 20, 190, 110, [0, 0, 14, 14]);
    // Couvercle bombé
    ctx.moveTo(cx - 100, cy - 20);
    ctx.bezierCurveTo(cx - 100, cy - 95, cx + 100, cy - 95, cx + 100, cy - 20);
    // Poignées latérales
    ctx.arc(cx - 105, cy + 30, 14, 0, Math.PI * 2);
    ctx.arc(cx + 105, cy + 30, 14, 0, Math.PI * 2);
    ctx.fill();

    // Trou de serrure stylisé
    ctx.fillStyle = '#070e19';
    ctx.beginPath();
    ctx.arc(cx, cy + 10, 8, 0, Math.PI * 2);
    ctx.rect(cx - 4, cy + 14, 8, 14);
    ctx.fill();

  } else if (category === 'Crâne') {
    // Crâne de l'Ordre des Âmes avec orbites et mâchoire
    ctx.beginPath();
    // Calotte crânienne
    ctx.arc(cx, cy - 35, 75, 0, Math.PI * 2);
    // Joues et mâchoire
    ctx.moveTo(cx - 65, cy - 20);
    ctx.lineTo(cx - 42, cy + 70);
    ctx.lineTo(cx + 42, cy + 70);
    ctx.lineTo(cx + 65, cy - 20);
    ctx.closePath();
    ctx.fill();

    // Découpes orbites et nez
    ctx.fillStyle = '#070e19';
    ctx.beginPath();
    ctx.ellipse(cx - 30, cy - 30, 20, 26, -0.1, 0, Math.PI * 2);
    ctx.ellipse(cx + 30, cy - 30, 20, 26, 0.1, 0, Math.PI * 2);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx - 8, cy + 18);
    ctx.lineTo(cx + 8, cy + 18);
    ctx.closePath();
    ctx.fill();

  } else if (category === 'Caisse Marchande') {
    // Caisse d'alliance marchande carrée avec cerclages
    ctx.beginPath();
    ctx.roundRect(cx - 85, cy - 80, 170, 160, 8);
    ctx.fill();

    // Cordages ou poignées
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.arc(cx - 88, cy, 15, 0, Math.PI * 2);
    ctx.arc(cx + 88, cy, 15, 0, Math.PI * 2);
    ctx.fill();

  } else if (category === 'Relique') {
    // Calice doré / Chope ancienne / Urne
    ctx.beginPath();
    ctx.moveTo(cx - 60, cy - 75);
    ctx.bezierCurveTo(cx - 65, cy + 10, cx - 25, cy + 50, cx - 18, cy + 60);
    ctx.lineTo(cx - 45, cy + 85);
    ctx.lineTo(cx + 45, cy + 85);
    ctx.lineTo(cx + 18, cy + 60);
    ctx.bezierCurveTo(cx + 25, cy + 50, cx + 65, cy + 10, cx + 60, cy - 75);
    ctx.closePath();
    ctx.fill();

    // Anse
    ctx.beginPath();
    ctx.arc(cx - 65, cy - 20, 26, 0, Math.PI * 2);
    ctx.fill();

  } else if (category === 'Gemme') {
    // Gemme de sirène taillée (forme diamant octogonale)
    ctx.beginPath();
    ctx.moveTo(cx - 45, cy - 75);
    ctx.lineTo(cx + 45, cy - 75);
    ctx.lineTo(cx + 80, cy - 20);
    ctx.lineTo(cx, cy + 85);
    ctx.lineTo(cx - 80, cy - 20);
    ctx.closePath();
    ctx.fill();

  } else if (category === 'Baril') {
    // Baril de poudre avec mèche
    ctx.beginPath();
    // Corps du tonneau
    ctx.moveTo(cx - 55, cy - 70);
    ctx.bezierCurveTo(cx - 85, cy, cx - 85, cy, cx - 55, cy + 70);
    ctx.lineTo(cx + 55, cy + 70);
    ctx.bezierCurveTo(cx + 85, cy, cx + 85, cy, cx + 55, cy - 70);
    ctx.closePath();
    ctx.fill();

    // Mèche
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 70);
    ctx.quadraticCurveTo(cx + 25, cy - 95, cx + 15, cy - 110);
    ctx.stroke();

  } else {
    // Curiosité, Chasse & Pêche ou trésor divers
    ctx.beginPath();
    ctx.arc(cx, cy - 10, 60, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(cx - 50, cy + 30, 100, 35, 6);
    ctx.fill();
  }

  ctx.restore();
}

/**
 * Dessin procédural élégant de trésor doré (sans emoji brut)
 */
function renderProceduralColorLoot(ctx, loot, w, h) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;

  // Aura dorée
  const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 140);
  grad.addColorStop(0, 'rgba(212, 175, 55, 0.45)');
  grad.addColorStop(0.7, 'rgba(212, 175, 55, 0.1)');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 140, 0, Math.PI * 2);
  ctx.fill();

  // Coffre au trésor doré stylisé
  ctx.fillStyle = '#d4af37';
  ctx.strokeStyle = '#f6e05e';
  ctx.lineWidth = 3;
  ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
  ctx.shadowBlur = 10;

  // Base du coffre
  ctx.beginPath();
  ctx.roundRect(cx - 70, cy - 15, 140, 75, [4, 4, 10, 10]);
  ctx.fill();
  ctx.stroke();

  // Couvercle bombé
  ctx.beginPath();
  ctx.moveTo(cx - 75, cy - 15);
  ctx.bezierCurveTo(cx - 75, cy - 65, cx + 75, cy - 65, cx + 75, cy - 15);
  ctx.closePath();
  ctx.fillStyle = '#e5c158';
  ctx.fill();
  ctx.stroke();

  // Ferrures
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 45, cy - 15, 12, 75);
  ctx.fillRect(cx + 33, cy - 15, 12, 75);

  // Serrure
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(cx, cy + 15, 9, 0, Math.PI * 2);
  ctx.fill();

  // Nom du trésor
  ctx.font = 'bold 16px Cinzel, serif';
  ctx.fillStyle = '#f6e05e';
  ctx.textAlign = 'center';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 8;
  ctx.fillText(loot.name, cx, cy + 90);

  ctx.restore();
}

// ==========================================================
// ==========================================================
// BARRE DE RECHERCHE AVEC AUTO-COMPLÉTION & CORRESPONDANCE INTELLIGENTE
// ==========================================================

function normalizeSearchText(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’\-]/g, ' ')
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function getLevenshteinDistance(a, b) {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  const row = [];
  for (let j = 0; j <= a.length; j++) row[j] = j;

  for (let i = 1; i <= b.length; i++) {
    let prev = i;
    for (let j = 1; j <= a.length; j++) {
      let val;
      if (b.charAt(i - 1) === a.charAt(j - 1)) {
        val = row[j - 1];
      } else {
        val = Math.min(row[j - 1] + 1, prev + 1, row[j] + 1);
      }
      row[j - 1] = prev;
      prev = val;
    }
    row[a.length] = prev;
  }
  return row[a.length];
}

function scoreCandidateName(queryNorm, name) {
  if (!name || !queryNorm) return 0;
  const candNorm = normalizeSearchText(name);
  if (!candNorm) return 0;

  // 1. Correspondance exacte
  if (candNorm === queryNorm) return 10000;

  // 2. Débute exactement par la requête
  if (candNorm.startsWith(queryNorm)) {
    return 6000 - (candNorm.length - queryNorm.length) * 10;
  }

  const words = candNorm.split(' ');

  // 3. Un mot correspond exactement à la requête
  if (words.some(w => w === queryNorm)) {
    return 5000 - (candNorm.length - queryNorm.length) * 10;
  }

  // 4. Si la requête contient plusieurs mots, vérifier qu'ils sont tous présents
  const queryWords = queryNorm.split(' ').filter(Boolean);
  if (queryWords.length > 1) {
    const allWordsPresent = queryWords.every(qw => words.some(w => w.startsWith(qw) || w === qw) || candNorm.includes(qw));
    if (allWordsPresent) {
      return 4500 - (candNorm.length - queryNorm.length) * 10;
    }
  }

  // 5. Un mot débute par la requête
  if (words.some(w => w.startsWith(queryNorm))) {
    return 4000 - (candNorm.length - queryNorm.length) * 10;
  }

  // 6. La chaîne contient la requête
  const idx = candNorm.indexOf(queryNorm);
  if (idx !== -1) {
    return 3000 - idx * 20 - (candNorm.length - queryNorm.length) * 10;
  }

  // 7. Tolérance aux fautes de frappe / Levenshtein
  if (queryNorm.length >= 3) {
    let bestDist = 999;
    for (const w of words) {
      if (w.length >= 3) {
        const d = getLevenshteinDistance(queryNorm, w);
        if (d < bestDist) bestDist = d;
      }
    }
    const fullDist = getLevenshteinDistance(queryNorm, candNorm);
    if (fullDist < bestDist) bestDist = fullDist;

    const maxAllowed = queryNorm.length <= 4 ? 1 : (queryNorm.length <= 7 ? 2 : 3);
    if (bestDist <= maxAllowed) {
      return 1500 - bestDist * 300;
    }
  }

  return 0;
}

function getLootMatchScore(loot, query, isFr) {
  const qNorm = normalizeSearchText(query);
  if (!qNorm) return 0;

  let best = 0;
  const primName = isFr ? loot.name : (loot.englishName || loot.name);
  const secName = isFr ? (loot.englishName || '') : loot.name;

  const primScore = scoreCandidateName(qNorm, primName);
  if (primScore > 0) best = Math.max(best, primScore + 50);

  if (secName) {
    const secScore = scoreCandidateName(qNorm, secName);
    if (secScore > 0) best = Math.max(best, secScore);
  }

  const cat = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'category') : (isFr ? loot.category : (loot.categoryEn || loot.category));
  if (cat) {
    const catScore = scoreCandidateName(qNorm, cat);
    if (catScore > 0) {
      best = Math.max(best, Math.min(catScore, 2500));
    }
  }

  const fac = isFr ? (loot.faction || loot.factionEn) : (loot.factionEn || loot.faction);
  if (fac) {
    const facScore = scoreCandidateName(qNorm, fac);
    if (facScore > 0) {
      best = Math.max(best, Math.min(facScore, 2400));
    }
  }

  return best;
}

function findClosestLoot(query) {
  if (!query || typeof LOOTS === 'undefined' || !LOOTS.length) return null;
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const guessedIds = new Set(
    (gameState.guesses || [])
      .filter(g => g && g.loot && typeof g.loot.id !== 'undefined')
      .map(g => g.loot.id)
  );

  let bestLoot = null;
  let bestScore = 0;
  let fallbackLoot = null;
  let fallbackScore = 0;

  for (const loot of LOOTS) {
    const score = getLootMatchScore(loot, query, isFr);
    if (score > 0) {
      if (!guessedIds.has(loot.id)) {
        if (score > bestScore) {
          bestScore = score;
          bestLoot = loot;
        }
      } else {
        if (score > fallbackScore) {
          fallbackScore = score;
          fallbackLoot = loot;
        }
      }
    }
  }

  return bestLoot || fallbackLoot;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function selectLoot(loot) {
  selectedLoot = loot;
  const input = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (input) {
    input.value = isFr ? loot.name : (loot.englishName || loot.name);
    input.classList.add('has-value');
  }

  if (guessBtn) guessBtn.disabled = false;
  hideSuggestions();
}

function initSearch() {
  const input       = document.getElementById('search-input');
  const clearBtn    = document.getElementById('search-clear');
  const guessBtn    = document.getElementById('guess-btn');
  const suggestions = document.getElementById('suggestions-list');

  if (!input || !suggestions || !guessBtn) return;

  input.addEventListener('input', () => {
    const q = input.value.trim();
    selectedLoot = null;
    if (guessBtn) guessBtn.disabled = q.length === 0;
    input.classList.toggle('has-value', q.length > 0);

    if (q.length < 1 || gameState.gameOver) {
      hideSuggestions();
      return;
    }
    showSuggestions(q);
  });

  input.addEventListener('keydown', (e) => {
    if (gameState.gameOver) return;

    const items = suggestions ? suggestions.querySelectorAll('.suggestion-item:not(.already-guessed)') : [];

    if (e.key === 'ArrowDown') {
      if (!items.length) return;
      e.preventDefault();
      currentHighlightIndex = Math.min(currentHighlightIndex + 1, items.length - 1);
      updateHighlight(items);
    } else if (e.key === 'ArrowUp') {
      if (!items.length) return;
      e.preventDefault();
      currentHighlightIndex = Math.max(currentHighlightIndex - 1, -1);
      updateHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();

      // 1. Si un élément est surligné au clavier dans les suggestions
      if (currentHighlightIndex >= 0 && items[currentHighlightIndex] && items[currentHighlightIndex]._loot) {
        selectLoot(items[currentHighlightIndex]._loot);
        handleGuess();
        return;
      }

      // 2. Si un loot est déjà sélectionné
      if (selectedLoot) {
        handleGuess();
        return;
      }

      // 3. Sinon, chercher directement le trésor qui ressemble le plus à ce qui est écrit
      const q = input.value.trim();
      if (!q) return;

      const bestLoot = findClosestLoot(q);
      const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

      if (!bestLoot) {
        showToast(isFr ? 'Aucun trésor correspondant trouvé' : 'No matching treasure found');
        return;
      }

      const isAlready = (gameState.guesses || []).some(g => g && g.loot && g.loot.id === bestLoot.id);
      if (isAlready) {
        showToast(isFr ? 'Ce trésor a déjà été deviné !' : 'This treasure has already been guessed!');
        return;
      }

      // Sélectionner et valider immédiatement la devinette !
      selectLoot(bestLoot);
      handleGuess();
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    input.classList.remove('has-value');
    selectedLoot = null;
    if (guessBtn) guessBtn.disabled = true;
    hideSuggestions();
    input.focus();
  });

  guessBtn.addEventListener('click', () => {
    if (gameState.gameOver) return;
    if (!selectedLoot && input.value.trim()) {
      const best = findClosestLoot(input.value.trim());
      if (best) {
        const isAlready = (gameState.guesses || []).some(g => g && g.loot && g.loot.id === best.id);
        if (isAlready) {
          const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
          showToast(isFr ? 'Ce trésor a déjà été deviné !' : 'This treasure has already been guessed!');
          return;
        }
        selectLoot(best);
      }
    }
    if (selectedLoot) {
      handleGuess();
    }
  });

  // Fermer la liste déroulante au clic externe
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#search-container')) {
      hideSuggestions();
    }
  });
}

function showSuggestions(query) {
  const list  = document.getElementById('suggestions-list');
  const input = document.getElementById('search-input');
  if (!list) return;

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const guessedIds = new Set(
    (gameState.guesses || [])
      .filter(g => g && g.loot && typeof g.loot.id !== 'undefined')
      .map(g => g.loot.id)
  );

  // Scorer tous les loots
  const scored = [];
  if (typeof LOOTS !== 'undefined' && Array.isArray(LOOTS)) {
    for (const loot of LOOTS) {
      const score = getLootMatchScore(loot, query, isFr);
      if (score > 0) {
        scored.push({ loot, score });
      }
    }
  }

  if (!scored.length) {
    hideSuggestions();
    return;
  }

  // Trier par score décroissant, puis par ordre alphabétique
  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aMain = (isFr ? a.loot.name : (a.loot.englishName || a.loot.name)).toLowerCase();
    const bMain = (isFr ? b.loot.name : (b.loot.englishName || b.loot.name)).toLowerCase();
    return aMain.localeCompare(bMain);
  });

  list.innerHTML = '';
  currentHighlightIndex = -1;

  scored.slice(0, 10).forEach((item, i) => {
    const loot = item.loot;
    const isGuessed = guessedIds.has(loot.id);
    const li = document.createElement('li');
    li.className = 'suggestion-item' + (isGuessed ? ' already-guessed' : '');
    li.setAttribute('role', 'option');
    li.setAttribute('id', `suggestion-${loot.id}`);
    li.setAttribute('aria-selected', 'false');
    li._loot = loot;

    const primaryName = isFr ? loot.name : (loot.englishName || loot.name);
    const secondaryName = isFr ? (loot.englishName || '') : loot.name;
    const catDisplay = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'category') : (isFr ? loot.category : (loot.categoryEn || loot.category));

    const re = new RegExp(`(${escapeRegex(query)})`, 'gi');
    let nameHtml = primaryName.replace(re, '<span class="suggestion-highlight">$1</span>');
    let aliasHtml = secondaryName ? secondaryName.replace(re, '<span class="suggestion-highlight">$1</span>') : '';

    const hasImg = Boolean(loot.image);

    li.innerHTML = `
      <div class="suggestion-avatar">
        ${hasImg ? `<img src="${loot.image}" alt="${primaryName}" class="suggestion-img" onerror="if(this.src.endsWith('.webp')){ this.src=this.src.replace('.webp','.png'); } else { this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex'; }" />` : ''}
        <span class="suggestion-emoji" style="${hasImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${loot.emoji || '📦'}</span>
      </div>
      <div class="suggestion-info">
        <span class="suggestion-name">${nameHtml}</span>
        <span class="suggestion-alias">(${aliasHtml ? `${aliasHtml} • ` : ''}${catDisplay})</span>
      </div>
    `;

    li.addEventListener('mousedown', (e) => {
      e.preventDefault();
    });

    li.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isGuessed) {
        showToast(isFr ? 'Ce trésor a déjà été deviné !' : 'This treasure has already been guessed!');
        return;
      }
      selectLoot(loot);
    });

    list.appendChild(li);
  });

  list.hidden = false;
  list.style.display = 'block';
}

function updateHighlight(items) {
  items.forEach((item, idx) => {
    const isHigh = idx === currentHighlightIndex;
    item.classList.toggle('highlighted', isHigh);
    item.setAttribute('aria-selected', isHigh ? 'true' : 'false');
    if (isHigh) {
      item.scrollIntoView({ block: 'nearest' });
    }
  });
}

function hideSuggestions() {
  const list = document.getElementById('suggestions-list');
  if (list) {
    list.hidden = true;
    list.style.display = 'none';
  }
  currentHighlightIndex = -1;
}

// ==========================================================
// VALIDATION D'UNE DEVINETTE
// ==========================================================

function handleGuess() {
  if (!selectedLoot || gameState.gameOver) return;

  const target = gameState.target;
  const comparison = compareLoot(selectedLoot, target);

  gameState.guesses.unshift({
    loot: selectedLoot,
    comparison: comparison
  });

  if (typeof window.recordGameStarted === 'function') {
    window.recordGameStarted('silhouette', currentDifficulty);
  }

  // Comptabiliser la partie jouée au niveau mondial (une seule fois par partie)
  if (!gameState.gameCounted && typeof incrementSupabaseGamesPlayed === 'function') {
    gameState.gameCounted = true;
    const modeKey = `silhouette_${currentDifficulty}_${gameState.date || (typeof getTodayString === 'function' ? getTodayString() : 'today')}`;
    incrementSupabaseGamesPlayed(modeKey);
  }

  // Enregistrer la partie jouée pour le joueur (jusqu'à 3/jour tous modes confondus)
  if (typeof recordUserGamePlayed === 'function') {
    recordUserGamePlayed(`silhouette_${currentDifficulty}`);
  }

  const isWin = selectedLoot.id === target.id;

  // Effet sonore
  if (isWin) {
    SoundFx.victory();
  } else {
    SoundFx.guess();
  }

  if (isWin) {
    gameState.gameOver = true;
    gameState.won = true;
    if (typeof window.recordGameFinished === 'function') {
      window.recordGameFinished('silhouette', true, currentDifficulty);
    }
    updateStatsOnWin();
    recordRealDailyLootWin();
    if (typeof recordUserGameWin === 'function') {
      recordUserGameWin(`silhouette_${currentDifficulty}`);
    }
    if (typeof recordGameHistory === 'function') {
      recordGameHistory({
        mode: currentDifficulty === 'hard' ? 'silhouette-hard' : 'silhouette-normal',
        date: gameState.date || (typeof getTodayString === 'function' ? getTodayString() : new Date().toISOString().split('T')[0]),
        name: target.name,
        englishName: target.englishName || target.name,
        image: target.image || '',
        sub: `${target.category || ''} • ${target.company || ''}`.replace(/^ • | • $/g, ''),
        attempts: gameState.guesses.length,
        won: true
      });
    }
    renderSilhouetteCanvas(target, true);
    applyGameOverUI();
    saveGameState();
    renderAllGuesses(true);
    updateAttemptsCounterUI();
    updateDifficultyTabsBadges();

    // Révélation et fenêtre modale de victoire (attendre la fin de l'animation lente et cinématographique des tuiles)
    if (winTimeout) {
      clearTimeout(winTimeout);
      winTimeout = null;
    }
    const wonDifficulty = currentDifficulty;
    winTimeout = setTimeout(() => {
      winTimeout = null;
      // Ouvrir la modale uniquement si l'utilisateur est toujours sur le mode gagné et que ce mode est bien gagné
      if (currentDifficulty === wonDifficulty && modeStates[wonDifficulty].won) {
        showWinModal(wonDifficulty);
      }
    }, 4100);
  } else {
    saveGameState();
    renderAllGuesses(true);
    updateAttemptsCounterUI();
  }

  // Réinitialiser la barre de recherche
  const input = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  if (input) {
    input.value = '';
    input.classList.remove('has-value');
    if (!gameState.gameOver) input.focus();
  }
  if (guessBtn) guessBtn.disabled = true;
  selectedLoot = null;
  hideSuggestions();
}

// ==========================================================
// RENDU DE L'HISTORIQUE DES GUESSES
// ==========================================================

function renderAllGuesses(animateLatest = false) {
  const emptyState = document.getElementById('empty-state');
  const easyList = document.getElementById('guesses-list');
  const pureList = document.getElementById('pure-guesses-list');

  // Filtrer les essais valides avec loot
  const validGuesses = (gameState.guesses || []).filter(g => g && g.loot && typeof g.loot.id !== 'undefined');

  if (validGuesses.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    if (easyList) easyList.innerHTML = '';
    if (pureList) pureList.innerHTML = '';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (currentDifficulty === 'normal') {
    // Mode Normal : Grille détaillée avec indices (la plus récente en haut)
    if (easyList) {
      easyList.innerHTML = '';
      validGuesses.forEach((guessItem, idx) => {
        const isLatest = animateLatest && idx === 0;
        let comp = guessItem.comparison;
        if (!comp && gameState.target) {
          try { comp = compareLoot(guessItem.loot, gameState.target); } catch (e) {}
        }
        if (!comp) return;
        const row = createEasyGuessRow(guessItem.loot, comp, isLatest);
        easyList.appendChild(row);
      });
      if (animateLatest && easyList.firstElementChild) {
        setTimeout(() => {
          easyList.firstElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 150);
      }
    }
  } else {
    // Mode Difficile : Badges compacts avec miniature du trésor (la plus récente en haut)
    if (pureList) {
      pureList.innerHTML = '';
      validGuesses.forEach((guessItem) => {
        const pill = document.createElement('div');
        pill.className = 'pure-guess-pill';
        const isWin = gameState.target && guessItem.loot.id === gameState.target.id;
        const name = isFr ? guessItem.loot.name : (guessItem.loot.englishName || guessItem.loot.name);
        const hasImg = Boolean(guessItem.loot.image);

        if (isWin) {
          pill.style.background = 'rgba(21, 128, 61, 0.25)';
          pill.style.borderColor = '#22c55e';
          pill.style.color = '#86efac';
          pill.innerHTML = `
            ${hasImg ? `<img src="${guessItem.loot.image}" alt="" style="width:42px;height:42px;object-fit:contain;vertical-align:middle;margin-right:8px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.6));" onerror="if(this.src.endsWith('.webp')){ this.src=this.src.replace('.webp','.png'); } else { this.style.display='none'; }">` : ''}
            <span>👑 ${name}</span> <strong>(${isFr ? 'TROUVÉ !' : 'FOUND!'})</strong>
          `;
        } else {
          pill.innerHTML = `
            <span style="color:#ef4444; font-weight:bold; margin-right:6px; font-size:1.1rem;">❌</span>
            ${hasImg ? `<img src="${guessItem.loot.image}" alt="" style="width:42px;height:42px;object-fit:contain;vertical-align:middle;margin-right:8px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.6));" onerror="if(this.src.endsWith('.webp')){ this.src=this.src.replace('.webp','.png'); } else { this.style.display='none'; }">` : ''}
            <span>${name}</span>
          `;
        }
        pureList.appendChild(pill);
      });
      if (animateLatest && pureList.firstElementChild) {
        setTimeout(() => {
          pureList.firstElementChild.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 150);
      }
    }
  }
}

function createEasyGuessRow(loot, comp, shouldAnimate = true) {
  const row = document.createElement('div');
  row.className = 'guess-row';

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const primaryName = isFr ? loot.name : (loot.englishName || loot.name);
  const secondaryName = isFr ? (loot.englishName || '') : loot.name;

  // Colonne 1 : Nom du trésor
  const nameCell = document.createElement('div');
  nameCell.className = 'guess-cell-name';
  const hasImg = Boolean(loot.image);
  nameCell.innerHTML = `
    <div class="guess-char-avatar">
      ${hasImg ? `<img src="${loot.image}" alt="${primaryName}" class="guess-char-img" onerror="if(this.src.endsWith('.webp')){ this.src=this.src.replace('.webp','.png'); } else { this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex'; }" />` : ''}
      <span class="guess-char-emoji" style="${hasImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${loot.emoji || '📦'}</span>
    </div>
    <div class="guess-char-info">
      <div class="guess-char-name">${primaryName}</div>
      ${secondaryName && secondaryName !== primaryName ? `<div class="guess-char-sub">${secondaryName}</div>` : ''}
    </div>
  `;

  // Colonne 2 : Catégorie
  const catText = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'category') : (isFr ? loot.category : (loot.categoryEn || loot.category));
  const catCell = createCell(catText, comp.category.status, shouldAnimate, 0.00);

  // Colonne 3 : Faction
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'faction') : (isFr ? loot.faction : (loot.factionEn || loot.faction));
  const factionCell = createCell(factionText, comp.faction.status, shouldAnimate, 0.45);

  // Colonne 4 : Prix en Or avec Flèche
  const priceCell = document.createElement('div');
  priceCell.className = `guess-cell ${shouldAnimate ? 'flip' : ''} cell-${comp.baseValue.status}`;
  let priceSub = '';
  if (comp.baseValue.direction === 'up') {
    priceSub = `<span class="price-sub up">${isFr ? '⬆️ Plus cher' : '⬆️ Higher'}</span>`;
  } else if (comp.baseValue.direction === 'down') {
    priceSub = `<span class="price-sub down">${isFr ? '⬇️ Moins cher' : '⬇️ Lower'}</span>`;
  } else {
    priceSub = `<span class="price-sub exact">${isFr ? '✓ Exact' : '✓ Exact'}</span>`;
  }
  const formattedVal = `${loot.baseValue.toLocaleString(isFr ? 'fr-FR' : 'en-US')} 🪙`;

  const priceFlipper = document.createElement('div');
  priceFlipper.className = 'cell-flipper';
  if (shouldAnimate) {
    priceFlipper.style.animationDelay = '0.90s';
    const front = document.createElement('div');
    front.className = 'cell-front';
    front.innerHTML = '<span class="cell-mystery-dot">?</span>';
    priceFlipper.appendChild(front);
  }

  const priceBack = document.createElement('div');
  priceBack.className = 'cell-back';
  priceBack.innerHTML = `
    <div>
      <div style="font-weight:700;">${formattedVal}</div>
      ${priceSub}
    </div>
    <span class="cell-status-icon">${comp.baseValue.status === 'correct' ? '✓' : comp.baseValue.status === 'close' ? '~' : '✗'}</span>
  `;
  priceFlipper.appendChild(priceBack);
  priceCell.appendChild(priceFlipper);

  // Colonne 5 : Cendré (Oui / Non)
  const ashenText = comp.isAshen.value 
    ? (isFr ? 'Cendré 🔥' : 'Ashen 🔥') 
    : (isFr ? 'Standard' : 'Standard');
  const ashenCell = createCell(ashenText, comp.isAshen.status, shouldAnimate, 1.35);

  // Colonne 6 : Variante de Modèle (Oui / Non)
  const skinText = comp.hasSkinVariant.value
    ? (isFr ? 'Variantes Oui' : 'Variants Yes')
    : (isFr ? 'Modèle Unique' : 'Unique Model');
  const skinCell = createCell(skinText, comp.hasSkinVariant.status, shouldAnimate, 1.80);

  row.appendChild(nameCell);
  row.appendChild(catCell);
  row.appendChild(factionCell);
  row.appendChild(priceCell);
  row.appendChild(ashenCell);
  row.appendChild(skinCell);

  return row;
}

function createCell(text, status, shouldAnimate = true, delaySec = 0) {
  const cell = document.createElement('div');
  cell.className = `guess-cell ${shouldAnimate ? 'flip' : ''} cell-${status}`;

  const flipper = document.createElement('div');
  flipper.className = 'cell-flipper';

  if (shouldAnimate) {
    flipper.style.animationDelay = `${delaySec.toFixed(2)}s`;
    const front = document.createElement('div');
    front.className = 'cell-front';
    front.innerHTML = '<span class="cell-mystery-dot">?</span>';
    flipper.appendChild(front);
  }

  const back = document.createElement('div');
  back.className = 'cell-back';
  back.innerHTML = `
    <span>${text}</span>
    <span class="cell-status-icon">${status === 'correct' ? '✓' : status === 'close' ? '~' : '✗'}</span>
  `;
  flipper.appendChild(back);
  cell.appendChild(flipper);

  return cell;
}

function updateAttemptsCounterUI() {
  const usedEl = document.getElementById('attempts-used');
  if (usedEl) {
    usedEl.textContent = String(gameState.guesses.length);
  }
}

// ==========================================================
// UI EN CAS DE VICTOIRE
// ==========================================================

function applyGameOverUI() {
  const input = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  const solvedBanner = document.getElementById('solved-banner');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (input) {
    input.disabled = true;
    input.placeholder = isFr 
      ? (currentDifficulty === 'normal' 
          ? "Mode Normal réussi ! Relevez le défi Mode Difficile 💀 ou revenez à minuit." 
          : "Mode Difficile réussi ! Reviens à minuit pour le prochain trésor.")
      : (currentDifficulty === 'normal'
          ? "Normal Mode complete! Try Hard Mode 💀 or return at midnight."
          : "Hard Mode complete! Return at midnight for the next treasure.");
  }
  if (guessBtn) {
    guessBtn.disabled = true;
  }
  if (solvedBanner) {
    solvedBanner.style.display = 'block';
  }
}

function enableGameInputUI() {
  const input = document.getElementById('search-input');
  const guessBtn = document.getElementById('guess-btn');
  const solvedBanner = document.getElementById('solved-banner');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (input) {
    input.disabled = false;
    input.placeholder = isFr 
      ? "Tapez le nom d'un trésor (coffre, crâne, caisse, relique...)"
      : "Type the name of a treasure (chest, skull, crate, relic...)";
  }
  if (guessBtn) {
    guessBtn.disabled = !selectedLoot;
  }
  if (solvedBanner) {
    solvedBanner.style.display = 'none';
  }
}

// ==========================================================
// STATISTIQUES DU JOUEUR (PERSISTÉES)
// ==========================================================

function getStats() {
  return Storage.getJSON(STATS_STORAGE_KEY) || {
    played: 0,
    wins: 0,
    currentStreak: 0,
    maxStreak: 0,
    guessDistribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, '6+': 0 }
  };
}

function saveStats(stats) {
  Storage.setJSON(STATS_STORAGE_KEY, stats);
}

function updateStatsOnWin() {
  const today = getTodayString();
  const countedKey = `sotdle_silhouette_stat_counted_${currentDifficulty}_${today}`;
  if (Storage.get(countedKey) === 'true') return;

  const stats = getStats();
  stats.played += 1;
  stats.wins += 1;
  stats.currentStreak += 1;
  if (stats.currentStreak > stats.maxStreak) {
    stats.maxStreak = stats.currentStreak;
  }

  const attempts = gameState.guesses.length;
  if (attempts >= 1 && attempts <= 5) {
    stats.guessDistribution[attempts] = (stats.guessDistribution[attempts] || 0) + 1;
  } else {
    stats.guessDistribution['6+'] = (stats.guessDistribution['6+'] || 0) + 1;
  }

  saveStats(stats);
  Storage.set(countedKey, 'true');

  // Synchroniser le score avec Supabase
  syncSupabaseScore(stats);
}

async function syncSupabaseScore(stats) {
  const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
  const storedPseudo = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
  const pseudo = authUser?.displayName || storedPseudo;
  const effectiveStats = (typeof getPlayerFleetStats === 'function') ? getPlayerFleetStats() : stats;
  if (pseudo && typeof saveSupabaseScore === 'function') {
    try {
      await saveSupabaseScore(pseudo, effectiveStats);
    } catch (e) {}
  }
}

// ==========================================================
// COMPTEUR DE VICTOIRES MULTIJOUEUR EN LIGNE (SUPABASE)
// ==========================================================

async function refreshDailySolvers() {
  const today = getTodayString();
  let count = 0;

  if (typeof window.getModeSolversCount === 'function') {
    count = window.getModeSolversCount('silhouette');
  } else {
    count = parseInt(Storage.get(`sotdle_solvers_silhouette_${today}`) || '0', 10);
  }

  if (gameState.won) {
    count = Math.max(count || 0, 1);
  }

  dailySolversCount = count || 0;
  updateSolversUI(dailySolversCount, gameState.solverRank);
}

async function recordRealDailyLootWin() {
  const today = getTodayString();
  const rankKey = `sotdle_silhouette_${currentDifficulty}_rank_${today}`;

  if (typeof window.recordModeSolverWin === 'function') {
    dailySolversCount = window.recordModeSolverWin('silhouette', currentDifficulty);
  } else {
    dailySolversCount = Math.max(dailySolversCount + 1, 1);
  }

  let myRank = parseInt(Storage.get(rankKey) || '0', 10);
  if (!myRank) {
    myRank = dailySolversCount;
    Storage.set(rankKey, String(myRank));
  }
  gameState.solverRank = myRank;
  updateSolversUI(dailySolversCount, myRank);
  return myRank;
}

function updateSolversUI(count, myRank) {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const formatted = (count > 0 ? count : 0).toLocaleString(isFr ? 'fr-FR' : 'en-US');
  const solversCountEl = document.getElementById('solvers-count');
  if (solversCountEl) {
    solversCountEl.textContent = formatted;
  }
  const modalCountEl = document.getElementById('modal-solvers-count');
  if (modalCountEl) {
    modalCountEl.textContent = formatted;
  }

  const rankBannerEl = document.getElementById('solved-banner-rank');
  if (rankBannerEl && myRank) {
    rankBannerEl.style.display = 'block';
    const medal = getRankMedal(myRank);
    const ordinal = formatOrdinal(myRank);
    rankBannerEl.innerHTML = isFr
      ? `${medal} Tu es le <strong>${ordinal}</strong> pirate à avoir découvert le trésor aujourd'hui !`
      : `${medal} You are the <strong>${ordinal}</strong> pirate to discover today's treasure!`;
  }
}

function getRankMedal(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return '🎖️';
}

function formatOrdinal(n) {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  if (isFr) {
    if (n === 1) return '1er';
    return `${n}ème`;
  } else {
    if (n === 1) return '1st';
    if (n === 2) return '2nd';
    if (n === 3) return '3rd';
    return `${n}th`;
  }
}

// ==========================================================
// FENÊTRE MODALE DE VICTOIRE (RESULT OVERLAY)
// ==========================================================

function showWinModal(mode = currentDifficulty) {
  const targetMode = (mode === 'hard' || mode === 'normal') ? mode : currentDifficulty;
  const state = modeStates[targetMode];
  // Protection absolue : ne jamais afficher la modale si le mode ciblé n'a pas été gagné
  if (!state || !state.won || !state.target) return;

  const overlay = document.getElementById('result-overlay');
  const card = document.getElementById('result-card');
  if (!overlay || !card) return;

  const target = state.target;
  const attempts = state.guesses.length;
  const stats = getStats();
  const sotdleNum = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const myRank = state.solverRank || 1;
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  const primaryName = isFr ? target.name : (target.englishName || target.name);
  const secondaryName = isFr ? (target.englishName || '') : target.name;
  const catText = typeof getLocalizedField === 'function' ? getLocalizedField(target, 'category') : (isFr ? target.category : (target.categoryEn || target.category));
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(target, 'faction') : (isFr ? target.faction : (target.factionEn || target.faction));
  const descText = isFr ? target.description : (target.descriptionEn || target.description);

  // Construction de la grille d'emojis pour le partage
  const shareGrid = generateShareGrid(targetMode);

  // Détection du statut des autres modes (2 jeux en 1 pour Silhouette)
  const isHardMode = targetMode === 'hard';
  const otherSilhModeWon = isHardMode ? modeStates.normal.won : modeStates.hard.won;
  const otherSilhModeName = isHardMode ? (isFr ? 'Mode Silhouette Normal' : 'Normal Silhouette Mode') : (isFr ? 'Mode Silhouette Difficile' : 'Hard Silhouette Mode');
  const otherSilhModeDesc = isHardMode 
    ? (isFr ? 'Découvrez le second trésor avec indices de valeur !' : 'Discover the second treasure with price clues!')
    : (isFr ? 'Silhouette mystère différente sans aucun indice !' : 'Different mystery silhouette with zero clues!');
  const otherSilhModeIcon = isHardMode ? '✨' : '💀';
  const otherSilhModeKey = isHardMode ? 'normal' : 'hard';

  const classicSolved = typeof isClassicSolvedToday === 'function' ? isClassicSolvedToday() : false;

  let nextModeHtml = '';

  if (!otherSilhModeWon) {
    // Il reste l'autre mode Silhouette aujourd'hui !
    nextModeHtml = `
      <div class="result-next-mode-card">
        <div class="next-mode-badge">${isFr ? 'DÉFI DISPONIBLE (2 JEUX EN 1)' : 'CHALLENGE AVAILABLE (2 IN 1)'}</div>
        <div class="next-mode-content">
          <div class="next-mode-left">
            <div class="next-mode-icon">${otherSilhModeIcon}</div>
            <div class="next-mode-info">
              <div class="next-mode-title">${otherSilhModeName}</div>
              <div class="next-mode-desc">${otherSilhModeDesc}</div>
            </div>
          </div>
          <button type="button" class="btn-next-mode-action" id="btn-switch-to-other-mode" data-target-mode="${otherSilhModeKey}">
            <span>${isFr ? 'Jouer' : 'Play'}</span> ➔
          </button>
        </div>
      </div>
    `;
  } else if (typeof isSailsSolvedToday === 'function' && !isSailsSolvedToday()) {
    // Les 2 silhouettes sont faites mais le mode Voiles n'est pas encore complété
    const sailsAny = typeof isSailsAnySolvedToday === 'function' ? isSailsAnySolvedToday() : false;
    nextModeHtml = `
      <div class="result-next-mode-card">
        <div class="next-mode-badge">${sailsAny ? (isFr ? 'DÉFI DISPONIBLE (1/2 FAIT)' : 'CHALLENGE AVAILABLE (1/2 DONE)') : (isFr ? 'DÉFI SUIVANT (2 EN 1)' : 'NEXT CHALLENGE (2 IN 1)')}</div>
        <div class="next-mode-content">
          <div class="next-mode-left">
            <div class="next-mode-icon"><img src="images/icons/mode_sails.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
            <div class="next-mode-info">
              <div class="next-mode-title">${isFr ? 'Mode Voiles Floutées' : 'Blurred Sails Mode'} ${sailsAny ? '• 1/2' : ''}</div>
              <div class="next-mode-desc">${sailsAny ? (isFr ? 'Le Mode Difficile vous attend !' : 'Hard Mode awaits you!') : (isFr ? 'Devinez la voile mystère en 5 essais max !' : 'Identify the mystery sail in up to 5 tries!')}</div>
            </div>
          </div>
          <a href="sails.html" class="btn-next-mode-action" id="btn-next-mode-sails">
            <span>${isFr ? 'Jouer' : 'Play'}</span> ➔
          </a>
        </div>
      </div>
    `;
  } else if (!classicSolved) {
    // Les silhouettes et voiles sont faites mais le classique n'est pas encore fait
    nextModeHtml = `
      <div class="result-next-mode-card">
        <div class="next-mode-badge">${isFr ? 'DÉFI DISPONIBLE (1 RESTANT)' : 'CHALLENGE AVAILABLE (1 LEFT)'}</div>
        <div class="next-mode-content">
          <div class="next-mode-left">
            <div class="next-mode-icon"><img src="images/icons/mode_classic.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
            <div class="next-mode-info">
              <div class="next-mode-title">${isFr ? 'Mode Classique' : 'Classic Mode'}</div>
              <div class="next-mode-desc">${isFr ? 'Devinez le personnage avec des indices.' : 'Guess the character with clues.'}</div>
            </div>
          </div>
          <a href="classic.html" class="btn-next-mode-action" id="btn-next-mode-classic">
            <span>${isFr ? 'Jouer' : 'Play'}</span> ➔
          </a>
        </div>
      </div>
    `;
  } else {
    // Tous les 3 défis sont réussis
    nextModeHtml = `
      <div class="result-next-mode-card next-mode-locked">
        <div class="next-mode-badge">${isFr ? 'TOUS LES DÉFIS RÉUSSIS (3/3)' : 'ALL CHALLENGES COMPLETE (3/3)'}</div>
        <div class="next-mode-content">
          <div class="next-mode-left">
            <div class="next-mode-icon"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="10"/><polygon points="12 6 14 10 18 12 14 14 12 18 10 14 6 12 10 10 12 6"/></svg></div>
            <div class="next-mode-info">
              <div class="next-mode-title">${isFr ? 'Tous les défis du jour' : 'All daily challenges'}</div>
              <div class="next-mode-desc">${isFr ? 'Félicitations pirate ! Reviens demain à minuit UTC.' : 'Well done pirate! Return tomorrow at midnight UTC.'}</div>
            </div>
          </div>
          <span class="btn-next-mode-action btn-next-mode-disabled">
            <span>${isFr ? 'Terminé' : 'Completed'}</span> ✓
          </span>
        </div>
      </div>
    `;
  }

  card.innerHTML = `
    <button class="result-close-corner" id="modal-corner-close" aria-label="${isFr ? 'Fermer la fenêtre' : 'Close window'}" title="${isFr ? 'Fermer' : 'Close'}">✕</button>

    <div class="result-header">
      <div class="result-emoji" aria-hidden="true"><img src="images/icons/mode_silhouette.svg" width="48" height="48" alt="" style="vertical-align:middle;" /></div>
      <h2 class="result-title win">${isFr ? 'Trésor Découvert !' : 'Treasure Discovered!'}</h2>
      <div class="result-solver-rank-badge" id="modal-rank-badge">
        <span class="rank-badge-medal">${getRankMedal(myRank)}</span>
        <div class="rank-badge-text">
          ${isFr ? `Tu es le <strong class="rank-badge-ordinal">${formatOrdinal(myRank)}</strong> pirate à avoir trouvé le trésor d'aujourd'hui !` : `You are the <strong class="rank-badge-ordinal">${formatOrdinal(myRank)}</strong> pirate to find today's treasure!`}
        </div>
      </div>
    </div>

    <!-- Fiche détaillée du trésor découvert -->
    <div class="result-answer" style="margin: 0.8rem 0;">
      <div class="result-char-showcase">
        <div class="result-char-card" style="border-color: var(--gold-main); background: radial-gradient(circle at 50% 30%, rgba(212, 175, 55, 0.2), #070e19);">
          <img src="${target.image}" alt="${primaryName}" class="result-char-full-img" onerror="if(this.src.endsWith('.webp')){ this.src=this.src.replace('.webp','.png'); } else { this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex'; }" />
          <span class="result-char-fallback-emoji" style="display:none;" aria-hidden="true">${target.emoji || '👑'}</span>
        </div>
        <div class="result-answer-details">
          <div class="result-answer-label">${isFr ? `Trésor du jour • Mode Silhouette ${targetMode === 'hard' ? 'Difficile' : 'Normal'} #${sotdleNum}` : `Treasure of the Day • Silhouette Mode ${targetMode === 'hard' ? 'Hard' : 'Normal'} #${sotdleNum}`}</div>
          <div class="result-answer-name" style="color: var(--gold-bright);">${primaryName}</div>
          <div class="result-answer-sub">${catText} • ${isFr ? 'Faction :' : 'Faction:'} <strong>${factionText}</strong></div>
          <div class="result-answer-sub" style="color: #fef08a; font-weight: 700;">${isFr ? `Valeur : ~${target.baseValue.toLocaleString('fr-FR')} Pièces d'Or 🪙` : `Value: ~${target.baseValue.toLocaleString('en-US')} Gold Coins 🪙`}</div>
          <div style="font-size: 0.78rem; color: var(--text-dim); margin-top: 0.25rem;">${descText}</div>
        </div>
      </div>
    </div>

    <!-- Statistiques -->
    <div class="result-stats">
      <div class="result-stat">
        <div class="result-stat-val">${attempts}</div>
        <div class="result-stat-label">${attempts > 1 ? (isFr ? 'Tentatives' : 'Attempts') : (isFr ? 'Tentative' : 'Attempt')}</div>
      </div>
      <div class="result-stat">
        <div class="result-stat-val">${stats.currentStreak}</div>
        <div class="result-stat-label">${isFr ? 'Série' : 'Streak'}</div>
      </div>
      <div class="result-stat">
        <div class="result-stat-val">${stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 100}%</div>
        <div class="result-stat-label">${isFr ? 'Victoires' : 'Win Rate'}</div>
      </div>
    </div>

    <!-- Enchainement séquentiel LoLdle -->
    ${nextModeHtml}

    <!-- Grille de partage -->
    <div class="result-share-grid" aria-label="Résultat à copier">${shareGrid}</div>

    <!-- Compte à rebours minuit -->
    <div class="result-community-card">
      <div class="result-community-solvers">
        <span class="live-pulse" aria-hidden="true"></span>
        <span><strong>${dailySolversCount.toLocaleString(isFr ? 'fr-FR' : 'en-US')}</strong> ${isFr ? 'pirates ont trouvé' : 'pirates found it'}</span>
      </div>
      <div class="result-reset-timer">
        <span>${isFr ? 'Reset dans :' : 'Reset in:'}</span>
        <span class="next-countdown-val countdown-glow result-reset-val">--:--:--</span>
        <span class="result-reset-tz">(${isFr ? 'Minuit UTC+2' : 'Midnight UTC+2'})</span>
      </div>
    </div>

    <!-- Carte Profil Pirate & Classement -->
    ${typeof getResultPirateCardHtml === 'function' ? getResultPirateCardHtml(isFr, 'modal') : ''}

    <!-- Actions de partage -->
    <div class="result-actions">
      <button class="result-btn result-btn-share" id="btn-share-result">
        📋 ${isFr ? 'Copier résultat' : 'Copy result'}
      </button>
      <button class="result-btn result-btn-retry" id="close-overlay-btn">
        ${isFr ? 'Continuer' : 'Continue'}
      </button>
    </div>
  `;

  overlay.classList.add('visible');
  overlay.setAttribute('aria-hidden', 'false');
  if (typeof updateLoldleModesBar === 'function') updateLoldleModesBar();

  // Initialiser la carte profil pirate & classement sur l'écran de victoire
  if (typeof setupResultPirateCard === 'function') {
    setupResultPirateCard(stats, 'modal');
  }

  // Écouteurs de fermeture
  const closeBtn = document.getElementById('modal-corner-close');
  if (closeBtn) {
    closeBtn.onclick = () => closeWinModal();
  }

  const continueBtn = document.getElementById('close-overlay-btn');
  if (continueBtn) {
    continueBtn.onclick = () => closeWinModal();
  }

  const switchOtherBtn = document.getElementById('btn-switch-to-other-mode');
  if (switchOtherBtn) {
    switchOtherBtn.onclick = () => {
      const nextMode = switchOtherBtn.getAttribute('data-target-mode');
      closeWinModal();
      if (nextMode) {
        setDifficulty(nextMode);
      }
    };
  }

  const shareBtn = document.getElementById('btn-share-result');
  if (shareBtn) {
    shareBtn.onclick = () => {
      copyShareText(targetMode);
    };
  }

  overlay.onclick = (e) => {
    if (e.target === overlay) closeWinModal();
  };
}

function closeWinModal() {
  const overlay = document.getElementById('result-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
  }
}

function generateShareGrid(mode = currentDifficulty) {
  const targetMode = (mode === 'hard' || mode === 'normal') ? mode : currentDifficulty;
  const state = modeStates[targetMode];
  if (!state) return '';
  let rows = [];

  const displayGuesses = [...state.guesses].reverse();

  if (targetMode === 'hard') {
    let line = '';
    displayGuesses.forEach((g, idx) => {
      const isWin = g.loot.id === state.target.id;
      line += isWin ? '🟩' : '🟥';
      if ((idx + 1) % 6 === 0 && idx < displayGuesses.length - 1) {
        rows.push(line);
        line = '';
      }
    });
    if (line) rows.push(line);
  } else {
    displayGuesses.forEach(g => {
      const comp = g.comparison;
      let rowStr = '';
      // Catégorie
      rowStr += comp.category.status === 'correct' ? '🟩' : '🟥';
      // Faction
      rowStr += comp.faction.status === 'correct' ? '🟩' : (comp.faction.status === 'close' ? '🟨' : '🟥');
      // Prix
      if (comp.baseValue.direction === 'equal') rowStr += '🟩';
      else if (comp.baseValue.direction === 'up') rowStr += '⬆️';
      else if (comp.baseValue.direction === 'down') rowStr += '⬇️';
      else rowStr += '🟩';
      // Cendré
      rowStr += comp.isAshen.status === 'correct' ? '🟩' : '🟥';
      // Variante
      rowStr += comp.hasSkinVariant.status === 'correct' ? '🟩' : '🟥';

      rows.push(rowStr);
    });
  }

  return rows.join('\n');
}

function getShareText(mode = currentDifficulty) {
  const targetMode = (mode === 'hard' || mode === 'normal') ? mode : currentDifficulty;
  const state = modeStates[targetMode];
  if (!state) return '';
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const sotdleNum = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const attempts = state.guesses.length;
  const myRank = state.solverRank || 1;
  const grid = generateShareGrid(targetMode);
  const diffLabel = targetMode === 'hard' ? (isFr ? 'Difficile' : 'Hard') : (isFr ? 'Normal' : 'Normal');
  if (isFr) {
    return `Sotdle Silhouette (${diffLabel}) #${sotdleNum} (${attempts} essai${attempts > 1 ? 's' : ''}) • Rang #${myRank}\n\n${grid}\n\nTrouve le butin sur https://sotdle.com`;
  } else {
    return `Sotdle Silhouette (${diffLabel}) #${sotdleNum} (${attempts} attempt${attempts > 1 ? 's' : ''}) • Rank #${myRank}\n\n${grid}\n\nFind the loot on https://sotdle.com`;
  }
}

function copyShareText(mode = currentDifficulty) {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const text = getShareText(mode);
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      showToast(isFr ? 'Résultat copié dans le presse-papiers ! 🏴‍☠️' : 'Result copied to clipboard! 🏴‍☠️');
    }).catch(() => {
      fallbackCopy(text);
    });
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const ta = document.createElement('textarea');
  ta.value = text;
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(isFr ? 'Résultat copié dans le presse-papiers ! 🏴‍☠️' : 'Result copied to clipboard! 🏴‍☠️');
  } catch (e) {
    showToast(isFr ? 'Erreur de copie manuelle.' : 'Error copying text.');
  }
  document.body.removeChild(ta);
}

// ==========================================================
// FICHE DU TRÉSOR D'HIER (ACCORDÉON)
// ==========================================================

function initYesterdayCard() {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const card = document.getElementById('yesterday-card');
  const toggleBtn = document.getElementById('yesterday-toggle-btn');
  const drawer = document.getElementById('yesterday-drawer');
  const actionText = document.getElementById('yesterday-action-text');
  const tagEl = card ? card.querySelector('.yesterday-tag') : null;
  const prefixEl = card ? card.querySelector('[data-i18n="yesterday_loot_prefix"]') : null;

  const nameBtn = document.getElementById('yesterday-loot-name');
  const fullEl = document.getElementById('yesterday-full-name');
  const catEl = document.getElementById('yesterday-category-pill');
  const factionEl = document.getElementById('yesterday-attr-faction');
  const valEl = document.getElementById('yesterday-attr-value');
  const ashenEl = document.getElementById('yesterday-attr-ashen');
  const skinEl = document.getElementById('yesterday-attr-skin');
  const imgEl = document.getElementById('yesterday-loot-img');
  const fallbackEl = document.getElementById('yesterday-loot-fallback');

  const diffName = currentDifficulty === 'hard' 
    ? (isFr ? 'Difficile' : 'Hard') 
    : (isFr ? 'Normal' : 'Normal');

  const yesterday = typeof getYesterdayLoot === 'function' ? getYesterdayLoot(currentDifficulty) : null;
  if (!yesterday) return;

  const primaryName = isFr ? yesterday.name : (yesterday.englishName || yesterday.name);
  const catText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterday, 'category') : (isFr ? yesterday.category : (yesterday.categoryEn || yesterday.category));
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterday, 'faction') : (isFr ? yesterday.faction : (yesterday.factionEn || yesterday.faction));

  if (tagEl) {
    tagEl.textContent = isFr ? `📜 HIER (${diffName.toUpperCase()})` : `📜 YESTERDAY (${diffName.toUpperCase()})`;
  }
  if (prefixEl) {
    prefixEl.textContent = isFr ? `Trésor d'hier (${diffName}) :` : `Yesterday's loot (${diffName}):`;
  }
  if (nameBtn) nameBtn.textContent = primaryName;
  if (fullEl) fullEl.textContent = primaryName;
  if (catEl) catEl.textContent = catText;
  if (factionEl) factionEl.textContent = factionText;
  if (valEl) valEl.textContent = `~${yesterday.baseValue.toLocaleString(isFr ? 'fr-FR' : 'en-US')} 🪙`;
  if (ashenEl) ashenEl.textContent = yesterday.isAshen ? (isFr ? 'Oui 🔥' : 'Yes 🔥') : (isFr ? 'Non' : 'No');
  if (skinEl) skinEl.textContent = yesterday.hasSkinVariant ? (isFr ? 'Oui 🎨' : 'Yes 🎨') : (isFr ? 'Non' : 'No');
  if (fallbackEl) fallbackEl.textContent = yesterday.emoji || '👑';

  // Helper pour afficher l'image du loot d'hier avec gestion propre des erreurs et webp/png
  const loadYesterdayImage = () => {
    if (!imgEl || !yesterday.image) return;
    imgEl.src = yesterday.image;
    imgEl.alt = primaryName;
    imgEl.style.display = 'block';
    if (fallbackEl) fallbackEl.style.display = 'none';
    imgEl.onerror = () => {
      if (imgEl.src && imgEl.src.endsWith('.webp')) {
        imgEl.src = imgEl.src.replace('.webp', '.png');
      } else {
        imgEl.style.display = 'none';
        if (fallbackEl) {
          fallbackEl.style.display = 'flex';
          fallbackEl.textContent = yesterday.emoji || '👑';
        }
      }
    };
  };

  // Si le tiroir est déjà ouvert (changement de difficulté ou de langue), actualiser l'image immédiatement
  const isDrawerOpen = drawer && drawer.style.display === 'block';
  if (isDrawerOpen) {
    loadYesterdayImage();
  } else if (imgEl) {
    // Si fermé, réinitialiser la source pour recharger proprement à l'ouverture
    imgEl.removeAttribute('src');
    imgEl.style.display = 'none';
    if (fallbackEl) fallbackEl.style.display = 'flex';
  }

  if (toggleBtn && drawer && card) {
    toggleBtn.onclick = () => {
      const isOpen = drawer.style.display === 'block';
      const willOpen = !isOpen;
      drawer.style.display = willOpen ? 'block' : 'none';
      card.classList.toggle('open', willOpen);
      toggleBtn.setAttribute('aria-expanded', String(willOpen));
      if (actionText) {
        actionText.textContent = willOpen 
          ? (isFr ? 'Masquer la fiche' : 'Hide sheet') 
          : (isFr ? 'Voir la fiche' : 'View sheet');
      }

      if (willOpen) {
        loadYesterdayImage();
      }
    };
  }
}

// ==========================================================
// COMPTE À REBOURS MINUIT UTC+2
// ==========================================================

function updateCountdown() {
  const now = new Date();
  const utcMs = now.getTime() + (now.getTimezoneOffset() * 60000);
  const utc2Ms = utcMs + (2 * 3600000);
  const nowUtc2 = new Date(utc2Ms);

  const midnightUtc2 = new Date(utc2Ms);
  midnightUtc2.setUTCHours(24, 0, 0, 0);

  const diffMs = midnightUtc2.getTime() - nowUtc2.getTime();
  if (diffMs <= 0) {
    document.querySelectorAll('.next-countdown-val').forEach(el => el.textContent = '00:00:00');
    return;
  }

  const hours = Math.floor(diffMs / 3600000);
  const mins = Math.floor((diffMs % 3600000) / 60000);
  const secs = Math.floor((diffMs % 60000) / 1000);

  const timeStr = [
    String(hours).padStart(2, '0'),
    String(mins).padStart(2, '0'),
    String(secs).padStart(2, '0')
  ].join(':');

  document.querySelectorAll('.next-countdown-val').forEach(el => {
    el.textContent = timeStr;
  });
}

// ==========================================================
// TOAST NOTIFICATIONS
// ==========================================================

let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('visible');
  toast.setAttribute('aria-hidden', 'false');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove('visible');
    toast.setAttribute('aria-hidden', 'true');
  }, 3200);
}

// ==========================================================
// NAVBAR & NAVIGATION
// ==========================================================

function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileNav = document.getElementById('mobile-nav');

  window.addEventListener('scroll', () => {
    if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 10);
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
// PROFIL PIRATE & AUTHENTIFICATION SUPABASE (SYNCHRONISÉ)
// Déléguée au module unifié js/backend.js
// ==========================================================

// ==========================================================
// RÉACTION IMMÉDIATE AU CHANGEMENT DE LANGUE (i18n)
// ==========================================================

window.addEventListener('languagechange', () => {
  try { initDateDisplay(); } catch (e) {}
  try { applyDifficultyUI(currentDifficulty); } catch (e) {}
  try { renderAllGuesses(); } catch (e) {}
  try { initYesterdayCard(); } catch (e) {}
  try { updateSolversUI(dailySolversCount, gameState.solverRank); } catch (e) {}
  if (gameState.gameOver) {
    try { applyGameOverUI(); } catch (e) {}
    const overlay = document.getElementById('result-overlay');
    if (overlay && overlay.classList.contains('visible') && gameState.won) {
      try { showWinModal(); } catch (e) {}
    }
  } else {
    try { enableGameInputUI(); } catch (e) {}
  }
});


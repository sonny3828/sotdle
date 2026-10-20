/* ============================================================
   SOTDLE — js/silhouette.js
   Logique complète du Mode Silhouette (Trésors & Loots Sea of Thieves)
   Génération automatique anti-triche par Canvas avec élimination de lueur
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
// CONFIGURATION & ÉTAT DU JEU
// ==========================================================

const SILHOUETTE_STORAGE_PREFIX = 'sotdle_silhouette_game_';
const STATS_STORAGE_KEY = 'sotdle_silhouette_stats';
const DIFF_STORAGE_KEY = 'sotdle_silhouette_difficulty';

let gameState = {
  target: null,           // Loot du jour (objet de LOOTS)
  guesses: [],            // Tableau des devinettes { loot, comparison }
  difficulty: 'easy',     // 'easy' (avec indices & prix) ou 'normal' (silhouette pure)
  gameOver: false,
  won: false,
  date: '',               // Date YYYY-MM-DD
  solverRank: null
};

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
  try { initDifficultyTabs(); } catch (e) { console.error('initDifficultyTabs error:', e); }
  try { initDateDisplay(); } catch (e) { console.error('initDateDisplay error:', e); }
  try { initSotdleNumber(); } catch (e) { console.error('initSotdleNumber error:', e); }
  try { initGame(); } catch (e) { console.error('initGame error:', e); }
  try { initSearch(); } catch (e) { console.error('initSearch error:', e); }
  try { initTestModeWidget(); } catch (e) { console.error('initTestModeWidget error:', e); }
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
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' };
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
// SÉLECTEUR DE DIFFICULTÉ (FACILE vs NORMAL)
// ==========================================================

function initDifficultyTabs() {
  const savedDiff = Storage.get(DIFF_STORAGE_KEY) || 'easy';
  gameState.difficulty = savedDiff;
  applyDifficultyUI(savedDiff);

  const tabEasy = document.getElementById('tab-diff-easy');
  const tabNormal = document.getElementById('tab-diff-normal');

  if (tabEasy) {
    tabEasy.addEventListener('click', () => setDifficulty('easy'));
  }
  if (tabNormal) {
    tabNormal.addEventListener('click', () => setDifficulty('normal'));
  }
}

function setDifficulty(diff) {
  if (gameState.difficulty === diff) return;
  gameState.difficulty = diff;
  Storage.set(DIFF_STORAGE_KEY, diff);
  applyDifficultyUI(diff);
  renderAllGuesses();
}

function applyDifficultyUI(diff) {
  const tabEasy = document.getElementById('tab-diff-easy');
  const tabNormal = document.getElementById('tab-diff-normal');
  const hintEl = document.getElementById('difficulty-hint');
  const legendEl = document.getElementById('easy-legend');
  const tableHeaderEl = document.getElementById('guesses-table-header');
  const easyList = document.getElementById('guesses-list');
  const pureList = document.getElementById('pure-guesses-list');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (diff === 'easy') {
    if (tabEasy) { tabEasy.classList.add('active'); tabEasy.setAttribute('aria-selected', 'true'); }
    if (tabNormal) { tabNormal.classList.remove('active'); tabNormal.setAttribute('aria-selected', 'false'); }
    if (hintEl) hintEl.textContent = isFr 
      ? "Mode Facile : Silhouette + tableau d'indices (Prix en or ⬆️/⬇️, Catégorie, Faction, Variantes Cendrées ou de Modèle)."
      : "Easy Mode: Silhouette + clue table (Gold price ⬆️/⬇️, Category, Faction, Ashen or Model Variants).";
    if (legendEl) legendEl.style.display = 'flex';
    if (tableHeaderEl) tableHeaderEl.style.display = 'grid';
    if (easyList) easyList.style.display = 'flex';
    if (pureList) pureList.style.display = 'none';
  } else {
    if (tabNormal) { tabNormal.classList.add('active'); tabNormal.setAttribute('aria-selected', 'true'); }
    if (tabEasy) { tabEasy.classList.remove('active'); tabEasy.setAttribute('aria-selected', 'false'); }
    if (hintEl) hintEl.textContent = isFr 
      ? "Mode Normal : Silhouette Pure 🏴‍☠️ Aucun indice de prix ni de catégorie !"
      : "Normal Mode: Pure Silhouette 🏴‍☠️ No price or category hints!";
    if (legendEl) legendEl.style.display = 'none';
    if (tableHeaderEl) tableHeaderEl.style.display = 'none';
    if (easyList) easyList.style.display = 'none';
    if (pureList) pureList.style.display = 'flex';
  }
}

// ==========================================================
// SYSTÈME DE TEST / DÉBOGAGE LOCAL (SANS IMPACT SUR LES AUTRES)
// ==========================================================

function getActiveTestLoot() {
  // Seul l'administrateur Sonny SIMONE a accès au mode test
  if (typeof isSotdleAdmin === 'function' && !isSotdleAdmin()) {
    return null;
  }

  const params = new URLSearchParams(window.location.search);
  const paramVal = params.get('test') || params.get('loot');
  const sessionVal = sessionStorage.getItem('sotdle_test_loot_id');
  const raw = paramVal || sessionVal;

  if (raw) {
    const found = LOOTS.find(l => 
      String(l.id) === String(raw) || 
      l.name.toLowerCase() === raw.toLowerCase() || 
      l.englishName.toLowerCase() === raw.toLowerCase()
    );
    if (found) return found;
  }
  return null;
}

function renderTestBanner(target) {
  const existing = document.getElementById('dev-test-banner');
  if (existing) existing.remove();

  if (!gameState.isTestMode) return;

  const main = document.getElementById('silhouette-main');
  if (!main) return;

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const targetName = isFr ? target.name : (target.englishName || target.name);

  const banner = document.createElement('div');
  banner.className = 'dev-test-banner';
  banner.id = 'dev-test-banner';
  banner.innerHTML = `
    <div class="dev-test-banner-text">
      <span>👑</span>
      <span><strong>${isFr ? 'PANNEAU ADMIN (Sonny SIMONE) :' : 'ADMIN PANEL (Sonny SIMONE):'}</strong> ${isFr ? `Vous testez "<strong>${targetName}</strong>". Aucune statistique n'est envoyée au classement.` : `You are testing "<strong>${targetName}</strong>". No stats sent to leaderboard.`}</span>
    </div>
    <button type="button" class="dev-test-banner-quit" id="btn-quit-test">${isFr ? 'Quitter le test ✕' : 'Quit test ✕'}</button>
  `;

  main.insertBefore(banner, main.firstChild);

  const quitBtn = document.getElementById('btn-quit-test');
  if (quitBtn) {
    quitBtn.addEventListener('click', () => {
      sessionStorage.removeItem('sotdle_test_loot_id');
      const url = new URL(window.location.href);
      url.searchParams.delete('test');
      url.searchParams.delete('loot');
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
        ⚡ <strong>Réservé à Sonny SIMONE :</strong> Choisissez n'importe quel trésor pour prévisualiser sa silhouette et ses indices en direct. <em>Les autres joueurs voient toujours le vrai défi du jour.</em>
      </div>
      <div class="dev-test-form-group">
        <label class="dev-test-label" for="dev-test-select">Choisir un Trésor (${LOOTS.length} dispo) :</label>
        <select class="dev-test-select" id="dev-test-select"></select>
      </div>
      <div class="dev-test-actions">
        <button type="button" class="dev-test-btn dev-test-btn-apply" id="dev-test-apply-btn">
          🎯 Charger cette Silhouette
        </button>
        <button type="button" class="dev-test-btn dev-test-btn-reset" id="dev-test-reset-btn">
          🔄 Revenir au Trésor du Jour
        </button>
      </div>
    </div>
  `;
  document.body.appendChild(widget);

  const select = document.getElementById('dev-test-select');
  const categories = [...new Set(LOOTS.map(l => l.category))];
  categories.forEach(cat => {
    const group = document.createElement('optgroup');
    group.label = `--- ${cat.toUpperCase()}S ---`;
    const items = LOOTS.filter(l => l.category === cat);
    items.forEach(item => {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = `${item.emoji || '📦'} ${item.name} (~${item.baseValue} 🪙)`;
      if (gameState.target && gameState.target.id === item.id) {
        opt.selected = true;
      }
      group.appendChild(opt);
    });
    select.appendChild(group);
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
    sessionStorage.setItem('sotdle_test_loot_id', chosenId);
    const url = new URL(window.location.href);
    url.searchParams.set('test', chosenId);
    window.location.href = url.toString();
  });

  document.getElementById('dev-test-reset-btn').addEventListener('click', () => {
    sessionStorage.removeItem('sotdle_test_loot_id');
    const url = new URL(window.location.href);
    url.searchParams.delete('test');
    url.searchParams.delete('loot');
    window.location.href = url.pathname;
  });
}

// ==========================================================
// LOGIQUE DU JEU & ÉTAT
// ==========================================================

function initGame() {
  const testLoot = getActiveTestLoot();
  if (testLoot) {
    gameState.target = testLoot;
    gameState.isTestMode = true;
  } else {
    gameState.target = typeof getDailyLoot === 'function' ? getDailyLoot() : (typeof LOOTS !== 'undefined' ? LOOTS[0] : null);
    gameState.isTestMode = false;
  }

  if (!gameState.target && typeof LOOTS !== 'undefined' && LOOTS.length > 0) {
    gameState.target = LOOTS[0];
  }

  renderTestBanner(gameState.target);

  const today = getTodayString();
  const storageKey = gameState.isTestMode 
    ? `sotdle_silhouette_test_${gameState.target.id}` 
    : `${SILHOUETTE_STORAGE_PREFIX}${today}`;
  const saved = Storage.getJSON(storageKey);

  if (saved && (gameState.isTestMode || saved.date === today)) {
    gameState.guesses = saved.guesses || [];
    gameState.gameOver = saved.gameOver || false;
    gameState.won = saved.won || false;
    gameState.solverRank = saved.solverRank || null;
    gameState.date = today;
  } else {
    gameState.guesses = [];
    gameState.gameOver = false;
    gameState.won = false;
    gameState.date = today;
    gameState.solverRank = null;
  }

  // Rendu de la silhouette sur le Canvas anti-triche
  renderSilhouetteCanvas(gameState.target, gameState.won);

  // Rendu des essais
  renderAllGuesses();
  updateAttemptsCounterUI();

  // Si déjà résolu, afficher la bannière et réinitialiser les boutons
  if (gameState.gameOver) {
    applyGameOverUI();
    if (gameState.won && !gameState.isTestMode) {
      recordRealDailyLootWin();
    }
  }

  // Bouton revoir le résultat
  const reopenBtn = document.getElementById('reopen-result-btn');
  if (reopenBtn) {
    reopenBtn.addEventListener('click', () => showWinModal());
  }

  // Initialiser le widget de test flottant
  initTestModeWidget();
}

function saveGameState() {
  const today = getTodayString();
  const storageKey = gameState.isTestMode 
    ? `sotdle_silhouette_test_${gameState.target.id}` 
    : `${SILHOUETTE_STORAGE_PREFIX}${today}`;
  Storage.setJSON(storageKey, {
    date: today,
    guesses: gameState.guesses,
    gameOver: gameState.gameOver,
    won: gameState.won,
    solverRank: gameState.solverRank
  });
}

// ==========================================================
// MOTEUR DU CANVAS : GÉNÉRATION AUTOMATIQUE ET SÉCURISÉE DE LA SILHOUETTE
// AUCUNE URL DANS LE DOM AVANT VICTOIRE, ÉLIMINATION DU BLOOM / LUEUR
// ==========================================================

function renderSilhouetteCanvas(loot, isWon) {
  const canvas = document.getElementById('silhouette-canvas');
  const revealedImg = document.getElementById('revealed-loot-img');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (isWon) {
    // Si gagné : afficher la véritable illustration en couleur haute qualité
    if (revealedImg) {
      revealedImg.src = loot.image;
      revealedImg.alt = loot.name;
      revealedImg.style.display = 'block';
      revealedImg.onerror = () => {
        revealedImg.style.display = 'none';
        renderProceduralColorLoot(ctx, loot, canvas.width, canvas.height);
      };
    }
    return;
  }

  // Masquer l'image révélée tant que la devinette n'est pas trouvée
  if (revealedImg) {
    revealedImg.style.display = 'none';
    revealedImg.src = '';
  }

  // Chargement hors-écran pour sécuriser et ne jamais exposer de balise <img> dans l'inspecteur
  const offscreenImg = new Image();
  if (loot.image && (loot.image.startsWith('http://') || loot.image.startsWith('https://'))) {
    offscreenImg.crossOrigin = 'Anonymous';
  }
  offscreenImg.src = loot.image;

  offscreenImg.onload = () => {
    // Canvas tampon hors-écran
    const buffer = document.createElement('canvas');
    buffer.width = canvas.width;
    buffer.height = canvas.height;
    const bCtx = buffer.getContext('2d');

    // Mise à l'échelle en conservant le ratio
    const padding = 40;
    const maxW = canvas.width - padding * 2;
    const maxH = canvas.height - padding * 2;
    const scale = Math.min(maxW / offscreenImg.width, maxH / offscreenImg.height);
    const w = offscreenImg.width * scale;
    const h = offscreenImg.height * scale;
    const x = (canvas.width - w) / 2;
    const y = (canvas.height - h) / 2;

    bCtx.drawImage(offscreenImg, x, y, w, h);

    // FILTRAGE ANTI-LUEUR (THRESHOLD SUR L'ALPHA)
    // Les rayons de lumière, auras enflammées ou fumées ont une opacité alpha partielle.
    // Un seuil d'alpha (alphaThreshold = 55) élimine le halo et conserve la silhouette 3D parfaite !
    try {
      const imgData = bCtx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imgData.data;
      const ALPHA_THRESHOLD = 55;

      for (let i = 0; i < data.length; i += 4) {
        const alpha = data[i + 3];
        if (alpha >= ALPHA_THRESHOLD) {
          // Pixel solide du modèle 3D -> NOIR PUR OPAQUE
          data[i]     = 0;   // R
          data[i + 1] = 0;   // G
          data[i + 2] = 0;   // B
          data[i + 3] = 255; // A
        } else {
          // Pixel de lueur transparente -> TRANSPARENCE TOTALE
          data[i + 3] = 0;
        }
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.putImageData(imgData, 0, 0);
    } catch (e) {
      // Si restrictions de cross-origin local (file://), repli vectoriel immédiat
      renderVectorSilhouette(ctx, loot.category, canvas.width, canvas.height);
    }
  };

  offscreenImg.onerror = () => {
    // Repli vectoriel ultra soigné si l'utilisateur n'a pas encore déposé l'image PNG dans images/loot/
    renderVectorSilhouette(ctx, loot.category, canvas.width, canvas.height);
  };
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
  }

  ctx.restore();
}

/**
 * Dessin procédural coloré si l'image PNG n'est pas encore disponible
 */
function renderProceduralColorLoot(ctx, loot, w, h) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2;
  const cy = h / 2;

  // Aura dorée
  const grad = ctx.createRadialGradient(cx, cy, 30, cx, cy, 140);
  grad.addColorStop(0, 'rgba(212, 175, 55, 0.4)');
  grad.addColorStop(1, 'transparent');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 140, 0, Math.PI * 2);
  ctx.fill();

  // Emoji géant centré
  ctx.font = '100px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(loot.emoji || '👑', cx, cy - 10);

  // Nom du trésor
  ctx.font = 'bold 18px Cinzel, serif';
  ctx.fillStyle = '#f6e05e';
  ctx.shadowColor = 'rgba(0,0,0,0.8)';
  ctx.shadowBlur = 8;
  ctx.fillText(loot.name, cx, cy + 75);

  ctx.restore();
}

// ==========================================================
// BARRE DE RECHERCHE AVEC AUTO-COMPLÉTION
// ==========================================================

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
    guessBtn.disabled = true;
    input.classList.toggle('has-value', q.length > 0);

    if (q.length < 1 || gameState.gameOver) {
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
      currentHighlightIndex = Math.min(currentHighlightIndex + 1, items.length - 1);
      updateHighlight(items);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      currentHighlightIndex = Math.max(currentHighlightIndex - 1, -1);
      updateHighlight(items);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (currentHighlightIndex >= 0 && items[currentHighlightIndex]) {
        items[currentHighlightIndex].click();
      } else if (selectedLoot) {
        handleGuess();
      }
    } else if (e.key === 'Escape') {
      hideSuggestions();
    }
  });

  clearBtn?.addEventListener('click', () => {
    input.value = '';
    input.classList.remove('has-value');
    selectedLoot = null;
    guessBtn.disabled = true;
    hideSuggestions();
    input.focus();
  });

  guessBtn.addEventListener('click', () => {
    if (selectedLoot && !gameState.gameOver) {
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
  const guessBtn = document.getElementById('guess-btn');
  if (!list) return;

  const q = query.toLowerCase();
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const guessedIds = new Set(gameState.guesses.map(g => g.loot.id));

  // Filtrer les loots contenant la recherche (nom FR, nom EN ou catégorie)
  const matches = LOOTS.filter(l =>
    (l.name && l.name.toLowerCase().includes(q)) ||
    (l.englishName && l.englishName.toLowerCase().includes(q)) ||
    (l.category && l.category.toLowerCase().includes(q)) ||
    (l.categoryEn && l.categoryEn.toLowerCase().includes(q))
  );

  if (!matches.length) {
    hideSuggestions();
    return;
  }

  // Trier : correspondances prioritaires selon la langue active
  matches.sort((a, b) => {
    const aMain = (isFr ? a.name : (a.englishName || a.name)).toLowerCase();
    const bMain = (isFr ? b.name : (b.englishName || b.name)).toLowerCase();
    const getScore = (name) => {
      if (name.startsWith(q)) return 0;
      if (name.split(/\s+/).some(w => w.startsWith(q))) return 1;
      return 2;
    };
    const diff = getScore(aMain) - getScore(bMain);
    if (diff !== 0) return diff;
    return aMain.localeCompare(bMain);
  });

  list.innerHTML = '';
  currentHighlightIndex = -1;

  matches.slice(0, 10).forEach((loot, i) => {
    const isGuessed = guessedIds.has(loot.id);
    const li = document.createElement('li');
    li.className = 'suggestion-item' + (isGuessed ? ' already-guessed' : '');
    li.setAttribute('role', 'option');
    li.setAttribute('id', `suggestion-${loot.id}`);
    li.setAttribute('aria-selected', 'false');

    const primaryName = isFr ? loot.name : (loot.englishName || loot.name);
    const secondaryName = isFr ? (loot.englishName || '') : loot.name;
    const catDisplay = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'category') : (isFr ? loot.category : (loot.categoryEn || loot.category));

    const re = new RegExp(`(${escapeRegex(query)})`, 'gi');
    let nameHtml = primaryName.replace(re, '<span class="suggestion-highlight">$1</span>');
    let aliasHtml = secondaryName ? secondaryName.replace(re, '<span class="suggestion-highlight">$1</span>') : '';

    const hasImg = Boolean(loot.image);

    li.innerHTML = `
      <div class="suggestion-avatar">
        ${hasImg ? `<img src="${loot.image}" alt="${primaryName}" class="suggestion-img" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />` : ''}
        <span class="suggestion-emoji" style="${hasImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${loot.emoji || '📦'}</span>
      </div>
      <div class="suggestion-info">
        <span class="suggestion-name">${nameHtml}</span>
        <span class="suggestion-alias">(${aliasHtml ? `${aliasHtml} • ` : ''}${catDisplay})</span>
      </div>
    `;

    if (!isGuessed) {
      li.addEventListener('click', () => {
        selectedLoot = loot;
        input.value = primaryName;
        input.classList.add('has-value');
        hideSuggestions();
        if (guessBtn) guessBtn.disabled = false;
        input.focus();
      });
    }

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
    updateStatsOnWin();
    recordRealDailyLootWin();
    renderSilhouetteCanvas(target, true);
    applyGameOverUI();
    saveGameState();
    renderAllGuesses();
    updateAttemptsCounterUI();

    // Révélation et fenêtre modale de victoire
    setTimeout(() => {
      showWinModal();
    }, 650);
  } else {
    saveGameState();
    renderAllGuesses();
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

function renderAllGuesses() {
  const emptyState = document.getElementById('empty-state');
  const easyList = document.getElementById('guesses-list');
  const pureList = document.getElementById('pure-guesses-list');

  if (gameState.guesses.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    if (easyList) easyList.innerHTML = '';
    if (pureList) pureList.innerHTML = '';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';

  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  if (gameState.difficulty === 'easy') {
    // Mode Facile : Grille détaillée avec indices
    if (easyList) {
      easyList.innerHTML = '';
      gameState.guesses.forEach((guessItem) => {
        const row = createEasyGuessRow(guessItem.loot, guessItem.comparison);
        easyList.appendChild(row);
      });
    }
  } else {
    // Mode Normal : Badges compacts (Silhouette pure)
    if (pureList) {
      pureList.innerHTML = '';
      gameState.guesses.forEach((guessItem) => {
        const pill = document.createElement('div');
        pill.className = 'pure-guess-pill';
        const isWin = guessItem.loot.id === gameState.target.id;
        const name = isFr ? guessItem.loot.name : (guessItem.loot.englishName || guessItem.loot.name);
        if (isWin) {
          pill.style.background = 'rgba(21, 128, 61, 0.25)';
          pill.style.borderColor = '#22c55e';
          pill.style.color = '#86efac';
          pill.innerHTML = `<span>👑 ${name}</span> <strong>(${isFr ? 'TROUVÉ !' : 'FOUND!'})</strong>`;
        } else {
          pill.innerHTML = `<span>❌ ${guessItem.loot.emoji || '📦'} ${name}</span>`;
        }
        pureList.appendChild(pill);
      });
    }
  }
}

function createEasyGuessRow(loot, comp) {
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
      ${hasImg ? `<img src="${loot.image}" alt="${primaryName}" class="guess-char-img" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />` : ''}
      <span class="guess-char-emoji" style="${hasImg ? 'display:none;' : 'display:flex;'}" aria-hidden="true">${loot.emoji || '📦'}</span>
    </div>
    <div class="guess-char-info">
      <div class="guess-char-name">${primaryName}</div>
      ${secondaryName && secondaryName !== primaryName ? `<div class="guess-char-sub">${secondaryName}</div>` : ''}
    </div>
  `;

  // Colonne 2 : Catégorie
  const catText = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'category') : (isFr ? loot.category : (loot.categoryEn || loot.category));
  const catCell = createCell(catText, comp.category.status);
  catCell.style.animationDelay = '0.05s';

  // Colonne 3 : Faction
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(loot, 'faction') : (isFr ? loot.faction : (loot.factionEn || loot.faction));
  const factionCell = createCell(factionText, comp.faction.status);
  factionCell.style.animationDelay = '0.15s';

  // Colonne 4 : Prix en Or avec Flèche
  const priceCell = document.createElement('div');
  priceCell.className = `guess-cell flip cell-${comp.baseValue.status}`;
  priceCell.style.animationDelay = '0.25s';
  let priceSub = '';
  if (comp.baseValue.direction === 'up') {
    priceSub = `<span class="price-sub up">${isFr ? '⬆️ Plus cher' : '⬆️ Higher'}</span>`;
  } else if (comp.baseValue.direction === 'down') {
    priceSub = `<span class="price-sub down">${isFr ? '⬇️ Moins cher' : '⬇️ Lower'}</span>`;
  } else {
    priceSub = `<span class="price-sub exact">${isFr ? '✓ Exact' : '✓ Exact'}</span>`;
  }
  const formattedVal = `${loot.baseValue.toLocaleString(isFr ? 'fr-FR' : 'en-US')} 🪙`;
  priceCell.innerHTML = `
    <div>
      <div style="font-weight:700;">${formattedVal}</div>
      ${priceSub}
    </div>
    <span class="cell-status-icon">${comp.baseValue.status === 'correct' ? '✓' : comp.baseValue.status === 'close' ? '~' : '✗'}</span>
  `;

  // Colonne 5 : Cendré (Oui / Non)
  const ashenText = comp.isAshen.value 
    ? (isFr ? 'Cendré 🔥' : 'Ashen 🔥') 
    : (isFr ? 'Standard' : 'Standard');
  const ashenCell = createCell(ashenText, comp.isAshen.status);
  ashenCell.style.animationDelay = '0.35s';

  // Colonne 6 : Variante de Modèle (Oui / Non)
  const skinText = comp.hasSkinVariant.value
    ? (isFr ? 'Variantes Oui' : 'Variants Yes')
    : (isFr ? 'Modèle Unique' : 'Unique Model');
  const skinCell = createCell(skinText, comp.hasSkinVariant.status);
  skinCell.style.animationDelay = '0.45s';

  row.appendChild(nameCell);
  row.appendChild(catCell);
  row.appendChild(factionCell);
  row.appendChild(priceCell);
  row.appendChild(ashenCell);
  row.appendChild(skinCell);

  return row;
}

function createCell(text, status) {
  const cell = document.createElement('div');
  cell.className = `guess-cell flip cell-${status}`;
  cell.innerHTML = `
    <span>${text}</span>
    <span class="cell-status-icon">${status === 'correct' ? '✓' : status === 'close' ? '~' : '✗'}</span>
  `;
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
      ? "Défi du jour complété ! Reviens à minuit pour le prochain trésor."
      : "Daily challenge completed! Return at midnight for the next treasure.";
  }
  if (guessBtn) {
    guessBtn.disabled = true;
  }
  if (solvedBanner) {
    solvedBanner.style.display = 'block';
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
  if (gameState.isTestMode) return; // Mode test : ne pas altérer les stats réelles

  const today = getTodayString();
  const countedKey = `sotdle_silhouette_stat_counted_${today}`;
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
  if (gameState.isTestMode) return;
  const profile = getPirateProfile();
  if (profile && profile.pseudo && typeof saveSupabaseScore === 'function') {
    try {
      await saveSupabaseScore(profile.pseudo, stats);
    } catch (e) {}
  }
}

// ==========================================================
// COMPTEUR DE VICTOIRES MULTIJOUEUR EN LIGNE (SUPABASE)
// ==========================================================

async function refreshDailySolvers() {
  const today = getTodayString();
  let count = null;

  if (typeof fetchSupabaseDailySolvers === 'function') {
    try {
      const sbCount = await fetchSupabaseDailySolvers(`silhouette_${today}`);
      if (typeof sbCount === 'number') count = sbCount;
    } catch (e) {}
  }

  if (count === null) {
    count = parseInt(Storage.get(`sotdle_silhouette_solvers_${today}`) || '0', 10);
  }

  if (gameState.won) {
    count = Math.max(count || 0, 1);
  }

  dailySolversCount = count || 0;
  Storage.set(`sotdle_silhouette_solvers_${today}`, String(dailySolversCount));
  updateSolversUI(dailySolversCount, gameState.solverRank);
}

async function recordRealDailyLootWin() {
  if (gameState.isTestMode) {
    gameState.solverRank = 1;
    updateSolversUI(dailySolversCount, 1);
    showToast("🧪 Mode Test : Victoire test validée ! (Non enregistrée en ligne)");
    return 1;
  }

  const today = getTodayString();
  const sentKey = `sotdle_silhouette_sent_${today}`;
  const rankKey = `sotdle_silhouette_rank_${today}`;

  let myRank = parseInt(Storage.get(rankKey) || '0', 10);
  if (!myRank) {
    dailySolversCount = Math.max(dailySolversCount + 1, 1);
    myRank = dailySolversCount;
    Storage.set(rankKey, String(myRank));
  }
  gameState.solverRank = myRank;
  updateSolversUI(dailySolversCount, myRank);

  if (Storage.get(sentKey) === 'true') {
    return myRank;
  }
  Storage.set(sentKey, 'true');

  if (typeof incrementSupabaseDailySolver === 'function') {
    try {
      const sbNew = await incrementSupabaseDailySolver(`silhouette_${today}`);
      if (typeof sbNew === 'number') {
        dailySolversCount = Math.max(dailySolversCount, sbNew);
        myRank = sbNew;
        gameState.solverRank = myRank;
        Storage.set(rankKey, String(myRank));
        updateSolversUI(dailySolversCount, myRank);
        return myRank;
      }
    } catch (e) {}
  }

  return myRank;
}

function updateSolversUI(count, myRank) {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const solversCountEl = document.getElementById('solvers-count');
  if (solversCountEl) {
    solversCountEl.textContent = count > 0 ? count.toLocaleString(isFr ? 'fr-FR' : 'en-US') : '0';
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

function showWinModal() {
  const overlay = document.getElementById('result-overlay');
  const card = document.getElementById('result-card');
  if (!overlay || !card) return;

  const target = gameState.target;
  const attempts = gameState.guesses.length;
  const stats = getStats();
  const sotdleNum = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const myRank = gameState.solverRank || 1;
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  const primaryName = isFr ? target.name : (target.englishName || target.name);
  const secondaryName = isFr ? (target.englishName || '') : target.name;
  const catText = typeof getLocalizedField === 'function' ? getLocalizedField(target, 'category') : (isFr ? target.category : (target.categoryEn || target.category));
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(target, 'faction') : (isFr ? target.faction : (target.factionEn || target.faction));
  const descText = isFr ? target.description : (target.descriptionEn || target.description);

  // Construction de la grille d'emojis pour le partage
  const shareGrid = generateShareGrid();

  card.innerHTML = `
    <button class="result-close-corner" id="modal-corner-close" aria-label="${isFr ? 'Fermer la fenêtre' : 'Close window'}" title="${isFr ? 'Fermer' : 'Close'}">✕</button>

    <div class="result-header">
      <div class="result-emoji" aria-hidden="true">💎</div>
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
          <img src="${target.image}" alt="${primaryName}" class="result-char-full-img" onerror="this.style.display='none'; if(this.nextElementSibling) this.nextElementSibling.style.display='flex';" />
          <span class="result-char-fallback-emoji" style="display:none;" aria-hidden="true">${target.emoji || '👑'}</span>
        </div>
        <div class="result-answer-details">
          <div class="result-answer-label">${isFr ? `Trésor du jour • Mode Silhouette #${sotdleNum}` : `Treasure of the Day • Silhouette Mode #${sotdleNum}`}</div>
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
      </div>
    </div>

    <!-- Actions de partage -->
    <div class="result-actions" style="margin-top: 0.8rem; display: flex; gap: 0.6rem; flex-wrap: wrap;">
      <button class="result-btn result-btn-share" id="btn-share-result" style="flex: 1;">
        📋 ${isFr ? 'Copier le Résultat' : 'Copy Result'}
      </button>
      <a href="https://twitter.com/intent/tweet?text=${encodeURIComponent(getShareText())}" target="_blank" rel="noopener" class="result-btn" style="background: rgba(29, 155, 240, 0.2); border: 1px solid #1d9bf0; color: #fff;">
        ${isFr ? 'Partager sur X' : 'Share on X'}
      </a>
    </div>
  `;

  overlay.classList.add('visible');
  overlay.setAttribute('aria-hidden', 'false');

  // Écouteurs de fermeture
  const closeBtn = document.getElementById('modal-corner-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => closeWinModal());
  }

  const shareBtn = document.getElementById('btn-share-result');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      copyShareText();
    });
  }

  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeWinModal();
  });
}

function closeWinModal() {
  const overlay = document.getElementById('result-overlay');
  if (overlay) {
    overlay.classList.remove('visible');
    overlay.setAttribute('aria-hidden', 'true');
  }
}

function generateShareGrid() {
  const sotdleNum = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const attempts = gameState.guesses.length;
  let rows = [];

  // Les 5 dernières devinettes ou toutes si <= 6
  const displayGuesses = [...gameState.guesses].reverse();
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
    else rowStr += '⬇️';
    // Cendré
    rowStr += comp.isAshen.status === 'correct' ? '🟩' : '🟥';
    // Variante
    rowStr += comp.hasSkinVariant.status === 'correct' ? '🟩' : '🟥';

    rows.push(rowStr);
  });

  return rows.join('\n');
}

function getShareText() {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const sotdleNum = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const attempts = gameState.guesses.length;
  const myRank = gameState.solverRank || 1;
  const grid = generateShareGrid();
  if (isFr) {
    return `💎 Sotdle Silhouette #${sotdleNum} (${attempts} essai${attempts > 1 ? 's' : ''}) • Rang #${myRank}\n\n${grid}\n\nTrouve le butin sur https://sotdle.com`;
  } else {
    return `💎 Sotdle Silhouette #${sotdleNum} (${attempts} attempt${attempts > 1 ? 's' : ''}) • Rank #${myRank}\n\n${grid}\n\nFind the loot on https://sotdle.com`;
  }
}

function copyShareText() {
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
  const text = getShareText();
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
  const sotdleNum = typeof getSotdleLootNumber === 'function' ? getSotdleLootNumber() : 1;
  const card = document.getElementById('yesterday-card');
  const toggleBtn = document.getElementById('yesterday-toggle-btn');
  const drawer = document.getElementById('yesterday-drawer');
  const actionText = document.getElementById('yesterday-action-text');
  const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

  // Si c'est le Jour 1 du Mode Silhouette (aujourd'hui)
  if (sotdleNum <= 1) {
    const nameBtn = document.getElementById('yesterday-loot-name');
    if (nameBtn) nameBtn.textContent = isFr ? 'Premier jour du Mode Silhouette ! 🎉' : 'First day of Silhouette Mode! 🎉';
    if (actionText) actionText.textContent = isFr ? 'Lancement' : 'Launch';

    if (drawer) {
      drawer.innerHTML = `
        <div style="text-align: center; padding: 0.6rem 0.5rem; color: var(--gold-bright); font-family: var(--font-heading); font-size: 0.88rem; line-height: 1.5;">
          ${isFr ? `💎 Bienvenue pirate ! Aujourd'hui marque le tout premier jour officiel du Mode Silhouette (Défi #1).<br/>
          <span style="font-size: 0.8rem; color: var(--text-muted); font-family: var(--font-body);">Le trésor d'hier et sa valeur apparaîtront ici dès demain à minuit (UTC+2) !</span>` : `💎 Welcome pirate! Today marks the very first official day of Silhouette Mode (Challenge #1).<br/>
          <span style="font-size: 0.8rem; color: var(--text-muted); font-family: var(--font-body);">Yesterday's treasure and value will appear here starting tomorrow at midnight (UTC+2)!</span>`}
        </div>
      `;
    }

    if (toggleBtn && drawer && card) {
      toggleBtn.onclick = () => {
        const isOpen = drawer.style.display === 'block';
        drawer.style.display = isOpen ? 'none' : 'block';
        card.classList.toggle('open', !isOpen);
        toggleBtn.setAttribute('aria-expanded', String(!isOpen));
        if (actionText) actionText.textContent = isOpen ? (isFr ? 'Masquer' : 'Hide') : (isFr ? 'Lancement' : 'Launch');
      };
    }
    return;
  }

  const yesterday = typeof getYesterdayLoot === 'function' ? getYesterdayLoot() : null;
  if (!yesterday) return;

  const nameBtn = document.getElementById('yesterday-loot-name');
  const fullEl = document.getElementById('yesterday-full-name');
  const catEl = document.getElementById('yesterday-category-pill');
  const factionEl = document.getElementById('yesterday-attr-faction');
  const valEl = document.getElementById('yesterday-attr-value');
  const ashenEl = document.getElementById('yesterday-attr-ashen');
  const skinEl = document.getElementById('yesterday-attr-skin');
  const imgEl = document.getElementById('yesterday-loot-img');
  const fallbackEl = document.getElementById('yesterday-loot-fallback');

  const primaryName = isFr ? yesterday.name : (yesterday.englishName || yesterday.name);
  const catText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterday, 'category') : (isFr ? yesterday.category : (yesterday.categoryEn || yesterday.category));
  const factionText = typeof getLocalizedField === 'function' ? getLocalizedField(yesterday, 'faction') : (isFr ? yesterday.faction : (yesterday.factionEn || yesterday.faction));

  if (nameBtn) nameBtn.textContent = primaryName;
  if (fullEl) fullEl.textContent = primaryName;
  if (catEl) catEl.textContent = catText;
  if (factionEl) factionEl.textContent = factionText;
  if (valEl) valEl.textContent = `~${yesterday.baseValue.toLocaleString(isFr ? 'fr-FR' : 'en-US')} 🪙`;
  if (ashenEl) ashenEl.textContent = yesterday.isAshen ? (isFr ? 'Oui 🔥' : 'Yes 🔥') : (isFr ? 'Non' : 'No');
  if (skinEl) skinEl.textContent = yesterday.hasSkinVariant ? (isFr ? 'Oui 🎨' : 'Yes 🎨') : (isFr ? 'Non' : 'No');

  if (imgEl && yesterday.image) {
    imgEl.src = yesterday.image;
    imgEl.alt = primaryName;
    imgEl.style.display = 'block';
    if (fallbackEl) fallbackEl.style.display = 'none';
    imgEl.onerror = () => {
      imgEl.style.display = 'none';
      if (fallbackEl) {
        fallbackEl.style.display = 'flex';
        fallbackEl.textContent = yesterday.emoji || '👑';
      }
    };
  } else if (fallbackEl) {
    fallbackEl.textContent = yesterday.emoji || '👑';
  }

  // Écouteur accordéon
  if (toggleBtn && drawer && card) {
    toggleBtn.onclick = () => {
      const isOpen = drawer.style.display === 'block';
      drawer.style.display = isOpen ? 'none' : 'block';
      card.classList.toggle('open', !isOpen);
      toggleBtn.setAttribute('aria-expanded', String(!isOpen));
      if (actionText) actionText.textContent = isOpen ? (isFr ? 'Masquer la fiche' : 'Hide sheet') : (isFr ? 'Voir la fiche' : 'View sheet');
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
      const stats = getStats();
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
    const stats = getStats();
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

// ==========================================================
// RÉACTION IMMÉDIATE AU CHANGEMENT DE LANGUE (i18n)
// ==========================================================

window.addEventListener('languagechange', () => {
  try { initDateDisplay(); } catch (e) {}
  try { applyDifficultyUI(gameState.difficulty); } catch (e) {}
  try { renderAllGuesses(); } catch (e) {}
  try { initYesterdayCard(); } catch (e) {}
  try { updateSolversUI(dailySolversCount, gameState.solverRank); } catch (e) {}
  if (gameState.isTestMode && gameState.target) {
    try { renderTestBanner(gameState.target); } catch (e) {}
  }
  if (gameState.gameOver) {
    try { applyGameOverUI(); } catch (e) {}
    const overlay = document.getElementById('result-overlay');
    if (overlay && overlay.classList.contains('visible') && gameState.won) {
      try { showWinModal(); } catch (e) {}
    }
  }
});


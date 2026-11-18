/* ============================================================
   SOTDLE - js/sails.js
   Logique Frontend pour le Mode "Devine la voile floutee".
   100% harmonise avec le Mode Silhouette (audio SFX, raccourci Entree,
   dimensions des cartes 76px, indicateurs d'etat et legende).
   Strictement aucun emoji dans l'ensemble du fichier.
   ============================================================ */

'use strict';

(function () {
  const STORAGE_PREFIX = 'sotdle_sails_game_';

  // ============================================================
  // EFFETS SONORES (SYNTHESE WEB AUDIO API - AUCUN FICHIER REQUIS)
  // ============================================================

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

  // ============================================================
  // ETAT GLOBAL
  // ============================================================

  const state = {
    mode: 'normal', // 'normal' | 'hard'
    target: null,
    attempts: 0,
    maxAttempts: 5,
    unlockedBlurLevel: 5,
    gameOver: false,
    won: false,
    guesses: [],
    selectedSail: null,
    highlightedIndex: -1
  };

  const elements = {};
  let toastTimer = null;

  function refreshElements() {
    elements.sailImg = document.getElementById('sail-display-img');
    elements.blurLevelVal = document.getElementById('blur-level-val');
    elements.attemptNum = document.getElementById('attempt-current-num');
    elements.dateDisplay = document.getElementById('date-display');
    elements.searchInput = document.getElementById('search-input');
    elements.searchClear = document.getElementById('search-clear');
    elements.suggestionsList = document.getElementById('suggestions-list');
    elements.guessBtn = document.getElementById('guess-btn');
    elements.tabNormal = document.getElementById('tab-diff-normal');
    elements.tabHard = document.getElementById('tab-diff-hard');
    elements.guessesList = document.getElementById('guesses-list');
    elements.pureGuessesList = document.getElementById('pure-guesses-list');
    elements.guessColumns = document.getElementById('guess-columns');
    elements.emptyState = document.getElementById('empty-state');
    elements.easyLegend = document.getElementById('easy-legend');
    elements.solvedBanner = document.getElementById('solved-banner');
    elements.bannerTitle = document.getElementById('banner-title');
    elements.bannerSub = document.getElementById('banner-sub');
    elements.reopenResultBtn = document.getElementById('reopen-result-btn');
    elements.resultOverlay = document.getElementById('result-overlay');
    elements.resultCard = document.getElementById('result-card');
    elements.rulesModal = document.getElementById('rules-overlay') || document.getElementById('rules-modal');
    elements.btnOpenRules = document.getElementById('btn-open-rules');
    elements.btnCloseRules = document.getElementById('rules-corner-close') || document.getElementById('btn-close-rules');
    elements.rulesGotIt = document.getElementById('rules-btn-gotit');
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    if (!toast) {
      alert(msg);
      return;
    }
    toast.textContent = msg;
    toast.classList.add('visible');
    toast.setAttribute('aria-hidden', 'false');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('visible');
      toast.setAttribute('aria-hidden', 'true');
    }, 3000);
  }

  function getTodayString() {
    const utc2 = new Date(Date.now() + 2 * 3600000);
    const y = utc2.getUTCFullYear();
    const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc2.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getStorageKey(mode) {
    return `${STORAGE_PREFIX}${mode}_${getTodayString()}`;
  }

  function saveLocalState() {
    try {
      const payload = {
        attempts: state.attempts,
        unlockedBlurLevel: state.unlockedBlurLevel,
        gameOver: state.gameOver,
        won: state.won,
        guesses: state.guesses
      };
      localStorage.setItem(getStorageKey(state.mode), JSON.stringify(payload));
    } catch (e) {}
  }

  function loadLocalState() {
    try {
      const raw = localStorage.getItem(getStorageKey(state.mode));
      if (raw) return JSON.parse(raw);
      if (state.mode === 'normal') {
        const legacy = localStorage.getItem(`${STORAGE_PREFIX}${getTodayString()}`);
        if (legacy) return JSON.parse(legacy);
      }
      return null;
    } catch (e) {
      return null;
    }
  }

  function normalizeText(str) {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  // ============================================================
  // DATE DU JOUR, NUMERO D'EDITION ET STATS MONDIALES (SOLVERS)
  // ============================================================

  let dailySolversCount = 0;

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
    const num = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
    const tagEl = document.getElementById('sotdle-edition-tag');
    if (tagEl) tagEl.textContent = `#${num}`;
  }

  function updateDifficultyTabsBadges() {
    const today = getTodayString();
    const checkNormal = document.getElementById('check-diff-normal');
    const checkHard = document.getElementById('check-diff-hard');

    let normalDone = false;
    let hardDone = false;
    try {
      const rawN = localStorage.getItem(`${STORAGE_PREFIX}normal_${today}`);
      if (rawN) {
        const d = JSON.parse(rawN);
        if (d && (d.won || d.gameOver)) normalDone = true;
      }
      const rawLeg = localStorage.getItem(`${STORAGE_PREFIX}${today}`);
      if (rawLeg) {
        const d = JSON.parse(rawLeg);
        if (d && (d.won || d.gameOver)) normalDone = true;
      }
      if (localStorage.getItem(`sotdle_finished_sails_normal_${today}`) === 'true') normalDone = true;
      if (localStorage.getItem(`sotdle_won_sails_normal_${today}`) === 'true') normalDone = true;

      const rawH = localStorage.getItem(`${STORAGE_PREFIX}hard_${today}`);
      if (rawH) {
        const d = JSON.parse(rawH);
        if (d && (d.won || d.gameOver)) hardDone = true;
      }
      if (localStorage.getItem(`sotdle_finished_sails_hard_${today}`) === 'true') hardDone = true;
      if (localStorage.getItem(`sotdle_won_sails_hard_${today}`) === 'true') hardDone = true;
    } catch (e) {}

    if (checkNormal) checkNormal.style.display = normalDone ? 'inline-flex' : 'none';
    if (checkHard) checkHard.style.display = hardDone ? 'inline-flex' : 'none';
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
      const ordinal = isFr
        ? (myRank === 1 ? '1er' : `${myRank}ème`)
        : (myRank === 1 ? '1st' : (myRank === 2 ? '2nd' : (myRank === 3 ? '3rd' : `${myRank}th`)));
      rankBannerEl.innerHTML = isFr
        ? `Tu es le <strong>${ordinal}</strong> pirate a avoir decouvert la voile aujourd'hui !`
        : `You are the <strong>${ordinal}</strong> pirate to discover today's sail!`;
    }
  }

  async function refreshDailySolvers() {
    const today = getTodayString();
    let count = 0;

    if (typeof window.getModeSolversCount === 'function') {
      count = window.getModeSolversCount('sails');
    } else {
      count = parseInt(localStorage.getItem(`sotdle_solvers_sails_${today}`) || '0', 10);
    }

    if (state.won) {
      count = Math.max(count || 0, 1);
    }

    dailySolversCount = count || 0;
    const rankKey = `sotdle_sails_${state.mode}_rank_${today}`;
    const myRank = parseInt(localStorage.getItem(rankKey) || '0', 10);
    updateSolversUI(dailySolversCount, myRank);
  }

  async function recordRealDailySailWin() {
    const today = getTodayString();
    const rankKey = `sotdle_sails_${state.mode}_rank_${today}`;

    if (typeof window.recordModeSolverWin === 'function') {
      dailySolversCount = window.recordModeSolverWin('sails', state.mode);
    } else {
      dailySolversCount = Math.max(dailySolversCount + 1, 1);
    }

    let myRank = parseInt(localStorage.getItem(rankKey) || '0', 10);
    if (!myRank) {
      myRank = dailySolversCount;
      try {
        localStorage.setItem(rankKey, String(myRank));
      } catch (e) {}
    }
    updateSolversUI(dailySolversCount, myRank);
    return myRank;
  }

  // ============================================================
  // GESTION DU PIEDESTAL ET RENDU DE L'IMAGE
  // ============================================================

  function updateSailImage(level) {
    if (!elements.sailImg) elements.sailImg = document.getElementById('sail-display-img');
    if (!elements.sailImg || !state.target) return;

    const safeLvl = (typeof level === 'number' && !isNaN(level)) ? Math.max(0, Math.min(5, level)) : 5;
    const url = getSailImageUrl(state.target, safeLvl);
    elements.sailImg.src = url;

    const blurBadge = document.getElementById('sail-blur-status');
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    if (blurBadge) {
      if (safeLvl === 0) {
        blurBadge.innerHTML = isFr ? `Flou : <strong id="blur-level-val">Nette (0)</strong>` : `Blur: <strong id="blur-level-val">Sharp (0)</strong>`;
      } else {
        blurBadge.innerHTML = isFr
          ? `Flou : Niveau <strong id="blur-level-val">${safeLvl}</strong> / 5`
          : `Blur: Level <strong id="blur-level-val">${safeLvl}</strong> of 5`;
      }
    }
  }

  function updateUI() {
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    const attemptsPill = document.getElementById('attempts-pill');
    if (attemptsPill) {
      const currentAttempt = state.gameOver ? state.attempts : Math.min(state.attempts + 1, state.maxAttempts);
      attemptsPill.innerHTML = isFr
        ? `Tentative <strong id="attempt-current-num">${currentAttempt}</strong> / ${state.maxAttempts}`
        : `Attempt <strong id="attempt-current-num">${currentAttempt}</strong> of ${state.maxAttempts}`;
    }
    initDateDisplay();
  }

  function getSailOfTheDay(offset = 0, mode = 'normal') {
    if (typeof getDailySail === 'function') {
      return getDailySail(offset, mode);
    }
    if (typeof SAILS !== 'undefined' && Array.isArray(SAILS) && SAILS.length > 0) {
      return SAILS[0];
    }
    return null;
  }

  // ============================================================
  // COMPARAISON DES 5 CRITERES (AVEC STATUT CLOSE/PARTIEL)
  // ============================================================

  function compareSail(guess, target) {
    if (!guess || !target) return null;
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

    // 1. Luminescente (Oui / Non)
    const guessLum = Boolean(guess.luminescent);
    const targetLum = Boolean(target.luminescent);
    const lumCorrect = (guessLum === targetLum);

    // 2. Promotion requise (Oui / Non)
    const guessHasPromo = Boolean(guess.requires && guess.requires !== 'n/a' && guess.requires !== 'Non' && guess.requires !== 'No');
    const targetHasPromo = Boolean(target.requires && target.requires !== 'n/a' && target.requires !== 'Non' && target.requires !== 'No');
    const promoCorrect = (guessHasPromo === targetHasPromo);

    // 3. Monnaie
    const rawGuessCurr = (guess.currency || 'N/A').trim();
    const rawTargetCurr = (target.currency || 'N/A').trim();
    const currCorrect = (rawGuessCurr.toLowerCase() === rawTargetCurr.toLowerCase());

    let localizedCurr = rawGuessCurr;
    const lowerCurr = rawGuessCurr.toLowerCase();
    if (lowerCurr.includes('gold') || lowerCurr.includes('or')) {
      localizedCurr = isFr ? 'Or' : 'Gold';
    } else if (lowerCurr.includes('doubloon') || lowerCurr.includes('doublon')) {
      localizedCurr = isFr ? 'Doublons' : 'Doubloons';
    } else if (lowerCurr.includes('ancient') || lowerCurr.includes('anciennes')) {
      localizedCurr = isFr ? 'Pièces Anciennes' : 'Ancient Coins';
    } else if (lowerCurr === 'n/a' || lowerCurr === 'none') {
      localizedCurr = 'N/A';
    }

    // 4. Prix (avec fleche + statut close si proche de 25%)
    let priceStatus = 'wrong';
    let priceDirection = 'none';
    const guessPrice = guess.price;
    const targetPrice = target.price;

    const isGuessNum = typeof guessPrice === 'number' || (!isNaN(Number(guessPrice)) && guessPrice !== '' && guessPrice !== null);
    const isTargetNum = typeof targetPrice === 'number' || (!isNaN(Number(targetPrice)) && targetPrice !== '' && targetPrice !== null);

    let displayPrice = String(guessPrice || '');
    if (isGuessNum && isTargetNum) {
      const gNum = Number(guessPrice);
      const tNum = Number(targetPrice);
      displayPrice = gNum.toLocaleString(isFr ? 'fr-FR' : 'en-US');
      if (gNum === tNum) {
        priceStatus = 'correct';
        priceDirection = 'equal';
      } else {
        priceDirection = tNum > gNum ? 'up' : 'down';
        if (tNum > 0 && Math.abs(gNum - tNum) / tNum <= 0.25) {
          priceStatus = 'close';
        } else {
          priceStatus = 'wrong';
        }
      }
    } else {
      const gStr = String(guessPrice || '').trim().toLowerCase();
      const tStr = String(targetPrice || '').trim().toLowerCase();
      if (gStr && gStr === tStr) {
        priceStatus = 'correct';
        priceDirection = 'equal';
      } else {
        priceStatus = 'wrong';
        priceDirection = 'none';
      }
      if (gStr.includes('evenement') || gStr.includes('événement') || gStr.includes('event')) {
        displayPrice = isFr ? 'Événement' : 'Event';
      } else if (gStr.includes('giveaway')) {
        displayPrice = 'Giveaway';
      } else if (gStr.includes('concours') || gStr.includes('contest')) {
        displayPrice = isFr ? 'Concours' : 'Contest';
      }
    }

    // 5. Date de sortie (avec fleche + statut close si ±1 an)
    let dateStatus = 'wrong';
    let dateDirection = 'equal';
    const guessYear = parseInt(guess.release_year, 10) || 2020;
    const targetYear = parseInt(target.release_year, 10) || 2020;

    if (guessYear === targetYear) {
      dateStatus = 'correct';
      dateDirection = 'equal';
    } else {
      dateDirection = targetYear > guessYear ? 'up' : 'down';
      if (Math.abs(guessYear - targetYear) <= 1) {
        dateStatus = 'close';
      } else {
        dateStatus = 'wrong';
      }
    }

    return {
      luminescent: {
        value: isFr ? (guessLum ? 'Oui' : 'Non') : (guessLum ? 'Yes' : 'No'),
        status: lumCorrect ? 'correct' : 'wrong'
      },
      promotion: {
        value: isFr ? (guessHasPromo ? 'Oui' : 'Non') : (guessHasPromo ? 'Yes' : 'No'),
        status: promoCorrect ? 'correct' : 'wrong'
      },
      currency: {
        value: localizedCurr,
        status: currCorrect ? 'correct' : 'wrong'
      },
      price: {
        value: displayPrice,
        status: priceStatus,
        direction: priceDirection
      },
      release_date: {
        value: String(guessYear),
        status: dateStatus,
        direction: dateDirection
      }
    };
  }

  // ============================================================
  // INITIALISATION DU JEU
  // ============================================================

  function initGame(mode) {
    refreshElements();
    state.mode = mode;
    state.target = getSailOfTheDay(0, mode);

    try {
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('reset') === '1' || urlParams.get('reset') === 'sails') {
        localStorage.removeItem(getStorageKey('normal'));
        localStorage.removeItem(getStorageKey('hard'));
      }
    } catch (e) {}

    const saved = loadLocalState();
    if (saved && Array.isArray(saved.guesses)) {
      state.attempts = saved.attempts || 0;
      state.unlockedBlurLevel = (typeof saved.unlockedBlurLevel === 'number') ? saved.unlockedBlurLevel : 5;
      state.gameOver = Boolean(saved.gameOver);
      state.won = Boolean(saved.won);
      state.guesses = saved.guesses || [];
    } else {
      state.attempts = 0;
      state.unlockedBlurLevel = 5;
      state.gameOver = false;
      state.won = false;
      state.guesses = [];
    }

    if (elements.solvedBanner) elements.solvedBanner.style.display = 'none';

    if (elements.searchInput) {
      elements.searchInput.value = '';
      elements.searchInput.disabled = state.gameOver;
      elements.searchInput.classList.remove('has-value');
    }
    if (elements.guessBtn) elements.guessBtn.disabled = true;
    state.selectedSail = null;

    updateUI();
    updateSailImage(state.unlockedBlurLevel);
    renderAllGuesses(false);

    if (state.guesses && state.guesses.length > 0 && typeof window.recordGameStarted === 'function') {
      window.recordGameStarted('sails', state.mode);
    }

    if (state.gameOver) {
      displayGameOverBanner();
      if (typeof window.recordGameFinished === 'function') {
        window.recordGameFinished('sails', state.won, state.mode);
      }
    }

    updateDifficultyTabsBadges();
    refreshDailySolvers();
    if (typeof updateLoldleModesBar === 'function') {
      updateLoldleModesBar();
    }
  }

  // ============================================================
  // TRAITEMENT D'UNE TENTATIVE
  // ============================================================

  function handleGuess(sail) {
    if (!sail || state.gameOver) return;

    // Verification si deja devinee
    const already = state.guesses.some(g => g.sailId === sail.id);
    if (already) {
      showToast("Cette voile a deja ete proposee lors de cette partie.");
      return;
    }

    if (typeof window.recordGameStarted === 'function') {
      window.recordGameStarted('sails', state.mode);
    }

    state.attempts += 1;
    const isWin = (sail.id === state.target.id);
    const comparison = compareSail(sail, state.target);

    // Effet sonore (identique Mode Silhouette)
    if (isWin) {
      SoundFx.victory();
    } else if (state.attempts >= state.maxAttempts) {
      SoundFx.wrong();
    } else {
      SoundFx.guess();
    }

    if (isWin) {
      state.won = true;
      state.gameOver = true;
      state.unlockedBlurLevel = 0; // Nette
    } else {
      if (state.attempts >= state.maxAttempts) {
        state.won = false;
        state.gameOver = true;
        state.unlockedBlurLevel = 0; // Revelation nette en fin de partie
      } else {
        state.unlockedBlurLevel = Math.max(1, 5 - state.attempts);
      }
    }

    state.guesses.push({
      sailId: sail.id,
      sail: sail,
      isWin: isWin,
      comparison: comparison
    });

    saveLocalState();
    updateUI();
    updateSailImage(state.unlockedBlurLevel);
    renderAllGuesses(true);

    if (state.gameOver) {
      displayGameOverBanner();
      if (typeof window.recordGameFinished === 'function') {
        window.recordGameFinished('sails', state.won, state.mode);
      }
      if (state.won) {
        recordRealDailySailWin();
        if (typeof recordUserGameWin === 'function') {
          recordUserGameWin('sails');
        }
      }
      updateSailsStatsOnGameEnd(state.won);
      updateDifficultyTabsBadges();
      if (typeof updateLoldleModesBar === 'function') {
        updateLoldleModesBar();
      }
      setTimeout(openResultModal, 1200);
    }
  }

  function displayGameOverBanner() {
    if (elements.searchInput) elements.searchInput.disabled = true;
    if (elements.guessBtn) elements.guessBtn.disabled = true;
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

    if (elements.solvedBanner) {
      elements.solvedBanner.style.display = 'block';
      elements.solvedBanner.classList.remove('win', 'lose');
      elements.solvedBanner.classList.add(state.won ? 'win' : 'lose');
      const tzLabel = isFr ? '(Minuit UTC+2)' : '(Midnight UTC+2)';
      if (state.won) {
        elements.bannerTitle.textContent = isFr
          ? "Victoire ! Voile Identifiée avec Succès"
          : "Victory! Sail Identified Successfully";
        elements.bannerSub.innerHTML = `
          ${isFr ? `Trouvée en ${state.attempts} tentative(s). Félicitations pirate !` : `Solved in ${state.attempts} attempt(s). Well done pirate!`}
          <span style="display: block; margin-top: 0.25rem;">
            ${isFr ? 'Prochaine voile dans' : 'Next sail in'} <strong class="next-countdown-val countdown-glow">--:--:--</strong> ${tzLabel}
          </span>
        `;
      } else {
        const targetName = state.target ? (isFr ? state.target.name : (state.target.englishName || state.target.name)) : "";
        elements.bannerTitle.textContent = isFr
          ? "Défaite ! Nombre maximum d'essais atteint"
          : "Defeat! Maximum attempts reached";
        elements.bannerSub.innerHTML = `
          ${isFr ? `La voile secrète était : ${targetName}.` : `The secret sail was: ${targetName}.`}
          <span style="display: block; margin-top: 0.25rem;">
            ${isFr ? 'Prochaine voile dans' : 'Next sail in'} <strong class="next-countdown-val countdown-glow">--:--:--</strong> ${tzLabel}
          </span>
        `;
      }
      updateCountdown();
    }
  }

  // ============================================================
  // RENDU DES DEVINETTES (STYLE ET DIMENSIONS IDENTIQUES A SILHOUETTE)
  // ============================================================

  function renderAllGuesses(animateLatest = false) {
    if (!state.guesses || state.guesses.length === 0) {
      if (elements.emptyState) elements.emptyState.style.display = 'block';
      if (elements.guessesList) elements.guessesList.innerHTML = '';
      if (elements.pureGuessesList) elements.pureGuessesList.innerHTML = '';
      return;
    }

    if (elements.emptyState) elements.emptyState.style.display = 'none';

    if (state.mode === 'normal') {
      if (elements.guessesList) {
        elements.guessesList.innerHTML = '';
        state.guesses.forEach((g, idx) => {
          const isLatest = animateLatest && (idx === state.guesses.length - 1);
          const sailObj = g.sail || SAILS.find(s => s.id === g.sailId);
          if (sailObj && state.target) {
            // Recalculer systematiquement la comparaison fraiche pour eviter toute donnee obsolete
            const comp = compareSail(sailObj, state.target);
            g.comparison = comp;
            const row = createEasyGuessRow(sailObj, comp, isLatest);
            elements.guessesList.prepend(row);
          }
        });
      }
    } else {
      if (elements.pureGuessesList) {
        elements.pureGuessesList.innerHTML = '';
        state.guesses.forEach((g) => {
          const sailObj = g.sail || SAILS.find(s => s.id === g.sailId);
          if (sailObj) {
            const pill = createHardGuessPill(sailObj, g.isWin);
            elements.pureGuessesList.prepend(pill);
          }
        });
      }
    }
  }

  function createEasyGuessRow(sail, comp, shouldAnimate = true) {
    const row = document.createElement('div');
    row.className = 'guess-row';

    const thumbUrl = typeof getSailThumbUrl === 'function' ? getSailThumbUrl(sail) : '';
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

    const primaryName = isFr ? sail.name : (sail.englishName || sail.name);
    const secondaryName = isFr
      ? (sail.englishName && sail.englishName !== sail.name ? sail.englishName : '')
      : (sail.name && sail.name !== sail.englishName ? sail.name : '');

    // Colonne 1 : Nom et vignette (58px x 58px)
    const nameCell = document.createElement('div');
    nameCell.className = 'guess-cell-name';
    nameCell.innerHTML = `
      <div class="guess-char-avatar">
        ${thumbUrl ? `<img src="${thumbUrl}" alt="${primaryName}" class="guess-char-img" onerror="this.style.display='none';" />` : ''}
      </div>
      <div class="guess-char-info">
        <div class="guess-char-name">${primaryName}</div>
        ${secondaryName ? `<div class="guess-char-sub">${secondaryName}</div>` : ''}
      </div>
    `;
    row.appendChild(nameCell);

    // Colonne 2 : Luminescente
    row.appendChild(createCell(comp.luminescent.value, comp.luminescent.status, shouldAnimate, 0.00));

    // Colonne 3 : Promotion
    row.appendChild(createCell(comp.promotion.value, comp.promotion.status, shouldAnimate, 0.35));

    // Colonne 4 : Monnaie
    row.appendChild(createCell(comp.currency.value, comp.currency.status, shouldAnimate, 0.70));

    // Colonne 5 : Prix avec fleche (sans emoji)
    let priceSub = '';
    const pStat = comp.price.status;
    const pDir = comp.price.direction;

    if (pStat === 'correct') {
      priceSub = '<span class="price-sub exact">✓ Exact</span>';
    } else if (pDir === 'up' || pDir === 'higher') {
      priceSub = `<span class="price-sub up">↑ ${isFr ? 'Plus cher' : 'Higher'}</span>`;
    } else if (pDir === 'down' || pDir === 'lower') {
      priceSub = `<span class="price-sub down">↓ ${isFr ? 'Moins cher' : 'Lower'}</span>`;
    } else {
      priceSub = `<span class="price-sub down">✗ ${isFr ? 'Incorrect' : 'Wrong'}</span>`;
    }
    row.appendChild(createCell(comp.price.value, comp.price.status, shouldAnimate, 1.05, priceSub));

    // Colonne 6 : Date de sortie avec fleche (sans emoji)
    let dateSub = '';
    const dStat = comp.release_date.status;
    const dDir = comp.release_date.direction;

    if (dStat === 'correct') {
      dateSub = '<span class="price-sub exact">✓ Exact</span>';
    } else if (dDir === 'up' || dDir === 'newer') {
      dateSub = `<span class="price-sub up">↑ ${isFr ? 'Plus récent' : 'Newer'}</span>`;
    } else if (dDir === 'down' || dDir === 'older') {
      dateSub = `<span class="price-sub down">↓ ${isFr ? 'Plus ancien' : 'Older'}</span>`;
    } else {
      dateSub = `<span class="price-sub down">✗ ${isFr ? 'Incorrect' : 'Wrong'}</span>`;
    }
    row.appendChild(createCell(comp.release_date.value, comp.release_date.status, shouldAnimate, 1.40, dateSub));

    return row;
  }

  function createCell(text, status, shouldAnimate = true, delaySec = 0, subHtml = '') {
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
    const iconChar = status === 'correct' ? '✓' : status === 'close' ? '~' : '✗';

    if (subHtml) {
      back.innerHTML = `
        <div>
          <div style="font-weight:700;">${text}</div>
          ${subHtml}
        </div>
        <span class="cell-status-icon">${iconChar}</span>
      `;
    } else {
      back.innerHTML = `
        <span>${text}</span>
        <span class="cell-status-icon">${iconChar}</span>
      `;
    }

    flipper.appendChild(back);
    cell.appendChild(flipper);

    return cell;
  }

  function createHardGuessPill(sail, isWin) {
    const pill = document.createElement('div');
    pill.className = 'pure-guess-pill';
    const thumbUrl = typeof getSailThumbUrl === 'function' ? getSailThumbUrl(sail) : '';
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    const displayName = isFr ? sail.name : (sail.englishName || sail.name);

    if (isWin) {
      pill.style.background = 'rgba(21, 128, 61, 0.25)';
      pill.style.borderColor = '#22c55e';
      pill.style.color = '#86efac';
      pill.innerHTML = `
        <span style="color: #22c55e; font-weight: bold; margin-right: 8px;">✓</span>
        ${thumbUrl ? `<img src="${thumbUrl}" alt="" style="width: 42px; height: 42px; object-fit: contain; vertical-align: middle; margin-right: 8px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.6));" />` : ''}
        <span>${displayName}</span>
        <strong style="margin-left: 6px;">${isFr ? '(TROUVÉ !)' : '(FOUND!)'}</strong>
      `;
    } else {
      pill.innerHTML = `
        <span style="color: #ef4444; font-weight: bold; margin-right: 8px;">✗</span>
        ${thumbUrl ? `<img src="${thumbUrl}" alt="" style="width: 42px; height: 42px; object-fit: contain; vertical-align: middle; margin-right: 8px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.6));" />` : ''}
        <span>${displayName}</span>
      `;
    }
    return pill;
  }

  // ============================================================
  // AUTOCOMPLETION & RECHERCHE AVANCEE
  // ============================================================

  function filterSuggestions(query) {
    if (!query || typeof SAILS === 'undefined' || !Array.isArray(SAILS)) return [];
    const q = normalizeText(query);
    if (!q) return [];

    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    const scored = [];
    const guessedIds = new Set((state.guesses || []).map(g => g.sailId));

    SAILS.forEach(sail => {
      const normFr = normalizeText(sail.name);
      const normEn = normalizeText(sail.englishName || '');
      let score = 0;

      if (isFr) {
        if (normFr.startsWith(q)) {
          score = 100;
        } else if (normEn.startsWith(q)) {
          score = 90;
        } else if (normFr.includes(' ' + q) || normFr.includes("'" + q)) {
          score = 80;
        } else if (normFr.includes(q)) {
          score = 60;
        } else if (normEn.includes(q)) {
          score = 40;
        }
      } else {
        if (normEn.startsWith(q)) {
          score = 100;
        } else if (normFr.startsWith(q)) {
          score = 90;
        } else if (normEn.includes(' ' + q) || normEn.includes("'" + q)) {
          score = 80;
        } else if (normEn.includes(q)) {
          score = 60;
        } else if (normFr.includes(q)) {
          score = 40;
        }
      }

      if (score > 0) {
        scored.push({ sail, score, isGuessed: guessedIds.has(sail.id) });
      }
    });

    scored.sort((a, b) => {
      if (a.isGuessed !== b.isGuessed) return a.isGuessed ? 1 : -1;
      if (b.score !== a.score) return b.score - a.score;
      const nameA = isFr ? a.sail.name : (a.sail.englishName || a.sail.name);
      const nameB = isFr ? b.sail.name : (b.sail.englishName || b.sail.name);
      return nameA.localeCompare(nameB);
    });

    return scored.slice(0, 8);
  }

  function findClosestSail(query) {
    if (!query || typeof SAILS === 'undefined' || !SAILS.length) return null;
    const matches = filterSuggestions(query);
    if (matches && matches.length > 0) {
      const firstUnguessed = matches.find(m => !m.isGuessed);
      if (firstUnguessed) return firstUnguessed.sail;
      return matches[0].sail;
    }
    // Recherche de secours par sous-chaine lache
    const q = normalizeText(query);
    const fallback = SAILS.find(s => normalizeText(s.name).includes(q) || normalizeText(s.englishName || '').includes(q));
    return fallback || null;
  }

  function renderSuggestions(matches) {
    if (!elements.suggestionsList) return;

    elements.suggestionsList.innerHTML = '';
    state.highlightedIndex = -1;

    if (matches.length === 0) {
      hideSuggestions();
      return;
    }

    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

    matches.forEach((item, idx) => {
      const sail = item.sail;
      const li = document.createElement('li');
      li.className = 'suggestion-item' + (item.isGuessed ? ' already-guessed' : '');
      li.setAttribute('role', 'option');
      li.setAttribute('data-index', String(idx));
      li._sail = sail;

      const thumbUrl = typeof getSailThumbUrl === 'function' ? getSailThumbUrl(sail) : '';
      const primaryName = isFr ? sail.name : (sail.englishName || sail.name);
      const secondaryName = isFr ? (sail.englishName || '') : (sail.name || '');
      const categoryLabel = isFr ? (sail.category || 'Voile') : (sail.category === 'Voile' ? 'Sail' : (sail.category || 'Sail'));

      let aliasHtml = '';
      if (secondaryName && secondaryName !== primaryName) {
        aliasHtml = `(${secondaryName} • ${categoryLabel})`;
      } else {
        aliasHtml = `(${categoryLabel})`;
      }

      li.innerHTML = `
        <div class="suggestion-avatar">
          ${thumbUrl ? `<img src="${thumbUrl}" alt="${primaryName}" class="suggestion-img" onerror="this.style.display='none';" />` : ''}
        </div>
        <div class="suggestion-info">
          <span class="suggestion-name">${primaryName}</span>
          <span class="suggestion-alias">${aliasHtml}</span>
        </div>
      `;

      li.addEventListener('mousedown', (e) => {
        e.preventDefault();
      });

      li.addEventListener('click', (e) => {
        e.stopPropagation();
        if (item.isGuessed) {
          showToast(typeof t === 'function' ? t('sails_toast_already') : (isFr ? "Cette voile a déjà été proposée !" : "This sail has already been guessed!"));
          return;
        }
        selectSail(sail);
      });

      elements.suggestionsList.appendChild(li);
    });

    elements.suggestionsList.hidden = false;
    elements.suggestionsList.style.display = 'block';
  }

  function selectSail(sail) {
    if (!elements.searchInput) return;
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    elements.searchInput.value = isFr ? sail.name : (sail.englishName || sail.name);
    elements.searchInput.classList.add('has-value');
    state.selectedSail = sail;
    hideSuggestions();
    if (elements.guessBtn) elements.guessBtn.disabled = false;
  }

  function hideSuggestions() {
    if (elements.suggestionsList) {
      elements.suggestionsList.hidden = true;
      elements.suggestionsList.style.display = 'none';
    }
    state.highlightedIndex = -1;
  }

  function updateHighlight(items) {
    items.forEach((it, idx) => {
      const isHigh = idx === state.highlightedIndex;
      it.classList.toggle('highlighted', isHigh);
      it.setAttribute('aria-selected', String(isHigh));
      if (isHigh) {
        it.scrollIntoView({ block: 'nearest' });
      }
    });
  }

  function submitCurrentGuess() {
    if (state.gameOver) return;
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

    // 1. Si une voile est selectionnee
    if (state.selectedSail) {
      const sailToSubmit = state.selectedSail;
      if (elements.searchInput) {
        elements.searchInput.value = '';
        elements.searchInput.classList.remove('has-value');
      }
      state.selectedSail = null;
      if (elements.guessBtn) elements.guessBtn.disabled = true;
      hideSuggestions();
      handleGuess(sailToSubmit);
      return;
    }

    // 2. Si du texte est tape dans la barre de recherche
    if (elements.searchInput && elements.searchInput.value.trim()) {
      const query = elements.searchInput.value.trim();
      const best = findClosestSail(query);
      if (!best) {
        showToast(typeof t === 'function' ? t('sails_toast_no_match') : (isFr ? "Aucune voile correspondante trouvée." : "No matching sail found."));
        return;
      }
      const already = (state.guesses || []).some(g => g.sailId === best.id);
      if (already) {
        showToast(typeof t === 'function' ? t('sails_toast_already') : (isFr ? "Cette voile a déjà été proposée !" : "This sail has already been guessed!"));
        return;
      }
      selectSail(best);
      submitCurrentGuess();
    }
  }

  // ============================================================
  // GESTION DES EVENEMENTS & RACCOURCI ENTREE
  // ============================================================

  function bindEvents() {
    if (elements.searchInput) {
      elements.searchInput.addEventListener('input', (e) => {
        const val = e.target.value;
        state.selectedSail = null;
        const hasText = val.trim().length > 0;
        if (elements.guessBtn) elements.guessBtn.disabled = !hasText;
        elements.searchInput.classList.toggle('has-value', hasText);

        if (hasText) {
          const matches = filterSuggestions(val);
          renderSuggestions(matches);
        } else {
          hideSuggestions();
        }
      });

      elements.searchInput.addEventListener('keydown', (e) => {
        if (state.gameOver) return;

        const items = elements.suggestionsList
          ? elements.suggestionsList.querySelectorAll('.suggestion-item:not(.already-guessed)')
          : [];

        if (e.key === 'ArrowDown') {
          if (!items.length) return;
          e.preventDefault();
          state.highlightedIndex = Math.min(state.highlightedIndex + 1, items.length - 1);
          updateHighlight(items);
        } else if (e.key === 'ArrowUp') {
          if (!items.length) return;
          e.preventDefault();
          state.highlightedIndex = Math.max(state.highlightedIndex - 1, -1);
          updateHighlight(items);
        } else if (e.key === 'Enter') {
          e.preventDefault();

          // A. Si un element est surligne au clavier dans la liste
          if (state.highlightedIndex >= 0 && items[state.highlightedIndex] && items[state.highlightedIndex]._sail) {
            selectSail(items[state.highlightedIndex]._sail);
            submitCurrentGuess();
            return;
          }

          // B. Si une voile est deja selectionnee
          if (state.selectedSail) {
            submitCurrentGuess();
            return;
          }

          // C. Trouver la meilleure voile correspondant a ce qui est tape et valider !
          const q = elements.searchInput.value.trim();
          if (!q) return;

          const bestSail = findClosestSail(q);
          if (!bestSail) {
            showToast("Aucune voile correspondante trouvee.");
            return;
          }

          const isAlready = (state.guesses || []).some(g => g.sailId === bestSail.id);
          if (isAlready) {
            showToast("Cette voile a deja ete proposee !");
            return;
          }

          selectSail(bestSail);
          submitCurrentGuess();
        } else if (e.key === 'Escape') {
          hideSuggestions();
        }
      });

      elements.searchInput.addEventListener('blur', () => {
        setTimeout(hideSuggestions, 200);
      });
    }

    if (elements.searchClear) {
      elements.searchClear.addEventListener('click', () => {
        if (elements.searchInput) {
          elements.searchInput.value = '';
          elements.searchInput.classList.remove('has-value');
          elements.searchInput.focus();
        }
        state.selectedSail = null;
        if (elements.guessBtn) elements.guessBtn.disabled = true;
        hideSuggestions();
      });
    }

    if (elements.guessBtn) {
      elements.guessBtn.addEventListener('click', submitCurrentGuess);
    }

    if (elements.tabNormal) {
      elements.tabNormal.addEventListener('click', () => switchMode('normal'));
    }
    if (elements.tabHard) {
      elements.tabHard.addEventListener('click', () => switchMode('hard'));
    }

    if (elements.reopenResultBtn) {
      elements.reopenResultBtn.addEventListener('click', openResultModal);
    }

    if (elements.btnOpenRules && elements.rulesModal) {
      elements.btnOpenRules.addEventListener('click', () => {
        elements.rulesModal.classList.add('visible');
        elements.rulesModal.setAttribute('aria-hidden', 'false');
        elements.rulesModal.style.display = 'flex';
      });
    }
    if (elements.btnCloseRules && elements.rulesModal) {
      elements.btnCloseRules.addEventListener('click', () => {
        elements.rulesModal.classList.remove('visible');
        elements.rulesModal.setAttribute('aria-hidden', 'true');
        elements.rulesModal.style.display = 'none';
      });
    }
    if (elements.rulesGotIt && elements.rulesModal) {
      elements.rulesGotIt.addEventListener('click', () => {
        elements.rulesModal.classList.remove('visible');
        elements.rulesModal.setAttribute('aria-hidden', 'true');
        elements.rulesModal.style.display = 'none';
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#search-container')) {
        hideSuggestions();
      }
    });
  }

  // ============================================================
  // STATISTIQUES DU JOUEUR (PERSISTÉES)
  // ============================================================

  const SAILS_STATS_KEY = 'sotdle_sails_stats';

  function getSailsStats() {
    try {
      const raw = localStorage.getItem(SAILS_STATS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      played: 0,
      wins: 0,
      currentStreak: 0,
      maxStreak: 0
    };
  }

  function updateSailsStatsOnGameEnd(won) {
    const today = getTodayString();
    const countedKey = `sotdle_sails_stat_counted_${state.mode}_${today}`;
    if (localStorage.getItem(countedKey) === 'true') {
      return getSailsStats();
    }
    const stats = getSailsStats();
    stats.played += 1;
    if (won) {
      stats.wins += 1;
      stats.currentStreak += 1;
      if (stats.currentStreak > (stats.maxStreak || 0)) {
        stats.maxStreak = stats.currentStreak;
      }
    } else {
      stats.currentStreak = 0;
    }
    try {
      localStorage.setItem(SAILS_STATS_KEY, JSON.stringify(stats));
      localStorage.setItem(countedKey, 'true');
    } catch (e) {}

    if (typeof recordGameHistory === 'function') {
      recordGameHistory({
        mode: `sails_${state.mode}`,
        won: won,
        attempts: state.attempts,
        date: today
      });
    }

    return stats;
  }

  function getRankMedal(rank) {
    const num = parseInt(rank, 10);
    if (num === 1) return '🥇';
    if (num === 2) return '🥈';
    if (num === 3) return '🥉';
    return '🏆';
  }

  // ============================================================
  // MODALE DE RESULTAT & VICTOIRE (STYLE SILHOUETTE & CLASSIQUE)
  // ============================================================

  function openResultModal() {
    if (!elements.resultOverlay || !elements.resultCard || !state.target) return;

    const target = state.target;
    const isWin = state.won;
    const attempts = state.attempts;
    const finalImg = getSailImageUrl(target, 0);
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    const sotdleNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
    const todayStr = getTodayString();
    const rankKey = `sotdle_sails_${state.mode}_rank_${todayStr}`;
    const myRank = parseInt(localStorage.getItem(rankKey) || '0', 10) || dailySolversCount || 1;
    const stats = updateSailsStatsOnGameEnd(isWin);

    elements.resultCard.classList.remove('win', 'lose');
    elements.resultCard.classList.add(isWin ? 'win' : 'lose');

    let shareGrid = '';
    state.guesses.forEach(g => {
      if (state.mode === 'normal' && g.comparison) {
        const c = g.comparison;
        let line = '';
        line += c.luminescent.status === 'correct' ? '🟩' : '🟥';
        line += c.promotion.status === 'correct' ? '🟩' : '🟥';
        line += c.currency.status === 'correct' ? '🟩' : '🟥';
        line += c.price.status === 'correct' ? '🟩' : (c.price.status === 'close' ? '🟨' : (c.price.direction === 'up' ? '⬆️' : (c.price.direction === 'down' ? '⬇️' : '🟥')));
        line += c.release_date.status === 'correct' ? '🟩' : (c.release_date.status === 'close' ? '🟨' : (c.release_date.direction === 'up' ? '⬆️' : (c.release_date.direction === 'down' ? '⬇️' : '🟥')));
        shareGrid += line + '\n';
      } else {
        shareGrid += (g.isWin ? '🟩' : '🟥') + '\n';
      }
    });

    const modalTitle = isWin
      ? (isFr ? 'Voile Identifiée !' : 'Sail Identified!')
      : (isFr ? 'Partie Terminée' : 'Game Over');

    const targetPrimaryName = isFr ? target.name : (target.englishName || target.name);
    const targetSecondaryName = isFr ? (target.englishName || '') : (target.name || '');
    const targetCategory = isFr ? (target.category || 'Voile') : (target.category === 'Voile' ? 'Sail' : (target.category || 'Sail'));

    let targetCurrLocalized = target.currency || 'N/A';
    const lowerCurr = (target.currency || '').toLowerCase();
    if (lowerCurr.includes('gold') || lowerCurr.includes('or')) targetCurrLocalized = isFr ? 'Or 🪙' : 'Gold 🪙';
    else if (lowerCurr.includes('doubloon') || lowerCurr.includes('doublon')) targetCurrLocalized = isFr ? 'Doublons 🔷' : 'Doubloons 🔷';
    else if (lowerCurr.includes('ancient') || lowerCurr.includes('anciennes')) targetCurrLocalized = isFr ? 'Pièces Anciennes 🪙' : 'Ancient Coins 🪙';

    const priceFormatted = typeof target.price === 'number'
      ? target.price.toLocaleString(isFr ? 'fr-FR' : 'en-US')
      : (isFr ? target.price : (String(target.price).toLowerCase().includes('evenement') || String(target.price).toLowerCase().includes('événement') ? 'Event' : target.price));

    const lumVal = isFr ? (target.luminescent ? 'Oui ✨' : 'Non') : (target.luminescent ? 'Yes ✨' : 'No');

    // Carte Défi Suivant (Enchainement LoLdle)
    const otherMode = state.mode === 'hard' ? 'normal' : 'hard';
    const otherWon = otherMode === 'hard'
      ? (typeof isSailsHardSolvedToday === 'function' && isSailsHardSolvedToday())
      : (typeof isSailsNormalSolvedToday === 'function' && isSailsNormalSolvedToday());

    let nextModeHtml = '';
    if (!otherWon) {
      nextModeHtml = `
        <div class="result-next-mode-card">
          <div class="next-mode-badge">${isFr ? 'DÉFI DISPONIBLE (2 EN 1)' : 'CHALLENGE AVAILABLE (2 IN 1)'}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon"><img src="images/icons/mode_sails.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
              <div class="next-mode-info">
                <div class="next-mode-title">${isFr ? (otherMode === 'hard' ? 'Mode Voiles Difficile' : 'Mode Voiles Normal') : (otherMode === 'hard' ? 'Hard Sails Mode' : 'Normal Sails Mode')}</div>
                <div class="next-mode-desc">${isFr ? (otherMode === 'hard' ? 'Voile mystère différente sans aucun indice !' : 'Voile mystère avec indices complets !') : (otherMode === 'hard' ? 'Different mystery sail with zero clues!' : 'Mystery sail with full clues!')}</div>
              </div>
            </div>
            <button type="button" class="btn-next-mode-action" id="btn-switch-to-other-sails" data-target-mode="${otherMode}">
              <span>${isFr ? 'Jouer' : 'Play'}</span> &#x2794;
            </button>
          </div>
        </div>
      `;
    } else if (typeof isSilhouetteSolvedToday === 'function' && !isSilhouetteSolvedToday()) {
      const silhAny = typeof isSilhouetteAnySolvedToday === 'function' ? isSilhouetteAnySolvedToday() : false;
      nextModeHtml = `
        <div class="result-next-mode-card">
          <div class="next-mode-badge">${silhAny ? (isFr ? 'DÉFI DISPONIBLE (1/2 FAIT)' : 'CHALLENGE AVAILABLE (1/2 DONE)') : (isFr ? 'DÉFI SUIVANT (2 EN 1)' : 'NEXT CHALLENGE (2 IN 1)')}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon"><img src="images/icons/mode_silhouette.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
              <div class="next-mode-info">
                <div class="next-mode-title">${isFr ? 'Mode Silhouette' : 'Silhouette Mode'} ${silhAny ? '• 1/2' : ''}</div>
                <div class="next-mode-desc">${isFr ? 'Devinez le trésor pirate à partir de son ombre !' : 'Guess the pirate treasure from its shadow!'}</div>
              </div>
            </div>
            <a href="silhouette.html" class="btn-next-mode-action" id="btn-next-mode-silh">
              <span>${isFr ? 'Jouer' : 'Play'}</span> &#x2794;
            </a>
          </div>
        </div>
      `;
    } else if (typeof isShantySolvedToday === 'function' && !isShantySolvedToday()) {
      nextModeHtml = `
        <div class="result-next-mode-card">
          <div class="next-mode-badge">${isFr ? 'DÉFI SUIVANT (AUDIO)' : 'NEXT CHALLENGE (AUDIO)'}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon"><img src="images/icons/mode_shanty.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
              <div class="next-mode-info">
                <div class="next-mode-title">${isFr ? 'Mode Chant de Marin' : 'Shanty Mode'}</div>
                <div class="next-mode-desc">${isFr ? 'Reconnaissez le chant pirate aux premières notes !' : 'Identify the pirate song from its opening notes!'}</div>
              </div>
            </div>
            <a href="shanty.html" class="btn-next-mode-action" id="btn-next-mode-shanty">
              <span>${isFr ? 'Jouer' : 'Play'}</span> &#x2794;
            </a>
          </div>
        </div>
      `;
    } else if (typeof isClassicSolvedToday === 'function' && !isClassicSolvedToday()) {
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
              <span>${isFr ? 'Jouer' : 'Play'}</span> &#x2794;
            </a>
          </div>
        </div>
      `;
    } else {
      nextModeHtml = `
        <div class="result-next-mode-card next-mode-locked">
          <div class="next-mode-badge">${isFr ? 'TOUS LES DÉFIS RÉUSSIS (4/4)' : 'ALL CHALLENGES COMPLETE (4/4)'}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon" style="font-size: 1.6rem; display: flex; align-items: center; justify-content: center;">🏆</div>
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

    elements.resultCard.innerHTML = `
      <button class="result-close-corner" id="modal-corner-close" aria-label="${isFr ? 'Fermer la fenêtre' : 'Close window'}" title="${isFr ? 'Fermer' : 'Close'}">&#x2715;</button>

      <div class="result-header">
        <div class="result-emoji" aria-hidden="true"><img src="images/icons/mode_sails.svg" width="48" height="48" alt="" style="vertical-align:middle;" /></div>
        <h2 class="result-title ${isWin ? 'win' : 'lose'}">${modalTitle}</h2>
        ${isWin ? `
        <div class="result-solver-rank-badge" id="modal-rank-badge">
          <span class="rank-badge-medal">${getRankMedal(myRank)}</span>
          <div class="rank-badge-text">
            ${isFr ? `Tu es le <strong class="rank-badge-ordinal">${typeof formatOrdinal === 'function' ? formatOrdinal(myRank) : myRank}</strong> pirate à avoir trouvé aujourd'hui !` : `You are the <strong class="rank-badge-ordinal">${typeof formatOrdinal === 'function' ? formatOrdinal(myRank) : myRank}</strong> pirate to find today's sail!`}
          </div>
        </div>
        ` : ''}
      </div>

      <div class="result-answer" style="margin: 0.8rem 0;">
        <div class="result-char-showcase">
          <div class="result-char-card" style="border-color: var(--sot-gold-main, #d4af37); background: radial-gradient(circle at 50% 30%, rgba(212, 175, 55, 0.2), #070e19);">
            <img src="${finalImg}" alt="${targetPrimaryName}" class="result-char-full-img" />
          </div>
          <div class="result-answer-details">
            <div class="result-answer-label">${isFr ? `Voile du Jour • Mode ${state.mode === 'hard' ? 'Difficile' : 'Normal'} #${sotdleNum}` : `Sail of the Day • ${state.mode === 'hard' ? 'Hard' : 'Normal'} Mode #${sotdleNum}`}</div>
            <div class="result-answer-name" style="color: var(--sot-gold-bright, #f4d06f); font-size: 1.2rem; font-weight: 700;">⛵ ${targetPrimaryName}</div>
            <div class="result-answer-sub">${targetSecondaryName ? targetSecondaryName + ' • ' : ''}<strong>${targetCategory}</strong></div>
            <div class="result-answer-sub" style="color: #fef08a; font-weight: 600;">${isFr ? 'Monnaie :' : 'Currency:'} ${targetCurrLocalized} • ${isFr ? 'Prix :' : 'Price:'} ${priceFormatted}</div>
            <div class="result-answer-sub" style="color: #cbd5e1; font-size: 0.8rem;">${isFr ? 'Sortie en' : 'Released in'} ${target.release_year || '2020'} • ${isFr ? 'Luminescente :' : 'Luminescent:'} ${lumVal}</div>
          </div>
        </div>
      </div>

      <!-- Statistiques du Joueur -->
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
          <div class="result-stat-val">${stats.maxStreak || stats.currentStreak}</div>
          <div class="result-stat-label">${isFr ? 'Record' : 'Best'}</div>
        </div>
        <div class="result-stat">
          <div class="result-stat-val">${stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : (isWin ? 100 : 0)}%</div>
          <div class="result-stat-label">${isFr ? 'Victoires' : 'Win Rate'}</div>
        </div>
      </div>

      <!-- Enchainement séquentiel LoLdle -->
      ${nextModeHtml}

      <!-- Grille de résultat -->
      <div class="result-share-grid" aria-label="${isFr ? 'Résultat à copier' : 'Result to copy'}">${shareGrid.trim()}</div>

      <!-- Compte à rebours minuit & communauté -->
      <div class="result-community-card">
        <div class="result-community-solvers">
          <span class="live-pulse" aria-hidden="true"></span>
          <span><strong id="modal-solvers-count">${dailySolversCount.toLocaleString(isFr ? 'fr-FR' : 'en-US')}</strong> ${isFr ? 'pirates ont trouvé' : 'pirates found it'}</span>
        </div>
        <div class="result-reset-timer">
          <span>${isFr ? 'Reset dans :' : 'Reset in:'}</span>
          <span class="next-countdown-val countdown-glow result-reset-val">--:--:--</span>
          <span class="result-reset-tz">(${isFr ? 'Minuit UTC+2' : 'Midnight UTC+2'})</span>
        </div>
      </div>

      <!-- Carte Profil Pirate & Classement -->
      ${typeof getResultPirateCardHtml === 'function' ? getResultPirateCardHtml(isFr, 'modal') : ''}

      <!-- Actions de partage & fermeture -->
      <div class="result-actions">
        <button class="result-btn result-btn-share" id="btn-share-result">
          ${isFr ? 'Copier résultat' : 'Copy result'}
        </button>
        <button class="result-btn result-btn-retry" id="close-overlay-btn">
          ${isFr ? 'Continuer' : 'Continue'}
        </button>
      </div>
    `;

    elements.resultOverlay.classList.add('visible');
    elements.resultOverlay.setAttribute('aria-hidden', 'false');
    elements.resultOverlay.style.display = 'flex';
    updateCountdown();
    if (typeof updateLoldleModesBar === 'function') updateLoldleModesBar();

    // Initialiser la carte profil pirate & classement sur l'écran de fin
    if (typeof setupResultPirateCard === 'function') {
      setupResultPirateCard(stats, 'modal');
    }

    const closeBtn = document.getElementById('modal-corner-close');
    const contBtn = document.getElementById('close-overlay-btn');
    const shareBtn = document.getElementById('btn-share-result');
    const switchOtherBtn = document.getElementById('btn-switch-to-other-sails');

    const closeModal = () => {
      elements.resultOverlay.classList.remove('visible');
      elements.resultOverlay.setAttribute('aria-hidden', 'true');
      elements.resultOverlay.style.display = 'none';
    };

    if (closeBtn) closeBtn.onclick = closeModal;
    if (contBtn) contBtn.onclick = closeModal;

    if (switchOtherBtn) {
      switchOtherBtn.onclick = () => {
        const nextM = switchOtherBtn.getAttribute('data-target-mode');
        closeModal();
        if (nextM) switchMode(nextM);
      };
    }

    if (shareBtn) {
      shareBtn.onclick = () => {
        const textToCopy = `Sotdle ${isFr ? 'Voiles' : 'Sails'} #${todayStr} (${isWin ? attempts : 'X'}/5)\n\n${shareGrid.trim()}\nhttps://sotdle.com/sails.html`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(textToCopy).then(() => {
            showToast(isFr ? "Résultat copié dans le presse-papiers !" : "Result copied to clipboard!");
          }).catch(() => {
            showToast(isFr ? "Erreur lors de la copie." : "Error copying to clipboard.");
          });
        }
      };
    }

    elements.resultOverlay.onclick = (e) => {
      if (e.target === elements.resultOverlay) closeModal();
    };
  }
  window.openResultModal = openResultModal;

  function switchMode(newMode) {
    if (state.mode === newMode) return;

    if (elements.tabNormal) {
      elements.tabNormal.classList.toggle('active', newMode === 'normal');
      elements.tabNormal.setAttribute('aria-selected', String(newMode === 'normal'));
    }
    if (elements.tabHard) {
      elements.tabHard.classList.toggle('active', newMode === 'hard');
      elements.tabHard.setAttribute('aria-selected', String(newMode === 'hard'));
    }

    if (newMode === 'normal') {
      if (elements.guessesList) elements.guessesList.style.display = 'flex';
      if (elements.guessColumns) elements.guessColumns.style.display = 'grid';
      if (elements.easyLegend) elements.easyLegend.style.display = 'flex';
      if (elements.pureGuessesList) elements.pureGuessesList.style.display = 'none';
    } else {
      if (elements.guessesList) elements.guessesList.style.display = 'none';
      if (elements.guessColumns) elements.guessColumns.style.display = 'none';
      if (elements.easyLegend) elements.easyLegend.style.display = 'none';
      if (elements.pureGuessesList) elements.pureGuessesList.style.display = 'flex';
    }

    initGame(newMode);
  }

  // ============================================================
  // COMPTE A REBOURS MINUIT UTC+2 (RESET QUOTIDIEN)
  // ============================================================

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

  function init() {
    refreshElements();
    initDateDisplay();
    initSotdleNumber();
    bindEvents();
    initGame('normal');
    updateCountdown();
    setInterval(updateCountdown, 1000);
    if (typeof updateLoldleModesBar === 'function') {
      updateLoldleModesBar();
    }
  }

  // ============================================================
  // REACTION IMMEDIATE AU CHANGEMENT DE LANGUE (i18n)
  // ============================================================

  window.addEventListener('languagechange', () => {
    try { initDateDisplay(); } catch (e) {}
    try { updateDifficultyTabsBadges(); } catch (e) {}
    try { refreshDailySolvers(); } catch (e) {}
    try { updateUI(); } catch (e) {}
    try { updateSailImage(state.unlockedBlurLevel); } catch (e) {}
    try { renderAllGuesses(false); } catch (e) {}
    if (state.gameOver) {
      try { displayGameOverBanner(); } catch (e) {}
      const overlay = document.getElementById('result-overlay');
      if (overlay && overlay.classList.contains('visible')) {
        try { openResultModal(); } catch (e) {}
      }
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

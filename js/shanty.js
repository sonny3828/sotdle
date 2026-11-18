/* ============================================================
   SOTDLE - js/shanty.js
   Logique complete du mode de jeu : "Devine la Shanty (Musique)".
   - Architecture hybride : Autonome (sans serveur) et Backend API
   - Decoupage physique securise anti-triche (1s, 3s, 6s, 10s, 20s)
   - Lecteur audio personnalise avec Waveform reactive 60fps
   - Gestion des boutons Proposer (Guess) et Passer (Skip)
   - Autocompletion bilingue (Francais / Anglais) avec icones officielles
   - Synchronisation barre des modes et persistance quotidienne (UTC+2)
   - Strictement aucun emoji dans l'ensemble du fichier.
   ============================================================ */

'use strict';

(function () {
  const DURATIONS = [1, 3, 6, 10, 20];
  const MAX_ATTEMPTS = 5;
  const STORAGE_PREFIX = 'sotdle_shanty_game_';

  // ============================================================
  // EFFETS SONORES (SYNTHESE WEB AUDIO API - ZERO FICHIER REQUIS)
  // ============================================================
  const AudioFX = {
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
      const notes = [261.63, 329.63, 392.00, 523.25, 659.25, 783.99];
      notes.forEach((freq, idx) => {
        this.playTone(freq, 'triangle', 0.35, idx * 0.1, 0.2);
      });
    },
    wrong() {
      this.playTone(220, 'sawtooth', 0.2, 0, 0.08);
      this.playTone(180, 'sawtooth', 0.25, 0.15, 0.08);
    }
  };

  // Normalisation textuelle pour recherche et comparaison
  function normalizeText(str) {
    if (!str) return '';
    return str
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  // Date du jour (fuseau Paris / UTC+2)
  function getTodayString() {
    const utc2 = new Date(Date.now() + 2 * 3600000);
    const y = utc2.getUTCFullYear();
    const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc2.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function isFrench() {
    if (typeof getLanguage === 'function') {
      return getLanguage() === 'fr';
    }
    return (document.documentElement.lang || 'fr').toLowerCase().startsWith('fr');
  }

  // ============================================================
  // ETAT GLOBAL DU JEU
  // ============================================================
  const state = {
    shantiesList: [],
    target: null,
    currentAttempt: 1,
    unlockedTry: 1,
    unlockedDuration: 1,
    guesses: [],
    gameOver: false,
    won: false,
    isPlaying: false,
    currentTime: 0,
    audioElement: null,
    animFrameId: null,
    selectedShanty: null,
    highlightedIndex: -1,
    waveformPeaks: [],
    volume: 0.8,
    previousVolume: 0.8,
    isBackendMode: false,
    sessionToken: null
  };

  // Elements du DOM
  const DOM = {};

  function cacheDOMElements() {
    DOM.playBtn = document.getElementById('shanty-play-btn');
    DOM.playIcon = document.getElementById('shanty-play-icon');
    DOM.pauseIcon = document.getElementById('shanty-pause-icon');
    DOM.volumeSlider = document.getElementById('shanty-volume-slider');
    DOM.volumeBtn = document.getElementById('shanty-volume-btn');
    DOM.volIconHigh = document.getElementById('shanty-vol-icon-high');
    DOM.volIconLow = document.getElementById('shanty-vol-icon-low');
    DOM.volIconMute = document.getElementById('shanty-vol-icon-mute');
    DOM.waveformWrap = document.getElementById('shanty-waveform-wrap');
    DOM.waveformCanvas = document.getElementById('shanty-waveform-canvas');
    DOM.playheadLine = document.getElementById('shanty-playhead-line');
    DOM.timelineTrack = document.getElementById('shanty-timeline-track');
    DOM.timelineUnlocked = document.getElementById('shanty-timeline-unlocked');
    DOM.timelineProgress = document.getElementById('shanty-timeline-progress');
    DOM.timeCurrent = document.getElementById('shanty-time-current');
    DOM.timeTotal = document.getElementById('shanty-time-total');
    DOM.attemptBadge = document.getElementById('shanty-attempt-badge');
    DOM.searchInput = document.getElementById('shanty-search-input');
    DOM.dropdown = document.getElementById('shanty-dropdown');
    DOM.skipBtn = document.getElementById('btn-shanty-skip');
    DOM.guessBtn = document.getElementById('btn-shanty-guess');
    DOM.attemptsList = document.getElementById('shanty-attempts-list');
    DOM.modalOverlay = document.getElementById('shanty-modal-overlay');
    DOM.modalCard = document.getElementById('shanty-result-card') || (DOM.modalOverlay ? DOM.modalOverlay.querySelector('.result-card, .shanty-modal-card') : null);
    DOM.solvedBanner = document.getElementById('shanty-solved-banner');
    DOM.bannerTitle = document.getElementById('shanty-banner-title');
    DOM.bannerSub = document.getElementById('shanty-banner-sub');
    DOM.reopenBtn = document.getElementById('shanty-reopen-result-btn');
    DOM.modalIcon = document.getElementById('shanty-modal-icon');
    DOM.modalTitle = document.getElementById('shanty-modal-title');
    DOM.modalSub = document.getElementById('shanty-modal-sub');
    DOM.modalMetaBox = document.getElementById('shanty-modal-meta-box');
    DOM.modalReplayBtn = document.getElementById('btn-shanty-modal-replay');
    DOM.shareBtn = document.getElementById('btn-shanty-share');
    DOM.closeModalBtn = document.getElementById('btn-shanty-close');
    DOM.toast = document.getElementById('toast');
    DOM.editionTag = document.getElementById('sotdle-edition-tag');
    DOM.dateDisplay = document.getElementById('date-display');
    DOM.solversCount = document.getElementById('solvers-count');
  }

  // ============================================================
  // WAVEFORM & VISUALISATION 60FPS
  // ============================================================
  function initWaveform() {
    const count = 72;
    state.waveformPeaks = [];
    for (let i = 0; i < count; i++) {
      const progress = i / count;
      const wave1 = Math.sin(progress * Math.PI * 3);
      const wave2 = Math.cos(progress * Math.PI * 7) * 0.45;
      const noise = (Math.random() - 0.5) * 0.25;
      const val = Math.min(1.0, Math.max(0.18, Math.abs(wave1 + wave2 + noise)));
      state.waveformPeaks.push(val);
    }
    drawWaveform();
  }

  function drawWaveform() {
    if (!DOM.waveformCanvas) return;
    const canvas = DOM.waveformCanvas;
    const ctx = canvas.getContext('2d');
    const width = canvas.offsetWidth;
    const height = canvas.offsetHeight;

    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }

    ctx.clearRect(0, 0, width, height);

    const peaks = state.waveformPeaks;
    if (!peaks || !peaks.length) return;

    const barWidth = Math.max(2, Math.floor(width / (peaks.length * 1.6)));
    const gap = Math.max(1, Math.floor((width - peaks.length * barWidth) / peaks.length));
    const centerY = height / 2;

    const currentSec = state.currentTime;
    const unlockedSec = state.unlockedDuration;
    const totalSec = 20.0;

    const currentPercent = Math.min(1.0, currentSec / totalSec);
    const unlockedPercent = Math.min(1.0, unlockedSec / totalSec);

    peaks.forEach((peak, i) => {
      const x = i * (barWidth + gap) + gap / 2;
      const barH = peak * (height * 0.78);
      const barProgress = (i + 0.5) / peaks.length;

      if (barProgress <= currentPercent) {
        const grad = ctx.createLinearGradient(0, centerY - barH / 2, 0, centerY + barH / 2);
        grad.addColorStop(0, '#f3d482');
        grad.addColorStop(1, '#00d2df');
        ctx.fillStyle = grad;
      } else if (barProgress <= unlockedPercent) {
        ctx.fillStyle = '#197886';
      } else {
        ctx.fillStyle = 'rgba(86, 100, 116, 0.25)';
      }

      const radius = barWidth / 2;
      ctx.beginPath();
      ctx.roundRect(x, centerY - barH / 2, barWidth, barH, radius);
      ctx.fill();
    });

    if (DOM.playheadLine) {
      const playX = currentPercent * width;
      DOM.playheadLine.style.left = `${playX}px`;
      DOM.playheadLine.style.opacity = state.currentTime > 0 ? '1' : '0.6';
    }
  }

  // ============================================================
  // LECTEUR AUDIO & CONTROLEUR ANTI-TRICHE
  // ============================================================
  function setVolume(val, save = true) {
    const vol = Math.max(0, Math.min(1, parseFloat(val) || 0));
    state.volume = vol;
    if (state.audioElement) {
      state.audioElement.volume = vol;
    }
    if (DOM.volumeSlider) {
      DOM.volumeSlider.value = vol.toString();
      DOM.volumeSlider.style.background = `linear-gradient(to right, var(--sot-gold-bright, #f3d482) ${vol * 100}%, rgba(255, 255, 255, 0.18) ${vol * 100}%)`;
    }
    if (DOM.volIconHigh && DOM.volIconLow && DOM.volIconMute) {
      if (vol === 0) {
        DOM.volIconHigh.style.display = 'none';
        DOM.volIconLow.style.display = 'none';
        DOM.volIconMute.style.display = 'block';
      } else if (vol < 0.5) {
        DOM.volIconHigh.style.display = 'none';
        DOM.volIconLow.style.display = 'block';
        DOM.volIconMute.style.display = 'none';
      } else {
        DOM.volIconHigh.style.display = 'block';
        DOM.volIconLow.style.display = 'none';
        DOM.volIconMute.style.display = 'none';
      }
    }
    if (save) {
      try {
        localStorage.setItem('sotdle_shanty_volume', vol.toString());
      } catch (e) {}
    }
  }

  function toggleMute() {
    AudioFX.init();
    if (state.volume > 0) {
      state.previousVolume = state.volume;
      setVolume(0);
    } else {
      setVolume(state.previousVolume > 0 ? state.previousVolume : 0.8);
    }
  }

  function setupAudioElement() {
    if (!state.audioElement) {
      state.audioElement = new Audio();
      state.audioElement.preload = 'auto';

      state.audioElement.addEventListener('timeupdate', onAudioTimeUpdate);
      state.audioElement.addEventListener('ended', onAudioEnded);
      state.audioElement.addEventListener('pause', onAudioPause);
      state.audioElement.addEventListener('play', onAudioPlay);
      state.audioElement.addEventListener('error', onAudioError);

      try {
        const savedVol = localStorage.getItem('sotdle_shanty_volume');
        if (savedVol !== null) {
          state.volume = parseFloat(savedVol);
        }
      } catch (e) {}
      setVolume(state.volume, false);
    }
  }

  function getAudioUrlForCurrentTry() {
    if (!state.target) return '';
    const tryNum = Math.min(5, Math.max(1, state.unlockedTry));

    if (state.isBackendMode && state.sessionToken) {
      return `/api/shanty/audio?try=${tryNum}&token=${encodeURIComponent(state.sessionToken)}&t=${Date.now()}`;
    }

    if (state.target.audio_paths) {
      const key = `try_${tryNum}`;
      return state.target.audio_paths[key] || '';
    }

    return '';
  }

  function loadCurrentAudioSegment() {
    if (!state.audioElement) return;
    if (!state.target) {
      if (typeof getDailyShanty === 'function') {
        state.target = getDailyShanty(0);
      } else if (typeof SHANTIES_DATA !== 'undefined' && SHANTIES_DATA.length > 0) {
        state.target = SHANTIES_DATA[0];
      }
    }
    const url = getAudioUrlForCurrentTry();
    if (!url) return;

    if (!state.audioElement.src || !state.audioElement.src.endsWith(url)) {
      state.audioElement.src = url;
      state.audioElement.load();
    }
    state.audioElement.volume = state.volume;
    state.currentTime = 0;
    updateTimelineUI();
  }

  function startPlaybackAnimation() {
    if (state.animFrameId) cancelAnimationFrame(state.animFrameId);

    function step() {
      if (!state.isPlaying || !state.audioElement) return;
      const cur = state.audioElement.currentTime;
      state.currentTime = cur;

      if (cur >= state.unlockedDuration) {
        state.audioElement.pause();
        state.audioElement.currentTime = 0;
        state.currentTime = 0;
        onAudioPause();
        updateTimelineUI();
        return;
      }

      updateTimelineUI();
      state.animFrameId = requestAnimationFrame(step);
    }

    state.animFrameId = requestAnimationFrame(step);
  }

  function stopPlaybackAnimation() {
    if (state.animFrameId) {
      cancelAnimationFrame(state.animFrameId);
      state.animFrameId = null;
    }
  }

  function toggleAudioPlayback() {
    AudioFX.init();
    if (!state.audioElement) return;

    if (!state.target) {
      if (typeof getDailyShanty === 'function') {
        state.target = getDailyShanty(0);
      } else if (typeof SHANTIES_DATA !== 'undefined' && SHANTIES_DATA.length > 0) {
        state.target = SHANTIES_DATA[0];
      }
    }

    const currentUrl = getAudioUrlForCurrentTry();
    if (currentUrl && (!state.audioElement.src || !state.audioElement.src.endsWith(currentUrl))) {
      state.audioElement.src = currentUrl;
      state.audioElement.load();
    }

    if (state.isPlaying) {
      state.audioElement.pause();
      onAudioPause();
    } else {
      if (state.currentTime >= state.unlockedDuration || (state.audioElement.duration && state.audioElement.currentTime >= state.audioElement.duration - 0.05)) {
        try {
          state.audioElement.currentTime = 0;
        } catch (e) {}
        state.currentTime = 0;
      }
      const playPromise = state.audioElement.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            onAudioPlay();
          })
          .catch(e => {
            console.warn('Lecture audio differee ou bloquee:', e);
            onAudioPause();
          });
      }
    }
  }

  function onAudioPlay() {
    state.isPlaying = true;
    if (DOM.playIcon) DOM.playIcon.style.display = 'none';
    if (DOM.pauseIcon) DOM.pauseIcon.style.display = 'block';
    startPlaybackAnimation();
  }

  function onAudioPause() {
    state.isPlaying = false;
    if (DOM.playIcon) DOM.playIcon.style.display = 'block';
    if (DOM.pauseIcon) DOM.pauseIcon.style.display = 'none';
    stopPlaybackAnimation();
    updateTimelineUI();
  }

  function onAudioEnded() {
    state.isPlaying = false;
    state.currentTime = 0;
    if (state.audioElement) state.audioElement.currentTime = 0;
    onAudioPause();
    updateTimelineUI();
  }

  function onAudioError(e) {
    console.warn('Notification audio:', e);
    state.isPlaying = false;
    onAudioPause();
  }

  function onAudioTimeUpdate() {
    if (!state.audioElement) return;
    const cur = state.audioElement.currentTime;
    state.currentTime = cur;

    if (cur >= state.unlockedDuration) {
      state.audioElement.pause();
      state.audioElement.currentTime = 0;
      state.currentTime = 0;
      onAudioPause();
    }
    updateTimelineUI();
  }

  function updateTimelineUI() {
    const curSec = state.currentTime;
    const unlockedSec = state.unlockedDuration;
    const totalSec = 20.0;

    const curPct = Math.min(100, (curSec / totalSec) * 100);
    const unlPct = Math.min(100, (unlockedSec / totalSec) * 100);

    if (DOM.timelineProgress) {
      DOM.timelineProgress.style.width = `${curPct}%`;
    }
    if (DOM.timelineUnlocked) {
      DOM.timelineUnlocked.style.width = `${unlPct}%`;
    }

    const formatTime = s => {
      const sec = Math.floor(s);
      return `0:${sec < 10 ? '0' : ''}${sec}`;
    };

    if (DOM.timeCurrent) {
      DOM.timeCurrent.textContent = formatTime(curSec);
    }
    if (DOM.timeTotal) {
      DOM.timeTotal.textContent = formatTime(unlockedSec);
    }

    DURATIONS.forEach(dur => {
      const tick = document.getElementById(`shanty-tick-${dur}`);
      if (tick) {
        if (dur <= unlockedSec) {
          tick.classList.add('is-unlocked');
        } else {
          tick.classList.remove('is-unlocked');
        }
      }
    });

    drawWaveform();
  }

  function seekAudioFromPercent(pct) {
    if (!state.audioElement) return;
    const targetSec = pct * 20.0;
    if (targetSec <= state.unlockedDuration) {
      try {
        state.audioElement.currentTime = targetSec;
        state.currentTime = targetSec;
        updateTimelineUI();
      } catch (e) {}
    }
  }

  // ============================================================
  // AUTOCOMPLETION & RECHERCHE DES SHANTIES
  // ============================================================
  function loadShantiesList() {
    if (typeof SHANTIES_DATA !== 'undefined' && Array.isArray(SHANTIES_DATA)) {
      state.shantiesList = SHANTIES_DATA;
    }

    fetch('/api/shanty/list')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.shanties) && data.shanties.length > 0) {
          state.shantiesList = data.shanties;
        }
      })
      .catch(() => {});
  }

  function onSearchInput(e) {
    const q = normalizeText(e.target.value);
    if (!q || !state.shantiesList.length) {
      closeDropdown();
      return;
    }

    state.highlightedIndex = -1;
    const guessedNames = new Set(state.guesses.map(g => normalizeText(g.name)));

    const matches = state.shantiesList.filter(s => {
      const nEn = normalizeText(s.name);
      const nFr = normalizeText(s.french_name);
      return nEn.includes(q) || nFr.includes(q);
    });

    if (!matches.length) {
      closeDropdown();
      return;
    }

    renderDropdown(matches, guessedNames);
  }

  function renderDropdown(items, guessedNames) {
    if (!DOM.dropdown) return;
    DOM.dropdown.innerHTML = '';
    const fr = isFrench();

    items.forEach((item, idx) => {
      const isGuessed = guessedNames.has(normalizeText(item.name));
      const el = document.createElement('div');
      el.className = 'shanty-dropdown-item';
      if (isGuessed) el.style.opacity = '0.45';

      const displayName = fr ? (item.french_name || item.name) : item.name;
      const subName = fr ? item.name : (item.french_name || '');

      el.innerHTML = `
        ${item.icon_path ? `<img src="${item.icon_path}" class="shanty-dropdown-thumb" alt="" />` : ''}
        <div class="shanty-dropdown-info">
          <span class="shanty-dropdown-name">${escapeHtml(displayName)}</span>
          ${subName && subName !== displayName ? `<span class="shanty-dropdown-sub">${escapeHtml(subName)}</span>` : ''}
        </div>
      `;

      el.addEventListener('click', () => {
        selectShantyItem(item);
      });

      DOM.dropdown.appendChild(el);
    });

    DOM.dropdown.classList.add('active');
  }

  function selectShantyItem(item) {
    const fr = isFrench();
    const displayName = fr ? (item.french_name || item.name) : item.name;
    if (DOM.searchInput) {
      DOM.searchInput.value = displayName;
    }
    state.selectedShanty = item;
    closeDropdown();
  }

  function closeDropdown() {
    if (DOM.dropdown) {
      DOM.dropdown.classList.remove('active');
      DOM.dropdown.innerHTML = '';
    }
    state.highlightedIndex = -1;
  }

  // ============================================================
  // ACTIONS DU JOUEUR (GUESS & SKIP)
  // ============================================================
  function submitGuess() {
    AudioFX.init();
    if (state.gameOver) return;

    if (typeof window.recordGameStarted === 'function') {
      window.recordGameStarted('shanty');
    }

    let guessVal = '';
    if (state.selectedShanty) {
      guessVal = state.selectedShanty.name;
    } else if (DOM.searchInput) {
      guessVal = DOM.searchInput.value.trim();
    }

    if (!guessVal) {
      showToast(isFrench() ? "Veuillez choisir une Shanty dans la liste." : "Please select a Shanty from the list.");
      return;
    }

    const norm = normalizeText(guessVal);
    const found = state.shantiesList.find(s => normalizeText(s.name) === norm || normalizeText(s.french_name) === norm);
    if (!found) {
      showToast(isFrench() ? "Nom de Shanty inconnu dans les registres." : "Unknown Shanty name in records.");
      return;
    }

    const alreadyGuessed = state.guesses.some(g => !g.skipped && normalizeText(g.name) === normalizeText(found.name));
    if (alreadyGuessed) {
      showToast(isFrench() ? "Cette Shanty a déjà été proposée lors de cette partie." : "This Shanty has already been guessed in this game.");
      return;
    }

    if (DOM.guessBtn) DOM.guessBtn.disabled = true;

    if (state.isBackendMode) {
      fetch('/api/shanty/guess', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: state.sessionToken, guess: found.name })
      })
        .then(res => res.json())
        .then(data => {
          if (!data.success) {
            showToast(data.error || "Erreur lors de la validation.");
            return;
          }
          applyServerGameState(data);
          if (data.correct) AudioFX.victory();
          else AudioFX.wrong();
        })
        .catch(() => {
          processLocalGuess(found);
        })
        .finally(() => {
          finalizeTurn();
        });
    } else {
      processLocalGuess(found);
      finalizeTurn();
    }
  }

  function processLocalGuess(guessedItem) {
    if (!state.target) return;
    const isWin = (normalizeText(guessedItem.name) === normalizeText(state.target.name));

    if (isWin) {
      state.won = true;
      state.gameOver = true;
      state.guesses.push({
        skipped: false,
        name: state.target.name,
        french_name: state.target.french_name,
        icon_path: state.target.icon_path,
        correct: true,
        try: state.currentAttempt
      });
      state.unlockedTry = 5;
      state.unlockedDuration = 20;

      AudioFX.victory();
      loadCurrentAudioSegment();
      renderAttemptsSlots();
      updateUI();
      saveLocalGameState();
      notifySupabaseSolver();
      if (typeof window.recordGameFinished === 'function') {
        window.recordGameFinished('shanty', true);
      }
      if (typeof recordUserGameWin === 'function') {
        recordUserGameWin('shanty');
      }
      updateShantyStatsOnGameEnd(true);

      setTimeout(() => {
        showResultModal();
      }, 700);
    } else {
      AudioFX.wrong();
      state.guesses.push({
        skipped: false,
        name: guessedItem.name,
        french_name: guessedItem.french_name,
        icon_path: guessedItem.icon_path,
        correct: false,
        try: state.currentAttempt
      });

      if (state.currentAttempt < MAX_ATTEMPTS) {
        state.currentAttempt++;
        state.unlockedTry = state.currentAttempt;
        state.unlockedDuration = DURATIONS[state.unlockedTry - 1];
        loadCurrentAudioSegment();
        renderAttemptsSlots();
        updateUI();
        saveLocalGameState();
      } else {
        state.gameOver = true;
        state.won = false;
        state.unlockedTry = 5;
        state.unlockedDuration = 20;
        loadCurrentAudioSegment();
        renderAttemptsSlots();
        updateUI();
        saveLocalGameState();
        if (typeof window.recordGameFinished === 'function') {
          window.recordGameFinished('shanty', false);
        }

        setTimeout(() => {
          showResultModal();
        }, 700);
      }
    }
  }

  function skipAttempt() {
    AudioFX.init();
    if (state.gameOver) return;

    if (typeof window.recordGameStarted === 'function') {
      window.recordGameStarted('shanty');
    }

    if (DOM.skipBtn) DOM.skipBtn.disabled = true;

    if (state.isBackendMode) {
      fetch('/api/shanty/skip', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: state.sessionToken })
      })
        .then(res => res.json())
        .then(data => {
          if (!data.success) {
            showToast(data.error || "Erreur lors du skip.");
            return;
          }
          AudioFX.wrong();
          applyServerGameState(data);
        })
        .catch(() => {
          processLocalSkip();
        })
        .finally(() => {
          finalizeTurn();
        });
    } else {
      processLocalSkip();
      finalizeTurn();
    }
  }

  function processLocalSkip() {
    AudioFX.wrong();
    state.guesses.push({
      skipped: true,
      name: null,
      french_name: null,
      icon_path: '',
      correct: false,
      try: state.currentAttempt
    });

    if (state.currentAttempt < MAX_ATTEMPTS) {
      state.currentAttempt++;
      state.unlockedTry = state.currentAttempt;
      state.unlockedDuration = DURATIONS[state.unlockedTry - 1];
      loadCurrentAudioSegment();
      renderAttemptsSlots();
      updateUI();
      saveLocalGameState();
    } else {
      state.gameOver = true;
      state.won = false;
      state.unlockedTry = 5;
      state.unlockedDuration = 20;
      loadCurrentAudioSegment();
      renderAttemptsSlots();
      updateUI();
      saveLocalGameState();

      setTimeout(() => {
        showResultModal();
      }, 700);
    }
  }

  function finalizeTurn() {
    if (DOM.guessBtn) DOM.guessBtn.disabled = state.gameOver;
    if (DOM.skipBtn) DOM.skipBtn.disabled = state.gameOver;
    if (DOM.searchInput) {
      DOM.searchInput.value = '';
      if (state.gameOver) DOM.searchInput.disabled = true;
    }
    state.selectedShanty = null;
    closeDropdown();
  }

  function applyServerGameState(data) {
    state.currentAttempt = data.current_attempt || state.currentAttempt;
    state.unlockedTry = data.unlocked_try || state.unlockedTry;
    state.unlockedDuration = data.unlocked_duration || DURATIONS[state.unlockedTry - 1];
    state.guesses = data.guesses || state.guesses;
    state.gameOver = Boolean(data.game_over);
    state.won = Boolean(data.won);

    if (data.target) {
      state.target = Object.assign({}, state.target || {}, data.target);
    }

    saveLocalGameState();
    loadCurrentAudioSegment();
    renderAttemptsSlots();
    updateUI();

    if (state.gameOver) {
      if (DOM.guessBtn) DOM.guessBtn.disabled = true;
      if (DOM.skipBtn) DOM.skipBtn.disabled = true;
      if (DOM.searchInput) DOM.searchInput.disabled = true;
      setTimeout(() => {
        showResultModal();
      }, 700);
    }
  }

  function updateUI() {
    const fr = isFrench();

    if (DOM.attemptBadge) {
      DOM.attemptBadge.textContent = `${fr ? 'Essai' : 'Attempt'} ${Math.min(5, state.currentAttempt)} / 5`;
    }

    if (DOM.skipBtn) {
      if (state.currentAttempt < 5) {
        const nextDur = DURATIONS[state.unlockedTry];
        const addSec = nextDur - state.unlockedDuration;
        DOM.skipBtn.textContent = `${fr ? 'Passer' : 'Skip'} (+${addSec}s)`;
      } else {
        DOM.skipBtn.textContent = fr ? 'Passer' : 'Skip';
      }
    }

    if (DOM.searchInput && !DOM.searchInput.value) {
      DOM.searchInput.placeholder = fr
        ? "Rechercher une Shanty de Sea of Thieves..."
        : "Search for a Sea of Thieves Shanty...";
    }

    if (DOM.solvedBanner) {
      if (state.gameOver) {
        DOM.solvedBanner.style.display = 'block';
        DOM.solvedBanner.classList.remove('win', 'lose');
        DOM.solvedBanner.classList.add(state.won ? 'win' : 'lose');
        if (DOM.bannerTitle) {
          DOM.bannerTitle.textContent = state.won
            ? (fr ? "Shanty Découverte avec Succès !" : "Shanty Identified Successfully!")
            : (fr ? "Partie Terminée !" : "Game Over!");
        }
        if (DOM.bannerSub) {
          const prefix = fr ? "Prochaine shanty dans" : "Next shanty in";
          const tz = fr ? "(Minuit UTC+2)" : "(Midnight UTC+2)";
          DOM.bannerSub.innerHTML = `${prefix} <strong class="next-countdown-val countdown-glow">--:--:--</strong> ${tz}`;
        }
        if (DOM.reopenBtn) {
          DOM.reopenBtn.textContent = fr ? "Revoir le résultat du jour" : "View today's result";
        }
        updateCountdown();
      } else {
        DOM.solvedBanner.style.display = 'none';
      }
    }

    updateTimelineUI();

    if (typeof updateLoldleModesBar === 'function') {
      updateLoldleModesBar();
    }
  }

  // ============================================================
  // AFFICHAGE DES ESSAIS ET MODALE DE FIN
  // ============================================================
  function renderAttemptsSlots() {
    if (!DOM.attemptsList) return;
    DOM.attemptsList.innerHTML = '';
    const fr = isFrench();

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const slotEl = document.createElement('div');
      slotEl.className = 'shanty-slot';

      const guess = state.guesses[i];
      if (!guess) {
        slotEl.innerHTML = `
          <div class="shanty-slot-left">
            <span class="shanty-slot-num">${i + 1}</span>
            <span class="shanty-slot-title" style="opacity: 0.35;">${DURATIONS[i]}s</span>
          </div>
        `;
      } else if (guess.skipped) {
        slotEl.classList.add('status-skipped');
        slotEl.innerHTML = `
          <div class="shanty-slot-left">
            <span class="shanty-slot-num">${i + 1}</span>
            <span class="shanty-slot-title">${fr ? 'Passe' : 'Skipped'}</span>
          </div>
          <span class="shanty-slot-status">${fr ? 'PASSE' : 'SKIPPED'}</span>
        `;
      } else if (guess.correct) {
        slotEl.classList.add('status-correct');
        const dName = fr ? (guess.french_name || guess.name) : guess.name;
        slotEl.innerHTML = `
          <div class="shanty-slot-left">
            <span class="shanty-slot-num">${i + 1}</span>
            ${guess.icon_path ? `<img src="${guess.icon_path}" alt="" class="shanty-slot-thumb" />` : ''}
            <span class="shanty-slot-title">${escapeHtml(dName)}</span>
          </div>
          <span class="shanty-slot-status">${fr ? 'CORRECT' : 'CORRECT'}</span>
        `;
      } else {
        slotEl.classList.add('status-wrong');
        const dName = fr ? (guess.french_name || guess.name) : guess.name;
        slotEl.innerHTML = `
          <div class="shanty-slot-left">
            <span class="shanty-slot-num">${i + 1}</span>
            ${guess.icon_path ? `<img src="${guess.icon_path}" alt="" class="shanty-slot-thumb" />` : ''}
            <span class="shanty-slot-title">${escapeHtml(dName)}</span>
          </div>
          <span class="shanty-slot-status">${fr ? 'FAUX' : 'WRONG'}</span>
        `;
      }

      DOM.attemptsList.appendChild(slotEl);
    }
  }

  // ============================================================
  // STATISTIQUES DU JOUEUR SHANTY (PERSISTÉES)
  // ============================================================

  const SHANTY_STATS_KEY = 'sotdle_shanty_stats';

  function getShantyStats() {
    try {
      const raw = localStorage.getItem(SHANTY_STATS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return {
      played: 0,
      wins: 0,
      currentStreak: 0,
      maxStreak: 0
    };
  }

  function updateShantyStatsOnGameEnd(won) {
    const today = getTodayString();
    const countedKey = `sotdle_shanty_stat_counted_${today}`;
    if (localStorage.getItem(countedKey) === 'true') {
      return getShantyStats();
    }
    const stats = getShantyStats();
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
      localStorage.setItem(SHANTY_STATS_KEY, JSON.stringify(stats));
      localStorage.setItem(countedKey, 'true');
    } catch (e) {}

    if (typeof recordGameHistory === 'function') {
      recordGameHistory({
        mode: 'shanty',
        won: won,
        attempts: state.guesses.length,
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

  function showResultModal() {
    if (!DOM.modalOverlay || !state.target) return;
    if (!DOM.modalCard) {
      DOM.modalCard = document.getElementById('shanty-result-card') || DOM.modalOverlay.querySelector('.result-card');
    }
    if (!DOM.modalCard) return;

    const fr = isFrench();
    const t = state.target;
    const todayStr = getTodayString();
    const sotdleNum = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
    const rankKey = `sotdle_shanty_rank_${todayStr}`;
    const solversKey = `sotdle_shanty_solvers_${todayStr}`;
    let countVal = 0;
    if (typeof window.getModeSolversCount === 'function') {
      countVal = window.getModeSolversCount('shanty');
    } else {
      const localCount = parseInt(localStorage.getItem(solversKey) || '0', 10);
      countVal = localCount > 0 ? localCount : (state.won ? 1 : 0);
    }
    let myRank = parseInt(localStorage.getItem(rankKey) || '0', 10);
    if (!myRank && state.won) {
      myRank = countVal || 1;
      try { localStorage.setItem(rankKey, String(myRank)); } catch (e) {}
    }
    if (!myRank) myRank = 1;

    const stats = updateShantyStatsOnGameEnd(state.won);

    DOM.modalCard.classList.remove('win', 'lose');
    DOM.modalCard.classList.add(state.won ? 'win' : 'lose');

    const modalTitle = state.won
      ? (fr ? 'Triomphe Musical !' : 'Musical Triumph!')
      : (fr ? 'Échec en Mer !' : 'Lost at Sea!');

    const dName = fr ? (t.french_name || t.name) : t.name;
    let sourceText = t.source || 'Default item';
    if (fr) {
      if (sourceText === 'Default item') sourceText = 'Objet par défaut';
      else if (sourceText.includes('The Lair of LeChuck')) sourceText = 'Le repaire de LeChuck';
      else if (sourceText.includes('The Quest for Guybrush')) sourceText = 'La quête de Guybrush';
      else if (sourceText.includes('Mysterious Stranger')) sourceText = 'Étranger Mystérieux';
      else if (sourceText.includes('Lords of the Sea')) sourceText = 'Seigneurs de la mer';
    }

    const SQ_GREEN = String.fromCodePoint(0x1F7E9);
    const SQ_RED   = String.fromCodePoint(0x1F7E5);
    const SQ_BLK   = String.fromCodePoint(0x2B1B);
    const SQ_WHT   = String.fromCodePoint(0x2B1C);

    let shareGrid = '';
    state.guesses.forEach(g => {
      if (g.correct) shareGrid += SQ_GREEN;
      else if (g.skipped) shareGrid += SQ_BLK;
      else shareGrid += SQ_RED;
    });
    for (let i = state.guesses.length; i < 5; i++) {
      shareGrid += SQ_WHT;
    }

    // Enchainement séquentiel LoLdle
    let nextModeHtml = '';
    if (typeof isSilhouetteSolvedToday === 'function' && !isSilhouetteSolvedToday()) {
      const silhAny = typeof isSilhouetteAnySolvedToday === 'function' ? isSilhouetteAnySolvedToday() : false;
      nextModeHtml = `
        <div class="result-next-mode-card">
          <div class="next-mode-badge">${silhAny ? (fr ? 'DÉFI DISPONIBLE (1/2 FAIT)' : 'CHALLENGE AVAILABLE (1/2 DONE)') : (fr ? 'DÉFI SUIVANT (2 EN 1)' : 'NEXT CHALLENGE (2 IN 1)')}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon"><img src="images/icons/mode_silhouette.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
              <div class="next-mode-info">
                <div class="next-mode-title">${fr ? 'Mode Silhouette' : 'Silhouette Mode'} ${silhAny ? '• 1/2' : ''}</div>
                <div class="next-mode-desc">${fr ? 'Devinez le trésor pirate à partir de son ombre !' : 'Guess the pirate treasure from its shadow!'}</div>
              </div>
            </div>
            <a href="silhouette.html" class="btn-next-mode-action" id="btn-next-mode-silh">
              <span>${fr ? 'Jouer' : 'Play'}</span> &#x2794;
            </a>
          </div>
        </div>
      `;
    } else if (typeof isSailsSolvedToday === 'function' && !isSailsSolvedToday()) {
      const sailsAny = typeof isSailsAnySolvedToday === 'function' ? isSailsAnySolvedToday() : false;
      nextModeHtml = `
        <div class="result-next-mode-card">
          <div class="next-mode-badge">${sailsAny ? (fr ? 'DÉFI DISPONIBLE (1/2 FAIT)' : 'CHALLENGE AVAILABLE (1/2 DONE)') : (fr ? 'DÉFI SUIVANT (2 EN 1)' : 'NEXT CHALLENGE (2 IN 1)')}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon"><img src="images/icons/mode_sails.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
              <div class="next-mode-info">
                <div class="next-mode-title">${fr ? 'Mode Voiles Floutées' : 'Blurred Sails Mode'} ${sailsAny ? '• 1/2' : ''}</div>
                <div class="next-mode-desc">${fr ? 'Devinez la voile mystère en 5 essais max !' : 'Identify the mystery sail in up to 5 tries!'}</div>
              </div>
            </div>
            <a href="sails.html" class="btn-next-mode-action" id="btn-next-mode-sails">
              <span>${fr ? 'Jouer' : 'Play'}</span> &#x2794;
            </a>
          </div>
        </div>
      `;
    } else if (typeof isClassicSolvedToday === 'function' && !isClassicSolvedToday()) {
      nextModeHtml = `
        <div class="result-next-mode-card">
          <div class="next-mode-badge">${fr ? 'DÉFI DISPONIBLE (1 RESTANT)' : 'CHALLENGE AVAILABLE (1 LEFT)'}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon"><img src="images/icons/mode_classic.svg" class="next-mode-token" width="34" height="34" alt="" /></div>
              <div class="next-mode-info">
                <div class="next-mode-title">${fr ? 'Mode Classique' : 'Classic Mode'}</div>
                <div class="next-mode-desc">${fr ? 'Devinez le personnage avec des indices.' : 'Guess the character with clues.'}</div>
              </div>
            </div>
            <a href="classic.html" class="btn-next-mode-action" id="btn-next-mode-classic">
              <span>${fr ? 'Jouer' : 'Play'}</span> &#x2794;
            </a>
          </div>
        </div>
      `;
    } else {
      nextModeHtml = `
        <div class="result-next-mode-card next-mode-locked">
          <div class="next-mode-badge">${fr ? 'TOUS LES DÉFIS RÉUSSIS (4/4)' : 'ALL CHALLENGES COMPLETE (4/4)'}</div>
          <div class="next-mode-content">
            <div class="next-mode-left">
              <div class="next-mode-icon" style="font-size: 1.6rem; display: flex; align-items: center; justify-content: center;">🏆</div>
              <div class="next-mode-info">
                <div class="next-mode-title">${fr ? 'Tous les défis du jour' : 'All daily challenges'}</div>
                <div class="next-mode-desc">${fr ? 'Félicitations pirate ! Reviens demain à minuit UTC.' : 'Well done pirate! Return tomorrow at midnight UTC.'}</div>
              </div>
            </div>
            <span class="btn-next-mode-action btn-next-mode-disabled">
              <span>${fr ? 'Terminé' : 'Completed'}</span> &#x2713;
            </span>
          </div>
        </div>
      `;
    }

    DOM.modalCard.innerHTML = `
      <button class="result-close-corner" id="modal-corner-close" aria-label="${fr ? 'Fermer la fenêtre' : 'Close window'}" title="${fr ? 'Fermer' : 'Close'}">&#x2715;</button>

      <div class="result-header">
        <div class="result-emoji" aria-hidden="true"><img src="images/icons/mode_shanty.svg" width="48" height="48" alt="" style="vertical-align:middle;" /></div>
        <h2 class="result-title ${state.won ? 'win' : 'lose'}">${modalTitle}</h2>
        ${state.won ? `
        <div class="result-solver-rank-badge" id="modal-rank-badge">
          <span class="rank-badge-medal">${getRankMedal(myRank)}</span>
          <div class="rank-badge-text">
            ${fr ? `Tu es le <strong class="rank-badge-ordinal">${typeof formatOrdinal === 'function' ? formatOrdinal(myRank) : myRank}</strong> pirate à avoir trouvé aujourd'hui !` : `You are the <strong class="rank-badge-ordinal">${typeof formatOrdinal === 'function' ? formatOrdinal(myRank) : myRank}</strong> pirate to find today's shanty!`}
          </div>
        </div>
        ` : ''}
      </div>

      <div class="result-answer" style="margin: 0.8rem 0;">
        <div class="result-char-showcase">
          <div class="result-char-card" style="border-color: var(--sot-gold-main, #d4af37); background: radial-gradient(circle at 50% 30%, rgba(212, 175, 55, 0.2), #070e19);">
            <img src="${t.icon_path || 'images/icons/mode_shanty.svg'}" alt="${escapeHtml(dName)}" class="result-char-full-img" onerror="this.src='images/icons/mode_shanty.svg';" />
          </div>
          <div class="result-answer-details">
            <div class="result-answer-label">${fr ? `Chant de Marin du Jour • Sotdle #${sotdleNum}` : `Shanty of the Day • Sotdle #${sotdleNum}`}</div>
            <div class="result-answer-name" style="color: var(--sot-gold-bright, #f4d06f); font-size: 1.2rem; font-weight: 700;">🎵 ${escapeHtml(dName)}</div>
            <div class="result-answer-sub">📜 ${fr ? 'Titre Original :' : 'Original Title:'} <strong>${escapeHtml(t.name)}</strong></div>
            <div class="result-answer-sub">⚓ ${fr ? 'Origine :' : 'Source:'} <span>${escapeHtml(sourceText)}</span></div>
            ${(t.requires && t.requires !== 'n/a') ? `<div class="result-answer-sub" style="color: #cbd5e1; font-size: 0.8rem;">🗝️ ${fr ? 'Requis :' : 'Requires:'} ${escapeHtml(t.requires)}</div>` : ''}
          </div>
        </div>
      </div>

      <!-- Statistiques du Joueur -->
      <div class="result-stats">
        <div class="result-stat">
          <div class="result-stat-val">${state.guesses.length}</div>
          <div class="result-stat-label">${state.guesses.length > 1 ? (fr ? 'Tentatives' : 'Attempts') : (fr ? 'Tentative' : 'Attempt')}</div>
        </div>
        <div class="result-stat">
          <div class="result-stat-val">${stats.currentStreak}</div>
          <div class="result-stat-label">${fr ? 'Série' : 'Streak'}</div>
        </div>
        <div class="result-stat">
          <div class="result-stat-val">${stats.maxStreak || stats.currentStreak}</div>
          <div class="result-stat-label">${fr ? 'Record' : 'Best'}</div>
        </div>
        <div class="result-stat">
          <div class="result-stat-val">${stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : (state.won ? 100 : 0)}%</div>
          <div class="result-stat-label">${fr ? 'Victoires' : 'Win Rate'}</div>
        </div>
      </div>

      <!-- Enchainement séquentiel LoLdle -->
      ${nextModeHtml}

      <!-- Grille de résultat -->
      <div class="result-share-grid" aria-label="${fr ? 'Résultat à copier' : 'Result to copy'}">${shareGrid}</div>

      <!-- Compte à rebours minuit & communauté -->
      <div class="result-community-card">
        <div class="result-community-solvers">
          <span class="live-pulse" aria-hidden="true"></span>
          <span><strong id="modal-solvers-count">${countVal.toLocaleString(fr ? 'fr-FR' : 'en-US')}</strong> ${fr ? 'pirates ont trouvé' : 'pirates found it'}</span>
        </div>
        <div class="result-reset-timer">
          <span>${fr ? 'Reset dans :' : 'Reset in:'}</span>
          <span class="next-countdown-val countdown-glow result-reset-val">--:--:--</span>
          <span class="result-reset-tz">(${fr ? 'Minuit UTC+2' : 'Midnight UTC+2'})</span>
        </div>
      </div>

      <!-- Carte Profil Pirate & Classement -->
      ${typeof getResultPirateCardHtml === 'function' ? getResultPirateCardHtml(fr, 'modal') : ''}

      <!-- Actions : Rejouer 20s, Copier résultat, Continuer -->
      <div class="result-actions" style="flex-wrap: wrap; gap: 0.6rem;">
        <button class="result-btn" id="btn-modal-replay-audio" style="background: linear-gradient(135deg, #1b384f, #102434); border-color: var(--sot-gold-dim, #8b733e); flex: 1 1 100%; justify-content: center;">
          ${fr ? "Rejouer l'extrait complet (20s)" : 'Replay full clip (20s)'}
        </button>
        <button class="result-btn result-btn-share" id="btn-modal-share" style="flex: 1 1 auto; justify-content: center;">
          ${fr ? 'Copier résultat' : 'Copy result'}
        </button>
        <button class="result-btn result-btn-retry" id="close-overlay-btn" style="flex: 1 1 auto; justify-content: center;">
          ${fr ? 'Continuer' : 'Continue'}
        </button>
      </div>
    `;

    DOM.modalOverlay.classList.add('visible');
    DOM.modalOverlay.classList.add('active');
    DOM.modalOverlay.setAttribute('aria-hidden', 'false');
    DOM.modalOverlay.style.display = 'flex';
    updateCountdown();
    if (typeof updateLoldleModesBar === 'function') updateLoldleModesBar();

    if (typeof setupResultPirateCard === 'function') {
      setupResultPirateCard(stats, 'modal');
    }

    const closeBtn = document.getElementById('modal-corner-close');
    const contBtn = document.getElementById('close-overlay-btn');
    const replayBtn = document.getElementById('btn-modal-replay-audio');
    const shareBtn = document.getElementById('btn-modal-share');

    if (closeBtn) closeBtn.onclick = closeResultModal;
    if (contBtn) contBtn.onclick = closeResultModal;

    if (replayBtn) {
      replayBtn.onclick = () => {
        closeResultModal();
        toggleAudioPlayback();
      };
    }

    if (shareBtn) {
      shareBtn.onclick = () => {
        shareResult();
      };
    }

    DOM.modalOverlay.onclick = (e) => {
      if (e.target === DOM.modalOverlay) closeResultModal();
    };
  }
  window.showResultModal = showResultModal;

  function closeResultModal() {
    if (DOM.modalOverlay) {
      DOM.modalOverlay.classList.remove('visible');
      DOM.modalOverlay.classList.remove('active');
      DOM.modalOverlay.setAttribute('aria-hidden', 'true');
      DOM.modalOverlay.style.display = 'none';
    }
  }

  function shareResult() {
    const fr = isFrench();
    const today = getTodayString();
    const triesCount = state.won ? state.guesses.length : 'X';

    const SQ_GREEN = String.fromCodePoint(0x1F7E9);
    const SQ_RED   = String.fromCodePoint(0x1F7E5);
    const SQ_BLK   = String.fromCodePoint(0x2B1B);
    const SQ_WHT   = String.fromCodePoint(0x2B1C);

    let grid = '';
    state.guesses.forEach(g => {
      if (g.correct) grid += SQ_GREEN;
      else if (g.skipped) grid += SQ_BLK;
      else grid += SQ_RED;
    });
    for (let i = state.guesses.length; i < 5; i++) {
      grid += SQ_WHT;
    }

    const textToCopy = `Sotdle Shanty #${today} (${triesCount}/5)\n\n${grid.trim()}\nhttps://sotdle.com/shanty.html`;

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast(fr ? "Résultat copié dans le presse-papiers !" : "Result copied to clipboard!");
      }).catch(() => {
        showToast(fr ? "Erreur lors de la copie." : "Error copying to clipboard.");
      });
    } else {
      showToast(textToCopy);
    }
  }

  async function notifySupabaseSolver() {
    try {
      const today = getTodayString();
      const rankKey = `sotdle_shanty_rank_${today}`;
      if (typeof window.recordModeSolverWin === 'function') {
        window.recordModeSolverWin('shanty');
      }
      let myRank = parseInt(localStorage.getItem(rankKey) || '0', 10);
      if (!myRank) {
        let count = (typeof window.getModeSolversCount === 'function') ? window.getModeSolversCount('shanty') : 1;
        myRank = count || 1;
        try {
          localStorage.setItem(rankKey, String(myRank));
        } catch (e) {}
      }
      return myRank;
    } catch (e) {}
  }

  // ============================================================
  // PERSISTANCE LOCALE & DATE
  // ============================================================
  function saveLocalGameState() {
    try {
      const key = `${STORAGE_PREFIX}${getTodayString()}`;
      const toSave = {
        currentAttempt: state.currentAttempt,
        unlockedTry: state.unlockedTry,
        unlockedDuration: state.unlockedDuration,
        guesses: state.guesses,
        gameOver: state.gameOver,
        won: state.won
      };
      localStorage.setItem(key, JSON.stringify(toSave));
    } catch (e) {}
  }

  function loadLocalGameState() {
    try {
      const key = `${STORAGE_PREFIX}${getTodayString()}`;
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return null;
  }

  function updatePageTitle() {
    const isFr = isFrench();
    document.title = isFr
      ? "Sotdle — Mode Shanty (Musique Sea of Thieves)"
      : "Sotdle — Shanty Mode (Sea of Thieves Music)";
  }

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

  function initHeaderMeta() {
    updatePageTitle();
    const isFr = isFrench();
    const utc2 = new Date(Date.now() + 2 * 3600000);
    const options = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
    const dateStr = utc2.toLocaleDateString(isFr ? 'fr-FR' : 'en-US', options);

    if (DOM.dateDisplay) {
      DOM.dateDisplay.textContent = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);
    }

    const num = typeof getSotdleNumber === 'function' ? getSotdleNumber(0) : 1;
    if (DOM.editionTag) {
      DOM.editionTag.textContent = `#${num}`;
    }

    if (DOM.solversCount) {
      const today = getTodayString();
      let localCount = 0;
      if (typeof window.getModeSolversCount === 'function') {
        localCount = window.getModeSolversCount('shanty');
      } else {
        localCount = parseInt(localStorage.getItem(`sotdle_solvers_shanty_${today}`) || '0', 10);
      }
      DOM.solversCount.textContent = (localCount > 0 ? localCount : (state.won ? 1 : 0)).toLocaleString(isFr ? 'fr-FR' : 'en-US');
    }
  }

  // ============================================================
  // INITIALISATION DU JEU
  // ============================================================
  function startSession() {
    // 1. Initialisation par defaut locale deterministe
    if (typeof getDailyShanty === 'function') {
      state.target = getDailyShanty(0);
    } else if (state.shantiesList.length > 0) {
      state.target = state.shantiesList[0];
    }

    // 2. Restauration de la sauvegarde du jour
    const saved = loadLocalGameState();
    if (saved) {
      state.currentAttempt = saved.currentAttempt || 1;
      state.unlockedTry = saved.unlockedTry || 1;
      state.unlockedDuration = saved.unlockedDuration || DURATIONS[state.unlockedTry - 1];
      state.guesses = saved.guesses || [];
      state.gameOver = Boolean(saved.gameOver);
      state.won = Boolean(saved.won);

      if (state.guesses && state.guesses.length > 0 && typeof window.recordGameStarted === 'function') {
        window.recordGameStarted('shanty');
      }
      if (state.gameOver && typeof window.recordGameFinished === 'function') {
        window.recordGameFinished('shanty', state.won);
      }
    } else {
      state.currentAttempt = 1;
      state.unlockedTry = 1;
      state.unlockedDuration = 1;
      state.guesses = [];
      state.gameOver = false;
      state.won = false;
    }

    loadCurrentAudioSegment();
    renderAttemptsSlots();
    updateUI();

    if (state.gameOver) {
      if (DOM.guessBtn) DOM.guessBtn.disabled = true;
      if (DOM.skipBtn) DOM.skipBtn.disabled = true;
      if (DOM.searchInput) DOM.searchInput.disabled = true;
    }

    // 3. Tentative de synchronisation transparente avec le Backend (optionnel)
    fetch('/api/shanty/start', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mode: 'daily' })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.session_token) {
          state.isBackendMode = true;
          state.sessionToken = data.session_token;
        }
      })
      .catch(() => {
        state.isBackendMode = false;
      });
  }

  function showToast(msg) {
    if (!DOM.toast) return;
    DOM.toast.textContent = msg;
    DOM.toast.classList.add('visible');
    DOM.toast.setAttribute('aria-hidden', 'false');
    setTimeout(() => {
      DOM.toast.classList.remove('visible');
      DOM.toast.setAttribute('aria-hidden', 'true');
    }, 2800);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ============================================================
  // ATTACHEMENT DES EVENEMENTS
  // ============================================================
  function bindEvents() {
    if (DOM.playBtn) {
      DOM.playBtn.addEventListener('click', toggleAudioPlayback);
    }

    if (DOM.volumeSlider) {
      DOM.volumeSlider.addEventListener('input', e => {
        setVolume(e.target.value);
      });
      DOM.volumeSlider.addEventListener('change', e => {
        setVolume(e.target.value);
      });
    }

    if (DOM.volumeBtn) {
      DOM.volumeBtn.addEventListener('click', toggleMute);
    }

    if (DOM.waveformWrap) {
      DOM.waveformWrap.addEventListener('click', e => {
        const rect = DOM.waveformWrap.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, clickX / rect.width));
        seekAudioFromPercent(pct);
      });
    }

    if (DOM.timelineTrack) {
      DOM.timelineTrack.addEventListener('click', e => {
        const rect = DOM.timelineTrack.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const pct = Math.max(0, Math.min(1, clickX / rect.width));
        seekAudioFromPercent(pct);
      });
    }

    if (DOM.searchInput) {
      DOM.searchInput.addEventListener('input', onSearchInput);
      DOM.searchInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          submitGuess();
        } else if (e.key === 'Escape') {
          closeDropdown();
        }
      });
    }

    if (DOM.guessBtn) {
      DOM.guessBtn.addEventListener('click', submitGuess);
    }

    if (DOM.skipBtn) {
      DOM.skipBtn.addEventListener('click', skipAttempt);
    }

    if (DOM.shareBtn) {
      DOM.shareBtn.addEventListener('click', shareResult);
    }

    if (DOM.closeModalBtn) {
      DOM.closeModalBtn.addEventListener('click', closeResultModal);
    }

    if (DOM.modalReplayBtn) {
      DOM.modalReplayBtn.addEventListener('click', () => {
        closeResultModal();
        toggleAudioPlayback();
      });
    }

    if (DOM.reopenBtn) {
      DOM.reopenBtn.addEventListener('click', showResultModal);
    }

    document.addEventListener('click', e => {
      if (!e.target.closest('.shanty-input-wrapper')) {
        closeDropdown();
      }
    });

    window.addEventListener('resize', () => {
      drawWaveform();
    });

    window.addEventListener('languagechange', () => {
      initHeaderMeta();
      renderAttemptsSlots();
      updateUI();
      updateCountdown();
      if (DOM.modalOverlay && DOM.modalOverlay.classList.contains('active')) {
        showResultModal();
      }
    });
  }

  // Demarrage
  document.addEventListener('DOMContentLoaded', () => {
    cacheDOMElements();
    setupAudioElement();
    initWaveform();
    loadShantiesList();
    initHeaderMeta();
    bindEvents();
    startSession();
    updateCountdown();
    setInterval(updateCountdown, 1000);
  });

})();

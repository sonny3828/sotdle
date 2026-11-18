/**
 * SOTDLE - Statistiques Globales Anonymes & Suivi des Defis
 * Gestion purement anonyme des compteurs par mode de jeu et de l'etat des defis.
 * Strictement aucun emoji dans ce fichier.
 */

(function (root) {
  'use strict';

  var MODES = ['classic', 'silhouette', 'sails', 'shanty'];
  var STORAGE_KEY_STATS = 'sotdle_daily_global_stats_v2';

  /**
   * Date du jour basee sur le fuseau de Paris / Europe (UTC+2).
   */
  function getTodayString() {
    var d = new Date(Date.now() + 2 * 3600000);
    var y = d.getUTCFullYear();
    var m = String(d.getUTCMonth() + 1).padStart(2, '0');
    var day = String(d.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  /**
   * Recupere les statistiques locales du jour.
   */
  function getStoredStats() {
    var today = getTodayString();
    var stats = {
      date: today,
      classic: { played: 0, won: 0 },
      silhouette: { played: 0, won: 0 },
      sails: { played: 0, won: 0 },
      shanty: { played: 0, won: 0 }
    };

    try {
      var raw = localStorage.getItem(STORAGE_KEY_STATS);
      if (raw) {
        var parsed = JSON.parse(raw);
        if (parsed && parsed.date === today) {
          MODES.forEach(function (m) {
            if (parsed[m]) {
              stats[m].played = Math.max(0, parseInt(parsed[m].played || parsed[m].games_played || parsed[m].games_today || 0, 10));
              stats[m].won = Math.max(0, parseInt(parsed[m].won || parsed[m].games_won || parsed[m].total_completed || 0, 10));
            }
          });
        }
      }
    } catch (e) {}

    // Auto-synchronisation avec l'etat reels des parties locales du joueur
    MODES.forEach(function (m) {
      var startedKey = 'sotdle_started_' + m + '_' + today;
      var wonKey = 'sotdle_won_' + m + '_' + today;
      var finishedKey = 'sotdle_finished_' + m + '_' + today;

      if (localStorage.getItem(startedKey) === 'true' && stats[m].played === 0) {
        stats[m].played = 1;
      }
      if (localStorage.getItem(wonKey) === 'true') {
        if (stats[m].played === 0) stats[m].played = 1;
        if (stats[m].won === 0) stats[m].won = 1;
      }
    });

    return stats;
  }

  function saveStoredStats(stats) {
    try {
      localStorage.setItem(STORAGE_KEY_STATS, JSON.stringify(stats));
    } catch (e) {}
  }

  /**
   * Helper pour parser en toute sécurité un objet JSON stocké.
   */
  function safeParseJSON(str) {
    if (!str) return null;
    try {
      return JSON.parse(str);
    } catch (e) {
      return null;
    }
  }

  /**
   * Teste si un état de jeu indique qu'une partie est terminée (gagnée ou perdue).
   */
  function isStateFinished(obj) {
    return Boolean(obj && (obj.gameOver === true || obj.won === true));
  }

  /**
   * Enregistre le debut d'une partie dans un mode de jeu donne.
   * Incremente le compteur de parties jouees aujourd'hui.
   */
  function recordGameStarted(mode, diff) {
    if (!mode || MODES.indexOf(mode) === -1) return;
    var today = getTodayString();
    var startKey = 'sotdle_started_' + mode + '_' + today;

    if (diff) {
      var diffStartKey = 'sotdle_started_' + mode + '_' + diff + '_' + today;
      try { localStorage.setItem(diffStartKey, 'true'); } catch (e) {}
    }

    if (localStorage.getItem(startKey) === 'true') {
      return;
    }

    try {
      localStorage.setItem(startKey, 'true');
    } catch (e) {}

    var stats = getStoredStats();
    stats[mode].played = (stats[mode].played || 0) + 1;
    saveStoredStats(stats);
    updateIndexUI();

    // Notification anonyme au serveur local / API
    try {
      fetch('/api/stats/game-started', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: mode, date: today })
      }).catch(function () {});
    } catch (e) {}
  }

  /**
   * Enregistre la fin d'une partie (victoire ou defaite).
   * Si victoire, incremente le compteur de parties gagnees et le compteur de solvers independant.
   * Pour Silhouette et Voiles, le mode n'est considéré globalement complété QUE si le Mode Normal ET le Mode Difficile sont finis.
   */
  function recordGameFinished(mode, won, diff) {
    if (!mode || MODES.indexOf(mode) === -1) return;
    var today = getTodayString();
    var finishKey = 'sotdle_finished_' + mode + '_' + today;
    var wonKey = 'sotdle_won_' + mode + '_' + today;
    var startKey = 'sotdle_started_' + mode + '_' + today;
    var isWin = Boolean(won);

    if (diff) {
      var diffFinishKey = 'sotdle_finished_' + mode + '_' + diff + '_' + today;
      var diffWonKey = 'sotdle_won_' + mode + '_' + diff + '_' + today;
      try {
        localStorage.setItem(diffFinishKey, 'true');
        if (isWin) localStorage.setItem(diffWonKey, 'true');
      } catch (e) {}
    }

    // Gestion de l'état terminé global pour ce mode
    if (mode === 'silhouette' || mode === 'sails') {
      var allSubModesDone = isModeFinishedToday(mode);
      if (allSubModesDone) {
        try { localStorage.setItem(finishKey, 'true'); } catch (e) {}
      } else {
        try { localStorage.removeItem(finishKey); } catch (e) {}
      }
    } else {
      try {
        localStorage.setItem(finishKey, 'true');
      } catch (e) {}
    }

    var stats = getStoredStats();

    // S'assurer que la partie a bien ete comptee comme commencee
    if (localStorage.getItem(startKey) !== 'true') {
      try { localStorage.setItem(startKey, 'true'); } catch (e) {}
      stats[mode].played = (stats[mode].played || 0) + 1;
    }

    if (isWin && localStorage.getItem(wonKey) !== 'true') {
      try { localStorage.setItem(wonKey, 'true'); } catch (e) {}
      stats[mode].won = (stats[mode].won || 0) + 1;
      recordModeSolverWin(mode, diff);
    }

    saveStoredStats(stats);
    updateIndexUI();

    // Envoi serveur
    try {
      fetch('/api/stats/game-ended', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: mode, won: isWin, date: today })
      }).catch(function () {});
    } catch (e) {}
  }

  /**
   * Gestion autonome et independante du compteur "solvers" pour chaque mode.
   */
  function getModeSolversKey(mode) {
    var today = getTodayString();
    return 'sotdle_solvers_' + mode + '_' + today;
  }

  function getModeSolversCount(mode) {
    var key = getModeSolversKey(mode);
    var val = parseInt(localStorage.getItem(key) || '0', 10);
    var wonKey = 'sotdle_won_' + mode + '_' + getTodayString();
    if (val <= 0 && localStorage.getItem(wonKey) === 'true') {
      val = 1;
      try { localStorage.setItem(key, '1'); } catch (e) {}
    }
    return val;
  }

  function recordModeSolverWin(mode, diff) {
    var today = getTodayString();
    var countKey = diff ? ('sotdle_solver_counted_' + mode + '_' + diff + '_' + today) : ('sotdle_solver_counted_' + mode + '_' + today);
    var key = getModeSolversKey(mode);
    var cur = getModeSolversCount(mode);

    // Si deja comptabilise pour ce joueur aujourd'hui, ne pas re-incrementer
    if (localStorage.getItem(countKey) === 'true') {
      updateModeSolversUI(mode, cur);
      return cur;
    }

    try {
      localStorage.setItem(countKey, 'true');
    } catch (e) {}

    var nextVal = Math.max(cur + 1, 1);
    try {
      localStorage.setItem(key, String(nextVal));
    } catch (e) {}
    updateModeSolversUI(mode, nextVal);
    return nextVal;
  }

  function updateModeSolversUI(mode, count) {
    if (typeof count === 'undefined') {
      count = getModeSolversCount(mode);
    }
    var formatted = Number(count || 0).toLocaleString('fr-FR');
    var badge = document.getElementById('solvers-count');
    if (badge) badge.textContent = formatted;
    var modalEl = document.getElementById('modal-solvers-count');
    if (modalEl) modalEl.textContent = formatted;
  }

  /**
   * Verifie si un mode de jeu est termine pour aujourd'hui (victoire ou defaite).
   * Regle absolue : Silhouette et Voiles comportent 2 defis (Normal & Difficile).
   * Ils ne sont marques termines QUE si Normal ET Difficile ont tous les deux ete resolus ou termines.
   */
  function isModeFinishedToday(mode) {
    var today = getTodayString();

    try {
      if (mode === 'classic') {
        if (localStorage.getItem('sotdle_finished_classic_' + today) === 'true') return true;
        if (localStorage.getItem('sotdle_won_' + today) === 'true') return true;
        var cState = safeParseJSON(localStorage.getItem('sotdle_classic'));
        if (cState && (cState.date === today || !cState.date) && isStateFinished(cState)) return true;
        var cDaily = safeParseJSON(localStorage.getItem('sotdle_daily_' + today));
        if (isStateFinished(cDaily)) return true;
        return false;
      }

      if (mode === 'shanty') {
        if (localStorage.getItem('sotdle_finished_shanty_' + today) === 'true') return true;
        if (localStorage.getItem('sotdle_won_shanty_' + today) === 'true') return true;
        var shData = safeParseJSON(localStorage.getItem('sotdle_shanty_game_' + today));
        if (isStateFinished(shData)) return true;
        return false;
      }

      if (mode === 'silhouette') {
        // Mode Silhouette : Normal ET Difficile doivent etre termines
        var sNorm = safeParseJSON(localStorage.getItem('sotdle_silhouette_normal_' + today));
        var sLeg = safeParseJSON(localStorage.getItem('sotdle_silhouette_game_' + today));
        var normDone = isStateFinished(sNorm) ||
                       (sLeg && (sLeg.difficulty === 'normal' || sLeg.difficulty === 'easy' || !sLeg.difficulty) && isStateFinished(sLeg)) ||
                       localStorage.getItem('sotdle_finished_silhouette_normal_' + today) === 'true' ||
                       localStorage.getItem('sotdle_won_silhouette_normal_' + today) === 'true';

        var sHard = safeParseJSON(localStorage.getItem('sotdle_silhouette_hard_' + today));
        var hardDone = isStateFinished(sHard) ||
                       (sLeg && sLeg.difficulty === 'hard' && isStateFinished(sLeg)) ||
                       localStorage.getItem('sotdle_finished_silhouette_hard_' + today) === 'true' ||
                       localStorage.getItem('sotdle_won_silhouette_hard_' + today) === 'true';

        if (!normDone || !hardDone) {
          try { localStorage.removeItem('sotdle_finished_silhouette_' + today); } catch (e) {}
          return false;
        }
        return true;
      }

      if (mode === 'sails') {
        // Mode Voiles : Normal ET Difficile doivent etre termines (victoire ou defaite)
        var saLeg = safeParseJSON(localStorage.getItem('sotdle_sails_game_' + today));
        var saNorm = safeParseJSON(localStorage.getItem('sotdle_sails_game_normal_' + today));
        var saNormDone = isStateFinished(saNorm) ||
                         (saLeg && isStateFinished(saLeg)) ||
                         localStorage.getItem('sotdle_finished_sails_normal_' + today) === 'true' ||
                         localStorage.getItem('sotdle_won_sails_normal_' + today) === 'true';

        var saHard = safeParseJSON(localStorage.getItem('sotdle_sails_game_hard_' + today));
        var saHardDone = isStateFinished(saHard) ||
                         localStorage.getItem('sotdle_finished_sails_hard_' + today) === 'true' ||
                         localStorage.getItem('sotdle_won_sails_hard_' + today) === 'true';

        if (!saNormDone || !saHardDone) {
          try { localStorage.removeItem('sotdle_finished_sails_' + today); } catch (e) {}
          return false;
        }
        return true;
      }
    } catch (e) {}

    return false;
  }

  /**
   * Verifie si les 4 modes de jeu du jour sont termines.
   */
  function areAllModesFinishedToday() {
    return MODES.every(function (m) {
      return isModeFinishedToday(m);
    });
  }

  /**
   * Met a jour l'affichage sur la page d'accueil (index.html).
   */
  function updateIndexUI() {
    var stats = getStoredStats();

    MODES.forEach(function (m) {
      var playedEl = document.getElementById('stat-' + m + '-played');
      var wonEl = document.getElementById('stat-' + m + '-won');

      // Compatibilite retroactive avec anciens identifiants
      var todayEl = document.getElementById('stat-' + m + '-today');
      var totalEl = document.getElementById('stat-' + m + '-total');

      var pVal = stats[m] ? stats[m].played : 0;
      var wVal = stats[m] ? stats[m].won : 0;

      if (playedEl) playedEl.textContent = pVal.toLocaleString('fr-FR');
      if (wonEl) wonEl.textContent = wVal.toLocaleString('fr-FR');
      if (todayEl) todayEl.textContent = pVal.toLocaleString('fr-FR');
      if (totalEl) totalEl.textContent = wVal.toLocaleString('fr-FR');
    });

    // Mise a jour du badge des defis quotidiens
    var badge = document.getElementById('hero-badge');
    var badgeText = document.getElementById('hero-badge-text');

    if (badge) {
      var allDone = areAllModesFinishedToday();
      var isEn = (typeof root.getLanguage === 'function' && root.getLanguage() === 'en') ||
                 (document.documentElement.lang === 'en');
      if (allDone) {
        badge.classList.add('all-finished');
        if (badgeText) {
          badgeText.setAttribute('data-i18n', 'hero_badge_all_done');
          badgeText.textContent = isEn ? 'ALL DAILY CHALLENGES COMPLETED' : 'TOUS LES DEFIS DU JOUR SONT TERMINES';
        }
      } else {
        badge.classList.remove('all-finished');
        if (badgeText) {
          badgeText.setAttribute('data-i18n', 'hero_badge');
          badgeText.textContent = isEn ? 'DAILY CHALLENGES AVAILABLE' : 'DEFIS QUOTIDIENS DISPONIBLES';
        }
      }
    }
  }

  /**
   * Recupere les statistiques globales depuis l'API backend si joignable.
   */
  function fetchGlobalStats() {
    // 1. Affichage immediat base sur le stockage local
    updateIndexUI();

    // 2. Interrogation de l'API Flask / serveur local
    fetch('/api/stats', {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Status ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (data && data.stats) {
          var local = getStoredStats();
          MODES.forEach(function (m) {
            if (data.stats[m]) {
              var sPlayed = parseInt(data.stats[m].games_played || data.stats[m].games_today || 0, 10);
              var sWon = parseInt(data.stats[m].games_won || data.stats[m].total_completed || 0, 10);
              local[m].played = Math.max(local[m].played, sPlayed);
              local[m].won = Math.max(local[m].won, sWon);
            }
          });
          saveStoredStats(local);
          updateIndexUI();
        }
      })
      .catch(function () {
        // En cas d'indisponibilite du serveur API, le stockage local est actif
      });
  }

  // Exportation dans l'espace global
  root.getTodayString = root.getTodayString || getTodayString;
  root.recordGameStarted = recordGameStarted;
  root.recordGameFinished = recordGameFinished;
  root.recordAnonymousGameEnd = function (mode, won) {
    recordGameFinished(mode, won);
  };
  root.getModeSolversCount = getModeSolversCount;
  root.recordModeSolverWin = recordModeSolverWin;
  root.updateModeSolversUI = updateModeSolversUI;
  root.isModeFinishedToday = isModeFinishedToday;
  root.areAllModesFinishedToday = areAllModesFinishedToday;
  root.updateIndexUI = updateIndexUI;
  root.fetchGlobalStats = fetchGlobalStats;

  window.addEventListener('languagechange', function () {
    updateIndexUI();
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fetchGlobalStats);
  } else {
    fetchGlobalStats();
  }

})(typeof window !== 'undefined' ? window : this);

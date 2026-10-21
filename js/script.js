/* ============================================================
   SOTDLE — Sea of Thieves Fan Game
   script.js — Interactivity & Animations
   ============================================================ */

'use strict';

/**
 * Neutralise les balises et caractères spéciaux HTML pour contrer les failles XSS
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
if (typeof window !== 'undefined' && !window.escapeHtml) {
  window.escapeHtml = escapeHtml;
}

// ==========================================================
// NAVBAR — scroll behaviour
// ==========================================================
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  const hamburgerBtn = document.getElementById('hamburger-btn');
  const mobileNav = document.getElementById('mobile-nav');

  // Scroll shadow
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  // Hamburger toggle
  if (hamburgerBtn && mobileNav) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = mobileNav.classList.toggle('open');
      hamburgerBtn.setAttribute('aria-expanded', String(isOpen));
      mobileNav.setAttribute('aria-hidden', String(!isOpen));
    });

    // Close mobile nav on link click
    mobileNav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileNav.classList.remove('open');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
      });
    });
  }
})();

// ==========================================================
// OCEAN CANVAS — animated wave background
// ==========================================================
(function initOcean() {
  const canvas = document.getElementById('ocean-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width, height, animId;
  let time = 0;

  function resize() {
    width = canvas.width = canvas.offsetWidth;
    height = canvas.height = canvas.offsetHeight;
  }

  // Wave layers configuration
  const waves = [
    { amplitude: 18, frequency: 0.008, speed: 0.012, yOffset: 0.55, opacity: 0.18, color: '#00d2df' },
    { amplitude: 12, frequency: 0.012, speed: 0.018, yOffset: 0.60, opacity: 0.12, color: '#00a8b5' },
    { amplitude: 22, frequency: 0.006, speed: 0.008, yOffset: 0.65, opacity: 0.08, color: '#172338' },
    { amplitude: 8,  frequency: 0.018, speed: 0.025, yOffset: 0.58, opacity: 0.10, color: '#00d2df' },
  ];

  function drawBackground() {
    // Sky gradient
    const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.6);
    skyGrad.addColorStop(0, '#070e19');
    skyGrad.addColorStop(0.4, '#0b131f');
    skyGrad.addColorStop(1, '#101a2e');
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, width, height);

    // Stars
    drawStars();

    // Ship silhouette
    drawShip();

    // Ocean gradient below waves
    const oceanGrad = ctx.createLinearGradient(0, height * 0.55, 0, height);
    oceanGrad.addColorStop(0, 'rgba(0, 80, 100, 0.25)');
    oceanGrad.addColorStop(1, 'rgba(7, 14, 25, 0.9)');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, height * 0.55, width, height * 0.45);
  }

  // Static star positions (computed once)
  const stars = Array.from({ length: 80 }, () => ({
    x: Math.random(),
    y: Math.random() * 0.5,
    r: Math.random() * 1.2 + 0.3,
    alpha: Math.random() * 0.6 + 0.2,
    twinkleOffset: Math.random() * Math.PI * 2,
  }));

  function drawStars() {
    stars.forEach(s => {
      const twinkle = 0.5 + 0.5 * Math.sin(time * 0.8 + s.twinkleOffset);
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(200, 213, 232, ${s.alpha * twinkle})`;
      ctx.fill();
    });
  }

  function drawShip() {
    const x = width * 0.72;
    const y = height * 0.48;
    const scale = Math.min(width, height) * 0.0008;
    const bob = Math.sin(time * 0.3) * 3;

    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(scale, scale);
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = '#172338';

    // Hull
    ctx.beginPath();
    ctx.moveTo(-120, 0);
    ctx.quadraticCurveTo(-140, 80, -100, 120);
    ctx.lineTo(100, 120);
    ctx.quadraticCurveTo(140, 80, 120, 0);
    ctx.closePath();
    ctx.fill();

    // Mast
    ctx.fillRect(-6, -220, 12, 220);

    // Main sail
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.lineTo(90, -120);
    ctx.lineTo(0, -40);
    ctx.closePath();
    ctx.fill();

    // Front sail
    ctx.beginPath();
    ctx.moveTo(0, -210);
    ctx.lineTo(-80, -120);
    ctx.lineTo(0, -40);
    ctx.closePath();
    ctx.globalAlpha = 0.07;
    ctx.fill();

    ctx.restore();
  }

  function drawWave(wave) {
    ctx.beginPath();
    ctx.moveTo(0, height);

    for (let x = 0; x <= width; x += 3) {
      const y = height * wave.yOffset
        + Math.sin(x * wave.frequency + time * wave.speed) * wave.amplitude
        + Math.sin(x * wave.frequency * 1.7 + time * wave.speed * 0.6) * (wave.amplitude * 0.4);
      ctx.lineTo(x, y);
    }

    ctx.lineTo(width, height);
    ctx.closePath();

    const grad = ctx.createLinearGradient(0, height * wave.yOffset, 0, height);
    grad.addColorStop(0, wave.color + Math.round(wave.opacity * 255).toString(16).padStart(2, '0'));
    grad.addColorStop(1, 'transparent');
    ctx.fillStyle = grad;
    ctx.fill();
  }

  function drawMoon() {
    const mx = width * 0.15;
    const my = height * 0.12;
    const r = Math.min(width, height) * 0.04;

    // Glow
    const moonGlow = ctx.createRadialGradient(mx, my, 0, mx, my, r * 4);
    moonGlow.addColorStop(0, 'rgba(212, 175, 55, 0.12)');
    moonGlow.addColorStop(1, 'transparent');
    ctx.fillStyle = moonGlow;
    ctx.fillRect(mx - r * 4, my - r * 4, r * 8, r * 8);

    // Moon disc
    const moonGrad = ctx.createRadialGradient(mx - r * 0.2, my - r * 0.2, 0, mx, my, r);
    moonGrad.addColorStop(0, 'rgba(245, 235, 180, 0.25)');
    moonGrad.addColorStop(1, 'rgba(212, 175, 55, 0.08)');
    ctx.beginPath();
    ctx.arc(mx, my, r, 0, Math.PI * 2);
    ctx.fillStyle = moonGrad;
    ctx.fill();
  }

  function animate() {
    time += 1;
    ctx.clearRect(0, 0, width, height);
    drawBackground();
    drawMoon();
    waves.forEach(drawWave);
    animId = requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  animate();
})();

// ==========================================================
// FLOATING PARTICLES
// ==========================================================
(function initParticles() {
  const container = document.getElementById('particles-container');
  if (!container) return;

  const count = 20;

  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';

    const size = Math.random() * 3 + 1;
    const left = Math.random() * 100;
    const delay = Math.random() * 10;
    const duration = 8 + Math.random() * 12;

    // Alternate gold and teal particles
    const isGold = Math.random() > 0.4;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${left}%;
      bottom: 0;
      background: ${isGold ? '#d4af37' : '#00d2df'};
      box-shadow: 0 0 ${size * 2}px ${isGold ? '#d4af37' : '#00d2df'};
      animation-delay: ${delay}s;
      animation-duration: ${duration}s;
    `;

    container.appendChild(p);
  }
})();

// ==========================================================
// STATISTIQUES RÉELLES DU JOUEUR & COMPTEURS AUTHENTIQUES
// ==========================================================
(function initRealStats() {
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

  function getStorage(key) {
    try {
      const val = localStorage.getItem(key);
      if (val !== null) return val;
    } catch (e) {}
    return getCookie(key);
  }

  function getPlayerStats() {
    try {
      const raw = getStorage('sotdle_player_stats');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { played: 0, wins: 0, currentStreak: 0, maxStreak: 0 };
  }

  const stats = getPlayerStats();

  // Animation fluide de décompte pour les statistiques mondiales
  function animateValue(element, target, duration = 900) {
    if (!element) return;
    const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;
    const startTime = performance.now();
    const startVal = 0;

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Easing out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(startVal + (target - startVal) * ease);
      element.textContent = current.toLocaleString(isFr ? 'fr-FR' : 'en-US');
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        element.textContent = target.toLocaleString(isFr ? 'fr-FR' : 'en-US');
      }
    }
    requestAnimationFrame(step);
  }

  // Éléments des statistiques globales sur la page d'accueil
  const todayStatEl = document.getElementById('hero-stat-today');
  const totalStatEl = document.getElementById('hero-stat-total');
  const solversStatEl = document.getElementById('hero-stat-solvers');

  function renderGlobalStats(gStats) {
    if (!gStats) return;
    if (todayStatEl && typeof gStats.gamesToday === 'number') {
      animateValue(todayStatEl, gStats.gamesToday);
    }
    if (totalStatEl && typeof gStats.gamesTotal === 'number') {
      animateValue(totalStatEl, gStats.gamesTotal);
    }
    if (solversStatEl && typeof gStats.solversToday === 'number') {
      animateValue(solversStatEl, gStats.solversToday);
    }
  }

  if (typeof fetchSupabaseGlobalStats === 'function') {
    fetchSupabaseGlobalStats().then(gStats => {
      renderGlobalStats(gStats);
    }).catch(err => {
      console.warn('Erreur chargement stats globales:', err);
    });
  }

  window.addEventListener('sotdle_stats_updated', (e) => {
    if (e && e.detail) {
      if (todayStatEl && typeof e.detail.gamesToday === 'number') {
        animateValue(todayStatEl, e.detail.gamesToday, 400);
      }
      if (totalStatEl && typeof e.detail.gamesTotal === 'number') {
        animateValue(totalStatEl, e.detail.gamesTotal, 400);
      }
    }
  });

  // Mettre à jour la ligne "Vous" dans le classement
  const youRow = document.getElementById('lb-row-you');
  if (youRow) {
    const cells = youRow.querySelectorAll('[role="cell"]');
    if (cells.length >= 5) {
      cells[2].textContent = stats.played.toLocaleString('fr-FR');
      cells[3].textContent = stats.played > 0 ? `${Math.round((stats.wins / stats.played) * 100)}%` : '—';
      const score = (stats.wins || 0) * 100 + (stats.maxStreak || 0) * 50;
      cells[4].textContent = score.toLocaleString('fr-FR');
    }
  }

  // Récupérer le nombre réel de victoires aujourd'hui (Supabase en priorité, CountAPI en repli)
  function getTodayString() {
    const utc2 = new Date(Date.now() + 2 * 3600000);
    const y = utc2.getUTCFullYear();
    const m = String(utc2.getUTCMonth() + 1).padStart(2, '0');
    const d = String(utc2.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const homeBadge = document.getElementById('home-sotdle-number');
  if (homeBadge && typeof getSotdleNumber === 'function') {
    homeBadge.textContent = `• #${getSotdleNumber(0)}`;
  }

  const homeSolversEl = document.getElementById('home-solvers-count');
  if (homeSolversEl) {
    const key = `sotdle_v1_classic_${getTodayString()}`;
    const wonToday = getStorage(`sotdle_won_${getTodayString()}`) === 'true';

    const updateHomeBadge = (val) => {
      let finalVal = typeof val === 'number' ? val : 0;
      if (wonToday) finalVal = Math.max(finalVal, 1);
      homeSolversEl.textContent = finalVal.toLocaleString('fr-FR');
    };

    const fetchFallback = () => {
      fetch(`https://countapi.mileshilliard.com/api/v1/get/${encodeURIComponent(key)}`)
        .then(res => res.ok ? res.json() : { value: 0 })
        .then(data => updateHomeBadge(data.value))
        .catch(() => updateHomeBadge(parseInt(getStorage(key) || '0', 10)));
    };

    if (typeof fetchSupabaseDailySolvers === 'function') {
      fetchSupabaseDailySolvers(getTodayString()).then(sbVal => {
        if (typeof sbVal === 'number' && sbVal > 0) {
          updateHomeBadge(sbVal);
        } else {
          fetchFallback();
        }
      }).catch(fetchFallback);
    } else {
      fetchFallback();
    }
  }

  // ==========================================================
  // CLASSEMENT MULTIJOUEUR UNIFIÉ (PODIUM SYMÉTRIQUE, PARTIES, STREAK, AFFICHAGE CONTEXTUEL)
  // ==========================================================
  async function loadLeaderboardUI() {
    if (typeof fetchSupabaseLeaderboardData !== 'function') return;

    try {
      const data = await fetchSupabaseLeaderboardData();
      if (!data) return;

      const { top10, userContext, currentName, authUser } = data;
      const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

      // Détection de l'utilisateur courant
      const isCurrentUser = (p) => {
        if (!p) return false;
        if (p.is_you === true) return true;
        if (authUser && authUser.id && p.user_id && p.user_id === authUser.id) return true;
        if (currentName && p.pseudo && p.pseudo.trim().toLowerCase() === currentName.trim().toLowerCase()) return true;
        return false;
      };

      // Badges
      const getAuthBadge = (provider, player) => {
        let p = (provider || '').toLowerCase();

        // Résolution dynamique intelligente : si guest, compte, email ou vide, analyser l'avatar et indicateurs
        if (!p || p === 'guest' || p === 'compte' || p === 'email') {
          const av = (player?.avatar_url || '').toLowerCase();
          if (av.includes('googleusercontent.com') || av.includes('google')) {
            p = 'google';
          } else if (av.includes('discordapp.com') || av.includes('discord.com')) {
            p = 'discord';
          } else if (player?.is_verified || player?.user_id) {
            p = 'compte';
          }
        }

        if (p === 'discord') {
          return `<span class="auth-badge-pill auth-badge-discord" title="${isFr ? 'Compte Discord Vérifié' : 'Verified Discord Account'}">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.078.078 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
            Discord
          </span>`;
        }
        if (p === 'google') {
          return `<span class="auth-badge-pill auth-badge-google" title="${isFr ? 'Compte Google Vérifié' : 'Verified Google Account'}">
            <svg width="11" height="11" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            Google
          </span>`;
        }
        if (p === 'compte' || (player && (player.is_verified || player.user_id))) {
          return `<span class="auth-badge-pill auth-badge-verified" title="${isFr ? 'Compte Vérifié' : 'Verified Account'}">✓ ${isFr ? 'Vérifié' : 'Verified'}</span>`;
        }
        return `<span class="auth-badge-pill auth-badge-guest">${isFr ? 'Invité' : 'Guest'}</span>`;
      };

      const getAdminBadgeHtml = (p) => {
        if (p && (p.is_admin === true || p.user_id === '5bfbf445-5f28-4a07-8c2e-6868dd3196c6')) {
          return `<span class="badge-admin" title="${isFr ? 'Administrateur du site' : 'Site Administrator'}">ADMIN</span>`;
        }
        return '';
      };

      // 1. Mise à jour du Podium (Symétrie et dimensions uniformes)
      const updatePodiumSlot = (slotId, player, fallbackEmoji, rankLabel) => {
        const itemEl = document.querySelector(slotId);
        if (!itemEl) return;

        const nameEl = itemEl.querySelector('.podium-name');
        const avatarEl = itemEl.querySelector('.podium-avatar');
        const badgesEl = itemEl.querySelector('.podium-badges');
        const statsEl = itemEl.querySelector('.podium-stats');
        const rankEl = itemEl.querySelector('.podium-rank');

        // Nettoyer surbrillances précédentes
        itemEl.classList.remove('podium-item-you');
        const existingTag = itemEl.querySelector('.podium-you-tag');
        if (existingTag) existingTag.remove();

        if (player) {
          itemEl.classList.remove('podium-empty');
          const isUser = isCurrentUser(player);
          if (isUser) {
            itemEl.classList.add('podium-item-you');
            const tag = document.createElement('div');
            tag.className = 'podium-you-tag';
            tag.textContent = isFr ? "C'EST VOUS" : "THAT'S YOU";
            itemEl.appendChild(tag);
          }

          const safePseudo = (typeof escapeHtml === 'function') 
            ? escapeHtml(player.pseudo) 
            : (typeof window.escapeHtml === 'function' ? window.escapeHtml(player.pseudo) : String(player.pseudo || ''));

          if (nameEl) {
            nameEl.textContent = safePseudo;
            nameEl.setAttribute('title', safePseudo);
          }

          if (badgesEl) {
            badgesEl.innerHTML = `${getAdminBadgeHtml(player)} ${getAuthBadge(player.auth_provider, player)}`;
          }

          if (statsEl) {
            const partiesCount = (Number(player.parties) || 0).toLocaleString(isFr ? 'fr-FR' : 'en-US');
            const streakCount = Number(player.streak) || 0;
            statsEl.innerHTML = `
              <span class="podium-stat-pill podium-stat-played" title="${isFr ? 'Nombre total de parties jouées' : 'Total games played'}">
                ⚓ <strong>${partiesCount}</strong> ${isFr ? 'parties' : 'games'}
              </span>
              <span class="podium-stat-pill podium-stat-streak" title="${isFr ? 'Série de victoires en cours' : 'Current winning streak'}">
                🔥 <strong>${streakCount}</strong> ${isFr ? 'streak' : 'streak'}
              </span>
            `;
          }

          if (rankEl) {
            rankEl.textContent = rankLabel;
          }

          if (avatarEl) {
            if (player.avatar_url && /^https?:\/\//i.test(player.avatar_url)) {
              const safeAvatar = (typeof escapeHtml === 'function') ? escapeHtml(player.avatar_url) : player.avatar_url;
              avatarEl.innerHTML = `<img src="${safeAvatar}" alt="${safePseudo}" />`;
            } else {
              avatarEl.textContent = fallbackEmoji;
            }
          }
        } else {
          itemEl.classList.add('podium-empty');
          if (nameEl) {
            nameEl.textContent = isFr ? 'Place libre' : 'Open slot';
            nameEl.removeAttribute('title');
          }
          if (badgesEl) badgesEl.innerHTML = '';
          if (statsEl) {
            statsEl.innerHTML = `
              <span class="podium-stat-pill">⚓ -- parties</span>
              <span class="podium-stat-pill">🔥 -- streak</span>
            `;
          }
          if (avatarEl) avatarEl.textContent = '⚔️';
          if (rankEl) rankEl.textContent = rankLabel;
        }
      };

      updatePodiumSlot('#podium-1st', top10[0], '☠', '🥇 1er');
      updatePodiumSlot('#podium-2nd', top10[1], '🦜', '🥈 2ème');
      updatePodiumSlot('#podium-3rd', top10[2], '🐠', '🥉 3ème');

      // 2. Générateur de ligne de joueur pour le tableau
      const createPlayerRow = (p, rank, isUser) => {
        const safePseudo = (typeof escapeHtml === 'function') 
          ? escapeHtml(p.pseudo) 
          : (typeof window.escapeHtml === 'function' ? window.escapeHtml(p.pseudo) : String(p.pseudo || ''));
        
        const avatarHtml = (p.avatar_url && /^https?:\/\//i.test(p.avatar_url))
          ? `<img src="${(typeof escapeHtml === 'function') ? escapeHtml(p.avatar_url) : p.avatar_url}" class="lb-table-avatar" alt="${safePseudo}" />`
          : `<span style="font-size:1.15rem;margin-right:4px;">🏴‍☠️</span>`;

        const streakVal = Number(p.streak) || 0;
        const streakHtml = streakVal > 0 
          ? `<span class="lb-streak-active">🔥 ${streakVal}</span>` 
          : `<span class="lb-streak-zero">—</span>`;

        const row = document.createElement('div');
        row.className = `lb-row ${isUser ? 'lb-row-you' : ''}`;
        row.setAttribute('role', 'row');
        row.innerHTML = `
          <span class="lb-col-rank lb-rank" role="cell">#${rank}</span>
          <span class="lb-player-cell" role="cell">
            ${avatarHtml}
            <span class="lb-name-text" title="${safePseudo}">${safePseudo}</span>
            <span class="lb-player-badges">
              ${getAdminBadgeHtml(p)}
              ${getAuthBadge(p.auth_provider, p)}
            </span>
            ${isUser ? `<span class="lb-you-pill">(${isFr ? 'Vous' : 'You'})</span>` : ''}
          </span>
          <span class="lb-col-games lb-games-cell" role="cell">⚓ ${(Number(p.parties) || 0).toLocaleString(isFr ? 'fr-FR' : 'en-US')}</span>
          <span class="lb-col-streak lb-streak-cell" role="cell">${streakHtml}</span>
        `;
        return row;
      };

      const createEllipsisRow = () => {
        const row = document.createElement('div');
        row.className = 'lb-row-ellipsis';
        row.setAttribute('role', 'presentation');
        row.innerHTML = `
          <div class="lb-ellipsis-line"></div>
          <div class="lb-ellipsis-dots"><span>• • •</span></div>
          <div class="lb-ellipsis-line"></div>
        `;
        return row;
      };

      // 3. Remplissage du corps du tableau (#lb-table-body)
      const tableBody = document.getElementById('lb-table-body');
      if (tableBody) {
        tableBody.innerHTML = '';

        // Rangs 4 à 10
        const tablePlayers = top10.slice(3, 10);
        if (tablePlayers.length > 0) {
          tablePlayers.forEach((p, idx) => {
            const rank = idx + 4;
            const isUser = isCurrentUser(p);
            tableBody.appendChild(createPlayerRow(p, rank, isUser));
          });
        } else if (top10.length <= 3) {
          const emptyRow = document.createElement('div');
          emptyRow.className = 'lb-empty-msg';
          emptyRow.textContent = isFr 
            ? '⚓ Les prochaines places du classement sont ouvertes ! Jouez une partie pour inscrire votre nom.'
            : '⚓ Next spots on the leaderboard are wide open! Play a game to carve your name.';
          tableBody.appendChild(emptyRow);
        }

        // 4. Affichage contextuel de l'utilisateur connecté (Spécification 4)
        if (userContext && !userContext.isInTop10 && userContext.player) {
          // L'utilisateur est classé au-delà du Top 10 (ex : 300ème)
          tableBody.appendChild(createEllipsisRow());

          // Joueur juste avant (ex : 299ème), s'il n'est pas déjà dans le Top 10
          if (userContext.prevPlayer && userContext.prevPlayer.rank > 10) {
            tableBody.appendChild(createPlayerRow(userContext.prevPlayer, userContext.prevPlayer.rank, false));
          }

          // L'utilisateur lui-même (ex : 300ème, surligné)
          tableBody.appendChild(createPlayerRow(userContext.player, userContext.rank, true));

          // Joueur juste après (ex : 301ème), s'il existe
          if (userContext.nextPlayer) {
            tableBody.appendChild(createPlayerRow(userContext.nextPlayer, userContext.nextPlayer.rank, false));
          }
        } else if (!userContext && currentName) {
          // Joueur avec pseudo mais sans parties enregistrées dans Supabase
          const unranked = document.createElement('div');
          unranked.className = 'lb-notice-unranked';
          unranked.textContent = isFr
            ? "⚓ Vous n'êtes pas encore classé. Jouez une partie pour entrer dans le classement !"
            : "⚓ You are not yet ranked. Play a game to carve your name!";
          tableBody.appendChild(unranked);
        }
      }
    } catch (err) {
      console.warn('Erreur affichage classement:', err);
    }
  }

  window.loadLeaderboardUI = loadLeaderboardUI;
  loadLeaderboardUI();
})();

// ==========================================================
// REVEAL ON SCROLL — intersection observer
// ==========================================================
(function initReveal() {
  const revealTargets = [
    ...document.querySelectorAll('.game-card'),
    ...document.querySelectorAll('.step-card'),
    ...document.querySelectorAll('.section-header'),
    ...document.querySelectorAll('.guess-preview'),
    ...document.querySelectorAll('.leaderboard-podium'),
    ...document.querySelectorAll('.leaderboard-table'),
  ];

  revealTargets.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 3) * 0.1}s`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealTargets.forEach(el => observer.observe(el));
})();

// ==========================================================
// SMOOTH SCROLL — anchor links
// ==========================================================
(function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const href = this.getAttribute('href');
      if (href === '#') return;

      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        const navHeight = document.getElementById('navbar')?.offsetHeight || 72;
        const top = target.getBoundingClientRect().top + window.scrollY - navHeight - 16;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
})();

// ==========================================================
// ==========================================================
// ROUTAGE DES ONGLETS PRINCIPAUX (ACCUEIL, COMMENT JOUER, CLASSEMENT)
// ==========================================================
function initMainTabsRouter() {
  const tabHome = document.getElementById('view-home');
  const tabHow = document.getElementById('view-how');
  const tabBoard = document.getElementById('view-leaderboard');

  const navHome = document.getElementById('nav-home');
  const navHow = document.getElementById('nav-how-to-play');
  const navBoard = document.getElementById('nav-leaderboard');

  const mnavHome = document.getElementById('mnav-home');
  const mnavHow = document.getElementById('mnav-how-to-play');
  const mnavBoard = document.getElementById('mnav-leaderboard');

  if (!tabHome || !tabHow || !tabBoard) return;

  function setTab(tabId, updateHash = true) {
    // 1. Masquer tous les onglets
    tabHome.style.display = 'none';
    tabHow.style.display = 'none';
    tabBoard.style.display = 'none';

    // 2. Dé-sélectionner tous les liens nav
    [navHome, navHow, navBoard, mnavHome, mnavHow, mnavBoard].forEach(link => {
      if (link) link.classList.remove('active');
    });

    if (tabId === 'how-to-play') {
      tabHow.style.display = 'block';
      if (navHow) navHow.classList.add('active');
      if (mnavHow) mnavHow.classList.add('active');
      document.body.classList.remove('home-active');
      if (updateHash && window.location.hash !== '#how-to-play') {
        history.pushState(null, '', '#how-to-play');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tabId === 'leaderboard') {
      tabBoard.style.display = 'block';
      if (navBoard) navBoard.classList.add('active');
      if (mnavBoard) mnavBoard.classList.add('active');
      document.body.classList.remove('home-active');
      if (updateHash && window.location.hash !== '#leaderboard') {
        history.pushState(null, '', '#leaderboard');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (typeof window.loadLeaderboardUI === 'function') {
        window.loadLeaderboardUI();
      }
    } else {
      // Accueil (Home)
      tabHome.style.display = 'block';
      if (navHome) navHome.classList.add('active');
      if (mnavHome) mnavHome.classList.add('active');
      document.body.classList.add('home-active');
      if (updateHash && window.location.hash && window.location.hash !== '#home' && window.location.hash !== '') {
        history.pushState(null, '', window.location.pathname);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
      // Déclencher un resize pour rafraîchir l'animation du canvas océan
      window.dispatchEvent(new Event('resize'));
    }
  }

  // Écouteurs de clics nav desktop
  if (navHome) navHome.addEventListener('click', (e) => { e.preventDefault(); setTab('home'); });
  if (navHow) navHow.addEventListener('click', (e) => { e.preventDefault(); setTab('how-to-play'); });
  if (navBoard) navBoard.addEventListener('click', (e) => { e.preventDefault(); setTab('leaderboard'); });

  // Écouteurs de clics nav mobile
  if (mnavHome) mnavHome.addEventListener('click', (e) => { e.preventDefault(); setTab('home'); });
  if (mnavHow) mnavHow.addEventListener('click', (e) => { e.preventDefault(); setTab('how-to-play'); });
  if (mnavBoard) mnavBoard.addEventListener('click', (e) => { e.preventDefault(); setTab('leaderboard'); });

  // Logo link -> retourne à l'accueil
  const logoLink = document.getElementById('logo-link');
  if (logoLink) logoLink.addEventListener('click', (e) => { e.preventDefault(); setTab('home'); });

  // Prise en charge du Hash URL
  function handleHash() {
    const hash = (window.location.hash || '').replace('#', '');
    if (hash === 'how-to-play') setTab('how-to-play', false);
    else if (hash === 'leaderboard') setTab('leaderboard', false);
    else setTab('home', false);
  }

  window.addEventListener('hashchange', handleHash);
  handleHash();
}

// ==========================================================
// CARD KEYBOARD ACCESSIBILITY
// ==========================================================
(function initCardA11y() {
  document.querySelectorAll('.game-card').forEach(card => {
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const btn = card.querySelector('.card-btn');
        if (btn) btn.click();
      }
    });
  });
})();

// ==========================================================
// GUESS TABLE DEMO — loop animation
// ==========================================================
(function initGuessDemo() {
  const animRow = document.querySelector('.guess-row-animate');
  if (!animRow) return;

  // Re-trigger the flip animation every 5 seconds for demo effect
  setInterval(() => {
    animRow.querySelectorAll('.guess-cell:not(.guess-cell-name)').forEach(cell => {
      cell.style.animation = 'none';
      void cell.offsetWidth; // reflow
      cell.style.animation = '';
    });
  }, 5000);
})();

// ==========================================================
// UTILITY — Debounce
// ==========================================================
function debounce(fn, ms) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), ms);
  };
}

// ==========================================================
// TOAST NOTIFICATIONS (HOME)
// ==========================================================
let homeToastTimer = null;
function showToast(message, type = 'info') {
  const toast = document.getElementById('toast');
  if (!toast) return;
  clearTimeout(homeToastTimer);
  toast.textContent = message;
  toast.className = `toast toast-${type} show`;
  toast.setAttribute('aria-hidden', 'false');
  homeToastTimer = setTimeout(() => {
    toast.classList.remove('show');
    toast.setAttribute('aria-hidden', 'true');
  }, 2800);
}

// ==========================================================
// GESTION DU PROFIL PIRATE & AUTHENTIFICATION HYBRIDE (HOME)
// Déléguée au module unifié js/backend.js
// ==========================================================

// ==========================================================
// NAVIGATION SUR LES CARTES DE JEU
// ==========================================================
function initCardNavigation() {
  const cardClassic = document.getElementById('card-classic');
  if (cardClassic) {
    cardClassic.addEventListener('click', (e) => {
      if (!e.target.closest('a')) window.location.href = 'classic.html';
    });
    cardClassic.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = 'classic.html';
      }
    });
  }

  const cardSilhouette = document.getElementById('card-silhouette');
  if (cardSilhouette) {
    cardSilhouette.addEventListener('click', (e) => {
      if (!e.target.closest('a')) window.location.href = 'silhouette.html';
    });
    cardSilhouette.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        window.location.href = 'silhouette.html';
      }
    });
  }
}

// ==========================================================
// ONGLETS COMMENT JOUER (2 MODES : CLASSIQUE & SILHOUETTE)
// ==========================================================
function initHowToTabs() {
  const btnClassic = document.getElementById('htab-btn-classic');
  const btnSilh = document.getElementById('htab-btn-silhouette');
  const paneClassic = document.getElementById('htab-pane-classic');
  const paneSilh = document.getElementById('htab-pane-silhouette');

  if (!btnClassic || !btnSilh || !paneClassic || !paneSilh) return;

  function switchTab(mode) {
    if (mode === 'classic') {
      btnClassic.classList.add('active');
      btnClassic.setAttribute('aria-selected', 'true');
      btnSilh.classList.remove('active');
      btnSilh.setAttribute('aria-selected', 'false');

      paneClassic.style.display = 'block';
      paneSilh.style.display = 'none';
    } else {
      btnSilh.classList.add('active');
      btnSilh.setAttribute('aria-selected', 'true');
      btnClassic.classList.remove('active');
      btnClassic.setAttribute('aria-selected', 'false');

      paneSilh.style.display = 'block';
      paneClassic.style.display = 'none';
    }
  }

  btnClassic.addEventListener('click', () => switchTab('classic'));
  btnSilh.addEventListener('click', () => switchTab('silhouette'));
}

const startHomeApp = () => {
  if (typeof initUnifiedProfileModal === 'function') initUnifiedProfileModal();
  if (typeof refreshProfileBadge === 'function') refreshProfileBadge();
  initMainTabsRouter();
  initHowToTabs();
  initCardNavigation();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startHomeApp);
} else {
  startHomeApp();
}


/* ============================================================
   SOTDLE — Sea of Thieves Fan Game
   script.js — Interactivity & Animations
   ============================================================ */

'use strict';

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

  const streakEl = document.getElementById('hero-stat-streak');
  const playedEl = document.getElementById('hero-stat-played');
  const winsEl   = document.getElementById('hero-stat-wins');

  if (streakEl) streakEl.textContent = stats.currentStreak.toLocaleString('fr-FR');
  if (playedEl) playedEl.textContent = stats.played.toLocaleString('fr-FR');
  if (winsEl) {
    const rate = stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 0;
    winsEl.textContent = `${rate}%`;
  }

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

  // Charger le classement multijoueur réel depuis Supabase Cloud
  if (typeof fetchSupabaseLeaderboard === 'function') {
    fetchSupabaseLeaderboard(15).then(async (players) => {
      // Filtrer les noms de test
      const cleanPlayers = (players || []).filter(p => !p.pseudo.startsWith('Capitaine Test'));

      // Identifier le joueur actuel
      const authUser = typeof getSupabaseAuthUser === 'function' ? await getSupabaseAuthUser() : null;
      const storedName = typeof getStoredPiratePseudo === 'function' ? getStoredPiratePseudo() : '';
      const currentName = authUser?.displayName || storedName;

      // Détecter si un joueur correspond à l'utilisateur courant (par user_id Supabase ou par nom)
      const isCurrentUser = (p) => {
        if (!p) return false;
        if (authUser && authUser.id && p.user_id && p.user_id === authUser.id) return true;
        if (currentName && p.pseudo && p.pseudo.trim().toLowerCase() === currentName.trim().toLowerCase()) return true;
        return false;
      };

      const isFr = typeof getLanguage === 'function' ? getLanguage() === 'fr' : true;

      // Générateur de badge d'authentification
      const getAuthBadge = (provider) => {
        if (provider === 'discord') {
          return `<span class="auth-badge-pill auth-badge-discord" title="${isFr ? 'Compte Discord Vérifié' : 'Verified Discord Account'}">
            <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.929 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.893.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/></svg>
            Discord
          </span>`;
        }
        if (provider === 'google') {
          return `<span class="auth-badge-pill auth-badge-google" title="${isFr ? 'Compte Google Vérifié' : 'Verified Google Account'}">
            <svg width="11" height="11" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            Google
          </span>`;
        }
        return `<span class="auth-badge-pill auth-badge-guest">${isFr ? 'Invité' : 'Guest'}</span>`;
      };

      // Vérificateur d'administrateur strictement basé sur l'UUID du compte Google Supabase
      const checkAdmin = (p) => {
        if (!p) return false;
        // Vérifier par user_id officiel du compte Sonny SIMONE
        return p.user_id === '5bfbf445-5f28-4a07-8c2e-6868dd3196c6';
      };

      const getAdminBadgeHtml = (p) => {
        if (checkAdmin(p)) {
          return `<span class="badge-admin" title="${isFr ? 'Administrateur du site' : 'Site Administrator'}">ADMIN</span>`;
        }
        return '';
      };

      // 1. Mettre à jour les 3 emplacements du podium
      const updatePodiumSlot = (slotId, player, fallbackEmoji) => {
        const itemEl = document.querySelector(slotId);
        if (!itemEl) return;

        const nameEl = itemEl.querySelector('.podium-name');
        const scoreEl = itemEl.querySelector('.podium-score');
        const avatarEl = itemEl.querySelector('.podium-avatar');

        // Retirer surbrillances précédentes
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

          if (nameEl) {
            nameEl.innerHTML = `${player.pseudo} ${getAdminBadgeHtml(player)} ${getAuthBadge(player.auth_provider)}`;
          }
          if (scoreEl) {
            scoreEl.textContent = `${player.score.toLocaleString(isFr ? 'fr-FR' : 'en-US')} pts`;
          }
          if (avatarEl) {
            if (player.avatar_url) {
              avatarEl.innerHTML = `<img src="${player.avatar_url}" style="width:100%;height:100%;border-radius:50%;object-fit:cover;" alt="${player.pseudo}" />`;
            } else {
              avatarEl.textContent = fallbackEmoji;
            }
          }
        } else {
          itemEl.classList.add('podium-empty');
          if (nameEl) nameEl.textContent = isFr ? 'Place libre' : 'Open slot';
          if (scoreEl) scoreEl.textContent = '-- pts';
          if (avatarEl) avatarEl.textContent = '⚔️';
        }
      };

      updatePodiumSlot('#podium-1st', cleanPlayers[0], '☠');
      updatePodiumSlot('#podium-2nd', cleanPlayers[1], '🦜');
      updatePodiumSlot('#podium-3rd', cleanPlayers[2], '🐠');

      // 2. Mettre à jour la table des rangs 4 à 10
      const tableBody = document.getElementById('lb-table-body');
      let userInTopList = cleanPlayers.slice(0, 3).some(isCurrentUser);

      if (tableBody) {
        tableBody.innerHTML = '';
        const tablePlayers = cleanPlayers.slice(3, 10);

        if (tablePlayers.length > 0) {
          tablePlayers.forEach((p, idx) => {
            const rank = idx + 4;
            const isUser = isCurrentUser(p);
            if (isUser) userInTopList = true;

            const winRate = p.parties > 0 ? `${Math.round(((p.victoires || 0) / p.parties) * 100)}%` : '0%';
            const avatarHtml = p.avatar_url
              ? `<img src="${p.avatar_url}" class="lb-table-avatar" alt="${p.pseudo}" />`
              : `<span style="font-size:1.1rem;margin-right:4px;">🏴‍☠️</span>`;

            const row = document.createElement('div');
            row.className = `lb-row ${isUser ? 'lb-row-you' : ''}`;
            row.setAttribute('role', 'row');
            row.innerHTML = `
              <span class="lb-rank" role="cell">${rank}</span>
              <span class="lb-name lb-player-cell" role="cell">
                ${avatarHtml}
                <span>${p.pseudo}</span>
                ${getAdminBadgeHtml(p)}
                ${getAuthBadge(p.auth_provider)}
                ${isUser ? `<span style="font-size:0.7em;font-weight:700;color:var(--teal-main);margin-left:4px;">(${isFr ? 'Vous' : 'You'})</span>` : ''}
              </span>
              <span role="cell">${p.parties || 1}</span>
              <span role="cell">${winRate}</span>
              <span class="lb-pts" role="cell">${p.score.toLocaleString(isFr ? 'fr-FR' : 'en-US')}</span>
            `;
            tableBody.appendChild(row);
          });
        } else {
          // Aucun joueur au-delà du podium pour l'instant
          const emptyRow = document.createElement('div');
          emptyRow.className = 'lb-empty-msg';
          emptyRow.textContent = isFr 
            ? '⚓ Les prochaines places du classement sont ouvertes ! Joue une partie pour inscrire ton nom.'
            : '⚓ Next spots on the leaderboard are wide open! Play a game to carve your name.';
          tableBody.appendChild(emptyRow);
        }
      }

      // 3. Gérer la ligne "Vous" en bas
      const youRow = document.getElementById('lb-row-you');
      if (youRow) {
        // Si le joueur est DÉJÀ affiché sur le podium ou dans la table, on CACHE la ligne du bas pour éviter de le dupliquer !
        if (userInTopList) {
          youRow.style.display = 'none';
        } else {
          try {
            const rawStats = localStorage.getItem('sotdle_player_stats');
            const stats = rawStats ? JSON.parse(rawStats) : { played: 0, wins: 0, maxStreak: 0 };
            const pts = (stats.wins || 0) * 100 + (stats.maxStreak || 0) * 50;

            const userGlobalIndex = cleanPlayers.findIndex(isCurrentUser);
            const userRank = userGlobalIndex !== -1 ? `#${userGlobalIndex + 1}` : '—';

            const rankEl = document.getElementById('lb-you-rank');
            const nameEl = document.getElementById('lb-you-name');
            const gamesEl = document.getElementById('lb-you-games');
            const winsEl = document.getElementById('lb-you-wins');
            const ptsEl = document.getElementById('lb-you-pts');

            const isYouAdmin = Boolean(authUser && authUser.id === '5bfbf445-5f28-4a07-8c2e-6868dd3196c6');

            if (rankEl) rankEl.textContent = userRank;
            if (nameEl) nameEl.innerHTML = `👤 ${currentName || (isFr ? 'Vous' : 'You')} ${isYouAdmin ? '<span class="badge-admin">ADMIN</span>' : ''} ${authUser ? getAuthBadge(authUser.provider) : ''}`;
            if (gamesEl) gamesEl.textContent = stats.played || 0;
            if (winsEl) winsEl.textContent = stats.played > 0 ? `${Math.round(((stats.wins || 0) / stats.played) * 100)}%` : '0%';
            if (ptsEl) ptsEl.textContent = pts.toLocaleString(isFr ? 'fr-FR' : 'en-US');

            youRow.style.display = 'grid';
          } catch (e) {
            youRow.style.display = 'none';
          }
        }
      }
    }).catch(() => {});
  }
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
// ACTIVE NAV LINK — highlight on scroll
// ==========================================================
(function initActiveNav() {
  const sections = ['hero', 'game-modes', 'how-to-play', 'leaderboard'];
  const navLinks = {
    'hero': document.getElementById('nav-home'),
    'game-modes': document.getElementById('nav-modes'),
    'how-to-play': document.getElementById('nav-how-to-play'),
    'leaderboard': document.getElementById('nav-leaderboard'),
  };

  function updateActive() {
    const scrollY = window.scrollY + 100;
    let active = 'hero';

    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.offsetTop <= scrollY) active = id;
    });

    Object.entries(navLinks).forEach(([id, link]) => {
      if (link) link.classList.toggle('active', id === active);
    });
  }

  window.addEventListener('scroll', updateActive, { passive: true });
  updateActive();
})();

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
      const rawStats = localStorage.getItem('sotdle_player_stats');
      const stats = rawStats ? JSON.parse(rawStats) : { played: 0, wins: 0, maxStreak: 0 };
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
    try {
      const rawStats = localStorage.getItem('sotdle_player_stats');
      const stats = rawStats ? JSON.parse(rawStats) : { played: 0, wins: 0, maxStreak: 0 };
      if (typeof saveSupabaseScore === 'function') {
        await saveSupabaseScore(val, stats);
      }
    } catch (e) {}

    refreshProfileBadge();
    showToast(`Nom de pirate enregistré : ${val} 🏴‍☠️`, 'success');

    // Mettre à jour la ligne du tableau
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

document.addEventListener('DOMContentLoaded', () => {
  initProfileModal();
  refreshProfileBadge();
  initCardNavigation();
});


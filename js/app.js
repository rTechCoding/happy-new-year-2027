/* ==========================================================================
   HAPPY NEW YEAR 2027 — MAIN APP CONTROLLER
   Handles Preloader, Navigation, Theme, Music Sync, Live Countdown,
   World Timezones, Midnight Finale, Quotes, Timeline, Gallery, Lightbox,
   3D Card Tilt, Parallax, Scroll Reveals & Forms 
   ========================================================================== */

let heroFwEngine = null;
let midnightFwEngine = null;

function showToast(message) {
  const stack = document.getElementById('toastContainer');
  if (!stack) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  stack.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateX(110%)';
    el.style.transition = 'all 0.3s ease';
    setTimeout(() => el.remove(), 320);
  }, 3200);
}

let activeLightboxSrc = '';
let activeLightboxName = 'new-year-2027-image.png';

function openLightbox(src, title, meta = '') {
  const modal = document.getElementById('lightboxModal');
  activeLightboxSrc = src || '';
  const slug = String(title || 'new-year-2027').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'new-year-2027';
  const ext = /^data:image\/jpe?g/i.test(activeLightboxSrc) ? 'jpg' : /^data:image\/webp/i.test(activeLightboxSrc) ? 'webp' : (activeLightboxSrc.match(/\.(png|jpe?g|webp|gif)(?:\?|$)/i)?.[1] || 'png');
  activeLightboxName = `${slug}.${ext}`;
  document.getElementById('lightboxImg').src = activeLightboxSrc;
  document.getElementById('lightboxImg').alt = title;
  document.getElementById('lightboxTitle').textContent = title;
  document.getElementById('lightboxMeta').textContent = meta;
  modal.classList.add('open');
  document.body.classList.add('no-scroll');
}

function closeAllModals() {
  ActivityStudio.close();
  document.querySelectorAll('.modal-overlay').forEach(m => m.classList.remove('open'));
  document.body.classList.remove('no-scroll');
}

function triggerMidnightCelebration() {
  const overlay = document.getElementById('midnightOverlay');
  overlay.classList.add('open');
  document.body.classList.add('no-scroll');
  if (!midnightFwEngine) {
    midnightFwEngine = new FireworksEngine(document.getElementById('midnightCanvas'), {
      autoLaunch: true,
      autoInterval: 420,
      sound: true,
      transparent: true,
      starCount: 110
    });
  }
  midnightFwEngine.resize();
  midnightFwEngine.start();
  for (let i = 0; i < 5; i++) {
    setTimeout(() => midnightFwEngine.launch(), i * 180);
  }
  ConfettiCannon.burst(150, window.innerWidth / 2, window.innerHeight * 0.35);
  CelebrationAudio.playMidnightFanfare();
}

function closeMidnightCelebration() {
  document.getElementById('midnightOverlay').classList.remove('open');
  document.body.classList.remove('no-scroll');
  if (midnightFwEngine) midnightFwEngine.stop();
}

document.addEventListener('DOMContentLoaded', () => {
  /* 1. Animated Preloader */
  const preloader = document.getElementById('preloader');
  setTimeout(() => {
    preloader?.classList.add('hidden');
    ConfettiCannon.burst(55, window.innerWidth / 2, window.innerHeight * 0.25);
  }, 1150);

  /* 2. Theme Toggle (Dark / Light) with Persistence */
  const savedTheme = localStorage.getItem('hny2027_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', savedTheme);
  document.getElementById('themeToggleBtn')?.addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('hny2027_theme', next);
    CelebrationAudio.playTick();
    showToast(next === 'light' ? '☀️ Festive Light Mode enabled' : '🌙 Midnight Dark Mode enabled');
  });

  /* 3. Sticky Header Music Pill Sync */
  const musicBtn = document.getElementById('headerMusicBtn');
  const musicText = musicBtn?.querySelector('.music-text');
  const updateMusicUI = (st) => {
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-playing', st.isPlaying);
    if (musicText) musicText.textContent = st.isPlaying ? 'Music On' : 'Music Off';
    musicBtn.setAttribute('aria-pressed', String(st.isPlaying));
    const sfxBtn = document.getElementById('cdSfxToggle');
    if (sfxBtn) sfxBtn.textContent = st.sfxEnabled ? '🔊 Sound FX: ON' : '🔇 Sound FX: OFF';
  };
  CelebrationAudio.onChange(updateMusicUI);
  updateMusicUI(CelebrationAudio.getState());
  musicBtn?.addEventListener('click', () => {
    const playing = CelebrationAudio.toggleMusic();
    showToast(playing ? '🎵 Celebration music started!' : '⏸ Music paused');
  });

  /* 4. Mobile Hamburger Drawer */
  const hamburger = document.getElementById('hamburgerBtn');
  const mobileNav = document.getElementById('mobileNav');
  hamburger?.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('open');
    hamburger.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
  });
  mobileNav?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
    mobileNav.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }));

  /* 5. Active Navigation Scroll-Spy */
  const navLinks = document.querySelectorAll('.nav-links .nav-link');
  const sections = ['home', 'countdown', 'activities', 'wishes', 'memories', 'gallery', 'about', 'contact']
    .map(id => document.getElementById(id)).filter(Boolean);

  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.id;
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  sections.forEach(sec => spy.observe(sec));

  /* 6. Hero Live Fireworks Canvas & Floating Balloons */
  const heroCanvas = document.getElementById('heroFireworks');
  if (heroCanvas) {
    heroFwEngine = new FireworksEngine(heroCanvas, {
      autoLaunch: true,
      autoInterval: 1350,
      starCount: 75,
      sound: false,
      transparent: true
    });
    heroFwEngine.start();
    heroFwEngine.launch(heroCanvas.clientWidth * 0.22, 110);
    heroFwEngine.launch(heroCanvas.clientWidth * 0.78, 120);
    heroCanvas.addEventListener('pointerdown', (e) => {
      const r = heroCanvas.getBoundingClientRect();
      heroFwEngine.burstAt(e.clientX - r.left, e.clientY - r.top);
      CelebrationAudio.playFireworkPop();
    });
  }

  // Generate delicate ambient balloons
  const balloonLayer = document.getElementById('heroBalloons');
  if (balloonLayer) {
    const bColors = [
      'radial-gradient(circle at 35% 30%, #ffe066, #d97706)',
      'radial-gradient(circle at 35% 30%, #f472b6, #9d174d)',
      'radial-gradient(circle at 35% 30%, #c084fc, #581c87)',
      'radial-gradient(circle at 35% 30%, #38bdf8, #1d4ed8)'
    ];
    for (let i = 0; i < 8; i++) {
      const b = document.createElement('div');
      b.className = 'balloon';
      const size = 24 + Math.random() * 20;
      b.style.width = `${size}px`;
      b.style.height = `${size * 1.2}px`;
      b.style.left = `${4 + i * 12 + Math.random() * 4}%`;
      b.style.background = bColors[i % bColors.length];
      b.style.animationDuration = `${16 + Math.random() * 14}s`;
      b.style.animationDelay = `${-Math.random() * 18}s`;
      balloonLayer.appendChild(b);
    }
  }

  // Subtle hero parallax
  const heroBg = document.getElementById('heroBgImg');
  window.addEventListener('scroll', () => {
    if (!heroBg) return;
    const y = Math.min(window.scrollY, 600);
    heroBg.style.transform = `scale(1.04) translateY(${y * 0.14}px)`;
  }, { passive: true });

  /* 7. Hero CTA Buttons */
  document.getElementById('celebrateNowBtn')?.addEventListener('click', () => {
    ConfettiCannon.burst(110);
    CelebrationAudio.playMidnightFanfare();
    if (heroFwEngine) {
      for (let i = 0; i < 5; i++) setTimeout(() => heroFwEngine.launch(), i * 180);
    }
    showToast('🎆 Happy New Year 2027! Let the celebration begin!');
  });
  document.getElementById('exploreActivitiesBtn')?.addEventListener('click', () => {
    document.getElementById('activities')?.scrollIntoView({ behavior: 'smooth' });
  });
  document.getElementById('createWishHeroBtn')?.addEventListener('click', () => {
    ActivityStudio.open('wishes');
  });

  /* 8. Live Countdown Engine (Hero Card + Dedicated Section + World Clocks) */
  const target2027 = new Date('2027-01-01T00:00:00').getTime();
  const start2026 = new Date('2026-01-01T00:00:00').getTime();
  let lastSec = null;
  let celebratedZero = false;

  const setNum = (ids, val) => {
    const str = String(val).padStart(2, '0');
    ids.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.textContent !== str) {
        el.textContent = str;
        el.classList.remove('tick');
        void el.offsetWidth;
        el.classList.add('tick');
      }
    });
  };

  function updateCountdown() {
    const now = Date.now();
    const diff = target2027 - now;

    if (diff <= 0) {
      setNum(['hDays', 'bDays'], 0);
      setNum(['hHours', 'bHours'], 0);
      setNum(['hMins', 'bMins'], 0);
      setNum(['hSecs', 'bSecs'], 0);
      const prog = document.getElementById('yearProgressFill');
      const pctEl = document.getElementById('yearProgressPct');
      if (prog) prog.style.width = '100%';
      if (pctEl) pctEl.textContent = '100% — Happy New Year 2027! 🎉';
      if (!celebratedZero && diff > -10000) {
        celebratedZero = true;
        triggerMidnightCelebration();
      }
      return;
    }

    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    const mins = Math.floor((diff % 3600000) / 60000);
    const secs = Math.floor((diff % 60000) / 1000);

    setNum(['hDays', 'bDays'], days);
    setNum(['hHours', 'bHours'], hours);
    setNum(['hMins', 'bMins'], mins);
    setNum(['hSecs', 'bSecs'], secs);

    if (secs !== lastSec && diff <= 11000) {
      CelebrationAudio.playTick();
    }
    lastSec = secs;

    const pct = Math.max(0, Math.min(100, ((now - start2026) / (target2027 - start2026)) * 100));
    const prog = document.getElementById('yearProgressFill');
    const pctEl = document.getElementById('yearProgressPct');
    if (prog) prog.style.width = `${pct.toFixed(2)}%`;
    if (pctEl) pctEl.textContent = `${pct.toFixed(2)}% of 2026 complete`;

    // World Timezones
    const tzList = document.getElementById('worldTzList');
    if (tzList) {
      tzList.innerHTML = HNY_DATA.timezones.map(t => {
        const timeStr = new Intl.DateTimeFormat('en-US', {
          timeZone: t.tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true
        }).format(new Date(now));
        const yearStr = new Intl.DateTimeFormat('en-US', { timeZone: t.tz, year: 'numeric' }).format(new Date(now));
        const is2027 = Number(yearStr) >= 2027;
        return `
          <div class="tz-row">
            <div class="tz-city"><span>${t.flag}</span><span>${t.city}</span></div>
            <span class="tz-status ${is2027 ? 'celebrating' : ''}">${is2027 ? '🎉 In 2027!' : 'Counting Down'}</span>
            <span class="tz-time">${timeStr}</span>
          </div>
        `;
      }).join('');
    }
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);

  document.getElementById('launchFinaleBtn')?.addEventListener('click', triggerMidnightCelebration);
  document.getElementById('closeMidnightBtn')?.addEventListener('click', closeMidnightCelebration);
  document.getElementById('cdSfxToggle')?.addEventListener('click', () => {
    const on = CelebrationAudio.toggleSfx();
    showToast(on ? '🔊 Sound effects enabled' : '🔇 Sound effects muted');
  });

  /* 9. Activity Card Clicks & 3D Tilt Effect */
  document.querySelectorAll('[data-activity]').forEach(el => {
    el.addEventListener('click', () => ActivityStudio.open(el.dataset.activity));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        ActivityStudio.open(el.dataset.activity);
      }
    });
  });

  document.querySelectorAll('.activity-card').forEach(card => {
    card.addEventListener('mousemove', (e) => {
      if (window.innerWidth < 800) return;
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width - 0.5;
      const py = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(700px) rotateY(${px * 10}deg) rotateX(${-py * 10}deg) translateY(-6px)`;
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  /* 10. Rotating Inspirational Quote Card */
  let qIdx = 0;
  const qText = document.getElementById('quoteText');
  const qAuthor = document.getElementById('quoteAuthor');
  const qDots = document.getElementById('quoteDots');
  if (qDots && qText) {
    qDots.innerHTML = HNY_DATA.quotes.map((_, i) => `<button class="quote-dot ${i === 0 ? 'active' : ''}" aria-label="Quote ${i + 1}" data-qi="${i}"></button>`).join('');
    const showQuote = (i) => {
      qIdx = (i + HNY_DATA.quotes.length) % HNY_DATA.quotes.length;
      qText.style.opacity = '0';
      qText.style.transform = 'translateY(6px)';
      setTimeout(() => {
        qText.textContent = HNY_DATA.quotes[qIdx].text;
        qAuthor.textContent = HNY_DATA.quotes[qIdx].author;
        qText.style.opacity = '1';
        qText.style.transform = 'translateY(0)';
        qDots.querySelectorAll('.quote-dot').forEach((d, idx) => d.classList.toggle('active', idx === qIdx));
      }, 220);
    };
    qDots.querySelectorAll('[data-qi]').forEach(d => d.addEventListener('click', () => showQuote(Number(d.dataset.qi))));
    setInterval(() => showQuote(qIdx + 1), 6200);
  }

  /* 11. Special Surprise Box Triggers */
  document.getElementById('openSurpriseBtn')?.addEventListener('click', openSurpriseBox);
  document.getElementById('surpriseImgTrigger')?.addEventListener('click', openSurpriseBox);

  /* 12. Render Timeline */
  const timelineEl = document.getElementById('timelineTrack');
  if (timelineEl) {
    timelineEl.innerHTML = HNY_DATA.timelineMilestones.map(m => `
      <article class="timeline-item ${m.side} reveal ${m.side}">
        <div class="timeline-dot">${m.icon}</div>
        <div class="timeline-card">
          <span class="timeline-tag">${m.tag}</span>
          <h3>${m.title}</h3>
          <p>${m.desc}</p>
        </div>
      </article>
    `).join('');
  }

  /* 13. Hydrate Crisp SVG Flag Medallions & Mount Embedded Hubs */
  document.querySelectorAll('[data-flag-code]').forEach(el => {
    if (typeof renderFlag === 'function') {
      el.innerHTML = renderFlag(el.dataset.flagCode);
    }
  });
  mountGlobalWallWidget(document.getElementById('embeddedGlobalWall'));
  mountResolutionWidget(document.getElementById('embeddedResolutions'));
  mountMemoryWidget(document.getElementById('embeddedMemories'));

  /* 14. Celebration Gallery + Filter + Lightbox */
  const galleryEl = document.getElementById('galleryGrid');
  const renderGallery = (cat = 'all') => {
    if (!galleryEl) return;
    const items = HNY_DATA.galleryItems.filter(g => cat === 'all' ? true : g.category === cat);
    galleryEl.innerHTML = items.map(g => `
      <figure class="gallery-item" data-gsrc="${g.src}" data-gtitle="${g.title}" data-gtag="${g.tag}">
        <img src="${g.src}" alt="${g.title}" loading="lazy" />
        <figcaption class="gallery-caption">
          <h4>${g.title}</h4>
          <span>✦ ${g.tag}</span>
        </figcaption>
      </figure>
    `).join('');
    galleryEl.querySelectorAll('.gallery-item').forEach(el => {
      el.addEventListener('click', () => openLightbox(el.dataset.gsrc, el.dataset.gtitle, el.dataset.gtag));
    });
  };
  renderGallery('all');
  document.querySelectorAll('#galleryFilters .filter-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#galleryFilters .filter-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderGallery(btn.dataset.gcat);
    });
  });

  /* 15. Modal Close Handlers, Lightbox Download & ESC Key */
  document.getElementById('lightboxDownloadBtn')?.addEventListener('click', () => {
    if (!activeLightboxSrc) return;
    if (typeof triggerDownloadUrl === 'function') {
      triggerDownloadUrl(activeLightboxSrc, activeLightboxName);
    } else {
      const a = document.createElement('a');
      a.href = activeLightboxSrc;
      a.download = activeLightboxName;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    showToast('⬇ Downloading ' + activeLightboxName);
  });
  document.getElementById('activityModalClose')?.addEventListener('click', closeAllModals);
  document.getElementById('surpriseModalClose')?.addEventListener('click', closeAllModals);
  document.getElementById('lightboxClose')?.addEventListener('click', closeAllModals);
  document.querySelectorAll('.modal-overlay').forEach(ov => {
    ov.addEventListener('click', (e) => { if (e.target === ov) closeAllModals(); });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      closeMidnightCelebration();
      mobileNav?.classList.remove('open');
      hamburger?.classList.remove('open');
      hamburger?.setAttribute('aria-expanded', 'false');
    }
  });

  /* 16. Contact Form Validation */
  document.getElementById('contactForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = e.currentTarget;
    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const msg = f.message.value.trim();
    const err = document.getElementById('contactFormErr');
    if (name.length < 2) { err.textContent = 'Please enter your name.'; return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { err.textContent = 'Please enter a valid email address.'; return; }
    if (msg.length < 10) { err.textContent = 'Please write at least 10 characters in your message.'; return; }
    err.textContent = '';
    f.reset();
    ConfettiCannon.burst(60);
    CelebrationAudio.playSuccess();
    showToast('📬 Thank you! Your 2027 message was received.');
  });

  /* 17. Back to Top */
  document.getElementById('backToTopBtn')?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  /* 18. Scroll-Triggered Reveals */
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
});

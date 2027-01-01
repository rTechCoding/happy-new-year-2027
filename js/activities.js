/* ==========================================================================
   ALL 10 INTERACTIVE CELEBRATION ACTIVITIES + SURPRISE BOX + LOCAL STORAGE
   Safe HTML escaping for every user-supplied value.
   ========================================================================== */

const HNY_STORAGE = {
  resolutions: 'hny2027_resolutions_v1',
  wishes: 'hny2027_wishes_v1',
  memories: 'hny2027_memories_v1',
  globalWishes: 'hny2027_global_wishes_v1'
};

function escapeHTML(str = '') {
  return String(str).replace(/[&<>"']/g, ch => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[ch]));
}

function loadJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/* Shared helper to render stylized New Year greeting card onto canvas */
function drawGreetingCard(canvas, { sender, recipient, message, templateId, fontStyle = 'Cinzel', title = 'Happy New Year 2027!' }) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const tpl = HNY_DATA.greetingTemplates.find(t => t.id === templateId) || HNY_DATA.greetingTemplates[0];

  // Rich gradient backdrop
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, tpl.bg1);
  grad.addColorStop(1, tpl.bg2);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft radial glow
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.32, 20, w * 0.5, h * 0.35, w * 0.55);
  glow.addColorStop(0, 'rgba(255, 224, 102, 0.28)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Decorative stars & bursts
  for (let i = 0; i < 42; i++) {
    const sx = (i * 173 + 27) % w;
    const sy = (i * 97 + 19) % h;
    const sr = (i % 3) + 1;
    ctx.fillStyle = i % 2 === 0 ? tpl.accent : 'rgba(255,255,255,0.65)';
    ctx.globalAlpha = 0.28 + (i % 5) * 0.12;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Double gold frame border
  ctx.strokeStyle = tpl.accent;
  ctx.lineWidth = 4;
  ctx.strokeRect(20, 20, w - 40, h - 40);
  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.65;
  ctx.strokeRect(30, 30, w - 60, h - 60);
  ctx.globalAlpha = 1;

  // Corner sparkles
  ctx.fillStyle = tpl.accent;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  [[44, 54], [w - 44, 54], [44, h - 36], [w - 44, h - 36]].forEach(([cx, cy]) => ctx.fillText('✦', cx, cy));

  // Header
  ctx.fillStyle = tpl.accent;
  ctx.font = `700 22px "Outfit", sans-serif`;
  ctx.fillText('★  SPECIAL NEW YEAR GREETING  ★', w / 2, 82);

  // Main Title
  ctx.fillStyle = tpl.text;
  ctx.font = `700 50px "${fontStyle}", Georgia, serif`;
  ctx.fillText(title, w / 2, 152);

  // Recipient
  ctx.fillStyle = tpl.sub;
  ctx.font = 'italic 26px "Outfit", Georgia, serif';
  ctx.fillText(recipient ? `Dear ${recipient},` : 'Dear Friend,', w / 2, 208);

  // Wrapped message
  ctx.fillStyle = tpl.text;
  ctx.font = '24px "Plus Jakarta Sans", sans-serif';
  const words = (message || 'Wishing you boundless joy, bright dreams, and unforgettable memories throughout 2027!').split(/\s+/);
  let line = '';
  const maxW = w - 160;
  let y = 266;
  const lines = [];
  words.forEach(word => {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);
  lines.slice(0, 4).forEach(l => {
    ctx.fillText(l, w / 2, y);
    y += 38;
  });

  // Footer divider + sender
  ctx.strokeStyle = tpl.accent;
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 120, h - 108);
  ctx.lineTo(w / 2 + 120, h - 108);
  ctx.stroke();
  ctx.globalAlpha = 1;

  ctx.fillStyle = tpl.accent;
  ctx.font = '700 25px "Kaushan Script", cursive, Georgia';
  ctx.fillText(sender ? `With warm wishes, ${sender}` : 'With warm wishes for 2027', w / 2, h - 68);
}

const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // 2 MB upload limit

function formatFileSize(bytes) {
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
}

function validateImageFile(file) {
  if (!file) return { ok: false, error: 'Please choose an image file.' };
  const validMime = file.type ? file.type.startsWith('image/') : /\.(jpe?g|png|webp|gif|bmp)$/i.test(file.name);
  if (!validMime) {
    return { ok: false, error: 'Invalid file type. Please upload JPG, PNG, WebP, or GIF.' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, error: `Image is ${formatFileSize(file.size)}. Maximum allowed size is 2.00 MB.` };
  }
  return { ok: true, error: '' };
}

function readImageAsDataURL(file, { compress = false, maxDim = 1080, quality = 0.82 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      if (!compress) {
        resolve(reader.result);
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error('Could not decode this image. Please try another file.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement('canvas');
        c.width = w;
        c.height = h;
        const cctx = c.getContext('2d');
        cctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(c.toDataURL('image/jpeg', quality));
        } catch {
          resolve(reader.result);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function triggerDownloadUrl(url, filename) {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.rel = 'noopener';
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  setTimeout(() => link.remove(), 250);
}

function downloadCanvas(canvas, filename) {
  try {
    if (canvas.toBlob) {
      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          if (blob) {
            const url = URL.createObjectURL(blob);
            triggerDownloadUrl(url, filename);
            setTimeout(() => URL.revokeObjectURL(url), 4000);
            resolve(true);
            return;
          }
          try {
            triggerDownloadUrl(canvas.toDataURL('image/png'), filename);
            resolve(true);
          } catch {
            showToast('⚠️ Download blocked by browser. Please upload your own photo and try again.');
            resolve(false);
          }
        }, 'image/png');
      });
    }
    triggerDownloadUrl(canvas.toDataURL('image/png'), filename);
    return Promise.resolve(true);
  } catch {
    showToast('⚠️ Could not export image. Please upload a local photo (max 2 MB) and try again.');
    return Promise.resolve(false);
  }
}

/* ==========================================================================
   ACTIVITY REGISTRY & RENDERERS (Opens inside the Activity Studio Modal)
   ========================================================================== */
const ActivityStudio = (() => {
  let activeFwEngine = null;
  let wheelRotation = 0;
  let wheelSpinning = false;
  let musicUnsub = null;

  const meta = {
    fireworks:  { icon: '🎆', title: 'Fireworks Show', accent: '#a855f7' },
    wishes:     { icon: '💌', title: 'Create New Year Wishes', accent: '#ec4899' },
    wheel:      { icon: '🎡', title: 'Fortune & Lucky Wheel', accent: '#f59e0b' },
    resolutions:{ icon: '✅', title: 'New Year Resolution Maker', accent: '#10b981' },
    memories:   { icon: '📸', title: 'Memory Wall', accent: '#06b6d4' },
    quiz:       { icon: '🏆', title: 'Celebration Quiz', accent: '#7c3aed' },
    greetings:  { icon: '🎨', title: 'New Year Greeting Generator', accent: '#fb7185' },
    music:      { icon: '🎵', title: 'Music & Celebration Player', accent: '#2dd4bf' },
    photobooth: { icon: '🤳', title: 'New Year Photo Booth', accent: '#f97316' },
    global:     { icon: '🌍', title: 'Global Celebration Wall', accent: '#3b82f6' }
  };

  function cleanup() {
    if (activeFwEngine) {
      activeFwEngine.destroy();
      activeFwEngine = null;
    }
    if (musicUnsub) {
      musicUnsub();
      musicUnsub = null;
    }
  }

  function open(id) {
    const info = meta[id];
    if (!info) return;
    cleanup();
    const modal = document.getElementById('activityModal');
    const titleEl = document.getElementById('activityModalTitle');
    const iconEl = document.getElementById('activityModalIcon');
    const bodyEl = document.getElementById('activityModalBody');

    iconEl.textContent = info.icon;
    titleEl.textContent = info.title;
    bodyEl.innerHTML = '';

    modal.classList.add('open');
    document.body.classList.add('no-scroll');
    CelebrationAudio.playChime();

    switch (id) {
      case 'fireworks':   renderFireworks(bodyEl); break;
      case 'wishes':      renderWishes(bodyEl); break;
      case 'wheel':       renderWheel(bodyEl); break;
      case 'resolutions': renderResolutions(bodyEl); break;
      case 'memories':    renderMemories(bodyEl); break;
      case 'quiz':        renderQuiz(bodyEl); break;
      case 'greetings':   renderGreetings(bodyEl); break;
      case 'music':       renderMusicPlayer(bodyEl); break;
      case 'photobooth':  renderPhotoBooth(bodyEl); break;
      case 'global':      renderGlobalWall(bodyEl); break;
    }
  }

  function close() {
    cleanup();
    document.getElementById('activityModal').classList.remove('open');
    document.body.classList.remove('no-scroll');
  }

  /* ---- 1. FIREWORKS SHOW ---- */
  function renderFireworks(root) {
    root.innerHTML = `
      <div class="studio-layout">
        <div class="fw-arena" id="fwArenaBox">
          <canvas id="studioFwCanvas"></canvas>
          <div class="fw-arena-hint">✨ Click or tap anywhere in the sky to launch fireworks!</div>
        </div>
        <div class="studio-box fw-controls">
          <div>
            <small style="color:var(--text-muted);display:block;margin-bottom:6px;font-weight:600">Pattern</small>
            <div class="chip-group" id="fwPatterns">
              <button class="chip active" data-pat="peony">Peony</button>
              <button class="chip" data-pat="chrysanthemum">Chrysanthemum</button>
              <button class="chip" data-pat="willow">Gold Willow</button>
              <button class="chip" data-pat="ring">Neon Ring</button>
              <button class="chip" data-pat="heart">Heart</button>
            </div>
          </div>
          <div>
            <small style="color:var(--text-muted);display:block;margin-bottom:6px;font-weight:600">Colors</small>
            <div class="chip-group" id="fwColors">
              <button class="color-swatch active" data-pal="festive" title="Festive Mix" style="background:conic-gradient(#ffe066,#f472b6,#a855f7,#38bdf8,#34d399)"></button>
              <button class="color-swatch" data-pal="gold" title="Royal Gold" style="background:linear-gradient(135deg,#fff7c2,#f59e0b)"></button>
              <button class="color-swatch" data-pal="neon" title="Neon Blue & Pink" style="background:linear-gradient(135deg,#38bdf8,#f472b6)"></button>
              <button class="color-swatch" data-pal="royal" title="Royal Purple" style="background:linear-gradient(135deg,#e879f9,#60a5fa)"></button>
              <button class="color-swatch" data-pal="emerald" title="Emerald Spark" style="background:linear-gradient(135deg,#34d399,#ffe066)"></button>
            </div>
          </div>
          <div class="chip-group">
            <button class="btn-pill btn-purple btn-sm" id="fwBarrageBtn">🚀 Grand Finale</button>
            <button class="btn-pill btn-gold btn-sm" id="fwAutoBtn">Auto Show: ON</button>
            <button class="btn-pill btn-cyan btn-sm" id="fwFsBtn">⛶ Fullscreen</button>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector('#studioFwCanvas');
    const arena = root.querySelector('#fwArenaBox');
    activeFwEngine = new FireworksEngine(canvas, { autoLaunch: true, autoInterval: 950, sound: true, transparent: false, starCount: 90 });
    activeFwEngine.start();
    activeFwEngine.launch(arena.clientWidth * 0.35, 130);
    activeFwEngine.launch(arena.clientWidth * 0.65, 110);

    canvas.addEventListener('pointerdown', (e) => {
      const r = canvas.getBoundingClientRect();
      activeFwEngine.burstAt(e.clientX - r.left, e.clientY - r.top);
    });

    root.querySelectorAll('#fwPatterns .chip').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('#fwPatterns .chip').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFwEngine.setOptions({ pattern: btn.dataset.pat });
        activeFwEngine.launch(undefined, undefined, btn.dataset.pat);
      });
    });

    root.querySelectorAll('#fwColors .color-swatch').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('#fwColors .color-swatch').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeFwEngine.setOptions({ palette: btn.dataset.pal });
        activeFwEngine.launch();
      });
    });

    let auto = true;
    root.querySelector('#fwAutoBtn').addEventListener('click', (e) => {
      auto = !auto;
      activeFwEngine.setOptions({ autoLaunch: auto });
      e.currentTarget.textContent = `Auto Show: ${auto ? 'ON' : 'OFF'}`;
    });

    root.querySelector('#fwBarrageBtn').addEventListener('click', () => {
      ConfettiCannon.burst(70);
      for (let i = 0; i < 6; i++) {
        setTimeout(() => activeFwEngine && activeFwEngine.launch(), i * 190);
      }
    });

    root.querySelector('#fwFsBtn').addEventListener('click', () => {
      if (!document.fullscreenElement) arena.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.();
    });
  }

  /* ---- 2. CREATE NEW YEAR WISHES ---- */
  function renderWishes(root) {
    const saved = loadJSON(HNY_STORAGE.wishes, []);
    root.innerHTML = `
      <div class="studio-layout">
        <div class="studio-2col wide-right">
          <div class="studio-box">
            <h3 style="margin-bottom:12px">Write Your Personal 2027 Wish</h3>
            <div class="form-group">
              <label for="wishName">Your Name *</label>
              <input class="form-control" id="wishName" maxlength="40" placeholder="e.g. Aarav" />
              <div class="form-error" id="wishErr"></div>
            </div>
            <div class="form-group">
              <label for="wishMsg">Your New Year Message *</label>
              <textarea class="form-control" id="wishMsg" rows="4" maxlength="200" placeholder="Wishing you a sparkling, joyful, and successful 2027!"></textarea>
            </div>
            <div class="chip-group" style="margin-top:8px">
              <button class="btn-pill btn-pink btn-sm" id="genWishBtn">✨ Generate & Save Card</button>
              <button class="btn-pill btn-gold btn-sm" id="dlWishBtn">⬇ Download PNG</button>
              <button class="btn-pill btn-cyan btn-sm" id="shareWishBtn">🔗 Copy Share Text</button>
            </div>
          </div>
          <div>
            <canvas id="wishCanvas" class="wish-preview-canvas" width="960" height="600"></canvas>
          </div>
        </div>
        <div class="studio-box">
          <h4 style="margin-bottom:12px">Your Saved Wish Cards (${saved.length})</h4>
          <div class="saved-wishes-list" id="savedWishesList"></div>
        </div>
      </div>
    `;

    const canvas = root.querySelector('#wishCanvas');
    const nameInput = root.querySelector('#wishName');
    const msgInput = root.querySelector('#wishMsg');
    const errEl = root.querySelector('#wishErr');

    const redraw = () => drawGreetingCard(canvas, {
      sender: nameInput.value.trim(),
      recipient: 'Everyone I Love',
      message: msgInput.value.trim(),
      templateId: 'rose',
      title: 'Happy New Year 2027!'
    });
    redraw();
    nameInput.addEventListener('input', redraw);
    msgInput.addEventListener('input', redraw);

    const renderList = () => {
      const items = loadJSON(HNY_STORAGE.wishes, []);
      const box = root.querySelector('#savedWishesList');
      if (!items.length) {
        box.innerHTML = `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">💌</div><p>No saved wishes yet. Create your first 2027 wish card above!</p></div>`;
        return;
      }
      box.innerHTML = items.map((w, idx) => `
        <div class="saved-wish-item">
          <div style="font-weight:700;color:var(--gold-300);margin-bottom:4px">From ${escapeHTML(w.name)}</div>
          <p style="font-size:0.85rem;color:var(--text-secondary)">${escapeHTML(w.msg)}</p>
          <button class="chip" style="margin-top:8px;font-size:0.72rem" data-del-wish="${idx}">Remove</button>
        </div>
      `).join('');
      box.querySelectorAll('[data-del-wish]').forEach(btn => {
        btn.addEventListener('click', () => {
          const cur = loadJSON(HNY_STORAGE.wishes, []);
          cur.splice(Number(btn.dataset.delWish), 1);
          saveJSON(HNY_STORAGE.wishes, cur);
          renderList();
        });
      });
    };
    renderList();

    root.querySelector('#genWishBtn').addEventListener('click', () => {
      const name = nameInput.value.trim();
      const msg = msgInput.value.trim();
      if (!name || !msg) {
        errEl.textContent = 'Please enter both your name and a message.';
        return;
      }
      errEl.textContent = '';
      redraw();
      const items = loadJSON(HNY_STORAGE.wishes, []);
      items.unshift({ name, msg, date: new Date().toLocaleDateString() });
      saveJSON(HNY_STORAGE.wishes, items.slice(0, 12));
      renderList();
      ConfettiCannon.burst(60);
      CelebrationAudio.playSuccess();
      showToast('💌 Your New Year 2027 wish card is saved!');
    });

    root.querySelector('#dlWishBtn').addEventListener('click', async () => {
      const ok = await downloadCanvas(canvas, 'happy-new-year-2027-wish.png');
      if (ok) showToast('⬇ Wish card downloaded as PNG!');
    });

    root.querySelector('#shareWishBtn').addEventListener('click', async () => {
      const txt = `✨ Happy New Year 2027! ${msgInput.value.trim() || 'Wishing you joy and success!'} — ${nameInput.value.trim() || 'Friend'}`;
      try {
        await navigator.clipboard.writeText(txt);
        showToast('🔗 Greeting copied to clipboard!');
      } catch {
        showToast('✨ Share ready: ' + txt.slice(0, 48) + '...');
      }
    });
  }

  /* ---- 3. FORTUNE & LUCKY WHEEL ---- */
  function renderWheel(root) {
    const slices = HNY_DATA.wheelSlices;
    root.innerHTML = `
      <div class="studio-2col wide-left">
        <div class="wheel-stage">
          <div class="wheel-container">
            <div class="wheel-pointer"></div>
            <canvas id="luckyWheelCanvas" class="wheel-canvas" width="420" height="420"></canvas>
            <button class="wheel-center-btn" id="spinWheelBtn">SPIN</button>
          </div>
          <button class="btn-pill btn-gold" id="spinWheelCta">🎡 Spin for Your 2027 Fortune!</button>
        </div>
        <div class="studio-layout">
          <div class="fortune-result-card" id="fortuneResult">
            <div style="font-size:2.4rem">🔮</div>
            <h3>Ready to Reveal Your 2027 Luck?</h3>
            <p style="color:var(--text-secondary);font-size:0.9rem">Spin the wheel to discover your surprise across Love, Career, Success, Happiness, Travel, Health, Wealth & more!</p>
          </div>
          <div class="studio-box">
            <h4 style="margin-bottom:10px">Categories on the Wheel</h4>
            <div class="chip-group">
              ${slices.map(s => `<span class="chip" style="border-color:${s.color}">${s.icon} ${s.label}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    const canvas = root.querySelector('#luckyWheelCanvas');
    const ctx = canvas.getContext('2d');
    const cx = 210, cy = 210, r = 204;
    const arc = (Math.PI * 2) / slices.length;

    slices.forEach((s, i) => {
      const start = i * arc - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, start + arc);
      ctx.closePath();
      ctx.fillStyle = s.color;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 17px "Outfit", sans-serif';
      ctx.fillText(`${s.icon} ${s.label}`, r - 18, 6);
      ctx.restore();
    });

    const spin = () => {
      if (wheelSpinning) return;
      wheelSpinning = true;
      const winIndex = Math.floor(Math.random() * slices.length);
      const sliceDeg = 360 / slices.length;
      const targetAngle = 360 - (winIndex * sliceDeg + sliceDeg / 2);
      const spins = 5 * 360;
      wheelRotation = wheelRotation + spins + ((targetAngle - (wheelRotation % 360) + 360) % 360);
      canvas.style.transform = `rotate(${wheelRotation}deg)`;

      let ticks = 0;
      const tickInt = setInterval(() => {
        CelebrationAudio.playTick();
        if (++ticks > 16) clearInterval(tickInt);
      }, 220);

      setTimeout(() => {
        wheelSpinning = false;
        const win = slices[winIndex];
        root.querySelector('#fortuneResult').innerHTML = `
          <div style="font-size:3rem">${win.icon}</div>
          <div style="font-size:0.78rem;font-weight:800;letter-spacing:0.1em;color:var(--gold-300);text-transform:uppercase">2027 Fortune Unlocked</div>
          <h3 style="font-size:1.55rem;color:${win.color}">${win.label}</h3>
          <p style="font-size:0.95rem;color:var(--text-primary)">${win.message}</p>
        `;
        ConfettiCannon.burst(75);
        CelebrationAudio.playSuccess();
      }, 4550);
    };

    root.querySelector('#spinWheelBtn').addEventListener('click', spin);
    root.querySelector('#spinWheelCta').addEventListener('click', spin);
  }

  /* ---- 4. RESOLUTION MAKER ---- */
  function renderResolutions(root) {
    if (!localStorage.getItem(HNY_STORAGE.resolutions)) {
      saveJSON(HNY_STORAGE.resolutions, HNY_DATA.sampleResolutions);
    }
    root.innerHTML = `<div id="resStudioInner"></div>`;
    mountResolutionWidget(root.querySelector('#resStudioInner'));
  }

  /* ---- 5. MEMORY WALL ---- */
  function renderMemories(root) {
    root.innerHTML = `<div id="memStudioInner"></div>`;
    mountMemoryWidget(root.querySelector('#memStudioInner'));
  }

  /* ---- 6. CELEBRATION QUIZ ---- */
  function renderQuiz(root) {
    let idx = 0, score = 0, answered = false;
    const qs = HNY_DATA.quizQuestions;

    function showQ() {
      if (idx >= qs.length) {
        const pct = Math.round((score / qs.length) * 100);
        const badge = pct >= 80 ? '🏆 New Year Legend!' : pct >= 50 ? '✨ Party Star!' : '🎉 Celebration Explorer!';
        root.innerHTML = `
          <div class="studio-box quiz-card">
            <div style="font-size:4rem;margin-bottom:8px">${pct >= 80 ? '🏆' : '🎊'}</div>
            <h3 style="font-size:1.8rem">${badge}</h3>
            <p style="color:var(--gold-300);font-size:1.25rem;font-weight:800;margin:8px 0">Score: ${score} / ${qs.length} (${pct}%)</p>
            <p style="color:var(--text-secondary);margin-bottom:20px">Thank you for playing the 2027 Celebration Quiz!</p>
            <button class="btn-pill btn-purple" id="quizRestartBtn">↻ Play Again</button>
          </div>
        `;
        ConfettiCannon.burst(90);
        CelebrationAudio.playSuccess();
        root.querySelector('#quizRestartBtn').addEventListener('click', () => { idx = 0; score = 0; answered = false; showQ(); });
        return;
      }

      const item = qs[idx];
      answered = false;
      root.innerHTML = `
        <div class="studio-box quiz-card">
          <div class="quiz-meta">
            <span>Question ${idx + 1} of ${qs.length}</span>
            <span>Score: ${score}</span>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${(idx / qs.length) * 100}%"></div></div>
          <div class="quiz-question">${escapeHTML(item.q)}</div>
          <div class="quiz-options">
            ${item.options.map((opt, i) => `<button class="quiz-opt" data-opt="${i}">${String.fromCharCode(65 + i)}. ${escapeHTML(opt)}</button>`).join('')}
          </div>
          <div id="quizFact" style="margin-top:16px;min-height:24px;color:var(--text-secondary);font-size:0.9rem"></div>
          <div style="margin-top:14px"><button class="btn-pill btn-gold btn-sm" id="quizNextBtn" style="display:none">Next Question ▸</button></div>
        </div>
      `;

      const opts = root.querySelectorAll('.quiz-opt');
      const nextBtn = root.querySelector('#quizNextBtn');
      const factEl = root.querySelector('#quizFact');

      opts.forEach(btn => {
        btn.addEventListener('click', () => {
          if (answered) return;
          answered = true;
          const choice = Number(btn.dataset.opt);
          opts.forEach(b => b.disabled = true);
          if (choice === item.answer) {
            score++;
            btn.classList.add('correct');
            CelebrationAudio.playSuccess();
            factEl.innerHTML = `<strong style="color:#4ade80">Correct!</strong> ${escapeHTML(item.fact)}`;
          } else {
            btn.classList.add('wrong');
            opts[item.answer].classList.add('correct');
            CelebrationAudio.playWrong();
            factEl.innerHTML = `<strong style="color:#fb7185">Nice try!</strong> ${escapeHTML(item.fact)}`;
          }
          nextBtn.style.display = 'inline-flex';
          nextBtn.textContent = idx === qs.length - 1 ? 'See Final Score 🏆' : 'Next Question ▸';
        });
      });

      nextBtn.addEventListener('click', () => { idx++; showQ(); });
    }
    showQ();
  }

  /* ---- 7. GREETING GENERATOR ---- */
  function renderGreetings(root) {
    let selectedTpl = HNY_DATA.greetingTemplates[0].id;
    let selectedFont = 'Cinzel';
    root.innerHTML = `
      <div class="studio-2col wide-right">
        <div class="studio-box">
          <div class="form-group">
            <label for="grRecipient">Recipient Name</label>
            <input class="form-control" id="grRecipient" maxlength="40" value="Best Friend" />
          </div>
          <div class="form-group">
            <label for="grSender">Your Name</label>
            <input class="form-control" id="grSender" maxlength="40" value="With Love" />
          </div>
          <div class="form-group">
            <label for="grMsg">Custom Message</label>
            <textarea class="form-control" id="grMsg" rows="3" maxlength="200">May 2027 fill your days with magic, success, laughter, and unforgettable journeys!</textarea>
          </div>
          <div class="form-group">
            <label>Choose Font Style</label>
            <div class="chip-group" id="grFonts">
              <button class="chip active" data-font="Cinzel">Classic Serif</button>
              <button class="chip" data-font="Kaushan Script">Festive Script</button>
              <button class="chip" data-font="Outfit">Modern Bold</button>
            </div>
          </div>
          <div class="form-group">
            <label>Choose Card Template</label>
            <div class="template-grid" id="grTemplates">
              ${HNY_DATA.greetingTemplates.map((t, i) => `
                <button class="tpl-btn ${i === 0 ? 'active' : ''}" data-tpl="${t.id}" style="background:linear-gradient(135deg,${t.bg1},${t.bg2});color:${t.accent}">${t.name}</button>
              `).join('')}
            </div>
          </div>
          <button class="btn-pill btn-rose" style="width:100%" id="grDownloadBtn">⬇ Download Greeting Card (PNG)</button>
        </div>
        <div>
          <canvas id="grCanvas" class="wish-preview-canvas" width="960" height="600"></canvas>
        </div>
      </div>
    `;
    const canvas = root.querySelector('#grCanvas');
    const rec = root.querySelector('#grRecipient');
    const sen = root.querySelector('#grSender');
    const msg = root.querySelector('#grMsg');
    const draw = () => drawGreetingCard(canvas, {
      sender: sen.value.trim(),
      recipient: rec.value.trim(),
      message: msg.value.trim(),
      templateId: selectedTpl,
      fontStyle: selectedFont,
      title: 'Cheers to 2027!'
    });
    draw();
    [rec, sen, msg].forEach(el => el.addEventListener('input', draw));
    root.querySelectorAll('[data-tpl]').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('[data-tpl]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedTpl = btn.dataset.tpl;
        draw();
      });
    });
    root.querySelectorAll('[data-font]').forEach(btn => {
      btn.addEventListener('click', () => {
        root.querySelectorAll('[data-font]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedFont = btn.dataset.font;
        draw();
      });
    });
    root.querySelector('#grDownloadBtn').addEventListener('click', async () => {
      const ok = await downloadCanvas(canvas, `greeting-2027-${selectedTpl}.png`);
      if (ok) {
        ConfettiCannon.burst(45);
        showToast('🎨 Greeting card downloaded!');
      }
    });
  }

  /* ---- 8. MUSIC & CELEBRATION PLAYER ---- */
  function renderMusicPlayer(root) {
    const drawPlayer = (st) => {
      const tr = st.tracks[st.currentTrackIndex];
      root.innerHTML = `
        <div class="studio-box music-player-card">
          <div class="vinyl-disc ${st.isPlaying ? 'spinning' : ''}"></div>
          <h3 style="font-size:1.4rem">${tr.name}</h3>
          <p style="color:var(--text-secondary);font-size:0.9rem">${tr.mood} • ${tr.bpm}</p>
          <div class="eq-bars ${st.isPlaying ? 'active' : ''}">
            <span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>
          </div>
          <div class="player-controls">
            <button type="button" class="ctrl-circle" id="mpPrev" aria-label="Previous track"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M6 5h2.5v14H6V5zm3.5 7l9.5 6.5v-13L9.5 12z"/></svg></button>
            <button type="button" class="ctrl-circle play" id="mpPlay" aria-label="${st.isPlaying ? 'Pause' : 'Play'}">${st.isPlaying ? '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d="M6 5h4.5v14H6V5zm7.5 0H18v14h-4.5V5z"/></svg>' : '<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" style="margin-left:3px" aria-hidden="true"><path d="M7 4.5l12 7.5-12 7.5V4.5z"/></svg>'}</button>
            <button type="button" class="ctrl-circle" id="mpNext" aria-label="Next track"><svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M15.5 5H18v14h-2.5V5zM5 18.5L14.5 12 5 5.5v13z"/></svg></button>
          </div>
          <div style="display:flex;align-items:center;justify-content:center;gap:14px;flex-wrap:wrap;margin-top:8px">
            <label style="display:flex;align-items:center;gap:8px;font-size:0.86rem">
              🔊 Volume
              <input type="range" min="0" max="1" step="0.05" value="${st.volume}" id="mpVol" />
            </label>
            <button class="chip ${st.sfxEnabled ? 'active' : ''}" id="mpSfx">SFX: ${st.sfxEnabled ? 'ON' : 'OFF'}</button>
          </div>
          <div class="track-list">
            ${st.tracks.map((t, i) => `
              <button class="track-item ${i === st.currentTrackIndex ? 'active' : ''}" data-track="${i}">
                <span><strong>${i + 1}. ${t.name}</strong> <small style="color:var(--text-muted)">— ${t.mood}</small></span>
                <span>${i === st.currentTrackIndex && st.isPlaying ? '🔊 Playing' : '▶'}</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;
      root.querySelector('#mpPlay').addEventListener('click', () => CelebrationAudio.toggleMusic());
      root.querySelector('#mpPrev').addEventListener('click', () => CelebrationAudio.prevTrack());
      root.querySelector('#mpNext').addEventListener('click', () => CelebrationAudio.nextTrack());
      root.querySelector('#mpVol').addEventListener('input', (e) => CelebrationAudio.setVolume(e.target.value));
      root.querySelector('#mpSfx').addEventListener('click', () => CelebrationAudio.toggleSfx());
      root.querySelectorAll('[data-track]').forEach(btn => {
        btn.addEventListener('click', () => CelebrationAudio.selectTrack(Number(btn.dataset.track)));
      });
    };
    drawPlayer(CelebrationAudio.getState());
    musicUnsub = CelebrationAudio.onChange(drawPlayer);
  }

  /* ---- 9. NEW YEAR PHOTO BOOTH ---- */
  function renderPhotoBooth(root) {
    let imgObj = null;
    let frame = 'gold';
    let filter = 'none';
    let placedStickers = [{ emoji: '🎆', x: 0.14, y: 0.18 }, { emoji: '🥂', x: 0.86, y: 0.18 }];
    let caption = 'Happy New Year 2027!';

    root.innerHTML = `
      <div class="studio-2col wide-right">
        <div class="studio-box">
          <div class="form-group">
            <label for="pbFile">Upload Your Photo <small style="color:var(--gold-300)">(JPG, PNG, WebP • Max 2 MB)</small></label>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" class="form-control" id="pbFile" />
            <div class="form-error" id="pbFileErr" aria-live="polite"></div>
          </div>
          <div class="form-group">
            <label for="pbCaption">Festive Text Overlay</label>
            <input class="form-control" id="pbCaption" maxlength="42" value="Happy New Year 2027!" />
          </div>
          <div class="form-group">
            <label>Frame Style</label>
            <div class="chip-group" id="pbFrames">
              <button class="chip active" data-frame="gold">Golden Luxe</button>
              <button class="chip" data-frame="neon">Neon Party</button>
              <button class="chip" data-frame="midnight">Royal Stars</button>
            </div>
          </div>
          <div class="form-group">
            <label>Photo Effect</label>
            <div class="chip-group" id="pbFilters">
              <button class="chip active" data-filter="none">Normal</button>
              <button class="chip" data-filter="warm">Golden Warm</button>
              <button class="chip" data-filter="cool">Cyber Blue</button>
              <button class="chip" data-filter="bw">Classic Noir</button>
            </div>
          </div>
          <div class="form-group">
            <label>Tap Stickers to Add</label>
            <div class="sticker-tray">
              ${HNY_DATA.boothStickers.map(st => `<button class="sticker-btn" data-st="${st}">${st}</button>`).join('')}
            </div>
          </div>
          <div class="chip-group">
            <button class="btn-pill btn-orange btn-sm" id="pbDownload">⬇ Download Photo</button>
            <button class="chip" id="pbClearSt">Clear Stickers</button>
          </div>
        </div>
        <div>
          <canvas id="pbCanvas" class="photobooth-canvas" width="800" height="600"></canvas>
        </div>
      </div>
    `;

    const canvas = root.querySelector('#pbCanvas');
    const ctx = canvas.getContext('2d');

    const drawBooth = () => {
      const w = canvas.width, h = canvas.height;
      ctx.save();
      ctx.clearRect(0, 0, w, h);

      // Background or uploaded photo
      const fMap = {
        none: 'none',
        warm: 'sepia(0.35) saturate(1.4) brightness(1.06)',
        cool: 'hue-rotate(15deg) saturate(1.35) contrast(1.08)',
        bw: 'grayscale(1) contrast(1.15)'
      };
      ctx.filter = fMap[filter] || 'none';
      if (imgObj) {
        const scale = Math.max(w / imgObj.width, h / imgObj.height);
        const dw = imgObj.width * scale, dh = imgObj.height * scale;
        ctx.drawImage(imgObj, (w - dw) / 2, (h - dh) / 2, dw, dh);
      } else {
        // Pure Canvas festive backdrop (never taints canvas on file:// so Download ALWAYS works!)
        const bg = ctx.createLinearGradient(0, 0, w, h);
        bg.addColorStop(0, '#0c0828');
        bg.addColorStop(0.5, '#1f104e');
        bg.addColorStop(1, '#09193d');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);

        const orbs = [
          [160, 140, 120, 'rgba(245,179,1,0.22)'],
          [640, 150, 140, 'rgba(168,85,247,0.26)'],
          [400, 320, 210, 'rgba(56,189,248,0.18)'],
          [220, 420, 100, 'rgba(236,72,153,0.2)'],
          [610, 430, 110, 'rgba(255,224,102,0.18)']
        ];
        orbs.forEach(([ox, oy, r, c]) => {
          const g = ctx.createRadialGradient(ox, oy, 4, ox, oy, r);
          g.addColorStop(0, c);
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fill();
        });

        for (let i = 0; i < 48; i++) {
          ctx.fillStyle = i % 3 === 0 ? '#ffe066' : i % 3 === 1 ? '#f472b6' : '#ffffff';
          ctx.globalAlpha = 0.35 + (i % 5) * 0.13;
          ctx.beginPath();
          ctx.arc((i * 157 + 41) % w, (i * 89 + 29) % (h - 90), (i % 3) + 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        ctx.fillStyle = 'rgba(255,248,210,0.92)';
        ctx.font = '700 28px "Outfit", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('Upload Your Photo to Customize ✨', w / 2, h / 2 - 10);
        ctx.fillStyle = 'rgba(207,214,246,0.8)';
        ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
        ctx.fillText('JPG, PNG, WebP or GIF • Max 2 MB', w / 2, h / 2 + 24);
      }
      ctx.filter = 'none';

      // Frame overlay
      const frameColor = frame === 'gold' ? '#ffe066' : frame === 'neon' ? '#38bdf8' : '#c084fc';
      ctx.strokeStyle = frameColor;
      ctx.lineWidth = 20;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      ctx.strokeStyle = 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 3;
      ctx.strokeRect(26, 26, w - 52, h - 52);

      // Bottom banner
      const bGrad = ctx.createLinearGradient(0, h - 98, 0, h - 20);
      bGrad.addColorStop(0, 'rgba(6,7,26,0)');
      bGrad.addColorStop(1, 'rgba(6,7,26,0.88)');
      ctx.fillStyle = bGrad;
      ctx.fillRect(20, h - 110, w - 40, 90);
      ctx.fillStyle = frameColor;
      ctx.font = 'bold 38px "Kaushan Script", cursive, Georgia';
      ctx.textAlign = 'center';
      ctx.fillText(caption, w / 2, h - 42);

      // Placed stickers
      ctx.font = '56px sans-serif';
      placedStickers.forEach(s => ctx.fillText(s.emoji, s.x * w, s.y * h));
      ctx.restore();
    };

    // Draw crisp untainted default festive canvas immediately
    drawBooth();

    const pbFileErr = root.querySelector('#pbFileErr');
    root.querySelector('#pbFile').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const check = validateImageFile(file);
      if (!check.ok) {
        pbFileErr.textContent = check.error;
        showToast('⚠️ ' + check.error);
        e.target.value = '';
        return;
      }
      pbFileErr.textContent = '';
      try {
        const dataUrl = await readImageAsDataURL(file, { compress: false });
        const im = new Image();
        im.onerror = () => {
          pbFileErr.textContent = 'Could not load this image. Please try another file.';
          showToast('⚠️ Could not decode image file.');
        };
        im.onload = () => {
          imgObj = im;
          drawBooth();
          showToast(`📸 Photo loaded (${formatFileSize(file.size)})!`);
        };
        im.src = dataUrl;
      } catch (err) {
        pbFileErr.textContent = err.message;
        showToast('⚠️ ' + err.message);
      }
    });

    root.querySelector('#pbCaption').addEventListener('input', (e) => { caption = e.target.value; drawBooth(); });
    root.querySelectorAll('[data-frame]').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll('[data-frame]').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); frame = b.dataset.frame; drawBooth();
    }));
    root.querySelectorAll('[data-filter]').forEach(b => b.addEventListener('click', () => {
      root.querySelectorAll('[data-filter]').forEach(x => x.classList.remove('active'));
      b.classList.add('active'); filter = b.dataset.filter; drawBooth();
    }));
    root.querySelectorAll('[data-st]').forEach(b => b.addEventListener('click', () => {
      placedStickers.push({ emoji: b.dataset.st, x: 0.14 + Math.random() * 0.72, y: 0.16 + Math.random() * 0.56 });
      drawBooth();
    }));
    root.querySelector('#pbClearSt').addEventListener('click', () => { placedStickers = []; drawBooth(); });
    root.querySelector('#pbDownload').addEventListener('click', async () => {
      const ok = await downloadCanvas(canvas, 'new-year-2027-photobooth.png');
      if (ok) showToast('📸 Photo Booth picture downloaded!');
    });
  }

  /* ---- 10. GLOBAL CELEBRATION WALL ---- */
  function renderGlobalWall(root) {
    root.innerHTML = `<div id="globalStudioInner"></div>`;
    mountGlobalWallWidget(root.querySelector('#globalStudioInner'));
  }

  return { open, close };
})();

/* ==========================================================================
   REUSABLE WIDGETS (Used both in Embedded Sections & Inside Activity Modals)
   ========================================================================== */
function mountResolutionWidget(container) {
  if (!container) return;
  let filter = 'all';
  let editId = null;

  const getItems = () => loadJSON(HNY_STORAGE.resolutions, HNY_DATA.sampleResolutions);
  const render = () => {
    const all = getItems();
    const doneCount = all.filter(i => i.done).length;
    const pct = all.length ? Math.round((doneCount / all.length) * 100) : 0;
    const shown = all.filter(i => filter === 'all' ? true : filter === 'done' ? i.done : !i.done);

    container.innerHTML = `
      <div class="studio-layout">
        <div class="studio-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:8px;flex-wrap:wrap">
            <h3 style="font-size:1.1rem">🎯 2027 Goal Progress</h3>
            <strong style="color:var(--emerald-400)">${doneCount}/${all.length} completed (${pct}%)</strong>
          </div>
          <div class="progress-track"><div class="progress-fill" style="width:${pct}%;background:linear-gradient(90deg,#10b981,#38bdf8,#ffe066)"></div></div>
          <form id="resForm" style="display:grid;grid-template-columns:1fr 130px auto;gap:8px;margin-top:16px">
            <input class="form-control" name="title" maxlength="90" placeholder="${editId ? 'Update resolution...' : 'Add a bold 2027 resolution...'}" required />
            <select class="form-control" name="cat">
              <option>Growth</option><option>Health</option><option>Career</option>
              <option>Travel</option><option>Finance</option><option>Mindset</option>
            </select>
            <button type="submit" class="btn-pill btn-emerald btn-sm">${editId ? 'Save' : '+ Add'}</button>
          </form>
        </div>
        <div class="chip-group">
          <button class="chip ${filter === 'all' ? 'active' : ''}" data-rf="all">All (${all.length})</button>
          <button class="chip ${filter === 'active' ? 'active' : ''}" data-rf="active">In Progress (${all.length - doneCount})</button>
          <button class="chip ${filter === 'done' ? 'active' : ''}" data-rf="done">Completed (${doneCount})</button>
        </div>
        <div class="res-list">
          ${shown.length ? shown.map(item => `
            <div class="res-item ${item.done ? 'done' : ''}">
              <button class="res-check" data-toggle="${escapeHTML(item.id)}" aria-label="Toggle goal">${item.done ? '✓' : ''}</button>
              <div class="res-info">
                <div class="res-cat">${escapeHTML(item.cat)}</div>
                <div class="res-title">${escapeHTML(item.title)}</div>
              </div>
              <div class="res-actions">
                <button class="icon-btn" data-edit="${escapeHTML(item.id)}" aria-label="Edit goal">✏️</button>
                <button class="icon-btn danger" data-del="${escapeHTML(item.id)}" aria-label="Delete goal">🗑️</button>
              </div>
            </div>
          `).join('') : `<div class="empty-state"><div class="empty-icon">🌱</div><p>No goals in this view yet. Add your first 2027 dream above!</p></div>`}
        </div>
      </div>
    `;

    const form = container.querySelector('#resForm');
    if (editId) {
      const target = all.find(x => x.id === editId);
      if (target) {
        form.title.value = target.title;
        form.cat.value = target.cat;
      }
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = form.title.value.trim();
      if (!title) return;
      const list = getItems();
      if (editId) {
        const t = list.find(x => x.id === editId);
        if (t) { t.title = title; t.cat = form.cat.value; }
        editId = null;
        showToast('✅ Resolution updated!');
      } else {
        list.unshift({ id: 'res-' + Date.now(), title, cat: form.cat.value, done: false });
        CelebrationAudio.playChime();
        showToast('🎯 New 2027 resolution added!');
      }
      saveJSON(HNY_STORAGE.resolutions, list);
      render();
      syncAllResolutions();
    });

    container.querySelectorAll('[data-rf]').forEach(b => b.addEventListener('click', () => { filter = b.dataset.rf; render(); }));
    container.querySelectorAll('[data-toggle]').forEach(b => b.addEventListener('click', () => {
      const list = getItems();
      const t = list.find(x => x.id === b.dataset.toggle);
      if (t) {
        t.done = !t.done;
        if (t.done) { ConfettiCannon.burst(40); CelebrationAudio.playSuccess(); }
      }
      saveJSON(HNY_STORAGE.resolutions, list);
      render();
      syncAllResolutions();
    }));
    container.querySelectorAll('[data-edit]').forEach(b => b.addEventListener('click', () => { editId = b.dataset.edit; render(); }));
    container.querySelectorAll('[data-del]').forEach(b => b.addEventListener('click', () => {
      const list = getItems().filter(x => x.id !== b.dataset.del);
      saveJSON(HNY_STORAGE.resolutions, list);
      render();
      syncAllResolutions();
    }));
  };
  render();
  container._rerender = render;
}

function syncAllResolutions() {
  document.querySelectorAll('#embeddedResolutions').forEach(el => el._rerender && el._rerender());
}

function mountMemoryWidget(container) {
  if (!container) return;
  const getItems = () => loadJSON(HNY_STORAGE.memories, HNY_DATA.sampleMemories);

  const render = () => {
    const items = getItems();
    container.innerHTML = `
      <div class="studio-layout">
        <div class="upload-zone" id="memUploadZone">
          <div style="font-size:2rem;margin-bottom:4px">📸</div>
          <strong>Upload a Memorable Photo</strong>
          <p style="font-size:0.82rem;color:var(--text-secondary);margin-top:2px">Click to select an image &amp; add a festive caption</p>
          <small style="display:inline-block;margin-top:6px;padding:2px 10px;border-radius:99px;background:rgba(255,212,59,0.16);border:1px solid rgba(255,212,59,0.45);color:var(--gold-300);font-size:0.72rem;font-weight:700">JPG, PNG, WebP or GIF • Max 2 MB</small>
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" id="memFileInput" class="sr-only" />
        </div>
        <div class="form-error" id="memFileErr" aria-live="polite" style="margin-top:-10px"></div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <input class="form-control" id="memCaption" maxlength="80" placeholder="Add a caption for your next uploaded photo..." style="flex:1;min-width:180px" />
          <button class="btn-pill btn-cyan btn-sm" id="memTriggerBtn">Upload Photo</button>
        </div>
        <div class="memory-grid">
          ${items.length ? items.map(m => `
            <div class="polaroid-card">
              <button type="button" class="polaroid-remove" data-rm-mem="${escapeHTML(m.id)}" aria-label="Remove memory"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
              <img src="${escapeHTML(m.img)}" alt="${escapeHTML(m.caption)}" data-preview-mem="${escapeHTML(m.id)}" />
              <div class="polaroid-caption">${escapeHTML(m.caption)}</div>
              <div class="polaroid-date">${escapeHTML(m.date)}</div>
            </div>
          `).join('') : `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">🖼️</div><p>No memories yet. Upload your first photo above!</p></div>`}
        </div>
      </div>
    `;

    const fileInput = container.querySelector('#memFileInput');
    const capInput = container.querySelector('#memCaption');
    const memErr = container.querySelector('#memFileErr');
    container.querySelector('#memUploadZone').addEventListener('click', () => fileInput.click());
    container.querySelector('#memTriggerBtn').addEventListener('click', () => fileInput.click());

    fileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const check = validateImageFile(file);
      if (!check.ok) {
        if (memErr) memErr.textContent = check.error;
        showToast('⚠️ ' + check.error);
        e.target.value = '';
        return;
      }
      if (memErr) memErr.textContent = '';
      try {
        // Compress smoothly so multiple 2 MB uploads fit safely inside localStorage!
        const dataUrl = await readImageAsDataURL(file, { compress: true, maxDim: 1080, quality: 0.8 });
        const list = getItems();
        list.unshift({
          id: 'mem-' + Date.now(),
          img: dataUrl,
          caption: capInput.value.trim() || 'Unforgettable moment ✨',
          date: new Date().toLocaleDateString()
        });
        const ok = saveJSON(HNY_STORAGE.memories, list);
        if (!ok) {
          if (memErr) memErr.textContent = 'Browser storage is full. Please remove an older memory and try again.';
          showToast('⚠️ Browser storage is full — remove an older memory first.');
          e.target.value = '';
          return;
        }
        capInput.value = '';
        e.target.value = '';
        render();
        syncAllMemories();
        ConfettiCannon.burst(40);
        showToast(`📸 Memory saved (${formatFileSize(file.size)})!`);
      } catch (err) {
        if (memErr) memErr.textContent = err.message;
        showToast('⚠️ ' + err.message);
        e.target.value = '';
      }
    });

    container.querySelectorAll('[data-rm-mem]').forEach(btn => {
      btn.addEventListener('click', () => {
        saveJSON(HNY_STORAGE.memories, getItems().filter(x => x.id !== btn.dataset.rmMem));
        render();
        syncAllMemories();
      });
    });

    container.querySelectorAll('[data-preview-mem]').forEach(img => {
      img.addEventListener('click', () => {
        const item = getItems().find(x => x.id === img.dataset.previewMem);
        if (item) openLightbox(item.img, item.caption, item.date);
      });
    });
  };
  render();
  container._rerender = render;
}

function syncAllMemories() {
  document.querySelectorAll('#embeddedMemories').forEach(el => el._rerender && el._rerender());
}

function mountGlobalWallWidget(container) {
  if (!container) return;
  const countryCodeMap = {
    'united states': 'US', 'usa': 'US', 'america': 'US',
    'united kingdom': 'GB', 'uk': 'GB', 'england': 'GB',
    'india': 'IN', 'canada': 'CA', 'australia': 'AU',
    'japan': 'JP', 'brazil': 'BR', 'france': 'FR',
    'germany': 'DE', 'uae': 'AE', 'dubai': 'AE'
  };
  const likedIds = new Set(loadJSON('hny2027_liked_wishes_v1', []));
  const getWishes = () => {
    const custom = loadJSON(HNY_STORAGE.globalWishes, []);
    return [...custom, ...HNY_DATA.globalWishesSeed];
  };
  let selectedId = HNY_DATA.globalWishesSeed[2].id; // Default highlight: India / global center
  let popupOpen = true;

  const render = () => {
    const all = getWishes();
    const selIndex = Math.max(0, all.findIndex(w => w.id === selectedId));
    const selected = all[selIndex] || all[0];
    selectedId = selected.id;

    // Keep popup safely inside map viewport bounds horizontally & vertically
    const px = Math.min(82, Math.max(18, Number(selected.x || 50)));
    const py = Number(selected.y || 50);
    const flipDown = py < 44;

    const isLiked = likedIds.has(selected.id);
    const likeCount = (Number(selected.likes) || 0) + (isLiked ? 1 : 0);

    // Animated golden connection arcs between iconic hubs
    const arcPairs = [
      ['gw4', 'gw1'], ['gw1', 'gw7'], ['gw1', 'gw2'],
      ['gw2', 'gw8'], ['gw8', 'gw9'], ['gw9', 'gw10'],
      ['gw10', 'gw3'], ['gw3', 'gw6'], ['gw3', 'gw5']
    ];
    const arcPaths = arcPairs.map(([aId, bId]) => {
      const a = all.find(x => x.id === aId);
      const b = all.find(x => x.id === bId);
      if (!a || !b) return '';
      const x1 = a.x * 10, y1 = a.y * 5.625;
      const x2 = b.x * 10, y2 = b.y * 5.625;
      const mx = (x1 + x2) / 2;
      const my = Math.min(y1, y2) - Math.max(24, Math.abs(x2 - x1) * 0.18);
      return `<path class="map-arc-line" d="M${x1.toFixed(1)},${y1.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}"/>`;
    }).join('');

    container.innerHTML = `
      <div class="studio-layout">
        <div class="world-map-box">
          <div class="world-map-stage">
            <img src="assets/world-map.png" alt="Interactive World Celebration Map" class="world-map-img" />
            <svg class="world-map-arcs" viewBox="0 0 1000 562.5" preserveAspectRatio="none" aria-hidden="true">
              ${arcPaths}
            </svg>

            <div class="map-pins-layer">
              ${all.slice(0, 16).map(w => `
                <button
                  type="button"
                  class="map-flag-pin ${w.id === selected.id && popupOpen ? 'active' : ''}"
                  data-pin="${escapeHTML(w.id)}"
                  style="left:${Number(w.x || 50)}%; top:${Number(w.y || 50)}%;"
                  title="${escapeHTML(w.country)}${w.city ? ' — ' + escapeHTML(w.city) : ''}"
                  aria-label="View wish from ${escapeHTML(w.country)}"
                >
                  <span class="map-flag-pin-inner">${renderFlag(w.code)}</span>
                </button>
              `).join('')}

              ${popupOpen ? `
                <div class="map-popup-card ${flipDown ? 'flip-down' : ''}" style="left:${px}%; top:${py}%;" role="dialog" aria-label="Wish from ${escapeHTML(selected.country)}">
                  <div class="map-popup-head">
                    <div class="map-popup-flag">${renderFlag(selected.code)}</div>
                    <div class="map-popup-meta">
                      <strong>${escapeHTML(selected.country)}</strong>
                      <span>${escapeHTML(selected.city || 'Celebration Hub')} • ${escapeHTML(selected.name)}</span>
                    </div>
                    <button type="button" class="map-popup-close" id="mapPopupClose" aria-label="Close popup"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
                  </div>
                  <div class="map-popup-greeting">✨ ${escapeHTML(selected.greeting || 'Happy New Year 2027!')}</div>
                  <p class="map-popup-wish">“${escapeHTML(selected.wish)}”</p>
                  <div class="map-popup-foot">
                    <span>#${selIndex + 1} of ${all.length} wishes</span>
                    <button type="button" class="map-like-btn ${isLiked ? 'liked' : ''}" id="mapLikeBtn">
                      ${isLiked ? '❤️' : '🤍'} ${likeCount}
                    </button>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>

          <div class="map-hud-bar">
            <div class="map-flag-strip" aria-label="Quick select country">
              ${all.slice(0, 12).map(w => `
                <button type="button" class="map-strip-btn ${w.id === selected.id && popupOpen ? 'active' : ''}" data-pin="${escapeHTML(w.id)}" title="${escapeHTML(w.country)}" aria-label="${escapeHTML(w.country)}">
                  <span class="map-strip-inner">${renderFlag(w.code)}</span>
                </button>
              `).join('')}
            </div>
            <div class="map-nav-btns">
              <button type="button" class="chip" id="mapPrevBtn" aria-label="Previous country">◀ Prev</button>
              <button type="button" class="chip" id="mapNextBtn" aria-label="Next country">Next ▶</button>
            </div>
          </div>
        </div>

        <form id="globalWishForm" class="studio-box" style="display:grid;grid-template-columns:1fr 1fr 1.6fr auto;gap:10px;align-items:end">
          <div class="form-group" style="margin:0">
            <label>Your Name</label>
            <input class="form-control" name="name" maxlength="30" placeholder="Your name" required />
          </div>
          <div class="form-group" style="margin:0">
            <label>Country</label>
            <input class="form-control" name="country" maxlength="30" placeholder="e.g. India" required />
          </div>
          <div class="form-group" style="margin:0">
            <label>2027 Wish (saved locally)</label>
            <input class="form-control" name="wish" maxlength="120" placeholder="Send joy to the world..." required />
          </div>
          <button type="submit" class="btn-pill btn-cyan btn-sm">Add Wish</button>
        </form>

        <p style="font-size:0.78rem;color:var(--text-muted);text-align:center">
          🔒 Privacy note: This static celebration wall saves your submitted wishes locally in your browser via <code>localStorage</code> with no external tracking.
        </p>

        <div class="global-wish-grid">
          ${all.map(w => `
            <div class="global-wish-card" data-card-pin="${escapeHTML(w.id)}">
              <div class="global-wish-card-head">
                <span class="wish-flag-badge">${renderFlag(w.code)}</span>
                <span>${escapeHTML(w.country)}</span>
                <small style="margin-left:auto;color:var(--gold-300)">${escapeHTML(w.name)}</small>
              </div>
              <p style="font-size:0.84rem;color:var(--text-secondary)">“${escapeHTML(w.wish)}”</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    const selectPin = (id) => {
      selectedId = id;
      popupOpen = true;
      CelebrationAudio.playTick();
      render();
    };

    container.querySelectorAll('[data-pin]').forEach(btn => {
      btn.addEventListener('click', () => selectPin(btn.dataset.pin));
    });
    container.querySelectorAll('[data-card-pin]').forEach(card => {
      card.addEventListener('click', () => {
        selectPin(card.dataset.cardPin);
        container.querySelector('.world-map-box')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      });
    });

    container.querySelector('#mapPopupClose')?.addEventListener('click', () => {
      popupOpen = false;
      render();
    });

    container.querySelector('#mapPrevBtn')?.addEventListener('click', () => {
      const nextIdx = (selIndex - 1 + all.length) % all.length;
      selectPin(all[nextIdx].id);
    });
    container.querySelector('#mapNextBtn')?.addEventListener('click', () => {
      const nextIdx = (selIndex + 1) % all.length;
      selectPin(all[nextIdx].id);
    });

    container.querySelector('#mapLikeBtn')?.addEventListener('click', () => {
      if (likedIds.has(selected.id)) likedIds.delete(selected.id);
      else {
        likedIds.add(selected.id);
        CelebrationAudio.playChime();
      }
      saveJSON('hny2027_liked_wishes_v1', [...likedIds]);
      render();
    });

    container.querySelector('#globalWishForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const f = e.currentTarget;
      const country = f.country.value.trim();
      const code = countryCodeMap[country.toLowerCase()] || 'GL';
      const match = HNY_DATA.globalWishesSeed.find(s => s.code === code);
      const entry = {
        id: 'gw-' + Date.now(),
        name: f.name.value.trim(),
        country,
        city: 'Local Wish',
        greeting: 'Happy New Year 2027!',
        code,
        likes: 1,
        x: match ? Math.min(92, Math.max(8, match.x + (Math.random() - 0.5) * 4)) : 18 + Math.random() * 68,
        y: match ? Math.min(84, Math.max(16, match.y + (Math.random() - 0.5) * 4)) : 22 + Math.random() * 52,
        wish: f.wish.value.trim()
      };
      if (!entry.name || !entry.country || !entry.wish) return;
      const custom = loadJSON(HNY_STORAGE.globalWishes, []);
      custom.unshift(entry);
      saveJSON(HNY_STORAGE.globalWishes, custom);
      selectedId = entry.id;
      popupOpen = true;
      render();
      syncAllGlobalWalls();
      ConfettiCannon.burst(55);
      CelebrationAudio.playSuccess();
      showToast('🌍 Your wish is glowing on the Global Map!');
    });
  };
  render();
  container._rerender = render;
}

function syncAllGlobalWalls() {
  document.querySelectorAll('#embeddedGlobalWall').forEach(el => el._rerender && el._rerender());
}

/* Surprise Box Reveal */
function openSurpriseBox() {
  const s = HNY_DATA.surprises[Math.floor(Math.random() * HNY_DATA.surprises.length)];
  const modal = document.getElementById('surpriseModal');
  document.getElementById('surpriseRevealContent').innerHTML = `
    <div class="surprise-reveal">
      <div class="surprise-reveal-emoji">${s.icon}</div>
      <div class="surprise-reveal-badge">${escapeHTML(s.type)}</div>
      <h3 style="font-size:1.7rem;color:#ffe066;margin-bottom:10px">${escapeHTML(s.title)}</h3>
      <p style="font-size:1rem;color:var(--text-primary);max-width:460px;margin:0 auto 22px">${escapeHTML(s.text)}</p>
      <div class="chip-group" style="justify-content:center">
        <button class="btn-pill btn-gold btn-sm" id="openAnotherGift">🎁 Open Another</button>
        <button class="btn-pill btn-purple btn-sm" id="closeGiftBtn">Keep Celebrating</button>
      </div>
    </div>
  `;
  modal.classList.add('open');
  document.body.classList.add('no-scroll');
  ConfettiCannon.burst(110);
  CelebrationAudio.playMidnightFanfare();
  modal.querySelector('#openAnotherGift').addEventListener('click', openSurpriseBox);
  modal.querySelector('#closeGiftBtn').addEventListener('click', () => {
    modal.classList.remove('open');
    document.body.classList.remove('no-scroll');
  });
}

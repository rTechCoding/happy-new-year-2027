/* ==========================================================================
   CANVAS FIREWORKS, STARS & CONFETTI ENGINE
   Powers: Hero Ambient Fireworks, Interactive Fireworks Show, Midnight Finale,
           and Global Confetti Cannon Bursts 
   ========================================================================== */

class FireworksEngine {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.opts = Object.assign({
      autoLaunch: true,
      autoInterval: 1100,
      starCount: 70,
      sound: false,
      pattern: 'peony',
      palette: 'festive',
      transparent: true
    }, options);

    this.palettes = {
      festive: ['#ffe066', '#f472b6', '#a855f7', '#38bdf8', '#fb923c', '#34d399'],
      gold:    ['#fff7c2', '#ffe066', '#fbbf24', '#f59e0b', '#ffffff'],
      neon:    ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#2dd4bf'],
      royal:   ['#e879f9', '#a855f7', '#60a5fa', '#ffe066', '#f43f5e'],
      emerald: ['#34d399', '#2dd4bf', '#ffe066', '#67e8f9', '#ffffff']
    };

    this.rockets = [];
    this.particles = [];
    this.stars = [];
    this.running = false;
    this.raf = null;
    this.lastLaunch = 0;

    this.resize();
    this.initStars();
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = Math.max(1, rect.width || window.innerWidth);
    this.h = Math.max(1, rect.height || window.innerHeight);
    this.canvas.width = Math.floor(this.w * dpr);
    this.canvas.height = Math.floor(this.h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  initStars() {
    this.stars = Array.from({ length: this.opts.starCount }, () => ({
      x: Math.random() * this.w,
      y: Math.random() * this.h * 0.85,
      r: Math.random() * 1.8 + 0.4,
      a: Math.random() * 0.75 + 0.2,
      speed: Math.random() * 0.02 + 0.008,
      phase: Math.random() * Math.PI * 2,
      hue: Math.random() > 0.35 ? '#fff6cc' : '#c4b5fd'
    }));
  }

  pickColor() {
    const list = this.palettes[this.opts.palette] || this.palettes.festive;
    return list[Math.floor(Math.random() * list.length)];
  }

  launch(targetX, targetY, customPattern = null) {
    const x = targetX !== undefined ? targetX : this.w * (0.12 + Math.random() * 0.76);
    const y = targetY !== undefined ? targetY : this.h * (0.14 + Math.random() * 0.36);
    const startX = x + (Math.random() - 0.5) * 90;
    const startY = this.h + 10;
    this.rockets.push({
      x: startX,
      y: startY,
      tx: x,
      ty: y,
      vx: (x - startX) / 28,
      vy: (y - startY) / 28,
      color: this.pickColor(),
      pattern: customPattern || this.opts.pattern,
      trail: []
    });
  }

  explode(x, y, baseColor, pattern) {
    if (this.opts.sound && typeof CelebrationAudio !== 'undefined') {
      CelebrationAudio.playFireworkPop();
    }

    const useColor = () => Math.random() > 0.35 ? baseColor : this.pickColor();
    const count = pattern === 'willow' ? 68 : pattern === 'heart' ? 60 : pattern === 'ring' ? 48 : 64;

    for (let i = 0; i < count; i++) {
      let vx, vy, decay = 0.014 + Math.random() * 0.012, gravity = 0.045, drag = 0.975, size = 2.1 + Math.random() * 1.6;
      if (pattern === 'heart') {
        const t = (i / count) * Math.PI * 2;
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
        vx = hx * 0.24;
        vy = hy * 0.24;
        gravity = 0.02;
        decay = 0.014;
      } else if (pattern === 'ring') {
        const angle = (i / count) * Math.PI * 2;
        const speed = 4.2 + Math.random() * 0.4;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
        gravity = 0.028;
      } else if (pattern === 'willow') {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.4 + Math.random() * 3.8;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed - 0.8;
        gravity = 0.075;
        decay = 0.009 + Math.random() * 0.006;
        drag = 0.96;
        size = 2.2;
      } else if (pattern === 'chrysanthemum') {
        const angle = (i / count) * Math.PI * 2;
        const layer = i % 2 === 0 ? 5.2 : 3.0;
        vx = Math.cos(angle) * layer;
        vy = Math.sin(angle) * layer;
        decay = 0.013;
      } else {
        // Peony / random spherical burst
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.2 + Math.random() * 4.8;
        vx = Math.cos(angle) * speed;
        vy = Math.sin(angle) * speed;
      }

      this.particles.push({
        x, y, vx, vy,
        color: pattern === 'willow' ? '#ffe680' : useColor(),
        alpha: 1,
        decay,
        gravity,
        drag,
        size,
        prevX: x,
        prevY: y
      });
    }
    // Flash ring
    this.particles.push({ x, y, vx: 0, vy: 0, color: '#fff', alpha: 0.7, decay: 0.08, gravity: 0, drag: 1, size: 18, flash: true });
  }

  burstAt(x, y, pattern = null) {
    this.explode(x, y, this.pickColor(), pattern || this.opts.pattern);
  }

  setOptions(partial) {
    Object.assign(this.opts, partial);
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastLaunch = performance.now();
    const loop = (now) => {
      if (!this.running) return;
      this.step(now);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  stop() {
    this.running = false;
    if (this.raf) cancelAnimationFrame(this.raf);
  }

  destroy() {
    this.stop();
    window.removeEventListener('resize', this._onResize);
  }

  step(now) {
    const ctx = this.ctx;
    if (this.opts.transparent) {
      ctx.clearRect(0, 0, this.w, this.h);
    } else {
      ctx.fillStyle = 'rgba(5, 5, 22, 0.22)';
      ctx.fillRect(0, 0, this.w, this.h);
    }

    // Twinkling stars
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const alpha = s.a * (0.5 + 0.5 * Math.sin(now * s.speed * 0.1 + s.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = s.hue;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Auto launch
    if (this.opts.autoLaunch && now - this.lastLaunch > this.opts.autoInterval) {
      this.launch();
      this.lastLaunch = now + (Math.random() - 0.5) * 400;
    }

    // Update rockets
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 7) r.trail.shift();
      r.x += r.vx;
      r.y += r.vy;

      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      r.trail.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      if (Math.hypot(r.tx - r.x, r.ty - r.y) < 18 || r.y <= r.ty) {
        this.explode(r.x, r.y, r.color, r.pattern);
        this.rockets.splice(i, 1);
      }
    }

    // Update particles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.alpha -= p.decay;
      if (p.alpha <= 0.02) {
        this.particles.splice(i, 1);
        continue;
      }
      if (p.flash) {
        const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.size * 2.2);
        grad.addColorStop(0, `rgba(255,255,255,${p.alpha})`);
        grad.addColorStop(1, 'rgba(255,220,120,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 2.2, 0, Math.PI * 2);
        ctx.fill();
        continue;
      }

      p.prevX = p.x;
      p.prevY = p.y;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;

      ctx.globalAlpha = p.alpha;
      ctx.strokeStyle = p.color;
      ctx.lineWidth = p.size;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(p.prevX, p.prevY);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/* Global floating confetti / golden dust cannon */
const ConfettiCannon = (() => {
  const canvas = document.getElementById('globalParticles');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let pieces = [];
  let ambient = [];
  let w = 0, h = 0;

  function resize() {
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = window.innerWidth;
    h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function initAmbient() {
    ambient = Array.from({ length: 28 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 2.2 + 0.7,
      vy: -(0.18 + Math.random() * 0.35),
      vx: (Math.random() - 0.5) * 0.25,
      a: 0.2 + Math.random() * 0.45,
      color: Math.random() > 0.3 ? '#ffe066' : '#c084fc'
    }));
  }

  function burst(count = 90, originX = w / 2, originY = h * 0.45) {
    const colors = ['#ffe066', '#f472b6', '#a855f7', '#38bdf8', '#34d399', '#fb923c', '#ffffff'];
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 3 + Math.random() * 10;
      pieces.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5,
        w: 6 + Math.random() * 7,
        h: 4 + Math.random() * 5,
        rot: Math.random() * Math.PI,
        vrot: (Math.random() - 0.5) * 0.25,
        color: colors[Math.floor(Math.random() * colors.length)],
        life: 1,
        decay: 0.008 + Math.random() * 0.008
      });
    }
  }

  function loop() {
    if (!ctx) return;
    ctx.clearRect(0, 0, w, h);

    // Subtle floating golden dust
    ambient.forEach(d => {
      d.y += d.vy;
      d.x += d.vx;
      if (d.y < -10) { d.y = h + 10; d.x = Math.random() * w; }
      ctx.globalAlpha = d.a;
      ctx.fillStyle = d.color;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    });

    // Active confetti bursts
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.life -= p.decay;
      if (p.life <= 0 || p.y > h + 40) {
        pieces.splice(i, 1);
        continue;
      }
      p.vx *= 0.985;
      p.vy += 0.16;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vrot;

      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
    requestAnimationFrame(loop);
  }

  if (canvas) {
    resize();
    initAmbient();
    window.addEventListener('resize', () => { resize(); });
    requestAnimationFrame(loop);
  }

  return { burst };
})();

/**
 * Password Architect
 * Core canvas setup, game loop, cyber background, and interactive cybersecurity training terminal.
 */

const GLYPHS = "0123456789ABCDEF#%&*@!?$";

const GameState = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
  SUCCESS: "success",
  FAIL: "fail",
});

const PROTOCOLS = Object.freeze({
  standard: { label: "STANDARD NODE", minLength: 10, targetEntropy: 50 },
  enterprise: { label: "ENTERPRISE CORE", minLength: 14, targetEntropy: 75 },
  quantum: { label: "QUANTUM VAULT", minLength: 18, targetEntropy: 100 },
});

const CHALLENGES = Object.freeze([
  {
    name: "CHALLENGE 01",
    minLength: 10,
    minDigits: 1,
    minSymbols: 1,
    targetEntropy: 50,
    extra: null,
  },
  {
    name: "CHALLENGE 02",
    minLength: 12,
    minDigits: 1,
    minSymbols: 1,
    targetEntropy: 62,
    extra: { id: "noSpaces", label: "No spaces allowed", test: (pw) => pw.length > 0 && !/\s/.test(pw) },
  },
  {
    name: "CHALLENGE 03",
    minLength: 12,
    minDigits: 2,
    minSymbols: 1,
    targetEntropy: 68,
    extra: { id: "twoDigits", label: "At least 2 digits [0-9]", test: (pw) => (pw.match(/[0-9]/g) || []).length >= 2 },
  },
  {
    name: "CHALLENGE 04",
    minLength: 14,
    minDigits: 2,
    minSymbols: 2,
    targetEntropy: 78,
    extra: { id: "twoSymbols", label: "At least 2 symbols [!@#]", test: (pw) => (pw.match(/[^A-Za-z0-9]/g) || []).length >= 2 },
  },
  {
    name: "CHALLENGE 05",
    minLength: 16,
    minDigits: 2,
    minSymbols: 2,
    targetEntropy: 88,
    extra: { id: "startsUpper", label: "Must start with uppercase", test: (pw) => /^[A-Z]/.test(pw) },
  },
  {
    name: "CHALLENGE 06",
    minLength: 16,
    minDigits: 2,
    minSymbols: 2,
    targetEntropy: 92,
    extra: { id: "noRepeats", label: "No repeated adjacent chars", test: (pw) => pw.length > 0 && !/(.)\1/.test(pw) },
  },
  {
    name: "CHALLENGE 07",
    minLength: 18,
    minDigits: 2,
    minSymbols: 2,
    targetEntropy: 98,
    extra: { id: "endsSymbol", label: "Must end with a symbol", test: (pw) => /[^A-Za-z0-9]$/.test(pw) },
  },
  {
    name: "CHALLENGE 08",
    minLength: 20,
    minDigits: 3,
    minSymbols: 3,
    targetEntropy: 110,
    extra: {
      id: "zeroTrust",
      label: "3+ digits, 3+ symbols, no spaces",
      test: (pw) =>
        !/\s/.test(pw) &&
        (pw.match(/[0-9]/g) || []).length >= 3 &&
        (pw.match(/[^A-Za-z0-9]/g) || []).length >= 3,
    },
  },
]);

class CyberAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.volume = 0.5;
    this.muted = false;
    this.musicTimer = null;
    this.step = 0;
  }

  _ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : this.volume;
      this.master.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  setVolume(val) {
    this.volume = Math.max(0, Math.min(1, val));
    if (this.master) {
      this.master.gain.value = this.muted ? 0 : this.volume;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) {
      this.master.gain.value = this.muted ? 0 : this.volume;
    }
    return this.muted;
  }

  _tone(freq, duration, type = "sine", gainVal = 0.14, delay = 0) {
    if (this.muted || !this._ensureContext()) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playKey() {
    this._tone(520 + Math.random() * 140, 0.045, "triangle", 0.07);
  }

  playNotify() {
    this._tone(740, 0.09, "sine", 0.09, 0);
    this._tone(980, 0.12, "sine", 0.08, 0.07);
  }

  playSuccess() {
    this._tone(523.25, 0.12, "triangle", 0.12, 0);
    this._tone(659.25, 0.12, "triangle", 0.12, 0.08);
    this._tone(783.99, 0.22, "triangle", 0.13, 0.16);
  }

  playFail() {
    this._tone(190, 0.18, "sawtooth", 0.1, 0);
    this._tone(135, 0.24, "sawtooth", 0.1, 0.1);
  }

  playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this._tone(n, 0.22, "triangle", 0.13, i * 0.1));
  }

  startMusic() {
    if (this.musicTimer || !this._ensureContext()) return;
    const bass = [65.41, 65.41, 77.78, 87.31, 65.41, 98.0, 87.31, 77.78];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx || this.ctx.state !== "running") return;
      const freq = bass[this.step % bass.length];
      this._tone(freq, 0.38, "sine", 0.045);
      if (this.step % 4 === 0) {
        this._tone(freq * 4, 0.55, "triangle", 0.02);
      }
      this.step += 1;
    }, 420);
  }
}

class CyberBackground {
  constructor() {
    this.width = 0;
    this.height = 0;
    this.gridOffset = 0;
    this.scanY = 0;
    this.nodes = [];
    this.streams = [];
  }

  resize(width, height) {
    this.width = width;
    this.height = height;
    this._initNodes();
    this._initStreams();
  }

  _initNodes() {
    const count = Math.min(48, Math.max(18, Math.floor((this.width * this.height) / 28000)));
    this.nodes = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 26,
      vy: (Math.random() - 0.5) * 26,
      radius: 1.5 + Math.random() * 2.2,
      hue: Math.random() > 0.35 ? "0, 240, 255" : "0, 255, 157",
      pulse: Math.random() * Math.PI * 2,
    }));
  }

  _initStreams() {
    const spacing = 46;
    const cols = Math.floor(this.width / spacing);
    this.streams = [];
    for (let i = 0; i < cols; i++) {
      if (Math.random() > 0.45) continue;
      this.streams.push({
        x: i * spacing + spacing * 0.5,
        y: Math.random() * this.height,
        speed: 35 + Math.random() * 65,
        length: 6 + Math.floor(Math.random() * 10),
        glyphTimer: 0,
        chars: Array.from({ length: 16 }, () => GLYPHS[Math.floor(Math.random() * GLYPHS.length)]),
      });
    }
  }

  update(dt, time) {
    this.gridOffset = (this.gridOffset + dt * 28) % 60;
    this.scanY = (this.scanY + dt * 95) % (this.height + 160);

    for (const node of this.nodes) {
      node.x += node.vx * dt;
      node.y += node.vy * dt;
      node.pulse = time * 2.2 + node.radius;

      if (node.x < -20) node.x = this.width + 20;
      if (node.x > this.width + 20) node.x = -20;
      if (node.y < -20) node.y = this.height + 20;
      if (node.y > this.height + 20) node.y = -20;
    }

    for (const stream of this.streams) {
      stream.y += stream.speed * dt;
      stream.glyphTimer += dt;
      if (stream.glyphTimer > 0.14) {
        stream.glyphTimer = 0;
        const idx = Math.floor(Math.random() * stream.chars.length);
        stream.chars[idx] = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
      }
      if (stream.y - stream.length * 18 > this.height) {
        stream.y = -20;
      }
    }
  }

  render(ctx) {
    const w = this.width;
    const h = this.height;

    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, "#0d1a38");
    bg.addColorStop(0.45, "#070c1e");
    bg.addColorStop(1, "#03050d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    this._drawAmbientGlow(ctx, w * 0.2, h * 0.25, Math.min(w, h) * 0.45, "rgba(0, 240, 255, 0.08)");
    this._drawAmbientGlow(ctx, w * 0.8, h * 0.72, Math.min(w, h) * 0.5, "rgba(168, 85, 247, 0.09)");

    this._drawGrid(ctx, w, h);
    this._drawStreams(ctx);
    this._drawNetwork(ctx);

    const scanGrad = ctx.createLinearGradient(0, this.scanY - 120, 0, this.scanY);
    scanGrad.addColorStop(0, "rgba(0, 240, 255, 0)");
    scanGrad.addColorStop(1, "rgba(0, 240, 255, 0.045)");
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, this.scanY - 120, w, 120);

    const vignette = ctx.createRadialGradient(
      w * 0.5,
      h * 0.5,
      Math.min(w, h) * 0.32,
      w * 0.5,
      h * 0.5,
      Math.max(w, h) * 0.75
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(2, 4, 10, 0.58)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }

  _drawAmbientGlow(ctx, x, y, radius, color) {
    const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  _drawGrid(ctx, w, h) {
    const step = 60;
    ctx.save();
    ctx.strokeStyle = "rgba(0, 240, 255, 0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = 0; x <= w; x += step) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = this.gridOffset - step; y <= h; y += step) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }

    ctx.stroke();
    ctx.restore();
  }

  _drawStreams(ctx) {
    ctx.save();
    ctx.font = "12px Consolas, 'Courier New', monospace";
    ctx.textAlign = "center";

    for (const stream of this.streams) {
      for (let i = 0; i < stream.length; i++) {
        const y = stream.y - i * 18;
        if (y < -20 || y > this.height + 20) continue;
        const alpha = (1 - i / stream.length) * (i === 0 ? 0.25 : 0.09);
        ctx.fillStyle = i === 0 ? `rgba(0, 255, 157, ${alpha})` : `rgba(0, 240, 255, ${alpha})`;
        ctx.fillText(stream.chars[i % stream.chars.length], stream.x, y);
      }
    }

    ctx.restore();
  }

  _drawNetwork(ctx) {
    const maxDist = 145;
    ctx.save();

    for (let i = 0; i < this.nodes.length; i++) {
      const a = this.nodes[i];
      for (let j = i + 1; j < this.nodes.length; j++) {
        const b = this.nodes[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.2;
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    for (const node of this.nodes) {
      const glow = 0.55 + Math.sin(node.pulse) * 0.25;
      ctx.fillStyle = `rgba(${node.hue}, ${glow})`;
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

class DigitalBlocker {
  constructor(width, height, level = 1) {
    this.w = 54 + Math.random() * 44;
    this.h = 16 + Math.random() * 8;
    const pad = 60;
    this.x = pad + Math.random() * Math.max(100, width - pad * 2 - this.w);
    this.y = 95 + Math.random() * Math.max(100, height - 180);
    const speed = 75 + Math.random() * 65 + (level - 1) * 18;
    const dir = Math.random() * Math.PI * 2;
    this.vx = Math.cos(dir) * speed;
    this.vy = Math.sin(dir) * speed * 0.65;
    this.pulse = Math.random() * Math.PI * 2;
  }

  update(dt, width, height) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.pulse += dt * 4.5;

    const topBound = 68;
    if (this.x < 12) {
      this.x = 12;
      this.vx = Math.abs(this.vx);
    } else if (this.x + this.w > width - 12) {
      this.x = width - 12 - this.w;
      this.vx = -Math.abs(this.vx);
    }

    if (this.y < topBound) {
      this.y = topBound;
      this.vy = Math.abs(this.vy);
    } else if (this.y + this.h > height - 12) {
      this.y = height - 12 - this.h;
      this.vy = -Math.abs(this.vy);
    }
  }

  collidesWith(engine) {
    const cx = Math.max(this.x, Math.min(engine.x, this.x + this.w));
    const cy = Math.max(this.y, Math.min(engine.y, this.y + this.h));
    const dx = engine.x - cx;
    const dy = engine.y - cy;
    return dx * dx + dy * dy <= engine.radius * engine.radius;
  }

  render(ctx) {
    const glow = 0.6 + Math.sin(this.pulse) * 0.25;
    ctx.save();
    ctx.fillStyle = "rgba(255, 46, 147, 0.22)";
    ctx.strokeStyle = `rgba(255, 59, 92, ${glow})`;
    ctx.lineWidth = 2;
    ctx.shadowColor = "rgba(255, 46, 147, 0.75)";
    ctx.shadowBlur = 14;

    ctx.beginPath();
    ctx.roundRect(this.x, this.y, this.w, this.h, 5);
    ctx.fill();
    ctx.stroke();

    // Inner hazard stripe
    ctx.shadowBlur = 0;
    ctx.fillStyle = "rgba(255, 59, 92, 0.55)";
    ctx.fillRect(this.x + 8, this.y + this.h * 0.5 - 1.5, this.w - 16, 3);
    ctx.restore();
  }
}

class CyberEngine {
  constructor() {
    this.x = 200;
    this.y = 200;
    this.vx = 0;
    this.vy = 0;
    this.radius = 18;
    this.angle = 0;
    this.spin = 0;
    this.maxSpeed = 340;
    this.accel = 1850;
    this.friction = 7.5;
    this.trail = [];
    this.trailTimer = 0;
  }

  reset(width, height) {
    this.x = width * 0.5;
    this.y = height * 0.84;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.trail = [];
  }

  update(dt, keys, width, height) {
    let ix = 0;
    let iy = 0;
    if (keys.has("KeyW") || keys.has("ArrowUp")) iy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) iy += 1;
    if (keys.has("KeyA") || keys.has("ArrowLeft")) ix -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) ix += 1;

    // Normalize diagonal movement
    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    if (ix !== 0 || iy !== 0) {
      this.vx += ix * this.accel * dt;
      this.vy += iy * this.accel * dt;
      const targetAngle = Math.atan2(iy, ix);
      let diff = targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.angle += diff * Math.min(1, dt * 12);
    }

    // Smooth exponential damping
    const damp = Math.exp(-this.friction * dt);
    this.vx *= damp;
    this.vy *= damp;

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const scale = this.maxSpeed / speed;
      this.vx *= scale;
      this.vy *= scale;
    }

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep smoothly inside screen bounds
    const pad = this.radius + 12;
    if (this.x < pad) {
      this.x = pad;
      this.vx = Math.max(0, this.vx);
    } else if (this.x > width - pad) {
      this.x = width - pad;
      this.vx = Math.min(0, this.vx);
    }

    const topPad = pad + 56; // stay clear of top HUD bar
    if (this.y < topPad) {
      this.y = topPad;
      this.vy = Math.max(0, this.vy);
    } else if (this.y > height - pad) {
      this.y = height - pad;
      this.vy = Math.min(0, this.vy);
    }

    this.spin += dt * (2.4 + speed * 0.015);

    // Emit glowing engine trail particles while moving
    this.trailTimer += dt;
    if (speed > 20 && this.trailTimer > 0.025) {
      this.trailTimer = 0;
      this.trail.push({
        x: this.x - Math.cos(this.angle) * (this.radius * 0.85),
        y: this.y - Math.sin(this.angle) * (this.radius * 0.85),
        life: 0.42,
        maxLife: 0.42,
        r: 3 + Math.random() * 2.5,
      });
    }

    for (let i = this.trail.length - 1; i >= 0; i--) {
      this.trail[i].life -= dt;
      if (this.trail[i].life <= 0) {
        this.trail.splice(i, 1);
      }
    }
  }

  render(ctx) {
    // 1. Engine trail particles
    for (const p of this.trail) {
      const alpha = (p.life / p.maxLife) * 0.55;
      ctx.fillStyle = `rgba(0, 240, 255, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * (p.life / p.maxLife), 0, Math.PI * 2);
      ctx.fill();
    }

    const speed = Math.hypot(this.vx, this.vy);

    ctx.save();
    ctx.translate(this.x, this.y);

    // 2. Soft under-glow halo
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, this.radius * 2.2);
    halo.addColorStop(0, "rgba(0, 240, 255, 0.35)");
    halo.addColorStop(0.55, "rgba(0, 255, 157, 0.12)");
    halo.addColorStop(1, "rgba(0, 240, 255, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, this.radius * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 3. Rotating outer cyber-engine ring
    ctx.save();
    ctx.rotate(this.spin);
    ctx.strokeStyle = "rgba(0, 240, 255, 0.85)";
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, this.radius + 4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 4. Directional chassis & thruster flame
    ctx.save();
    ctx.rotate(this.angle);

    if (speed > 18) {
      const flameLen = 10 + (speed / this.maxSpeed) * 14 + Math.random() * 4;
      const flameGrad = ctx.createLinearGradient(-this.radius, 0, -this.radius - flameLen, 0);
      flameGrad.addColorStop(0, "rgba(0, 255, 157, 0.95)");
      flameGrad.addColorStop(0.5, "rgba(0, 240, 255, 0.7)");
      flameGrad.addColorStop(1, "rgba(0, 240, 255, 0)");
      ctx.fillStyle = flameGrad;
      ctx.beginPath();
      ctx.moveTo(-this.radius + 2, -6);
      ctx.lineTo(-this.radius - flameLen, 0);
      ctx.lineTo(-this.radius + 2, 6);
      ctx.closePath();
      ctx.fill();
    }

    // Sleek hexagonal cyber hull
    ctx.fillStyle = "#0a1730";
    ctx.strokeStyle = "#00f0ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(this.radius, 0);
    ctx.lineTo(7, -this.radius * 0.72);
    ctx.lineTo(-this.radius * 0.72, -this.radius * 0.56);
    ctx.lineTo(-this.radius * 0.9, 0);
    ctx.lineTo(-this.radius * 0.72, this.radius * 0.56);
    ctx.lineTo(7, this.radius * 0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing front visor / optic
    ctx.fillStyle = "#00ff9d";
    ctx.beginPath();
    ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    // 5. Inner pulsing power core
    ctx.fillStyle = "#00f0ff";
    ctx.beginPath();
    ctx.arc(-2, 0, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}

class Game {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext("2d");
    this.width = 0;
    this.height = 0;
    this.dpr = 1;

    this.state = GameState.MENU;
    this.elapsedTime = 0;
    this.lastTimestamp = 0;
    this.rafId = null;

    this.level = 1;
    this.score = 0;
    this.integrity = 100;
    this.timeLimit = 90;
    this.timeRemaining = 90;
    this.lowTimeWarned = false;
    this.verifiedCount = 0;
    this.activeProtocol = "standard";
    this.challengeIndex = 0;
    this.rewardedPasswords = new Set();

    this.background = new CyberBackground();
    this.audio = new CyberAudio();
    this.engine = new CyberEngine();
    this.blockers = [];
    this.hitCooldown = 0;
    this.keys = new Set();

    this.ui = {
      hud: document.getElementById("hud"),
      hudLevel: document.getElementById("hud-level"),
      hudScore: document.getElementById("hud-score"),
      hudTimer: document.getElementById("hud-timer"),
      hudIntegrity: document.getElementById("hud-integrity"),
      trainingUI: document.getElementById("training-ui"),
      menuOverlay: document.getElementById("overlay-menu"),
      pauseOverlay: document.getElementById("overlay-pause"),
      successOverlay: document.getElementById("overlay-success"),
      failOverlay: document.getElementById("overlay-fail"),
      successMessage: document.getElementById("success-message"),
      failMessage: document.getElementById("fail-message"),
      btnStart: document.getElementById("btn-start"),
      btnResume: document.getElementById("btn-resume"),
      btnMenu: document.getElementById("btn-menu"),
      btnPause: document.getElementById("btn-pause"),
      btnMute: document.getElementById("btn-mute"),
      volumeSlider: document.getElementById("volume-slider"),
      btnLevels: document.getElementById("btn-levels"),
      btnInstructions: document.getElementById("btn-instructions"),
      btnSettings: document.getElementById("btn-settings"),
      instructionsOverlay: document.getElementById("overlay-instructions"),
      levelsOverlay: document.getElementById("overlay-levels"),
      settingsOverlay: document.getElementById("overlay-settings"),
      btnCloseInstructions: document.getElementById("btn-close-instructions"),
      btnCloseLevels: document.getElementById("btn-close-levels"),
      btnCloseSettings: document.getElementById("btn-close-settings"),
      levelPickBtns: document.querySelectorAll(".btn-level-pick"),
      settingsVolume: document.getElementById("settings-volume"),
      btnSettingsMute: document.getElementById("btn-settings-mute"),
      btnNextLevel: document.getElementById("btn-next-level"),
      btnRestartWin: document.getElementById("btn-restart-win"),
      btnRestartFail: document.getElementById("btn-restart-fail"),

      // Terminal & Panels
      protocolBtns: document.querySelectorAll(".protocol-btn"),
      ruleList: document.getElementById("rule-list"),
      challengeTitle: document.getElementById("challenge-title"),
      rulesProgress: document.getElementById("rules-progress"),
      builderBtns: document.querySelectorAll(".chip-btn"),
      paletteTabs: document.querySelectorAll(".palette-tab"),
      paletteKeys: document.getElementById("palette-keys"),
      passwordInput: document.getElementById("password-input"),
      btnToggleVis: document.getElementById("btn-toggle-vis"),
      btnGenerate: document.getElementById("btn-generate"),
      btnVerify: document.getElementById("btn-verify"),
      btnCopy: document.getElementById("btn-copy"),
      strengthLabel: document.getElementById("strength-label"),
      strengthFill: document.getElementById("strength-fill"),
      coachText: document.getElementById("coach-text"),
      terminalStatus: document.getElementById("terminal-status"),
      metricEntropy: document.getElementById("metric-entropy"),
      metricLength: document.getElementById("metric-length"),
      metricCrack: document.getElementById("metric-crack"),
      teleVerified: document.getElementById("tele-verified"),
      teleRating: document.getElementById("tele-rating"),
      logConsole: document.getElementById("security-log"),
    };

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    window.addEventListener("resize", () => this.resize());

    window.addEventListener("keydown", (event) => {
      const tag = document.activeElement?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA";

      if (event.key === "Enter" && this.state === GameState.MENU) {
        this.start();
      } else if (event.key === "Escape") {
        if (this.state === GameState.PLAYING) {
          this.pause();
        } else if (this.state === GameState.PAUSED) {
          this.resume();
        }
      }

      if (!isTyping && this.state === GameState.PLAYING) {
        this.keys.add(event.code);
        if (event.code.startsWith("Arrow")) {
          event.preventDefault();
        }
      }
    });

    window.addEventListener("keyup", (event) => {
      this.keys.delete(event.code);
    });

    window.addEventListener("blur", () => {
      this.keys.clear();
    });

    this.ui.btnStart.addEventListener("click", () => this.start());
    this.ui.btnResume.addEventListener("click", () => this.resume());
    this.ui.btnMenu.addEventListener("click", () => this.toMenu());
    this.ui.btnPause.addEventListener("click", () => this.pause());
    this.ui.btnLevels.addEventListener("click", () => this.ui.levelsOverlay.classList.remove("hidden"));
    this.ui.btnInstructions.addEventListener("click", () => this.ui.instructionsOverlay.classList.remove("hidden"));
    this.ui.btnSettings.addEventListener("click", () => this.ui.settingsOverlay.classList.remove("hidden"));
    this.ui.btnCloseInstructions.addEventListener("click", () => this.ui.instructionsOverlay.classList.add("hidden"));
    this.ui.btnCloseLevels.addEventListener("click", () => this.ui.levelsOverlay.classList.add("hidden"));
    this.ui.btnCloseSettings.addEventListener("click", () => this.ui.settingsOverlay.classList.add("hidden"));
    this.ui.levelPickBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const lvl = parseInt(btn.dataset.level, 10) || 1;
        this.ui.levelsOverlay.classList.add("hidden");
        this.start(lvl);
      });
    });
    const syncMuteUI = (muted) => {
      this.ui.btnMute.textContent = muted ? "OFF" : "SFX";
      this.ui.btnSettingsMute.textContent = muted ? "AUDIO: OFF" : "AUDIO: ON";
    };
    this.ui.btnMute.addEventListener("click", () => syncMuteUI(this.audio.toggleMute()));
    this.ui.btnSettingsMute.addEventListener("click", () => syncMuteUI(this.audio.toggleMute()));
    const syncVolUI = (val) => {
      this.audio.setVolume(val);
      this.ui.volumeSlider.value = val;
      this.ui.settingsVolume.value = val;
    };
    this.ui.volumeSlider.addEventListener("input", (e) => syncVolUI(parseFloat(e.target.value)));
    this.ui.settingsVolume.addEventListener("input", (e) => syncVolUI(parseFloat(e.target.value)));
    this.ui.btnNextLevel.addEventListener("click", () => this.nextLevel());
    this.ui.btnRestartWin.addEventListener("click", () => this.start());
    this.ui.btnRestartFail.addEventListener("click", () => this.start());

    this.ui.protocolBtns.forEach((btn) => {
      btn.addEventListener("click", () => this._selectProtocol(btn.dataset.protocol));
    });

    this.ui.builderBtns.forEach((btn) => {
      btn.addEventListener("click", () => this._applyBuilderAction(btn.dataset.build));
    });

    this.ui.paletteTabs.forEach((tab) => {
      tab.addEventListener("click", () => this._renderPalette(tab.dataset.cat));
    });
    this._renderPalette("upper");

    this.ui.passwordInput.addEventListener("input", () => {
      this.audio.playKey();
      this._analyzePassword();
    });

    this.ui.btnToggleVis.addEventListener("click", () => {
      const isHidden = this.ui.passwordInput.type === "password";
      this.ui.passwordInput.type = isHidden ? "text" : "password";
      this.ui.btnToggleVis.textContent = isHidden ? "HIDE" : "SHOW";
    });

    this.ui.btnGenerate.addEventListener("click", () => this._generatePassword());
    this.ui.btnVerify.addEventListener("click", () => this._verifyPassword());
    this.ui.btnCopy.addEventListener("click", () => this._copyPassword());
  }

  _selectProtocol(key) {
    if (!PROTOCOLS[key]) return;
    this.activeProtocol = key;
    this.ui.protocolBtns.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.protocol === key);
    });
    this._log(`[MODE] Switched protocol to ${PROTOCOLS[key].label}.`, "info");
    this._analyzePassword();
  }

  _getActiveRules() {
    const ch = CHALLENGES[this.challengeIndex % CHALLENGES.length];
    const loopBonus = Math.floor(this.challengeIndex / CHALLENGES.length) * 2;
    const minLen = Math.max(PROTOCOLS[this.activeProtocol].minLength, ch.minLength + loopBonus);

    const rules = [
      { id: "length", label: `At least ${minLen} characters`, test: (pw) => pw.length >= minLen },
      { id: "upper", label: "Include uppercase [A-Z]", test: (pw) => /[A-Z]/.test(pw) },
      { id: "lower", label: "Include lowercase [a-z]", test: (pw) => /[a-z]/.test(pw) },
      { id: "number", label: "Include digits [0-9]", test: (pw) => /[0-9]/.test(pw) },
      { id: "symbol", label: "Include symbols [!@#$%^&*]", test: (pw) => /[^A-Za-z0-9]/.test(pw) },
    ];
    if (ch.extra) {
      rules.push(ch.extra);
    }
    return {
      name: `CHALLENGE ${String(this.challengeIndex + 1).padStart(2, "0")}`,
      targetEntropy: ch.targetEntropy,
      rules,
    };
  }

  _evaluate(password) {
    const active = this._getActiveRules();
    const results = active.rules.map((rule) => ({
      ...rule,
      passed: rule.test(password),
    }));

    let pool = 0;
    if (/[a-z]/.test(password)) pool += 26;
    if (/[A-Z]/.test(password)) pool += 26;
    if (/[0-9]/.test(password)) pool += 10;
    if (/[^A-Za-z0-9]/.test(password)) pool += 32;

    const entropy = password.length > 0 && pool > 0 ? password.length * Math.log2(pool) : 0;
    const passedCount = results.filter((r) => r.passed).length;
    return {
      name: active.name,
      results,
      passedCount,
      totalCount: results.length,
      entropy,
      target: active.targetEntropy,
      allPassed: passedCount === results.length,
    };
  }

  _formatCrackTime(entropy) {
    if (entropy <= 0) return "--";
    const seconds = Math.pow(2, entropy) / 1e10; // 10B guesses/sec
    if (seconds < 1) return "< 1 sec";
    if (seconds < 60) return `${Math.round(seconds)} sec`;
    if (seconds < 3600) return `${Math.round(seconds / 60)} min`;
    if (seconds < 86400) return `${Math.round(seconds / 3600)} hrs`;
    if (seconds < 31536000) return `${Math.round(seconds / 86400)} days`;
    const years = seconds / 31536000;
    if (years < 1e6) return `${Math.round(years)} yrs`;
    return `${(years / 1e6).toFixed(1)}M yrs`;
  }

  _renderPalette(category) {
    const sets = {
      upper: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
      lower: "abcdefghijklmnopqrstuvwxyz",
      number: "0123456789",
      symbol: "!@#$%^&*_-+=?~",
    };
    const chars = sets[category] || sets.upper;

    this.ui.paletteTabs.forEach((tab) => {
      tab.classList.toggle("active", tab.dataset.cat === category);
    });

    this.ui.paletteKeys.innerHTML = "";
    for (const ch of chars) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "key-btn";
      btn.textContent = ch;
      btn.title = `Append '${ch}'`;
      btn.addEventListener("click", () => {
        this.audio.playKey();
        this.ui.passwordInput.value += ch;
        this.ui.passwordInput.type = "text";
        this.ui.btnToggleVis.textContent = "HIDE";
        this._analyzePassword();
      });
      this.ui.paletteKeys.appendChild(btn);
    }
  }

  _applyBuilderAction(action) {
    const pools = {
      upper: "ABCDEFGHJKLMNPQRSTUVWXYZ",
      lower: "abcdefghijkmnpqrstuvwxyz",
      number: "0123456789",
      symbol: "!@#$%^&*_-+=",
    };
    const input = this.ui.passwordInput;

    if (action === "clear") {
      input.value = "";
      this._log("[TERM] Terminal buffer cleared.", "info");
    } else if (action === "backspace") {
      input.value = input.value.slice(0, -1);
    } else if (pools[action]) {
      const pool = pools[action];
      const idx = crypto.getRandomValues(new Uint32Array(1))[0] % pool.length;
      input.value += pool[idx];
      input.type = "text";
      this.ui.btnToggleVis.textContent = "HIDE";
    }

    this._analyzePassword();
  }

  _analyzePassword() {
    const password = this.ui.passwordInput.value;
    const { name, results, passedCount, totalCount, entropy, target, allPassed } = this._evaluate(password);

    if (this.ui.challengeTitle) {
      this.ui.challengeTitle.textContent = `${name} // RULES`;
    }

    if (this.ui.ruleList) {
      this.ui.ruleList.innerHTML = "";
      for (const rule of results) {
        const li = document.createElement("li");
        if (rule.passed) li.classList.add("pass");
        const icon = document.createElement("span");
        icon.className = "rule-icon";
        const text = document.createElement("span");
        text.textContent = rule.label;
        li.appendChild(icon);
        li.appendChild(text);
        this.ui.ruleList.appendChild(li);
      }
    }

    if (this.ui.rulesProgress) {
      this.ui.rulesProgress.textContent = `${passedCount} / ${totalCount} MET`;
      this.ui.rulesProgress.style.color = allPassed ? "var(--emerald)" : "var(--cyan)";
    }

    // Helpful beginner-friendly coaching tip based on the next missing rule
    if (this.ui.coachText) {
      const nextMissing = results.find((r) => !r.passed);
      if (!password) {
        this.ui.coachText.textContent =
          this.level === 1
            ? "Level 1 Training (Untimed): Type a password or click the buttons below to begin!"
            : "Type a password or use the character palette below to meet the active rules.";
      } else if (nextMissing) {
        this.ui.coachText.textContent = `Next step: ${nextMissing.label}.`;
      } else {
        this.ui.coachText.textContent = "Awesome work! All rules are satisfied.";
      }
    }

    this.ui.metricEntropy.innerHTML = `${entropy.toFixed(1)} <small>bits</small>`;
    this.ui.metricLength.innerHTML = `${password.length} <small>chars</small>`;
    this.ui.metricCrack.textContent = this._formatCrackTime(entropy);

    const pct = Math.min(100, (entropy / target) * 100);
    this.ui.strengthFill.style.width = `${pct}%`;

    this.ui.terminalStatus.className = "status-pill";
    if (!password) {
      this.ui.strengthLabel.textContent = "UNRATED";
      this.ui.strengthLabel.style.color = "var(--text-muted)";
      this.ui.terminalStatus.textContent = "AWAITING INPUT";
    } else if (pct < 45) {
      this.ui.strengthLabel.textContent = "WEAK";
      this.ui.strengthLabel.style.color = "var(--danger)";
      this.ui.terminalStatus.textContent = "WEAK";
      this.ui.terminalStatus.classList.add("status-weak");
    } else if (pct < 90) {
      this.ui.strengthLabel.textContent = "MEDIUM";
      this.ui.strengthLabel.style.color = "var(--amber)";
      this.ui.terminalStatus.textContent = "MEDIUM";
      this.ui.terminalStatus.classList.add("status-mid");
    } else {
      this.ui.strengthLabel.textContent = "STRONG";
      this.ui.strengthLabel.style.color = "var(--emerald)";
      this.ui.terminalStatus.textContent = "STRONG";
      this.ui.terminalStatus.classList.add("status-strong");

      // Award points for creating a STRONG password (once per unique strong password)
      const strongKey = `strong:${password}`;
      if (!this.rewardedPasswords.has(strongKey)) {
        this.rewardedPasswords.add(strongKey);
        const strongPts = 40;
        this.score += strongPts;
        this._syncHud(true);
        this._log(`[SCORE] Strong password forged! +${strongPts} pts.`, "ok");
      }
    }

    // Bonus points for completing the current challenge correctly
    if (allPassed && !this.rewardedPasswords.has(`${this.challengeIndex}:${password}`)) {
      this.rewardedPasswords.add(`${this.challengeIndex}:${password}`);
      const bonus = 100 + Math.round(entropy);
      this.score += bonus;
      this.verifiedCount += 1;
      this.level = 1 + Math.floor(this.verifiedCount / 2);
      this.integrity = Math.min(100, this.integrity + 5);
      this._syncHud(true);
      this._log(`[BONUS] ${name} complete! +${bonus} bonus pts.`, "ok");

      // Advance to the next rule set, or show Success screen when all 5 challenges are cleared
      this.challengeIndex += 1;
      if (this.challengeIndex > 0 && this.challengeIndex % CHALLENGES.length === 0) {
        if (this.ui.successMessage) {
          this.ui.successMessage.textContent = `All ${CHALLENGES.length} challenges cleared! Score: ${this.score}. Ready for the next level?`;
        }
        this.audio.playLevelComplete();
        this.setState(GameState.SUCCESS);
        return;
      }
      this.audio.playSuccess();
      const next = this._getActiveRules();
      this._log(`[UPDATE] New rules active: ${next.name}. Modify your key!`, "info");
      this._analyzePassword();
    }
  }

  _generatePassword() {
    const proto = PROTOCOLS[this.activeProtocol];
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*_-+=";
    const len = proto.minLength + 2;
    let out = "";
    const values = new Uint32Array(len);
    crypto.getRandomValues(values);
    for (let i = 0; i < len; i++) {
      out += chars[values[i] % chars.length];
    }
    this.ui.passwordInput.value = out;
    this.ui.passwordInput.type = "text";
    this.ui.btnToggleVis.textContent = "HIDE";
    this._analyzePassword();
    this._log(`[FORGE] Generated ${len}-char key for ${proto.label}.`, "info");
  }

  _verifyPassword() {
    const password = this.ui.passwordInput.value;
    const { entropy, target, allPassed } = this._evaluate(password);

    if (!password) {
      this._log("[WARN] No passkey entered in terminal.", "warn");
      return;
    }

    if (allPassed && entropy >= target) {
      const gained = Math.round(entropy * 2);
      this.score += gained;
      this.verifiedCount += 1;
      this.level = 1 + Math.floor(this.verifiedCount / 2);
      this.integrity = Math.min(100, this.integrity + 8);
      this._syncHud();
      this.audio.playFail();
      this._log(`[LOCK] Key verified! +${gained} entropy score.`, "ok");
    } else {
      const missing = results.filter((r) => !r.passed).map((r) => r.label);
      const wrapper = this.ui.passwordInput.closest(".input-wrapper");
      if (wrapper) {
        wrapper.classList.remove("input-shake");
        void wrapper.offsetWidth;
        wrapper.classList.add("input-shake");
        setTimeout(() => wrapper.classList.remove("input-shake"), 320);
      }
      this.integrity = Math.max(0, this.integrity - 10);
      this._syncHud();
      this.audio.playFail();
      this._log(
        `[FAIL] Missing: ${missing.length ? missing.join(", ") : `Entropy below ${target} bits`}.`,
        "err"
      );
      if (this.integrity <= 0) {
        if (this.ui.failMessage) {
          this.ui.failMessage.textContent = `Integrity depleted at Score ${this.score}. Review the password rules and restart!`;
        }
        this.setState(GameState.FAIL);
      }
    }
  }

  async _copyPassword() {
    const password = this.ui.passwordInput.value;
    if (!password) {
      this._log("[WARN] Terminal is empty. Nothing to copy.", "warn");
      return;
    }
    try {
      await navigator.clipboard.writeText(password);
      this._log("[COPY] Passkey copied to clipboard.", "ok");
    } catch {
      this._log("[WARN] Clipboard permission unavailable.", "warn");
    }
  }

  _log(message, type = "") {
    const entry = document.createElement("div");
    entry.className = `log-entry ${type}`.trim();
    entry.textContent = message;
    this.ui.logConsole.appendChild(entry);
    this.ui.logConsole.scrollTop = this.ui.logConsole.scrollHeight;
  }

  resize() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;

    this.canvas.width = Math.floor(this.width * this.dpr);
    this.canvas.height = Math.floor(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

    this.background.resize(this.width, this.height);
    if (this.engine.x === 200 && this.engine.y === 200) {
      this.engine.reset(this.width, this.height);
    }
  }

  setState(nextState) {
    this.state = nextState;
    this.ui.menuOverlay.classList.toggle("hidden", nextState !== GameState.MENU);
    this.ui.pauseOverlay.classList.toggle("hidden", nextState !== GameState.PAUSED);
    this.ui.successOverlay.classList.toggle("hidden", nextState !== GameState.SUCCESS);
    this.ui.failOverlay.classList.toggle("hidden", nextState !== GameState.FAIL);
    this.ui.hud.classList.toggle("hidden", nextState === GameState.MENU);
    this.ui.trainingUI.classList.toggle("hidden", nextState === GameState.MENU);
  }

  nextLevel() {
    this.level += 1;
    this.integrity = 100;
    this.timeLimit = Math.max(45, 90 - (this.level - 2) * 10);
    this.timeRemaining = this.timeLimit;
    this.lowTimeWarned = false;
    this.ui.passwordInput.value = "";
    if (this.ui.hudTimer) {
      this.ui.hudTimer.classList.remove("timer-low");
      this.ui.hudTimer.textContent = `${String(Math.floor(this.timeLimit / 60)).padStart(2, "0")}:${String(Math.floor(this.timeLimit % 60)).padStart(2, "0")}`;
    }
    this._syncHud();
    this._analyzePassword();
    this._spawnBlockers();
    this.setState(GameState.PLAYING);
    this.audio.startMusic();
    this.audio.playNotify();
    this._log(`[LEVEL] Advancing to Level ${this.level}! Countdown: ${this.timeLimit}s.`, "info");
  }

  _spawnBlockers() {
    const count = Math.min(8, 3 + this.level);
    this.blockers = Array.from({ length: count }, () => new DigitalBlocker(this.width, this.height, this.level));
    this.hitCooldown = 0;
  }

  start(selectedLevel = 1) {
    this.level = selectedLevel;
    this.score = 0;
    this.integrity = 100;
    this.timeLimit = selectedLevel > 1 ? Math.max(45, 90 - (selectedLevel - 2) * 10) : 90;
    this.timeRemaining = this.timeLimit;
    this.lowTimeWarned = false;
    this.verifiedCount = 0;
    this.challengeIndex = 0;
    this.rewardedPasswords.clear();
    this.ui.passwordInput.value = "";
    if (this.ui.hudTimer) {
      this.ui.hudTimer.classList.remove("timer-low");
      this.ui.hudTimer.textContent = selectedLevel === 1 ? "UNTIMED" : `${String(Math.floor(this.timeLimit / 60)).padStart(2, "0")}:${String(Math.floor(this.timeLimit % 60)).padStart(2, "0")}`;
    }
    this._syncHud();
    this._analyzePassword();
    this.keys.clear();
    this.engine.reset(this.width, this.height);
    this._spawnBlockers();
    this.setState(GameState.PLAYING);
    this.audio.startMusic();
    this.audio.playNotify();
  }

  pause() {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
    }
  }

  resume() {
    if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    this.audio.startMusic();
    this.audio.playNotify();
    }
  }

  toMenu() {
    this.setState(GameState.MENU);
  }

  _syncHud(animateScore = false) {
    this.ui.hudLevel.textContent = String(this.level).padStart(2, "0");
    this.ui.hudScore.textContent = String(this.score).padStart(4, "0");
    if (animateScore) {
      this.ui.hudScore.classList.remove("score-pop");
      void this.ui.hudScore.offsetWidth;
      this.ui.hudScore.classList.add("score-pop");
      setTimeout(() => this.ui.hudScore.classList.remove("score-pop"), 320);
    }
    this.ui.hudIntegrity.style.width = `${Math.max(0, Math.min(100, this.integrity))}%`;
    this.ui.teleVerified.textContent = String(this.verifiedCount).padStart(2, "0");

    const rating = this.score >= 600 ? "S+" : this.score >= 350 ? "A" : this.score >= 150 ? "B+" : "C-";
    this.ui.teleRating.textContent = rating;
  }

  run() {
    this.lastTimestamp = performance.now();
    const tick = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      const dt = Math.min(rawDt, 0.05);
      this.lastTimestamp = timestamp;

      this.update(dt);
      this.render();

      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  update(dt) {
    if (this.state !== GameState.PAUSED) {
      this.elapsedTime += dt;
      this.background.update(dt, this.elapsedTime);
    }
    if (this.state === GameState.PLAYING) {
      if (this.level === 1) {
        if (this.ui.hudTimer) {
          this.ui.hudTimer.textContent = "UNTIMED";
          this.ui.hudTimer.classList.remove("timer-low");
        }
      } else {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        if (this.ui.hudTimer) {
          const mins = String(Math.floor(this.timeRemaining / 60)).padStart(2, "0");
          const secs = String(Math.floor(this.timeRemaining % 60)).padStart(2, "0");
          this.ui.hudTimer.textContent = `${mins}:${secs}`;
          this.ui.hudTimer.classList.toggle("timer-low", this.timeRemaining <= 20);
        }
        if (this.timeRemaining <= 20 && !this.lowTimeWarned) {
          this.lowTimeWarned = true;
          this._log("[WARN] Time is running low! Complete the challenge now!", "warn");
        }
        if (this.timeRemaining <= 0) {
          if (this.ui.failMessage) {
            this.ui.failMessage.textContent = `Time expired on Level ${this.level}! Score: ${this.score}. Restart and try again!`;
          }
          this.setState(GameState.FAIL);
          return;
        }
      }
      this.engine.update(dt, this.keys, this.width, this.height);

      if (this.hitCooldown > 0) this.hitCooldown -= dt;
      for (const blocker of this.blockers) {
        blocker.update(dt, this.width, this.height);
        if (this.hitCooldown <= 0 && blocker.collidesWith(this.engine)) {
          this.hitCooldown = 1.1;
          this.integrity = Math.max(0, this.integrity - 15);
          this._syncHud();
          this.audio.playFail();
          // Subtle knockback away from blocker center
          const bx = blocker.x + blocker.w * 0.5;
          const by = blocker.y + blocker.h * 0.5;
          const dx = this.engine.x - bx || 1;
          const dy = this.engine.y - by || 1;
          const len = Math.hypot(dx, dy);
          this.engine.vx = (dx / len) * 260;
          this.engine.vy = (dy / len) * 260;
          this._log("[ALERT] Hit a digital blocker! -15% integrity.", "err");
          if (this.integrity <= 0) {
            if (this.ui.failMessage) {
              this.ui.failMessage.textContent = `Integrity depleted by digital blockers at Score ${this.score}. Try again!`;
            }
            this.setState(GameState.FAIL);
            break;
          }
        }
      }
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.background.render(this.ctx);
    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      for (const blocker of this.blockers) {
        blocker.render(this.ctx);
      }
      this.engine.render(this.ctx);
    }
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const game = new Game("game-canvas");
  game.run();
});

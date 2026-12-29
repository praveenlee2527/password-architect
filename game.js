/**
 * Password Architect
 * Core canvas setup, game loop, cyber background, and interactive cybersecurity training terminal.
 */

const GLYPHS = "0123456789ABCDEF#%&*@!?$";

const GameState = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
});

const PROTOCOLS = Object.freeze({
  standard: { label: "STANDARD NODE", minLength: 10, targetEntropy: 50 },
  enterprise: { label: "ENTERPRISE CORE", minLength: 14, targetEntropy: 75 },
  quantum: { label: "QUANTUM VAULT", minLength: 18, targetEntropy: 100 },
});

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
    this.verifiedCount = 0;
    this.activeProtocol = "standard";

    this.background = new CyberBackground();

    this.ui = {
      hud: document.getElementById("hud"),
      hudLevel: document.getElementById("hud-level"),
      hudScore: document.getElementById("hud-score"),
      hudIntegrity: document.getElementById("hud-integrity"),
      trainingUI: document.getElementById("training-ui"),
      menuOverlay: document.getElementById("overlay-menu"),
      pauseOverlay: document.getElementById("overlay-pause"),
      btnStart: document.getElementById("btn-start"),
      btnResume: document.getElementById("btn-resume"),
      btnMenu: document.getElementById("btn-menu"),
      btnPause: document.getElementById("btn-pause"),

      // Terminal & Panels
      protocolBtns: document.querySelectorAll(".protocol-btn"),
      ruleItems: document.querySelectorAll("#rule-list li"),
      passwordInput: document.getElementById("password-input"),
      btnToggleVis: document.getElementById("btn-toggle-vis"),
      btnGenerate: document.getElementById("btn-generate"),
      btnVerify: document.getElementById("btn-verify"),
      btnCopy: document.getElementById("btn-copy"),
      strengthLabel: document.getElementById("strength-label"),
      strengthFill: document.getElementById("strength-fill"),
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
      if (event.key === "Enter" && this.state === GameState.MENU) {
        this.start();
      } else if (event.key === "Escape") {
        if (this.state === GameState.PLAYING) {
          this.pause();
        } else if (this.state === GameState.PAUSED) {
          this.resume();
        }
      }
    });

    this.ui.btnStart.addEventListener("click", () => this.start());
    this.ui.btnResume.addEventListener("click", () => this.resume());
    this.ui.btnMenu.addEventListener("click", () => this.toMenu());
    this.ui.btnPause.addEventListener("click", () => this.pause());

    this.ui.protocolBtns.forEach((btn) => {
      btn.addEventListener("click", () => this._selectProtocol(btn.dataset.protocol));
    });

    this.ui.passwordInput.addEventListener("input", () => this._analyzePassword());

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

  _evaluate(password) {
    const proto = PROTOCOLS[this.activeProtocol];
    const checks = {
      length: password.length >= proto.minLength,
      upper: /[A-Z]/.test(password),
      lower: /[a-z]/.test(password),
      number: /[0-9]/.test(password),
      symbol: /[^A-Za-z0-9]/.test(password),
    };

    let pool = 0;
    if (checks.lower) pool += 26;
    if (checks.upper) pool += 26;
    if (checks.number) pool += 10;
    if (checks.symbol) pool += 32;

    const entropy = password.length > 0 && pool > 0 ? password.length * Math.log2(pool) : 0;
    return { checks, entropy, target: proto.targetEntropy, allPassed: Object.values(checks).every(Boolean) };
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

  _analyzePassword() {
    const password = this.ui.passwordInput.value;
    const { checks, entropy, target } = this._evaluate(password);

    this.ui.ruleItems.forEach((item) => {
      item.classList.toggle("pass", Boolean(checks[item.dataset.rule]));
    });

    this.ui.metricEntropy.innerHTML = `${entropy.toFixed(1)} <small>bits</small>`;
    this.ui.metricLength.innerHTML = `${password.length} <small>chars</small>`;
    this.ui.metricCrack.textContent = this._formatCrackTime(entropy);

    const pct = Math.min(100, (entropy / target) * 100);
    this.ui.strengthFill.style.width = `${pct}%`;

    this.ui.terminalStatus.className = "status-pill";
    if (!password) {
      this.ui.strengthLabel.textContent = "UNRATED";
      this.ui.terminalStatus.textContent = "AWAITING INPUT";
    } else if (pct < 45) {
      this.ui.strengthLabel.textContent = "CRITICAL";
      this.ui.terminalStatus.textContent = "VULNERABLE";
      this.ui.terminalStatus.classList.add("status-weak");
    } else if (pct < 90) {
      this.ui.strengthLabel.textContent = "MODERATE";
      this.ui.terminalStatus.textContent = "PARTIAL SHIELD";
      this.ui.terminalStatus.classList.add("status-mid");
    } else {
      this.ui.strengthLabel.textContent = "FORTRESS";
      this.ui.terminalStatus.textContent = "READY TO LOCK";
      this.ui.terminalStatus.classList.add("status-strong");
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
      this._log(`[LOCK] Key verified! +${gained} entropy score.`, "ok");
    } else {
      this.integrity = Math.max(0, this.integrity - 10);
      this._syncHud();
      this._log(`[FAIL] Key below ${PROTOCOLS[this.activeProtocol].label} threshold.`, "err");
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
  }

  setState(nextState) {
    this.state = nextState;
    this.ui.menuOverlay.classList.toggle("hidden", nextState !== GameState.MENU);
    this.ui.pauseOverlay.classList.toggle("hidden", nextState !== GameState.PAUSED);
    this.ui.hud.classList.toggle("hidden", nextState === GameState.MENU);
    this.ui.trainingUI.classList.toggle("hidden", nextState === GameState.MENU);
  }

  start() {
    this.level = 1;
    this.score = 0;
    this.integrity = 100;
    this.verifiedCount = 0;
    this.ui.passwordInput.value = "";
    this._syncHud();
    this._analyzePassword();
    this.setState(GameState.PLAYING);
    this.ui.passwordInput.focus();
  }

  pause() {
    if (this.state === GameState.PLAYING) {
      this.setState(GameState.PAUSED);
    }
  }

  resume() {
    if (this.state === GameState.PAUSED) {
      this.setState(GameState.PLAYING);
    }
  }

  toMenu() {
    this.setState(GameState.MENU);
  }

  _syncHud() {
    this.ui.hudLevel.textContent = String(this.level).padStart(2, "0");
    this.ui.hudScore.textContent = String(this.score).padStart(4, "0");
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
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.background.render(this.ctx);
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const game = new Game("game-canvas");
  game.run();
});

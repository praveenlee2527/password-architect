/**
 * Password Architect
 * Core canvas setup, game loop, state management, and cyber background renderer.
 */

const GLYPHS = "0123456789ABCDEF#%&*@!?$";

const GameState = Object.freeze({
  MENU: "menu",
  PLAYING: "playing",
  PAUSED: "paused",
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
    // Scroll perspective grid
    this.gridOffset = (this.gridOffset + dt * 28) % 60;
    this.scanY = (this.scanY + dt * 95) % (this.height + 160);

    // Move floating network nodes
    for (const node of this.nodes) {
      node.x += node.vx * dt;
      node.y += node.vy * dt;
      node.pulse = time * 2.2 + node.radius;

      if (node.x < -20) node.x = this.width + 20;
      if (node.x > this.width + 20) node.x = -20;
      if (node.y < -20) node.y = this.height + 20;
      if (node.y > this.height + 20) node.y = -20;
    }

    // Drift subtle hex/binary data streams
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

    // 1. Deep cyber gradient backdrop
    const bg = ctx.createRadialGradient(w * 0.5, h * 0.35, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.8);
    bg.addColorStop(0, "#0d1a38");
    bg.addColorStop(0.45, "#070c1e");
    bg.addColorStop(1, "#03050d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. Soft ambient glow blobs
    this._drawAmbientGlow(ctx, w * 0.2, h * 0.25, Math.min(w, h) * 0.45, "rgba(0, 240, 255, 0.06)");
    this._drawAmbientGlow(ctx, w * 0.8, h * 0.72, Math.min(w, h) * 0.5, "rgba(139, 92, 246, 0.07)");

    // 3. Subtle moving grid
    this._drawGrid(ctx, w, h);

    // 4. Drifting glyph rain streams
    this._drawStreams(ctx);

    // 5. Connected floating nodes
    this._drawNetwork(ctx);

    // 6. Soft scanning light beam
    const scanGrad = ctx.createLinearGradient(0, this.scanY - 120, 0, this.scanY);
    scanGrad.addColorStop(0, "rgba(0, 240, 255, 0)");
    scanGrad.addColorStop(1, "rgba(0, 240, 255, 0.035)");
    ctx.fillStyle = scanGrad;
    ctx.fillRect(0, this.scanY - 120, w, 120);

    // 7. Subtle vignette
    const vignette = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.32, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(2, 4, 10, 0.55)");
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
    ctx.strokeStyle = "rgba(0, 240, 255, 0.055)";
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
        const alpha = (1 - i / stream.length) * (i === 0 ? 0.24 : 0.09);
        ctx.fillStyle = i === 0 ? `rgba(0, 255, 157, ${alpha})` : `rgba(0, 240, 255, ${alpha})`;
        ctx.fillText(stream.chars[i % stream.chars.length], stream.x, y);
      }
    }

    ctx.restore();
  }

  _drawNetwork(ctx) {
    const maxDist = 145;
    ctx.save();

    // Connecting lines
    for (let i = 0; i < this.nodes.length; i++) {
      const a = this.nodes[i];
      for (let j = i + 1; j < this.nodes.length; j++) {
        const b = this.nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < maxDist) {
          const alpha = (1 - dist / maxDist) * 0.18;
          ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    // Glowing nodes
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

    // Core gameplay metrics (ready for future mechanics)
    this.level = 1;
    this.score = 0;
    this.integrity = 100;

    this.background = new CyberBackground();

    // UI elements
    this.ui = {
      hud: document.getElementById("hud"),
      hudLevel: document.getElementById("hud-level"),
      hudScore: document.getElementById("hud-score"),
      hudIntegrity: document.getElementById("hud-integrity"),
      menuOverlay: document.getElementById("overlay-menu"),
      pauseOverlay: document.getElementById("overlay-pause"),
      btnStart: document.getElementById("btn-start"),
      btnResume: document.getElementById("btn-resume"),
      btnMenu: document.getElementById("btn-menu"),
      btnPause: document.getElementById("btn-pause"),
    };

    this._bindEvents();
    this.resize();
  }

  _bindEvents() {
    window.addEventListener("resize", () => this.resize());

    window.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && this.state === GameState.MENU) {
        this.start();
      } else if (event.key === "Escape" || event.key.toLowerCase() === "p") {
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
  }

  start() {
    this.level = 1;
    this.score = 0;
    this.integrity = 100;
    this._syncHud();
    this.setState(GameState.PLAYING);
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
  }

  run() {
    this.lastTimestamp = performance.now();
    const tick = (timestamp) => {
      const rawDt = (timestamp - this.lastTimestamp) / 1000;
      const dt = Math.min(rawDt, 0.05); // clamp delta time for tab switches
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
      // Gameplay logic goes here
    }
  }

  render() {
    this.ctx.clearRect(0, 0, this.width, this.height);
    this.background.render(this.ctx);

    if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
      this._renderPlayfieldPlaceholder();
    }
  }

  _renderPlayfieldPlaceholder() {
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;

    this.ctx.save();
    this.ctx.translate(cx, cy);

    // Subtle rotating cyber reticle in center as a structural anchor
    const radius = Math.min(this.width, this.height) * 0.16;
    this.ctx.strokeStyle = "rgba(0, 240, 255, 0.18)";
    this.ctx.lineWidth = 1.5;
    this.ctx.setLineDash([14, 10]);
    this.ctx.beginPath();
    this.ctx.arc(0, 0, radius, this.elapsedTime * 0.35, this.elapsedTime * 0.35 + Math.PI * 2);
    this.ctx.stroke();

    this.ctx.setLineDash([]);
    this.ctx.font = "600 13px Consolas, 'Courier New', monospace";
    this.ctx.fillStyle = "rgba(0, 240, 255, 0.75)";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText("ARCHITECT GRID ONLINE", 0, -8);

    this.ctx.font = "11px Consolas, 'Courier New', monospace";
    this.ctx.fillStyle = "rgba(126, 143, 178, 0.85)";
    this.ctx.fillText("READY FOR GAMEPLAY MODULES", 0, 14);

    this.ctx.restore();
  }
}

window.addEventListener("DOMContentLoaded", () => {
  const game = new Game("game-canvas");
  game.run();
});

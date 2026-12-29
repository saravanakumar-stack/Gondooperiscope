// Core Game Engine for Gondola Periscope
(function () {
  const canvas = document.getElementById("gameCanvas");
  const renderer = new window.GameRenderer(canvas);
  const LEVELS = window.LEVELS;
  const GameState = window.GameState;
  const fsm = new window.StateManager(GameState.TITLE);

  const LOGICAL_W = 1280;
  const LOGICAL_H = 720;
  const GRAVITY = 1380;
  const MOVE_SPEED = 310;
  const JUMP_VEL = -585;
  const GROUND_ACCEL = 16;
  const GROUND_FRICTION = 13;
  const AIR_ACCEL = 8;
  const AIR_FRICTION = 4;

  // UI elements
  const hud = document.getElementById("hud");
  const controlHint = document.getElementById("control-hint");
  const touchControls = document.getElementById("touch-controls");
  const screens = {
    menu: document.getElementById("screen-menu"),
    levelSelect: document.getElementById("screen-levels"),
    pause: document.getElementById("screen-pause"),
    won: document.getElementById("screen-won"),
    lost: document.getElementById("screen-lost")
  };

  const hudLevelName = document.getElementById("hud-level-name");
  const hudPrisms = document.getElementById("hud-prisms");
  const hudShards = document.getElementById("hud-shards");
  const hudHearts = document.getElementById("hud-hearts");
  const hudTimer = document.getElementById("hud-timer");
  const hudConveyor = document.getElementById("hud-conveyor");
  const hudConveyorPill = document.getElementById("hud-conveyor-pill");
  const hudWindPill = document.getElementById("hud-wind-pill");
  const levelGrid = document.getElementById("level-grid");
  const btnMute = document.getElementById("btn-mute");

  // Progress persistence
  let completedLevels = {};
  try {
    completedLevels = JSON.parse(localStorage.getItem("gp_completed") || "{}");
  } catch (e) {
    completedLevels = {};
  }

  // Input state
  const keys = { left: false, right: false, jump: false, periscope: false };
  let jumpPressed = false;
  let mouseWorld = { x: 0, y: 0 };

  // Game state
  let state = {
    mode: "menu",
    levelIndex: 0,
    level: LEVELS[0],
    time: 0,
    elapsed: 0,
    camera: { x: 0, y: 0 },
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    player: null,
    gondolas: [],
    prisms: [],
    reflectors: [],
    sentries: [],
    shards: [],
    particles: [],
    snowflakes: [],
    nearestPrism: null,
    prismsAligned: 0,
    gateOpen: false,
    shardsCollected: 0,
    periscopeActive: false,
    aimAngle: 0
  };

  function initSnow() {
    state.snowflakes = [];
    for (let i = 0; i < 65; i++) {
      state.snowflakes.push({
        x: Math.random() * LOGICAL_W,
        y: Math.random() * LOGICAL_H,
        r: 1.2 + Math.random() * 2.4,
        speedY: 24 + Math.random() * 44,
        alpha: 0.25 + Math.random() * 0.55
      });
    }
  }

  function loadLevel(index) {
    state.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    const lv = LEVELS[state.levelIndex];
    state.level = lv;
    state.elapsed = 0;
    state.shake = 0;
    state.particles = [];
    state.gateOpen = false;
    state.prismsAligned = 0;
    state.shardsCollected = 0;
    state.nearestPrism = null;
    state.periscopeActive = false;

    state.player = {
      x: lv.spawn.x,
      y: lv.spawn.y,
      w: 28,
      h: 48,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      health: 3,
      maxHealth: 3,
      invuln: 0,
      coyote: 0,
      jumpBuffer: 0,
      attachedGondola: null,
      animState: "idle",
      scaleX: 1,
      scaleY: 1
    };
    state.checkpoint = { x: lv.spawn.x, y: lv.spawn.y };

    state.gondolas = lv.gondolas.map((g) => ({
      ...g,
      t: 0,
      dir: 1,
      carriageX: g.x1,
      carriageY: g.y1,
      prevCarriageX: g.x1,
      swing: 0,
      swingVel: 0
    }));

    state.prisms = lv.prisms.map((p) => ({
      ...p,
      displayAngle: p.angle * (Math.PI / 2),
      cooldown: 0
    }));

    state.reflectors = lv.reflectors.map((r) => ({ ...r }));
    state.sentries = lv.sentries.map((s) => ({ ...s, vx: s.speed }));
    state.shards = lv.shards.map((s) => ({ ...s, collected: false }));

    state.camera.x = Math.max(0, state.player.x - LOGICAL_W * 0.35);
    state.camera.y = Math.max(0, state.player.y - LOGICAL_H * 0.55);

    updateHud();
  }

  function setMode(mode, payload = null) {
    if (fsm.current !== mode && !fsm.transition(mode, payload)) {
      return false;
    }
    state.mode = fsm.current;
    Object.values(screens).forEach((el) => el.classList.add("hidden"));
    const playing = state.mode === GameState.PLAYING;
    hud.classList.toggle("hidden", !playing);
    controlHint.classList.toggle("hidden", !playing);
    touchControls.classList.toggle("hidden", !playing);

    if (state.mode === GameState.LEVEL_COMPLETE || state.mode === GameState.WON) {
      screens.won.classList.remove("hidden");
    } else if (screens[state.mode]) {
      screens[state.mode].classList.remove("hidden");
    }
    if (state.mode === GameState.LEVEL_SELECT) renderLevelCards();
    return true;
  }

  function renderLevelCards() {
    levelGrid.innerHTML = "";
    LEVELS.forEach((lv, idx) => {
      const done = Boolean(completedLevels[lv.id]);
      const card = document.createElement("button");
      card.className = "level-card" + (done ? " completed" : "");
      card.innerHTML = `
        <div class="lvl-top">
          <span class="lvl-num">STATION ${lv.code}</span>
          <span class="lvl-status">${done ? "★ CLEARED" : lv.prisms.length + " PRISM" + (lv.prisms.length > 1 ? "S" : "")}</span>
        </div>
        <div class="lvl-name">${lv.name}</div>
        <div class="lvl-desc">${lv.subtitle}</div>
      `;
      card.addEventListener("click", () => {
        window.sound.unlock();
        loadLevel(idx);
        setMode("playing");
      });
      levelGrid.appendChild(card);
    });
  }

  function updateHud() {
    const lv = state.level;
    hudLevelName.textContent = `${lv.code} · ${lv.name}`;
    hudPrisms.textContent = `${state.prismsAligned} / ${state.prisms.length}`;
    hudShards.textContent = `${state.shardsCollected}`;
    hudTimer.textContent = formatTime(state.elapsed);

    hudHearts.innerHTML = "";
    for (let i = 0; i < state.player.maxHealth; i++) {
      const h = document.createElement("span");
      h.className = "heart" + (i < state.player.health ? " active" : "");
      hudHearts.appendChild(h);
    }
  }

  function formatTime(sec) {
    const s = Math.floor(sec);
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
  }

  function spawnBurst(x, y, color, count = 14) {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 70 + Math.random() * 170;
      state.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 30,
        size: 2.5 + Math.random() * 3,
        color,
        life: 0.45 + Math.random() * 0.3,
        maxLife: 0.75
      });
    }
  }

  function rotatePrism(pr) {
    if (!pr || pr.cooldown > 0) return;
    const wasAligned = pr.angle === pr.targetAngle;
    pr.angle = (pr.angle + 1) % 4;
    pr.cooldown = 0.22;
    const nowAligned = pr.angle === pr.targetAngle;

    if (nowAligned && !wasAligned) {
      window.sound.prismLock();
      spawnBurst(pr.x, pr.y - 72, "#ffe19c", 22);
      state.shake = Math.max(state.shake, 7);
      // Save checkpoint at aligned prism station
      state.checkpoint = { x: pr.x - 14, y: pr.y - 54 };
    } else {
      window.sound.rotatePrism();
      spawnBurst(pr.x, pr.y - 72, "#7fd8ff", 10);
    }

    state.prismsAligned = state.prisms.filter((p) => p.angle === p.targetAngle).length;
    if (!state.gateOpen && state.prismsAligned === state.prisms.length) {
      state.gateOpen = true;
      window.sound.gateOpen();
      spawnBurst(state.level.exit.x, state.level.exit.y + 40, "#ffe19c", 30);
      state.shake = Math.max(state.shake, 10);
    }
    updateHud();
  }

  function hurtPlayer(sourceX) {
    const p = state.player;
    if (p.invuln > 0) return;
    p.health -= 1;
    p.invuln = 1.25;
    p.vy = -340;
    p.vx = (p.x + p.w / 2 >= sourceX ? 1 : -1) * 240;
    state.shake = 12;
    window.sound.hurt();
    spawnBurst(p.x + p.w / 2, p.y + p.h / 2, "#ff6b7a", 16);
    updateHud();

    if (p.health <= 0) {
      window.sound.defeat();
      setMode("lost");
    }
  }

  function update(dt) {
    state.time += dt;

    // Snow always drifts gently even on menu
    const wind = state.level.palette.wind;
    for (const f of state.snowflakes) {
      f.y += f.speedY * dt;
      f.x -= (wind * 0.8 + 12) * dt;
      if (f.y > LOGICAL_H + 10) {
        f.y = -10;
        f.x = Math.random() * LOGICAL_W;
      }
      if (f.x < -10) f.x = LOGICAL_W + 10;
    }

    // Update gondolas for live ambient menu backdrop
    for (const g of state.gondolas) {
      g.prevCarriageX = g.carriageX;
      g.t += g.speed * dt * g.dir;
      if (g.t >= 1) { g.t = 1; g.dir = -1; }
      if (g.t <= 0) { g.t = 0; g.dir = 1; }
      const ease = g.t * g.t * (3 - 2 * g.t);
      g.carriageX = g.x1 + (g.x2 - g.x1) * ease;
      g.carriageY = g.y1 + (g.y2 - g.y1) * ease;
      const accel = (g.carriageX - g.prevCarriageX) / Math.max(0.001, dt);
      const targetSwing = Math.max(-0.18, Math.min(0.18, -accel * 0.00055));
      g.swingVel += (targetSwing - g.swing) * 18 * dt;
      g.swingVel *= 0.92;
      g.swing += g.swingVel * dt;
    }

    if (state.mode !== "playing") {
      // Gentle camera pan on menu
      if (state.mode === "menu") {
        state.camera.x = (Math.sin(state.time * 0.14) * 0.5 + 0.5) * Math.max(0, state.level.worldWidth - LOGICAL_W);
      }
      return;
    }

    state.elapsed += dt;
    const p = state.player;
    if (p.invuln > 0) p.invuln -= dt;

    // Horizontal input
    let move = 0;
    if (keys.left) move -= 1;
    if (keys.right) move += 1;
    if (move !== 0) p.facing = move;

    const rate = move !== 0
      ? (p.onGround ? GROUND_ACCEL : AIR_ACCEL)
      : (p.onGround ? GROUND_FRICTION : AIR_FRICTION);
    p.vx += (move * MOVE_SPEED - p.vx) * Math.min(1, rate * dt);

    // Coyote time & jump buffering
    if (p.onGround) p.coyote = 0.12;
    else p.coyote = Math.max(0, p.coyote - dt);

    if (jumpPressed) p.jumpBuffer = 0.12;
    else p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);
    jumpPressed = false;

    if (p.jumpBuffer > 0 && p.coyote > 0) {
      p.vy = JUMP_VEL;
      p.scaleX = 0.82;
      p.scaleY = 1.22;
      if (p.attachedGondola) {
        p.vx += (p.attachedGondola.carriageX - p.attachedGondola.prevCarriageX) * 6;
      }
      p.attachedGondola = null;
      p.onGround = false;
      p.coyote = 0;
      p.jumpBuffer = 0;
      window.sound.jump();
      spawnBurst(p.x + p.w / 2, p.y + p.h, "#c8f1ff", 6);
    }

    // Gravity
    p.vy = Math.min(820, p.vy + GRAVITY * dt);

    // Conveyor reversal timing (toggles every 5.5s on levels with conveyors)
    state.conveyorDir = Math.floor(state.elapsed / 5.5) % 2 === 0 ? 1 : -1;

    // Subtle crosswind gust when airborne on high-altitude levels
    const gustWave = Math.sin(state.time * 0.9);
    state.crosswindActive = wind >= 40 && gustWave > 0.35;
    if (state.crosswindActive && !p.onGround) {
      p.vx -= (wind * 1.15) * dt;
    }

    const allSolids = [...state.level.platforms, ...state.level.conveyors];

    // Move & resolve horizontal collisions (prevents clipping into platform sides)
    p.x += p.vx * dt;
    p.x = Math.max(10, Math.min(state.level.worldWidth - p.w - 10, p.x));
    for (const s of allSolids) {
      if (p.y + p.h > s.y + 8 && p.y < s.y + s.h - 4) {
        if (p.x + p.w > s.x && p.x < s.x + s.w) {
          if (p.vx > 0) {
            p.x = s.x - p.w;
            p.vx = 0;
          } else if (p.vx < 0) {
            p.x = s.x + s.w;
            p.vx = 0;
          }
        }
      }
    }

    // Move & resolve swept vertical collisions (prevents tunneling through platforms)
    const wasOnGround = p.onGround;
    const prevBottom = p.y + p.h;
    p.onGround = false;
    p.y += p.vy * dt;

    for (const s of allSolids) {
      if (p.x + p.w > s.x + 2 && p.x < s.x + s.w - 2) {
        if (p.vy >= 0 && prevBottom <= s.y + 18 && p.y + p.h >= s.y) {
          p.y = s.y - p.h;
          p.vy = 0;
          p.onGround = true;
          if (s.speed) {
            p.x += s.speed * state.conveyorDir * dt;
            p.x = Math.max(10, Math.min(state.level.worldWidth - p.w - 10, p.x));
          }
        }
      }
    }

    // Gondola landing deck swept attachment
    p.attachedGondola = null;
    for (const g of state.gondolas) {
      const deckX = g.carriageX - g.w / 2 + 6;
      const deckY = g.carriageY + g.cableDrop - 6;
      const deckW = g.w - 12;
      if (p.x + p.w > deckX && p.x < deckX + deckW) {
        if (p.vy >= 0 && prevBottom <= deckY + 24 && p.y + p.h >= deckY) {
          p.y = deckY - p.h;
          p.vy = 0;
          p.onGround = true;
          p.attachedGondola = g;
          p.x += g.carriageX - g.prevCarriageX;
          p.x = Math.max(10, Math.min(state.level.worldWidth - p.w - 10, p.x));
        }
      }
    }

    if (p.onGround && !wasOnGround) {
      window.sound.land();
      p.scaleX = 1.24;
      p.scaleY = 0.78;
      spawnBurst(p.x + p.w / 2, p.y + p.h, "#d8f0ff", 7);
    }

    // Smoothly relax squash-and-stretch and update animation state
    p.scaleX += (1 - p.scaleX) * Math.min(1, 14 * dt);
    p.scaleY += (1 - p.scaleY) * Math.min(1, 14 * dt);
    if (p.invuln > 0.9) p.animState = "damaged";
    else if (!p.onGround && p.vy < -40) p.animState = "jump";
    else if (!p.onGround && p.vy > 40) p.animState = "fall";
    else if (Math.abs(p.vx) > 25) p.animState = "move";
    else p.animState = "idle";

    // Fall into abyss — respawn at latest checkpoint
    if (p.y > state.level.worldHeight + 80) {
      hurtPlayer(p.x);
      p.x = state.checkpoint.x;
      p.y = state.checkpoint.y;
      p.vx = 0;
      p.vy = 0;
    }

    // Update prisms & find nearest
    state.nearestPrism = null;
    let bestDist = 115;
    for (const pr of state.prisms) {
      if (pr.cooldown > 0) pr.cooldown -= dt;
      const targetDisplay = pr.angle * (Math.PI / 2);
      const diff = ((targetDisplay - pr.displayAngle + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
      pr.displayAngle += diff * 12 * dt;

      const d = Math.hypot(p.x + p.w / 2 - pr.x, p.y + p.h / 2 - (pr.y - 45));
      if (d < bestDist) {
        bestDist = d;
        state.nearestPrism = pr;
      }
    }

    // Periscope aim angle
    state.periscopeActive = keys.periscope;
    state.aimAngle = Math.atan2(mouseWorld.y - (p.y + 12), mouseWorld.x - (p.x + p.w / 2));

    // Sentries with forward scanning-cone AI
    for (const se of state.sentries) {
      const px = p.x + p.w / 2;
      const py = p.y + p.h / 2;
      const dir = se.vx >= 0 ? 1 : -1;
      const dx = px - se.x;
      const dy = Math.abs(py - se.y);
      const inCone = dx * dir > 0 && Math.abs(dx) < 135 && dy < 42;
      se.alert = inCone;
      const targetSpeed = inCone ? se.speed * 1.45 : se.speed;
      se.vx = dir * targetSpeed;

      se.x += se.vx * dt;
      if (se.x <= se.minX) { se.x = se.minX; se.vx = Math.abs(se.speed); }
      if (se.x >= se.maxX) { se.x = se.maxX; se.vx = -Math.abs(se.speed); }
      const d = Math.hypot(px - se.x, py - se.y);
      if (d < 34) hurtPlayer(se.x);
    }

    // Hazards
    for (const hz of state.level.hazards) {
      if (hz.type === "void") continue;
      if (p.x + p.w > hz.x && p.x < hz.x + hz.w && p.y + p.h > hz.y && p.y < hz.y + hz.h) {
        hurtPlayer(hz.x + hz.w / 2);
      }
    }

    // Collect shards
    for (const s of state.shards) {
      if (s.collected) continue;
      const d = Math.hypot(p.x + p.w / 2 - s.x, p.y + p.h / 2 - s.y);
      if (d < 30) {
        s.collected = true;
        state.shardsCollected += 1;
        window.sound.shard();
        spawnBurst(s.x, s.y, "#ffe19c", 12);
        updateHud();
      }
    }

    // Exit gate win check
    if (state.gateOpen) {
      const ex = state.level.exit;
      if (Math.hypot(p.x + p.w / 2 - ex.x, p.y + p.h / 2 - (ex.y + 45)) < 48) {
        completedLevels[state.level.id] = true;
        try {
          localStorage.setItem("gp_completed", JSON.stringify(completedLevels));
        } catch (e) {}
        window.sound.win();
        const isFinal = state.levelIndex === LEVELS.length - 1;
        document.getElementById("won-eyebrow").textContent =
          isFinal ? "EXPEDITION COMPLETE" : "STATION CLEARED";
        document.getElementById("won-title").textContent = state.level.name.toUpperCase();
        document.getElementById("won-time").textContent = formatTime(state.elapsed);
        document.getElementById("won-shards").textContent = `${state.shardsCollected} / ${state.shards.length}`;
        document.getElementById("won-health").textContent = `${p.health} / ${p.maxHealth}`;
        document.getElementById("btn-next-level").style.display = isFinal ? "none" : "block";
        setMode(isFinal ? GameState.WON : GameState.LEVEL_COMPLETE);
      }
    }

    // Particles
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 220 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }

    // Smooth camera follow with look-ahead
    const targetCamX = Math.max(0, Math.min(state.level.worldWidth - LOGICAL_W, p.x - LOGICAL_W * 0.4 + p.facing * 70));
    const targetCamY = Math.max(0, Math.min(state.level.worldHeight - LOGICAL_H, p.y - LOGICAL_H * 0.56));
    state.camera.x += (targetCamX - state.camera.x) * 6 * dt;
    state.camera.y += (targetCamY - state.camera.y) * 5 * dt;

    // Screen shake decay
    if (state.shake > 0.2) {
      state.shakeX = (Math.random() - 0.5) * state.shake;
      state.shakeY = (Math.random() - 0.5) * state.shake;
      state.shake *= 0.85;
    } else {
      state.shakeX = 0;
      state.shakeY = 0;
      state.shake = 0;
    }

    // Update timer & live environmental HUD indicators
    hudTimer.textContent = formatTime(state.elapsed);
    if (hudConveyorPill) {
      const hasConv = state.level.conveyors.length > 0;
      hudConveyorPill.classList.toggle("hidden", !hasConv);
      if (hasConv && hudConveyor) {
        hudConveyor.textContent = state.conveyorDir >= 0 ? "⇄ FWD" : "⇄ REV";
      }
    }
    if (hudWindPill) {
      hudWindPill.classList.toggle("hidden", !state.crosswindActive);
    }
  }

  // Loop
  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(dt);
    renderer.render(state);
    requestAnimationFrame(loop);
  }

  // Keyboard input
  window.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " ", "arrowdown"].includes(k)) e.preventDefault();

    if (k === "a" || k === "arrowleft") keys.left = true;
    if (k === "d" || k === "arrowright") keys.right = true;
    if (k === "w" || k === "arrowup" || k === " ") {
      window.sound.unlock();
      if (!keys.jump) jumpPressed = true;
      keys.jump = true;
    }
    if (k === "q" || k === "shift") {
      if (!keys.periscope && state.mode === "playing") window.sound.periscope();
      keys.periscope = true;
    }
    if (k === "e" && state.mode === "playing" && state.nearestPrism) {
      window.sound.unlock();
      rotatePrism(state.nearestPrism);
    }
    if (k === "enter") {
      window.sound.unlock();
      if (state.mode === GameState.TITLE) {
        loadLevel(0);
        setMode(GameState.PLAYING);
      } else if (state.mode === GameState.LEVEL_COMPLETE) {
        loadLevel(state.levelIndex + 1);
        setMode(GameState.PLAYING);
      } else if (state.mode === GameState.LOST) {
        loadLevel(state.levelIndex);
        setMode(GameState.PLAYING);
      }
    }
    if (k === "l" && state.mode === GameState.TITLE) {
      setMode(GameState.LEVEL_SELECT);
    }
    if (k === "r" && [GameState.PLAYING, GameState.PAUSED, GameState.LOST, GameState.LEVEL_COMPLETE, GameState.WON].includes(state.mode)) {
      window.sound.unlock();
      loadLevel(state.levelIndex);
      setMode(GameState.PLAYING);
    }
    if ((k === "escape" || k === "p") && (state.mode === GameState.PLAYING || state.mode === GameState.PAUSED)) {
      setMode(state.mode === GameState.PLAYING ? GameState.PAUSED : GameState.PLAYING);
    }
    if (k === "m") {
      btnMute.textContent = window.sound.toggleMute() ? "🔇" : "🔊";
    }
  });

  window.addEventListener("keyup", (e) => {
    const k = e.key.toLowerCase();
    if (k === "a" || k === "arrowleft") keys.left = false;
    if (k === "d" || k === "arrowright") keys.right = false;
    if (k === "w" || k === "arrowup" || k === " ") keys.jump = false;
    if (k === "q" || k === "shift") keys.periscope = false;
  });

  // Mouse aiming & clicking prisms
  function updateMouseCoords(e) {
    const rect = canvas.getBoundingClientRect();
    const lx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const ly = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;
    mouseWorld.x = lx + state.camera.x;
    mouseWorld.y = ly + state.camera.y;
  }

  canvas.addEventListener("mousemove", updateMouseCoords);
  canvas.addEventListener("mousedown", (e) => {
    window.sound.unlock();
    updateMouseCoords(e);
    if (state.mode !== "playing") return;
    // Click directly on a prism stalk to rotate it
    for (const pr of state.prisms) {
      const d = Math.hypot(mouseWorld.x - pr.x, mouseWorld.y - (pr.y - 68));
      if (d < 52) {
        rotatePrism(pr);
        return;
      }
    }
    if (state.nearestPrism) rotatePrism(state.nearestPrism);
  });

  // Touch buttons
  function bindTouch(id, onDown, onUp) {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      window.sound.unlock();
      onDown();
    });
    if (onUp) {
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
      el.addEventListener("pointerleave", onUp);
    }
  }
  bindTouch("t-left", () => (keys.left = true), () => (keys.left = false));
  bindTouch("t-right", () => (keys.right = true), () => (keys.right = false));
  bindTouch("t-jump", () => { jumpPressed = true; keys.jump = true; }, () => (keys.jump = false));
  bindTouch("t-interact", () => { if (state.nearestPrism) rotatePrism(state.nearestPrism); });
  bindTouch("t-periscope", () => { keys.periscope = true; window.sound.periscope(); }, () => (keys.periscope = false));

  // UI Button bindings
  document.getElementById("btn-play").addEventListener("click", () => {
    window.sound.unlock();
    loadLevel(0);
    setMode("playing");
  });
  document.getElementById("btn-levels").addEventListener("click", () => setMode("levelSelect"));
  document.getElementById("btn-back-menu").addEventListener("click", () => setMode("menu"));
  document.getElementById("btn-pause-hud").addEventListener("click", () => setMode("paused"));
  document.getElementById("btn-restart-hud").addEventListener("click", () => { loadLevel(state.levelIndex); setMode("playing"); });
  document.getElementById("btn-resume").addEventListener("click", () => setMode("playing"));
  document.getElementById("btn-restart-pause").addEventListener("click", () => { loadLevel(state.levelIndex); setMode("playing"); });
  document.getElementById("btn-levels-pause").addEventListener("click", () => setMode("levelSelect"));
  document.getElementById("btn-menu-pause").addEventListener("click", () => setMode("menu"));
  document.getElementById("btn-next-level").addEventListener("click", () => { loadLevel(state.levelIndex + 1); setMode("playing"); });
  document.getElementById("btn-replay-won").addEventListener("click", () => { loadLevel(state.levelIndex); setMode("playing"); });
  document.getElementById("btn-levels-won").addEventListener("click", () => setMode("levelSelect"));
  document.getElementById("btn-retry").addEventListener("click", () => { loadLevel(state.levelIndex); setMode("playing"); });
  document.getElementById("btn-levels-lost").addEventListener("click", () => setMode("levelSelect"));
  document.getElementById("btn-menu-lost").addEventListener("click", () => setMode("menu"));
  btnMute.addEventListener("click", () => {
    window.sound.unlock();
    btnMute.textContent = window.sound.toggleMute() ? "🔇" : "🔊";
  });

  // Boot
  initSnow();
  loadLevel(0);
  setMode("menu");
  requestAnimationFrame(loop);
})();

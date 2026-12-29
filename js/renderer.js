// Premium HTML5 Canvas 2D Renderer for Gondola Periscope
class GameRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.w = 1280;
    this.h = 720;
  }

  render(state) {
    const ctx = this.ctx;
    const { level, camera, time, shakeX, shakeY } = state;
    const pal = level.palette;

    ctx.save();
    ctx.clearRect(0, 0, this.w, this.h);

    // 1. Sky gradient & alpine sun
    this.drawSky(ctx, pal, time);

    // 2. Layered parallax mountain peaks, clouds & fog
    this.drawParallaxMountains(ctx, pal, camera.x, time);

    // 3. World-space transform
    ctx.save();
    ctx.translate(Math.round(-camera.x + shakeX), Math.round(-camera.y + shakeY));

    // Support towers & catenary cables behind platforms
    for (const t of level.towers) this.drawTower(ctx, t, time);
    for (const c of level.cables) this.drawCable(ctx, c, time);

    // Spawn gondola station terminal
    this.drawStationTerminal(ctx, level.spawn, time);

    // Exit Beacon / Grand Station Gate
    this.drawExitGate(ctx, level.exit, state.gateOpen, state.prismsAligned, state.prisms.length, time);

    // Crystal Reflectors & beams from aligned prisms
    this.drawReflectorBeams(ctx, state, time);
    for (const r of state.reflectors) this.drawReflector(ctx, r, time);

    // Platforms & Conveyors
    for (const p of level.platforms) this.drawPlatform(ctx, p);
    for (const cv of level.conveyors) this.drawConveyor(ctx, cv, time, state.conveyorDir || 1);

    // Hazards
    for (const hz of level.hazards) this.drawHazard(ctx, hz, time);

    // Shards
    for (const s of state.shards) {
      if (!s.collected) this.drawShard(ctx, s, time);
    }

    // Optional world-space tutorial signs (Level 1)
    if (level.tutorials) {
      for (const tut of level.tutorials) {
        this.drawTutorialSign(ctx, tut, time);
      }
    }

    // Gondolas
    for (const g of state.gondolas) this.drawGondola(ctx, g, time);

    // Rotating Prism Stalks
    for (const pr of state.prisms) {
      const near = state.nearestPrism === pr;
      this.drawPrismStalk(ctx, pr, near, time);
    }

    // Sentry enemies
    for (const se of state.sentries) this.drawSentry(ctx, se, time);

    // Player periscope beam
    if (state.periscopeActive && state.mode === "playing") {
      this.drawPeriscopeBeam(ctx, state, time);
    }

    // Player character
    this.drawPlayer(ctx, state.player, state.periscopeActive, time);

    // Particles (sparks, bursts, snow)
    this.drawParticles(ctx, state.particles);

    ctx.restore();

    // 4. Foreground atmospheric snow & wind streaks (screen space)
    this.drawWeather(ctx, state.snowflakes, pal.wind, time);

    // 5. Subtle vignette for depth & readability
    const vig = ctx.createRadialGradient(this.w * 0.5, this.h * 0.5, this.w * 0.34, this.w * 0.5, this.h * 0.5, this.w * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(4,10,22,0.38)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.restore();
  }

  drawSky(ctx, pal, time) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.h);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(0.55, pal.skyMid);
    grad.addColorStop(1, pal.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.w, this.h);

    // Subtle stars near zenith
    ctx.fillStyle = "rgba(235, 245, 255, 0.45)";
    for (let i = 0; i < 36; i++) {
      const sx = (i * 197.3) % this.w;
      const sy = (i * 73.7) % (this.h * 0.36);
      const r = 0.8 + ((i * 13) % 10) * 0.1;
      const alpha = 0.25 + 0.35 * Math.sin(time * 1.4 + i);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Warm alpine sun / alpenglow
    const sunX = this.w * pal.sunX;
    const sunY = this.h * pal.sunY;
    const glow = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, 260);
    glow.addColorStop(0, pal.sunColor);
    glow.addColorStop(0.2, "rgba(255, 224, 158, 0.45)");
    glow.addColorStop(1, "rgba(255, 224, 158, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, this.w, this.h);

    ctx.fillStyle = "#fff4d6";
    ctx.beginPath();
    ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
    ctx.fill();

    // Subtle atmospheric light rays
    ctx.save();
    ctx.translate(sunX, sunY);
    for (let i = 0; i < 4; i++) {
      const ang = 0.4 + i * 0.45 + Math.sin(time * 0.25 + i) * 0.05;
      ctx.save();
      ctx.rotate(ang);
      const ray = ctx.createLinearGradient(0, 0, 520, 0);
      ray.addColorStop(0, "rgba(255, 234, 184, 0.11)");
      ray.addColorStop(1, "rgba(255, 234, 184, 0)");
      ctx.fillStyle = ray;
      ctx.beginPath();
      ctx.moveTo(0, -14);
      ctx.lineTo(520, -48);
      ctx.lineTo(520, 48);
      ctx.lineTo(0, 14);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  drawParallaxMountains(ctx, pal, camX, time) {
    // Drifting clouds
    ctx.fillStyle = "rgba(225, 239, 255, 0.14)";
    for (let i = 0; i < 7; i++) {
      const cx = ((i * 290 - camX * 0.08 + time * (8 + (i % 3) * 3)) % (this.w + 360)) - 180;
      const cy = 95 + (i % 4) * 58;
      this.drawCloud(ctx, cx, cy, 85 + (i % 3) * 28);
    }

    // Far snowy range
    this.drawMountainLayer(ctx, pal.mountainFar, "rgba(218, 238, 255, 0.5)", camX * 0.12, 410, 165, 260, 0.4);
    // Mid range
    this.drawMountainLayer(ctx, pal.mountainMid, "rgba(186, 220, 245, 0.35)", camX * 0.24, 470, 145, 210, 1.8);
    // Atmospheric fog band
    const fog = ctx.createLinearGradient(0, 390, 0, 720);
    fog.addColorStop(0, "rgba(180,218,248,0)");
    fog.addColorStop(0.55, pal.fogColor);
    fog.addColorStop(1, "rgba(10, 22, 40, 0.55)");
    ctx.fillStyle = fog;
    ctx.fillRect(0, 390, this.w, 330);
    // Near range
    this.drawMountainLayer(ctx, pal.mountainNear, "rgba(130, 175, 215, 0.2)", camX * 0.38, 550, 115, 180, 3.1);
  }

  drawCloud(ctx, x, y, size) {
    ctx.beginPath();
    ctx.ellipse(x, y, size, size * 0.34, 0, 0, Math.PI * 2);
    ctx.ellipse(x - size * 0.42, y + 6, size * 0.55, size * 0.26, 0, 0, Math.PI * 2);
    ctx.ellipse(x + size * 0.42, y + 8, size * 0.5, size * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMountainLayer(ctx, color, snowColor, offset, baseY, amp, step, seed) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, this.h);
    const start = Math.floor(offset / step) * step - step;
    const peaks = [];
    for (let x = start; x <= offset + this.w + step * 2; x += step) {
      const idx = Math.round(x / step);
      const h = amp * (0.55 + 0.45 * Math.abs(Math.sin(idx * 1.7 + seed)));
      const sx = x - offset;
      const sy = baseY - h;
      peaks.push({ x: sx, y: sy });
      ctx.lineTo(sx, sy);
    }
    ctx.lineTo(this.w, this.h);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = snowColor;
    for (let i = 1; i < peaks.length - 1; i++) {
      const p = peaks[i];
      const prev = peaks[i - 1];
      const next = peaks[i + 1];
      if (p.y < prev.y && p.y < next.y) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - step * 0.22, p.y + 42);
        ctx.lineTo(p.x - step * 0.05, p.y + 32);
        ctx.lineTo(p.x + step * 0.06, p.y + 44);
        ctx.lineTo(p.x + step * 0.22, p.y + 38);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  drawTower(ctx, t, time) {
    const topY = t.y - t.height;
    ctx.save();
    ctx.strokeStyle = "#334d6e";
    ctx.lineWidth = 6;
    // Lattice A-frame legs
    ctx.beginPath();
    ctx.moveTo(t.x - 34, t.y);
    ctx.lineTo(t.x - 10, topY);
    ctx.moveTo(t.x + 34, t.y);
    ctx.lineTo(t.x + 10, topY);
    ctx.stroke();

    // Cross braces
    ctx.strokeStyle = "#253b57";
    ctx.lineWidth = 3;
    const steps = 6;
    for (let i = 0; i < steps; i++) {
      const f1 = i / steps;
      const f2 = (i + 1) / steps;
      const y1 = t.y - t.height * f1;
      const y2 = t.y - t.height * f2;
      const w1 = 34 - 24 * f1;
      const w2 = 34 - 24 * f2;
      ctx.beginPath();
      ctx.moveTo(t.x - w1, y1);
      ctx.lineTo(t.x + w2, y2);
      ctx.moveTo(t.x + w1, y1);
      ctx.lineTo(t.x - w2, y2);
      ctx.stroke();
    }

    // Crossbar & mechanical sheaves
    ctx.strokeStyle = "#5c7da3";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(t.x - 42, topY + 6);
    ctx.lineTo(t.x + 42, topY + 6);
    ctx.stroke();

    this.drawSheave(ctx, t.x - 32, topY + 6, 13, time * 1.4);
    this.drawSheave(ctx, t.x + 32, topY + 6, 13, time * 1.4);

    // Warning beacon light on top
    const pulse = 0.55 + 0.45 * Math.sin(time * 4 + t.x);
    ctx.fillStyle = `rgba(245, 193, 93, ${pulse})`;
    ctx.beginPath();
    ctx.arc(t.x, topY - 4, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawSheave(ctx, x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = "#18293f";
    ctx.strokeStyle = "#95b7d9";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(r - 2, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawCable(ctx, c, time) {
    const mx = (c.x1 + c.x2) / 2;
    const my = (c.y1 + c.y2) / 2 + c.sag;
    ctx.save();
    ctx.strokeStyle = "rgba(180, 212, 240, 0.72)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(c.x1, c.y1);
    ctx.quadraticCurveTo(mx, my, c.x2, c.y2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(255, 255, 255, 0.25)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(c.x1, c.y1 - 1);
    ctx.quadraticCurveTo(mx, my - 1, c.x2, c.y2 - 1);
    ctx.stroke();

    // Animated haul-cable damper beads
    ctx.fillStyle = "rgba(245, 193, 93, 0.65)";
    for (let i = 0; i < 4; i++) {
      const t = ((time * 0.08 + i * 0.25) % 1);
      const omt = 1 - t;
      const bx = omt * omt * c.x1 + 2 * omt * t * mx + t * t * c.x2;
      const by = omt * omt * c.y1 + 2 * omt * t * my + t * t * c.y2;
      ctx.beginPath();
      ctx.arc(bx, by, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawStationTerminal(ctx, spawn, time) {
    const x = spawn.x - 42;
    const baseY = spawn.y + 80;
    ctx.save();
    // Timber & steel chalet station house
    ctx.fillStyle = "#162942";
    ctx.strokeStyle = "#4d7096";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, baseY - 108, 108, 108, [6, 6, 0, 0]);
    ctx.fill();
    ctx.stroke();

    // Pitched snowy roof
    ctx.fillStyle = "#0e1c30";
    ctx.beginPath();
    ctx.moveTo(x - 16, baseY - 104);
    ctx.lineTo(x + 54, baseY - 142);
    ctx.lineTo(x + 124, baseY - 104);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = "#e6f2fc";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - 14, baseY - 104);
    ctx.lineTo(x + 54, baseY - 142);
    ctx.lineTo(x + 122, baseY - 104);
    ctx.stroke();

    // Warm station window
    const glow = 0.78 + 0.14 * Math.sin(time * 2.2);
    ctx.fillStyle = `rgba(255, 218, 138, ${glow})`;
    ctx.beginPath();
    ctx.roundRect(x + 18, baseY - 82, 42, 34, 4);
    ctx.fill();
    ctx.strokeStyle = "#2b4260";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 39, baseY - 82);
    ctx.lineTo(x + 39, baseY - 48);
    ctx.stroke();

    // Boarding doorway
    ctx.fillStyle = "#0a1526";
    ctx.beginPath();
    ctx.roundRect(x + 70, baseY - 62, 26, 62, [6, 6, 0, 0]);
    ctx.fill();

    // Overhead station lantern
    ctx.fillStyle = "#ffe19c";
    ctx.beginPath();
    ctx.arc(x + 83, baseY - 72, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPlatform(ctx, p) {
    ctx.save();
    // Base body
    const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
    if (p.type === "snow") {
      grad.addColorStop(0, "#243b59");
      grad.addColorStop(1, "#0d1a2e");
    } else {
      grad.addColorStop(0, "#3b5675");
      grad.addColorStop(1, "#18283e");
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 8);
    ctx.fill();

    ctx.strokeStyle = p.type === "snow" ? "rgba(180, 224, 255, 0.35)" : "rgba(140, 180, 220, 0.5)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Snow cap or steel rivets
    if (p.type === "snow") {
      ctx.fillStyle = "#e6f2fc";
      ctx.beginPath();
      ctx.roundRect(p.x - 2, p.y - 2, p.w + 4, 12, [8, 8, 4, 4]);
      ctx.fill();
      ctx.fillStyle = "#b5d7f2";
      ctx.fillRect(p.x + 4, p.y + 8, p.w - 8, 3);
    } else {
      ctx.fillStyle = "#7ea4c9";
      for (let rx = p.x + 14; rx < p.x + p.w - 10; rx += 26) {
        ctx.beginPath();
        ctx.arc(rx, p.y + 10, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = "rgba(245, 193, 93, 0.35)";
      ctx.fillRect(p.x + 4, p.y + 2, p.w - 8, 3);
    }
    ctx.restore();
  }

  drawConveyor(ctx, cv, time, conveyorDir = 1) {
    ctx.save();
    ctx.fillStyle = "#192d47";
    ctx.strokeStyle = "#7fd8ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cv.x, cv.y, cv.w, cv.h, 12);
    ctx.fill();
    ctx.stroke();

    // Animated directional chevrons (reflects live conveyor reversal)
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cv.x + 4, cv.y + 4, cv.w - 8, cv.h - 8, 8);
    ctx.clip();
    const effSpeed = cv.speed * conveyorDir;
    const dir = effSpeed >= 0 ? 1 : -1;
    const offset = ((time * effSpeed) % 28 + 28) % 28;
    ctx.strokeStyle = "rgba(245, 193, 93, 0.85)";
    ctx.lineWidth = 3;
    for (let x = cv.x - 28 + offset; x < cv.x + cv.w + 28; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x - dir * 5, cv.y + 8);
      ctx.lineTo(x + dir * 5, cv.y + cv.h / 2);
      ctx.lineTo(x - dir * 5, cv.y + cv.h - 8);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  }

  drawGondola(ctx, g, time) {
    ctx.save();
    // Overhead cable segment for this gondola
    ctx.strokeStyle = "rgba(195, 224, 248, 0.65)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(g.x1, g.y1);
    ctx.lineTo(g.x2, g.y2);
    ctx.stroke();

    // Trolley & spinning sheave at carriage
    this.drawSheave(ctx, g.carriageX, g.carriageY, 10, time * 2.5);

    // Swinging hanger arm + cabin
    ctx.translate(g.carriageX, g.carriageY);
    ctx.rotate(g.swing);

    ctx.strokeStyle = "#b5cee8";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, g.cableDrop);
    ctx.stroke();

    const cw = g.w;
    const ch = g.h;
    const topY = g.cableDrop - 6;

    // Cabin shadow glow
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.roundRect(-cw / 2 + 4, topY + 6, cw, ch, 14);
    ctx.fill();

    // Cabin body
    const bodyGrad = ctx.createLinearGradient(-cw / 2, topY, cw / 2, topY + ch);
    bodyGrad.addColorStop(0, "#1c3f66");
    bodyGrad.addColorStop(0.65, "#112845");
    bodyGrad.addColorStop(1, "#0b1a2e");
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = "#f5c15d";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-cw / 2, topY, cw, ch, 14);
    ctx.fill();
    ctx.stroke();

    // Warm interior glowing windows
    ctx.fillStyle = "rgba(255, 220, 140, 0.85)";
    ctx.beginPath();
    ctx.roundRect(-cw / 2 + 12, topY + 12, cw / 2 - 17, ch * 0.44, 6);
    ctx.roundRect(5, topY + 12, cw / 2 - 17, ch * 0.44, 6);
    ctx.fill();

    // Gold accent stripe
    ctx.fillStyle = "#f5c15d";
    ctx.fillRect(-cw / 2 + 6, topY + ch - 13, cw - 12, 4);

    // Top landing deck indicator
    ctx.fillStyle = "#c8f1ff";
    ctx.fillRect(-cw / 2 + 10, topY - 2, cw - 20, 4);
    ctx.restore();
  }

  drawPrismStalk(ctx, pr, near, time) {
    const baseY = pr.y;
    const headY = pr.y - 72;
    const aligned = pr.angle === pr.targetAngle;

    ctx.save();
    // Stalk pedestal
    ctx.fillStyle = "#263f5e";
    ctx.strokeStyle = aligned ? "#f5c15d" : "#7fd8ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(pr.x - 16, baseY - 12, 32, 12, 4);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = aligned ? "#ffe19c" : "#8fb6d9";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(pr.x, baseY - 12);
    ctx.lineTo(pr.x, headY);
    ctx.stroke();

    // Target alignment ghost ring
    const targetRad = pr.targetAngle * (Math.PI / 2);
    ctx.save();
    ctx.translate(pr.x, headY);
    ctx.strokeStyle = aligned ? "rgba(245, 193, 93, 0.9)" : "rgba(127, 216, 255, 0.45)";
    ctx.lineWidth = aligned ? 3 : 2;
    ctx.setLineDash(aligned ? [] : [5, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Small target direction notch
    ctx.fillStyle = "#f5c15d";
    ctx.beginPath();
    ctx.arc(Math.cos(targetRad) * 28, Math.sin(targetRad) * 28, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Rotating crystal prism head
    ctx.rotate(pr.displayAngle);
    const glow = ctx.createRadialGradient(0, 0, 4, 0, 0, 34);
    glow.addColorStop(0, aligned ? "rgba(255, 225, 156, 0.85)" : "rgba(127, 216, 255, 0.7)");
    glow.addColorStop(1, "rgba(127, 216, 255, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = aligned ? "#ffe19c" : "#c8f1ff";
    ctx.strokeStyle = aligned ? "#f5c15d" : "#44b3eb";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(22, 0);
    ctx.lineTo(-10, -14);
    ctx.lineTo(-16, 0);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Subtle directional preview beam while rotating
    if (!aligned) {
      ctx.save();
      ctx.translate(pr.x, headY);
      ctx.rotate(pr.displayAngle);
      const previewGrad = ctx.createLinearGradient(0, 0, 95, 0);
      previewGrad.addColorStop(0, "rgba(127, 216, 255, 0.55)");
      previewGrad.addColorStop(1, "rgba(127, 216, 255, 0)");
      ctx.strokeStyle = previewGrad;
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(18, 0);
      ctx.lineTo(95, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Interactive prompt & angle readout when player is nearby
    if (near && !aligned) {
      const bob = Math.sin(time * 5) * 3;
      const deg = (pr.angle * 90) % 360;
      ctx.fillStyle = "rgba(9, 20, 38, 0.88)";
      ctx.strokeStyle = "#f5c15d";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(pr.x - 46, headY - 64 + bob, 92, 24, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe19c";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`E · ${deg}° ROTATE`, pr.x, headY - 48 + bob);
    }
    ctx.restore();
  }

  drawTutorialSign(ctx, tut, time) {
    const bob = Math.sin(time * 2.5 + tut.x * 0.01) * 3;
    ctx.save();
    ctx.font = "bold 11px Segoe UI, sans-serif";
    const padX = 12;
    const w = ctx.measureText(tut.text).width + padX * 2;
    const h = 24;
    const x = tut.x - w / 2;
    const y = tut.y - h / 2 + bob;

    ctx.fillStyle = "rgba(8, 20, 38, 0.72)";
    ctx.strokeStyle = "rgba(127, 216, 255, 0.5)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#e6f4ff";
    ctx.textAlign = "center";
    ctx.fillText(tut.text, tut.x, y + 16);
    ctx.restore();
  }

  drawReflectorBeams(ctx, state, time) {
    ctx.save();
    for (let i = 0; i < state.prisms.length; i++) {
      const pr = state.prisms[i];
      if (pr.angle !== pr.targetAngle) continue;
      const ref = state.reflectors[i % state.reflectors.length];
      if (!ref) continue;
      const startY = pr.y - 72;

      // Safe corridor halo between reflector and exit gate
      const corridor = ctx.createLinearGradient(ref.x, ref.y, state.level.exit.x, state.level.exit.y - 44);
      corridor.addColorStop(0, "rgba(127, 216, 255, 0.14)");
      corridor.addColorStop(1, "rgba(255, 225, 156, 0.16)");
      ctx.strokeStyle = corridor;
      ctx.lineWidth = 34 + Math.sin(time * 4 + i) * 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ref.x, ref.y);
      ctx.lineTo(state.level.exit.x, state.level.exit.y - 44);
      ctx.stroke();

      // Beam from prism to reflector
      this.drawEnergyBeam(ctx, pr.x, startY, ref.x, ref.y, "rgba(255, 220, 130, 0.9)", time);
      // Beam from reflector to exit gate
      this.drawEnergyBeam(ctx, ref.x, ref.y, state.level.exit.x, state.level.exit.y - 44, "rgba(127, 216, 255, 0.85)", time);
    }
    ctx.restore();
  }

  drawEnergyBeam(ctx, x1, y1, x2, y2, color, time) {
    const pulse = 5 + Math.sin(time * 10) * 1.6;
    ctx.strokeStyle = color.replace(/0\.\d+\)/, "0.26)");
    ctx.lineWidth = pulse * 2.4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  drawReflector(ctx, r, time) {
    ctx.save();
    ctx.translate(r.x, r.y);
    const pulse = 1 + 0.08 * Math.sin(time * 3 + r.x);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(127, 216, 255, 0.2)";
    ctx.beginPath();
    ctx.arc(0, 0, r.r + 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#c8f1ff";
    ctx.strokeStyle = "#7fd8ff";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -r.r);
    ctx.lineTo(r.r * 0.8, 0);
    ctx.lineTo(0, r.r);
    ctx.lineTo(-r.r * 0.8, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawExitGate(ctx, exit, open, aligned, total, time) {
    ctx.save();
    const x = exit.x;
    const y = exit.y + 100; // base sits on platform surface

    // Gate arch
    ctx.fillStyle = "#162b47";
    ctx.strokeStyle = open ? "#f5c15d" : "#6186ad";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(x - 36, exit.y - 10, 72, 110, [36, 36, 4, 4]);
    ctx.fill();
    ctx.stroke();

    // Inner portal glow
    const portalGrad = ctx.createRadialGradient(x, exit.y + 42, 6, x, exit.y + 42, 48);
    if (open) {
      portalGrad.addColorStop(0, "rgba(255, 240, 190, 0.95)");
      portalGrad.addColorStop(0.55, "rgba(127, 216, 255, 0.65)");
      portalGrad.addColorStop(1, "rgba(127, 216, 255, 0)");
    } else {
      portalGrad.addColorStop(0, "rgba(40, 70, 110, 0.6)");
      portalGrad.addColorStop(1, "rgba(10, 20, 38, 0)");
    }
    ctx.fillStyle = portalGrad;
    ctx.beginPath();
    ctx.roundRect(x - 26, exit.y, 52, 96, [26, 26, 2, 2]);
    ctx.fill();

    // Floating status text above gate
    const bob = Math.sin(time * 3) * 3;
    ctx.font = "bold 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = open ? "#ffe19c" : "#9fb7cf";
    ctx.fillText(open ? "BEACON OPEN" : `PRISMS ${aligned}/${total}`, x, exit.y - 22 + bob);
    ctx.restore();
  }

  drawShard(ctx, s, time) {
    const bob = Math.sin(time * 4 + s.x) * 6;
    ctx.save();
    ctx.translate(s.x, s.y + bob);
    const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 22);
    glow.addColorStop(0, "rgba(255, 225, 140, 0.85)");
    glow.addColorStop(1, "rgba(245, 193, 93, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#ffe6a8";
    ctx.strokeStyle = "#f5c15d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(9, 0);
    ctx.lineTo(0, 12);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawSentry(ctx, se, time) {
    ctx.save();
    ctx.translate(se.x, se.y);
    // Scanning cone (brightens when alerted)
    const dir = se.vx >= 0 ? 1 : -1;
    const coneLen = se.alert ? 140 : 115;
    const cone = ctx.createLinearGradient(0, 0, dir * coneLen, 0);
    cone.addColorStop(0, se.alert ? "rgba(255, 80, 96, 0.56)" : "rgba(255, 107, 122, 0.34)");
    cone.addColorStop(1, "rgba(255, 107, 122, 0)");
    ctx.fillStyle = cone;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(dir * coneLen, -28);
    ctx.lineTo(dir * coneLen, 28);
    ctx.closePath();
    ctx.fill();

    // Hovering chassis
    const bob = Math.sin(time * 6 + se.x) * 3;
    ctx.translate(0, bob);
    ctx.fillStyle = "#22344d";
    ctx.strokeStyle = se.alert ? "#ff3b52" : "#ff6b7a";
    ctx.lineWidth = se.alert ? 3 : 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing eye
    ctx.fillStyle = se.alert ? "#ffe1e6" : "#ff8fa0";
    ctx.beginPath();
    ctx.arc(dir * 7, 0, 5, 0, Math.PI * 2);
    ctx.fill();

    // Warning indicator when player is detected
    if (se.alert) {
      ctx.fillStyle = "#ff4f64";
      ctx.beginPath();
      ctx.arc(0, -30, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 13px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("!", 0, -25.5);
    }
    ctx.restore();
  }

  drawHazard(ctx, hz, time) {
    if (hz.type === "void") return;
    ctx.save();
    ctx.fillStyle = hz.type === "icicle" ? "#b6e6ff" : "#ff6b7a";
    ctx.strokeStyle = hz.type === "icicle" ? "#ffffff" : "#ff9aa6";
    ctx.lineWidth = 1.5;
    const count = Math.max(2, Math.floor(hz.w / 14));
    const sw = hz.w / count;
    for (let i = 0; i < count; i++) {
      const sx = hz.x + i * sw;
      ctx.beginPath();
      ctx.moveTo(sx, hz.y + hz.h);
      ctx.lineTo(sx + sw / 2, hz.y + Math.sin(time * 8 + i) * 1.2);
      ctx.lineTo(sx + sw, hz.y + hz.h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  drawPeriscopeBeam(ctx, state, time) {
    const p = state.player;
    const ox = p.x + p.w / 2;
    const oy = p.y + 12;
    const angle = state.aimAngle;
    const len = 540;
    const tx = ox + Math.cos(angle) * len;
    const ty = oy + Math.sin(angle) * len;

    ctx.save();
    const beam = ctx.createLinearGradient(ox, oy, tx, ty);
    beam.addColorStop(0, "rgba(180, 240, 255, 0.72)");
    beam.addColorStop(1, "rgba(127, 216, 255, 0)");
    ctx.strokeStyle = beam;
    ctx.lineWidth = 16 + Math.sin(time * 16) * 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(tx, ty);
    ctx.stroke();

    ctx.strokeStyle = "#e8fbff";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(tx, ty);
    ctx.stroke();
    ctx.restore();
  }

  drawPlayer(ctx, p, periscopeActive, time) {
    ctx.save();
    if (p.invuln > 0 && Math.floor(time * 16) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    const cx = p.x + p.w / 2;
    const cy = p.y + p.h / 2;

    // Ground shadow (scales softly when airborne)
    ctx.fillStyle = "rgba(0,0,0,0.28)";
    ctx.beginPath();
    ctx.ellipse(cx, p.y + p.h + 2, p.onGround ? 14 : 10, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Apply squash-and-stretch & subtle idle breathing from foot pivot
    const breath = p.animState === "idle" ? Math.sin(time * 3.4) * 1.4 : 0;
    ctx.translate(cx, p.y + p.h);
    ctx.scale(p.scaleX || 1, p.scaleY || 1);
    ctx.translate(-cx, -(p.y + p.h) + breath);

    // Damaged feedback ring
    if (p.animState === "damaged") {
      ctx.strokeStyle = "rgba(255, 107, 122, 0.7)";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 30, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Flowing alpine scarf
    ctx.strokeStyle = "#f5c15d";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    const sDir = -p.facing;
    ctx.beginPath();
    ctx.moveTo(cx, p.y + 18);
    ctx.quadraticCurveTo(
      cx + sDir * 14,
      p.y + 20 + Math.sin(time * 10) * 4,
      cx + sDir * 24,
      p.y + 26 + Math.cos(time * 10) * 5
    );
    ctx.stroke();

    // Boots / animated legs
    const stride = p.onGround && Math.abs(p.vx) > 20 ? Math.sin(time * 16) * 6 : 0;
    ctx.fillStyle = "#16263d";
    ctx.beginPath();
    ctx.roundRect(cx - 9 + stride, p.y + p.h - 14, 8, 14, 3);
    ctx.roundRect(cx + 1 - stride, p.y + p.h - 14, 8, 14, 3);
    ctx.fill();

    // Coat torso
    const coat = ctx.createLinearGradient(cx - 12, p.y + 14, cx + 12, p.y + p.h - 10);
    coat.addColorStop(0, "#2f7cb8");
    coat.addColorStop(1, "#18416b");
    ctx.fillStyle = coat;
    ctx.strokeStyle = "#a8deff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(cx - 12, p.y + 15, 24, 24, 7);
    ctx.fill();
    ctx.stroke();

    // Head & goggles
    ctx.fillStyle = "#f4dcc8";
    ctx.beginPath();
    ctx.arc(cx, p.y + 9, 10, 0, Math.PI * 2);
    ctx.fill();

    // Helmet
    ctx.fillStyle = "#eef5fc";
    ctx.beginPath();
    ctx.arc(cx, p.y + 7, 10.5, Math.PI, Math.PI * 2);
    ctx.fill();

    // Glowing ice-blue visor goggles
    ctx.fillStyle = periscopeActive ? "#ffe19c" : "#7fd8ff";
    ctx.beginPath();
    ctx.roundRect(cx + p.facing * 2 - 6, p.y + 5, 12, 6, 3);
    ctx.fill();
    ctx.restore();
  }

  drawParticles(ctx, particles) {
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  drawWeather(ctx, snowflakes, wind, time) {
    ctx.save();
    for (const f of snowflakes) {
      ctx.fillStyle = `rgba(235, 246, 255, ${f.alpha})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Subtle wind streaks on high-altitude levels
    if (wind > 35) {
      ctx.strokeStyle = "rgba(210, 236, 255, 0.14)";
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 6; i++) {
        const wy = ((i * 130 + time * 14) % this.h);
        const wx = this.w - ((time * (wind * 5) + i * 240) % (this.w + 200));
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 90, wy + 8);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

window.GameRenderer = GameRenderer;

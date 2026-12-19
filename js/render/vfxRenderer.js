import { ARENA, CANVAS_HEIGHT, CANVAS_WIDTH } from '../config/constants.js';
import { DRAGON_ATTACK_SPRITES, DRAGON_CAST_SPRITES, DRAGON_SPRITES, isSpriteReady } from '../config/dragons.js';
import { NPC_ATTACK_SPRITES, NPC_CAST_SPRITES, NPC_SPRITES } from '../config/npcs.js';

/**
 * AAA 2D Fighting Game VFX Engine:
 * - Recursive Midpoint-Displacement Fractal Lightning (with side branches & additive glow)
 * - Real-time Canvas Optical Lens Distortion (genuine background warping!)
 * - Persistent Elemental Ground Decals (molten cracks, frozen ice sheets, electric craters)
 * - Anime Ultimate S4 Cut-In Portrait Banner (0.45s dramatic speed-line close-up)
 * - Typed elemental particles (240 max cap for locked 60 FPS)
 */
const MAX_PARTICLES = 240;
const MAX_DECALS = 10;

export function drawFractalLightning(
  ctx,
  x1,
  y1,
  x2,
  y2,
  color = '#b85cff',
  thickness = 5,
  displacement = 48,
  branchChance = 0.35
) {
  const segments = [];

  const subdivide = (ax, ay, bx, by, disp, depth, isBranch) => {
    if (depth <= 0) {
      segments.push({ ax, ay, bx, by, isBranch });
      return;
    }
    const mx = (ax + bx) * 0.5 + (Math.random() - 0.5) * disp;
    const my = (ay + by) * 0.5 + (Math.random() - 0.5) * disp * 0.45;
    subdivide(ax, ay, mx, my, disp * 0.52, depth - 1, isBranch);
    subdivide(mx, my, bx, by, disp * 0.52, depth - 1, isBranch);

    if (!isBranch && depth >= 2 && Math.random() < branchChance) {
      const dx = bx - ax;
      const dy = by - ay;
      const ang = Math.atan2(dy, dx) + (Math.random() < 0.5 ? -0.65 : 0.65);
      const len = Math.hypot(dx, dy) * 0.72;
      subdivide(
        mx,
        my,
        mx + Math.cos(ang) * len,
        my + Math.sin(ang) * len,
        disp * 0.45,
        depth - 2,
        true
      );
    }
  };

  subdivide(x1, y1, x2, y2, displacement, 5, false);

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pass 1: Outer glowing electric aura
  ctx.strokeStyle = color;
  ctx.shadowColor = color;
  ctx.shadowBlur = 18;
  for (const s of segments) {
    ctx.lineWidth = s.isBranch ? thickness * 0.75 : thickness * 2.1;
    ctx.globalAlpha = s.isBranch ? 0.55 : 0.75;
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.lineTo(s.bx, s.by);
    ctx.stroke();
  }

  // Pass 2: Razor-sharp white-hot core
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffffff';
  for (const s of segments) {
    ctx.lineWidth = s.isBranch ? Math.max(1, thickness * 0.28) : Math.max(1.8, thickness * 0.65);
    ctx.globalAlpha = s.isBranch ? 0.75 : 0.98;
    ctx.beginPath();
    ctx.moveTo(s.ax, s.ay);
    ctx.lineTo(s.bx, s.by);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Real-time Optical Background Lens Distortion on Canvas 2D!
 * Redraws concentric annular slices of the live canvas with radial magnification,
 * visibly warping the arena background & fighters behind a pressurized air sphere!
 */
export function drawOpticalLensDistortion(ctx, cx, cy, radius, magnification = 1.22) {
  if (radius < 12 || !ctx.canvas) return;
  const rings = 4;
  ctx.save();
  for (let i = rings; i >= 1; i--) {
    const rOuter = (radius * i) / rings;
    const t = i / rings;
    const scale = 1 + (magnification - 1) * (1 - t * 0.65);

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, rOuter, 0, Math.PI * 2);
    ctx.clip();

    const sw = rOuter * 2 / scale;
    const sh = rOuter * 2 / scale;
    ctx.drawImage(
      ctx.canvas,
      cx - sw * 0.5,
      cy - sh * 0.5,
      sw,
      sh,
      cx - rOuter,
      cy - rOuter,
      rOuter * 2,
      rOuter * 2
    );
    ctx.restore();
  }

  // Subtle refractive glass rim
  ctx.globalCompositeOperation = 'lighter';
  const rim = ctx.createRadialGradient(cx, cy, radius * 0.55, cx, cy, radius);
  rim.addColorStop(0, 'rgba(180, 255, 230, 0)');
  rim.addColorStop(0.85, 'rgba(110, 255, 190, 0.25)');
  rim.addColorStop(1, 'rgba(255, 255, 255, 0.75)');
  ctx.fillStyle = rim;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export class VfxRenderer {
  constructor() {
    this.particles = [];
    this.streaks = [];
    this.rings = [];
    this.texts = [];
    this.decals = [];

    this.shakeTime = 0;
    this.shakeMag = 0;
    this.flashAlpha = 0;
    this.flashColor = '#ffffff';

    // Ambient ultimate tint rendered behind fighters
    this.ambientColor = 'rgba(0,0,0,0)';
    this.ambientAlpha = 0;
    this.ambientTimer = 0;
    this.ambientDuration = 0.01;

    // Anime Ultimate S4 Cut-In Banner state
    this.cutIn = null;
  }

  reset() {
    this.particles.length = 0;
    this.streaks.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
    this.decals.length = 0;
    this.shakeTime = 0;
    this.shakeMag = 0;
    this.flashAlpha = 0;
    this.ambientTimer = 0;
    this.cutIn = null;
  }

  shake(mag, duration = 0.18) {
    this.shakeMag = Math.max(this.shakeMag, mag);
    this.shakeTime = Math.max(this.shakeTime, duration);
  }

  flash(color = '#ffffff', alpha = 0.45) {
    this.flashColor = color;
    this.flashAlpha = Math.max(this.flashAlpha, alpha);
  }

  setAmbientTint(color, alpha = 0.38, duration = 1.2) {
    this.ambientColor = color;
    this.ambientAlpha = alpha;
    this.ambientTimer = duration;
    this.ambientDuration = Math.max(0.1, duration);
  }

  triggerUltimateCutIn(fighter, skillName) {
    this.cutIn = {
      dragon: fighter.dragon,
      playerId: fighter.playerId,
      facing: fighter.facing,
      skillName,
      timer: 0.65,
      duration: 0.65,
    };
  }

  spawnGroundDecal(x, type, width = 130, duration = 2.8) {
    if (this.decals.length >= MAX_DECALS) this.decals.shift();
    // Pre-generate crack vertices so the decal stays stable on the floor
    const cracks = [];
    for (let i = -3; i <= 3; i++) {
      cracks.push({
        x1: i * (width * 0.14),
        y1: 0,
        x2: i * (width * 0.18) + (Math.random() - 0.5) * 16,
        y2: 5 + Math.random() * 9,
      });
    }
    this.decals.push({
      x: Math.max(70, Math.min(CANVAS_WIDTH - 70, x)),
      y: ARENA.GROUND_Y,
      type, // 'lava' | 'frost' | 'bolt' | 'wind'
      width,
      cracks,
      life: duration,
      maxLife: duration,
    });
  }

  addFloatingText(x, y, text, color = '#ffe066', size = 18) {
    this.texts.push({ x, y, text, color, size, vy: -58, life: 1.05, maxLife: 1.05 });
  }

  spawnShockRing(x, y, color, maxRadius = 85, duration = 0.28, lineWidth = 4) {
    this.rings.push({ x, y, color, maxRadius, life: duration, maxLife: duration, lineWidth });
  }

  spawnDashStreak(x1, y1, x2, y2, color) {
    this.streaks.push({ x1, y1, x2, y2, color, life: 0.28, maxLife: 0.28 });
    this.spawnTypedParticles((x1 + x2) * 0.5, (y1 + y2) * 0.5, 'spark', color, 10);
  }

  spawnTypedParticles(x, y, type, color, count = 12) {
    if (this.particles.length >= MAX_PARTICLES) return;
    const actual = Math.min(count, MAX_PARTICLES - this.particles.length);

    for (let i = 0; i < actual; i++) {
      const ang = Math.random() * Math.PI * 2;
      let vx, vy, r, grav, life;

      if (type === 'ember') {
        const spd = 40 + Math.random() * 190;
        vx = Math.cos(ang) * spd;
        vy = -80 - Math.random() * 180;
        r = 2 + Math.random() * 3.5;
        grav = -40;
        life = 0.45 + Math.random() * 0.45;
      } else if (type === 'crystal') {
        const spd = 120 + Math.random() * 320;
        vx = Math.cos(ang) * spd;
        vy = Math.sin(ang) * spd - 70;
        r = 3.5 + Math.random() * 4.5;
        grav = 480;
        life = 0.4 + Math.random() * 0.35;
      } else if (type === 'spark') {
        const spd = 180 + Math.random() * 380;
        vx = Math.cos(ang) * spd;
        vy = Math.sin(ang) * spd;
        r = 2 + Math.random() * 2.8;
        grav = 60;
        life = 0.18 + Math.random() * 0.2;
      } else if (type === 'leaf') {
        vx = (Math.random() - 0.5) * 340;
        vy = -60 + (Math.random() - 0.5) * 180;
        r = 3 + Math.random() * 3.5;
        grav = 40;
        life = 0.5 + Math.random() * 0.45;
      } else if (type === 'rock') {
        const spd = 90 + Math.random() * 280;
        vx = Math.cos(ang) * spd;
        vy = -140 - Math.random() * 240;
        r = 4 + Math.random() * 5.5;
        grav = 850;
        life = 0.5 + Math.random() * 0.4;
      } else if (type === 'mist') {
        vx = (Math.random() - 0.5) * 120;
        vy = -20 - Math.random() * 50;
        r = 14 + Math.random() * 18;
        grav = -12;
        life = 0.55 + Math.random() * 0.35;
      } else {
        const spd = 110 + Math.random() * 320;
        vx = Math.cos(ang) * spd;
        vy = Math.sin(ang) * spd - 45;
        r = 2.5 + Math.random() * 4;
        grav = 380;
        life = 0.35 + Math.random() * 0.3;
      }

      this.particles.push({
        x, y, vx, vy, r, grav,
        type, color,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        life, maxLife: life,
      });
    }
  }

  spawnBurst(x, y, color, count = 16) {
    this.spawnTypedParticles(x, y, 'default', color, count);
  }

  spawnTrail(x, y, color) {
    if (this.particles.length >= MAX_PARTICLES) return;
    this.particles.push({
      x: x + (Math.random() - 0.5) * 16,
      y: y + (Math.random() - 0.5) * 16,
      vx: (Math.random() - 0.5) * 45,
      vy: (Math.random() - 0.5) * 45,
      r: 2 + Math.random() * 3,
      grav: 40,
      type: 'default',
      color,
      rot: 0, vrot: 0,
      life: 0.22, maxLife: 0.22,
    });
  }

  update(dt) {
    if (this.shakeTime > 0) {
      this.shakeTime = Math.max(0, this.shakeTime - dt);
      if (this.shakeTime === 0) this.shakeMag = 0;
    }
    if (this.flashAlpha > 0) {
      this.flashAlpha = Math.max(0, this.flashAlpha - dt * 2.8);
    }
    if (this.ambientTimer > 0) {
      this.ambientTimer = Math.max(0, this.ambientTimer - dt);
    }
    if (this.cutIn) {
      this.cutIn.timer -= dt;
      if (this.cutIn.timer <= 0) this.cutIn = null;
    }

    for (let i = this.decals.length - 1; i >= 0; i--) {
      this.decals[i].life -= dt;
      if (this.decals[i].life <= 0) this.decals.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += p.grav * dt;
      p.rot += p.vrot * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      this.rings[i].life -= dt;
      if (this.rings[i].life <= 0) this.rings.splice(i, 1);
    }

    for (let i = this.streaks.length - 1; i >= 0; i--) {
      this.streaks[i].life -= dt;
      if (this.streaks[i].life <= 0) this.streaks.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.y += t.vy * dt;
      t.vy *= 0.94;
      t.life -= dt;
      if (t.life <= 0) this.texts.splice(i, 1);
    }
  }

  getShakeOffset() {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * 2 * this.shakeMag,
      y: (Math.random() - 0.5) * 2 * this.shakeMag,
    };
  }

  renderAmbientTint(ctx, w, h) {
    if (this.ambientTimer > 0) {
      const fade = Math.min(1, this.ambientTimer / Math.min(0.4, this.ambientDuration));
      ctx.save();
      ctx.globalAlpha = this.ambientAlpha * fade;
      ctx.fillStyle = this.ambientColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Persistent battlefield ground decals (rendered on floor behind fighters!)
    if (this.decals.length > 0) {
      ctx.save();
      for (const d of this.decals) {
        const alpha = Math.min(1, d.life / 0.7);
        ctx.globalAlpha = alpha;
        const hw = d.width * 0.5;

        if (d.type === 'lava') {
          // Charred crater + glowing molten magma fissures
          ctx.fillStyle = 'rgba(12, 4, 2, 0.75)';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 3, hw, 10, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = '#ff6218';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(d.x - hw * 0.85, d.y + 1);
          ctx.lineTo(d.x + hw * 0.85, d.y + 1);
          for (const c of d.cracks) {
            ctx.moveTo(d.x + c.x1, d.y + c.y1);
            ctx.lineTo(d.x + c.x2, d.y + c.y2);
          }
          ctx.stroke();
          ctx.restore();
        } else if (d.type === 'frost') {
          // Frozen crystalline ice sheet on floor
          const grad = ctx.createRadialGradient(d.x, d.y + 2, 6, d.x, d.y + 2, hw);
          grad.addColorStop(0, 'rgba(180, 248, 255, 0.75)');
          grad.addColorStop(0.6, 'rgba(69, 212, 255, 0.45)');
          grad.addColorStop(1, 'rgba(69, 212, 255, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 3, hw, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (d.type === 'bolt') {
          // Charred fulgurite blast mark + lingering purple sparks
          ctx.fillStyle = 'rgba(15, 6, 28, 0.78)';
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 3, hw * 0.85, 9, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#d488ff';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (const c of d.cracks) {
            ctx.moveTo(d.x + c.x1, d.y + 1);
            ctx.lineTo(d.x + c.x2, d.y + c.y2);
          }
          ctx.stroke();
        } else if (d.type === 'wind') {
          ctx.strokeStyle = 'rgba(130, 255, 200, 0.45)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.ellipse(d.x, d.y + 2, hw, 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  render(ctx) {
    ctx.save();

    // Additive-blended shockwave rings
    ctx.globalCompositeOperation = 'lighter';
    for (const rg of this.rings) {
      const prog = 1 - rg.life / rg.maxLife;
      const r = 12 + prog * rg.maxRadius;
      ctx.globalAlpha = (1 - prog) * 0.85;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = (rg.lineWidth || 4) * (1 - prog) + 1.2;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    // High-speed dash streaks
    for (const s of this.streaks) {
      const alpha = s.life / s.maxLife;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 18 * alpha;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
    }

    // Typed elemental particles
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.globalCompositeOperation = p.type === 'rock' ? 'source-over' : 'lighter';
      ctx.globalAlpha = p.type === 'mist' ? alpha * 0.22 : alpha;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.type === 'crystal') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.moveTo(0, -p.r * 1.4);
        ctx.lineTo(p.r * 0.7, 0);
        ctx.lineTo(0, p.r * 1.4);
        ctx.lineTo(-p.r * 0.7, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (p.type === 'rock') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillRect(-p.r, -p.r * 0.75, p.r * 2, p.r * 1.5);
        ctx.restore();
      } else if (p.type === 'spark') {
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - p.vx * 0.038, p.y - p.vy * 0.038);
        ctx.stroke();
      } else if (p.type === 'leaf') {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.6, p.r * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Floating combat text (source-over for crisp dark outline)
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.min(1, (t.life / t.maxLife) * 1.6);
      ctx.font = `900 ${t.size}px Segoe UI, sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
      ctx.strokeText(t.text, t.x, t.y);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.restore();
  }

  /**
   * Renders Screen Flash + Anime S4 Ultimate Cut-In Banner on top of battlefield!
   */
  renderScreenFlash(ctx, w, h) {
    if (this.flashAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.flashAlpha;
      ctx.fillStyle = this.flashColor;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    if (this.cutIn) {
      this._renderUltimateCutIn(ctx, w);
    }
  }

  _renderUltimateCutIn(ctx, w) {
    const c = this.cutIn;
    const h = CANVAS_HEIGHT;
    const prog = Math.max(0, Math.min(1, 1 - c.timer / c.duration));
    const fade = prog < 0.14 ? prog / 0.14 : (prog > 0.80 ? (1 - prog) / 0.20 : 1);
    const ease = 1 - Math.pow(1 - Math.min(1, prog / 0.45), 3);
    const isLeft = c.playerId === 'P1';
    const bandY = 142;
    const bandH = 128;
    const slant = 16;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, fade));

    // Top & bottom cinematic letterbox bars
    const barH = 34 * fade;
    ctx.fillStyle = 'rgba(4, 2, 10, 0.88)';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);

    // Clip to sleek diagonal anime cut-in strip
    ctx.beginPath();
    ctx.moveTo(0, bandY + slant);
    ctx.lineTo(w, bandY - slant);
    ctx.lineTo(w, bandY + bandH - slant);
    ctx.lineTo(0, bandY + bandH + slant);
    ctx.closePath();
    ctx.save();
    ctx.clip();

    // Deep contrast backdrop + elemental gradient
    ctx.fillStyle = '#07030c';
    ctx.fillRect(0, bandY - 24, w, bandH + 48);
    const bg = ctx.createLinearGradient(isLeft ? 0 : w, bandY, isLeft ? w : 0, bandY + bandH);
    bg.addColorStop(0, c.dragon.eyeColor);
    bg.addColorStop(0.55, 'rgba(18, 8, 30, 0.72)');
    bg.addColorStop(1, '#07030c');
    ctx.save();
    ctx.globalAlpha *= 0.46;
    ctx.fillStyle = bg;
    ctx.fillRect(0, bandY - 24, w, bandH + 48);
    ctx.restore();

    // Horizontal anime speed-lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    const dir = isLeft ? 1 : -1;
    for (let i = 0; i < 14; i++) {
      const ly = bandY - 8 + i * 10;
      const lx = ((prog * 960 * dir + i * 173 + w * 2) % (w + 320)) - 160;
      ctx.lineWidth = (i % 3) + 1;
      ctx.beginPath();
      ctx.moveTo(lx - 150, ly);
      ctx.lineTo(lx + 150, ly - 4);
      ctx.stroke();
    }

    // Balanced, bounded Dragon / NPC Portrait in its dedicated half (never overlaps text)
    const portraitX = isLeft ? w * 0.23 + (ease - 1) * 70 : w * 0.77 - (ease - 1) * 70;
    const portraitY = bandY + bandH * 0.52;

    // Elemental radial energy aura behind the portrait
    const aura = ctx.createRadialGradient(portraitX, portraitY, 12, portraitX, portraitY, 155);
    aura.addColorStop(0, c.dragon.eyeColor);
    aura.addColorStop(0.5, 'rgba(255, 255, 255, 0.14)');
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha *= 0.75;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(portraitX, portraitY, 155, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const id = c.dragon.id;
    const castImg = DRAGON_CAST_SPRITES[id] || NPC_CAST_SPRITES[id];
    const atkImg = DRAGON_ATTACK_SPRITES[id] || NPC_ATTACK_SPRITES[id];
    const stImg = DRAGON_SPRITES[id] || NPC_SPRITES[id];
    const sprite = isSpriteReady(castImg) ? castImg : (isSpriteReady(atkImg) ? atkImg : stImg);
    if (isSpriteReady(sprite)) {
      const fitScale = Math.min(290 / sprite.naturalWidth, 215 / sprite.naturalHeight) * (1 + prog * 0.06);
      const dW = sprite.naturalWidth * fitScale;
      const dH = sprite.naturalHeight * fitScale;
      ctx.save();
      ctx.translate(portraitX, portraitY);
      ctx.scale(isLeft ? 1 : -1, 1);
      ctx.shadowColor = c.dragon.eyeColor;
      ctx.shadowBlur = 22;
      ctx.drawImage(sprite, -dW * 0.5, -dH * 0.50, dW, dH);
      ctx.restore();
    }

    // Bold Ultimate Title Typography cleanly centered in the opposite half
    const textX = isLeft ? w * 0.64 : w * 0.36;
    ctx.textAlign = 'center';
    ctx.font = '900 14px Segoe UI, sans-serif';
    ctx.fillStyle = '#ffe088';
    ctx.fillText(`★ ${c.dragon.name.toUpperCase()} — TUYỆT KỸ ★`, textX, bandY + 46);

    ctx.font = 'italic 900 34px Segoe UI, sans-serif';
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#050208';
    ctx.strokeText(c.skillName.toUpperCase(), textX, bandY + 90);
    ctx.shadowColor = c.dragon.eyeColor;
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(c.skillName.toUpperCase(), textX, bandY + 90);
    ctx.shadowBlur = 0;

    ctx.restore(); // unclip

    // Glowing top & bottom border slashes
    ctx.strokeStyle = '#ffffff';
    ctx.shadowColor = c.dragon.eyeColor;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, bandY + slant); ctx.lineTo(w, bandY - slant);
    ctx.moveTo(0, bandY + bandH + slant); ctx.lineTo(w, bandY + bandH - slant);
    ctx.stroke();

    ctx.restore();
  }
}

import { ARENA, CANVAS_WIDTH, HURTBOX } from '../config/constants.js';
import { VFX_SPRITES, DRAGON_ATTACK_SPRITES } from '../config/dragons.js';
import { getElementColor } from '../combat/elements.js';
import { drawFractalLightning, drawOpticalLensDistortion } from '../render/vfxRenderer.js';

/**
 * Swept line-segment vs AABB intersection test (for directional basics & S1).
 */
export function sweptIntersectsBox(x1, y1, x2, y2, box, pad = 0) {
  const minX = box.x - pad;
  const maxX = box.x + box.w + pad;
  const minY = box.y - pad;
  const maxY = box.y + box.h + pad;

  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;

  const clip = (p, q) => {
    if (Math.abs(p) < 1e-6) return q >= 0;
    const r = q / p;
    if (p < 0) {
      if (r > t1) return false;
      if (r > t0) t0 = r;
    } else {
      if (r < t0) return false;
      if (r < t1) t1 = r;
    }
    return true;
  };

  return (
    clip(-dx, x1 - minX) &&
    clip(dx, maxX - x1) &&
    clip(-dy, y1 - minY) &&
    clip(dy, maxY - y1)
  );
}

function isReady(img) {
  return img && img.complete && img.naturalWidth > 0;
}

/**
 * Data-driven motion/visual presets for all 36 NPC attacks (9 Monsters x [Basic, S1, S2, S3]).
 */
const NPC_VFX_PRESETS = {
  // Chapter 1
  c1_hellhound_basic: { kind: 'melee_arc', w: 96, h: 64, trail: true },
  c1_hellhound_s1:    { kind: 'projectile', w: 122, h: 86, trail: true, additive: true },
  c1_hellhound_s2:    { kind: 'projectile', w: 138, h: 88, trail: true, additive: true },
  c1_hellhound_s3:    { kind: 'burst_lunge', w: 196, h: 120, trail: true, additive: true },

  c1_golem_basic:     { kind: 'melee_arc', w: 108, h: 78, trail: false, additive: false },
  c1_golem_s1:        { kind: 'projectile', w: 132, h: 96, trail: true, additive: false },
  c1_golem_s2:        { kind: 'pillar_rise', w: 146, h: 245, additive: true },
  c1_golem_s3:        { kind: 'projectile', w: 158, h: 104, trail: true, additive: true },

  c1_cerberus_basic:  { kind: 'melee_arc', w: 118, h: 86, trail: true },
  c1_cerberus_s1:     { kind: 'projectile', w: 156, h: 104, trail: true, additive: true },
  c1_cerberus_s2:     { kind: 'magic_circle', w: 230, h: 230, pillarColor: '#ff4818', additive: true },
  c1_cerberus_s3:     { kind: 'pillar_rise', w: 235, h: 255, additive: true },

  // Chapter 2
  c2_griffin_basic:   { kind: 'melee_arc', w: 102, h: 86, trail: true },
  c2_griffin_s1:      { kind: 'projectile', w: 136, h: 92, trail: true, additive: true },
  c2_griffin_s2:      { kind: 'burst_lunge', w: 198, h: 118, trail: true, additive: true },
  c2_griffin_s3:      { kind: 'projectile', w: 154, h: 126, trail: true, additive: true },

  c2_frost_knight_basic: { kind: 'melee_arc', w: 114, h: 92, trail: true },
  c2_frost_knight_s1:    { kind: 'projectile', w: 144, h: 96, trail: true, additive: true },
  c2_frost_knight_s2:    { kind: 'burst_lunge', w: 176, h: 176, trail: false, additive: true },
  c2_frost_knight_s3:    { kind: 'pillar_rise', w: 184, h: 235, additive: true },

  c2_hydra_basic:     { kind: 'melee_arc', w: 120, h: 80, trail: true },
  c2_hydra_s1:        { kind: 'projectile', w: 168, h: 106, trail: true, additive: true },
  c2_hydra_s2:        { kind: 'magic_circle', w: 245, h: 245, pillarColor: '#52e8ff', additive: true },
  c2_hydra_s3:        { kind: 'burst_lunge', w: 235, h: 168, trail: true, additive: true },

  // Chapter 3
  c3_void_mage_basic: { kind: 'melee_arc', w: 112, h: 96, trail: true },
  c3_void_mage_s1:    { kind: 'projectile', w: 146, h: 104, trail: true, additive: true },
  c3_void_mage_s2:    { kind: 'magic_circle', w: 240, h: 240, pillarColor: '#c46bff', additive: true },
  c3_void_mage_s3:    { kind: 'burst_lunge', w: 215, h: 125, trail: true, additive: true },

  c3_behemoth_basic:  { kind: 'melee_arc', w: 122, h: 96, trail: false, additive: true },
  c3_behemoth_s1:     { kind: 'projectile', w: 160, h: 112, trail: true, additive: true },
  c3_behemoth_s2:     { kind: 'pillar_rise', w: 196, h: 240, additive: true },
  c3_behemoth_s3:     { kind: 'burst_lunge', w: 205, h: 132, trail: true, spin: true, additive: true },

  c3_chaos_dragon_basic: { kind: 'melee_arc', w: 126, h: 88, trail: true },
  c3_chaos_dragon_s1:    { kind: 'projectile', w: 184, h: 112, trail: true, additive: true },
  c3_chaos_dragon_s2:    { kind: 'magic_circle', w: 268, h: 268, pillarColor: '#ff3888', additive: true },
  c3_chaos_dragon_s3:    { kind: 'meteor_crash', w: 240, h: 185, trail: true, additive: true },
};

/**
 * Elastic Squash-and-Stretch + Homing + Afterimage-Trail Skill VFX Engine:
 * Powers all 25 Hero Dragon attacks (with new VFX sprites) and all 36 NPC Monster attacks!
 */
export class SkillEffect {
  constructor(opts) {
    this.id = opts.id;
    this.owner = opts.owner;
    this.target = opts.target;
    this.skill = opts.skill;
    this.element = opts.skill.element;
    this.color = getElementColor(this.element);

    this.x = opts.x;
    this.y = opts.y;
    this.prevX = opts.x;
    this.prevY = opts.y;
    this.vx = opts.vx || 0;
    this.vy = opts.vy || 0;
    this.dir = opts.dir || 1;

    this.radius = opts.radius || 24;
    this.hitRadius = opts.hitRadius || this.radius * 1.1;

    this.startup = opts.startup ?? 0;
    this.active = opts.active ?? 0.6;
    this.recovery = opts.recovery ?? 0.22;
    this.totalLife = this.startup + this.active + this.recovery;
    this.age = 0;
    this.alive = true;

    this.hitEvents = opts.hitEvents || null;
    this.firedEventIdx = 0;

    this.isDirectional = opts.isDirectional || false;
    this.directionalHitDone = false;
    this.directionalDmg = opts.directionalDmg ?? opts.skill.dmg;
    this.isBasic = !!opts.isBasic;
    this.isThirdHit = !!opts.isThirdHit;
    this.isAdapted = !!opts.isAdapted;
    this.dodgeNotified = false;

    this.trackTarget = !!opts.trackTarget;
    this.trackFloor = !!opts.trackFloor;
    this.homingStrength = opts.homingStrength || 0;
    this.waveAmp = opts.waveAmp || 0;
    this.waveFreq = opts.waveFreq || 0;

    this.impactSquashTimer = 0;
    this.trail = [];
    this.meta = opts.meta || {};
  }

  get phase() {
    if (this.age < this.startup) return 'STARTUP';
    if (this.age < this.startup + this.active) return 'ACTIVE';
    return 'RECOVERY';
  }

  get phaseProgress() {
    if (this.age < this.startup) return this.startup > 0 ? this.age / this.startup : 1;
    if (this.age < this.startup + this.active) {
      return this.active > 0 ? (this.age - this.startup) / this.active : 1;
    }
    return this.recovery > 0 ? Math.min(1, (this.age - this.startup - this.active) / this.recovery) : 1;
  }

  update(dt, opponent, vfx) {
    this.prevX = this.x;
    this.prevY = this.y;
    this.age += dt;
    if (this.impactSquashTimer > 0) {
      this.impactSquashTimer = Math.max(0, this.impactSquashTimer - dt);
    }

    const pendingHits = [];
    if (this.age >= this.totalLife) {
      this.alive = false;
      return pendingHits;
    }

    if (this.trackTarget && opponent && this.phase !== 'RECOVERY') {
      this.x = opponent.x;
      this.y = this.trackFloor ? ARENA.GROUND_Y : opponent.y - 78;
    }

    this._updateChoreography(dt, opponent, vfx);

    // 1. Directional collision (Basic & S1 / directional projectiles — dodgeable!)
    if (this.isDirectional && this.phase === 'ACTIVE' && !this.directionalHitDone) {
      // Smooth homing steering toward opponent hurtbox if enabled
      if (this.homingStrength > 0 && opponent) {
        const ty = opponent.y - 78;
        const dy = ty - this.y;
        const desiredVy = Math.max(-420, Math.min(420, dy * 4.2));
        this.vy += (desiredVy - this.vy) * Math.min(1, dt * this.homingStrength);
      }

      const waveOffset = this.waveAmp > 0 ? Math.sin(this.age * (this.waveFreq || 14)) * this.waveAmp * dt : 0;
      this.x += this.vx * dt;
      this.y += this.vy * dt + waveOffset;

      // Record motion afterimage trail
      if (Math.hypot(this.vx, this.vy) > 220) {
        this.trail.push({ x: this.x, y: this.y, ang: Math.atan2(this.vy, Math.abs(this.vx)) });
        if (this.trail.length > 4) this.trail.shift();
      }

      if (vfx && Math.random() < 0.55) {
        vfx.spawnTypedParticles(this.x, this.y, this._particleType(), this.color, 1);
      }

      if (opponent) {
        const hit = sweptIntersectsBox(this.prevX, this.prevY, this.x, this.y, opponent.hurtbox, this.hitRadius);
        if (hit) {
          this.directionalHitDone = true;
          this.impactSquashTimer = 0.16;
          this._onDirectionalImpact(opponent, vfx);
          pendingHits.push({
            dmg: this.directionalDmg,
            knockback: this.skill.knockback || 180,
            launchVy: this.skill.launchVy || 0,
            isFinal: true,
            applyStatus: true,
          });
          const keepAnimating =
            this.id === 'bolt_s1' ||
            this.id === 'earth_s1' ||
            this.id === 'fire_basic' ||
            this.id === 'bolt_basic' ||
            this.id === 'earth_basic';
          if (!keepAnimating) {
            this.age = this.startup + this.active;
          }
        } else if (!this.isBasic && !this.dodgeNotified) {
          const crossed = (this.prevX - opponent.x) * (this.x - opponent.x) <= 0;
          if (crossed && Math.abs(this.y - opponent.hurtbox.cy) > opponent.hurtbox.h * 0.5 + this.hitRadius) {
            this.dodgeNotified = true;
            if (vfx) vfx.addFloatingText(opponent.x, opponent.y - 155, 'NÉ ĐÒN!', '#80ffb4', 15);
          }
        }
      }

      if (this.x < -180 || this.x > CANVAS_WIDTH + 180) {
        this.alive = false;
      }
    }

    // 2. Scheduled discrete multi-hit events
    if (this.hitEvents && this.age >= this.startup) {
      const activeElapsed = this.age - this.startup;
      while (
        this.firedEventIdx < this.hitEvents.length &&
        activeElapsed >= this.hitEvents[this.firedEventIdx].at
      ) {
        const ev = this.hitEvents[this.firedEventIdx];
        this.firedEventIdx++;
        this.impactSquashTimer = 0.14;
        this._spawnEventImpactVfx(ev, opponent, vfx);
        pendingHits.push(ev);
      }
    }

    return pendingHits;
  }

  _particleType() {
    if (this.element === 'FIRE') return 'ember';
    if (this.element === 'ICE') return 'crystal';
    if (this.element === 'BOLT') return 'spark';
    if (this.element === 'WIND') return 'leaf';
    return 'rock';
  }

  _computeSquashStretch() {
    // 1. Impact squash bounce: compresses horizontally, expands vertically!
    if (this.impactSquashTimer > 0) {
      const k = Math.sin((this.impactSquashTimer / 0.16) * Math.PI);
      return { sx: 1 - k * 0.24, sy: 1 + k * 0.34 };
    }
    // 2. Launch/flight elastic stretch along travel direction
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > 200) {
      const launchPop = this.age < 0.12 ? (1 - this.age / 0.12) * 0.18 : 0;
      const spdFactor = Math.min(0.28, (speed / 1000) * 0.24) + launchPop;
      return { sx: 1 + spdFactor, sy: 1 - spdFactor * 0.62 };
    }
    // 3. Subtle living breathing pulse on stationary / rising skills
    const pulse = Math.sin(this.age * 18) * 0.045;
    return { sx: 1 + pulse, sy: 1 - pulse };
  }

  _drawSpriteMotion(ctx, sprite, x, y, w, h, angle = 0, additive = true, drawTrail = false) {
    if (!isReady(sprite)) return;
    const { sx, sy } = this._computeSquashStretch();

    if (drawTrail && this.trail.length > 0) {
      for (let i = 0; i < this.trail.length; i++) {
        const tr = this.trail[i];
        const ratio = (i + 1) / (this.trail.length + 1);
        ctx.save();
        if (additive) ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha *= ratio * 0.26;
        ctx.translate(tr.x, tr.y);
        ctx.scale(this.dir, 1);
        ctx.rotate(tr.ang);
        ctx.scale(sx * (0.76 + ratio * 0.22), sy * (0.76 + ratio * 0.22));
        ctx.drawImage(sprite, -w * 0.5, -h * 0.5, w, h);
        ctx.restore();
      }
    }

    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    ctx.scale(this.dir, 1);
    ctx.rotate(angle);
    ctx.scale(sx, sy);
    ctx.drawImage(sprite, -w * 0.5, -h * 0.5, w, h);
    ctx.restore();
  }

  _updateChoreography(dt, opponent, vfx) {
    if (!opponent) return;

    if (this.id === 'fire_s4' && this.phase !== 'RECOVERY') {
      if (vfx && Math.random() < 0.65) {
        vfx.spawnTypedParticles(Math.random() * CANVAS_WIDTH, 120 + Math.random() * 440, 'ember', '#ff6a26', 1);
      }
    }

    if (this.id === 'wind_s2' && this.phase === 'ACTIVE' && vfx && Math.random() < 0.7) {
      vfx.spawnTypedParticles(this.owner.x, this.owner.y - 78, 'leaf', '#66ffba', 1);
    }

    if (this.id === 'wind_s3' && this.phase === 'ACTIVE') {
      // Tornado pulls opponent smoothly toward vortex center, then launches upward on final hit!
      const p = this.phaseProgress;
      if (p < 0.78) {
        const pullDx = this.x - opponent.x;
        opponent.x += Math.sign(pullDx) * Math.min(Math.abs(pullDx), 240 * dt);
        opponent.y += (ARENA.GROUND_Y - 65 - opponent.y) * Math.min(1, dt * 4);
        opponent.grounded = false;
      }
      if (vfx && Math.random() < 0.55) {
        vfx.spawnTypedParticles(this.x + (Math.random() - 0.5) * 140, ARENA.GROUND_Y - Math.random() * 200, 'leaf', '#66ffba', 1);
      }
    }

    if (this.id === 'wind_s4' && this.phase !== 'RECOVERY' && vfx && Math.random() < 0.7) {
      vfx.spawnTypedParticles(Math.random() * CANVAS_WIDTH, 90 + Math.random() * 450, 'leaf', '#66ffba', 1);
    }

    if (this.id === 'ice_s4' && this.phase !== 'RECOVERY' && vfx && Math.random() < 0.75) {
      vfx.spawnTypedParticles(Math.random() * CANVAS_WIDTH, 40 + Math.random() * 260, 'crystal', '#ccf8ff', 1);
      vfx.spawnTypedParticles(this.x + (Math.random() - 0.5) * 380, ARENA.GROUND_Y - 12, 'mist', '#a8f4ff', 1);
    }

    if ((this.id === 'earth_s1' || this.id === 'earth_s4') && this.phase === 'ACTIVE' && vfx && Math.random() < 0.65) {
      vfx.spawnTypedParticles(this.x + (Math.random() - 0.5) * 160, ARENA.GROUND_Y - 8, 'rock', '#d99a38', 1);
      vfx.spawnTypedParticles(this.x + (Math.random() - 0.5) * 120, ARENA.GROUND_Y - 8, 'ember', '#ff6622', 1);
    }
  }

  _triggerBoltS1Followup(opponent, vfx) {
    const halfW = HURTBOX.WIDTH * 0.5;
    const prevX = this.owner.x;
    const behindX = Math.max(ARENA.LEFT_WALL + halfW, Math.min(ARENA.RIGHT_WALL - halfW, opponent.x + this.dir * 82));
    this.owner.x = behindX;
    this.owner.facing = -this.dir;
    this.vx = 0;
    this.x = opponent.x;
    this.y = opponent.y - 78;
    if (vfx) vfx.spawnDashStreak(prevX, this.owner.y - 80, behindX, this.owner.y - 80, '#c46bff');

    const nowActive = Math.max(0, this.age - this.startup);
    this.hitEvents = [{
      at: nowActive + 0.14,
      dmg: Math.round(this.skill.dmg * 0.52),
      knockback: 320,
      isFinal: true,
      applyStatus: true,
    }];
    this.firedEventIdx = 0;
  }

  _onDirectionalImpact(opponent, vfx) {
    if (!vfx) return;
    const ix = opponent.x;
    const iy = opponent.y - 78;

    if (this.element === 'FIRE') {
      vfx.spawnTypedParticles(ix, iy, 'ember', '#ff551a', this.isBasic ? 14 : 24);
      vfx.spawnShockRing(ix, iy, '#ff7b24', this.isBasic ? 54 : 92, 0.25);
    } else if (this.element === 'ICE') {
      vfx.spawnTypedParticles(ix, iy, 'crystal', '#66e8ff', this.isBasic ? 14 : 24);
      if (!this.isBasic) vfx.spawnTypedParticles(ix, iy, 'mist', '#ccf8ff', 12);
    } else if (this.element === 'BOLT') {
      vfx.spawnTypedParticles(ix, iy, 'spark', '#d080ff', 20);
      vfx.spawnShockRing(ix, iy, '#c46bff', 74, 0.22);
    } else if (this.element === 'WIND') {
      vfx.spawnTypedParticles(ix, iy, 'leaf', '#66ffba', 16);
      vfx.spawnShockRing(ix, iy, '#46e696', this.meta.isBig ? 98 : 58, 0.24);
    } else {
      vfx.spawnTypedParticles(ix, iy, 'rock', '#c48638', 18);
      vfx.shake(this.isBasic ? 5 : 8, 0.16);
    }
  }

  _spawnEventImpactVfx(ev, opponent, vfx) {
    if (!vfx || !opponent) return;
    const tx = opponent.x;
    const ty = opponent.y - 78;

    if (this.element === 'FIRE') {
      vfx.spawnTypedParticles(tx, ty, 'ember', '#ff5a1f', ev.isFinal ? 28 : 12);
      if (ev.isFinal) vfx.spawnTypedParticles(tx, ty, 'rock', '#ff9933', 10);
      vfx.spawnShockRing(tx, ty, '#ff7722', ev.isFinal ? 135 : 70, 0.28);
    } else if (this.element === 'ICE') {
      vfx.spawnTypedParticles(tx, ty, 'crystal', '#66e8ff', ev.isFinal ? 32 : 12);
      if (ev.isFinal) vfx.spawnTypedParticles(tx, ty, 'mist', '#ccf8ff', 12);
      vfx.spawnShockRing(tx, ty, '#7aeaff', ev.isFinal ? 130 : 58, 0.24);
    } else if (this.element === 'BOLT') {
      vfx.spawnTypedParticles(tx, ty, 'spark', '#d988ff', ev.isFinal ? 30 : 14);
      vfx.spawnShockRing(tx, ty, '#c46bff', ev.isFinal ? 140 : 68, 0.22);
      if (ev.isFinal && this.skill.isUltimate) vfx.flash('#e6b8ff', 0.42);
    } else if (this.element === 'WIND') {
      vfx.spawnTypedParticles(tx, ty, 'leaf', '#66ffba', ev.isFinal ? 28 : 12);
      vfx.spawnShockRing(tx, ty, '#46e696', ev.isFinal ? 150 : 68, 0.26);
    } else if (this.element === 'EARTH') {
      vfx.spawnTypedParticles(tx, ty, 'rock', '#d99a38', ev.isFinal ? 30 : 14);
      if (this.id === 'earth_s3' || this.id === 'earth_s4' || this.id.startsWith('c3_')) {
        vfx.spawnTypedParticles(tx, ty, 'ember', '#ff6622', 16);
      }
      vfx.spawnShockRing(tx, ty, '#ffb845', ev.isFinal ? 155 : 78, 0.28);
    }
  }

  // =========================================================================
  // UNIFIED RENDERER: 25 HERO DRAGON SKILLS + 36 NPC MONSTER SKILLS
  // =========================================================================
  render(ctx) {
    const phase = this.phase;
    const p = this.phaseProgress;
    const fade = phase === 'RECOVERY' ? Math.max(0, 1 - p) : 1;

    ctx.save();
    ctx.globalAlpha = fade;

    if (NPC_VFX_PRESETS[this.id]) {
      this._renderNpcSkill(ctx, phase, p);
      ctx.restore();
      return;
    }

    switch (this.id) {
      case 'fire_basic': this._renderFireBasic(ctx); break;
      case 'fire_s1':    this._renderFireS1(ctx); break;
      case 'fire_s2':    this._renderFireS2(ctx, phase, p); break;
      case 'fire_s3':    this._renderFireS3(ctx, phase, p); break;
      case 'fire_s4':    this._renderFireS4(ctx, phase, p); break;

      case 'ice_basic':  this._renderIceBasic(ctx); break;
      case 'ice_s1':     this._renderIceS1(ctx); break;
      case 'ice_s2':     this._renderIceS2(ctx, phase, p); break;
      case 'ice_s3':     this._renderIceS3(ctx, phase, p); break;
      case 'ice_s4':     this._renderIceS4(ctx, phase, p); break;

      case 'bolt_basic': this._renderBoltBasic(ctx); break;
      case 'bolt_s1':    this._renderBoltS1(ctx, phase); break;
      case 'bolt_s2':    this._renderBoltS2(ctx, phase); break;
      case 'bolt_s3':    this._renderBoltS3(ctx, phase, p); break;
      case 'bolt_s4':    this._renderBoltS4(ctx, phase, p); break;

      case 'wind_basic': this._renderWindBasic(ctx); break;
      case 'wind_s1':    this._renderWindS1(ctx); break;
      case 'wind_s2':    this._renderWindS2(ctx, phase, p); break;
      case 'wind_s3':    this._renderWindS3(ctx, phase, p); break;
      case 'wind_s4':    this._renderWindS4(ctx, phase, p); break;

      case 'earth_basic': this._renderEarthBasic(ctx); break;
      case 'earth_s1':    this._renderEarthS1(ctx, phase); break;
      case 'earth_s2':    this._renderEarthS2(ctx, phase, p); break;
      case 'earth_s3':    this._renderEarthS3(ctx, phase, p); break;
      case 'earth_s4':    this._renderEarthS4(ctx, phase, p); break;
    }

    ctx.restore();
  }

  // ==================== NPC 36-SKILL ELASTIC VFX RENDERER ====================
  _renderNpcSkill(ctx, phase, p) {
    const preset = NPC_VFX_PRESETS[this.id];
    const sprite = VFX_SPRITES[this.id];
    if (!isReady(sprite)) return;

    const ang = Math.atan2(this.vy, Math.abs(this.vx));
    const additive = preset.additive !== false;

    if (this.skill.isUltimate && phase === 'ACTIVE') {
      const auraR = 95 + Math.sin(this.age * 16) * 14;
      const ay = (preset.kind === 'pillar_rise' || preset.kind === 'magic_circle') ? ARENA.GROUND_Y - 22 : this.y;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = this.color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, ay, auraR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (preset.kind === 'projectile' || preset.kind === 'melee_arc') {
      const pop = Math.min(1, this.age * 11);
      this._drawSpriteMotion(
        ctx,
        sprite,
        this.x,
        this.y,
        preset.w * (0.75 + pop * 0.25),
        preset.h * (0.75 + pop * 0.25),
        ang,
        additive,
        !!preset.trail
      );
      return;
    }

    if (preset.kind === 'pillar_rise') {
      const gy = ARENA.GROUND_Y;
      const rise = phase === 'STARTUP' ? 0.35 + p * 0.65 : 1.0;
      const stretch = phase === 'ACTIVE' ? 1.06 + Math.sin(this.age * 24) * 0.06 : 1;
      const w = preset.w * (phase === 'STARTUP' ? 0.85 : 1.05);
      const h = preset.h * rise * stretch;
      ctx.save();
      if (additive) ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(sprite, this.x - w * 0.5, gy - h + 8, w, h);
      ctx.restore();
      return;
    }

    if (preset.kind === 'magic_circle') {
      const gy = ARENA.GROUND_Y;
      ctx.save();
      if (additive) ctx.globalCompositeOperation = 'lighter';
      ctx.translate(this.x, gy - 6);
      ctx.scale(1, 0.30);
      ctx.rotate(this.age * 2.8);
      const pulse = 0.88 + Math.sin(this.age * 12) * 0.12;
      ctx.drawImage(sprite, -preset.w * 0.5 * pulse, -preset.h * 0.5 * pulse, preset.w * pulse, preset.h * pulse);
      ctx.restore();

      if (phase === 'ACTIVE') {
        const colG = ctx.createLinearGradient(this.x - 42, gy, this.x + 42, gy);
        colG.addColorStop(0, 'rgba(0,0,0,0)');
        colG.addColorStop(0.5, preset.pillarColor || this.color);
        colG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha *= 0.55;
        ctx.fillStyle = colG;
        ctx.fillRect(this.x - 42, gy - 320, 84, 320);
        ctx.restore();
      }
      return;
    }

    if (preset.kind === 'meteor_crash') {
      const gy = ARENA.GROUND_Y;
      const fallP = phase === 'STARTUP' ? p * 0.25 : (phase === 'ACTIVE' ? 0.25 + p * 0.75 : 1);
      const mx = this.x - this.dir * (1 - fallP) * 260;
      const my = (gy - 360) + fallP * 280;
      this._drawSpriteMotion(ctx, sprite, mx, my, preset.w, preset.h, 0.55, additive, true);
      return;
    }

    // burst_lunge
    const grow = phase === 'STARTUP' ? 0.45 + p * 0.55 : 1 + Math.sin(this.age * 18) * 0.08;
    const rot = preset.spin ? this.age * 12 : 0;
    this._drawSpriteMotion(ctx, sprite, this.x, this.y, preset.w * grow, preset.h * grow, rot, additive, !!preset.trail);
  }

  // =========================================================================
  // PROGRESSIVE REVEAL ENGINE FOR CUT-OUT PNG VFX (Unroll / Ground-Rise / Claw-Wipe)
  // =========================================================================
  /**
   * 1) Progressive Mouth/Hand Unroll: opens the PNG gradually from origin (0 -> revealP * width)
   *    with optional multi-slice living wave undulation so beams/cones/bolts visibly pour out!
   */
  _drawProgressiveUnroll(ctx, sprite, originX, originY, w, h, revealP, angle = 0, waveAmp = 0, additive = true) {
    if (!isReady(sprite) || revealP <= 0.01) return;
    const p = Math.max(0.02, Math.min(1, revealP));
    const nw = sprite.naturalWidth;
    const nh = sprite.naturalHeight;

    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';
    ctx.translate(originX, originY);
    ctx.scale(this.dir, 1);
    ctx.rotate(angle);

    if (waveAmp > 0.2) {
      const SLICES = 10;
      const maxSlice = Math.max(1, Math.ceil(SLICES * p));
      for (let i = 0; i < maxSlice; i++) {
        const u0 = i / SLICES;
        const u1 = Math.min(p, (i + 1) / SLICES);
        const du = u1 - u0;
        if (du <= 0) continue;
        const sx = u0 * nw;
        const sw = du * nw;
        const dx = u0 * w;
        const dw = du * w + 0.8;
        const wy = Math.sin(this.age * 28 - i * 0.85) * waveAmp * u0;
        ctx.drawImage(sprite, sx, 0, sw, nh, dx, -h * 0.5 + wy, dw, h);
      }
    } else {
      ctx.drawImage(sprite, 0, 0, nw * p, nh, 0, -h * 0.5, w * p, h);
    }
    ctx.restore();
  }

  /**
   * 2) Progressive Centered Projectile Unroll: emerges smoothly from dragon's mouth/claw
   *    during the first 0.14s, then flies with full silhouette & motion trail!
   */
  _drawEmergingProjectile(ctx, sprite, x, y, w, h, angle = 0, additive = true) {
    if (!isReady(sprite)) return;
    const emergeP = Math.min(1, this.age / 0.14);
    if (emergeP < 0.99) {
      this._drawProgressiveUnroll(ctx, sprite, x - this.dir * w * 0.45 * emergeP, y, w, h, emergeP, angle, 3.0, additive);
      return;
    }
    this._drawSpriteMotion(ctx, sprite, x, y, w, h, angle, additive, true);
  }

  /**
   * 3) Progressive Ground-Rise (Unclip from floor upward without squashing aspect ratio!)
   *    Optional horizontal strip-swirl for tornadoes & fire pillars.
   */
  _drawProgressiveGroundRise(ctx, sprite, x, gy, w, h, riseP, swirlAmp = 0, additive = true) {
    if (!isReady(sprite) || riseP <= 0.01) return;
    const p = Math.max(0.02, Math.min(1, riseP));
    const nw = sprite.naturalWidth;
    const nh = sprite.naturalHeight;
    const visH = h * p;

    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';

    if (swirlAmp > 0.2) {
      const STRIPS = 10;
      for (let i = 0; i < STRIPS; i++) {
        const v0 = i / STRIPS;
        const v1 = (i + 1) / STRIPS;
        const sy = v0 * nh * p;
        const sh = (v1 - v0) * nh * p;
        const dy = gy - visH + v0 * visH + 6;
        const dh = (v1 - v0) * visH + 0.8;
        const sway = Math.sin(this.age * 24 + i * 0.9) * swirlAmp * (1 - v0 * 0.6);
        ctx.drawImage(sprite, 0, sy, nw, sh, x - w * 0.5 + sway, dy, w, dh);
      }
    } else {
      // Top of sprite emerges out of ground first!
      ctx.drawImage(sprite, 0, 0, nw, nh * p, x - w * 0.5, gy - visH + 6, w, visH);
    }
    ctx.restore();
  }

  /**
   * 4) Progressive Claw Wipe (rakes top-to-bottom as claws slash through air).
   */
  _drawProgressiveClawWipe(ctx, sprite, x, y, w, h, wipeP, dirOverride = null, additive = true) {
    if (!isReady(sprite) || wipeP <= 0.01) return;
    const p = Math.max(0.02, Math.min(1, wipeP));
    const nw = sprite.naturalWidth;
    const nh = sprite.naturalHeight;
    const d = dirOverride !== null ? dirOverride : this.dir;

    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';
    ctx.translate(x, y);
    ctx.scale(d, 1);
    ctx.drawImage(sprite, 0, 0, nw, nh * p, -w * 0.5, -h * 0.5, w, h * p);
    ctx.restore();
  }

  // ==================== 1. FIRE (XÍCH VIÊM LONG) ====================
  _renderFireBasic(ctx) {
    // Cào ra lửa — vạch mở từ trên xuống dưới
    const wipe = Math.min(1, this.age / 0.11);
    const sz = this.isThirdHit ? 132 : 108;
    this._drawProgressiveClawWipe(ctx, VFX_SPRITES.fire_basic, this.x, this.y, sz * 0.9, sz, wipe, null, true);
  }

  _renderFireS1(ctx) {
    // Phun 1 cầu lửa mở dần từ miệng rồng phóng đi
    this._drawEmergingProjectile(ctx, VFX_SPRITES.fire_s1, this.x, this.y, 158, 96, 0, true);
  }

  _renderFireS2(ctx, phase, p) {
    // Kết ấn chân địch rồi cột lửa bốc cháy cuộn từ dưới lên
    const rise = phase === 'STARTUP' ? 0.18 + p * 0.35 : Math.min(1, 0.53 + p * 1.4);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.fire_s2, this.x, ARENA.GROUND_Y, 178, 220, rise, 6.0, true);
  }

  _renderFireS3(ctx, phase, p) {
    // Thiên thạch từ bầu trời bay chéo xuống đầu kẻ địch!
    const spr = VFX_SPRITES.fire_s3;
    if (!isReady(spr)) return;
    const gy = ARENA.GROUND_Y;
    const startX = this.x - this.dir * 265;
    const startY = 36;
    const endX = this.x;
    const endY = gy - 68;

    if (phase === 'STARTUP') {
      // Thiên thạch chui dần ra từ tầng trời cao
      this._drawProgressiveUnroll(ctx, spr, startX, startY, 170, 155, p * 0.85, 0.45, 2.0, true);
      return;
    }
    const fallP = Math.min(1, p / 0.55);
    const mx = startX + (endX - startX) * fallP;
    const my = startY + (endY - startY) * fallP;
    const sc = fallP < 1 ? 1.0 : 1.18 + (p - 0.55) * 0.4;
    this._drawSpriteMotion(ctx, spr, mx, my, 176 * sc, 160 * sc, 0.12, true, true);
  }

  _renderFireS4(ctx, phase, p) {
    // Bay lên khạc lửa diện rộng hình nón phun mở dần từ miệng rồng chéo xuống sàn!
    const spr = VFX_SPRITES.fire_s4;
    if (!isReady(spr)) return;
    const mouthX = this.owner.x + this.dir * 46;
    const mouthY = this.owner.y - 108;
    const unroll = phase === 'STARTUP'
      ? p * 0.22
      : (phase === 'ACTIVE' ? Math.min(1, 0.22 + p * 2.2) : 1.0);
    const pulse = 1 + Math.sin(this.age * 34) * 0.06;
    this._drawProgressiveUnroll(ctx, spr, mouthX, mouthY, 460 * pulse, 300 * pulse, unroll, 0.26, 7.5, true);
  }

  // ==================== 2. ICE (HÀN SƯƠNG LONG) ====================
  _renderIceBasic(ctx) {
    const sz = this.isThirdHit ? 128 : 108;
    this._drawEmergingProjectile(ctx, VFX_SPRITES.ice_basic, this.x, this.y, sz, sz * 0.52, 0, false);
  }

  _renderIceS1(ctx) {
    // Tạo cục băng lớn kết tụ mở dần rồi phi ra (đậm nét, không bị mờ additive)
    this._drawEmergingProjectile(ctx, VFX_SPRITES.ice_s1, this.x, this.y, 174, 122, 0, false);
  }

  _renderIceS2(ctx, phase, p) {
    // Kết ấn băng trồi gai nhọn từ dưới đất lên (rõ nét như đất)
    const rise = phase === 'STARTUP' ? 0.16 + p * 0.24 : Math.min(1, 0.40 + p * 2.2);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.ice_s2, this.x, ARENA.GROUND_Y, 224, 192, rise, 0, false);
  }

  _renderIceS3(ctx, phase, p) {
    // Khối băng pha lê mọc lên đóng băng cứng địch
    const rise = phase === 'STARTUP' ? p * 0.5 : Math.min(1, 0.5 + p * 1.8);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.ice_s3, this.x, ARENA.GROUND_Y, 172, 206, rise, 0, false);
  }

  _renderIceS4(ctx, phase, p) {
    // Cú giậm đóng băng bùng nổ với hàng loạt mũi băng nhọn trồi lên rõ nét!
    const rise = phase === 'STARTUP' ? p * 0.35 : Math.min(1, 0.35 + p * 2.2);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.ice_s2, this.x, ARENA.GROUND_Y, 320, 225, rise, 0, false);
  }

  // ==================== 3. BOLT (LÔI ĐẾ LONG) ====================
  _renderBoltBasic(ctx) {
    // Tia sét mở dọc theo đường lao của Lôi Đế Long
    const originX = (this.meta && this.meta.originX !== undefined) ? this.meta.originX : (this.x - this.dir * 130);
    const dist = Math.max(115, Math.abs(this.x - originX) + 55);
    const reveal = Math.min(1, this.age / 0.08);
    this._drawProgressiveUnroll(ctx, VFX_SPRITES.bolt_basic, originX, this.y, dist, 88, reveal, 0, 3.5, true);
  }

  _renderBoltS1(ctx, phase) {
    // Vùng sét dưới chân địch mở ấn rồi giật vọt lên
    const rise = phase === 'STARTUP' ? 0.22 + this.phaseProgress * 0.25 : Math.min(1, 0.47 + this.phaseProgress * 2.4);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.bolt_s1, this.x, ARENA.GROUND_Y, 185, 198, rise, 3.0, true);
  }

  _renderBoltS2(ctx, phase) {
    // Quả cầu chấn điện bùng nổ cạnh địch gây choáng 2s
    const spr = VFX_SPRITES.bolt_s2;
    if (!isReady(spr)) return;
    const grow = phase === 'STARTUP' ? 0.25 + this.phaseProgress * 0.45 : Math.min(1.18, 0.70 + this.phaseProgress * 1.4);
    this._drawSpriteMotion(ctx, spr, this.x, this.y, 195 * grow, 195 * grow, this.age * 6, true, false);
  }

  _renderBoltS3(ctx, phase, p) {
    // Lướt qua lướt lại 3 lần chỉ hiện hiệu ứng sét chéo (không hiện rồng!)
    if (phase === 'STARTUP') return;
    const passIdx = Math.min(2, Math.floor(p * 3));
    const passLocal = (p * 3) - passIdx;
    const passDir = passIdx % 2 === 0 ? this.dir : -this.dir;
    const wipe = Math.min(1, passLocal * 2.4);
    this._drawProgressiveClawWipe(ctx, VFX_SPRITES.bolt_s3, this.x, this.y, 235, 196, wipe, passDir, true);
  }

  _renderBoltS4() {
    // Bolt S4 renders via CombatSystem's full-arena 3-strike BOLT_SEAL zone
  }

  // ==================== 4. WIND (THANH PHONG LONG) ====================
  _renderWindBasic(ctx) {
    // Phi lông vũ gió sắc bén
    this._drawEmergingProjectile(ctx, VFX_SPRITES.wind_basic, this.x, this.y, 118, 54, 0, true);
  }

  _renderWindS1(ctx) {
    // Đáp quả cầu gió xoáy về địch
    this._drawEmergingProjectile(ctx, VFX_SPRITES.wind_s1, this.x, this.y, 136, 102, this.age * 8, true);
  }

  _renderWindS2(ctx, phase, p) {
    // Lướt cào kẻ địch (chỉ hiện hiệu ứng 3 vết cào gió rạch mở từ trên xuống, ẩn rồng!)
    const wipe = phase === 'STARTUP' ? p * 0.3 : Math.min(1, 0.3 + p * 2.4);
    this._drawProgressiveClawWipe(ctx, VFX_SPRITES.wind_s2, this.x, this.y, 190, 168, wipe, null, true);
  }

  _renderWindS3(ctx, phase, p) {
    // Quay người quất đuôi tạo sóng gió đẩy lùi mạnh địch kèm choáng 1s!
    const ox = this.owner.x + this.dir * 28;
    const oy = this.owner.y - 84;
    const reach = phase === 'STARTUP' ? p * 0.25 : Math.min(1, 0.25 + p * 2.2);
    const travelX = ox + this.dir * (phase === 'ACTIVE' ? p * 220 : 0);
    this._drawProgressiveUnroll(ctx, VFX_SPRITES.wind_s3, travelX, oy, 260, 195, reach, 0, 5.0, true);
  }

  _renderWindS4(ctx, phase, p) {
    // Cơn lốc xoáy khổng lồ mọc cuộn từ chân lên ngọn + lắc 10 lát sóng!
    const rise = phase === 'STARTUP' ? 0.25 + p * 0.45 : Math.min(1, 0.70 + p * 1.2);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.wind_s4, this.x, ARENA.GROUND_Y, 275, 320, rise, 11.0, true);
  }

  // ==================== 5. EARTH (NHAM THẠCH LONG) ====================
  _renderEarthBasic(ctx) {
    // Cú đấm sóng xung kích đá vỡ bung mở từ nắm đấm
    const sz = this.isThirdHit ? 146 : 120;
    const reveal = Math.min(1, this.age / 0.09);
    this._drawProgressiveUnroll(ctx, VFX_SPRITES.earth_basic, this.x - this.dir * sz * 0.42, this.y, sz, sz * 0.85, reveal, 0, 0, false);
  }

  _renderEarthS1(ctx, phase) {
    // Vết nứt chạy từ rồng tới + vách đá trồi dần từ dưới đất lên!
    const gy = ARENA.GROUND_Y;
    const ox = (this.meta && this.meta.originX !== undefined) ? this.meta.originX : (this.x - this.dir * 160);
    ctx.save();
    ctx.strokeStyle = '#ff7b1c';
    ctx.shadowColor = '#ff5500';
    ctx.shadowBlur = 12;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ox, gy - 3);
    ctx.lineTo(ox + (this.x - ox) * Math.min(1, this.age / 0.16), gy - 3);
    ctx.stroke();
    ctx.restore();

    const rise = phase === 'STARTUP' ? this.phaseProgress * 0.35 : Math.min(1, 0.35 + this.phaseProgress * 2.4);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.earth_s1, this.x, gy, 210, 175, rise, 0, false);
  }

  _renderEarthS2(ctx, phase, p) {
    // Vòm đất trồi lên nhốt địch (sau đó DragonRenderer duy trì vòm suốt 3s earthDomeTimer!)
    const rise = phase === 'STARTUP' ? p * 0.6 : Math.min(1, 0.6 + p * 1.5);
    this._drawProgressiveGroundRise(ctx, VFX_SPRITES.earth_s2, this.x, ARENA.GROUND_Y, 220, 175, rise, 0, false);
  }

  _renderEarthS3(ctx, phase, p) {
    // Đấm xuống đất tạo vòng tròn địa chấn nở rộng hất văng kẻ địch!
    const spr = VFX_SPRITES.earth_s3;
    if (!isReady(spr)) return;
    const gy = ARENA.GROUND_Y;
    const expand = phase === 'STARTUP' ? 0.30 + p * 0.25 : 0.55 + p * 0.85;
    const w = 340 * expand;
    const h = 148 * expand;
    ctx.save();
    ctx.drawImage(spr, this.x - w * 0.5, gy - h * 0.68, w, h);
    ctx.restore();
  }

  _renderEarthS4() {
    // Earth S4 renders via CombatSystem's persistent EARTH_WALL barrier zone
  }
}

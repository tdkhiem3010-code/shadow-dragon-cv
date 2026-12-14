import { ARENA } from '../config/constants.js';
import {
  DRAGON_SPRITES,
  DRAGON_FLY_SPRITES,
  DRAGON_ATTACK_SPRITES,
  DRAGON_CAST_SPRITES,
  VFX_SPRITES,
  isSpriteReady,
} from '../config/dragons.js';
import {
  NPC_SPRITES,
  NPC_FLY_SPRITES,
  NPC_ATTACK_SPRITES,
  NPC_CAST_SPRITES,
} from '../config/npcs.js';
import { FIGHTER_STATES } from './fighter.js';

/**
 * 4-Pose Animated Dragon Renderer:
 * - Pose 1 (`stance`): Grounded combat stance & walk (`*.png`)
 * - Pose 2 (`fly`):    Airborne spread-wing flight & jump (`*_fly.png`)
 * - Pose 3 (`attack`): Melee claw slash / dragon punch lunge (`*_attack.png`)
 * - Pose 4 (`cast`):   Roaring elemental skill charge & cast (`*_cast.png`)
 *
 * Combines multi-pose switching with 10-strip real-time organic Canvas mesh deformation
 * (breathing chest, flapping wings, swaying tail, planted feet), footstep puffs,
 * flight wind currents, and per-element living dragon aura particles at 60 FPS!
 */
export class DragonRenderer {
  render(ctx, fighter) {
    const d = fighter.dragon;
    const t = fighter.animTime;
    const st = fighter.stateTime;
    const s = fighter.state;
    const scale = d.scale || 1.0;

    const isMeleePose =
      s === FIGHTER_STATES.ATTACK_1 ||
      s === FIGHTER_STATES.ATTACK_2 ||
      s === FIGHTER_STATES.ATTACK_3;

    const isCastPose =
      s === FIGHTER_STATES.SKILL_CHARGE ||
      s === FIGHTER_STATES.SKILL_CAST;

    const isActionPose = isMeleePose || isCastPose;
    const isCharging = s === FIGHTER_STATES.SKILL_CHARGE;
    const isFlying = s === FIGHTER_STATES.FLY || fighter.isFlying;
    const isAirborne = isFlying || !fighter.grounded || s === FIGHTER_STATES.JUMP;

    const { sprite, poseKind } = this._selectPoseSprite(d.id, isCastPose, isMeleePose, isAirborne);

    ctx.save();
    ctx.translate(fighter.x, fighter.y);

    // 1. Dynamic ground shadow projected onto floor
    const altitude = Math.max(0, ARENA.GROUND_Y - fighter.y);
    const airRatio = Math.max(0.22, 1 - altitude / 420);
    ctx.save();
    ctx.translate(0, altitude);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.52 * airRatio})`;
    ctx.beginPath();
    ctx.ellipse(0, 4, 62 * scale * airRatio, 12 * scale * airRatio, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Pulsing elemental aura behind Dragon
    const auraPulse = 1 + Math.sin(t * 4.5) * 0.08 + (isCharging ? 0.45 : (isActionPose ? 0.25 : 0));
    const auraGrad = ctx.createRadialGradient(0, -92 * scale, 12, 0, -92 * scale, 114 * scale * auraPulse);
    auraGrad.addColorStop(0, d.auraColor);
    auraGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, -92 * scale, 114 * scale * auraPulse, 0, Math.PI * 2);
    ctx.fill();

    // 3. Flight wind-vortex rings beneath Dragon when airborne/flying
    if (isFlying) {
      this._drawFlightRings(ctx, d.eyeColor, t, scale);
    }

    ctx.scale(fighter.facing * scale, scale);

    // 3b. Grounded Walking Footstep Dust / Elemental Sparks
    if (s === FIGHTER_STATES.WALK && fighter.grounded) {
      this._drawWalkFootsteps(ctx, d, t);
    }

    const tr = this._computeTransform(fighter, t, st, s);
    const isHidden = fighter.hiddenTimer > 0;

    // 4. Motion afterimage trail during attacks, dashes & skill casts
    if (!isHidden && isActionPose && !isCharging) {
      const mKind = fighter.castMotion && fighter.castMotion.kind;
      const ghosts = (mKind === 'orbit_tornado_hide' || mKind === 'teleport_side') ? 3 : 1;
      for (let g = ghosts; g >= 1; g--) {
        this._drawSpriteImage(
          ctx, sprite, poseKind, d,
          tr.x - g * 24, tr.y, tr.rot * 0.6, tr.sx, tr.sy,
          0.28 / g, false, s, t, false
        );
      }
    }

    // 5. Main Dragon Character Sprite (hidden during pure-VFX dash/claw skills per design!)
    if (!isHidden) {
      this._drawSpriteImage(
        ctx,
        sprite,
        poseKind,
        d,
        tr.x,
        tr.y,
        tr.rot,
        tr.sx,
        tr.sy,
        1.0,
        fighter.hitFlashTimer > 0,
        s,
        t,
        true
      );
    }

    // 5b. Living Elemental Body Particles
    if (!isHidden && s !== FIGHTER_STATES.KO) {
      this._drawElementalBodyParticles(ctx, d, t, isActionPose || isFlying);
    }

    // 5c. Roaring Mouth / Core Energy Glow during Cast & Charge
    if (!isHidden && isCastPose) {
      this._drawRoarEnergyCore(ctx, d.eyeColor, t, isCharging);
    }

    // 6. Elemental Guard Energy Dome when blocking
    if (!isHidden && s === FIGHTER_STATES.GUARD) {
      this._drawGuardShield(ctx, d.eyeColor, t);
    }

    // 6b. Passive & Status Overlays (Freeze Block, Earth Dome, Bolt Overdrive, Ice Armor, Shock)
    if (fighter.freezeTimer > 0) {
      this._drawProgressiveEncasement(ctx, VFX_SPRITES.ice_s3, 165, 198, Math.min(1, fighter.freezeAge / 0.16), true);
    }
    if (fighter.earthDomeTimer > 0) {
      this._drawProgressiveEncasement(ctx, VFX_SPRITES.earth_s2, 220, 175, Math.min(1, fighter.earthDomeAge / 0.18), false);
    }
    if (fighter.boltOverdriveTimer > 0 && !isHidden) {
      this._drawShockArcs(ctx, t * 1.6);
    }
    if (fighter.iceShieldHp > 0 && !isHidden) {
      this._drawIceArmorOverlay(ctx, t);
    }
    if (d.id === 'fire_dragon' && fighter.activeSkill && fighter.activeSkill.id === 'fire_s4' && isActionPose) {
      this._drawFireBodyWrap(ctx, t);
    }
    if (d.id === 'earth_dragon' && fighter.activeSkill && fighter.activeSkill.isUltimate && isCastPose) {
      this._drawHyperArmorOverlay(ctx, t);
    }
    if (fighter.shockTimer > 0 && !isHidden) {
      this._drawShockArcs(ctx, t);
    }

    // 7. Ultimate Charge Vortex
    if (isCharging) {
      this._drawChargeVortex(ctx, d.eyeColor, st, t);
    }

    ctx.restore();

    // 8. Player status badge + Fist-Reload indicator + Skill debounce ring
    const headTopY = fighter.y - 202 * scale;
    ctx.save();
    ctx.font = '800 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = fighter.playerId === 'P1' ? '#ff8866' : '#70e2ff';
    const zoneTag = isFlying ? ' ✦ BAY' : (!fighter.grounded ? ' ▲ NHẢY' : '');
    const reloadTag = (fighter.inputSource === 'CV' && !fighter.basicArmed) ? ' · [✊ NẠP ĐÒN]' : '';
    ctx.fillText(`${fighter.playerId}${zoneTag}${reloadTag}`, fighter.x, headTopY);

    if (fighter.debounceProgress > 0 && fighter.debounceProgress < 1) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(fighter.x, headTopY - 18, 11, -Math.PI * 0.5, -Math.PI * 0.5 + fighter.debounceProgress * Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _selectPoseSprite(dragonId, isCastPose, isMeleePose, isAirborne) {
    const stanceMap = NPC_SPRITES[dragonId] ? NPC_SPRITES : DRAGON_SPRITES;
    const flyMap = NPC_FLY_SPRITES[dragonId] ? NPC_FLY_SPRITES : DRAGON_FLY_SPRITES;
    const atkMap = NPC_ATTACK_SPRITES[dragonId] ? NPC_ATTACK_SPRITES : DRAGON_ATTACK_SPRITES;
    const castMap = NPC_CAST_SPRITES[dragonId] ? NPC_CAST_SPRITES : DRAGON_CAST_SPRITES;

    if (isCastPose) {
      if (isSpriteReady(castMap[dragonId])) {
        return { sprite: castMap[dragonId], poseKind: 'cast' };
      }
      if (isSpriteReady(atkMap[dragonId])) {
        return { sprite: atkMap[dragonId], poseKind: 'attack' };
      }
    }
    if (isMeleePose) {
      if (isSpriteReady(atkMap[dragonId])) {
        return { sprite: atkMap[dragonId], poseKind: 'attack' };
      }
    }
    if (isAirborne) {
      if (isSpriteReady(flyMap[dragonId])) {
        return { sprite: flyMap[dragonId], poseKind: 'fly' };
      }
    }
    return { sprite: stanceMap[dragonId], poseKind: 'stance' };
  }

  _drawSpriteImage(ctx, sprite, poseKind, d, offsetX, offsetY, rot, sx, sy, alpha, hitFlash, state, t, enableStripWarp) {
    const isAction = poseKind === 'attack' || poseKind === 'cast';
    const isFly = poseKind === 'fly';
    const targetH = isAction ? 202 : (isFly ? 204 : 192);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(offsetX, offsetY);

    ctx.translate(0, -targetH * 0.42);
    ctx.rotate(rot);
    ctx.scale(sx, sy);
    ctx.translate(0, targetH * 0.42);

    if (isSpriteReady(sprite)) {
      const nw = sprite.naturalWidth;
      const nh = sprite.naturalHeight;
      const aspect = nw / nh;
      const targetW = targetH * aspect;
      const anchorX = -targetW * 0.50;
      const topY = -targetH + 4;

      ctx.shadowColor = hitFlash ? '#ffffff' : d.eyeColor;
      ctx.shadowBlur = hitFlash ? 26 : (isAction ? 18 : 10);

      // Multi-strip organic deformation (wing flap, breathing chest, swaying tail, planted feet)
      if (enableStripWarp && state !== FIGHTER_STATES.KO) {
        const STRIPS = 10;
        const srcStripH = nh / STRIPS;
        const dstStripH = targetH / STRIPS;

        for (let i = 0; i < STRIPS; i++) {
          // v = 0 at top (wingtips/horns/head), v = 1 at bottom (feet)
          const v = i / (STRIPS - 1);
          const upperWeight = 1 - v; // highest at wings/head, 0 at feet

          let dx = 0;
          let widthScale = 1.0;

          if (state === FIGHTER_STATES.FLY || state === FIGHTER_STATES.JUMP || isFly) {
            // Rhythmic dragon wing-flap & tail undulation in mid-air
            const flap = Math.sin(t * 14.5 - v * 1.8);
            dx = flap * 4.2 * (0.4 + upperWeight * 0.6);
            widthScale = 1.0 + Math.sin(t * 14.5) * 0.048 * upperWeight;
          } else if (state === FIGHTER_STATES.WALK) {
            // Dynamic walking torso bob & tail counter-sway
            dx = Math.sin(t * 12.5 - v * 2.4) * 3.2 * upperWeight;
            widthScale = 1.0 + Math.sin(t * 12.5) * 0.022 * upperWeight;
          } else if (state === FIGHTER_STATES.SKILL_CHARGE || state === FIGHTER_STATES.SKILL_CAST) {
            // Powerful roaring chest expansion & energy tremor
            dx = Math.sin(t * 28 + v * 4) * 1.8 * upperWeight;
            widthScale = 1.0 + Math.sin(t * 16) * 0.032 * upperWeight;
          } else {
            // Living idle dragon breathing & subtle wing/tail sway (feet remain planted!)
            dx = Math.sin(t * 3.6 - v * 2.1) * 2.2 * upperWeight;
            widthScale = 1.0 + Math.sin(t * 3.6) * 0.020 * upperWeight;
          }

          const sy0 = Math.max(0, i * srcStripH - 0.5);
          const syEnd = Math.min(nh, (i + 1) * srcStripH + 0.5);
          const sh = syEnd - sy0;

          const dy0 = topY + (sy0 / nh) * targetH;
          const dh = (sh / nh) * targetH;
          const dw = targetW * widthScale;
          const drawX = anchorX - (dw - targetW) * 0.5 + dx;

          ctx.drawImage(sprite, 0, sy0, nw, sh, drawX, dy0, dw, dh);
          // Turn off shadow after first strip or keep soft glow lightweight
          if (i === 0) ctx.shadowBlur = 0;
        }
      } else {
        ctx.drawImage(sprite, anchorX, topY, targetW, targetH);
        ctx.shadowBlur = 0;
      }
    } else {
      ctx.fillStyle = d.eyeColor;
      ctx.beginPath();
      ctx.roundRect(-34, -150, 68, 150, 20);
      ctx.fill();
    }
    ctx.restore();
  }

  _computeTransform(f, t, st, s) {
    const breath = Math.sin(t * 3.6);
    const tr = {
      x: 0,
      y: 0,
      rot: 0,
      sx: 1 - breath * 0.012,
      sy: 1 + breath * 0.022,
    };

    if (s === FIGHTER_STATES.WALK) {
      const stride = Math.sin(t * 12.5);
      tr.y = -Math.abs(stride) * 6.5;
      tr.rot = (f.vx * f.facing >= 0 ? 1 : -1) * 0.075;
      tr.sx = 1 + stride * 0.022;
      tr.sy = 1 - Math.abs(stride) * 0.022;
    } else if (s === FIGHTER_STATES.JUMP) {
      const flap = Math.sin(t * 15);
      tr.rot = f.vy < 0 ? -0.06 : 0.07;
      tr.sx = 1 + flap * 0.032;
      tr.sy = 1 - flap * 0.026;
    } else if (s === FIGHTER_STATES.FLY) {
      const hover = Math.sin(t * 7.5);
      tr.y = hover * 7;
      tr.rot = 0.07 + Math.sin(t * 4) * 0.035;
      tr.sx = 1 + Math.sin(t * 14.5) * 0.038;
      tr.sy = 1 - Math.sin(t * 14.5) * 0.030;
    } else if (s === FIGHTER_STATES.GUARD) {
      tr.x = -6;
      tr.y = 4;
      tr.rot = -0.06;
      tr.sx = 0.95;
      tr.sy = 0.96;
    } else if (s === FIGHTER_STATES.ATTACK_1) {
      const p = Math.sin(Math.min(1, st / 0.36) * Math.PI);
      tr.x = 20 * p;
      tr.rot = 0.08 * p;
      tr.sx = 1 + 0.06 * p;
    } else if (s === FIGHTER_STATES.ATTACK_2) {
      const p = Math.sin(Math.min(1, st / 0.38) * Math.PI);
      tr.x = 26 * p;
      tr.rot = 0.12 * p;
      tr.sx = 1 + 0.08 * p;
    } else if (s === FIGHTER_STATES.ATTACK_3) {
      const p = Math.sin(Math.min(1, st / 0.46) * Math.PI);
      tr.x = 30 * p;
      tr.y = -7 * p;
      tr.rot = 0.10 * p;
      tr.sx = 1 + 0.11 * p;
    } else if (s === FIGHTER_STATES.SKILL_CHARGE) {
      tr.y = -9 + Math.sin(t * 32) * 2.5;
      tr.rot = -0.04;
      tr.sx = 1.05;
      tr.sy = 1.05;
    } else if (s === FIGHTER_STATES.SKILL_CAST) {
      const mKind = f.castMotion && f.castMotion.kind;
      const mp = f.castMotion ? Math.min(1, f.castMotion.timer / f.castMotion.duration) : 0;
      const p = Math.max(0, 1 - st / 0.58);
      if (mKind === 'head_beam') {
        tr.x = -12 * Math.sin(mp * Math.PI);
        tr.rot = -0.14 * Math.sin(mp * Math.PI * 0.85);
        tr.sx = 1.04;
        tr.sy = 1.04;
      } else if (mKind === 'fire_dash_claw' || mKind === 'bolt_dash_punch') {
        tr.x = 28 * Math.sin(Math.min(1, mp * 1.4) * Math.PI * 0.5);
        tr.rot = 0.22;
        tr.sx = 1.12;
        tr.sy = 0.94;
      } else if (mKind === 'wind_step') {
        tr.rot = 0.28;
        tr.sx = 1.16;
        tr.sy = 0.88;
      } else if (mKind === 'stomp_slam') {
        tr.y = mp < 0.35 ? -8 : 10 * Math.max(0, 1 - (mp - 0.35) * 3);
        tr.rot = mp < 0.35 ? -0.12 : 0.14 * Math.max(0, 1 - (mp - 0.35) * 2.5);
        tr.sy = mp >= 0.35 && mp < 0.5 ? 0.90 : 1.02;
      } else if (mKind === 'levitate_spread' || mKind === 'roar_armor') {
        tr.y = Math.sin(t * 14) * 3;
        tr.rot = -0.07;
        tr.sx = 1.08;
        tr.sy = 1.08;
      } else {
        tr.x = 22 * p;
        tr.rot = 0.08 * p;
        tr.sx = 1 + 0.07 * p;
      }
    } else if (s === FIGHTER_STATES.HIT || s === FIGHTER_STATES.STUN) {
      tr.x = -13 + Math.sin(t * 40) * 3;
      tr.rot = -0.20;
      tr.sx = 0.95;
    } else if (s === FIGHTER_STATES.KO) {
      const prog = Math.min(1, st / 0.42);
      tr.y = prog * 52;
      tr.rot = -prog * 1.48;
    }

    // Crisp multi-hit body shudder on every discrete strike
    if (f.hitJitterTimer > 0 && s !== FIGHTER_STATES.KO) {
      const mag = (f.hitJitterTimer / 0.12) * 8;
      tr.x += Math.sin(t * 110) * mag;
      tr.y += Math.cos(t * 85) * (mag * 0.35);
    }

    return tr;
  }

  _drawWalkFootsteps(ctx, d, t) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const phase = (t * 3.8 + i * 0.33) % 1;
      const px = -14 - phase * 34;
      const py = 2 - Math.sin(phase * Math.PI) * 12;
      ctx.globalAlpha = (1 - phase) * 0.55;
      ctx.fillStyle = d.eyeColor;
      ctx.beginPath();
      ctx.arc(px, py, (1 - phase) * 5.5 + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawElementalBodyParticles(ctx, d, t, intense) {
    ctx.save();
    const count = intense ? 7 : 5;
    ctx.globalCompositeOperation = d.element === 'EARTH' ? 'source-over' : 'lighter';

    for (let i = 0; i < count; i++) {
      const seed = i * 1.37;
      const cycle = (t * (intense ? 1.45 : 0.95) + i / count) % 1;

      if (d.element === 'FIRE') {
        // Rising flame embers around wings, shoulders & tail
        const px = Math.sin(t * 3.2 + seed * 3) * 48 - 6;
        const py = -20 - cycle * 155;
        const r = (1 - cycle) * 4.2 + 1.2;
        ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.85;
        ctx.fillStyle = i % 2 === 0 ? '#ff942e' : '#ffe066';
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      } else if (d.element === 'ICE') {
        // Glinting diamond frost crystals drifting around crystal wings & horns
        const px = Math.cos(t * 1.8 + seed * 2.5) * 52;
        const py = -155 + cycle * 125;
        const r = 3.8;
        ctx.globalAlpha = Math.sin(cycle * Math.PI) * 0.80;
        ctx.fillStyle = i % 2 === 0 ? '#9ef4ff' : '#ffffff';
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 2 + seed);
        ctx.beginPath();
        ctx.moveTo(0, -r * 1.4);
        ctx.lineTo(r * 0.75, 0);
        ctx.lineTo(0, r * 1.4);
        ctx.lineTo(-r * 0.75, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (d.element === 'BOLT') {
        // Snappy miniature electric arcs crackling across scales & horns
        if (((Math.floor(t * 16) + i) % 3) === 0) {
          const cx = Math.sin(seed * 5 + t * 6) * 42;
          const cy = -45 - ((i * 27) % 120);
          ctx.globalAlpha = 0.85;
          ctx.strokeStyle = i % 2 === 0 ? '#e39eff' : '#ffe875';
          ctx.lineWidth = 2.0;
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - 6);
          ctx.lineTo(cx - 1, cy + 2);
          ctx.lineTo(cx + 4, cy - 5);
          ctx.lineTo(cx + 12, cy + 5);
          ctx.stroke();
        }
      } else if (d.element === 'WIND') {
        // Swirling emerald wind ribbons orbiting the dragon's wings
        const ang = t * 3.6 + (i * Math.PI * 2) / count;
        const px = Math.cos(ang) * 56;
        const py = -96 + Math.sin(ang * 1.5) * 52;
        ctx.globalAlpha = 0.52;
        ctx.strokeStyle = i % 2 === 0 ? '#6effb8' : '#d6fff0';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.arc(px, py, 12, ang, ang + 1.35);
        ctx.stroke();
      } else if (d.element === 'EARTH') {
        // Levitating basalt & amber crystal pebbles orbiting shoulders
        const ang = t * 1.9 + (i * Math.PI * 2) / count;
        const px = Math.cos(ang) * 54;
        const py = -35 - i * 24 + Math.sin(t * 3 + i) * 6;
        ctx.globalAlpha = 0.85;
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(t * 1.5 + seed);
        ctx.fillStyle = '#5c4332';
        ctx.strokeStyle = '#ffb845';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.rect(-4, -3, 8, 6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _drawRoarEnergyCore(ctx, color, t, isCharging) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = isCharging ? 0.42 : 0.28;
    const pulse = 1 + Math.sin(t * 24) * 0.18;
    const r = (isCharging ? 42 : 30) * pulse;
    const gx = 8;
    const gy = -108;
    const grad = ctx.createRadialGradient(gx, gy, 2, gx, gy, r);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.45, color);
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(gx, gy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawFlightRings(ctx, color, t, scale) {
    ctx.save();
    for (let i = 0; i < 2; i++) {
      const phase = (t * 2.8 + i * 0.5) % 1;
      const rx = (26 + phase * 38) * scale;
      const ry = (7 + phase * 9) * scale;
      const y = 4 + phase * 26;
      ctx.globalAlpha = (1 - phase) * 0.68;
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawGuardShield(ctx, color, t) {
    ctx.save();
    const pulse = 1 + Math.sin(t * 10) * 0.04;
    ctx.strokeStyle = '#ffffff';
    ctx.shadowColor = color;
    ctx.shadowBlur = 18;
    ctx.lineWidth = 3.2;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(18, -94, 70 * pulse, -Math.PI * 0.42, Math.PI * 0.42);
    ctx.stroke();

    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.arc(14, -94, 64 * pulse, -Math.PI * 0.38, Math.PI * 0.38);
    ctx.stroke();
    ctx.restore();
  }

  _drawProgressiveEncasement(ctx, sprite, w, h, riseProg, additive) {
    if (!isSpriteReady(sprite) || riseProg <= 0) return;
    ctx.save();
    if (additive) ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.88;
    const visH = h * riseProg;
    const nw = sprite.naturalWidth;
    const nh = sprite.naturalHeight;
    const srcY = nh * (1 - riseProg);
    const srcH = nh * riseProg;
    ctx.drawImage(sprite, 0, srcY, nw, srcH, -w * 0.5, -visH + 6, w, visH);
    ctx.restore();
  }

  _drawStoneArmorOverlay(ctx, t, hitFlash) {
    ctx.save();
    const plates = [
      { x: 10, y: -114, w: 26, h: 18, r: -0.2 },
      { x: -16, y: -108, w: 24, h: 20, r: 0.25 },
      { x: 18, y: -82, w: 20, h: 26, r: 0.1 },
      { x: -4, y: -74, w: 26, h: 22, r: -0.1 },
    ];
    for (const pl of plates) {
      ctx.save();
      ctx.translate(pl.x, pl.y + Math.sin(t * 5) * 1.5);
      ctx.rotate(pl.r);
      ctx.fillStyle = hitFlash ? 'rgba(255, 190, 120, 0.72)' : 'rgba(78, 56, 42, 0.72)';
      ctx.strokeStyle = '#ff8828';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-pl.w * 0.5, -pl.h * 0.35);
      ctx.lineTo(0, -pl.h * 0.58);
      ctx.lineTo(pl.w * 0.5, -pl.h * 0.28);
      ctx.lineTo(pl.w * 0.4, pl.h * 0.45);
      ctx.lineTo(-pl.w * 0.42, pl.h * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }

  _drawFireBodyWrap(ctx, t) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 6; i++) {
      const a = t * 6 + i * 1.05;
      const rx = Math.cos(a) * 48;
      const ry = -95 + Math.sin(a * 1.3) * 44;
      const grad = ctx.createRadialGradient(rx, ry, 2, rx, ry, 26);
      grad.addColorStop(0, 'rgba(255, 240, 160, 0.75)');
      grad.addColorStop(0.5, 'rgba(255, 90, 20, 0.45)');
      grad.addColorStop(1, 'rgba(255, 40, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(rx, ry, 26, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawIceArmorOverlay(ctx, t) {
    ctx.save();
    ctx.strokeStyle = '#8cf0ff';
    ctx.fillStyle = 'rgba(70, 220, 255, 0.14)';
    ctx.lineWidth = 2.5;
    ctx.translate(0, -92);
    ctx.rotate(t * 1.2);
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const px = Math.cos(a) * 66;
      const py = Math.sin(a) * 78;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  _drawHyperArmorOverlay(ctx, t) {
    ctx.save();
    ctx.strokeStyle = '#ffcf55';
    ctx.shadowColor = '#ff9922';
    ctx.shadowBlur = 18;
    ctx.lineWidth = 4;
    ctx.globalAlpha = 0.7 + Math.sin(t * 18) * 0.2;
    ctx.beginPath();
    ctx.ellipse(0, -92, 64, 88, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  _drawShockArcs(ctx, t) {
    ctx.save();
    ctx.strokeStyle = '#e0a8ff';
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 3; i++) {
      const y = -45 - i * 38 + Math.sin(t * 40 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(-26, y);
      ctx.lineTo(-4, y - 9);
      ctx.lineTo(10, y + 8);
      ctx.lineTo(28, y - 4);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawChargeVortex(ctx, color, st, t) {
    ctx.save();
    ctx.shadowColor = color;
    ctx.shadowBlur = 22;

    for (let i = 0; i < 2; i++) {
      const prog = ((st * 2.4 + i * 0.5) % 1);
      const r = 98 * (1 - prog) + 14;
      ctx.globalAlpha = prog;
      ctx.strokeStyle = i === 0 ? color : '#ffffff';
      ctx.lineWidth = i === 0 ? 4 : 2;
      ctx.beginPath();
      ctx.arc(0, -94, r, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.globalAlpha = 0.75;
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    for (let k = -2; k <= 2; k++) {
      const lx = k * 24 + Math.sin(t * 20 + k) * 5;
      ctx.beginPath();
      ctx.moveTo(lx, 0);
      ctx.lineTo(lx, -144 - Math.abs(Math.sin(t * 15 + k)) * 45);
      ctx.stroke();
    }
    ctx.restore();
  }
}

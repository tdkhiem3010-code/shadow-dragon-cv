import { ELEMENTS } from '../config/constants.js';

/**
 * Fair elemental combat modifiers:
 * - No hard rock-paper-scissors counter advantages between dragons (balanced matchups!).
 * - Skill-repeat adaptation penalty (-20% dmg) applies only when spamming the exact same skill slot twice in a row.
 */
export function computeElementalModifiers(isRepeatedSkill) {
  return {
    mult: isRepeatedSkill ? 0.80 : 1.0,
    isAdapted: !!isRepeatedSkill,
  };
}

/**
 * Applies bounded status effects with anti-stacking / diminishing returns
 * so no fighter is ever permastunned or infinitely CC-chained.
 */
export function applyStatusEffect(statusEffect, defender, vfx) {
  if (!statusEffect || !defender || defender.hp <= 0) return;

  const { type, duration, value } = statusEffect;
  const cx = defender.x;
  const cy = defender.y - 95;

  switch (type) {
    case 'burn':
      // Refreshes duration up to 3.0s max (never stacks DPS infinitely)
      defender.burnTimer = Math.min(3.0, Math.max(defender.burnTimer, duration));
      defender.burnDps = Math.max(defender.burnDps, value || 18);
      vfx.spawnTypedParticles(cx, cy, 'ember', '#ff6a26', 8);
      break;

    case 'slow':
      // Refreshes slow up to 2.5s max
      defender.slowTimer = Math.min(2.5, Math.max(defender.slowTimer, duration));
      vfx.spawnTypedParticles(cx, cy, 'crystal', '#66e8ff', 8);
      break;

    case 'shock':
      // Brief electric jolt visual & slight attack-speed disruption
      defender.shockTimer = Math.min(2.0, Math.max(defender.shockTimer, duration));
      vfx.spawnTypedParticles(cx, cy, 'spark', '#d080ff', 10);
      break;

    case 'root':
      if (defender.ccImmunityTimer <= 0) {
        const capped = Math.min(0.85, duration);
        defender.rootTimer = Math.max(defender.rootTimer, capped);
        defender.ccImmunityTimer = capped + 1.5;
        defender.vx = 0;
        vfx.addFloatingText(cx, cy - 40, 'ĐÓNG CỨNG!', '#88f0ff', 15);
      }
      break;

    case 'freeze':
      defender.applyFreeze(duration || 2.0);
      vfx.spawnTypedParticles(cx, cy, 'crystal', '#7aeaff', 18);
      vfx.addFloatingText(cx, cy - 45, `ĐÓNG BĂNG ${(duration || 2).toFixed(0)}S!`, '#8cf6ff', 16);
      break;

    case 'stun_exact':
      defender.applyExactStun(duration || 1.0);
      vfx.spawnTypedParticles(cx, cy, 'spark', '#ffe066', 14);
      vfx.addFloatingText(cx, cy - 45, `CHOÁNG ${(duration || 1).toFixed(0)}S!`, '#ffe066', 16);
      break;

    case 'earth_dome':
      defender.earthDomeTimer = Math.max(defender.earthDomeTimer || 0, duration || 3.0);
      defender.earthDomeAge = 0;
      defender.vx = 0;
      defender.isFlying = false;
      vfx.spawnTypedParticles(cx, defender.y - 18, 'rock', '#d99a38', 16);
      vfx.addFloatingText(cx, cy - 45, 'VÒM ĐẤT GIAM CẦM!', '#ffb845', 15);
      break;

    case 'knockup':
      if (defender.ccImmunityTimer <= 0) {
        defender.ccImmunityTimer = 1.4;
      }
      break;

    case 'quake':
      vfx.spawnTypedParticles(cx, defender.y - 12, 'rock', '#d99a38', 10);
      break;
  }
}

export function getElementColor(elId) {
  return (ELEMENTS[elId] && ELEMENTS[elId].color) || '#ffffff';
}

import { ARENA } from '../config/constants.js';
import { FIGHTER_STATES } from '../entities/fighter.js';

/**
 * Shadow Fight-style Tactical AI Controller for Single-Player Campaign (9 Monsters across 3 Chapters).
 * Produces standard player-2 input frames so Fighter physics, guard, parry, jump, fly & skills work natively.
 *
 * Tiers:
 * - Chapter 1 (Tier 1): Readable attack cadence, basic spacing, light reactive block.
 * - Chapter 2 (Tier 2): Jumps/flies over directional S1 projectiles, aerial specialists (Griffin), shield counter (Frost Knight).
 * - Chapter 3 (Tier 3): Smart spacing, punishes whiffs, timed Perfect Parry attempts (with fair cooldown), anti-adaptation skill rotation.
 */
export class AiController {
  constructor() {
    this.reset();
  }

  reset() {
    this.thinkTimer = 0;
    this.actionCooldown = 0.45;
    this.guardHoldTimer = 0;
    this.parryAttemptCd = 0;
    this.flyHoldTimer = 0;
    this.jumpPulse = false;
    this.desiredRange = 150;
    this.strafeDir = 0;
  }

  computeInput(ai, player, dt, combat) {
    const out = {
      moveX: 0,
      targetX: null,
      jumpPressed: false,
      jumpZoneActive: false,
      flyActive: false,
      guard: false,
      attackPressed: false,
      attackDir: player.x >= ai.x ? 1 : -1,
      skillPressed: 0,
      source: 'AI',
      gestureName: 'NONE',
    };

    if (ai.hp <= 0 || player.hp <= 0) return out;

    const npc = ai.dragon;
    const chapter = npc.chapter || 1;
    const isBoss = !!npc.isBoss;
    const dist = Math.abs(player.x - ai.x);
    const dirToPlayer = player.x >= ai.x ? 1 : -1;

    this.thinkTimer -= dt;
    this.actionCooldown = Math.max(0, this.actionCooldown - dt);
    this.guardHoldTimer = Math.max(0, this.guardHoldTimer - dt);
    this.parryAttemptCd = Math.max(0, this.parryAttemptCd - dt);
    this.flyHoldTimer = Math.max(0, this.flyHoldTimer - dt);

    // 1. Detect incoming threat (projectile heading toward AI or close melee swing)
    const threat = this._detectIncomingThreat(ai, player, combat);

    if (threat) {
      // Chapter 3 & Chapter 2 Bosses: Attempt timed Perfect Parry right before impact!
      if ((chapter >= 3 || (chapter === 2 && isBoss)) && threat.eta <= 0.16 && this.parryAttemptCd <= 0 && ai.grounded) {
        const parryChance = npc.id === 'c3_chaos_dragon' ? 0.58 : (chapter === 3 ? 0.40 : 0.25);
        this.parryAttemptCd = chapter === 3 ? 2.6 : 3.6;
        if (Math.random() < parryChance) {
          // Briefly drop guard if already holding so guardStartTime resets for fresh Parry window!
          if (!ai.isGuarding) {
            this.guardHoldTimer = 0.24;
          }
        }
      }

      // Chapter 2+ Projectile Dodge (Jump or Fly over directional S1 / basic projectiles)
      if (threat.isDirectional && threat.eta < 0.36 && ai.grounded && this.guardHoldTimer <= 0) {
        const dodgeChance = npc.id === 'c2_griffin' ? 0.80 : (chapter >= 2 ? 0.48 : 0.18);
        if (Math.random() < dodgeChance) {
          if (npc.id === 'c2_griffin' || npc.id === 'c3_void_mage' || npc.id === 'c3_chaos_dragon') {
            this.flyHoldTimer = 1.15;
          } else {
            out.jumpPressed = true;
            out.jumpZoneActive = true;
          }
        } else if (this.parryAttemptCd > 0) {
          const blockChance = npc.id === 'c2_frost_knight' ? 0.75 : (chapter * 0.20 + (isBoss ? 0.15 : 0));
          if (Math.random() < blockChance) this.guardHoldTimer = 0.42;
        }
      } else if (!threat.isDirectional && ai.grounded && this.guardHoldTimer <= 0) {
        // Sure-hit S2/S3/S4 or close melee incoming -> reactive Guard!
        const guardChance = npc.id === 'c2_frost_knight' ? 0.72 : (0.16 + chapter * 0.15 + (isBoss ? 0.12 : 0));
        if (Math.random() < guardChance && Math.random() < dt * 9) {
          this.guardHoldTimer = 0.48;
        }
      }
    }

    // 2. Periodic Tactical Positioning Decision
    if (this.thinkTimer <= 0) {
      this.thinkTimer = chapter === 3 ? 0.24 : (chapter === 2 ? 0.34 : 0.45);
      this.desiredRange = this._preferredRange(npc.id);

      // Aerial archetypes periodically take flight
      if ((npc.id === 'c2_griffin' || npc.id === 'c3_void_mage' || npc.id === 'c3_chaos_dragon') && this.flyHoldTimer <= 0) {
        const flyProb = npc.id === 'c2_griffin' ? 0.42 : 0.24;
        if (Math.random() < flyProb) {
          this.flyHoldTimer = 1.1 + Math.random() * 0.9;
        }
      }

      if (dist > this.desiredRange + 36) {
        this.strafeDir = dirToPlayer;
      } else if (dist < this.desiredRange - 48) {
        // Zoner backs off; heavy bruisers hold ground
        this.strafeDir = (npc.id === 'c3_void_mage' || npc.id === 'c2_griffin') ? -dirToPlayer : 0;
      } else {
        this.strafeDir = Math.random() < 0.4 ? dirToPlayer * 0.5 : 0;
      }
    }

    if (this.flyHoldTimer > 0) {
      out.flyActive = true;
    }

    if (this.guardHoldTimer > 0 && ai.grounded && !out.flyActive) {
      out.guard = true;
      out.moveX = 0;
      return out;
    }

    out.moveX = this.strafeDir;

    // 3. Offensive Decision (Skills & Basic Combos)
    if (this.actionCooldown <= 0) {
      const chosenSkill = this._chooseBestSkill(ai, player, dist, chapter);
      if (chosenSkill > 0) {
        out.skillPressed = chosenSkill;
        this.actionCooldown = chapter === 3 ? 0.52 : (chapter === 2 ? 0.72 : 0.95);
        return out;
      }

      // Melee / Basic Attack when in range
      const basicRange = (npc.id === 'c3_void_mage' || npc.id === 'c2_hydra') ? 270 : 185;
      if (dist <= basicRange) {
        out.attackPressed = true;
        out.attackDir = dirToPlayer;
        // Chain 2-3 hit combos smoothly, then brief pause so player has counter window!
        const inCombo =
          ai.state === FIGHTER_STATES.ATTACK_1 ||
          ai.state === FIGHTER_STATES.ATTACK_2;
        this.actionCooldown = inCombo
          ? (chapter >= 2 ? 0.22 : 0.30)
          : (chapter === 3 ? 0.46 : (chapter === 2 ? 0.62 : 0.82));
      }
    }

    return out;
  }

  _preferredRange(npcId) {
    if (npcId === 'c3_void_mage') return 340;
    if (npcId === 'c2_griffin' || npcId === 'c2_hydra') return 260;
    if (npcId === 'c1_hellhound' || npcId === 'c3_behemoth') return 118;
    return 145;
  }

  _chooseBestSkill(ai, player, dist, chapter) {
    const skills = ai.dragon.skills || [];
    if (skills.length === 0) return 0;

    const candidates = [];
    for (let i = 0; i < skills.length; i++) {
      const sk = skills[i];
      if (ai.cooldowns[i] > 0) continue;
      const repeated = ai.lastSkillSlot === sk.slot;
      const cost = Math.round(sk.mana * (repeated ? 1.25 : 1.0));
      if (ai.mana < cost) continue;

      let score = 10;
      // Chapter 2+ avoids repeat-skill -20% adaptation penalty
      if (repeated && chapter >= 2) score -= 8;
      if (sk.isUltimate) score += 16;
      // Use Guard Break skill if player is actively blocking!
      if (player.isGuarding && sk.blockInteraction === 'guard_break') score += 22;
      // Prefer ranged directional S1 at long distance, sure-hit pillars/circles at mid-close range
      if (sk.targeting === 'directional' && dist > 190 && player.grounded) score += 8;
      if (sk.sureHit && (!player.grounded || player.isFlying)) score += 12;

      candidates.push({ slotNum: i + 1, score });
    }

    if (candidates.length === 0) return 0;

    // Gate overall skill frequency by chapter so Chapter 1 feels approachable
    const castDesire = chapter === 3 ? 0.72 : (chapter === 2 ? 0.55 : 0.38);
    if (Math.random() > castDesire) return 0;

    candidates.sort((a, b) => b.score - a.score);
    return candidates[0].slotNum;
  }

  _detectIncomingThreat(ai, player, combat) {
    // Check active projectiles/skills belonging to player
    if (combat && combat.effects) {
      for (const fx of combat.effects) {
        if (fx.owner === ai || !fx.alive || fx.phase === 'RECOVERY') continue;
        if (fx.isDirectional && !fx.directionalHitDone) {
          const dx = ai.x - fx.x;
          // Moving toward AI?
          if (dx * fx.vx > 0) {
            const eta = Math.abs(dx) / Math.max(120, Math.abs(fx.vx));
            if (eta < 0.55) return { isDirectional: true, eta };
          }
        } else if (!fx.isDirectional && fx.phase === 'STARTUP') {
          const rem = Math.max(0.02, fx.startup - fx.age);
          return { isDirectional: false, eta: rem };
        }
      }
    }
    // Check close-range player melee swing
    const dist = Math.abs(player.x - ai.x);
    const playerSwinging =
      player.state === FIGHTER_STATES.ATTACK_1 ||
      player.state === FIGHTER_STATES.ATTACK_2 ||
      player.state === FIGHTER_STATES.ATTACK_3;
    if (playerSwinging && dist < 175) {
      return { isDirectional: false, eta: 0.12 };
    }
    return null;
  }
}

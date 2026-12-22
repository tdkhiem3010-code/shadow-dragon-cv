import { ARENA, CANVAS_WIDTH, HURTBOX, MANA } from '../config/constants.js';
import { VFX_SPRITES, isSpriteReady } from '../config/dragons.js';
import { BLOCK_RULES, PARRY_RULES } from '../config/skills.js';
import { FIGHTER_STATES } from '../entities/fighter.js';
import { SkillEffect } from '../entities/skillEffect.js';
import { computeElementalModifiers, applyStatusEffect, getElementColor } from './elements.js';

/**
 * Helper to split total skill damage cleanly into `count` discrete hits
 * (with heavier finisher weighting when `heavyFinal` is true).
 */
function splitDamage(totalDmg, count, heavyFinal = false) {
  if (count <= 1) return [totalDmg];
  const arr = [];
  if (heavyFinal && count >= 2) {
    const finalDmg = Math.round(totalDmg * 0.42);
    const rest = totalDmg - finalDmg;
    const perHit = Math.floor(rest / (count - 1));
    let rem = rest - perHit * (count - 1);
    for (let i = 0; i < count - 1; i++) {
      arr.push(perHit + (rem > 0 ? 1 : 0));
      if (rem > 0) rem--;
    }
    arr.push(finalDmg);
  } else {
    const perHit = Math.floor(totalDmg / count);
    let rem = totalDmg - perHit * count;
    for (let i = 0; i < count; i++) {
      arr.push(perHit + (rem > 0 ? 1 : 0));
      if (rem > 0) rem--;
    }
  }
  return arr;
}

/**
 * Centralized Combat System managing all 25 unique Dragon attacks:
 * - 4-phase skill execution (Startup -> Active discrete hits -> Impact -> Recovery)
 * - Directional Basic & S1 (dodgeable!) vs Auto-Target S2–S4 (with full Block & Perfect Parry interaction!)
 * - Single unified `_applyHit` pipeline (no per-frame continuous damage bugs, clean CC anti-stacking, Ice Armor shield)
 */
export class CombatSystem {
  constructor(vfx, gameLoop) {
    this.vfx = vfx;
    this.gameLoop = gameLoop;
    this.effects = [];
    this.arenaZones = []; // Interactive Ultimate floors / seals / walls
    this.onEvent = null;
  }

  reset() {
    this.effects = [];
    this.arenaZones = [];
  }

  // =========================================================================
  // 5 UNIQUE BASIC ATTACKS (Directional)
  // =========================================================================
  triggerBasicAttack(a, d, step) {
    const basic = a.dragon.basic;
    const dir = a.facing;
    const startX = a.x + dir * 56;
    const startY = a.y - 84;
    const isThird = step === 3;
    const totalDmg = (basic.comboDmg && basic.comboDmg[step - 1]) || basic.dmg;

    if (this.onEvent) this.onEvent('SKILL', basic.element);

    switch (basic.id) {
      case 'fire_basic': // Cào ra lửa — progressive claw slash wipe
        this.effects.push(new SkillEffect({
          id: 'fire_basic', owner: a, target: d, skill: basic,
          x: startX, y: startY, vx: dir * 560, vy: 0, dir,
          radius: isThird ? 38 : 30, hitRadius: isThird ? 42 : 34,
          startup: 0, active: 0.26, recovery: 0.12,
          isDirectional: true, directionalDmg: totalDmg, isBasic: true, isThirdHit: isThird,
        }));
        break;

      case 'ice_basic': // Phi ra mảnh băng nhọn — fast piercing ice shard
        this.effects.push(new SkillEffect({
          id: 'ice_basic', owner: a, target: d, skill: basic,
          x: startX, y: startY, vx: dir * 940, vy: 0, dir,
          radius: isThird ? 30 : 24, hitRadius: isThird ? 30 : 24,
          startup: 0, active: 0.56, recovery: 0.12,
          isDirectional: true, directionalDmg: totalDmg, isBasic: true, isThirdHit: isThird,
        }));
        break;

      case 'bolt_basic': { // Lao về kẻ địch đánh thường dạng tia sét rồi giật ra!
        const prevX = a.x;
        const halfW = HURTBOX.WIDTH * 0.5;
        let dashDist = isThird ? 260 : 210;
        if (d && Math.sign(d.x - a.x) === dir) {
          const distToEnemy = Math.abs(d.x - a.x);
          if (distToEnemy > 56 && distToEnemy - 56 < dashDist) dashDist = distToEnemy - 56;
        }
        a.basicReturnX = prevX;
        a.basicReturnTimer = 0.17;
        a.x = Math.max(ARENA.LEFT_WALL + halfW, Math.min(ARENA.RIGHT_WALL - halfW, prevX + dir * dashDist));
        this.vfx.spawnDashStreak(prevX, a.y - 84, a.x, a.y - 84, '#c46bff');

        this.effects.push(new SkillEffect({
          id: 'bolt_basic', owner: a, target: d, skill: basic,
          x: a.x + dir * 48, y: a.y - 84, vx: dir * 320, vy: 0, dir,
          radius: isThird ? 42 : 34, hitRadius: isThird ? 48 : 42,
          startup: 0, active: 0.20, recovery: 0.10,
          isDirectional: true, directionalDmg: totalDmg, isBasic: true, isThirdHit: isThird,
          meta: { originX: prevX },
        }));
        break;
      }

      case 'wind_basic': // Phi lông vũ gió sắc bén tầm xa
        this.effects.push(new SkillEffect({
          id: 'wind_basic', owner: a, target: d, skill: basic,
          x: startX, y: startY, vx: dir * 980, vy: 0, dir,
          radius: isThird ? 28 : 22, hitRadius: isThird ? 28 : 22,
          startup: 0, active: 0.58, recovery: 0.12,
          isDirectional: true, directionalDmg: totalDmg, isBasic: true, isThirdHit: isThird,
        }));
        break;

      case 'earth_basic': // Đấm ra như hiện tại — sóng xung kích đá vỡ
        this.vfx.shake(isThird ? 7.5 : 4.5, 0.15);
        this.effects.push(new SkillEffect({
          id: 'earth_basic', owner: a, target: d, skill: basic,
          x: a.x + dir * 72, y: a.y - 80, vx: dir * 240, vy: 0, dir,
          radius: isThird ? 46 : 36, hitRadius: isThird ? 54 : 44,
          startup: 0.04, active: 0.24, recovery: 0.16,
          isDirectional: true, directionalDmg: totalDmg, isBasic: true, isThirdHit: isThird,
        }));
        break;

      default: // All 9 Campaign NPC Basic Attacks (directional melee/claw arcs with elastic squash!)
        if (basic.id && basic.id.startsWith('c')) {
          this.effects.push(new SkillEffect({
            id: basic.id, owner: a, target: d, skill: basic,
            x: startX, y: startY, vx: dir * (a.dragon.speed > 430 ? 780 : 460), vy: 0, dir,
            radius: isThird ? 38 : 30, hitRadius: isThird ? 42 : 34,
            startup: basic.startup ?? 0.05, active: basic.active ?? 0.30, recovery: basic.recovery ?? 0.16,
            isDirectional: true, directionalDmg: totalDmg, isBasic: true, isThirdHit: isThird,
          }));
        }
        break;
    }
  }

  // =========================================================================
  // 20 UNIQUE SKILLS (S1 Directional Dodgeable | S2-S4 Auto-Target w/ Guard & Parry)
  // =========================================================================
  tryCastSkill(attacker, defender, slotIdx) {
    const skill = attacker.dragon.skills[slotIdx];
    if (!skill) return false;
    if (attacker.cooldowns[slotIdx] > 0) return false;

    const isRepeated = attacker.lastSkillSlot === skill.slot;
    const manaCost = Math.round(skill.mana * (isRepeated ? 1.25 : 1.0));
    if (attacker.mana < manaCost) {
      this.vfx.addFloatingText(attacker.x, attacker.y - 165, 'KHÔNG ĐỦ MANA!', '#88c8ff', 13);
      return false;
    }

    attacker.mana -= manaCost;
    attacker.cooldowns[slotIdx] = skill.cd;
    attacker.activeSkill = { ...skill, isRepeated };
    attacker.lastSkillSlot = skill.slot;

    if (skill.isUltimate) {
      attacker._enterState(FIGHTER_STATES.SKILL_CHARGE, skill.startup);
      if (skill.motion) attacker.startCastMotion(skill.motion, defender, skill.startup + skill.active);
      this.gameLoop.triggerHitStop(0.10); // Dramatic Ultimate Super-Freeze!
      this.vfx.triggerUltimateCutIn(attacker, skill.name);
      this.vfx.spawnShockRing(attacker.x, attacker.y - 88, getElementColor(skill.element), 125, 0.45);
      this._triggerUltimateAmbient(skill);
    } else {
      const totalCastPose = Math.min(0.72, skill.startup + Math.min(0.42, skill.active * 0.55) + skill.recovery * 0.5);
      attacker._enterState(FIGHTER_STATES.SKILL_CAST, totalCastPose);
      if (skill.motion) attacker.startCastMotion(skill.motion, defender, totalCastPose);
      this._spawnSkillEffect(attacker, defender, attacker.activeSkill);
    }
    return true;
  }

  releaseChargedSkill(attacker, defender) {
    if (!attacker.activeSkill) return;
    this._spawnSkillEffect(attacker, defender, attacker.activeSkill);
  }

  _triggerUltimateAmbient(skill) {
    const el = skill && skill.element;
    if (el === 'FIRE') this.vfx.setAmbientTint('#7a1208', 0.42, 1.85);
    else if (el === 'ICE') this.vfx.setAmbientTint('#0a3b66', 0.42, 1.95);
    else if (el === 'BOLT') this.vfx.setAmbientTint('#1c0836', 0.50, 1.90);
    else if (el === 'WIND') this.vfx.setAmbientTint('#092e22', 0.44, 1.95);
    else if (el === 'EARTH') this.vfx.setAmbientTint('#472408', 0.42, 2.00);
  }

  _spawnSkillEffect(a, d, skill) {
    const dir = skill.targeting === 'directional' ? a.facing : (d.x >= a.x ? 1 : -1);
    a.facing = dir;
    const startX = a.x + dir * 62;
    const s1Y = a.isFlying ? a.y - 78 : ARENA.GROUND_Y - 78;

    if (this.onEvent) this.onEvent('SKILL', skill.element, { actor: a, isUltimate: !!skill.isUltimate });

    const common = {
      id: skill.id,
      owner: a,
      target: d,
      skill,
      dir,
      isAdapted: skill.isRepeated,
    };

    switch (skill.id) {
      // ===================== 1. XÍCH VIÊM LONG (FIRE) =====================
      case 'fire_s1': // Phun 1 cầu lửa mở dần từ miệng rồng
        this.effects.push(new SkillEffect({
          ...common, x: a.x + dir * 56, y: a.y - 102, vx: dir * 780, vy: 0,
          radius: 34, hitRadius: 28,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          isDirectional: true, directionalDmg: skill.dmg,
        }));
        break;

      case 'fire_s2': { // Kết ấn chân địch rồi bốc cháy, thiêu đốt trừ máu dần 2s sau khi hết chiêu
        const dmgs = splitDamage(skill.dmg, 2, true);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.10, dmg: dmgs[0], knockback: 80, isFinal: false, applyStatus: false },
            { at: 0.44, dmg: dmgs[1], knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      case 'fire_s3': { // Tạo thiên thạch từ trời bay chéo xuống đầu kẻ địch
        const dmgs = splitDamage(skill.dmg, 2, true);
        this.vfx.shake(10, 0.36);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.36, dmg: dmgs[0], knockback: 140, isFinal: false, applyStatus: false },
            { at: 0.52, dmg: dmgs[1], knockback: skill.knockback, launchVy: skill.launchVy, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      case 'fire_s4': { // Bay lên khạc lửa diện rộng hình nón + thiêu rụi sàn đấu (chạm đất bị thiêu đốt)
        const dmgs = splitDamage(skill.dmg, 4, true);
        this.vfx.shake(13, 0.80);
        this.vfx.flash('#ff6622', 0.28);
        this.effects.push(new SkillEffect({
          ...common, x: a.x, y: a.y - 105,
          startup: 0.10, active: skill.active, recovery: skill.recovery,
          hitEvents: [
            { at: 0.14, dmg: dmgs[0], knockback: 90, isFinal: false, applyStatus: false },
            { at: 0.38, dmg: dmgs[1], knockback: 110, isFinal: false, applyStatus: false },
            { at: 0.62, dmg: dmgs[2], knockback: 140, isFinal: false, applyStatus: false },
            { at: 0.86, dmg: dmgs[3], knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        this._spawnArenaZone({ type: 'FIRE_FLOOR', owner: a, timer: 5.0, maxDuration: 5.0, age: 0 });
        break;
      }

      // ===================== 2. HÀN SƯƠNG LONG (ICE) =====================
      case 'ice_s1': // Tạo cục băng lớn phi ra
        this.effects.push(new SkillEffect({
          ...common, x: startX, y: s1Y, vx: dir * 740, vy: 0,
          radius: 38, hitRadius: 34,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          isDirectional: true, directionalDmg: skill.dmg,
        }));
        break;

      case 'ice_s2': { // Tạo kết ấn băng trồi từ dưới đất lên
        const dmgs = splitDamage(skill.dmg, 3, true);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.08, dmg: dmgs[0], knockback: 60, launchVy: -180, isFinal: false, applyStatus: false },
            { at: 0.30, dmg: dmgs[1], knockback: 90, isFinal: false, applyStatus: false },
            { at: 0.54, dmg: dmgs[2], knockback: skill.knockback, launchVy: skill.launchVy, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      case 'ice_s3': { // Đóng băng kẻ địch trong 2 giây
        const dmgs = splitDamage(skill.dmg, 2, true);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.08, dmg: dmgs[0], knockback: 0, isFinal: false, applyStatus: true },
            { at: 0.48, dmg: dmgs[1], knockback: skill.knockback, isFinal: true, applyStatus: false },
          ],
        }));
        break;
      }

      case 'ice_s4': { // Bay lên giậm xuống đóng băng toàn sàn 5s (gai băng dưới sàn + nhảy/bay bị gió tạt đập xuống!)
        const dmgs = splitDamage(skill.dmg, 3, true);
        this.vfx.shake(13, 0.72);
        this.vfx.flash('#aaf6ff', 0.28);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: 0.12, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.10, dmg: dmgs[0], knockback: 80, isFinal: false, applyStatus: true },
            { at: 0.36, dmg: dmgs[1], knockback: 110, isFinal: false, applyStatus: false },
            { at: 0.62, dmg: dmgs[2], knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        this._spawnArenaZone({ type: 'ICE_FLOOR', owner: a, timer: 5.0, maxDuration: 5.0, age: 0, windSlamCd: 0.35 });
        break;
      }

      // ===================== 3. LÔI ĐẾ LONG (BOLT) =====================
      case 'bolt_s1': { // Tạo 1 vùng sét dưới chân kẻ địch theo hướng chọn và giật (có thể nhảy/bay né)
        const inFront = Math.sign(d.x - a.x) === dir && Math.abs(d.x - a.x) < 580;
        const zoneX = inFront ? d.x : Math.max(ARENA.LEFT_WALL + 60, Math.min(ARENA.RIGHT_WALL - 60, a.x + dir * 280));
        this.effects.push(new SkillEffect({
          ...common, x: zoneX, y: ARENA.GROUND_Y - 52, vx: 0, vy: 0,
          radius: 56, hitRadius: 56,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          isDirectional: true, directionalDmg: skill.dmg,
        }));
        break;
      }

      case 'bolt_s2': // Dịch chuyển tức thời đến cạnh địch rồi giật điện gây choáng tức thì 2 giây!
        this.vfx.spawnDashStreak(a.x, a.y - 84, d.x - dir * 72, d.y - 84, '#c46bff');
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: d.y - 82,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true,
          hitEvents: [
            { at: 0.06, dmg: skill.dmg, knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        break;

      case 'bolt_s3': { // Lướt qua lướt lại chỗ địch 3 lần gây sát thương rồi giật về chỗ cũ (ẩn rồng + bất tử)
        a.invulnTimer = skill.startup + skill.active + 0.15;
        const dmgs = splitDamage(skill.dmg, 3, true);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: d.y - 82,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true,
          hitEvents: [
            { at: 0.10, dmg: dmgs[0], knockback: 45, isFinal: false, applyStatus: false },
            { at: 0.38, dmg: dmgs[1], knockback: 45, isFinal: false, applyStatus: false },
            { at: 0.66, dmg: dmgs[2], knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      case 'bolt_s4': { // Triệu hồi kết ấn, giật sét 3 phát toàn sàn cách nhau 1s (hồi mana nhanh + tung/thu chiêu nhanh)
        const dmgs = splitDamage(skill.dmg, 3, false);
        a.boltOverdriveTimer = 3.15;
        this.vfx.flash('#d899ff', 0.25);
        this._spawnArenaZone({
          type: 'BOLT_SEAL',
          owner: a,
          timer: 3.15,
          maxDuration: 3.15,
          age: 0,
          skill,
          isAdapted: skill.isRepeated,
          strikes: [
            { at: 0.12, fired: false, dmg: dmgs[0] },
            { at: 1.12, fired: false, dmg: dmgs[1] },
            { at: 2.12, fired: false, dmg: dmgs[2] },
          ],
          flashStrikeTimer: 0,
          strikeX: d.x,
        });
        break;
      }

      // ===================== 4. THANH PHONG LONG (WIND) =====================
      case 'wind_s1': // Đáp quả cầu gió về địch
        this.effects.push(new SkillEffect({
          ...common, x: startX, y: s1Y, vx: dir * 780, vy: 0,
          radius: 34, hitRadius: 30,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          isDirectional: true, directionalDmg: skill.dmg,
        }));
        break;

      case 'wind_s2': { // Lướt về phía trước cào kẻ địch (chỉ tạo hiệu ứng cào, không hiện rồng)
        const dmgs = splitDamage(skill.dmg, 2, true);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: d.y - 82,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true,
          hitEvents: [
            { at: 0.10, dmg: dmgs[0], knockback: 80, isFinal: false, applyStatus: false },
            { at: 0.28, dmg: dmgs[1], knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      case 'wind_s3': // Quay người quất đuôi tạo gió đẩy lùi địch kèm choáng 1 giây!
        this.effects.push(new SkillEffect({
          ...common, x: a.x + dir * 70, y: a.y - 84,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          hitEvents: [
            { at: 0.12, dmg: skill.dmg, knockback: skill.knockback, isFinal: true, applyStatus: true },
          ],
        }));
        break;

      case 'wind_s4': { // Bay xung quanh địch tốc độ cao tạo lốc xoáy hất tung, ngắt chiêu địch + bất tử!
        a.invulnTimer = skill.startup + skill.active + 0.25;
        d.interruptSkill();
        for (let i = this.effects.length - 1; i >= 0; i--) {
          if (this.effects[i].owner === d && this.effects[i].phase === 'STARTUP') {
            this.effects.splice(i, 1);
          }
        }
        this.vfx.addFloatingText(d.x, d.y - 175, 'NGẮT CHIÊU!', '#66ffba', 16);
        const dmgs = splitDamage(skill.dmg, 5, true);
        this.vfx.shake(12, 0.80);
        this.vfx.flash('#78ffbe', 0.24);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: 0.10, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.10, dmg: dmgs[0], knockback: 30, launchVy: -240, isFinal: false, applyStatus: false },
            { at: 0.32, dmg: dmgs[1], knockback: 30, launchVy: -220, isFinal: false, applyStatus: false },
            { at: 0.54, dmg: dmgs[2], knockback: 30, launchVy: -220, isFinal: false, applyStatus: false },
            { at: 0.76, dmg: dmgs[3], knockback: 40, launchVy: -260, isFinal: false, applyStatus: false },
            { at: 0.98, dmg: dmgs[4], knockback: skill.knockback, launchVy: skill.launchVy, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      // ===================== 5. NHAM THẠCH LONG (EARTH) =====================
      case 'earth_s1': { // Tạo 1 vết nứt và vách đá trồi lên tấn công địch
        this.vfx.shake(8, 0.28);
        const inFront = Math.sign(d.x - a.x) === dir && Math.abs(d.x - a.x) < 520;
        const cliffX = inFront ? d.x : Math.max(ARENA.LEFT_WALL + 70, Math.min(ARENA.RIGHT_WALL - 70, a.x + dir * 250));
        this.effects.push(new SkillEffect({
          ...common, x: cliffX, y: ARENA.GROUND_Y - 56, vx: 0, vy: 0,
          radius: 62, hitRadius: 62,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          isDirectional: true, directionalDmg: skill.dmg,
          meta: { originX: a.x },
        }));
        break;
      }

      case 'earth_s2': // Tạo 1 vòm đất nhốt địch 3s (đánh thường trúng trong 3s đó sẽ hất tung + choáng!)
        this.vfx.shake(7, 0.22);
        this.effects.push(new SkillEffect({
          ...common, x: d.x, y: ARENA.GROUND_Y,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          trackTarget: true, trackFloor: true,
          hitEvents: [
            { at: 0.10, dmg: skill.dmg, knockback: 0, isFinal: true, applyStatus: true },
          ],
        }));
        break;

      case 'earth_s3': { // Đấm xuống đất tạo 1 vòng tròn địa chấn hất văng mọi kẻ địch
        const dmgs = splitDamage(skill.dmg, 2, true);
        this.vfx.shake(12, 0.42);
        this.effects.push(new SkillEffect({
          ...common, x: a.x, y: ARENA.GROUND_Y,
          startup: skill.startup, active: skill.active, recovery: skill.recovery,
          hitEvents: [
            { at: 0.08, dmg: dmgs[0], knockback: 180, isFinal: false, applyStatus: false },
            { at: 0.34, dmg: dmgs[1], knockback: skill.knockback, launchVy: skill.launchVy, isFinal: true, applyStatus: true },
          ],
        }));
        break;
      }

      case 'earth_s4': { // Tạo bức tường cao sừng sững, BLOCK mọi đòn của các con rồng/quái khác!
        this.vfx.shake(14, 0.55);
        this.vfx.flash('#ffbb55', 0.24);
        const wallX = Math.max(ARENA.LEFT_WALL + 85, Math.min(ARENA.RIGHT_WALL - 85, a.x + dir * 118));
        this._spawnArenaZone({
          type: 'EARTH_WALL',
          owner: a,
          x: wallX,
          dir,
          timer: 5.5,
          maxDuration: 5.5,
          age: 0,
        });
        this.vfx.addFloatingText(wallX, ARENA.GROUND_Y - 220, 'TƯỜNG ĐÁ BẤT ĐỘNG!', '#ffb845', 17);
        if (Math.abs(d.x - wallX) < 145) {
          this._applyHit(a, d, {
            dmg: skill.dmg,
            skill,
            element: 'EARTH',
            isBasic: false,
            isUltimate: true,
            isAdapted: skill.isRepeated,
            isFinalHit: true,
            applyStatus: true,
            knockback: skill.knockback,
            launchVy: -220,
          }, 0);
        }
        break;
      }

      // ===================== CAMPAIGN NPCs (27 SKILLS ACROSS 9 MONSTERS) =====================
      default: {
        if (!skill.id || !skill.id.startsWith('c')) break;
        if (skill.targeting === 'directional') {
          const isHomingOrb = skill.id === 'c1_hellhound_s2' || skill.id === 'c3_void_mage_s1';
          const isFastBeam = skill.id === 'c2_hydra_s1' || skill.id === 'c3_chaos_dragon_s1';
          const spd = isFastBeam ? 790 : (isHomingOrb ? 560 : 680);
          this.effects.push(new SkillEffect({
            ...common,
            x: startX,
            y: s1Y,
            vx: dir * spd,
            vy: 0,
            radius: 34,
            hitRadius: 26,
            homingStrength: isHomingOrb ? 4.5 : (skill.id === 'c2_griffin_s1' ? 2.2 : 0),
            waveAmp: skill.id === 'c2_hydra_s1' ? 120 : 0,
            waveFreq: 14,
            startup: skill.startup,
            active: skill.active,
            recovery: skill.recovery,
            isDirectional: true,
            directionalDmg: skill.dmg,
          }));
        } else {
          // Auto-target Sure-Hit multi-hit NPC skills (pillars, magic circles, bursts, boss ultimates)
          const hitsCount = Math.max(1, skill.hits || 2);
          const dmgs = splitDamage(skill.dmg, hitsCount, true);
          const stepSpan = Math.max(0.14, (skill.active - 0.14) / hitsCount);
          const isFloor =
            skill.id.endsWith('_s2') ||
            skill.id === 'c1_cerberus_s3' ||
            skill.id === 'c2_frost_knight_s3' ||
            skill.id === 'c3_chaos_dragon_s3';

          if (skill.isUltimate) {
            this.vfx.shake(11, 0.65);
            this.vfx.flash(getElementColor(skill.element), 0.25);
          }

          this.effects.push(new SkillEffect({
            ...common,
            x: d.x,
            y: isFloor ? ARENA.GROUND_Y : d.y - 78,
            startup: skill.isUltimate ? 0.14 : skill.startup,
            active: skill.active,
            recovery: skill.recovery,
            trackTarget: true,
            trackFloor: isFloor,
            hitEvents: dmgs.map((val, idx) => ({
              at: 0.06 + idx * stepSpan,
              dmg: val,
              knockback: idx === hitsCount - 1 ? (skill.knockback || 320) : 70,
              launchVy: idx === hitsCount - 1 ? (skill.launchVy || 0) : 0,
              isFinal: idx === hitsCount - 1,
              applyStatus: idx === 0 || idx === hitsCount - 1,
            })),
          }));
        }
        break;
      }
    }
  }

  _spawnArenaZone(zone) {
    // Replace existing zone of same type & owner so visuals stay clean
    this.arenaZones = this.arenaZones.filter((z) => !(z.type === zone.type && z.owner === zone.owner));
    this.arenaZones.push(zone);
  }

  _hasActiveWallBlocking(attacker, defender) {
    for (const z of this.arenaZones) {
      if (z.type !== 'EARTH_WALL' || z.owner !== defender) continue;
      // Blocks ALL attacks & skills from enemy dragons/monsters while the towering stone wall stands!
      return z;
    }
    return null;
  }

  update(p1, p2, dt, nowSec) {
    // Update active SkillEffects + check Earth Wall projectile interception
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      const target = fx.owner === p1 ? p2 : p1;

      if (fx.isDirectional && fx.phase === 'ACTIVE' && !fx.directionalHitDone) {
        const wall = this._hasActiveWallBlocking(fx.owner, target);
        if (wall && Math.abs(fx.x - wall.x) < 62) {
          fx.directionalHitDone = true;
          fx.alive = false;
          this.vfx.spawnTypedParticles(wall.x, fx.y, 'rock', '#ffb845', 16);
          this.vfx.spawnShockRing(wall.x, fx.y, '#ffb845', 75, 0.22);
          this.vfx.addFloatingText(wall.x, ARENA.GROUND_Y - 210, 'TƯỜNG ĐÁ CHẶN!', '#ffb845', 15);
          if (this.onEvent) this.onEvent('GUARD', null, { defender: target });
          this.effects.splice(i, 1);
          continue;
        }
      }

      const hits = fx.update(dt, target, this.vfx);

      for (const h of hits) {
        if (fx.isBasic) {
          fx.owner.lastSkillSlot = null;
        }
        this._applyHit(fx.owner, target, {
          dmg: h.dmg,
          skill: fx.skill,
          element: fx.element,
          isBasic: fx.isBasic,
          isThirdHit: fx.isThirdHit,
          isUltimate: !!fx.skill.isUltimate,
          isAdapted: fx.isAdapted,
          isFinalHit: h.isFinal !== false,
          applyStatus: !!h.applyStatus,
          knockback: h.knockback ?? fx.skill.knockback ?? 180,
          launchVy: h.launchVy ?? 0,
        }, nowSec);
      }

      if (!fx.alive) {
        this.effects.splice(i, 1);
      }
    }

    // Update Interactive Ultimate Arena Zones (FIRE_FLOOR, ICE_FLOOR, BOLT_SEAL, EARTH_WALL)
    for (let i = this.arenaZones.length - 1; i >= 0; i--) {
      const z = this.arenaZones[i];
      z.age += dt;
      z.timer -= dt;
      const enemy = z.owner === p1 ? p2 : p1;

      if (z.type === 'FIRE_FLOOR' && enemy.state !== FIGHTER_STATES.KO) {
        // Scorched arena floor: burns enemy whenever touching the ground!
        if (enemy.grounded && !this._hasActiveWallBlocking(z.owner, enemy)) {
          enemy.burnTimer = Math.max(enemy.burnTimer, 0.5);
          enemy.burnDps = Math.max(enemy.burnDps, 20);
          if (Math.random() < 0.35) {
            this.vfx.spawnTypedParticles(enemy.x, ARENA.GROUND_Y - 8, 'ember', '#ff5a14', 1);
          }
        }
      } else if (z.type === 'ICE_FLOOR' && enemy.state !== FIGHTER_STATES.KO) {
        z.windSlamCd = Math.max(0, (z.windSlamCd || 0) - dt);
        if (!this._hasActiveWallBlocking(z.owner, enemy)) {
          if (enemy.grounded) {
            // Spiky frozen floor pokes grounded enemy, forcing them to jump/fly!
            enemy.hp = Math.max(1, enemy.hp - 16 * dt);
            enemy.slowTimer = Math.max(enemy.slowTimer, 0.35);
            if (Math.random() < 0.28) {
              this.vfx.spawnTypedParticles(enemy.x, ARENA.GROUND_Y - 10, 'crystal', '#7aeaff', 1);
            }
          } else if (enemy.y < ARENA.GROUND_Y - 46 && z.windSlamCd <= 0) {
            // Enemy jumped or flew -> freezing gale violently slams them back down to the floor!
            z.windSlamCd = 0.88;
            enemy.isFlying = false;
            enemy.vy = 980;
            this._dealDamageWithShield(enemy, 24);
            this.vfx.spawnShockRing(enemy.x, enemy.y - 60, '#8cf6ff', 95, 0.25);
            this.vfx.spawnTypedParticles(enemy.x, enemy.y - 60, 'crystal', '#aaf8ff', 16);
            this.vfx.addFloatingText(enemy.x, enemy.y - 135, 'GIÓ BĂNG QUẬT SÀN! -24', '#8cf6ff', 15);
            this.vfx.shake(7, 0.18);
          }
        }
      } else if (z.type === 'BOLT_SEAL') {
        z.owner.boltOverdriveTimer = Math.max(0, z.timer);
        z.flashStrikeTimer = Math.max(0, z.flashStrikeTimer - dt);
        for (const st of z.strikes) {
          if (!st.fired && z.age >= st.at) {
            st.fired = true;
            z.flashStrikeTimer = 0.32;
            z.strikeX = enemy.x;
            this.vfx.shake(12, 0.28);
            this.vfx.flash('#d899ff', 0.26);
            if (this.onEvent) this.onEvent('SKILL', 'BOLT');
            this._applyHit(z.owner, enemy, {
              dmg: st.dmg,
              skill: z.skill,
              element: 'BOLT',
              isBasic: false,
              isUltimate: true,
              isAdapted: z.isAdapted,
              isFinalHit: true,
              applyStatus: true,
              knockback: 220,
            }, nowSec);
          }
        }
        if (z.timer <= 0) {
          z.owner.boltOverdriveTimer = 0;
        }
      }

      if (z.timer <= 0) {
        this.arenaZones.splice(i, 1);
      }
    }

    // Burn DoT tick
    for (const f of [p1, p2]) {
      if (f.burnTimer > 0 && f.state !== FIGHTER_STATES.KO) {
        f.burnTimer = Math.max(0, f.burnTimer - dt);
        f.hp = Math.max(1, f.hp - f.burnDps * dt);
      }
    }
  }

  /**
   * SINGLE UNIFIED HIT & DEFENSE PIPELINE:
   * - Respects parryInteraction (`parryable`, `deflect_only`, `unparryable`)
   * - Respects blockInteraction (`normal`, `guard_break`, `chip_heavy`)
   * - Processes Ice Armor Shield absorption & Hàn Sương Long / Lôi Đế Long / Xích Viêm Long / Nham Thạch Long Passives!
   */
  _applyHit(attacker, defender, hit, nowSec) {
    if (defender.state === FIGHTER_STATES.KO) return;
    if (defender.invulnTimer > 0) return;

    // Nham Thạch Long S4 — Vạn Thạch Bức Tường: blocks ALL incoming attacks from other dragons/monsters!
    const blockingWall = this._hasActiveWallBlocking(attacker, defender);
    if (blockingWall) {
      this.vfx.spawnTypedParticles(blockingWall.x, ARENA.GROUND_Y - 110, 'rock', '#ffb845', 14);
      this.vfx.spawnShockRing(blockingWall.x, ARENA.GROUND_Y - 110, '#ffb845', 85, 0.22);
      this.vfx.addFloatingText(blockingWall.x, ARENA.GROUND_Y - 215, 'TƯỜNG ĐÁ CHẶN ĐÒN!', '#ffb845', 15);
      if (this.onEvent) this.onEvent('GUARD');
      return;
    }

    const dir = defender.x >= attacker.x ? 1 : -1;
    const parryRule = hit.skill.parryInteraction || PARRY_RULES.PARRYABLE;
    const blockRule = hit.skill.blockInteraction || BLOCK_RULES.NORMAL;

    // 1. PERFECT PARRY (0.25s guard window — works on S1, Basic, AND deflect_only S2/S3!)
    const inParryWindow = defender.isGuarding && (nowSec - defender.guardStartTime <= 0.25);
    if (inParryWindow && parryRule !== PARRY_RULES.UNPARRYABLE) {
      defender.mana = Math.min(MANA.MAX, defender.mana + MANA.ON_PERFECT_PARRY);
      if (parryRule === PARRY_RULES.PARRYABLE) {
        attacker.applyStun(0.60);
      }
      this.gameLoop.triggerHitStop(0.08);
      this.vfx.flash('#ffffff', 0.42);
      this.vfx.spawnShockRing(defender.x + defender.facing * 24, defender.y - 82, '#ffffff', 95, 0.28);
      this.vfx.spawnTypedParticles(defender.x + defender.facing * 24, defender.y - 82, 'spark', '#ffffff', 20);
      this.vfx.addFloatingText(defender.x, defender.y - 165, `PERFECT PARRY! +${MANA.ON_PERFECT_PARRY}MP`, '#ffffff', 20);
      if (this.onEvent) this.onEvent('PARRY', null, { defender });

      // Hàn Sương Long Passive — Sương Giáp Phản Chấn: also grants Ice Armor on Perfect Parry!
      if (defender.dragon.id === 'ice_dragon' && defender.icePassiveCd <= 0) {
        defender.icePassiveCd = 2.6;
        defender.iceShieldHp = 60;
        defender.iceShieldTimer = 3.2;
        this.vfx.addFloatingText(defender.x, defender.y - 185, 'SƯƠNG GIÁP +60!', '#7aeaff', 15);
      }

      // Lôi Đế Long Passive — Lôi Phẫn: counter-lightning 55 dmg (once per parry)!
      if (defender.dragon.id === 'bolt_dragon') {
        this.vfx.spawnDashStreak(defender.x, defender.y - 85, attacker.x, attacker.y - 85, '#c46bff');
        this._applyHit(defender, attacker, {
          dmg: 65,
          skill: {
            id: 'bolt_passive_counter',
            element: 'BOLT',
            targeting: 'auto_target',
            blockInteraction: BLOCK_RULES.NORMAL,
            parryInteraction: PARRY_RULES.UNPARRYABLE,
            statusEffect: { type: 'shock', duration: 1.0, value: 1 },
          },
          element: 'BOLT',
          isBasic: false,
          isFinalHit: true,
          applyStatus: true,
          knockback: 220,
        }, nowSec);
      }
      return;
    }

    // 2. NORMAL BLOCK / GUARD INTERACTION (Applies to Basic, S1, S2, S3, and S4!)
    if (defender.isGuarding) {
      if (blockRule === BLOCK_RULES.GUARD_BREAK) {
        defender.isGuarding = false;
        defender.applyStun(0.45);
        this.vfx.addFloatingText(defender.x, defender.y - 175, 'PHÁ GIÁP!', '#ff6644', 19);
        if (this.onEvent) this.onEvent('GUARD_BREAK', null, { attacker, defender });
        // Guard break still lets reduced break damage through below (80%)
        hit.dmg = Math.round(hit.dmg * 0.80);
      } else {
        const mult = blockRule === BLOCK_RULES.CHIP_HEAVY ? 0.42 : 0.30;
        const reduced = Math.max(1, Math.round(hit.dmg * mult));
        this._dealDamageWithShield(defender, reduced);
        defender.mana = Math.min(MANA.MAX, defender.mana + (hit.isFinalHit ? MANA.ON_GUARD : 3));
        if (hit.isBasic) attacker.mana = Math.min(MANA.MAX, attacker.mana + MANA.ON_BASIC_BLOCKED);

        // Hàn Sương Long Passive — Sương Giáp Phản Chấn: Frost backlash + 60 HP Ice Armor!
        if (defender.dragon.id === 'ice_dragon' && defender.icePassiveCd <= 0) {
          defender.icePassiveCd = 2.6;
          defender.iceShieldHp = 60;
          defender.iceShieldTimer = 3.2;
          for (let i = 0; i < 4; i++) {
            if (attacker.cooldowns[i] > 0) attacker.cooldowns[i] += 1.0;
          }
          attacker.slowTimer = Math.min(2.5, Math.max(attacker.slowTimer, 1.2));
          this.vfx.spawnShockRing(defender.x, defender.y - 82, '#7aeaff', 105, 0.3);
          this.vfx.spawnTypedParticles(defender.x, defender.y - 82, 'crystal', '#8cf0ff', 14);
          this.vfx.addFloatingText(defender.x, defender.y - 175, 'SƯƠNG GIÁP +60!', '#7aeaff', 15);
        }

        this.vfx.spawnTypedParticles(defender.x + defender.facing * 24, defender.y - 82, 'spark', '#aaddff', 8);
        this.vfx.addFloatingText(defender.x, defender.y - 148, `CHẶN -${reduced}`, '#cce6ff', 13);
        if (this.onEvent) this.onEvent('GUARD', null, { defender });
        return;
      }
    }

    // 3. DAMAGE CALCULATION (Fair: No hard elemental rock-paper-scissors!)
    const mods = computeElementalModifiers(hit.isAdapted);
    let finalDmg = Math.max(1, Math.round(hit.dmg * mods.mult));
    if (defender.stoneArmorTimer > 0) {
      finalDmg = Math.max(1, Math.round(finalDmg * 0.55)); // Nham Thạch Hộ Thể: -45% dmg taken
      this.vfx.spawnTypedParticles(defender.x, defender.y - 84, 'rock', '#ff9933', 6);
    }

    if (hit.isAdapted && hit.isFinalHit) {
      this.vfx.addFloatingText(defender.x, defender.y - 180, 'NHỜN CHIÊU -20%', '#bbbbbb', 14);
    }

    const absorbed = this._dealDamageWithShield(defender, finalDmg);
    defender.hitFlashTimer = 0.12;
    defender.hitJitterTimer = 0.12;

    // Spawn persistent battlefield ground decal on heavy/final skill impacts!
    if (!hit.isBasic && hit.isFinalHit) {
      const decalMap = { FIRE: 'lava', EARTH: 'lava', ICE: 'frost', BOLT: 'bolt', WIND: 'wind' };
      const dType = decalMap[hit.element] || 'lava';
      this.vfx.spawnGroundDecal(defender.x, dType, hit.isUltimate ? 210 : 125, hit.isUltimate ? 3.4 : 2.4);
    }

    // 4. STATUS EFFECTS & PASSIVES
    if (hit.applyStatus && hit.skill.statusEffect) {
      applyStatusEffect(hit.skill.statusEffect, defender, this.vfx);
    }

    if (hit.isBasic) {
      attacker.mana = Math.min(MANA.MAX, attacker.mana + (hit.skill.hits > 1 ? Math.round(MANA.ON_BASIC_HIT / hit.skill.hits) : MANA.ON_BASIC_HIT));

      // Nham Thạch Long S2 Combo: Đánh thường trúng địch đang bị nhốt trong Vòm Đất (3s) -> Phá vòm, Hất Tung + Choáng!
      if (attacker.dragon.id === 'earth_dragon' && defender.earthDomeTimer > 0) {
        defender.earthDomeTimer = 0;
        defender.grounded = false;
        defender.vy = -560;
        defender.applyExactStun(1.2);
        this.vfx.spawnTypedParticles(defender.x, defender.y - 75, 'rock', '#ffb845', 26);
        this.vfx.spawnShockRing(defender.x, defender.y - 75, '#ffb845', 135, 0.30);
        this.vfx.addFloatingText(defender.x, defender.y - 175, 'PHÁ VÒM HẤT TUNG + CHOÁNG!', '#ffe066', 17);
        this.vfx.shake(11, 0.26);
      }

      // Xích Viêm Long Passive — Hỏa Ấn: Every 3rd basic hit triggers a fire explosion!
      if (attacker.dragon.id === 'fire_dragon') {
        attacker.fireMarkStacks = (attacker.fireMarkStacks || 0) + 1;
        if (attacker.fireMarkStacks >= 3) {
          attacker.fireMarkStacks = 0;
          this._dealDamageWithShield(defender, 32);
          this.vfx.spawnShockRing(defender.x, defender.y - 84, '#ff6a26', 92, 0.28);
          this.vfx.spawnTypedParticles(defender.x, defender.y - 84, 'ember', '#ff7722', 20);
          applyStatusEffect({ type: 'burn', duration: 2.4, value: 16 }, defender, this.vfx);
          this.vfx.addFloatingText(defender.x, defender.y - 165, 'HỎA ẤN NỔ! -32', '#ff6a26', 16);
        }
      }
    }

    // 5. KNOCKBACK, HYPER-ARMOR & KO CHECK
    // Nham Thạch Long Passive — Bất Động Sơn: Hyper-Armor during S4 Startup & Active Cast + Poise during S2 Stone Armor!
    const hasHyperArmor =
      defender.stoneArmorTimer > 0 ||
      (defender.dragon.id === 'earth_dragon' &&
        defender.activeSkill &&
        defender.activeSkill.isUltimate &&
        (defender.state === FIGHTER_STATES.SKILL_CHARGE || defender.state === FIGHTER_STATES.SKILL_CAST));

    if (defender.hp <= 0) {
      defender._enterState(FIGHTER_STATES.KO, 0);
      this.gameLoop.triggerHitStop(0.095);
      this.vfx.shake(15, 0.38);
      if (this.onEvent) this.onEvent('KO');
    } else if (!hasHyperArmor) {
      defender.vx = dir * (hit.knockback || 140);
      if (hit.launchVy && defender.ccImmunityTimer <= 0) {
        defender.vy = hit.launchVy;
        defender.grounded = false;
      }
      if (defender.state !== FIGHTER_STATES.STUN && hit.isFinalHit) {
        defender._enterState(FIGHTER_STATES.HIT, 0.20);
      }
    }

    // Wall-Splat check (respects CC immunity!)
    const halfW = HURTBOX.WIDTH * 0.5;
    if (
      hit.isFinalHit &&
      hit.knockback >= 380 &&
      (defender.x <= ARENA.LEFT_WALL + halfW + 18 || defender.x >= ARENA.RIGHT_WALL - halfW - 18)
    ) {
      defender.applyStun(0.42);
      this.vfx.addFloatingText(defender.x, defender.y - 140, 'WALL SPLAT!', '#ff9944', 16);
      this.vfx.shake(8, 0.18);
    }

    // 6. IMPACT FEEDBACK
    const color = getElementColor(hit.element);
    const label = absorbed > 0 ? `-${finalDmg} (GIÁP)` : `-${finalDmg}`;
    this.vfx.addFloatingText(defender.x + (Math.random() - 0.5) * 24, defender.y - 118, label, color, hit.isUltimate && hit.isFinalHit ? 25 : 16);
    this.gameLoop.triggerHitStop(hit.isUltimate && hit.isFinalHit ? 0.085 : (hit.isBasic ? 0.03 : 0.042));
    this.vfx.shake(hit.isUltimate && hit.isFinalHit ? 11 : (hit.isBasic ? 3 : 5.5), 0.14);
    if (this.onEvent) this.onEvent(hit.isFinalHit && !hit.isBasic ? 'HIT_HEAVY' : 'HIT_LIGHT', null, { attacker, defender, dmg: finalDmg });
  }

  _dealDamageWithShield(defender, dmg) {
    let remaining = dmg;
    let absorbed = 0;
    if (defender.iceShieldHp > 0) {
      absorbed = Math.min(defender.iceShieldHp, remaining);
      defender.iceShieldHp -= absorbed;
      remaining -= absorbed;
      if (defender.iceShieldHp <= 0) defender.iceShieldTimer = 0;
    }
    defender.hp = Math.max(0, defender.hp - remaining);
    return absorbed;
  }

  render(ctx) {
    this._renderArenaZones(ctx);
    for (const fx of this.effects) {
      fx.render(ctx);
    }
  }

  _renderArenaZones(ctx) {
    const gy = ARENA.GROUND_Y;
    const left = ARENA.LEFT_WALL - 20;
    const width = ARENA.RIGHT_WALL - ARENA.LEFT_WALL + 40;

    for (const z of this.arenaZones) {
      const fade = z.timer < 0.5 ? Math.max(0, z.timer / 0.5) : Math.min(1, z.age / 0.22);
      ctx.save();
      ctx.globalAlpha = fade;

      if (z.type === 'FIRE_FLOOR') {
        // Organic molten volcanic floor: dark scorched crust, jagged glowing magma veins, animated flame tongues & embers
        const riseP = Math.min(1, z.age / 0.25);
        const t = z.age;

        // 1. Soft upward ambient heat haze (fades cleanly at left/right edges, zero boxy borders)
        const haze = ctx.createLinearGradient(0, gy - 68, 0, gy + 16);
        haze.addColorStop(0, 'rgba(255, 50, 0, 0)');
        haze.addColorStop(0.55, 'rgba(220, 40, 0, 0.22)');
        haze.addColorStop(1, 'rgba(255, 110, 15, 0.55)');
        ctx.fillStyle = haze;
        ctx.fillRect(left, gy - 68, width, 84);

        // 2. Jagged scorched obsidian crust strip with uneven volcanic silhouette
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(left, gy + 18);
        const crustSteps = 44;
        for (let i = 0; i <= crustSteps; i++) {
          const px = left + (width * i) / crustSteps;
          const bump = Math.sin(i * 2.3) * 4 + Math.cos(i * 5.1) * 2.5;
          ctx.lineTo(px, gy - 4 + bump);
        }
        ctx.lineTo(left + width, gy + 18);
        ctx.closePath();
        const crustG = ctx.createLinearGradient(0, gy - 8, 0, gy + 18);
        crustG.addColorStop(0, 'rgba(42, 10, 4, 0.92)');
        crustG.addColorStop(0.55, 'rgba(135, 22, 4, 0.94)');
        crustG.addColorStop(1, 'rgba(255, 115, 18, 0.95)');
        ctx.fillStyle = crustG;
        ctx.fill();

        // 3. Organic pulsing magma veins & molten cracks across the dark crust
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const pulse = 0.78 + Math.sin(t * 7.5) * 0.22;
        for (let v = 0; v < 14; v++) {
          const vx = left + 28 + v * ((width - 56) / 13);
          const vLen = 34 + ((v * 19) % 38);
          const vy = gy + 3 + Math.sin(v * 3.1) * 5;
          // Outer crimson-orange molten glow
          ctx.strokeStyle = `rgba(255, 72, 10, ${0.85 * pulse})`;
          ctx.lineWidth = 5.5;
          ctx.beginPath();
          ctx.moveTo(vx - vLen * 0.5, vy + 3);
          ctx.lineTo(vx - vLen * 0.14, vy - 2);
          ctx.lineTo(vx + vLen * 0.18, vy + 4);
          ctx.lineTo(vx + vLen * 0.5, vy - 1);
          ctx.stroke();
          // Hot yellow-gold lava core
          ctx.strokeStyle = `rgba(255, 215, 85, ${0.90 * pulse})`;
          ctx.lineWidth = 2.0;
          ctx.stroke();
        }
        ctx.restore();

        // 4. 34 organic swaying flame tongues rising along the scorched floor
        ctx.save();
        const flameCount = 34;
        const fStep = width / flameCount;
        for (let i = 0; i < flameCount; i++) {
          const fx = left + (i + 0.5) * fStep + Math.sin(i * 3.7) * 8;
          const phase = t * (6.5 + (i % 4) * 1.4) + i * 1.7;
          const fh = (22 + ((i * 17) % 28) + Math.sin(phase) * 9) * riseP;
          const fw = 10 + ((i * 7) % 8);
          const sway = Math.sin(phase * 0.8) * 7;
          const baseY = gy + 6;

          // Outer deep-red / orange flame body
          ctx.beginPath();
          ctx.moveTo(fx - fw, baseY);
          ctx.quadraticCurveTo(fx - fw * 0.75 + sway * 0.4, baseY - fh * 0.55, fx + sway, baseY - fh);
          ctx.quadraticCurveTo(fx + fw * 0.75 + sway * 0.4, baseY - fh * 0.55, fx + fw, baseY);
          ctx.closePath();
          const fg = ctx.createLinearGradient(fx, baseY, fx + sway, baseY - fh);
          fg.addColorStop(0, 'rgba(210, 28, 4, 0.92)');
          fg.addColorStop(0.55, 'rgba(255, 112, 16, 0.85)');
          fg.addColorStop(1, 'rgba(255, 200, 40, 0.15)');
          ctx.fillStyle = fg;
          ctx.fill();

          // Inner bright golden tongue
          const ih = fh * 0.56;
          const iw = fw * 0.48;
          ctx.beginPath();
          ctx.moveTo(fx - iw, baseY);
          ctx.quadraticCurveTo(fx - iw * 0.6 + sway * 0.25, baseY - ih * 0.6, fx + sway * 0.5, baseY - ih);
          ctx.quadraticCurveTo(fx + iw * 0.6 + sway * 0.25, baseY - ih * 0.6, fx + iw, baseY);
          ctx.closePath();
          ctx.fillStyle = 'rgba(255, 232, 125, 0.82)';
          ctx.fill();
        }

        // 5. Rising glowing embers & molten sparks
        for (let e = 0; e < 22; e++) {
          const ep = (t * (0.55 + (e % 3) * 0.2) + e * 0.19) % 1;
          const ex = left + ((e * 73 + Math.sin(t * 3 + e) * 18) % width + width) % width;
          const ey = gy + 2 - ep * 62;
          ctx.globalAlpha = fade * Math.sin(ep * Math.PI) * 0.9;
          ctx.fillStyle = e % 2 === 0 ? '#ffd866' : '#ff6a22';
          ctx.beginPath();
          ctx.arc(ex, ey, 1.8 + (e % 3) * 0.7, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      } else if (z.type === 'ICE_FLOOR') {
        // Frozen spiky floor: bold, crisp deep-cyan & white ice spikes (source-over blending, 2.5x denser!)
        const shardSpr = VFX_SPRITES.ice_basic;
        const spireSpr = VFX_SPRITES.ice_s2;
        const riseP = Math.min(1, z.age / 0.22);

        const frostG = ctx.createLinearGradient(0, gy - 26, 0, gy + 14);
        frostG.addColorStop(0, 'rgba(10, 120, 195, 0)');
        frostG.addColorStop(0.55, 'rgba(30, 165, 230, 0.58)');
        frostG.addColorStop(1, 'rgba(135, 225, 255, 0.88)');
        ctx.fillStyle = frostG;
        ctx.fillRect(left, gy - 26, width, 40);

        // Dense 85 sharp upward-pointing ice shards (2.5x more spikes, crisp & opaque!)
        if (isSpriteReady(shardSpr)) {
          const count = 85;
          const step = width / count;
          ctx.save();
          ctx.shadowColor = '#0088cc';
          ctx.shadowBlur = 8;
          for (let i = 0; i < count; i++) {
            const sx = left + (i + 0.5) * step + Math.sin(i * 4.3) * 5;
            const len = (44 + ((i * 23) % 58)) * riseP;
            const thick = 22 + ((i * 13) % 14);
            const tilt = Math.sin(i * 2.7) * 0.30;
            ctx.save();
            ctx.translate(sx, gy + 8);
            ctx.rotate(-Math.PI * 0.5 + tilt);
            ctx.drawImage(shardSpr, -len * 0.10, -thick * 0.5, len, thick);
            ctx.restore();
          }
          ctx.restore();
        }

        // 15 bold jagged ice crystal clusters anchored along the floor
        if (isSpriteReady(spireSpr)) {
          ctx.save();
          ctx.shadowColor = '#0077b6';
          ctx.shadowBlur = 10;
          for (let k = 0; k < 15; k++) {
            const cx = left + 35 + k * ((width - 70) / 14);
            const ch = (58 + (k % 3) * 20) * riseP;
            const cw = 76 + (k % 2) * 22;
            ctx.drawImage(spireSpr, cx - cw * 0.5, gy - ch + 8, cw, ch);
          }
          ctx.restore();
        }

        // Bold freezing wind streaks in upper/mid air
        ctx.save();
        ctx.lineCap = 'round';
        for (let k = 0; k < 8; k++) {
          const wx = left + ((k * 185 + z.age * 300) % (width - 100));
          const wy = 120 + (k % 4) * 85 + Math.sin(z.age * 4.5 + k) * 18;
          ctx.strokeStyle = k % 2 === 0 ? 'rgba(65, 205, 255, 0.72)' : 'rgba(215, 248, 255, 0.65)';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.quadraticCurveTo(wx + 50, wy + 26, wx + 102, wy + 4);
          ctx.stroke();
        }
        ctx.restore();
      } else if (z.type === 'BOLT_SEAL') {
        // Full-arena glowing purple thunder seal + 3 progressive vertical sky-to-ground lightning strikes!
        const boltSpr = VFX_SPRITES.bolt_s4;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        // Arena floor thunder seal aura
        const sealG = ctx.createLinearGradient(0, gy - 18, 0, gy + 8);
        sealG.addColorStop(0, 'rgba(185, 85, 255, 0)');
        sealG.addColorStop(1, 'rgba(205, 110, 255, 0.65)');
        ctx.fillStyle = sealG;
        ctx.fillRect(left, gy - 18, width, 24);

        if (isSpriteReady(boltSpr)) {
          // Persistent top sky seal above arena center & caster
          const nw = boltSpr.naturalWidth;
          const nh = boltSpr.naturalHeight;
          ctx.drawImage(boltSpr, 0, 0, nw, nh * 0.24, CANVAS_WIDTH * 0.5 - 240, 44, 480, 74);

          // Active 1-second-interval vertical sky-to-ground strike (unrolls progressively top->bottom!)
          if (z.flashStrikeTimer > 0) {
            const elapsedStrike = 0.32 - z.flashStrikeTimer;
            const dropProg = Math.min(1, elapsedStrike / 0.11);
            const strikeAlpha = z.flashStrikeTimer / 0.32;
            ctx.globalAlpha *= strikeAlpha;
            for (const offset of [-260, 0, 260]) {
              const sx = Math.max(left + 60, Math.min(left + width - 60, z.strikeX + offset));
              const fullH = gy - 46;
              const visH = fullH * dropProg;
              ctx.drawImage(boltSpr, 0, 0, nw, nh * dropProg, sx - 135, 52, 270, visH);
            }
          }
        }
        ctx.restore();
      } else if (z.type === 'EARTH_WALL') {
        // Towering fortified stone wall rising progressively from the ground!
        const wallSpr = VFX_SPRITES.earth_s4;
        if (isSpriteReady(wallSpr)) {
          const riseProg = Math.min(1, z.age / 0.24);
          const w = 175;
          const h = 255;
          const visH = h * riseProg;
          const nw = wallSpr.naturalWidth;
          const nh = wallSpr.naturalHeight;
          ctx.save();
          ctx.shadowColor = '#ff8822';
          ctx.shadowBlur = 18;
          ctx.drawImage(wallSpr, 0, 0, nw, nh * riseProg, z.x - w * 0.5, gy - visH + 8, w, visH);
          ctx.restore();
        }
      }

      ctx.restore();
    }
  }
}

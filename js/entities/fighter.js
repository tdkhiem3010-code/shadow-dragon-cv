import { ARENA, HURTBOX, MANA } from '../config/constants.js';

export const FIGHTER_STATES = {
  IDLE: 'IDLE',
  WALK: 'WALK',
  JUMP: 'JUMP',
  FLY: 'FLY',
  GUARD: 'GUARD',
  ATTACK_1: 'ATTACK_1',
  ATTACK_2: 'ATTACK_2',
  ATTACK_3: 'ATTACK_3',
  SKILL_CHARGE: 'SKILL_CHARGE',
  SKILL_CAST: 'SKILL_CAST',
  HIT: 'HIT',
  STUN: 'STUN',
  KO: 'KO',
};

export class Fighter {
  constructor(playerId, dragonConfig, startX) {
    this.playerId = playerId;
    this.setDragon(dragonConfig);
    this.resetForRound(startX);
  }

  setDragon(dragonConfig) {
    this.dragon = dragonConfig;
    this.maxHp = dragonConfig.hp;
    this.baseSpeed = dragonConfig.speed;
  }

  resetForRound(startX) {
    this.x = startX;
    this.y = ARENA.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = this.playerId === 'P1' ? 1 : -1;
    this.grounded = true;
    this.isFlying = false;

    this.hp = this.maxHp;
    this.whiteHp = this.maxHp;
    this.mana = MANA.START;
    this.cooldowns = [0, 0, 0, 0];

    this.state = FIGHTER_STATES.IDLE;
    this.stateTime = 0;
    this.stateDuration = 0;
    this.animTime = Math.random() * 5;

    this.jumpCooldown = 0;
    this.comboStep = 0;
    this.comboWindow = 0;
    this.meleeHitRegistered = false;
    this.basicSpawned = false;
    this.activeSkill = null;
    this.debounceProgress = 0;
    this.basicArmed = true;
    this.inputSource = 'KEYBOARD';
    this.hitFlashTimer = 0;
    this.hitJitterTimer = 0;

    this.guardStartTime = -10;
    this.isGuarding = false;

    this.lastSkillSlot = null;
    this.slowTimer = 0;
    this.rootTimer = 0;
    this.shockTimer = 0;
    this.vulnTimer = 0;
    this.speedBuffTimer = 0;
    this.burnTimer = 0;
    this.burnDps = 0;
    this.invulnTimer = 0;
    this.ccImmunityTimer = 0;

    // Dragon Passives & Buffs
    this.fireMarkStacks = 0;   // Xích Viêm Long: Hỏa Ấn (3 stacks -> explosion)
    this.iceShieldHp = 0;      // Hàn Sương Long: Sương Giáp Phản Chấn
    this.iceShieldTimer = 0;
    this.icePassiveCd = 0;
    this.stoneArmorTimer = 0;
    this.freezeTimer = 0;      // Hàn Sương Long S3: Đóng băng 2s
    this.freezeAge = 0;
    this.earthDomeTimer = 0;   // Nham Thạch Long S2: Vòm đất nhốt 3s
    this.earthDomeAge = 0;
    this.hiddenTimer = 0;      // Ẩn hình rồng khi chỉ hiện hiệu ứng lướt/cào (Bolt S3, Wind S2)
    this.boltOverdriveTimer = 0; // Lôi Đế Long S4: Hồi mana nhanh + tung/thu chiêu nhanh
    this.basicReturnX = null;  // Lôi Đế Long đánh thường: lao vào rồi giật về chỗ cũ
    this.basicReturnTimer = 0;
    this.castMotion = null;    // Body choreography state during skill cast
  }

  get hurtbox() {
    return {
      x: this.x - HURTBOX.WIDTH * 0.5,
      y: this.y - HURTBOX.HEIGHT,
      w: HURTBOX.WIDTH,
      h: HURTBOX.HEIGHT,
      cx: this.x,
      cy: this.y - HURTBOX.HEIGHT * 0.5,
    };
  }

  applyStun(duration) {
    if (this.state === FIGHTER_STATES.KO || this.invulnTimer > 0) return;
    if (this.ccImmunityTimer > 0) return;
    const capped = Math.min(0.65, duration);
    this.isGuarding = false;
    this.isFlying = false;
    this.activeSkill = null;
    this.ccImmunityTimer = capped + 1.4;
    this._enterState(FIGHTER_STATES.STUN, capped);
  }

  applyExactStun(duration) {
    if (this.state === FIGHTER_STATES.KO || this.invulnTimer > 0) return;
    this.isGuarding = false;
    this.isFlying = false;
    this.activeSkill = null;
    this.vx = 0;
    this.ccImmunityTimer = duration + 0.8;
    this._enterState(FIGHTER_STATES.STUN, duration);
  }

  applyFreeze(duration) {
    if (this.state === FIGHTER_STATES.KO || this.invulnTimer > 0) return;
    this.freezeTimer = Math.max(this.freezeTimer, duration);
    this.freezeAge = 0;
    this.isGuarding = false;
    this.isFlying = false;
    this.activeSkill = null;
    this.vx = 0;
    this._enterState(FIGHTER_STATES.STUN, duration);
  }

  interruptSkill() {
    if (this.state === FIGHTER_STATES.SKILL_CHARGE || this.state === FIGHTER_STATES.SKILL_CAST) {
      this.activeSkill = null;
      this.castMotion = null;
      this.hiddenTimer = 0;
      this._enterState(FIGHTER_STATES.HIT, 0.22);
    }
  }

  update(inp, opponent, dt, nowSec, combatSystem = null) {
    this.animTime += dt;
    const isActionState =
      this.state === FIGHTER_STATES.ATTACK_1 ||
      this.state === FIGHTER_STATES.ATTACK_2 ||
      this.state === FIGHTER_STATES.ATTACK_3 ||
      this.state === FIGHTER_STATES.SKILL_CHARGE ||
      this.state === FIGHTER_STATES.SKILL_CAST;
    const speedMult = (this.boltOverdriveTimer > 0 && isActionState) ? 1.55 : 1.0;
    this.stateTime += dt * speedMult;

    this.jumpCooldown = Math.max(0, this.jumpCooldown - dt);
    this.comboWindow = Math.max(0, this.comboWindow - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.hiddenTimer = Math.max(0, this.hiddenTimer - dt);
    this.boltOverdriveTimer = Math.max(0, this.boltOverdriveTimer - dt);
    this.hitFlashTimer = Math.max(0, this.hitFlashTimer - dt);
    this.hitJitterTimer = Math.max(0, this.hitJitterTimer - dt);
    this.slowTimer = Math.max(0, this.slowTimer - dt);
    this.rootTimer = Math.max(0, this.rootTimer - dt);
    this.shockTimer = Math.max(0, this.shockTimer - dt);
    this.vulnTimer = Math.max(0, this.vulnTimer - dt);
    this.speedBuffTimer = Math.max(0, this.speedBuffTimer - dt);
    this.ccImmunityTimer = Math.max(0, this.ccImmunityTimer - dt);
    this.icePassiveCd = Math.max(0, this.icePassiveCd - dt);

    if (this.freezeTimer > 0) {
      this.freezeAge += dt;
      this.freezeTimer = Math.max(0, this.freezeTimer - dt);
      if (this.freezeTimer <= 0 && combatSystem && combatSystem.vfx) {
        combatSystem.vfx.spawnTypedParticles(this.x, this.y - 86, 'crystal', '#8cf6ff', 20);
      }
    }
    if (this.earthDomeTimer > 0) {
      this.earthDomeAge += dt;
      this.earthDomeTimer = Math.max(0, this.earthDomeTimer - dt);
      if (this.earthDomeTimer <= 0 && combatSystem && combatSystem.vfx) {
        combatSystem.vfx.spawnTypedParticles(this.x, this.y - 60, 'rock', '#c48040', 14);
      }
    }
    if (this.basicReturnTimer > 0) {
      this.basicReturnTimer = Math.max(0, this.basicReturnTimer - dt);
      if (this.basicReturnTimer <= 0 && this.basicReturnX !== null) {
        const prevX = this.x;
        this.x = this.basicReturnX;
        this.vx = 0;
        this.basicReturnX = null;
        if (combatSystem && combatSystem.vfx) {
          combatSystem.vfx.spawnDashStreak(prevX, this.y - 84, this.x, this.y - 84, '#c46bff');
        }
      }
    }
    if (this.iceShieldTimer > 0) {
      this.iceShieldTimer = Math.max(0, this.iceShieldTimer - dt);
      if (this.iceShieldTimer <= 0) this.iceShieldHp = 0;
    }
    if (this.stoneArmorTimer > 0) {
      this.stoneArmorTimer = Math.max(0, this.stoneArmorTimer - dt);
      if (this.stoneArmorTimer <= 0 && combatSystem && combatSystem.vfx) {
        combatSystem.vfx.spawnTypedParticles(this.x, this.y - 86, 'rock', '#c48040', 14);
      }
    }

    this.debounceProgress = inp.debounceProgress || 0;
    this.basicArmed = inp.basicArmed !== false;
    this.inputSource = inp.source || 'KEYBOARD';

    for (let i = 0; i < 4; i++) {
      this.cooldowns[i] = Math.max(0, this.cooldowns[i] - dt);
    }
    if (this.state !== FIGHTER_STATES.KO) {
      const regenMult = this.boltOverdriveTimer > 0 ? 3.5 : 1.0;
      this.mana = Math.min(MANA.MAX, this.mana + MANA.PASSIVE_REGEN * regenMult * dt);
    }

    if (this.whiteHp > this.hp) {
      this.whiteHp = Math.max(this.hp, this.whiteHp - 260 * dt);
    }

    const isAttacking =
      this.state === FIGHTER_STATES.ATTACK_1 ||
      this.state === FIGHTER_STATES.ATTACK_2 ||
      this.state === FIGHTER_STATES.ATTACK_3;

    // Auto-face opponent ONLY when not locked in directional basic attack, cast, hit, or KO
    if (
      !isAttacking &&
      this.state !== FIGHTER_STATES.KO &&
      this.state !== FIGHTER_STATES.SKILL_CAST &&
      this.state !== FIGHTER_STATES.HIT
    ) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    // Finish timed states
    if (this.stateDuration > 0 && this.stateTime >= this.stateDuration) {
      if (this.state === FIGHTER_STATES.SKILL_CHARGE) {
        const castDur = this.activeSkill
          ? Math.max(0.45, Math.min(1.05, (this.activeSkill.active || 0.6) * 0.72 + (this.activeSkill.recovery || 0.2)))
          : 0.68;
        this._enterState(FIGHTER_STATES.SKILL_CAST, castDur);
        if (combatSystem) combatSystem.releaseChargedSkill(this, opponent);
      } else if (this.state !== FIGHTER_STATES.KO) {
        const nextSt = this.grounded
          ? FIGHTER_STATES.IDLE
          : (this.isFlying ? FIGHTER_STATES.FLY : FIGHTER_STATES.JUMP);
        this._enterState(nextSt, 0);
        this.activeSkill = null;
        this.castMotion = null;
      }
    }

    const canAct =
      this.freezeTimer <= 0 &&
      (this.state === FIGHTER_STATES.IDLE ||
       this.state === FIGHTER_STATES.WALK ||
       this.state === FIGHTER_STATES.JUMP ||
       this.state === FIGHTER_STATES.FLY ||
       this.state === FIGHTER_STATES.GUARD);

    // Allow instant basic-attack chaining even mid-attack so rapid `Nắm tay -> Trỏ ra` NEVER drops!
    const canBasicAttack = this.freezeTimer <= 0 && (canAct || isAttacking);

    if (canAct && inp.skillPressed >= 1 && inp.skillPressed <= 4) {
      const idx = inp.skillPressed - 1;
      if (combatSystem) {
        combatSystem.tryCastSkill(this, opponent, idx);
      }
    } else if (canBasicAttack && inp.attackPressed) {
      this._startBasicCombo(inp.attackDir, opponent, combatSystem);
    } else if (canAct) {
      if (inp.guard && this.grounded && !inp.flyActive && !inp.jumpZoneActive) {
        if (!this.isGuarding) this.guardStartTime = nowSec;
        this.isGuarding = true;
        if (this.state !== FIGHTER_STATES.GUARD) this._enterState(FIGHTER_STATES.GUARD, 0);
      } else {
        this.isGuarding = false;
        if (this.state === FIGHTER_STATES.GUARD) this._enterState(FIGHTER_STATES.IDLE, 0);
      }
    } else {
      this.isGuarding = false;
    }

    // Smooth, responsive horizontal movement (wrist moves -> character moves!)
    const canMove =
      canAct ||
      this.state === FIGHTER_STATES.ATTACK_1 ||
      this.state === FIGHTER_STATES.ATTACK_2 ||
      this.state === FIGHTER_STATES.ATTACK_3;

    if (canMove && this.rootTimer <= 0 && this.freezeTimer <= 0 && this.earthDomeTimer <= 0) {
      let speed = this.baseSpeed;
      if (this.slowTimer > 0) speed *= 0.6;
      if (this.speedBuffTimer > 0) speed *= 1.25;
      if (this.isGuarding) speed *= 0.45;
      if (this.isFlying) speed *= 1.15;

      if (inp.source === 'CV' && inp.targetX !== null && inp.targetX !== undefined) {
        const dx = inp.targetX - this.x;
        if (Math.abs(dx) > 2.5) {
          // Smooth proportional + capped velocity follow so wrist motion feels 1:1 & butter-smooth
          const desiredVx = dx * 9.5;
          const maxV = speed * 2.1;
          this.vx = Math.max(-maxV, Math.min(maxV, desiredVx));
          this.x += this.vx * dt;
        } else {
          this.vx = 0;
        }
      } else if (!isAttacking) {
        this.vx = inp.moveX * speed;
        this.x += this.vx * dt;
      } else {
        this.vx *= Math.pow(0.08, dt);
        this.x += this.vx * dt;
      }

      if (this.grounded && !this.isGuarding && !isAttacking && this.state !== FIGHTER_STATES.SKILL_CHARGE && this.state !== FIGHTER_STATES.SKILL_CAST) {
        if (Math.abs(this.vx) > 22) {
          if (this.state !== FIGHTER_STATES.WALK) this._enterState(FIGHTER_STATES.WALK, 0);
        } else if (this.state === FIGHTER_STATES.WALK) {
          this._enterState(FIGHTER_STATES.IDLE, 0);
        }
      }
    } else {
      if (this.state === FIGHTER_STATES.SKILL_CHARGE || this.state === FIGHTER_STATES.SKILL_CAST) {
        this._updateCastMotion(dt);
      } else {
        this.vx *= Math.pow(0.05, dt);
        this.x += this.vx * dt;
      }
    }

    // 3-Tier Vertical Control:
    // - 1/3 Trên (`inp.flyActive`): Continuous Flight!
    // - 1/3 Giữa (`inp.jumpZoneActive`): Agile Jump!
    // - 1/3 Dưới: Grounded!
    const canVertical =
      this.state !== FIGHTER_STATES.KO &&
      this.state !== FIGHTER_STATES.STUN &&
      this.state !== FIGHTER_STATES.HIT &&
      this.rootTimer <= 0 &&
      this.freezeTimer <= 0 &&
      this.earthDomeTimer <= 0;

    if (canVertical && inp.flyActive) {
      // TOP 1/3: FLY
      this.grounded = false;
      this.isFlying = true;
      this.isGuarding = false;

      if (inp.flyTargetY !== null && inp.flyTargetY !== undefined) {
        const dy = inp.flyTargetY - this.y;
        const maxStepY = ARENA.FLY_MAX_SPEED_Y * 1.2 * dt;
        const stepY = Math.sign(dy) * Math.min(Math.abs(dy), maxStepY);
        this.vy = stepY / Math.max(dt, 0.001);
        this.y += stepY;
      } else {
        this.vy = -540;
        this.y += this.vy * dt;
      }

      if (this.y < ARENA.CEILING_Y) {
        this.y = ARENA.CEILING_Y;
        this.vy = 0;
      }

      if (
        this.state === FIGHTER_STATES.IDLE ||
        this.state === FIGHTER_STATES.WALK ||
        this.state === FIGHTER_STATES.JUMP ||
        this.state === FIGHTER_STATES.GUARD
      ) {
        this._enterState(FIGHTER_STATES.FLY, 0);
      }
    } else {
      this.isFlying = false;

      // MIDDLE 1/3: JUMP (triggers immediately when entering middle 1/3 OR while holding hand in middle 1/3 on ground)
      const wantsJump = inp.jumpPressed || (inp.source === 'CV' && inp.jumpZoneActive);
      if (canVertical && wantsJump && this.grounded && this.jumpCooldown <= 0) {
        this.vy = ARENA.JUMP_VELOCITY;
        this.grounded = false;
        this.isGuarding = false;
        this.jumpCooldown = 0.14;
        if (!isAttacking && this.state !== FIGHTER_STATES.SKILL_CHARGE && this.state !== FIGHTER_STATES.SKILL_CAST) {
          this._enterState(FIGHTER_STATES.JUMP, 0);
        }
      }

      // Airborne physics
      if (!this.grounded) {
        if (this.state === FIGHTER_STATES.SKILL_CHARGE || this.state === FIGHTER_STATES.SKILL_CAST) {
          this.vy *= 0.72;
        } else {
          // Buoyant apex hangtime when hand is in Middle 1/3 Jump Zone!
          const gravMult = inp.jumpZoneActive && Math.abs(this.vy) < 320 ? 0.62 : 1.0;
          this.vy += ARENA.GRAVITY * gravMult * dt;
        }
        this.y += this.vy * dt;

        if (this.y < ARENA.CEILING_Y) {
          this.y = ARENA.CEILING_Y;
          if (this.vy < 0) this.vy = 0;
        }

        if (this.y >= ARENA.GROUND_Y) {
          this.y = ARENA.GROUND_Y;
          this.vy = 0;
          this.grounded = true;
          if (this.state === FIGHTER_STATES.JUMP || this.state === FIGHTER_STATES.FLY) {
            this._enterState(FIGHTER_STATES.IDLE, 0);
          }
        }
      }
    }

    // Wall clamping
    const halfW = HURTBOX.WIDTH * 0.5;
    if (this.x < ARENA.LEFT_WALL + halfW) this.x = ARENA.LEFT_WALL + halfW;
    if (this.x > ARENA.RIGHT_WALL - halfW) this.x = ARENA.RIGHT_WALL - halfW;
  }

  _startBasicCombo(attackDir, opponent, combatSystem) {
    this.meleeHitRegistered = false;
    this.basicSpawned = false;
    if (attackDir === 1 || attackDir === -1) {
      this.facing = attackDir;
    } else if (opponent) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    if (this.comboWindow > 0 && this.comboStep === 1) {
      this.comboStep = 2;
      this._enterState(FIGHTER_STATES.ATTACK_2, 0.38);
    } else if (this.comboWindow > 0 && this.comboStep === 2) {
      this.comboStep = 3;
      this._enterState(FIGHTER_STATES.ATTACK_3, 0.46);
    } else {
      this.comboStep = 1;
      this._enterState(FIGHTER_STATES.ATTACK_1, 0.36);
    }
    this.comboWindow = 1.6;

    // Movement feel tailored to each Dragon's unique basic attack style!
    const style = this.dragon.basicStyle;
    if (style === 'ice_basic') {
      this.vx = -this.facing * 45;
    } else if (style === 'wind_basic') {
      this.vx = this.facing * 90;
    } else if (style === 'bolt_basic') {
      this.vx = 0; // Handled by instant lightning dash + snap-back!
    } else if (style === 'earth_basic') {
      this.vx = this.facing * 135;
    } else {
      this.vx = this.facing * 175;
    }

    if (combatSystem) {
      combatSystem.triggerBasicAttack(this, opponent, this.comboStep);
    }
  }

  startCastMotion(kind, opponent, duration) {
    this.castMotion = {
      kind,
      timer: 0,
      duration: Math.max(0.2, duration || 0.55),
      startX: this.x,
      startY: this.y,
      targetX: opponent ? opponent.x : this.x + this.facing * 260,
      dir: this.facing,
    };
  }

  _updateCastMotion(dt) {
    const m = this.castMotion;
    if (!m) {
      this.vx *= Math.pow(0.05, dt);
      this.x += this.vx * dt;
      return;
    }
    m.timer += dt;
    const p = Math.min(1, m.timer / m.duration);
    const halfW = HURTBOX.WIDTH * 0.5;

    if (m.kind === 'aerial_slam') {
      // Bay vọt lên cao rồi giậm mạnh xuống mặt đất (Hàn Sương S4)
      if (this.state === FIGHTER_STATES.SKILL_CHARGE) {
        const liftY = ARENA.GROUND_Y - 190;
        this.y += (liftY - this.y) * Math.min(1, dt * 10);
        this.grounded = false;
        this.isFlying = true;
      } else {
        this.isFlying = false;
        this.y = Math.min(ARENA.GROUND_Y, this.y + 1350 * dt);
        this.grounded = this.y >= ARENA.GROUND_Y;
      }
    } else if (m.kind === 'teleport_side') {
      // Lôi Đế S2: Dịch chuyển tức thời đến ngay cạnh địch
      if (!m.teleported) {
        m.teleported = true;
        const dest = m.targetX - m.dir * 72;
        this.x = Math.max(ARENA.LEFT_WALL + halfW, Math.min(ARENA.RIGHT_WALL - halfW, dest));
      }
    } else if (m.kind === 'triple_flash_hide') {
      // Lôi Đế S3: Bất tử + Ẩn hình rồng khi lướt 3 lần, hết chiêu giật về chỗ cũ!
      this.invulnTimer = 0.14;
      if (p < 0.88) {
        this.hiddenTimer = 0.08;
      } else {
        this.hiddenTimer = 0;
        this.x = m.startX;
      }
    } else if (m.kind === 'wind_claw_hide') {
      // Thanh Phong S2: Lướt về phía trước cào địch (ẩn hình rồng lúc hóa vết cào gió)
      const destX = Math.max(ARENA.LEFT_WALL + halfW, Math.min(ARENA.RIGHT_WALL - halfW, m.targetX - m.dir * 68));
      if (p < 0.78) {
        this.hiddenTimer = 0.08;
        this.x = m.startX + (destX - m.startX) * Math.min(1, p / 0.75);
      } else {
        this.hiddenTimer = 0;
      }
    } else if (m.kind === 'orbit_tornado_hide') {
      // Thanh Phong S4: Bay tốc độ cao vòng quanh địch tạo lốc xoáy + Bất tử trong thời gian tung chiêu!
      this.invulnTimer = 0.16;
      if (this.state === FIGHTER_STATES.SKILL_CAST) {
        const ang = m.timer * 18;
        this.x = Math.max(ARENA.LEFT_WALL + halfW, Math.min(ARENA.RIGHT_WALL - halfW, m.targetX + Math.cos(ang) * 115));
        this.y = ARENA.GROUND_Y - 95 + Math.sin(ang * 0.7) * 45;
        this.grounded = false;
        this.isFlying = true;
      }
    } else if (m.kind === 'levitate_spread') {
      // Bay lên cao khạc chiêu diện rộng (Xích Viêm S4)
      const liftY = Math.max(ARENA.CEILING_Y + 55, ARENA.GROUND_Y - 175);
      this.y += (liftY - this.y) * Math.min(1, dt * 8);
      this.grounded = false;
      this.isFlying = true;
    } else if (m.kind === 'stomp_slam') {
      if (p < 0.35) {
        this.y = Math.min(ARENA.GROUND_Y, m.startY - Math.sin((p / 0.35) * Math.PI * 0.5) * 44);
        this.grounded = false;
      } else {
        this.y = Math.min(ARENA.GROUND_Y, this.y + 720 * dt);
        this.grounded = this.y >= ARENA.GROUND_Y;
      }
    }
  }

  _enterState(newState, duration) {
    this.state = newState;
    this.stateTime = 0;
    this.stateDuration = duration;
    if (newState === FIGHTER_STATES.HIT || newState === FIGHTER_STATES.STUN || newState === FIGHTER_STATES.KO) {
      this.castMotion = null;
    }
  }
}

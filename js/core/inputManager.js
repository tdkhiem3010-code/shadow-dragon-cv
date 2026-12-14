import { KEY_BINDINGS } from '../config/constants.js';

function createEmptyPlayerInput() {
  return {
    moveX: 0,
    targetX: null,
    jumpPressed: false,
    jumpZoneActive: false,
    flyActive: false,
    flyTargetY: null,
    guard: false,
    attackPressed: false,
    attackDir: null,
    basicArmed: true,
    skillPressed: 0,
    gestureName: 'OPEN_PALM',
    debounceProgress: 0,
    detected: false,
    source: 'KEYBOARD',
  };
}

/**
 * Unified input manager for P1 and P2.
 * Supports Keyboard Debug Mode (toggle 'K') and async CV HandTracker state.
 */
export class InputManager {
  constructor() {
    this.keyboardDebugMode = true;
    this.keysDown = new Set();
    this.keysJustPressed = new Set();
    this.jumpHoldTime = { P1: 0, P2: 0 };

    this.p1 = createEmptyPlayerInput();
    this.p2 = createEmptyPlayerInput();

    this._cvBuffer = { p1: null, p2: null };

    this.onModeChange = null;
    this.onTogglePip = null;
    this._bindEvents();
  }

  _bindEvents() {
    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;

      if (e.code === 'KeyK') {
        this.setKeyboardMode(!this.keyboardDebugMode);
        return;
      }

      if (e.code === 'KeyV') {
        if (this.onTogglePip) this.onTogglePip();
        return;
      }

      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }

      this.keysDown.add(e.code);
      this.keysJustPressed.add(e.code);
    });

    window.addEventListener('keyup', (e) => {
      this.keysDown.delete(e.code);
    });

    window.addEventListener('blur', () => {
      this.keysDown.clear();
      this.keysJustPressed.clear();
      this.jumpHoldTime.P1 = 0;
      this.jumpHoldTime.P2 = 0;
    });
  }

  setKeyboardMode(enabled) {
    this.keyboardDebugMode = enabled;
    if (this.onModeChange) this.onModeChange(this.keyboardDebugMode);
  }

  updateCVState(p1Cv, p2Cv) {
    this._mergeCV('p1', p1Cv);
    this._mergeCV('p2', p2Cv);
  }

  _mergeCV(key, incoming) {
    const prev = this._cvBuffer[key];
    if (!prev) {
      this._cvBuffer[key] = { ...incoming };
      return;
    }
    this._cvBuffer[key] = {
      ...incoming,
      jumpPressed: prev.jumpPressed || incoming.jumpPressed,
      attackPressed: prev.attackPressed || incoming.attackPressed,
      attackDir: incoming.attackPressed ? incoming.attackDir : prev.attackDir,
      skillPressed: incoming.skillPressed || prev.skillPressed,
    };
  }

  poll(dt = 0.016) {
    if (this.keyboardDebugMode) {
      this._pollKeyboardForPlayer(this.p1, KEY_BINDINGS.P1, 'P1', dt);
      this._pollKeyboardForPlayer(this.p2, KEY_BINDINGS.P2, 'P2', dt);
    } else {
      this._pollCVForPlayer(this.p1, 'p1');
      this._pollCVForPlayer(this.p2, 'p2');
    }

    this.keysJustPressed.clear();
  }

  _pollKeyboardForPlayer(state, map, id, dt) {
    const left = this.keysDown.has(map.left) ? 1 : 0;
    const right = this.keysDown.has(map.right) ? 1 : 0;

    state.moveX = right - left;
    state.targetX = null;
    state.jumpPressed = this.keysJustPressed.has(map.jump);

    if (this.keysDown.has(map.jump)) {
      this.jumpHoldTime[id] += dt;
    } else {
      this.jumpHoldTime[id] = 0;
    }
    state.jumpZoneActive = this.jumpHoldTime[id] > 0 && this.jumpHoldTime[id] <= 0.22;
    state.flyActive = this.jumpHoldTime[id] > 0.22;
    state.flyTargetY = null;

    state.guard = !state.flyActive && this.keysDown.has(map.guard);
    state.attackPressed = this.keysJustPressed.has(map.attack);
    state.attackDir = state.moveX !== 0 ? state.moveX : null;
    state.basicArmed = true;
    state.debounceProgress = 0;
    state.detected = true;

    let skill = 0;
    if (this.keysJustPressed.has(map.skill1)) skill = 1;
    else if (this.keysJustPressed.has(map.skill2)) skill = 2;
    else if (this.keysJustPressed.has(map.skill3)) skill = 3;
    else if (this.keysJustPressed.has(map.skill4)) skill = 4;
    state.skillPressed = skill;

    if (skill > 0) state.gestureName = `SKILL_${skill}`;
    else if (state.attackPressed) state.gestureName = 'POINT_INDEX';
    else if (state.guard) state.gestureName = 'GUARD';
    else if (state.flyActive) state.gestureName = 'FLY';
    else if (state.jumpPressed) state.gestureName = 'JUMP';
    else state.gestureName = 'OPEN_PALM';

    state.source = 'KEYBOARD';
  }

  _pollCVForPlayer(state, key) {
    const cv = this._cvBuffer[key];
    if (!cv || !cv.detected) {
      state.moveX = 0;
      state.targetX = null;
      state.jumpPressed = false;
      state.jumpZoneActive = false;
      state.flyActive = false;
      state.flyTargetY = null;
      state.guard = false;
      state.attackPressed = false;
      state.attackDir = null;
      state.basicArmed = true;
      state.skillPressed = 0;
      state.gestureName = 'NO_HAND';
      state.debounceProgress = 0;
      state.detected = false;
      state.source = 'CV';
      return;
    }

    state.moveX = cv.moveX || 0;
    state.targetX = cv.targetX;
    state.jumpPressed = cv.jumpPressed;
    state.jumpZoneActive = !!cv.jumpZoneActive;
    state.flyActive = !!cv.flyActive;
    state.flyTargetY = cv.flyTargetY ?? null;
    state.guard = cv.guard;
    state.attackPressed = cv.attackPressed;
    state.attackDir = cv.attackDir ?? null;
    state.basicArmed = cv.basicArmed !== false;
    state.skillPressed = cv.skillPressed;
    state.gestureName = cv.gestureName;
    state.debounceProgress = cv.debounceProgress || 0;
    state.detected = true;
    state.source = 'CV';

    cv.jumpPressed = false;
    cv.attackPressed = false;
    cv.attackDir = null;
    cv.skillPressed = 0;
  }
}

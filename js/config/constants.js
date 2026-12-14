export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

export const ARENA = {
  GROUND_Y: 600,
  CEILING_Y: 195,
  LEFT_WALL: 88,
  RIGHT_WALL: 1192,
  GRAVITY: 2050,
  JUMP_VELOCITY: -860,
  JUMP_COOLDOWN: 0.35,
  FLY_MAX_SPEED_Y: 680,
};

export const HURTBOX = {
  WIDTH: 64,
  HEIGHT: 120,
};

export const MANA = {
  MAX: 100,
  START: 35,
  PASSIVE_REGEN: 3.0,    // 1.5x passive regen
  ON_BASIC_HIT: 18,      // 1.5x
  ON_BASIC_BLOCKED: 6,   // 1.5x
  ON_GUARD: 9,           // 1.5x
  ON_PERFECT_PARRY: 38,  // 1.5x
};

export const ELEMENTS = {
  FIRE:  { id: 'FIRE',  name: 'Hỏa',  color: '#ff5226', glow: '#ff9040' },
  ICE:   { id: 'ICE',   name: 'Băng', color: '#45d4ff', glow: '#a8f0ff' },
  WIND:  { id: 'WIND',  name: 'Gió',  color: '#46e696', glow: '#a4ffd0' },
  EARTH: { id: 'EARTH', name: 'Đất',  color: '#d99a38', glow: '#ffd27a' },
  BOLT:  { id: 'BOLT',  name: 'Sét',  color: '#b45cff', glow: '#e0b0ff' },
};

// Vòng khắc ngũ nguyên tố: Hỏa -> Băng -> Gió -> Đất -> Sét -> Hỏa
export const ELEMENT_COUNTERS = {
  FIRE: 'ICE',
  ICE: 'WIND',
  WIND: 'EARTH',
  EARTH: 'BOLT',
  BOLT: 'FIRE',
};

export const KEY_BINDINGS = {
  P1: {
    left: 'KeyA',
    right: 'KeyD',
    jump: 'KeyW',
    guard: 'KeyS',
    attack: 'KeyF',
    skill1: 'Digit1',
    skill2: 'Digit2',
    skill3: 'Digit3',
    skill4: 'Digit4',
  },
  P2: {
    left: 'ArrowLeft',
    right: 'ArrowRight',
    jump: 'ArrowUp',
    guard: 'ArrowDown',
    attack: 'KeyL',
    skill1: 'Digit7',
    skill2: 'Digit8',
    skill3: 'Digit9',
    skill4: 'Digit0',
  },
};

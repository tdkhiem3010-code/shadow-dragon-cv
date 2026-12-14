import { SKILL_DB } from './skills.js';

export const ASSET_VER = 'v8_new_vfx';

export const DRAGONS = [
  {
    id: 'fire_dragon',
    name: 'Xích Viêm Long',
    title: 'Bạo Viêm Cổ Long',
    element: 'FIRE',
    sprite: `assets/dragons/fire_dragon.png?v=${ASSET_VER}`,
    flySprite: `assets/dragons/fire_dragon_fly.png?v=${ASSET_VER}`,
    attackSprite: `assets/dragons/fire_dragon_attack.png?v=${ASSET_VER}`,
    castSprite: `assets/dragons/fire_dragon_cast.png?v=${ASSET_VER}`,
    stanceCrop: [10, 7, 681, 501],
    castCrop: [9, 7, 842, 501],
    hp: 1020,
    speed: 435,
    scale: 1.0,
    eyeColor: '#ff5226',
    auraColor: 'rgba(255, 82, 38, 0.38)',
    basicStyle: 'fire_basic',
    basicDesc: 'Hỏa Trảo: Cào ra 3 vệt lửa sắc bén',
    passiveName: 'Hỏa Ấn',
    passiveDesc: 'Đánh thường trúng 3 lần tích đủ Hỏa Ấn gây nổ lửa phụ.',
    basic: SKILL_DB.fire_dragon.basic,
    skills: SKILL_DB.fire_dragon.skills,
  },
  {
    id: 'ice_dragon',
    name: 'Hàn Sương Long',
    title: 'Tuyệt Đối Hàn Long',
    element: 'ICE',
    sprite: `assets/dragons/ice_dragon.png?v=${ASSET_VER}`,
    flySprite: `assets/dragons/ice_dragon_fly.png?v=${ASSET_VER}`,
    attackSprite: `assets/dragons/ice_dragon_attack.png?v=${ASSET_VER}`,
    castSprite: `assets/dragons/ice_dragon_cast.png?v=${ASSET_VER}`,
    stanceCrop: [61, 7, 594, 501],
    castCrop: [10, 7, 667, 501],
    hp: 1040,
    speed: 415,
    scale: 1.02,
    eyeColor: '#45d4ff',
    auraColor: 'rgba(69, 212, 255, 0.36)',
    basicStyle: 'ice_basic',
    basicDesc: 'Băng Tiễn: Phi mảnh băng nhọn tầm xa làm chậm',
    passiveName: 'Sương Giáp Phản Chấn',
    passiveDesc: 'Đỡ đòn thành công tạo băng phản chấn & nhận Giáp Băng +60 HP.',
    basic: SKILL_DB.ice_dragon.basic,
    skills: SKILL_DB.ice_dragon.skills,
  },
  {
    id: 'bolt_dragon',
    name: 'Lôi Đế Long',
    title: 'Cửu Thiên Lôi Long',
    element: 'BOLT',
    sprite: `assets/dragons/bolt_dragon.png?v=${ASSET_VER}`,
    flySprite: `assets/dragons/bolt_dragon_fly.png?v=${ASSET_VER}`,
    attackSprite: `assets/dragons/bolt_dragon_attack.png?v=${ASSET_VER}`,
    castSprite: `assets/dragons/bolt_dragon_cast.png?v=${ASSET_VER}`,
    stanceCrop: [21, 7, 573, 501],
    castCrop: [7, 7, 747, 501],
    hp: 980,
    speed: 465,
    scale: 1.0,
    eyeColor: '#c46bff',
    auraColor: 'rgba(180, 92, 255, 0.40)',
    basicStyle: 'bolt_basic',
    basicDesc: 'Lôi Ảnh Kích: Hóa tia sét lao đánh rồi giật lùi về',
    passiveName: 'Lôi Phẫn',
    passiveDesc: 'Perfect Parry thành công tích điện giáng sét phản công.',
    basic: SKILL_DB.bolt_dragon.basic,
    skills: SKILL_DB.bolt_dragon.skills,
  },
  {
    id: 'wind_dragon',
    name: 'Thanh Phong Long',
    title: 'Thiên Phong Thần Long',
    element: 'WIND',
    sprite: `assets/dragons/wind_dragon.png?v=${ASSET_VER}`,
    flySprite: `assets/dragons/wind_dragon_fly.png?v=${ASSET_VER}`,
    attackSprite: `assets/dragons/wind_dragon_attack.png?v=${ASSET_VER}`,
    castSprite: `assets/dragons/wind_dragon_cast.png?v=${ASSET_VER}`,
    stanceCrop: [7, 7, 667, 501],
    castCrop: [9, 7, 713, 501],
    hp: 990,
    speed: 495,
    scale: 1.0,
    eyeColor: '#46e696',
    auraColor: 'rgba(70, 230, 150, 0.36)',
    basicStyle: 'wind_basic',
    basicDesc: 'Phong Vũ: Phi lông vũ gió sắc bén tầm xa',
    passiveName: 'Phong Thần',
    passiveDesc: 'Tốc độ di chuyển cơ bản cao nhất, bay lượn linh hoạt.',
    basic: SKILL_DB.wind_dragon.basic,
    skills: SKILL_DB.wind_dragon.skills,
  },
  {
    id: 'earth_dragon',
    name: 'Nham Thạch Long',
    title: 'Bất Động Sơn Long',
    element: 'EARTH',
    sprite: `assets/dragons/earth_dragon.png?v=${ASSET_VER}`,
    flySprite: `assets/dragons/earth_dragon_fly.png?v=${ASSET_VER}`,
    attackSprite: `assets/dragons/earth_dragon_attack.png?v=${ASSET_VER}`,
    castSprite: `assets/dragons/earth_dragon_cast.png?v=${ASSET_VER}`,
    stanceCrop: [9, 4, 670, 504],
    castCrop: [10, 7, 717, 501],
    hp: 1120,
    speed: 375,
    scale: 1.08,
    eyeColor: '#ffb845',
    auraColor: 'rgba(235, 130, 40, 0.40)',
    basicStyle: 'earth_basic',
    basicDesc: 'Nham Quyền: Cú đấm đá nặng gây rung chấn',
    passiveName: 'Bất Động Sơn',
    passiveDesc: 'Nhận Siêu Giáp (Hyper-Armor) miễn khống chế khi tung Tuyệt kỹ S4.',
    basic: SKILL_DB.earth_dragon.basic,
    skills: SKILL_DB.earth_dragon.skills,
  },
];

export const DRAGON_SPRITES = {};
export const DRAGON_FLY_SPRITES = {};
export const DRAGON_ATTACK_SPRITES = {};
export const DRAGON_CAST_SPRITES = {};
export const VFX_SPRITES = {};
export const MENU_NPC_SPRITES = {};

export function isSpriteReady(img) {
  return Boolean(img && img.complete && img.naturalWidth > 0);
}

const VFX_ASSET_MANIFEST = {
  // Legacy aliases mapped straight to brand-new Hero VFX sprites (zero old assets needed)
  fire_dragon_head: `assets/vfx_heroes/fire_s4.png?v=${ASSET_VER}`,
  fire_lotus: `assets/vfx_heroes/fire_s3.png?v=${ASSET_VER}`,
  fire_crescent: `assets/vfx_heroes/fire_s1.png?v=${ASSET_VER}`,
  ice_dragon_summon: `assets/vfx_heroes/ice_s4.png?v=${ASSET_VER}`,
  ice_crystal_spire: `assets/vfx_heroes/ice_s2.png?v=${ASSET_VER}`,
  ice_magic_circle: `assets/vfx_heroes/ice_s3.png?v=${ASSET_VER}`,
  bolt_magic_circle: `assets/vfx_heroes/bolt_s2.png?v=${ASSET_VER}`,
  wind_tornado: `assets/vfx_heroes/wind_s2.png?v=${ASSET_VER}`,
  wind_blade: `assets/vfx_heroes/wind_s1.png?v=${ASSET_VER}`,
  earth_titan: `assets/vfx_heroes/earth_s4.png?v=${ASSET_VER}`,
  earth_hand: `assets/vfx_heroes/earth_basic.png?v=${ASSET_VER}`,
  earth_coffin: `assets/vfx_heroes/earth_s3.png?v=${ASSET_VER}`,

  // Full 25 brand-new Hero VFX manifest
  fire_basic: `assets/vfx_heroes/fire_basic.png?v=${ASSET_VER}`,
  fire_s1: `assets/vfx_heroes/fire_s1.png?v=${ASSET_VER}`,
  fire_s2: `assets/vfx_heroes/fire_s2.png?v=${ASSET_VER}`,
  fire_s3: `assets/vfx_heroes/fire_s3.png?v=${ASSET_VER}`,
  fire_s4: `assets/vfx_heroes/fire_s4.png?v=${ASSET_VER}`,
  fire_s4_floor: `assets/vfx_heroes/fire_s4_floor.png?v=${ASSET_VER}`,
  ice_basic: `assets/vfx_heroes/ice_basic.png?v=${ASSET_VER}`,
  ice_s1: `assets/vfx_heroes/ice_s1.png?v=${ASSET_VER}`,
  ice_s2: `assets/vfx_heroes/ice_s2.png?v=${ASSET_VER}`,
  ice_s3: `assets/vfx_heroes/ice_s3.png?v=${ASSET_VER}`,
  ice_s4: `assets/vfx_heroes/ice_s4.png?v=${ASSET_VER}`,
  ice_s4_floor: `assets/vfx_heroes/ice_s4_floor.png?v=${ASSET_VER}`,
  bolt_basic: `assets/vfx_heroes/bolt_basic.png?v=${ASSET_VER}`,
  bolt_s1: `assets/vfx_heroes/bolt_s1.png?v=${ASSET_VER}`,
  bolt_s2: `assets/vfx_heroes/bolt_s2.png?v=${ASSET_VER}`,
  bolt_s3: `assets/vfx_heroes/bolt_s3.png?v=${ASSET_VER}`,
  bolt_s4: `assets/vfx_heroes/bolt_s4.png?v=${ASSET_VER}`,
  wind_basic: `assets/vfx_heroes/wind_basic.png?v=${ASSET_VER}`,
  wind_s1: `assets/vfx_heroes/wind_s1.png?v=${ASSET_VER}`,
  wind_s2: `assets/vfx_heroes/wind_s2.png?v=${ASSET_VER}`,
  wind_s3: `assets/vfx_heroes/wind_s3.png?v=${ASSET_VER}`,
  wind_s4: `assets/vfx_heroes/wind_s4.png?v=${ASSET_VER}`,
  earth_basic: `assets/vfx_heroes/earth_basic.png?v=${ASSET_VER}`,
  earth_s1: `assets/vfx_heroes/earth_s1.png?v=${ASSET_VER}`,
  earth_s2: `assets/vfx_heroes/earth_s2.png?v=${ASSET_VER}`,
  earth_s3: `assets/vfx_heroes/earth_s3.png?v=${ASSET_VER}`,
  earth_s4: `assets/vfx_heroes/earth_s4.png?v=${ASSET_VER}`,
};

const MENU_BOSS_MANIFEST = {
  c1_cerberus: `assets/npcs/c1_cerberus_cast.png?v=${ASSET_VER}`,
  c2_hydra: `assets/npcs/c2_hydra_cast.png?v=${ASSET_VER}`,
  c3_chaos_dragon: `assets/npcs/c3_chaos_dragon_cast.png?v=${ASSET_VER}`,
};

export function preloadDragonSprites() {
  for (const d of DRAGONS) {
    if (d.sprite) {
      const img = new Image();
      img.src = d.sprite;
      DRAGON_SPRITES[d.id] = img;
    }
    if (d.flySprite) {
      const flyImg = new Image();
      flyImg.src = d.flySprite;
      DRAGON_FLY_SPRITES[d.id] = flyImg;
    }
    if (d.attackSprite) {
      const atkImg = new Image();
      atkImg.src = d.attackSprite;
      DRAGON_ATTACK_SPRITES[d.id] = atkImg;
    }
    if (d.castSprite) {
      const castImg = new Image();
      castImg.src = d.castSprite;
      DRAGON_CAST_SPRITES[d.id] = castImg;
    }
  }
  for (const [key, src] of Object.entries(VFX_ASSET_MANIFEST)) {
    const img = new Image();
    img.src = src;
    VFX_SPRITES[key] = img;
  }
  for (const [key, src] of Object.entries(MENU_BOSS_MANIFEST)) {
    const img = new Image();
    img.src = src;
    MENU_NPC_SPRITES[key] = img;
  }
}

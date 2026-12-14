import { ASSET_VER, VFX_SPRITES } from './dragons.js';
import { SKILL_DB } from './skills.js';

export const CHAPTERS = [
  {
    id: 1,
    name: 'CHƯƠNG I · THUNG LŨNG TRO TÀN',
    subtitle: 'Bóng tối địa ngục trỗi dậy từ tro tàn núi lửa',
    accent: '#ff6633',
    tint: '#4a1208',
    stages: ['c1_hellhound', 'c1_golem', 'c1_cerberus'],
  },
  {
    id: 2,
    name: 'CHƯƠNG II · VỰC SÂU BĂNG GIÁ & SẤM SÉT',
    subtitle: 'Bão tố cuồng nộ và vương quốc băng hà bị đầu độc',
    accent: '#45d4ff',
    tint: '#082c4f',
    stages: ['c2_griffin', 'c2_frost_knight', 'c2_hydra'],
  },
  {
    id: 3,
    name: 'CHƯƠNG III · ĐỈNH THÁNH ĐIỆN NGŨ NGUYÊN',
    subtitle: 'Trận quyết chiến cuối cùng định đoạt vận mệnh Long Giới',
    accent: '#c46bff',
    tint: '#24083a',
    stages: ['c3_void_mage', 'c3_behemoth', 'c3_chaos_dragon'],
  },
];

export const NPCS = [
  // CHƯƠNG I
  {
    id: 'c1_hellhound',
    chapter: 1,
    stage: 1,
    isNpc: true,
    isBoss: false,
    name: 'Hắc Lang Địa Ngục',
    title: 'Ma Thú Tro Tàn',
    element: 'FIRE',
    hp: 620,
    speed: 455,
    scale: 0.94,
    eyeColor: '#ff4824',
    auraColor: 'rgba(255, 72, 36, 0.36)',
    passiveName: 'Săn Mồi Bóng Tối',
    passiveDesc: 'Tốc độ áp sát nhanh, chuyên cắn xé và thiêu đốt liên hoàn.',
    basic: SKILL_DB.c1_hellhound.basic,
    skills: SKILL_DB.c1_hellhound.skills,
  },
  {
    id: 'c1_golem',
    chapter: 1,
    stage: 2,
    isNpc: true,
    isBoss: false,
    name: 'Nham Khôi Lỗi',
    title: 'Cự Thạch Núi Lửa',
    element: 'EARTH',
    hp: 760,
    speed: 350,
    scale: 1.06,
    eyeColor: '#ff9c38',
    auraColor: 'rgba(255, 140, 40, 0.36)',
    passiveName: 'Giáp Nham Thạch',
    passiveDesc: 'Thân đá nặng nề, đòn đánh gây rung chấn và hất tung.',
    basic: SKILL_DB.c1_golem.basic,
    skills: SKILL_DB.c1_golem.skills,
  },
  {
    id: 'c1_cerberus',
    chapter: 1,
    stage: 3,
    isNpc: true,
    isBoss: true,
    name: 'Hỏa Khuyển Cerberus',
    title: 'Boss Chương I · Cổng Địa Ngục',
    element: 'FIRE',
    hp: 940,
    speed: 440,
    scale: 1.08,
    eyeColor: '#ff3618',
    auraColor: 'rgba(255, 60, 24, 0.44)',
    passiveName: 'Tam Đầu Hỏa Ngục',
    passiveDesc: 'Áp lực liên hoàn với Tam Đầu Hỏa Cầu & Xiềng Xích Địa Ngục.',
    basic: SKILL_DB.c1_cerberus.basic,
    skills: SKILL_DB.c1_cerberus.skills,
  },

  // CHƯƠNG II
  {
    id: 'c2_griffin',
    chapter: 2,
    stage: 1,
    isNpc: true,
    isBoss: false,
    name: 'Điểu Yêu Bão Tố',
    title: 'Thợ Săn Tầng Mây',
    element: 'WIND',
    hp: 820,
    speed: 485,
    scale: 1.02,
    eyeColor: '#46e696',
    auraColor: 'rgba(70, 230, 150, 0.38)',
    passiveName: 'Không Chiến Linh Hoạt',
    passiveDesc: 'Thường xuyên bay lượn né S1 và phóng mưa lông vũ từ trên cao.',
    basic: SKILL_DB.c2_griffin.basic,
    skills: SKILL_DB.c2_griffin.skills,
  },
  {
    id: 'c2_frost_knight',
    chapter: 2,
    stage: 2,
    isNpc: true,
    isBoss: false,
    name: 'Hộ Vệ Băng Giá',
    title: 'Kỵ Sĩ Bắc Cực',
    element: 'ICE',
    hp: 960,
    speed: 395,
    scale: 1.04,
    eyeColor: '#45d4ff',
    auraColor: 'rgba(69, 212, 255, 0.38)',
    passiveName: 'Băng Thuẫn Kiên Cố',
    passiveDesc: 'Chủ động dựng khiên đỡ đòn và trói chân đối thủ bằng băng gai.',
    basic: SKILL_DB.c2_frost_knight.basic,
    skills: SKILL_DB.c2_frost_knight.skills,
  },
  {
    id: 'c2_hydra',
    chapter: 2,
    stage: 3,
    isNpc: true,
    isBoss: true,
    name: 'Xà Vương Hydra',
    title: 'Boss Chương II · Hải Vực Độc Băng',
    element: 'ICE',
    hp: 1140,
    speed: 430,
    scale: 1.12,
    eyeColor: '#52e8ff',
    auraColor: 'rgba(82, 232, 255, 0.44)',
    passiveName: 'Thất Đầu Bất Tử',
    passiveDesc: 'Đòn đánh đa nhịp tầm xa kèm Hải Vực Xoáy Nước khóa chặt mục tiêu.',
    basic: SKILL_DB.c2_hydra.basic,
    skills: SKILL_DB.c2_hydra.skills,
  },

  // CHƯƠNG III
  {
    id: 'c3_void_mage',
    chapter: 3,
    stage: 1,
    isNpc: true,
    isBoss: false,
    name: 'Ma Pháp Sư Hư Không',
    title: 'Bậc Thầy Ma Thuật Tối',
    element: 'BOLT',
    hp: 980,
    speed: 460,
    scale: 1.04,
    eyeColor: '#d075ff',
    auraColor: 'rgba(196, 107, 255, 0.42)',
    passiveName: 'Dịch Chuyển Hư Vô',
    passiveDesc: 'Giữ khoảng cách, tung Hắc Động và Thương Hư Không áp đảo.',
    basic: SKILL_DB.c3_void_mage.basic,
    skills: SKILL_DB.c3_void_mage.skills,
  },
  {
    id: 'c3_behemoth',
    chapter: 3,
    stage: 2,
    isNpc: true,
    isBoss: false,
    name: 'Cự Thú Behemoth',
    title: 'Chiến Thần Thiết Giáp',
    element: 'EARTH',
    hp: 1220,
    speed: 390,
    scale: 1.12,
    eyeColor: '#ffb845',
    auraColor: 'rgba(255, 165, 50, 0.42)',
    passiveName: 'Thiết Giáp Bất Bại',
    passiveDesc: 'Sức chịu đựng cực cao, đòn húc phá giáp và Thiên Phủ chí mạng.',
    basic: SKILL_DB.c3_behemoth.basic,
    skills: SKILL_DB.c3_behemoth.skills,
  },
  {
    id: 'c3_chaos_dragon',
    chapter: 3,
    stage: 3,
    isNpc: true,
    isBoss: true,
    name: 'Hắc Long Hỗn Mang',
    title: 'TRÙM CUỐI · CHÚA TỂ BÓNG TỐI',
    element: 'BOLT',
    hp: 1420,
    speed: 475,
    scale: 1.15,
    eyeColor: '#ff3877',
    auraColor: 'rgba(215, 55, 160, 0.48)',
    passiveName: 'Hỗn Mang Ngũ Nguyên',
    passiveDesc: 'Phản xạ Perfect Parry, bay không chiến và giáng Thiên Vẫn hủy diệt.',
    basic: SKILL_DB.c3_chaos_dragon.basic,
    skills: SKILL_DB.c3_chaos_dragon.skills,
  },
];

export const NPC_MAP = Object.fromEntries(NPCS.map((n) => [n.id, n]));

export const NPC_SPRITES = {};
export const NPC_FLY_SPRITES = {};
export const NPC_ATTACK_SPRITES = {};
export const NPC_CAST_SPRITES = {};

export function preloadNpcSprites() {
  for (const n of NPCS) {
    const load = (src) => {
      const img = new Image();
      img.src = src;
      return img;
    };
    NPC_SPRITES[n.id] = load(`assets/npcs/${n.id}.png?v=${ASSET_VER}`);
    NPC_FLY_SPRITES[n.id] = load(`assets/npcs/${n.id}_fly.png?v=${ASSET_VER}`);
    NPC_ATTACK_SPRITES[n.id] = load(`assets/npcs/${n.id}_attack.png?v=${ASSET_VER}`);
    NPC_CAST_SPRITES[n.id] = load(`assets/npcs/${n.id}_cast.png?v=${ASSET_VER}`);

    // Load all 4 VFX sprites (basic, s1, s2, s3) into shared VFX_SPRITES table
    for (const slot of ['basic', 's1', 's2', 's3']) {
      const key = `${n.id}_${slot}`;
      VFX_SPRITES[key] = load(`assets/vfx_npcs/${key}.png?v=${ASSET_VER}`);
    }
  }
}

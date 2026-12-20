import { CANVAS_WIDTH, CANVAS_HEIGHT, MANA, ELEMENTS } from '../config/constants.js';
import { DRAGONS, DRAGON_SPRITES, DRAGON_ATTACK_SPRITES, DRAGON_CAST_SPRITES, VFX_SPRITES, MENU_NPC_SPRITES, isSpriteReady } from '../config/dragons.js';
import { getElementColor } from '../combat/elements.js';
import { NPC_SPRITES } from '../config/npcs.js';

function getNpcSprite(id) {
  return isSpriteReady(NPC_SPRITES[id]) ? NPC_SPRITES[id] : MENU_NPC_SPRITES[id];
}

// Visually verified head/face crop boxes [x, y, w, h] — rendered with Math.min contain-fit inside the circle
const FACE_CROPS = {
  // 5 Hero Dragons
  fire_dragon: [0.54, 0.05, 0.36, 0.42],
  ice_dragon: [0.58, 0.03, 0.40, 0.44],
  bolt_dragon: [0.50, 0.03, 0.42, 0.44],
  wind_dragon: [0.58, 0.01, 0.36, 0.40],
  earth_dragon: [0.54, 0.04, 0.38, 0.44],
  // 9 Campaign NPCs
  c1_hellhound: [0.56, 0.14, 0.30, 0.52],
  c1_golem: [0.44, 0.02, 0.36, 0.38],
  c1_cerberus: [0.45, 0.04, 0.42, 0.48],
  c2_griffin: [0.54, 0.16, 0.34, 0.44],
  c2_frost_knight: [0.34, 0.05, 0.30, 0.38],
  c2_hydra: [0.42, 0.01, 0.46, 0.46],
  c3_void_mage: [0.32, 0.03, 0.36, 0.38],
  c3_behemoth: [0.40, 0.03, 0.34, 0.40],
  c3_chaos_dragon: [0.46, 0.02, 0.40, 0.42],
};

const STORY_BG_IMAGES = {};
['bg_1', 'bg_2', 'bg_3', 'bg_4', 'bg_5'].forEach((k) => {
  const img = new Image();
  img.src = `assets/arenas/${k}.jpg`;
  STORY_BG_IMAGES[k] = img;
});

const CLAW_SLASH_IMG = new Image();
CLAW_SLASH_IMG.src = 'assets/ui/claw_slash.png';

function drawCoverImage(ctx, img, x, y, w, h, zoom = 1.04) {
  if (!img || !img.complete || img.naturalWidth === 0) return;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight) * zoom;
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.drawImage(img, x + (w - dw) * 0.5, y + (h - dh) * 0.5, dw, dh);
}

function drawDragonPortrait(ctx, dragon, cx, cy, maxW, maxH, flip = false, pose = 'cast') {
  if (!dragon) return;
  const srcMap = pose === 'atk' ? DRAGON_ATTACK_SPRITES : (pose === 'idle' ? DRAGON_SPRITES : DRAGON_CAST_SPRITES);
  const spr = isSpriteReady(srcMap[dragon.id]) ? srcMap[dragon.id] : DRAGON_SPRITES[dragon.id];
  if (!isSpriteReady(spr)) return;
  const crop = (srcMap === DRAGON_CAST_SPRITES && dragon.castCrop)
    ? dragon.castCrop
    : [0, 0, spr.naturalWidth, spr.naturalHeight];
  const [sx, sy, sw, sh] = crop;
  const sc = Math.min(maxW / sw, maxH / sh);
  ctx.save();
  ctx.translate(cx, cy);
  if (flip) ctx.scale(-1, 1);
  ctx.shadowColor = dragon.eyeColor || '#ffd98e';
  ctx.shadowBlur = 22;
  ctx.drawImage(spr, sx, sy, sw, sh, -sw * sc * 0.5, -sh * sc * 0.5, sw * sc, sh * sc);
  ctx.restore();
}

/**
 * Renders:
 * 1. Hands-Free 5-Dragon Selection Screen WITH full character artwork portraits!
 * 2. Full In-Match HUD (HP + white trail, Mana, BO3 dots, 90s timer, 4 skill slots + Sure-Hit / Adaptation tags)
 * 3. Round / KO / Match Victory Banners
 */
export class HudRenderer {
  renderModeMenu(ctx, menuState, nowSec) {
    ctx.save();
    const bg = ctx.createRadialGradient(CANVAS_WIDTH * 0.5, 290, 50, CANVAS_WIDTH * 0.5, 340, 780);
    bg.addColorStop(0, 'rgba(34, 14, 48, 0.88)');
    bg.addColorStop(1, 'rgba(5, 2, 10, 0.96)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Floating elemental embers
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const p = (nowSec * 0.24 + i * 0.19) % 1;
      const ex = ((i * 113 + Math.sin(nowSec + i) * 40) % CANVAS_WIDTH + CANVAS_WIDTH) % CANVAS_WIDTH;
      const ey = CANVAS_HEIGHT - p * CANVAS_HEIGHT;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.42;
      ctx.fillStyle = DRAGONS[i % DRAGONS.length].eyeColor;
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Main Game Title
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff9852';
    ctx.font = '800 13px Segoe UI, sans-serif';
    ctx.fillText('AI COMPUTER VISION · DRAGON FIGHTING GAME', CANVAS_WIDTH * 0.5, 58);

    ctx.fillStyle = '#ffe5b0';
    ctx.shadowColor = 'rgba(255, 110, 40, 0.65)';
    ctx.shadowBlur = 22;
    ctx.font = '900 42px Segoe UI, sans-serif';
    ctx.fillText('SHADOW DRAGON: NGŨ NGUYÊN CHIẾN', CANVAS_WIDTH * 0.5, 106);
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(245, 224, 200, 0.88)';
    ctx.font = '600 15px Segoe UI, sans-serif';
    ctx.fillText('Chọn chế độ chơi: Click chuột · Phím A/D + Enter · hoặc Đưa tay Trái/Phải + Nắm đấm ✊', CANVAS_WIDTH * 0.5, 138);

    const cards = [
      {
        key: 'SINGLE',
        x: 112,
        y: 174,
        w: 498,
        h: 430,
        kicker: 'CHẾ ĐỘ 1 NGƯỜI · VƯỢT ẢI (PVE)',
        title: 'ĐÁNH ĐƠN — CHINH PHỤC 3 CHƯƠNG',
        accent: '#ff7040',
        bullets: [
          '• 3 Chương × 3 Quái vật thần thoại (9 Boss)',
          '• Đối đầu Cerberus, Xà Vương Hydra & Hắc Long Hỗn Mang',
          '• Cốt truyện riêng biệt cho từng Chiến Long bạn chọn',
        ],
      },
      {
        key: 'VERSUS',
        x: 670,
        y: 174,
        w: 498,
        h: 430,
        kicker: 'CHẾ ĐỘ 2 NGƯỜI · ĐỐI KHÁNG (PVP)',
        title: 'ĐÁNH ĐÔI — 2 NGƯỜI SOLO',
        accent: '#45d4ff',
        bullets: [
          '• 2 Người chơi cùng lúc trên 1 Webcam AI / Bàn phím',
          '• Đấu BO3 kịch tính với Perfect Parry & 25 kỹ năng thuần hệ',
          '• Cốt truyện đối đầu riêng theo từng cặp nguyên tố',
        ],
      },
    ];

    cards.forEach((c, idx) => {
      const selected = menuState.selectedIdx === idx;
      const lift = selected ? -6 : 0;
      const cy = c.y + lift;

      const grad = ctx.createLinearGradient(c.x, cy, c.x, cy + c.h);
      grad.addColorStop(0, selected ? 'rgba(46, 18, 56, 0.96)' : 'rgba(18, 9, 26, 0.90)');
      grad.addColorStop(1, 'rgba(9, 4, 15, 0.97)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(c.x, cy, c.w, c.h, 18);
      ctx.fill();

      ctx.save();
      if (selected) {
        ctx.shadowColor = c.accent;
        ctx.shadowBlur = 24;
      }
      ctx.lineWidth = selected ? 3.5 : 1.6;
      ctx.strokeStyle = selected ? c.accent : 'rgba(255, 200, 140, 0.28)';
      ctx.stroke();
      ctx.restore();

      // Visual Showcase Banner inside each Mode Card
      const stageX = c.x + 18;
      const stageY = cy + 18;
      const stageW = c.w - 36;
      const stageH = 212;

      ctx.save();
      ctx.fillStyle = 'rgba(8, 3, 14, 0.72)';
      ctx.beginPath();
      ctx.roundRect(stageX, stageY, stageW, stageH, 12);
      ctx.fill();
      ctx.clip();

      if (c.key === 'SINGLE') {
        // Showcase 3 Chapter Bosses: Cerberus, Hydra, Chaos Dragon!
        const bosses = [
          { img: MENU_NPC_SPRITES.c1_cerberus, x: stageX + 90, y: stageY + 128, h: 155, glow: '#ff5522' },
          { img: MENU_NPC_SPRITES.c2_hydra, x: stageX + stageW - 90, y: stageY + 128, h: 155, glow: '#45d4ff' },
          { img: MENU_NPC_SPRITES.c3_chaos_dragon, x: stageX + stageW * 0.5, y: stageY + 114, h: 190, glow: '#c46bff' },
        ];
        bosses.forEach((b) => {
          if (isSpriteReady(b.img)) {
            const w = b.h * (b.img.naturalWidth / b.img.naturalHeight);
            ctx.save();
            ctx.shadowColor = b.glow;
            ctx.shadowBlur = 16;
            ctx.drawImage(b.img, b.x - w * 0.5, b.y - b.h * 0.5 + Math.sin(nowSec * 3 + b.x) * 3, w, b.h);
            ctx.restore();
          }
        });
      } else {
        // Showcase 2P Solo: Fire Dragon vs Ice Dragon!
        const fImg = DRAGON_CAST_SPRITES.fire_dragon || DRAGON_SPRITES.fire_dragon;
        const iImg = DRAGON_CAST_SPRITES.ice_dragon || DRAGON_SPRITES.ice_dragon;
        if (isSpriteReady(VFX_SPRITES.bolt_magic_circle)) {
          ctx.save();
          ctx.translate(stageX + stageW * 0.5, stageY + stageH * 0.5);
          ctx.rotate(nowSec * 0.7);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.45;
          ctx.drawImage(VFX_SPRITES.bolt_magic_circle, -72, -72, 144, 144);
          ctx.restore();
        }
        if (isSpriteReady(fImg)) {
          const h = 175;
          const w = h * (fImg.naturalWidth / fImg.naturalHeight);
          ctx.save();
          ctx.shadowColor = '#ff5226';
          ctx.shadowBlur = 16;
          ctx.drawImage(fImg, stageX + 122 - w * 0.5, stageY + 114 - h * 0.5, w, h);
          ctx.restore();
        }
        if (isSpriteReady(iImg)) {
          const h = 175;
          const w = h * (iImg.naturalWidth / iImg.naturalHeight);
          ctx.save();
          ctx.translate(stageX + stageW - 122, stageY + 114);
          ctx.scale(-1, 1);
          ctx.shadowColor = '#45d4ff';
          ctx.shadowBlur = 16;
          ctx.drawImage(iImg, -w * 0.5, -h * 0.5, w, h);
          ctx.restore();
        }
        ctx.fillStyle = '#ffe066';
        ctx.font = 'italic 900 28px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('VS', stageX + stageW * 0.5, stageY + 122);
      }
      ctx.restore();

      // Mode Text Info
      ctx.textAlign = 'center';
      ctx.fillStyle = c.accent;
      ctx.font = '800 12px Segoe UI, sans-serif';
      ctx.fillText(c.kicker, c.x + c.w * 0.5, cy + 256);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 21px Segoe UI, sans-serif';
      ctx.fillText(c.title, c.x + c.w * 0.5, cy + 286);

      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(242, 232, 222, 0.90)';
      ctx.font = '600 13px Segoe UI, sans-serif';
      c.bullets.forEach((b, bi) => {
        ctx.fillText(b, c.x + 28, cy + 320 + bi * 24);
      });

      // CTA Button inside Card
      const btnY = cy + c.h - 46;
      ctx.fillStyle = selected ? c.accent : 'rgba(255, 255, 255, 0.10)';
      ctx.beginPath();
      ctx.roundRect(c.x + 110, btnY, c.w - 220, 34, 17);
      ctx.fill();
      ctx.fillStyle = selected ? '#09030e' : '#e6d8cc';
      ctx.font = '900 13px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(selected ? '▶ BẮT ĐẦU CHẾ ĐỘ NÀY' : 'CHỌN CHẾ ĐỘ', c.x + c.w * 0.5, btnY + 22);

      // CV Hold Progress bar on selected card
      if (selected && menuState.lockProgress > 0.02) {
        ctx.fillStyle = '#ffe066';
        ctx.fillRect(c.x + 110, btnY + 30, (c.w - 220) * menuState.lockProgress, 4);
      }
    });

    ctx.restore();
  }

  renderStoryIntro(ctx, storyData, storyTimer, nowSec, d1, d2) {
    const chapters = (storyData && storyData.chapters) || [];
    if (chapters.length === 0) return;

    let chIdx = chapters.length - 1;
    for (let i = 0; i < chapters.length; i++) {
      if (storyTimer < chapters[i].end) {
        chIdx = i;
        break;
      }
    }
    const ch = chapters[chIdx];
    const localT = Math.max(0, storyTimer - ch.start);
    const dur = Math.max(1, ch.end - ch.start);
    const alpha = localT < 0.35
      ? localT / 0.35
      : (localT > dur - 0.35 ? Math.max(0, (dur - localT) / 0.35) : 1);
    const accent = ch.accent || '#ffd98e';
    const bgImg = STORY_BG_IMAGES[ch.bg || 'bg_1'];
    const kenBurns = 1.04 + Math.min(1, localT / dur) * 0.08;
    const hero = d1 || DRAGONS[0];
    const rival = (ch.rivalId && DRAGONS.find((d) => d.id === ch.rivalId)) || d2 || DRAGONS[1];

    // Comic Page Dark Ink Backdrop
    ctx.save();
    ctx.fillStyle = '#090611';
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    ctx.save();
    ctx.globalAlpha = 0.16;
    drawCoverImage(ctx, bgImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT, 1.15);
    ctx.restore();

    // Subtle halftone comic dot pattern along top margin
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.06;
    for (let gx = 16; gx < CANVAS_WIDTH; gx += 28) {
      for (let gy = 14; gy < 60; gy += 18) {
        ctx.beginPath();
        ctx.arc(gx, gy, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;

    // Top Comic Banner Title Bar (shifted below the HTML top toolbar so buttons never overlap it!)
    ctx.fillStyle = 'rgba(10, 6, 18, 0.92)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(42, 54, 395, 32, 6);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = accent;
    ctx.font = '900 12.5px Segoe UI, sans-serif';
    ctx.fillText(ch.kicker || `TRANG ${chIdx + 1}/${chapters.length}`, 58, 75);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#fff5e4';
    ctx.shadowColor = accent;
    ctx.shadowBlur = 14;
    ctx.font = 'italic 900 25px Segoe UI, sans-serif';
    ctx.fillText(ch.title || '', CANVAS_WIDTH - 46, 79);
    ctx.shadowBlur = 0;

    // Helper: draw one angled ink-bordered comic panel using Path2D so inner strokes never overwrite the frame
    const drawPanel = (pts, drawContent, glowCol = accent) => {
      const path = new Path2D();
      pts.forEach(([px, py], idx) => (idx === 0 ? path.moveTo(px, py) : path.lineTo(px, py)));
      path.closePath();

      ctx.save();
      ctx.save();
      ctx.clip(path);
      drawContent();
      ctx.restore();
      ctx.strokeStyle = '#050208';
      ctx.lineWidth = 9;
      ctx.stroke(path);
      ctx.strokeStyle = glowCol;
      ctx.lineWidth = 2.6;
      ctx.stroke(path);
      ctx.restore();
    };

    // Main Multi-Panel Comic Spread (y = 98..434)
    ctx.save();
    ctx.globalAlpha = alpha;
    const pTop = 98;
    const pBot = 434;

    if (ch.visual === 'ORIGIN_PANEL') {
      drawPanel([[42, pTop], [790, pTop], [750, pBot], [42, pBot]], () => {
        drawCoverImage(ctx, bgImg, 42, pTop, 760, pBot - pTop, kenBurns);
        ctx.fillStyle = 'rgba(8, 4, 16, 0.34)';
        ctx.fillRect(42, pTop, 760, pBot - pTop);
        const vfxSpr = VFX_SPRITES[`${hero.element.toLowerCase()}_s3`];
        if (isSpriteReady(vfxSpr)) {
          ctx.save();
          ctx.translate(410, 245);
          ctx.rotate(nowSec * 0.35);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.48;
          ctx.drawImage(vfxSpr, -165, -165, 330, 330);
          ctx.restore();
        }
        drawDragonPortrait(ctx, hero, 410, 260 + Math.sin(nowSec * 2.5) * 5, 440, 315, false, 'cast');
      });

      drawPanel([[808, pTop], [1238, pTop], [1238, pBot], [768, pBot]], () => {
        drawCoverImage(ctx, bgImg, 760, pTop, 500, pBot - pTop, 1.38);
        ctx.fillStyle = 'rgba(14, 6, 24, 0.48)';
        ctx.fillRect(760, pTop, 500, pBot - pTop);
        drawDragonPortrait(ctx, hero, 1020, 285, 560, 400, true, 'atk');
        ctx.fillStyle = accent;
        ctx.font = 'italic 900 24px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.strokeStyle = '#050208';
        ctx.lineWidth = 6;
        ctx.strokeText(hero.name.toUpperCase(), 1010, 398);
        ctx.fillText(hero.name.toUpperCase(), 1010, 398);
      });
    } else if (ch.visual === 'RIVAL_PANEL' || ch.visual === 'VERSUS_CLASH') {
      drawPanel([[42, pTop], [662, pTop], [608, pBot], [42, pBot]], () => {
        drawCoverImage(ctx, bgImg, 42, pTop, 640, pBot - pTop, kenBurns);
        ctx.fillStyle = 'rgba(8, 4, 16, 0.36)';
        ctx.fillRect(42, pTop, 640, pBot - pTop);
        drawDragonPortrait(ctx, hero, 335, 262 + Math.sin(nowSec * 2.8) * 5, 410, 300, false, 'cast');
      }, hero.eyeColor || accent);

      drawPanel([[680, pTop], [1238, pTop], [1238, pBot], [626, pBot]], () => {
        drawCoverImage(ctx, STORY_BG_IMAGES[ch.bg === 'bg_1' ? 'bg_2' : 'bg_1'] || bgImg, 620, pTop, 640, pBot - pTop, kenBurns);
        ctx.fillStyle = 'rgba(8, 4, 16, 0.36)';
        ctx.fillRect(620, pTop, 640, pBot - pTop);
        drawDragonPortrait(ctx, rival, 945, 262 + Math.sin(nowSec * 2.8 + 1.5) * 5, 410, 300, true, 'atk');
      }, rival.eyeColor || accent);

      ctx.save();
      ctx.translate(644, 246);
      ctx.rotate(-0.12);
      ctx.fillStyle = '#090410';
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-48, -32, 96, 64, 10);
      ctx.fill();
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.font = 'italic 900 36px Segoe UI, sans-serif';
      ctx.fillStyle = '#ffe066';
      ctx.fillText('VS', 0, 12);
      ctx.restore();
    } else if (ch.visual === 'NPC_THREAT') {
      const ids = (ch.npcIds && ch.npcIds.length > 0) ? ch.npcIds : ['c1_cerberus'];
      drawPanel([[42, pTop], [460, pTop], [420, pBot], [42, pBot]], () => {
        drawCoverImage(ctx, bgImg, 42, pTop, 430, pBot - pTop, kenBurns);
        ctx.fillStyle = 'rgba(8, 4, 16, 0.42)';
        ctx.fillRect(42, pTop, 430, pBot - pTop);
        drawDragonPortrait(ctx, hero, 242, 264 + Math.sin(nowSec * 2.6) * 4, 340, 275, false, 'idle');
      }, hero.eyeColor || accent);

      drawPanel([[478, pTop], [1238, pTop], [1238, pBot], [438, pBot]], () => {
        drawCoverImage(ctx, bgImg, 438, pTop, 800, pBot - pTop, kenBurns);
        ctx.fillStyle = 'rgba(18, 4, 14, 0.45)';
        ctx.fillRect(438, pTop, 800, pBot - pTop);
        const slotW = 720 / ids.length;
        ids.forEach((nid, i) => {
          const spr = getNpcSprite(nid);
          if (!isSpriteReady(spr)) return;
          const cx = 480 + slotW * (i + 0.5);
          const h = ids.length === 1 ? 310 : 250;
          const w = Math.min(slotW * 0.92, h * (spr.naturalWidth / spr.naturalHeight));
          const drawH = w * (spr.naturalHeight / spr.naturalWidth);
          ctx.save();
          ctx.translate(cx, 262 + Math.sin(nowSec * 2.4 + i) * 5);
          ctx.scale(-1, 1);
          ctx.shadowColor = accent;
          ctx.shadowBlur = 22;
          ctx.drawImage(spr, -w * 0.5, -drawH * 0.5, w, drawH);
          ctx.restore();
        });
      }, '#ff5a45');
    } else {
      drawPanel([[42, pTop], [1238, pTop], [1238, pBot], [42, pBot]], () => {
        drawCoverImage(ctx, bgImg, 42, pTop, 1196, pBot - pTop, kenBurns);
        ctx.fillStyle = 'rgba(10, 4, 18, 0.42)';
        ctx.fillRect(42, pTop, 1196, pBot - pTop);
        drawDragonPortrait(ctx, hero, 255, 262 + Math.sin(nowSec * 2.8) * 5, 360, 290, false, 'cast');

        const bossIds = (ch.npcIds && ch.npcIds.length > 0) ? ch.npcIds : ['c1_cerberus', 'c2_hydra', 'c3_chaos_dragon'];
        const bossCols = ['#ff5522', '#45d4ff', '#c46bff'];
        bossIds.forEach((bid, i) => {
          const img = getNpcSprite(bid);
          if (!isSpriteReady(img)) return;
          const bx = bossIds.length === 1 ? 890 : (675 + i * 215);
          const h = i === bossIds.length - 1 ? 260 : 210;
          const w = h * (img.naturalWidth / img.naturalHeight);
          ctx.save();
          ctx.translate(bx, 268 - i * 10);
          ctx.scale(-1, 1);
          ctx.shadowColor = bossCols[i % bossCols.length];
          ctx.shadowBlur = 22;
          ctx.drawImage(img, -w * 0.5, -h * 0.5, w, h);
          ctx.restore();
        });
      });
    }
    ctx.restore();

    // Comic Narration Box with Character-by-Character Typewriter Reveal!
    const boxX = 42;
    const boxY = 448;
    const boxW = CANVAS_WIDTH - 290;
    const boxH = 172;

    ctx.save();
    ctx.fillStyle = 'rgba(12, 7, 22, 0.95)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 3;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxW, boxH, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    const fullText = (ch.lines || []).join('\n');
    ctx.font = '600 18.5px Segoe UI, sans-serif';
    const maxTextW = boxW - 56;
    const wrapped = [];
    for (const para of fullText.split('\n')) {
      const words = para.split(/\s+/);
      let cur = '';
      for (const w of words) {
        const test = cur ? `${cur} ${w}` : w;
        if (ctx.measureText(test).width > maxTextW && cur) {
          wrapped.push(cur);
          cur = w;
        } else {
          cur = test;
        }
      }
      if (cur) wrapped.push(cur);
    }

    const totalChars = wrapped.reduce((s, l) => s + l.length, 0);
    const visibleChars = Math.min(totalChars, Math.floor(localT * 48));
    let remaining = visibleChars;
    const typingDone = visibleChars >= totalChars;

    ctx.textAlign = 'left';
    ctx.fillStyle = '#fff3e0';
    let lastEndX = boxX + 28;
    let lastEndY = boxY + 42;
    wrapped.forEach((ln, li) => {
      if (remaining <= 0) return;
      const slice = ln.slice(0, remaining);
      remaining -= ln.length;
      const ty = boxY + 46 + li * 30;
      ctx.fillText(slice, boxX + 28, ty);
      lastEndX = boxX + 28 + ctx.measureText(slice).width + 4;
      lastEndY = ty;
    });

    if (!typingDone && Math.floor(nowSec * 6) % 2 === 0) {
      ctx.fillStyle = accent;
      ctx.fillRect(lastEndX, lastEndY - 17, 3, 22);
    }

    ctx.textAlign = 'right';
    ctx.font = '700 12.5px Segoe UI, sans-serif';
    ctx.fillStyle = typingDone ? accent : 'rgba(255, 255, 255, 0.55)';
    ctx.fillText(
      typingDone
        ? (chIdx < chapters.length - 1 ? 'CLICK / SPACE: Trang tiếp ▶' : 'CLICK / SPACE: Vào trận ⚔')
        : 'Đang hiện chữ... (CLICK / SPACE để hiện hết)',
      boxX + boxW - 22,
      boxY + boxH - 16
    );
    ctx.restore();

    // Segmented Page Progress Bar
    const barW = 540;
    const barX = (CANVAS_WIDTH - barW) * 0.5;
    const barY = 636;
    const gap = 8;
    const segW = (barW - gap * (chapters.length - 1)) / chapters.length;
    chapters.forEach((seg, i) => {
      const sx = barX + i * (segW + gap);
      const segDur = Math.max(0.1, seg.end - seg.start);
      const fillP = i < chIdx ? 1 : (i > chIdx ? 0 : Math.min(1, localT / segDur));
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.beginPath();
      ctx.roundRect(sx, barY, segW, 6, 3);
      ctx.fill();
      if (fillP > 0) {
        ctx.fillStyle = accent;
        ctx.beginPath();
        ctx.roundRect(sx, barY, segW * fillP, 6, 3);
        ctx.fill();
      }
    });

    // Bottom Control Hint Pill
    ctx.save();
    ctx.fillStyle = 'rgba(24, 10, 36, 0.88)';
    ctx.strokeStyle = 'rgba(255, 217, 142, 0.65)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH * 0.5 - 235, 654, 470, 34, 17);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe5b4';
    ctx.font = '800 12.5px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('SPACE / ENTER / CLICK: Qua trang  ·  ESC: Bỏ qua vào trận', CANVAS_WIDTH * 0.5, 676);
    ctx.restore();

    ctx.restore();
  }

  renderSelectScreen(ctx, selectState, nowSec, gameMode = 'VERSUS', records = {}) {
    ctx.save();
    // Deep dragon sanctum backdrop with radial warm-violet spotlight
    const bgGrad = ctx.createRadialGradient(
      CANVAS_WIDTH * 0.5, 290, 60,
      CANVAS_WIDTH * 0.5, 320, 760
    );
    bgGrad.addColorStop(0, 'rgba(28, 12, 36, 0.84)');
    bgGrad.addColorStop(1, 'rgba(6, 2, 10, 0.92)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Header Title & Subtitle
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe2b0';
    ctx.shadowColor = 'rgba(255, 120, 40, 0.55)';
    ctx.shadowBlur = 16;
    ctx.font = '900 30px Segoe UI, sans-serif';
    ctx.fillText(
      gameMode === 'SINGLE'
        ? 'ĐÁNH ĐƠN (VƯỢT ẢI 3 CHƯƠNG) — CHỌN CHIẾN LONG CỦA BẠN'
        : 'ĐÁNH ĐÔI (2P SOLO) — SẢNH CHỌN CHIẾN LONG',
      CANVAS_WIDTH * 0.5,
      48
    );
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255, 226, 190, 0.88)';
    ctx.font = '600 13.5px Segoe UI, sans-serif';
    ctx.fillText(
      gameMode === 'SINGLE'
        ? 'Đưa tay trái/phải (hoặc A/D) chọn Rồng — Nắm đấm 1s (F hoặc Click) để CHỐT · [ESC] Đổi Chế Độ'
        : 'Đưa tay trái/phải (hoặc A/D · ←/→) chọn Rồng — Nắm đấm 1s (F/L hoặc Click) để CHỐT · [ESC] Đổi Chế Độ',
      CANVAS_WIDTH * 0.5,
      76
    );

    const cardW = 228;
    const cardH = 452;
    const gap = 16;
    const totalW = DRAGONS.length * cardW + (DRAGONS.length - 1) * gap;
    const startX = (CANVAS_WIDTH - totalW) * 0.5;
    const startY = 98;

    DRAGONS.forEach((d, i) => {
      const x = startX + i * (cardW + gap);
      const y = startY;
      const p1Hover = selectState.p1Idx === i;
      const p2Hover = gameMode === 'VERSUS' && selectState.p2Idx === i;
      const hovered = p1Hover || p2Hover;
      const isLockedCard =
        (p1Hover && selectState.p1Locked) ||
        (p2Hover && selectState.p2Locked);
      const isLockingThisCard =
        (p1Hover && (selectState.p1LockProgress > 0.08 || selectState.p1Locked)) ||
        (p2Hover && (selectState.p2LockProgress > 0.08 || selectState.p2Locked));

      const cardLift = hovered ? -4 : 0;
      const cy = y + cardLift;

      // Card glass panel
      const cardGrad = ctx.createLinearGradient(x, cy, x, cy + cardH);
      cardGrad.addColorStop(0, hovered ? 'rgba(42, 18, 48, 0.97)' : 'rgba(17, 8, 23, 0.93)');
      cardGrad.addColorStop(0.5, hovered ? 'rgba(24, 10, 30, 0.96)' : 'rgba(12, 5, 17, 0.95)');
      cardGrad.addColorStop(1, 'rgba(9, 4, 13, 0.98)');
      ctx.fillStyle = cardGrad;
      ctx.beginPath();
      ctx.roundRect(x, cy, cardW, cardH, 14);
      ctx.fill();

      // Glowing elemental card frame
      ctx.save();
      if (hovered) {
        ctx.shadowColor = p1Hover && p2Hover ? '#ffe066' : (p1Hover ? '#ff6b3d' : '#45d4ff');
        ctx.shadowBlur = isLockedCard ? 22 : 14;
      }
      ctx.lineWidth = hovered ? 3 : 1.4;
      ctx.strokeStyle = p1Hover && p2Hover
        ? '#ffe066'
        : (p1Hover ? '#ff6b3d' : (p2Hover ? '#45d4ff' : 'rgba(255, 200, 140, 0.22)'));
      ctx.stroke();
      ctx.restore();

      // Top elemental banner bar + Element pill
      const elInfo = ELEMENTS[d.element];
      const elName = elInfo ? elInfo.name.toUpperCase() : d.element;
      ctx.fillStyle = d.eyeColor;
      ctx.beginPath();
      ctx.roundRect(x + 14, cy + 10, cardW - 28, 4, 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(10, 5, 16, 0.78)';
      ctx.strokeStyle = d.eyeColor;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(x + cardW - 76, cy + 20, 64, 18, 9);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = d.eyeColor;
      ctx.font = '800 9.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`HỆ ${elName}`, x + cardW - 44, cy + 32.5);

      // Character Portrait Stage + Radial Elemental Aura + Magic Pedestal Ring
      const portraitCx = x + cardW * 0.5;
      const portraitCy = cy + 108;
      const auraR = hovered ? 88 + Math.sin(nowSec * 5 + i) * 5 : 74;
      const pGlow = ctx.createRadialGradient(portraitCx, portraitCy, 8, portraitCx, portraitCy, auraR);
      pGlow.addColorStop(0, d.auraColor);
      pGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(portraitCx, portraitCy, auraR, 0, Math.PI * 2);
      ctx.fill();

      this._drawLobbyPedestal(ctx, portraitCx, cy + 174, d.eyeColor, hovered, isLockingThisCard, nowSec + i);

      // Saved best-rank badge on dragon card
      const rec = records && records[d.id];
      if (rec && rec.wins > 0) {
        const rCols = { SS: '#ff5c8a', S: '#ffe066', A: '#66f0b0', B: '#66d9ff', C: '#ff7a66' };
        const rc = rCols[rec.bestRank] || '#ffd98e';
        ctx.save();
        ctx.fillStyle = 'rgba(10, 6, 20, 0.9)';
        ctx.strokeStyle = rc;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(x + cardW - 50, y + 10, 40, 26, 7);
        ctx.fill();
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = rc;
        ctx.font = 'italic 900 14px Segoe UI, sans-serif';
        ctx.fillText(rec.bestRank, x + cardW - 30, y + 28);
        ctx.restore();
      }

      // Select full-wingspan cropped Dragon sprite (Stance -> Roaring Cast on lock!)
      const useCast = isLockingThisCard && isSpriteReady(DRAGON_CAST_SPRITES[d.id]);
      const sprite = useCast
        ? DRAGON_CAST_SPRITES[d.id]
        : (isLockingThisCard && isSpriteReady(DRAGON_ATTACK_SPRITES[d.id])
            ? DRAGON_ATTACK_SPRITES[d.id]
            : DRAGON_SPRITES[d.id]);

      if (isSpriteReady(sprite)) {
        const crop = (useCast ? d.castCrop : d.stanceCrop) || [0, 0, sprite.naturalWidth, sprite.naturalHeight];
        const [sx, sy, sw, sh] = crop;

        const breath = Math.sin(nowSec * 3.8 + i * 1.1);
        const bob = hovered ? Math.sin(nowSec * 4.8 + i) * 4.5 : breath * 1.5;
        const stageMaxW = cardW - 18; // 210px full wingspan stage!
        const stageMaxH = 148;
        const fitScale = Math.min(stageMaxW / sw, stageMaxH / sh);
        const dw = sw * fitScale * (1 - breath * 0.012);
        const dh = sh * fitScale * (1 + breath * 0.018);

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(x + 4, cy + 16, cardW - 8, 168, 10);
        ctx.clip();

        ctx.shadowColor = d.eyeColor;
        ctx.shadowBlur = isLockingThisCard ? 22 : (hovered ? 15 : 6);
        ctx.drawImage(
          sprite,
          sx, sy, sw, sh,
          portraitCx - dw * 0.5,
          cy + 176 - dh + bob,
          dw,
          dh
        );
        ctx.shadowBlur = 0;

        if (hovered) {
          this._drawLobbyParticles(ctx, portraitCx, cy + 112, d, nowSec + i);
        }
        ctx.restore();
      }

      // Dragon Name & Mythic Title
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 17px Segoe UI, sans-serif';
      ctx.fillText(d.name, portraitCx, cy + 200);

      ctx.fillStyle = d.eyeColor;
      ctx.font = '700 10.5px Segoe UI, sans-serif';
      ctx.fillText(d.title ? `✦ ${d.title.toUpperCase()} ✦` : `CHIẾN LONG HỆ ${elName}`, portraitCx, cy + 216);

      // Stats bars
      this._drawStatBar(ctx, x + 16, cy + 232, cardW - 32, 'SINH LỰC (HP)', d.hp / 1200, d.hp, '#ff6666');
      this._drawStatBar(ctx, x + 16, cy + 258, cardW - 32, 'TỐC ĐỘ', d.speed / 500, d.speed, '#66e0a8');

      // 4 Pure-Element Skill Orbs
      ctx.fillStyle = 'rgba(255, 224, 185, 0.88)';
      ctx.font = '700 10px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`4 Tuyệt Chiêu Hệ ${elInfo ? elInfo.name : d.element}:`, x + 16, cy + 290);

      d.skills.forEach((sk, sIdx) => {
        const orbX = x + 35 + sIdx * 52;
        const orbY = cy + 311;
        ctx.fillStyle = getElementColor(sk.element);
        ctx.beginPath();
        ctx.arc(orbX, orbY, 12.5, 0, Math.PI * 2);
        ctx.fill();

        if (sk.sureHit) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.6;
          ctx.stroke();
        }

        ctx.fillStyle = '#09040a';
        ctx.font = '900 10px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`S${sIdx + 1}`, orbX, orbY + 3.5);
      });

      // Clean, Zero-Overflow Wrapped Basic Attack & Passive inside card bounds
      const innerW = cardW - 28;
      ctx.textAlign = 'left';
      ctx.fillStyle = '#90f5c8';
      ctx.font = '700 10px Segoe UI, sans-serif';
      this._wrapText(ctx, `☝️ ${d.basicDesc}`, x + 14, cy + 340, innerW, 12.5, 2);

      ctx.fillStyle = '#ffd8a8';
      ctx.font = '700 10px Segoe UI, sans-serif';
      ctx.fillText(`★ Nội tại — ${d.passiveName}:`, x + 14, cy + 370);

      ctx.fillStyle = 'rgba(240, 228, 218, 0.84)';
      ctx.font = '400 9.8px Segoe UI, sans-serif';
      this._wrapText(ctx, d.passiveDesc, x + 14, cy + 384, innerW, 12.5, 2);

      // P1 / P2 selection badges & Lock-in ring
      if (p1Hover) {
        this._drawLockBadge(ctx, x + 50, cy + cardH - 22, 'P1', '#ff6b3d', selectState.p1Locked, selectState.p1LockProgress);
      }
      if (p2Hover) {
        this._drawLockBadge(ctx, x + cardW - 50, cy + cardH - 22, 'P2', '#45d4ff', selectState.p2Locked, selectState.p2LockProgress);
      }
    });

    // Bottom Live Matchup & Skill Kit Bar (positioned left of bottom-right Webcam PiP!)
    this._drawLobbyMatchupBar(ctx, selectState, gameMode);

    ctx.restore();
  }

  _drawLobbyPedestal(ctx, cx, fy, color, hovered, locking, t) {
    ctx.save();
    const rx = locking ? 76 : (hovered ? 70 : 56);
    const ry = locking ? 13 : (hovered ? 11 : 8.5);
    ctx.strokeStyle = color;
    ctx.globalAlpha = locking ? 0.9 : (hovered ? 0.68 : 0.30);
    ctx.lineWidth = locking ? 2.6 : 1.8;
    ctx.beginPath();
    ctx.ellipse(cx, fy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    if (hovered) {
      ctx.setLineDash([7, 6]);
      ctx.lineDashOffset = -t * 28;
      ctx.strokeStyle = '#ffffff';
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(cx, fy, rx * 0.74, ry * 0.72, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  _drawLobbyParticles(ctx, cx, cy, d, t) {
    ctx.save();
    ctx.globalCompositeOperation = d.element === 'EARTH' ? 'source-over' : 'lighter';
    for (let k = 0; k < 5; k++) {
      const p = (t * 0.9 + k * 0.2) % 1;
      const ang = t * 2.2 + k * 1.25;
      const px = cx + Math.cos(ang) * (38 + (k % 2) * 24);
      const py = cy + 44 - p * 96;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.78;
      ctx.fillStyle = k % 2 === 0 ? d.eyeColor : '#ffffff';
      ctx.beginPath();
      ctx.arc(px, py, 2.2 + (1 - p) * 2.0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  _drawLobbyMatchupBar(ctx, selectState, gameMode = 'VERSUS') {
    const p1D = DRAGONS[selectState.p1Idx] || DRAGONS[0];
    const p2D = DRAGONS[selectState.p2Idx] || DRAGONS[1];
    const barX = 46;
    const barY = 566;
    const barW = 1004; // leaves right 230px clear for Webcam PiP monitor
    const barH = 106;

    ctx.save();
    ctx.fillStyle = 'rgba(13, 6, 19, 0.92)';
    ctx.strokeStyle = 'rgba(255, 196, 130, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, barH, 12);
    ctx.fill();
    ctx.stroke();

    // P1 Half
    this._drawFighterKitSummary(ctx, barX + 18, barY + 22, 444, 'P1', '#ff7b4d', p1D, selectState.p1Locked);

    // Center VS Emblem
    const vsX = barX + barW * 0.5;
    const vsY = barY + barH * 0.5;
    ctx.fillStyle = '#ffe066';
    ctx.font = 'italic 900 22px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('VS', vsX, vsY + 8);

    // P2 Half (Campaign 3-Chapter Preview vs 2P Opponent)
    if (gameMode === 'SINGLE') {
      ctx.textAlign = 'left';
      ctx.font = '900 13.5px Segoe UI, sans-serif';
      ctx.fillStyle = '#ff8855';
      ctx.fillText('HÀNH TRÌNH VƯỢT ẢI 3 CHƯƠNG (9 QUÁI VẬT)', vsX + 42, barY + 22);
      ctx.font = '600 11.5px Segoe UI, sans-serif';
      ctx.fillStyle = 'rgba(255, 232, 205, 0.90)';
      ctx.fillText('Chương I: Hắc Lang · Nham Khôi Lỗi · Boss Cerberus', vsX + 42, barY + 46);
      ctx.fillStyle = '#70d8ff';
      ctx.fillText('Chương II: Điểu Yêu · Hộ Vệ Băng · Boss Xà Vương Hydra', vsX + 42, barY + 66);
      ctx.fillStyle = '#d48aff';
      ctx.fillText('Chương III: Ma Pháp Sư · Cự Thú Behemoth · Trùm Hắc Long', vsX + 42, barY + 86);
    } else {
      this._drawFighterKitSummary(ctx, vsX + 42, barY + 22, 444, 'P2', '#52d8ff', p2D, selectState.p2Locked);
    }
    ctx.restore();
  }

  _drawFighterKitSummary(ctx, x, y, maxW, tag, tagColor, d, locked) {
    ctx.save();
    ctx.textAlign = 'left';
    ctx.font = '900 13.5px Segoe UI, sans-serif';
    ctx.fillStyle = locked ? '#66f2b2' : tagColor;
    const statusTxt = locked ? 'ĐÃ CHỐT ✓' : 'Đang chọn...';
    ctx.fillText(`${tag}: ${d.name.toUpperCase()}  (${statusTxt})`, x, y);

    ctx.font = '600 11px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255, 232, 205, 0.90)';
    const s12 = `S1: ${d.skills[0].name}   ·   S2: ${d.skills[1].name}`;
    const s34 = `S3: ${d.skills[2].name}   ·   S4 (Tuyệt kỹ): ${d.skills[3].name}`;
    ctx.fillText(s12, x, y + 24, maxW);
    ctx.fillStyle = d.eyeColor;
    ctx.fillText(s34, x, y + 44, maxW);

    ctx.fillStyle = 'rgba(200, 235, 220, 0.78)';
    ctx.font = '600 10.5px Segoe UI, sans-serif';
    ctx.fillText(`Đánh thường: ${d.basic.name}   |   Nội tại: ${d.passiveName}`, x, y + 64, maxW);
    ctx.restore();
  }

  _drawStatBar(ctx, x, y, w, label, ratio, val, color) {
    ctx.fillStyle = 'rgba(255,255,255,0.78)';
    ctx.font = '700 10px Segoe UI, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${label}: ${val}`, x, y);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(x, y + 4, w, 6);
    ctx.fillStyle = color;
    ctx.fillRect(x, y + 4, w * Math.min(1, ratio), 6);
  }

  _drawLockBadge(ctx, cx, cy, label, color, locked, progress) {
    ctx.save();
    ctx.fillStyle = locked ? '#46e696' : color;
    ctx.beginPath();
    ctx.roundRect(cx - 32, cy - 12, 64, 24, 12);
    ctx.fill();

    ctx.fillStyle = '#08030a';
    ctx.font = '900 11px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(locked ? `${label} ✓` : label, cx, cy + 4);

    if (!locked && progress > 0) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(cx, cy, 20, -Math.PI * 0.5, -Math.PI * 0.5 + progress * Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  _wrapText(ctx, text, x, y, maxW, lineH, maxLines = 3) {
    const words = String(text || '').split(' ');
    let line = '';
    let linesDrawn = 0;
    for (const w of words) {
      const test = line + w + ' ';
      if (ctx.measureText(test).width > maxW && line) {
        linesDrawn++;
        if (linesDrawn >= maxLines) {
          ctx.fillText(line.trimEnd() + '…', x, y, maxW);
          return;
        }
        ctx.fillText(line.trimEnd(), x, y, maxW);
        line = w + ' ';
        y += lineH;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line.trimEnd(), x, y, maxW);
  }

  renderMatchHud(ctx, p1, p2, matchState, nowSec) {
    this._drawPlayerTopHud(ctx, p1, 32, false, matchState.p1Wins, matchState);
    this._drawPlayerTopHud(ctx, p2, CANVAS_WIDTH - 462, true, matchState.p2Wins, matchState);

    // Center 90s Timer & Round / Campaign Stage indicator
    ctx.save();
    ctx.fillStyle = 'rgba(12, 5, 16, 0.85)';
    ctx.strokeStyle = matchState.isCampaign ? 'rgba(255, 215, 110, 0.82)' : 'rgba(255, 195, 120, 0.65)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(CANVAS_WIDTH * 0.5 - 46, 16, 92, 52, 8);
    ctx.fill();
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = matchState.roundTimer <= 15 ? '#ff5555' : '#ffe6be';
    ctx.font = '900 26px Segoe UI, sans-serif';
    ctx.fillText(String(Math.ceil(matchState.roundTimer)).padStart(2, '0'), CANVAS_WIDTH * 0.5, 48);

    ctx.fillStyle = 'rgba(255, 210, 150, 0.88)';
    ctx.font = '800 9.5px Segoe UI, sans-serif';
    ctx.fillText(
      matchState.isCampaign ? (matchState.stageLabel || 'VƯỢT ẢI') : `HIỆP ${matchState.roundNumber}`,
      CANVAS_WIDTH * 0.5,
      62
    );
    ctx.restore();

    // Bottom Skill Slots per player (4 slots for Hero Dragon, 3 slots for Campaign NPC)
    this._drawSkillBar(ctx, p1, 24, CANVAS_HEIGHT - 94, nowSec);
    this._drawSkillBar(ctx, p2, p2.dragon.isNpc ? 690 : 540, CANVAS_HEIGHT - 94, nowSec);

    // Arcade Combo Counter & Hit Callout Badge
    this._drawComboHud(ctx, matchState.combo, matchState.callout, p1, p2);

    // Center Banner
    if (matchState.bannerText) {
      ctx.save();
      ctx.textAlign = 'center';
      ctx.font = '900 58px Segoe UI, sans-serif';
      ctx.lineWidth = 8;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
      ctx.strokeText(matchState.bannerText, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.42);
      ctx.fillStyle = matchState.bannerColor || '#ffdd88';
      ctx.fillText(matchState.bannerText, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.42);

      if (matchState.subBannerText) {
        ctx.font = '700 20px Segoe UI, sans-serif';
        ctx.lineWidth = 4;
        ctx.strokeText(matchState.subBannerText, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.49);
        ctx.fillStyle = '#ffffff';
        ctx.fillText(matchState.subBannerText, CANVAS_WIDTH * 0.5, CANVAS_HEIGHT * 0.49);
      }
      ctx.restore();
    }
  }

  _drawComboHud(ctx, combo, callout, p1, p2) {
    if (combo) {
      [
        { c: combo.p1, x: 108, align: 'left', col: p1.dragon.eyeColor || '#ffe066' },
        { c: combo.p2, x: CANVAS_WIDTH - 108, align: 'right', col: p2.dragon.eyeColor || '#ff6a42' },
      ].forEach(({ c, x, align, col }) => {
        if (!c || c.count < 2 || c.timer <= 0) return;
        const fade = Math.min(1, c.timer / 0.45);
        const sc = 1 + c.pop * 0.28;
        ctx.save();
        ctx.globalAlpha = fade;
        ctx.translate(x, 118);
        ctx.scale(sc, sc);
        ctx.textAlign = align;
        ctx.font = 'italic 900 36px Segoe UI, sans-serif';
        ctx.lineWidth = 6;
        ctx.strokeStyle = '#08030e';
        ctx.shadowColor = col;
        ctx.shadowBlur = 14;
        const label = `${c.count} HIT COMBO!`;
        ctx.strokeText(label, 0, 0);
        ctx.fillStyle = c.count >= 5 ? '#ffe066' : '#ffffff';
        ctx.fillText(label, 0, 0);
        ctx.shadowBlur = 0;

        ctx.font = '800 13px Segoe UI, sans-serif';
        ctx.fillStyle = col;
        ctx.strokeStyle = '#08030e';
        ctx.lineWidth = 3;
        ctx.strokeText(`${Math.round(c.dmg)} DMG`, 0, 19);
        ctx.fillText(`${Math.round(c.dmg)} DMG`, 0, 19);
        ctx.restore();
      });
    }

    if (callout && callout.timer > 0) {
      const p = 1 - callout.timer / callout.maxTimer;
      const pop = p < 0.16 ? 0.65 + (p / 0.16) * 0.45 : 1.0;
      const fade = p > 0.72 ? Math.max(0, (1 - p) / 0.28) : 1;
      const cx = callout.side === 'left' ? 230 : (callout.side === 'right' ? CANVAS_WIDTH - 230 : CANVAS_WIDTH * 0.5);
      ctx.save();
      ctx.globalAlpha = fade;
      ctx.translate(cx, 162 - p * 18);
      ctx.scale(pop, pop);
      ctx.textAlign = 'center';
      ctx.font = 'italic 900 24px Segoe UI, sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#06020b';
      ctx.shadowColor = callout.color;
      ctx.shadowBlur = 16;
      ctx.strokeText(callout.text, 0, 0);
      ctx.fillStyle = callout.color;
      ctx.fillText(callout.text, 0, 0);
      ctx.restore();
    }
  }

  renderBanter(ctx, p1, p2, banterData, idx, lineTimer, lineDur) {
    if (!banterData || !banterData.lines || idx < 0 || idx >= banterData.lines.length) return;
    const entry = banterData.lines[idx];
    const isLeft = entry.side === 'p1';
    const speakerFighter = isLeft ? p1 : p2;
    const accent = (speakerFighter.dragon && speakerFighter.dragon.eyeColor) || (isLeft ? '#ffd878' : '#7ae6ff');

    const pop = Math.min(1, lineTimer / 0.18);
    const fadeOut = lineTimer > lineDur - 0.25 ? Math.max(0, (lineDur - lineTimer) / 0.25) : 1;
    const alpha = Math.min(1, pop * fadeOut);

    // Measure wrapped lines (max 2-3 crisp lines inside speech bubble)
    ctx.save();
    ctx.font = '600 17px Segoe UI, sans-serif';
    const boxW = 460;
    const padX = 20;
    const maxTextW = boxW - padX * 2;
    const words = String(entry.text).split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxTextW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);

    const lineH = 24;
    const boxH = 52 + lines.length * lineH;
    const targetX = Math.max(120, Math.min(CANVAS_WIDTH - 120, speakerFighter.x));
    const bx = Math.max(36, Math.min(CANVAS_WIDTH - boxW - 36, targetX - boxW * 0.5));
    const by = Math.max(110, Math.min(CANVAS_HEIGHT - 220, speakerFighter.y - 240 - boxH));
    const tailX = Math.max(bx + 36, Math.min(bx + boxW - 36, targetX));

    ctx.globalAlpha = alpha;
    ctx.translate(tailX, by + boxH);
    ctx.scale(0.92 + pop * 0.08, 0.92 + pop * 0.08);
    ctx.translate(-tailX, -(by + boxH));

    // Speech bubble body + pointer tail
    ctx.fillStyle = 'rgba(10, 6, 20, 0.92)';
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.roundRect(bx, by, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.moveTo(tailX - 12, by + boxH - 1);
    ctx.lineTo(tailX, by + boxH + 16);
    ctx.lineTo(tailX + 12, by + boxH - 1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Speaker header
    ctx.textAlign = 'left';
    ctx.font = '800 13px Segoe UI, sans-serif';
    ctx.fillStyle = accent;
    ctx.fillText(entry.speaker.toUpperCase(), bx + padX, by + 24);

    ctx.textAlign = 'right';
    ctx.font = '700 11px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
    ctx.fillText(`${idx + 1}/${banterData.lines.length}`, bx + boxW - padX, by + 23);

    // Dialogue text
    ctx.textAlign = 'left';
    ctx.font = '600 17px Segoe UI, sans-serif';
    ctx.fillStyle = '#ffffff';
    lines.forEach((ln, i) => {
      ctx.fillText(ln, bx + padX, by + 50 + i * lineH);
    });

    // Progress bar inside bottom edge so player sees it advances automatically
    const prog = Math.max(0, Math.min(1, lineTimer / lineDur));
    ctx.fillStyle = accent;
    ctx.fillRect(bx + 12, by + boxH - 5, (boxW - 24) * prog, 3);
    ctx.restore();
  }

  renderMatchSummary(ctx, s, canRetry, matchState = null, nowSec = 0) {
    const rankColors = { SS: '#ff5c8a', S: '#ffe066', A: '#66f0b0', B: '#66d9ff', C: '#ff7a66' };
    const rCol = rankColors[s.rank] || '#ffd98e';
    const hero = DRAGONS.find((d) => d.id === s.heroId) || DRAGONS[0];
    const elCol = hero.eyeColor || rCol;
    const w = 820;
    const h = 368;
    const x = (CANVAS_WIDTH - w) * 0.5;
    const y = 216;
    const cx = CANVAS_WIDTH * 0.5;

    ctx.save();
    // Deep radial cinematic backdrop focusing cleanly on the victory screen
    const scrim = ctx.createRadialGradient(cx, 340, 80, cx, 360, 740);
    scrim.addColorStop(0, 'rgba(18, 8, 34, 0.72)');
    scrim.addColorStop(1, 'rgba(4, 2, 10, 0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Top Victory / Defeat Title cleanly ABOVE the card (never clipped or hidden behind!)
    const mainTitle = (matchState && matchState.bannerText) || (s.won ? 'CHIẾN THẮNG!' : 'THẤT BẠI!');
    const subTitle = (matchState && matchState.subBannerText) || `${s.heroName.toUpperCase()} · ${s.label}`;
    ctx.textAlign = 'center';
    ctx.font = 'italic 900 54px Segoe UI, sans-serif';
    ctx.lineWidth = 10;
    ctx.strokeStyle = 'rgba(6, 2, 12, 0.95)';
    ctx.shadowColor = s.won ? '#ffbe40' : '#ff4538';
    ctx.shadowBlur = 24;
    ctx.strokeText(mainTitle, cx, 146);
    const titleG = ctx.createLinearGradient(cx, 102, cx, 152);
    if (s.won) {
      titleG.addColorStop(0, '#fff7d6');
      titleG.addColorStop(0.55, '#ffe066');
      titleG.addColorStop(1, '#ff9c38');
    } else {
      titleG.addColorStop(0, '#ffd4cc');
      titleG.addColorStop(1, '#ff4d38');
    }
    ctx.fillStyle = titleG;
    ctx.fillText(mainTitle, cx, 146);
    ctx.shadowBlur = 0;

    ctx.font = '800 15.5px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(240, 236, 255, 0.92)';
    ctx.strokeStyle = 'rgba(0,0,0,0.85)';
    ctx.lineWidth = 4;
    ctx.strokeText(subTitle, cx, 182);
    ctx.fillText(subTitle, cx, 182);

    // Subtle decorative horizontal light divider under subtitle
    const divG = ctx.createLinearGradient(cx - 240, 0, cx + 240, 0);
    divG.addColorStop(0, 'rgba(255,224,102,0)');
    divG.addColorStop(0.5, rCol);
    divG.addColorStop(1, 'rgba(255,224,102,0)');
    ctx.fillStyle = divG;
    ctx.fillRect(cx - 240, 196, 480, 2.5);

    // Rich gradient card body + double border
    const cardBg = ctx.createLinearGradient(x, y, x + w, y + h);
    cardBg.addColorStop(0, 'rgba(20, 10, 36, 0.96)');
    cardBg.addColorStop(0.5, 'rgba(11, 6, 22, 0.98)');
    cardBg.addColorStop(1, 'rgba(20, 11, 36, 0.96)');
    ctx.fillStyle = cardBg;
    ctx.strokeStyle = rCol;
    ctx.lineWidth = 2.6;
    ctx.shadowColor = rCol;
    ctx.shadowBlur = 28;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 18);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Inner hairline + golden corner brackets
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(x + 9, y + 9, w - 18, h - 18, 12);
    ctx.stroke();

    ctx.strokeStyle = rCol;
    ctx.lineWidth = 3;
    const cl = 18;
    [
      [x + 6, y + 6, 1, 1],
      [x + w - 6, y + 6, -1, 1],
      [x + 6, y + h - 6, 1, -1],
      [x + w - 6, y + h - 6, -1, -1],
    ].forEach(([px, py, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(px + dx * cl, py);
      ctx.lineTo(px, py);
      ctx.lineTo(px, py + dy * cl);
      ctx.stroke();
    });

    // Header gradient bar
    const hdrG = ctx.createLinearGradient(x, y, x + w, y);
    hdrG.addColorStop(0, s.won ? 'rgba(255, 200, 70, 0.22)' : 'rgba(255, 90, 70, 0.22)');
    hdrG.addColorStop(0.55, 'rgba(255, 255, 255, 0.04)');
    hdrG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = hdrG;
    ctx.beginPath();
    ctx.roundRect(x + 10, y + 10, w - 20, 44, [11, 11, 0, 0]);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.fillStyle = s.won ? '#ffe088' : '#ff8c78';
    ctx.font = '900 14.5px Segoe UI, sans-serif';
    ctx.fillText(`★  TỔNG KẾT TRẬN ĐẤU  ·  ${s.heroName.toUpperCase()}`, x + 28, y + 37);

    // Record pill on top-right
    ctx.fillStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.strokeStyle = 'rgba(255, 224, 136, 0.5)';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(x + w - 224, y + 18, 198, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe6be';
    ctx.font = '800 12px Segoe UI, sans-serif';
    ctx.fillText(`🏆 Kỷ lục: ${s.bestRank}  ·  ${s.totalWins} thắng`, x + w - 125, y + 36);

    // LEFT COLUMN: Dragon Portrait over pulsing elemental pedestal aura
    const pCx = x + 132;
    const pCy = y + 178;
    const auraR = 112 + Math.sin(nowSec * 3.5) * 6;
    const aura = ctx.createRadialGradient(pCx, pCy, 10, pCx, pCy, auraR);
    aura.addColorStop(0, elCol);
    aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(pCx, pCy, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    drawDragonPortrait(ctx, hero, pCx, pCy + Math.sin(nowSec * 3) * 4, 212, 194, false, s.won ? 'cast' : 'idle');

    // Subtle glowing pedestal ring beneath dragon
    ctx.save();
    ctx.strokeStyle = elCol;
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(pCx, y + 272, 76, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Vertical dividers
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(x + 252, y + 72);
    ctx.lineTo(x + 252, y + 286);
    ctx.moveTo(x + 438, y + 72);
    ctx.lineTo(x + 438, y + 286);
    ctx.stroke();

    // CENTER COLUMN: Rotating Halo + Rank Diamond Medallion + Score Bar
    const mCx = x + 345;
    const mCy = y + 158;
    ctx.save();
    ctx.translate(mCx, mCy);
    ctx.rotate(nowSec * 0.35);
    ctx.strokeStyle = rCol;
    ctx.globalAlpha = 0.26;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.save();
    ctx.translate(mCx, mCy);
    ctx.rotate(Math.PI * 0.25);
    const medG = ctx.createLinearGradient(-52, -52, 52, 52);
    medG.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
    medG.addColorStop(1, 'rgba(10, 5, 20, 0.85)');
    ctx.fillStyle = medG;
    ctx.strokeStyle = rCol;
    ctx.lineWidth = 3.4;
    ctx.shadowColor = rCol;
    ctx.shadowBlur = 24;
    ctx.beginPath();
    ctx.roundRect(-52, -52, 104, 104, 14);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-43, -43, 86, 86, 10);
    ctx.stroke();
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.fillStyle = rCol;
    ctx.shadowColor = rCol;
    ctx.shadowBlur = 16;
    ctx.font = s.rank.length > 1 ? 'italic 900 50px Segoe UI, sans-serif' : 'italic 900 68px Segoe UI, sans-serif';
    ctx.fillText(s.rank, mCx, mCy + 21);
    ctx.shadowBlur = 0;

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 14.5px Segoe UI, sans-serif';
    ctx.fillText(`ĐIỂM: ${s.score}`, mCx, y + 254);

    // Score progress bar toward SS (135)
    const sbW = 144;
    const sbX = mCx - sbW * 0.5;
    const sbY = y + 265;
    const sbP = Math.max(0, Math.min(1, s.score / 135));
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(sbX, sbY, sbW, 8, 4);
    ctx.fill();
    ctx.fillStyle = rCol;
    ctx.beginPath();
    ctx.roundRect(sbX, sbY, sbW * sbP, 8, 4);
    ctx.fill();

    // RIGHT COLUMN: 6 proportional stat rows with rounded meter bars
    const dmgScale = Math.max(1500, s.dmgDealt, s.dmgTaken) * 1.12;
    const stats = [
      ['Sát thương gây', s.dmgDealt, `${s.dmgDealt}`, dmgScale, '#ff8a5c'],
      ['Sát thương nhận', s.dmgTaken, `${s.dmgTaken}`, dmgScale, '#ff5c77'],
      ['Perfect Parry', s.parries, `${s.parries}`, Math.max(4, s.parries), '#ffe066'],
      ['Đỡ đòn (Guard)', s.guards, `${s.guards}`, Math.max(6, s.guards), '#66d9ff'],
      ['Tuyệt kỹ S4', s.ults, `${s.ults}`, Math.max(5, s.ults), '#c46bff'],
      ['Thời gian', Math.min(240, s.fightSec), `${s.fightSec}s`, 240, '#66f0b0'],
    ];
    stats.forEach(([label, num, valText, maxVal, col], i) => {
      const rx = x + 462;
      const ry = y + 88 + i * 33;
      const rw = 328;
      ctx.textAlign = 'left';
      ctx.font = '600 13px Segoe UI, sans-serif';
      ctx.fillStyle = 'rgba(230, 234, 250, 0.88)';
      ctx.fillText(label, rx, ry);

      ctx.textAlign = 'right';
      ctx.font = '800 14px Segoe UI, sans-serif';
      ctx.fillStyle = col;
      ctx.fillText(valText, rx + rw, ry);

      const p = num <= 0 ? 0 : Math.max(0.04, Math.min(1, num / maxVal));
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      ctx.beginPath();
      ctx.roundRect(rx, ry + 7, rw, 5, 3);
      ctx.fill();
      if (p > 0) {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(rx, ry + 7, rw * p, 5, 3);
        ctx.fill();
      }
    });

    // Footer strip with rank legend & glowing action button pill
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.beginPath();
    ctx.roundRect(x + 10, y + h - 68, w - 20, 58, [0, 0, 11, 11]);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.font = '600 11.5px Segoe UI, sans-serif';
    ctx.fillStyle = 'rgba(210, 215, 235, 0.78)';
    ctx.fillText('Mốc hạng:   SS ≥ 135   ·   S ≥ 95   ·   A ≥ 65   ·   B: Thắng   ·   C: Thua', cx, y + h - 49);

    const btnW = canRetry ? 460 : 340;
    const btnX = cx - btnW * 0.5;
    const btnY = y + h - 39;
    const pulse = 0.85 + Math.sin(nowSec * 5) * 0.15;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = 'rgba(255, 200, 80, 0.16)';
    ctx.strokeStyle = '#ffe088';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(btnX, btnY, btnW, 28, 14);
    ctx.fill();
    ctx.stroke();
    ctx.font = '800 13px Segoe UI, sans-serif';
    ctx.fillStyle = '#fff0c2';
    ctx.fillText(
      canRetry ? '▶ ENTER / SPACE / CLICK: Phục thù Ải này  ·  ESC: Menu' : '▶ ENTER / SPACE / CLICK: Về Menu chính',
      cx,
      btnY + 19
    );
    ctx.restore();
    ctx.restore();
  }

  _drawPlayerTopHud(ctx, f, x, alignRight, wins, matchState = null) {
    const totalW = 434;
    const avR = 32;
    const avCx = alignRight ? x + totalW - avR : x + avR;
    const avCy = 40;
    const barGap = 10;
    const w = totalW - avR * 2 - barGap;
    const bx = alignRight ? x : x + avR * 2 + barGap;
    const skew = alignRight ? -10 : 10;

    const hpRatio = Math.max(0, Math.min(1, f.hp / f.maxHp));
    const whiteRatio = Math.max(0, Math.min(1, f.whiteHp / f.maxHp));
    const manaRatio = Math.max(0, Math.min(1, f.mana / MANA.MAX));
    const elColor = f.dragon.eyeColor || '#ffd878';

    const makeSlant = (rx, ry, rw, rh, sk) => {
      const p = new Path2D();
      p.moveTo(rx + Math.max(0, sk), ry);
      p.lineTo(rx + rw + Math.max(0, sk), ry);
      p.lineTo(rx + rw - Math.min(0, sk), ry + rh);
      p.lineTo(rx - Math.min(0, sk), ry + rh);
      p.closePath();
      return p;
    };

    ctx.save();

    // Nameplate & Win Dots / Stage Counter
    ctx.font = '800 13.5px Segoe UI, sans-serif';
    ctx.fillStyle = f.dragon.isBoss ? '#ffe066' : '#fff0dc';
    ctx.textAlign = alignRight ? 'right' : 'left';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 4;
    ctx.fillText(`${f.playerId}: ${f.dragon.name}`, alignRight ? bx + w - 4 : bx + 8, 20);
    ctx.shadowBlur = 0;

    if (matchState && matchState.isCampaign) {
      ctx.font = '800 11px Segoe UI, sans-serif';
      ctx.textAlign = alignRight ? 'left' : 'right';
      ctx.fillStyle = alignRight
        ? (f.dragon.isBoss ? '#ff7448' : 'rgba(255, 224, 175, 0.90)')
        : '#7df5aa';
      const tag = alignRight
        ? `${Math.ceil(Math.max(0, f.hp))}/${f.maxHp}`
        : `ẢI ${(matchState.campaignStageNumber || 1)}/9`;
      ctx.fillText(tag, alignRight ? bx + 4 : bx + w - 4, 20);
    } else {
      for (let i = 0; i < 2; i++) {
        const dx = alignRight ? bx + i * 18 + 8 : bx + w - i * 18 - 8;
        ctx.beginPath();
        ctx.arc(dx, 15, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = i < wins ? '#ffd855' : 'rgba(255,255,255,0.18)';
        ctx.fill();
        ctx.strokeStyle = '#ffd855';
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // Slanted HP Bar with dark frame, white damage trail, elemental gradient & glass sheen
    const hpY = 26;
    const hpH = 22;
    const hpPath = makeSlant(bx, hpY, w, hpH, skew);
    ctx.save();
    ctx.fillStyle = 'rgba(10, 5, 16, 0.90)';
    ctx.fill(hpPath);
    ctx.clip(hpPath);

    // White trailing damage bar
    if (whiteRatio > 0) {
      ctx.fillStyle = 'rgba(255, 245, 230, 0.90)';
      const ww = (w + Math.abs(skew)) * whiteRatio;
      ctx.fillRect(alignRight ? bx + w - ww + Math.abs(skew) * 0.5 : bx, hpY, ww, hpH);
    }

    // Rich HP gradient fill
    if (hpRatio > 0) {
      const hpG = ctx.createLinearGradient(bx, hpY, bx + w, hpY);
      if (f.dragon.isBoss) {
        hpG.addColorStop(0, '#ff2a55');
        hpG.addColorStop(0.5, elColor);
        hpG.addColorStop(1, '#ffcf5c');
      } else if (alignRight) {
        hpG.addColorStop(0, '#ffefaa');
        hpG.addColorStop(1, elColor);
      } else {
        hpG.addColorStop(0, elColor);
        hpG.addColorStop(1, '#ffefaa');
      }
      ctx.fillStyle = hpG;
      const hw = (w + Math.abs(skew)) * hpRatio;
      ctx.fillRect(alignRight ? bx + w - hw + Math.abs(skew) * 0.5 : bx, hpY, hw, hpH);
    }

    // Hàn Sương Long passive: Ice Armor Shield overlay
    if (f.iceShieldHp > 0) {
      const shieldRatio = Math.min(0.35, f.iceShieldHp / f.maxHp);
      ctx.fillStyle = 'rgba(155, 246, 255, 0.85)';
      const sw = w * shieldRatio;
      ctx.fillRect(alignRight ? bx + w * (1 - hpRatio) : bx + Math.max(0, w * hpRatio - sw), hpY, sw, hpH);
    }

    // Glossy top highlight sheen
    const sheen = ctx.createLinearGradient(0, hpY, 0, hpY + hpH);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0.34)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.04)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.22)');
    ctx.fillStyle = sheen;
    ctx.fillRect(bx - 12, hpY, w + 24, hpH);

    // Subtle 25% HP notch ticks
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.lineWidth = 1.2;
    for (let t = 1; t < 4; t++) {
      const tx = bx + (w * t) / 4;
      ctx.beginPath();
      ctx.moveTo(tx + Math.max(0, skew) * 0.5, hpY);
      ctx.lineTo(tx - Math.min(0, skew) * 0.5, hpY + hpH);
      ctx.stroke();
    }
    ctx.restore();

    // Glowing HP Frame Outline
    ctx.strokeStyle = hpRatio <= 0.25 ? '#ff4d4d' : 'rgba(255, 224, 150, 0.85)';
    ctx.lineWidth = 2;
    ctx.stroke(hpPath);

    // Numeric HP inside bar for Player (white with crisp dark stroke so always readable even on low HP)
    if (!(matchState && matchState.isCampaign && alignRight)) {
      ctx.font = '800 11px Segoe UI, sans-serif';
      ctx.textAlign = alignRight ? 'left' : 'right';
      const hpTxt = `${Math.ceil(Math.max(0, f.hp))}/${f.maxHp}`;
      const tx = alignRight ? bx + 12 : bx + w - 8;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(6, 3, 10, 0.92)';
      ctx.strokeText(hpTxt, tx, hpY + 15);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(hpTxt, tx, hpY + 15);
    }

    // Slanted Glowing Mana Bar
    const mw = w * 0.80;
    const mx = alignRight ? bx + (w - mw) : bx;
    const my = 52;
    const mh = 11;
    const manaPath = makeSlant(mx, my, mw, mh, skew * 0.6);

    ctx.save();
    ctx.fillStyle = 'rgba(8, 12, 24, 0.90)';
    ctx.fill(manaPath);
    ctx.clip(manaPath);
    if (manaRatio > 0) {
      const mg = ctx.createLinearGradient(mx, my, mx + mw, my);
      mg.addColorStop(0, '#1d6bff');
      mg.addColorStop(0.55, '#38c8ff');
      mg.addColorStop(1, '#a8f8ff');
      ctx.fillStyle = mg;
      const mfw = (mw + 8) * manaRatio;
      ctx.fillRect(alignRight ? mx + mw - mfw + 4 : mx, my, mfw, mh);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
      ctx.fillRect(mx - 6, my, mw + 12, 4);
    }
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.lineWidth = 1.2;
    for (let s = 1; s < 4; s++) {
      const sx = mx + (mw * s) / 4;
      ctx.beginPath();
      ctx.moveTo(sx, my);
      ctx.lineTo(sx, my + mh);
      ctx.stroke();
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(130, 225, 255, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.stroke(manaPath);

    // Numeric MP next to mana bar when space is free
    const mpText = `${Math.floor(f.mana)}`;
    ctx.font = '800 10px Segoe UI, sans-serif';
    ctx.fillStyle = '#9ceeff';
    ctx.textAlign = alignRight ? 'right' : 'left';

    // Active Pure-Element Status Badge (or MP readout if no status)
    let statusLabel = null;
    let statusCol = '#ffffff';
    if (f.freezeTimer > 0) { statusLabel = 'ĐÓNG BĂNG'; statusCol = '#8cf6ff'; }
    else if (f.earthDomeTimer > 0) { statusLabel = 'VÒM ĐẤT'; statusCol = '#ffb845'; }
    else if (f.state === 'STUN') { statusLabel = 'CHOÁNG'; statusCol = '#ffe066'; }
    else if (f.boltOverdriveTimer > 0) { statusLabel = 'LÔI ẤN⚡'; statusCol = '#d488ff'; }
    else if (f.iceShieldHp > 0) { statusLabel = `GIÁP +${Math.ceil(f.iceShieldHp)}`; statusCol = '#7aeaff'; }
    else if (f.rootTimer > 0) { statusLabel = 'ĐÓNG CỨNG'; statusCol = '#a8f0ff'; }
    else if (f.burnTimer > 0) { statusLabel = 'THIÊU ĐỐT'; statusCol = '#ff6a26'; }
    else if (f.shockTimer > 0) { statusLabel = 'ĐIỆN GIẬT'; statusCol = '#d488ff'; }
    else if (f.slowTimer > 0) { statusLabel = 'LÀM CHẬM'; statusCol = '#5ee6ff'; }

    if (statusLabel) {
      const sbx = alignRight ? mx - 74 : mx + mw + 8;
      ctx.fillStyle = statusCol;
      ctx.beginPath();
      ctx.roundRect(sbx, 50, 68, 15, 4);
      ctx.fill();
      ctx.fillStyle = '#08030a';
      ctx.font = '900 9.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(statusLabel, sbx + 34, 61);
    } else {
      ctx.fillText(`${mpText} MP`, alignRight ? mx - 8 : mx + mw + 8, 61);
    }

    // Circular Avatar Portrait Medallion with glowing double ring!
    ctx.save();
    ctx.beginPath();
    ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
    ctx.fillStyle = '#0d0718';
    ctx.fill();
    ctx.save();
    ctx.clip();
    const avBg = ctx.createRadialGradient(avCx, avCy, 4, avCx, avCy, avR);
    avBg.addColorStop(0, elColor);
    avBg.addColorStop(1, '#090410');
    ctx.globalAlpha = 0.45;
    ctx.fillStyle = avBg;
    ctx.fillRect(avCx - avR, avCy - avR, avR * 2, avR * 2);
    ctx.globalAlpha = 1;

    const spr = f.dragon.isNpc
      ? getNpcSprite(f.dragon.id)
      : (isSpriteReady(DRAGON_SPRITES[f.dragon.id]) ? DRAGON_SPRITES[f.dragon.id] : DRAGON_CAST_SPRITES[f.dragon.id]);
    if (isSpriteReady(spr)) {
      const [rx, ry, rw, rh] = FACE_CROPS[f.dragon.id] || [0.35, 0.05, 0.40, 0.40];
      const sx = spr.naturalWidth * rx;
      const sy = spr.naturalHeight * ry;
      const sw = Math.min(spr.naturalWidth - sx, spr.naturalWidth * rw);
      const sh = Math.min(spr.naturalHeight - sy, spr.naturalHeight * rh);
      // Contain-fit so the full head, horns & jaw fit cleanly inside the circular avatar
      const sc = Math.min((avR * 2.04) / sw, (avR * 2.04) / sh);
      const dw = sw * sc;
      const dh = sh * sc;
      ctx.save();
      ctx.translate(avCx, avCy);
      if (alignRight) ctx.scale(-1, 1);
      ctx.drawImage(spr, sx, sy, sw, sh, -dw * 0.5, -dh * 0.5, dw, dh);
      ctx.restore();
    }
    ctx.restore();

    ctx.strokeStyle = f.dragon.isBoss ? '#ff5c45' : elColor;
    ctx.lineWidth = 3;
    ctx.shadowColor = f.dragon.isBoss ? '#ff5c45' : elColor;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(avCx, avCy, avR - 3, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  renderStageLadder(ctx, npcs, defeatedIdx, nextIdx, heroDragon, timer, duration, nowSec) {
    const chTitles = [
      { label: 'CHƯƠNG I · THUNG LŨNG TRO TÀN', col: '#ff7a45' },
      { label: 'CHƯƠNG II · VỰC SÂU BĂNG GIÁ', col: '#45d4ff' },
      { label: 'CHƯƠNG III · ĐỈNH THÁNH ĐIỆN', col: '#d075ff' },
    ];
    const fromCh = Math.floor(Math.max(0, defeatedIdx) / 3);
    const toCh = Math.floor(Math.min(npcs.length - 1, nextIdx) / 3);
    const isChapterShift = toCh !== fromCh;
    const nextNpc = npcs[nextIdx];

    // Smooth right-to-left page slide when entering a new chapter (1.0s -> 2.1s)
    let slide = 0;
    if (isChapterShift) {
      const rawSlide = Math.max(0, Math.min(1, (timer - 1.0) / 1.1));
      slide = rawSlide < 0.5
        ? 4 * rawSlide * rawSlide * rawSlide
        : 1 - Math.pow(-2 * rawSlide + 2, 3) / 2;
    }

    ctx.save();
    const bg = ctx.createRadialGradient(CANVAS_WIDTH * 0.5, 320, 60, CANVAS_WIDTH * 0.5, 360, 780);
    bg.addColorStop(0, 'rgba(28, 12, 46, 0.95)');
    bg.addColorStop(1, 'rgba(6, 3, 12, 0.99)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Header
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe088';
    ctx.shadowColor = 'rgba(255, 160, 50, 0.5)';
    ctx.shadowBlur = 16;
    ctx.font = '900 28px Segoe UI, sans-serif';
    ctx.fillText(
      isChapterShift ? `CHƯƠNG ${fromCh + 1} HOÀN THÀNH  →  CHƯƠNG ${toCh + 1}` : `CHƯƠNG ${toCh + 1} · ẢNH ĐỐI THỦ`,
      CANVAS_WIDTH * 0.5,
      82
    );
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(220, 232, 255, 0.86)';
    ctx.font = '700 14.5px Segoe UI, sans-serif';
    ctx.fillText(
      `Đã hạ gục ${defeatedIdx + 1}/${npcs.length}  ·  Mục tiêu kế tiếp: ${nextNpc ? nextNpc.name.toUpperCase() : ''}`,
      CANVAS_WIDTH * 0.5,
      110
    );

    // Helper: draw one 3-monster chapter page at horizontal offset `offsetX`
    const drawChapterPage = (chIdx, offsetX) => {
      const info = chTitles[chIdx] || chTitles[0];
      const cardW = 248;
      const cardH = 260;
      const gap = 36;
      const totalW = cardW * 3 + gap * 2;
      const startX = (CANVAS_WIDTH - totalW) * 0.5 + offsetX;
      const rowY = 176;

      ctx.save();
      ctx.textAlign = 'center';
      ctx.fillStyle = info.col;
      ctx.font = '900 15px Segoe UI, sans-serif';
      ctx.fillText(info.label, startX + totalW * 0.5, rowY - 18);

      ctx.strokeStyle = info.col;
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(startX, rowY - 8);
      ctx.lineTo(startX + totalW, rowY - 8);
      ctx.stroke();
      ctx.globalAlpha = 1;

      for (let s = 0; s < 3; s++) {
        const idx = chIdx * 3 + s;
        const npc = npcs[idx];
        if (!npc) continue;
        const cx = startX + s * (cardW + gap);
        const cy = rowY + 8;
        const isDead = idx <= defeatedIdx;
        const justKilled = idx === defeatedIdx;
        const isNext = idx === nextIdx;

        ctx.save();
        if (isNext) {
          const pulse = 0.8 + Math.sin(nowSec * 7) * 0.2;
          ctx.shadowColor = '#ffe066';
          ctx.shadowBlur = 26 * pulse;
        }
        ctx.fillStyle = isNext ? 'rgba(44, 26, 14, 0.96)' : (isDead ? 'rgba(14, 8, 16, 0.90)' : 'rgba(18, 12, 32, 0.94)');
        ctx.strokeStyle = isNext ? '#ffe066' : (isDead ? '#ff3c3c' : 'rgba(255,255,255,0.24)');
        ctx.lineWidth = isNext ? 3.5 : (isDead ? 2.2 : 1.6);
        ctx.beginPath();
        ctx.roundRect(cx, cy, cardW, cardH, 16);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        // NPC full portrait centered cleanly inside the card
        const spr = getNpcSprite(npc.id);
        if (isSpriteReady(spr)) {
          ctx.save();
          if (isDead) ctx.globalAlpha = 0.34;
          const sc = Math.min((cardW - 24) / spr.naturalWidth, 178 / spr.naturalHeight);
          const dw = spr.naturalWidth * sc;
          const dh = spr.naturalHeight * sc;
          ctx.drawImage(spr, cx + (cardW - dw) * 0.5, cy + 28 + (178 - dh) * 0.5, dw, dh);
          ctx.restore();
        }

        // Boss crown tag
        if (npc.isBoss) {
          ctx.fillStyle = isDead ? '#aa4444' : '#ff9c38';
          ctx.font = '900 11.5px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('★ BOSS CHƯƠNG ★', cx + cardW * 0.5, cy + 22);
        } else {
          ctx.fillStyle = 'rgba(210, 220, 240, 0.65)';
          ctx.font = '800 11px Segoe UI, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(`ẢI ${idx + 1}`, cx + cardW * 0.5, cy + 22);
        }

        // Nameplate
        ctx.textAlign = 'center';
        ctx.fillStyle = isDead ? 'rgba(255,180,180,0.65)' : (isNext ? '#ffe680' : '#f2f4ff');
        ctx.font = '900 15px Segoe UI, sans-serif';
        ctx.fillText(npc.name.toUpperCase(), cx + cardW * 0.5, cy + cardH - 20);

        // Bloody 3-Claw Slash Mark (using user-supplied PNG asset) stamped across defeated NPCs!
        if (isDead && isSpriteReady(CLAW_SLASH_IMG)) {
          const reveal = justKilled ? Math.max(0, Math.min(1, timer / 0.36)) : 1;
          const slam = justKilled ? (1.28 - reveal * 0.28) : 1;
          const markW = 196;
          const markH = markW * (CLAW_SLASH_IMG.naturalHeight / CLAW_SLASH_IMG.naturalWidth);
          ctx.save();
          ctx.translate(cx + cardW * 0.5, cy + cardH * 0.48);
          ctx.scale(slam, slam);
          ctx.beginPath();
          // Reveal top-to-bottom so the claws slash downward from top-right to bottom-left
          ctx.rect(-markW * 0.55, -markH * 0.55, markW * 1.1, markH * 1.1 * reveal);
          ctx.clip();
          ctx.shadowColor = 'rgba(180, 0, 15, 0.85)';
          ctx.shadowBlur = 12;
          ctx.drawImage(CLAW_SLASH_IMG, -markW * 0.5, -markH * 0.5, markW, markH);
          ctx.restore();
        }

        // "TIẾP THEO ▶" badge beneath next target
        if (isNext) {
          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.roundRect(cx + 42, cy + cardH + 14, cardW - 84, 30, 15);
          ctx.fill();
          ctx.fillStyle = '#120804';
          ctx.font = '900 12.5px Segoe UI, sans-serif';
          ctx.fillText('TIẾP THEO ▶', cx + cardW * 0.5, cy + cardH + 34);
        }
        ctx.restore();
      }
      ctx.restore();
    };

    // Clip sliding stage cleanly inside canvas
    ctx.save();
    if (isChapterShift) {
      drawChapterPage(fromCh, -slide * CANVAS_WIDTH);
      drawChapterPage(toCh, (1 - slide) * CANVAS_WIDTH);
    } else {
      drawChapterPage(toCh, 0);
    }
    ctx.restore();

    // Bottom Auto-advance bar & prompt
    const barW = 480;
    const barX = (CANVAS_WIDTH - barW) * 0.5;
    const barY = 588;
    const p = Math.max(0, Math.min(1, timer / Math.max(0.1, duration)));
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 6, 3);
    ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * p, 6, 3);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffe5b4';
    ctx.font = '800 13px Segoe UI, sans-serif';
    ctx.fillText('Tự động vào ải tiếp theo...  (SPACE / ENTER / CLICK: Vào ngay)', CANVAS_WIDTH * 0.5, 622);
    ctx.restore();
  }

  _drawSkillBar(ctx, f, startX, y, nowSec) {
    const slotW = 104;
    const slotH = 56;
    const gap = 8;

    const gestureIcons = f.dragon.isNpc
      ? ['⚔ AI·S1', '⚔ AI·S2', '★ AI·S3']
      : ['👍 S1', '🤘 S2', '🖖 S3', '🖕 S4'];
    ctx.save();
    f.dragon.skills.forEach((sk, i) => {
      const x = startX + i * (slotW + gap);
      const cd = f.cooldowns[i];
      const willAdapt = f.lastSkillSlot === sk.slot;
      const manaCost = Math.round(sk.mana * (willAdapt ? 1.25 : 1.0));
      const ready = cd <= 0 && f.mana >= manaCost;
      const col = getElementColor(sk.element);

      ctx.fillStyle = ready ? 'rgba(18, 8, 22, 0.9)' : 'rgba(10, 5, 12, 0.68)';
      ctx.beginPath();
      ctx.roundRect(x, y, slotW, slotH, 6);
      ctx.fill();

      if (willAdapt) {
        const pulse = 0.5 + 0.5 * Math.sin(nowSec * 12);
        ctx.strokeStyle = `rgba(255, 80, 80, ${0.4 + pulse * 0.6})`;
        ctx.lineWidth = 2.5;
      } else {
        ctx.strokeStyle = ready ? col : 'rgba(255, 255, 255, 0.18)';
        ctx.lineWidth = ready ? 2 : 1;
      }
      ctx.stroke();

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x + 14, y + 16, 6, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ready ? '#ffffff' : 'rgba(255,255,255,0.45)';
      ctx.font = '800 10.5px Segoe UI, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${gestureIcons[i]} · ${manaCost}M`, x + 23, y + 20);

      ctx.font = '600 10px Segoe UI, sans-serif';
      ctx.fillStyle = ready ? '#ffe6cc' : 'rgba(255,255,255,0.4)';
      ctx.fillText(sk.name.slice(0, 14), x + 8, y + 37);

      if (willAdapt) {
        ctx.fillStyle = '#ff6666';
        ctx.font = '900 9px Segoe UI, sans-serif';
        ctx.fillText('⚠ NHỜN (-20%)', x + 8, y + 51);
      } else if (cd > 0) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.fillRect(x, y, slotW, slotH);
        ctx.fillStyle = '#ffffff';
        ctx.font = '900 18px Segoe UI, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${cd.toFixed(1)}s`, x + slotW * 0.5, y + 35);
      } else {
        const tag = sk.isUltimate
          ? '★ TUYỆT KỸ'
          : (sk.blockInteraction === 'guard_break'
            ? '⚡ PHÁ GIÁP'
            : (sk.sureHit ? '✦ TỰ KHÓA' : '○ CÓ THỂ NÉ'));
        ctx.fillStyle = sk.isUltimate ? '#ffe066' : (sk.sureHit ? 'rgba(130, 255, 190, 0.85)' : 'rgba(255, 220, 150, 0.72)');
        ctx.font = '700 8.5px Segoe UI, sans-serif';
        ctx.fillText(tag, x + 8, y + 51);
      }
    });
    ctx.restore();
  }
}

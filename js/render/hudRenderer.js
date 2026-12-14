import { CANVAS_WIDTH, CANVAS_HEIGHT, MANA, ELEMENTS } from '../config/constants.js';
import { DRAGONS, DRAGON_SPRITES, DRAGON_ATTACK_SPRITES, DRAGON_CAST_SPRITES, VFX_SPRITES, MENU_NPC_SPRITES, isSpriteReady } from '../config/dragons.js';
import { getElementColor } from '../combat/elements.js';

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
    const TOTAL = storyData.duration || chapters[chapters.length - 1].end || 10.0;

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
    const alpha = localT < 0.75
      ? localT / 0.75
      : (localT > dur - 0.65 ? Math.max(0, (dur - localT) / 0.65) : 1);

    ctx.save();
    const bg = ctx.createRadialGradient(CANVAS_WIDTH * 0.5, 265, 50, CANVAS_WIDTH * 0.5, 340, 780);
    bg.addColorStop(0, 'rgba(30, 12, 44, 0.92)');
    bg.addColorStop(1, 'rgba(5, 2, 10, 0.98)');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Floating elemental embers
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 18; i++) {
      const p = (nowSec * 0.24 + i * 0.17) % 1;
      const ex = ((i * 97 + Math.sin(nowSec * 0.8 + i) * 35) % CANVAS_WIDTH + CANVAS_WIDTH) % CANVAS_WIDTH;
      const ey = CANVAS_HEIGHT - p * CANVAS_HEIGHT;
      ctx.globalAlpha = Math.sin(p * Math.PI) * 0.42;
      ctx.fillStyle = ch.accent || '#ffd98e';
      ctx.beginPath();
      ctx.arc(ex, ey, 2.2 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Dynamic Story Visual Stage (y = 70..385)
    ctx.save();
    ctx.globalAlpha = alpha;
    const cx = CANVAS_WIDTH * 0.5;
    const cy = 236;

    if (ch.visual === 'HERO_SOLO' && d1) {
      // Selected Hero Dragon posing heroically over glowing elemental aura + signature VFX
      const sigVfxKey = d1.element === 'FIRE' ? 'fire_s3'
        : (d1.element === 'ICE' ? 'ice_s3'
          : (d1.element === 'BOLT' ? 'bolt_s2'
            : (d1.element === 'WIND' ? 'wind_s2' : 'earth_s3')));
      const vfxSpr = VFX_SPRITES[sigVfxKey];
      if (isSpriteReady(vfxSpr)) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(nowSec * 0.45);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.52 * alpha;
        ctx.drawImage(vfxSpr, -128, -128, 256, 256);
        ctx.restore();
      }
      const heroSpr = isSpriteReady(DRAGON_CAST_SPRITES[d1.id]) ? DRAGON_CAST_SPRITES[d1.id] : DRAGON_SPRITES[d1.id];
      if (isSpriteReady(heroSpr)) {
        const crop = d1.castCrop || [0, 0, heroSpr.naturalWidth, heroSpr.naturalHeight];
        const [sx, sy, sw, sh] = crop;
        const sc = Math.min(340 / sw, 265 / sh);
        ctx.save();
        ctx.shadowColor = d1.eyeColor;
        ctx.shadowBlur = 28;
        ctx.drawImage(heroSpr, sx, sy, sw, sh, cx - sw * sc * 0.5, cy - sh * sc * 0.5 + Math.sin(nowSec * 3.2) * 6, sw * sc, sh * sc);
        ctx.restore();
      }
    } else if (ch.visual === 'BOSS_PREVIEW' && d1) {
      // Hero Dragon on Left facing the 3 Chapter Bosses on Right!
      const heroSpr = isSpriteReady(DRAGON_CAST_SPRITES[d1.id]) ? DRAGON_CAST_SPRITES[d1.id] : DRAGON_SPRITES[d1.id];
      if (isSpriteReady(heroSpr)) {
        const crop = d1.castCrop || [0, 0, heroSpr.naturalWidth, heroSpr.naturalHeight];
        const [sx, sy, sw, sh] = crop;
        const sc = Math.min(280 / sw, 230 / sh);
        ctx.save();
        ctx.shadowColor = d1.eyeColor;
        ctx.shadowBlur = 24;
        ctx.drawImage(heroSpr, sx, sy, sw, sh, cx - 350, cy - sh * sc * 0.5 + Math.sin(nowSec * 3) * 5, sw * sc, sh * sc);
        ctx.restore();
      }
      const bosses = [
        { img: MENU_NPC_SPRITES.c1_cerberus, x: cx + 95, y: cy + 16, h: 175, col: '#ff5522' },
        { img: MENU_NPC_SPRITES.c2_hydra, x: cx + 235, y: cy + 8, h: 185, col: '#45d4ff' },
        { img: MENU_NPC_SPRITES.c3_chaos_dragon, x: cx + 365, y: cy - 8, h: 215, col: '#c46bff' },
      ];
      bosses.forEach((b) => {
        if (isSpriteReady(b.img)) {
          const bw = b.h * (b.img.naturalWidth / b.img.naturalHeight);
          ctx.save();
          ctx.translate(b.x, b.y);
          ctx.scale(-1, 1);
          ctx.shadowColor = b.col;
          ctx.shadowBlur = 18;
          ctx.drawImage(b.img, -bw * 0.5, -b.h * 0.5, bw, b.h);
          ctx.restore();
        }
      });
    } else {
      // VERSUS_CLASH: Selected P1 Dragon vs Selected P2 Dragon!
      const p1D = d1 || DRAGONS[0];
      const p2D = d2 || DRAGONS[1];
      const s1 = isSpriteReady(DRAGON_CAST_SPRITES[p1D.id]) ? DRAGON_CAST_SPRITES[p1D.id] : DRAGON_SPRITES[p1D.id];
      const s2 = isSpriteReady(DRAGON_CAST_SPRITES[p2D.id]) ? DRAGON_CAST_SPRITES[p2D.id] : DRAGON_SPRITES[p2D.id];

      if (isSpriteReady(VFX_SPRITES.bolt_magic_circle)) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(nowSec * 0.65);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.52 * alpha;
        ctx.drawImage(VFX_SPRITES.bolt_magic_circle, -102, -102, 204, 204);
        ctx.restore();
      }
      if (isSpriteReady(s1)) {
        const [sx, sy, sw, sh] = p1D.castCrop || [0, 0, s1.naturalWidth, s1.naturalHeight];
        const sc = Math.min(285 / sw, 235 / sh);
        ctx.save();
        ctx.shadowColor = p1D.eyeColor;
        ctx.shadowBlur = 24;
        ctx.drawImage(s1, sx, sy, sw, sh, cx - 350, cy - sh * sc * 0.5 + Math.sin(nowSec * 3.2) * 5, sw * sc, sh * sc);
        ctx.restore();
      }
      if (isSpriteReady(s2)) {
        const [sx, sy, sw, sh] = p2D.castCrop || [0, 0, s2.naturalWidth, s2.naturalHeight];
        const sc = Math.min(285 / sw, 235 / sh);
        ctx.save();
        ctx.translate(cx + 215, cy + Math.sin(nowSec * 3.2 + 1.4) * 5);
        ctx.scale(-1, 1);
        ctx.shadowColor = p2D.eyeColor;
        ctx.shadowBlur = 24;
        ctx.drawImage(s2, sx, sy, sw, sh, -sw * sc * 0.5, -sh * sc * 0.5, sw * sc, sh * sc);
        ctx.restore();
      }
      ctx.fillStyle = '#ffe066';
      ctx.font = 'italic 900 34px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('VS', cx, cy + 12);
    }

    // Story Narrative Box
    ctx.textAlign = 'center';
    ctx.fillStyle = ch.accent;
    ctx.font = '800 13.5px Segoe UI, sans-serif';
    ctx.fillText(ch.kicker, cx, 412);

    ctx.fillStyle = '#fff5e4';
    ctx.shadowColor = ch.accent;
    ctx.shadowBlur = 18;
    ctx.font = '900 32px Segoe UI, sans-serif';
    ctx.fillText(ch.title, cx, 454);
    ctx.shadowBlur = 0;

    ctx.font = '600 17.5px Segoe UI, sans-serif';
    ch.lines.forEach((ln, li) => {
      const lineAlpha = Math.max(0, Math.min(1, (localT - li * 0.4) / 0.6)) * alpha;
      ctx.save();
      ctx.globalAlpha = lineAlpha;
      ctx.fillStyle = 'rgba(248, 238, 226, 0.94)';
      ctx.fillText(ln, cx, 496 + li * 30);
      ctx.restore();
    });
    ctx.restore();

    // Progress Bar & Skip Prompt
    const barW = 480;
    const barX = (CANVAS_WIDTH - barW) * 0.5;
    const barY = 586;
    const prog = Math.min(1, storyTimer / TOTAL);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 5, 3);
    ctx.fill();
    ctx.fillStyle = ch.accent;
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW * prog, 5, 3);
    ctx.fill();

    const pulse = 0.72 + Math.sin(nowSec * 4.5) * 0.28;
    ctx.save();
    ctx.globalAlpha = pulse;
    ctx.fillStyle = 'rgba(28, 12, 42, 0.88)';
    ctx.strokeStyle = '#ffd98e';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(cx - 210, 608, 420, 38, 19);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe5b4';
    ctx.font = '800 13.5px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('▶ CLICK · SPACE · ENTER · ✊ NẮM ĐẤM ĐỂ VÀO TRẬN', cx, 632);
    ctx.restore();

    ctx.restore();
  }

  renderSelectScreen(ctx, selectState, nowSec, gameMode = 'VERSUS') {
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

  _drawPlayerTopHud(ctx, f, x, alignRight, wins, matchState = null) {
    const w = 430;
    const hpRatio = Math.max(0, f.hp / f.maxHp);
    const whiteRatio = Math.max(0, f.whiteHp / f.maxHp);
    const manaRatio = Math.max(0, f.mana / MANA.MAX);

    ctx.save();
    ctx.font = '800 14px Segoe UI, sans-serif';
    ctx.fillStyle = f.dragon.isBoss ? '#ffe066' : '#ffe8cc';
    ctx.textAlign = alignRight ? 'right' : 'left';
    ctx.fillText(`${f.playerId}: ${f.dragon.name}`, alignRight ? x + w : x, 20);

    if (matchState && matchState.isCampaign) {
      // Campaign progress badge (9 stages) instead of BO3 dots
      ctx.font = '800 11px Segoe UI, sans-serif';
      ctx.textAlign = alignRight ? 'left' : 'right';
      ctx.fillStyle = alignRight
        ? (f.dragon.isBoss ? '#ff6a3d' : 'rgba(255, 220, 165, 0.82)')
        : '#7df5aa';
      const tag = alignRight
        ? `${Math.ceil(Math.max(0, f.hp))}/${f.maxHp} HP`
        : `ẢI ${(matchState.campaignStageNumber || 1)}/9`;
      ctx.fillText(tag, alignRight ? x + 4 : x + w - 4, 20);
    } else {
      for (let i = 0; i < 2; i++) {
        const dx = alignRight ? x + i * 18 + 8 : x + w - i * 18 - 8;
        ctx.beginPath();
        ctx.arc(dx, 15, 5.5, 0, Math.PI * 2);
        ctx.fillStyle = i < wins ? '#ffd855' : 'rgba(255,255,255,0.2)';
        ctx.fill();
        ctx.strokeStyle = '#ffd855';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    ctx.fillStyle = 'rgba(10, 4, 12, 0.85)';
    ctx.fillRect(x, 26, w, 22);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(alignRight ? x + w * (1 - whiteRatio) : x, 26, w * whiteRatio, 22);
    ctx.fillStyle = f.dragon.eyeColor;
    ctx.fillRect(alignRight ? x + w * (1 - hpRatio) : x, 26, w * hpRatio, 22);

    // Hàn Sương Long passive: Ice Armor Shield indicator on HP bar!
    if (f.iceShieldHp > 0) {
      const shieldRatio = Math.min(0.35, f.iceShieldHp / f.maxHp);
      ctx.fillStyle = 'rgba(140, 244, 255, 0.85)';
      ctx.fillRect(alignRight ? x + w * (1 - hpRatio) : x + w * Math.max(0, hpRatio - shieldRatio), 26, w * shieldRatio, 22);
    }

    ctx.strokeStyle = 'rgba(255, 210, 150, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, 26, w, 22);

    const mw = w * 0.78;
    const mx = alignRight ? x + (w - mw) : x;
    ctx.fillStyle = 'rgba(10, 4, 12, 0.82)';
    ctx.fillRect(mx, 52, mw, 11);
    ctx.fillStyle = '#38b6ff';
    ctx.fillRect(alignRight ? mx + mw * (1 - manaRatio) : mx, 52, mw * manaRatio, 11);
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.65)';
    ctx.lineWidth = 1.5;
    for (let s = 1; s < 4; s++) {
      ctx.beginPath();
      ctx.moveTo(mx + (mw * s) / 4, 52);
      ctx.lineTo(mx + (mw * s) / 4, 63);
      ctx.stroke();
    }

    // Active Pure-Element Status Badge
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
      const bx = alignRight ? mx - 76 : mx + mw + 8;
      ctx.fillStyle = statusCol;
      ctx.beginPath();
      ctx.roundRect(bx, 50, 68, 16, 4);
      ctx.fill();
      ctx.fillStyle = '#08030a';
      ctx.font = '900 9.5px Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(statusLabel, bx + 34, 62);
    }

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

import { CANVAS_WIDTH, CANVAS_HEIGHT, ARENA } from '../config/constants.js';
import { ASSET_VER, isSpriteReady } from '../config/dragons.js';

const ARENA_BG_IMAGES = {};
for (let i = 1; i <= 5; i++) {
  const img = new Image();
  img.src = `assets/arenas/bg_${i}.jpg?v=${ASSET_VER}`;
  ARENA_BG_IMAGES[i] = img;
}

/**
 * Renders 5 high-detail illustrated battlefields (assets/arenas/bg_1..5.jpg)
 * layered with live 60 FPS atmospheric weather (embers, snow, void sparks,
 * bamboo fireflies, storm rain & sky lightning flashes).
 *
 * - Campaign Mode: Fixed 1, 2, 3 for Chapters 1, 2, 3.
 * - Solo 2P Mode: Randomly picks among all 5 maps every round.
 */
export class ArenaRenderer {
  constructor() {
    this.time = 0;
    this.chapterTheme = 1;

    this.particles = Array.from({ length: 42 }, (_, i) => ({
      x: Math.random() * CANVAS_WIDTH,
      y: Math.random() * ARENA.GROUND_Y,
      r: 1.2 + Math.random() * 2.4,
      vx: -18 - Math.random() * 26,
      vy: -8 - Math.random() * 14,
      phase: Math.random() * Math.PI * 2,
      idx: i,
    }));
  }

  update(dt) {
    this.time += dt;
    for (const p of this.particles) {
      if (this.chapterTheme === 2) {
        p.x += (-32 + Math.sin(this.time * 2 + p.phase) * 18) * dt;
        p.y += (58 + p.r * 16) * dt;
        if (p.y > ARENA.GROUND_Y) { p.y = -8; p.x = Math.random() * CANVAS_WIDTH; }
        if (p.x < -10) p.x = CANVAS_WIDTH + 10;
      } else if (this.chapterTheme === 3) {
        p.x -= 240 * dt;
        p.y += 660 * dt;
        if (p.y > ARENA.GROUND_Y) { p.y = -15; p.x = Math.random() * (CANVAS_WIDTH + 220); }
        if (p.x < -20) p.x = CANVAS_WIDTH + 20;
      } else if (this.chapterTheme === 4) {
        if (p.idx % 2 === 0) {
          p.x -= (35 + Math.sin(this.time * 2 + p.phase) * 14) * dt;
          p.y += (26 + p.r * 8) * dt;
          if (p.y > ARENA.GROUND_Y) { p.y = -8; p.x = Math.random() * CANVAS_WIDTH; }
          if (p.x < -10) p.x = CANVAS_WIDTH + 10;
        } else {
          p.x += Math.sin(this.time * 1.6 + p.phase) * 22 * dt;
          p.y -= 14 * dt;
          if (p.y < 140) { p.y = ARENA.GROUND_Y - 12; p.x = Math.random() * CANVAS_WIDTH; }
        }
      } else {
        p.x += (p.vx + Math.sin(this.time * 2 + p.phase) * 12) * dt;
        p.y += p.vy * dt;
        if (p.x < -10) p.x = CANVAS_WIDTH + 10;
        if (p.y < -10) { p.y = ARENA.GROUND_Y - 10; p.x = Math.random() * CANVAS_WIDTH; }
      }
    }
  }

  setChapterTheme(ch) {
    this.chapterTheme = (ch >= 1 && ch <= 5) ? ch : 1;
  }

  setRandomSoloTheme() {
    const pool = [1, 2, 3, 4, 5].filter((id) => id !== this.chapterTheme);
    this.chapterTheme = pool[Math.floor(Math.random() * pool.length)];
    return this.chapterTheme;
  }

  render(ctx) {
    const bgImg = ARENA_BG_IMAGES[this.chapterTheme];
    if (isSpriteReady(bgImg)) {
      ctx.drawImage(bgImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    } else {
      ctx.fillStyle = '#120816';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }

    // Subtle atmospheric contrast vignette so fighters & VFX pop cleanly
    const vig = ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    vig.addColorStop(0, 'rgba(6, 2, 12, 0.22)');
    vig.addColorStop(0.55, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, 'rgba(4, 1, 8, 0.26)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Subtle ground horizon line so fighter footing reads clearly
    const rim = ctx.createLinearGradient(0, ARENA.GROUND_Y, CANVAS_WIDTH, ARENA.GROUND_Y);
    rim.addColorStop(0, 'rgba(255,255,255,0)');
    rim.addColorStop(0.5, 'rgba(255,255,255,0.22)');
    rim.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rim;
    ctx.fillRect(0, ARENA.GROUND_Y, CANVAS_WIDTH, 2);

    this._drawWeather(ctx);
  }

  _drawWeather(ctx) {
    ctx.save();
    if (this.chapterTheme === 3) {
      // c3.png: Stormy Sky Colosseum (rain + subtle sky lightning)
      if (Math.sin(this.time * 2.9) > 0.92) {
        ctx.fillStyle = 'rgba(220, 200, 255, 0.22)';
        ctx.fillRect(0, 0, CANVAS_WIDTH, ARENA.GROUND_Y);
      }
      ctx.strokeStyle = 'rgba(205, 185, 255, 0.45)';
      ctx.lineWidth = 1.4;
      for (const p of this.particles) {
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(p.x - 7, p.y + 18);
        ctx.stroke();
      }
      ctx.restore();
      return;
    }

    if (this.chapterTheme === 4) {
      // c4.png: Bamboo Forest (leaves & fireflies)
      for (const p of this.particles) {
        ctx.fillStyle = p.idx % 2 === 0 ? 'rgba(95, 240, 170, 0.58)' : 'rgba(220, 255, 165, 0.82)';
        ctx.beginPath();
        if (p.idx % 2 === 0) ctx.ellipse(p.x, p.y, 5, 2, p.phase, 0, Math.PI * 2);
        else ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    const cols = {
      1: 'rgba(225, 120, 255, 0.65)', // c1.png: Abyssal Void & Lava
      2: 'rgba(225, 250, 255, 0.78)', // c2.png: Glacier Snow
      5: 'rgba(255, 195, 110, 0.58)', // c5.png: Sunset Dojo Embers
    };
    ctx.fillStyle = cols[this.chapterTheme] || cols[1];
    for (const p of this.particles) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

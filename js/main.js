import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config/constants.js';
import { DRAGONS, preloadDragonSprites } from './config/dragons.js';
import { NPCS, CHAPTERS, preloadNpcSprites } from './config/npcs.js';
import { getSingleDragonStory, getVersusStory, getPreFightBanter, getEndingStory, CHAPTER_TRANSITION_STORIES } from './config/stories.js';
import { GameLoop } from './core/gameLoop.js';
import { InputManager } from './core/inputManager.js';
import { ArenaRenderer } from './render/arenaRenderer.js';
import { VfxRenderer } from './render/vfxRenderer.js';
import { HudRenderer } from './render/hudRenderer.js';
import { HandTracker } from './cv/handTracker.js';
import { Fighter, FIGHTER_STATES } from './entities/fighter.js';
import { DragonRenderer } from './entities/dragonRenderer.js';
import { CombatSystem } from './combat/combatSystem.js';
import { AiController } from './combat/aiController.js';
import { SoundEngine } from './audio/soundEngine.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const fpsBadge = document.getElementById('fps-badge');
const modeBadge = document.getElementById('mode-badge');
const btnCam = document.getElementById('btn-cam');
const btnRec = document.getElementById('btn-rec');
const btnAudio = document.getElementById('btn-audio');
const pipContainer = document.getElementById('pip-container');
const pipTitle = document.getElementById('pip-title');
const pipStatus = document.getElementById('pip-status');
const videoEl = document.getElementById('webcam-video');
const pipCanvas = document.getElementById('pip-canvas');
const introOverlay = document.getElementById('intro-video-overlay');
const introVideo = document.getElementById('intro-video');
const introBadge = document.getElementById('intro-video-badge');

const DRAGON_INTRO_VIDEOS = {
  fire_dragon: 'assets/intros/fire_intro.mp4',
  ice_dragon: 'assets/intros/ice_intro.mp4',
  bolt_dragon: 'assets/intros/bolt_intro.mp4',
  wind_dragon: 'assets/intros/wind_intro.mp4',
  earth_dragon: 'assets/intros/earth_intro.mp4',
};

const input = new InputManager();
const arena = new ArenaRenderer();
const dragonRenderer = new DragonRenderer();
const vfx = new VfxRenderer();
const hud = new HudRenderer();
const sound = new SoundEngine();
const ai = new AiController();
preloadDragonSprites();
preloadNpcSprites();

const p1 = new Fighter('P1', DRAGONS[0], 360);
const p2 = new Fighter('P2', DRAGONS[1], 920);

let elapsedSec = 0;
let combat = null;

// Game Flow State: MODE_MENU -> SELECT -> STORY_INTRO -> BANTER -> ROUND_INTRO -> FIGHT -> KO_SLOWMO -> MATCH_END
let gameMode = 'VERSUS'; // 'SINGLE' | 'VERSUS'
let phase = 'MODE_MENU';
let phaseTimer = 0;
let storyTimer = 0;
let activeStory = null;
let banterData = null;
let banterIdx = 0;
let banterLineTimer = 0;
let pendingRoundIntro = null;
const BANTER_LINE_DUR = 2.4;
let campaignStageIdx = 0;      // 0..8 across 3 Chapters × 3 Monsters
let campaignDefeated = false;  // true when P1 lost current Campaign stage (Enter = Retry stage)
let pendingChapterIntro = false;
let pendingEndingIntro = false;
let stageLadderTimer = 0;
let ladderDefeatedIdx = 0;
const STAGE_LADDER_DUR = 3.8;
let handTracker = null;

const RECORD_KEY = 'shadow_dragon_records_v1';
let matchStats = createEmptyStats();
let matchStatsP2 = createEmptyStats();
let matchSummary = null;
let introVideoQueue = [];
let introVideoOnDone = null;

function createEmptyStats() {
  return { dmgDealt: 0, dmgTaken: 0, parries: 0, guards: 0, ults: 0, fightSec: 0 };
}

function playIntroVideos(entries, onDone) {
  const valid = entries.filter((e) => e && e.dragon && DRAGON_INTRO_VIDEOS[e.dragon.id]);
  if (!introOverlay || !introVideo || valid.length === 0) {
    if (onDone) onDone();
    return;
  }
  introVideoQueue = valid.slice();
  introVideoOnDone = onDone;
  phase = 'INTRO_VIDEO';
  sound.stopBgm();
  introOverlay.classList.remove('hidden');
  _playNextIntroClip();
}

function _playNextIntroClip() {
  if (phase !== 'INTRO_VIDEO') return;
  const next = introVideoQueue.shift();
  if (!next) {
    finishIntroVideos();
    return;
  }
  if (introBadge) {
    introBadge.textContent = `★ ${next.tag} · ${next.dragon.name} ★`;
    introBadge.style.borderColor = next.dragon.eyeColor || '#ffe066';
  }
  introVideo.muted = sound.muted;
  introVideo.src = DRAGON_INTRO_VIDEOS[next.dragon.id];
  introVideo.currentTime = 0;
  const playPromise = introVideo.play();
  if (playPromise && typeof playPromise.catch === 'function') {
    playPromise.catch(() => {
      // Fallback muted if browser blocks unmuted autoplay so video never stalls
      introVideo.muted = true;
      introVideo.play().catch(() => _playNextIntroClip());
    });
  }
}

function finishIntroVideos() {
  introVideoQueue = [];
  if (introVideo) {
    introVideo.pause();
    introVideo.removeAttribute('src');
    introVideo.load();
  }
  if (introOverlay) introOverlay.classList.add('hidden');
  const cb = introVideoOnDone;
  introVideoOnDone = null;
  if (cb) cb();
}

if (introVideo) {
  introVideo.addEventListener('ended', () => _playNextIntroClip());
  introVideo.addEventListener('error', () => {
    if (phase === 'INTRO_VIDEO') _playNextIntroClip();
  });
}
if (introOverlay) {
  introOverlay.addEventListener('click', () => {
    if (phase === 'INTRO_VIDEO') _playNextIntroClip();
  });
}

function loadRecords() {
  try {
    return JSON.parse(localStorage.getItem(RECORD_KEY) || '{}');
  } catch {
    return {};
  }
}

function computeRank(stats, won) {
  const score = Math.round(
    stats.parries * 35 +
    stats.guards * 8 +
    stats.ults * 15 +
    Math.max(0, 60 - stats.fightSec * 0.4) +
    Math.max(0, 40 - stats.dmgTaken * 0.04)
  );
  if (!won) return { rank: 'C', score };
  if (score >= 135) return { rank: 'SS', score };
  if (score >= 95) return { rank: 'S', score };
  if (score >= 65) return { rank: 'A', score };
  return { rank: 'B', score };
}

function buildMatchSummary(won, label, fighter = p1, stats = matchStats) {
  const { rank, score } = computeRank(stats, won);
  const recs = loadRecords();
  const dragonKey = fighter.dragon.id;
  const prev = recs[dragonKey] || { wins: 0, bestRank: 'C', bestScore: 0, bestSec: null };
  if (won) {
    prev.wins = (prev.wins || 0) + 1;
    const order = { SS: 5, S: 4, A: 3, B: 2, C: 1 };
    if (order[rank] > (order[prev.bestRank] || 0)) prev.bestRank = rank;
    if (score > (prev.bestScore || 0)) prev.bestScore = score;
    if (prev.bestSec === null || stats.fightSec < prev.bestSec) prev.bestSec = Math.round(stats.fightSec);
    recs[dragonKey] = prev;
    try { localStorage.setItem(RECORD_KEY, JSON.stringify(recs)); } catch {}
  }
  return {
    won,
    label,
    rank,
    score,
    heroId: fighter.dragon.id,
    heroName: fighter.dragon.name,
    heroColor: fighter.dragon.eyeColor || '#ffd878',
    dmgDealt: Math.round(stats.dmgDealt),
    dmgTaken: Math.round(stats.dmgTaken),
    parries: stats.parries,
    guards: stats.guards,
    ults: stats.ults,
    fightSec: Math.round(stats.fightSec),
    bestRank: prev.bestRank || rank,
    bestScore: prev.bestScore || score,
    totalWins: prev.wins || 0,
  };
}

function syncCameraLayout() {
  const singleCam = phase === 'MODE_MENU' || gameMode === 'SINGLE';
  if (handTracker) handTracker.setSinglePlayerMode(singleCam);
  if (pipTitle) {
    pipTitle.textContent = singleCam
      ? '📹 CAMERA THAO TÁC 1 NGƯỜI (TOÀN KHUNG)'
      : '📹 CAMERA THAO TÁC 2 NGƯỜI (P1 | P2)';
  }
  if (handTracker && handTracker.running && pipStatus) {
    pipStatus.textContent = singleCam ? '1 Tay Toàn Khung' : '2 Tay Sẵn Sàng';
  }
}

const menuState = {
  selectedIdx: 0, // 0 = SINGLE, 1 = VERSUS
  moveCd: 0,
  lockProgress: 0,
};

function enterSelectFromMenu(modeKey) {
  sound.unlock();
  gameMode = modeKey;
  arena.setChapterTheme(1);
  phase = 'SELECT';
  syncCameraLayout();
  selectState.p1Locked = false;
  selectState.p2Locked = false;
  selectState.p1LockProgress = 0;
  selectState.p2LockProgress = 0;
  sound.playLockIn();
  sound.setBgmMood('MENU');
}

function returnToModeMenu() {
  phase = 'MODE_MENU';
  campaignDefeated = false;
  pendingChapterIntro = false;
  arena.setChapterTheme(1);
  syncCameraLayout();
  sound.setBgmMood('MENU');
  selectState.p1Locked = false;
  selectState.p2Locked = false;
  selectState.p1LockProgress = 0;
  selectState.p2LockProgress = 0;
}

function enterStoryBeforeMatch() {
  const d1 = DRAGONS[selectState.p1Idx];
  const d2 = DRAGONS[selectState.p2Idx];
  pendingChapterIntro = false;
  campaignStageIdx = 0;
  campaignDefeated = false;
  activeStory = gameMode === 'SINGLE' ? getSingleDragonStory(d1) : getVersusStory(d1, d2);
  storyTimer = 0;
  phase = 'STORY_INTRO';
  sound.playRoar(false);
  sound.setBgmMood('MENU');
}

function finishStoryIntoMatch() {
  if (phase !== 'STORY_INTRO') return;
  sound.unlock();
  if (pendingEndingIntro) {
    pendingEndingIntro = false;
    phase = 'MATCH_END';
    campaignDefeated = false;
    matchSummary = buildMatchSummary(true, 'PHÁ ĐẢO 3 CHƯƠNG');
    matchState.bannerText = 'PHÁ ĐẢO 3 CHƯƠNG!';
    matchState.subBannerText = `${p1.dragon.name} ĐĂNG QUANG ĐỆ NHẤT LONG VƯƠNG!`;
    matchState.bannerColor = '#ffe066';
    sound.playRoar(false);
    return;
  }
  if (gameMode === 'SINGLE' && pendingChapterIntro) {
    pendingChapterIntro = false;
    startCampaignStage();
  } else {
    startMatch();
  }
}

function advanceStoryPanel() {
  if (phase !== 'STORY_INTRO' || !activeStory || !activeStory.chapters) return;
  const chapters = activeStory.chapters;
  let chIdx = chapters.length - 1;
  for (let i = 0; i < chapters.length; i++) {
    if (storyTimer < chapters[i].end) {
      chIdx = i;
      break;
    }
  }
  const ch = chapters[chIdx];
  const fullLen = (ch.lines || []).join('\n').length;
  const finishTypeTime = ch.start + fullLen / 48;
  // First click/press finishes typing current page; second click/press advances to next page
  if (storyTimer < finishTypeTime - 0.1) {
    storyTimer = Math.min(ch.end - 0.5, finishTypeTime + 0.05);
  } else if (chIdx < chapters.length - 1) {
    storyTimer = chapters[chIdx + 1].start + 0.01;
  } else {
    finishStoryIntoMatch();
  }
}

const selectState = {
  p1Idx: 0,
  p2Idx: 1,
  p1Locked: false,
  p2Locked: false,
  p1LockProgress: 0,
  p2LockProgress: 0,
  p1MoveCd: 0,
  p2MoveCd: 0,
};

function createComboState() {
  return {
    p1: { count: 0, dmg: 0, timer: 0, pop: 0 },
    p2: { count: 0, dmg: 0, timer: 0, pop: 0 },
  };
}

function triggerArcadeCallout(text, color, side = 'center') {
  matchState.callout = { text, color, side, timer: 0.95, maxTimer: 0.95 };
}

const matchState = {
  roundNumber: 1,
  p1Wins: 0,
  p2Wins: 0,
  roundTimer: 90,
  bannerText: '',
  subBannerText: '',
  bannerColor: '#ffdd88',
  isCampaign: false,
  stageLabel: '',
  combo: createComboState(),
  callout: null,
  campaignStageNumber: 1,
  lastBoutP1Won: true,
};

function startCampaignStage() {
  const npc = NPCS[campaignStageIdx] || NPCS[0];
  const chMeta = CHAPTERS.find((c) => c.id === npc.chapter) || CHAPTERS[0];
  campaignDefeated = false;
  p1.playerId = 'P1';
  p1.setDragon(DRAGONS[selectState.p1Idx]);
  p2.playerId = npc.isBoss ? 'BOSS' : 'QUÁI';
  p2.setDragon(npc);
  arena.setChapterTheme(npc.chapter);
  ai.reset();

  p1.resetForRound(360);
  p2.resetForRound(920);
  combat.reset();
  vfx.reset();

  matchState.isCampaign = true;
  matchState.campaignStageNumber = campaignStageIdx + 1;
  matchState.stageLabel = `CH.${npc.chapter} · ẢI ${npc.stage}/3`;
  matchState.roundNumber = campaignStageIdx + 1;
  matchState.roundTimer = 90;
  matchState.combo = createComboState();
  matchState.callout = null;
  pendingRoundIntro = {
    duration: npc.isBoss ? 2.1 : 1.7,
    bannerText: npc.isBoss
      ? `★ BOSS CHƯƠNG ${npc.chapter} ★`
      : `CHƯƠNG ${npc.chapter} · ẢI ${npc.stage}/3`,
    subBannerText: `${npc.name} — ${npc.title || chMeta.name}`,
    bannerColor: npc.isBoss ? '#ff6a42' : (chMeta.accent || '#ffd888'),
    roar: !!npc.isBoss,
  };
  loop.setTimeScale(1.0);
  sound.setBgmMood('FIGHT');
  beginBanterOrRound();
}

function beginBanterOrRound() {
  banterData = getPreFightBanter(p1.dragon, p2.dragon);
  if (banterData && banterData.lines && banterData.lines.length > 0) {
    phase = 'BANTER';
    banterIdx = 0;
    banterLineTimer = 0;
    matchState.bannerText = '';
    matchState.subBannerText = '';
    return;
  }
  enterRoundIntroFromPending();
}

function enterRoundIntroFromPending() {
  const cfg = pendingRoundIntro || {
    duration: 1.6,
    bannerText: `HIỆP ${matchState.roundNumber}`,
    subBannerText: `${p1.dragon.name}  VS  ${p2.dragon.name}`,
    bannerColor: '#ffd888',
    roar: false,
  };
  pendingRoundIntro = null;
  phase = 'ROUND_INTRO';
  phaseTimer = cfg.duration;
  matchState.bannerText = cfg.bannerText;
  matchState.subBannerText = cfg.subBannerText;
  matchState.bannerColor = cfg.bannerColor;
  if (cfg.roar) sound.playRoar(true);
  sound.playGong();
}

function startMatch() {
  if (gameMode === 'SINGLE') {
    campaignStageIdx = 0;
    campaignDefeated = false;
    matchStats = createEmptyStats();
    matchStatsP2 = createEmptyStats();
    matchSummary = null;
    matchState.p1Wins = 0;
    matchState.p2Wins = 0;
    const heroDragon = DRAGONS[selectState.p1Idx];
    playIntroVideos([{ tag: 'P1 XUẤT TRẬN', dragon: heroDragon }], () => startCampaignStage());
    return;
  }
  matchStats = createEmptyStats();
  matchStatsP2 = createEmptyStats();
  matchSummary = null;
  arena.setChapterTheme(1);
  p1.playerId = 'P1';
  p2.playerId = 'P2';
  p1.setDragon(DRAGONS[selectState.p1Idx]);
  p2.setDragon(DRAGONS[selectState.p2Idx]);
  matchState.isCampaign = false;
  matchState.stageLabel = '';
  matchState.roundNumber = 1;
  matchState.p1Wins = 0;
  matchState.p2Wins = 0;
  // 2P Solo: play BOTH dragons' entrance animations back-to-back!
  playIntroVideos(
    [
      { tag: 'P1 XUẤT TRẬN', dragon: p1.dragon },
      { tag: 'P2 XUẤT TRẬN', dragon: p2.dragon },
    ],
    () => startRound()
  );
}

function startRound() {
  arena.setRandomSoloTheme();
  p1.resetForRound(360);
  p2.resetForRound(920);
  combat.reset();
  vfx.reset();
  matchState.roundTimer = 90;
  matchState.combo = createComboState();
  matchState.callout = null;
  pendingRoundIntro = {
    duration: 1.6,
    bannerText: `HIỆP ${matchState.roundNumber}`,
    subBannerText: `${p1.dragon.name}  VS  ${p2.dragon.name}`,
    bannerColor: '#ffd888',
    roar: false,
  };
  loop.setTimeScale(1.0);
  sound.setBgmMood('FIGHT');
  // Auto pre-fight dialogue plays on Round 1 (no hand gesture needed)
  if (matchState.roundNumber === 1) beginBanterOrRound();
  else enterRoundIntroFromPending();
}

function updateModeMenu(dt) {
  menuState.moveCd = Math.max(0, menuState.moveCd - dt);
  const inp = input.p1;
  if (inp.source === 'CV' && inp.targetX !== null) {
    menuState.selectedIdx = inp.targetX < CANVAS_WIDTH * 0.5 ? 0 : 1;
  } else if (inp.moveX !== 0 && menuState.moveCd <= 0) {
    menuState.selectedIdx = (menuState.selectedIdx + (inp.moveX > 0 ? 1 : -1) + 2) % 2;
    menuState.moveCd = 0.22;
  }
  const holdConfirm =
    inp.gestureName === 'CLOSED_FIST' ||
    (inp.source === 'KEYBOARD' && input.keysDown.has('KeyF'));
  if (holdConfirm) {
    menuState.lockProgress = Math.min(1, menuState.lockProgress + dt * 1.25);
    if (menuState.lockProgress >= 1) {
      menuState.lockProgress = 0;
      enterSelectFromMenu(menuState.selectedIdx === 0 ? 'SINGLE' : 'VERSUS');
    }
  } else {
    menuState.lockProgress = Math.max(0, menuState.lockProgress - dt * 2.5);
  }
}

function updateSelect(dt) {
  selectState.p1MoveCd = Math.max(0, selectState.p1MoveCd - dt);
  selectState.p2MoveCd = Math.max(0, selectState.p2MoveCd - dt);

  const handlePlayerSelect = (inp, isP1) => {
    const lockedKey = isP1 ? 'p1Locked' : 'p2Locked';
    const idxKey = isP1 ? 'p1Idx' : 'p2Idx';
    const progKey = isP1 ? 'p1LockProgress' : 'p2LockProgress';
    const cdKey = isP1 ? 'p1MoveCd' : 'p2MoveCd';

    if (selectState[lockedKey]) return;

    // Move selection via CV targetX or Keyboard moveX
    if (inp.source === 'CV' && inp.targetX !== null) {
      const norm = Math.max(0, Math.min(0.999, (inp.targetX - 120) / (CANVAS_WIDTH - 240)));
      selectState[idxKey] = Math.floor(norm * DRAGONS.length);
    } else if (inp.moveX !== 0 && selectState[cdKey] <= 0) {
      selectState[idxKey] = (selectState[idxKey] + Math.sign(inp.moveX) + DRAGONS.length) % DRAGONS.length;
      selectState[cdKey] = 0.22;
    }

    // Hold Fist (or F/L key) for 1.0s to Lock-in
    const holdingLock =
      inp.gestureName === 'CLOSED_FIST' ||
      (inp.source === 'KEYBOARD' && input.keysDown.has(isP1 ? 'KeyF' : 'KeyL'));

    if (holdingLock) {
      selectState[progKey] = Math.min(1, selectState[progKey] + dt);
      if (selectState[progKey] >= 1) {
        selectState[lockedKey] = true;
        sound.playLockIn();
      }
    } else {
      selectState[progKey] = Math.max(0, selectState[progKey] - dt * 2.5);
    }
  };

  handlePlayerSelect(input.p1, true);
  if (gameMode === 'VERSUS') {
    handlePlayerSelect(input.p2, false);
    if (selectState.p1Locked && selectState.p2Locked) {
      enterStoryBeforeMatch();
    }
  } else if (selectState.p1Locked) {
    selectState.p2Idx = (selectState.p1Idx + 1) % DRAGONS.length;
    selectState.p2Locked = true;
    enterStoryBeforeMatch();
  }
}

function finishStageLadder() {
  if (phase !== 'STAGE_LADDER') return;
  const nextNpc = NPCS[campaignStageIdx];
  if ((campaignStageIdx === 3 || campaignStageIdx === 6) && CHAPTER_TRANSITION_STORIES[nextNpc.chapter]) {
    activeStory = CHAPTER_TRANSITION_STORIES[nextNpc.chapter];
    storyTimer = 0;
    pendingChapterIntro = true;
    arena.setChapterTheme(nextNpc.chapter);
    phase = 'STORY_INTRO';
    sound.setBgmMood('MENU');
    sound.playRoar(true);
  } else {
    startCampaignStage();
  }
}

function updateMatch(dt, rawDt) {
  if (phase === 'STAGE_LADDER') {
    stageLadderTimer += rawDt;
    if (stageLadderTimer >= STAGE_LADDER_DUR) {
      finishStageLadder();
    }
    return;
  }

  if (phase === 'BANTER') {
    banterLineTimer += rawDt;
    const totalLines = (banterData && banterData.lines) ? banterData.lines.length : 0;
    if (banterLineTimer >= BANTER_LINE_DUR) {
      banterLineTimer = 0;
      banterIdx++;
      if (banterIdx >= totalLines) {
        enterRoundIntroFromPending();
      }
    }
    return;
  }

  if (phase === 'ROUND_INTRO') {
    phaseTimer -= rawDt;
    if (phaseTimer <= 0.55) {
      matchState.bannerText = 'CHIẾN!';
      matchState.subBannerText = '';
      matchState.bannerColor = '#ff6b3d';
    }
    if (phaseTimer <= 0) {
      phase = 'FIGHT';
      matchState.bannerText = '';
    }
    return;
  }

  if (phase === 'FIGHT') {
    matchState.roundTimer = Math.max(0, matchState.roundTimer - dt);
    matchStats.fightSec += dt;
    matchStatsP2.fightSec += dt;
    for (const side of ['p1', 'p2']) {
      const c = matchState.combo[side];
      if (c.timer > 0) {
        c.timer -= rawDt;
        if (c.timer <= 0) { c.count = 0; c.dmg = 0; }
      }
      if (c.pop > 0) c.pop = Math.max(0, c.pop - rawDt * 4.5);
    }
    if (matchState.callout) {
      matchState.callout.timer -= rawDt;
      if (matchState.callout.timer <= 0) matchState.callout = null;
    }
    const p2Input = gameMode === 'SINGLE' ? ai.computeInput(p2, p1, dt, combat) : input.p2;
    p1.update(input.p1, p2, dt, elapsedSec, combat);
    p2.update(p2Input, p1, dt, elapsedSec, combat);
    combat.update(p1, p2, dt, elapsedSec);

    // Check KO or Timeout
    if (p1.hp <= 0 || p2.hp <= 0 || matchState.roundTimer <= 0) {
      const p1Won = p2.hp <= 0 || (matchState.roundTimer <= 0 && p1.hp >= p2.hp);
      matchState.lastBoutP1Won = p1Won;
      if (gameMode === 'VERSUS') {
        if (p1Won) matchState.p1Wins++;
        else matchState.p2Wins++;
      }

      phase = 'KO_SLOWMO';
      phaseTimer = 1.25; // 1.25s slow-mo at 0.25x
      loop.setTimeScale(0.25);
      matchState.bannerText = matchState.roundTimer <= 0 ? 'HẾT GIỜ!' : 'K.O.!';
      if (gameMode === 'SINGLE') {
        matchState.subBannerText = p1Won
          ? `ĐÃ HẠ GỤC ${p2.dragon.name.toUpperCase()}!`
          : `${p2.dragon.name.toUpperCase()} ĐÃ ĐÁNH BẠI BẠN!`;
      } else {
        matchState.subBannerText = p1Won ? `P1 (${p1.dragon.name}) THẮNG HIỆP!` : `P2 (${p2.dragon.name}) THẮNG HIỆP!`;
      }
      matchState.bannerColor = p1Won ? '#ffe066' : '#ff5238';
      sound.playGong();
    }
    return;
  }

  if (phase === 'KO_SLOWMO') {
    phaseTimer -= rawDt;
    p1.update({ moveX: 0, targetX: null }, p2, dt, elapsedSec, combat);
    p2.update({ moveX: 0, targetX: null }, p1, dt, elapsedSec, combat);
    combat.update(p1, p2, dt, elapsedSec);

    if (phaseTimer <= 0) {
      loop.setTimeScale(1.0);
      if (gameMode === 'SINGLE') {
        if (matchState.lastBoutP1Won) {
          if (campaignStageIdx >= NPCS.length - 1) {
            activeStory = getEndingStory(p1.dragon);
            storyTimer = 0;
            pendingEndingIntro = true;
            arena.setChapterTheme(3);
            phase = 'STORY_INTRO';
            sound.setBgmMood('MENU');
            sound.playRoar(false);
          } else {
            ladderDefeatedIdx = campaignStageIdx;
            campaignStageIdx++;
            stageLadderTimer = 0;
            phase = 'STAGE_LADDER';
            sound.setBgmMood('MENU');
          }
        } else {
          phase = 'MATCH_END';
          campaignDefeated = true;
          matchSummary = buildMatchSummary(false, `THẤT BẠI ẢI ${campaignStageIdx + 1}/9`);
          matchState.bannerText = `THẤT BẠI TẠI ẢI ${campaignStageIdx + 1}/9`;
          matchState.subBannerText = 'ENTER / SPACE / CLICK: Phục thù Ải này  ·  ESC: Về Menu Chính';
          matchState.bannerColor = '#ff5c45';
        }
        return;
      }

      if (matchState.p1Wins >= 2 || matchState.p2Wins >= 2) {
        phase = 'MATCH_END';
        const p1WonMatch = matchState.p1Wins >= 2;
        const winFighter = p1WonMatch ? p1 : p2;
        const winStats = p1WonMatch ? matchStats : matchStatsP2;
        const winTag = p1WonMatch ? `P1 · ${p1.dragon.name}` : `P2 · ${p2.dragon.name}`;
        // Always celebrate the WINNING dragon in 2P Solo!
        matchSummary = buildMatchSummary(true, `${winTag} CHIẾN THẮNG`, winFighter, winStats);
        matchState.bannerText = `${winTag} CHIẾN THẮNG!`;
        matchState.subBannerText = `${winFighter.dragon.name.toUpperCase()} ĐĂNG QUANG VÕ ĐÀI NGŨ NGUYÊN!`;
        matchState.bannerColor = '#ffe066';
      } else {
        matchState.roundNumber++;
        startRound();
      }
    }
  }
}

const loop = new GameLoop(
  (dt, rawDt) => {
    elapsedSec += dt;
    input.poll(rawDt);
    arena.update(dt);
    if (phase === 'MODE_MENU') {
      updateModeMenu(rawDt);
    } else if (phase === 'SELECT') {
      updateSelect(rawDt);
    } else if (phase === 'INTRO_VIDEO') {
      // Native <video> handles cinematic intro playback
    } else if (phase === 'STORY_INTRO') {
      storyTimer += rawDt;
      const totalDur = (activeStory && activeStory.duration) || 10.0;
      const cvSkip =
        storyTimer > 1.0 &&
        ((input.p1.source === 'CV' && input.p1.gestureName === 'CLOSED_FIST') ||
         (input.p2.source === 'CV' && input.p2.gestureName === 'CLOSED_FIST'));
      if (storyTimer >= totalDur || cvSkip) {
        finishStoryIntoMatch();
      }
    } else {
      updateMatch(dt, rawDt);
    }
    vfx.update(rawDt);
  },
  () => {
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    const shake = vfx.getShakeOffset();

    // Subtle Camera Zoom when fighters are close or charging Ultimate
    let zoom = 1.0;
    if (phase === 'FIGHT' || phase === 'KO_SLOWMO') {
      const dist = Math.abs(p1.x - p2.x);
      const ultZoom = (p1.state === FIGHTER_STATES.SKILL_CHARGE || p2.state === FIGHTER_STATES.SKILL_CHARGE) ? 0.05 : 0;
      zoom = 1.0 + Math.max(0, (320 - dist) / 320) * 0.045 + ultZoom;
    }

    ctx.save();
    ctx.translate(CANVAS_WIDTH * 0.5 + shake.x, CANVAS_HEIGHT * 0.5 + shake.y);
    ctx.scale(zoom, zoom);
    ctx.translate(-CANVAS_WIDTH * 0.5, -CANVAS_HEIGHT * 0.5);

    arena.render(ctx);
    if (phase !== 'MODE_MENU' && phase !== 'SELECT' && phase !== 'STORY_INTRO') {
      vfx.renderAmbientTint(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);
      dragonRenderer.render(ctx, p1);
      dragonRenderer.render(ctx, p2);
      combat.render(ctx);
      vfx.render(ctx);
    }
    ctx.restore();

    vfx.renderScreenFlash(ctx, CANVAS_WIDTH, CANVAS_HEIGHT);

    if (phase === 'MODE_MENU') {
      hud.renderModeMenu(ctx, menuState, elapsedSec);
    } else if (phase === 'SELECT') {
      hud.renderSelectScreen(ctx, selectState, elapsedSec, gameMode, loadRecords());
    } else if (phase === 'STORY_INTRO') {
      hud.renderStoryIntro(ctx, activeStory, storyTimer, elapsedSec, DRAGONS[selectState.p1Idx], DRAGONS[selectState.p2Idx]);
    } else if (phase === 'STAGE_LADDER') {
      hud.renderStageLadder(ctx, NPCS, ladderDefeatedIdx, campaignStageIdx, p1.dragon, stageLadderTimer, STAGE_LADDER_DUR, elapsedSec);
    } else if (phase === 'BANTER') {
      hud.renderMatchHud(ctx, p1, p2, matchState, elapsedSec);
      hud.renderBanter(ctx, p1, p2, banterData, banterIdx, banterLineTimer, BANTER_LINE_DUR);
    } else if (phase === 'MATCH_END' && matchSummary) {
      hud.renderMatchHud(ctx, p1, p2, { ...matchState, bannerText: '', subBannerText: '' }, elapsedSec);
      hud.renderMatchSummary(ctx, matchSummary, gameMode === 'SINGLE' && campaignDefeated, matchState, elapsedSec);
    } else {
      hud.renderMatchHud(ctx, p1, p2, matchState, elapsedSec);
    }

    fpsBadge.textContent = `${loop.fps} FPS`;
  }
);

combat = new CombatSystem(vfx, loop);
combat.onEvent = (type, payload, meta) => {
  if (type === 'PARRY') {
    sound.playParry();
    const isP1 = meta && meta.defender && meta.defender.playerId === 'P1';
    if (isP1) matchStats.parries++;
    else if (meta && meta.defender && meta.defender.playerId === 'P2') matchStatsP2.parries++;
    triggerArcadeCallout('✦ PERFECT PARRY! ✦', '#8cf6ff', isP1 ? 'left' : 'right');
  } else if (type === 'GUARD_BREAK') {
    const isP1 = meta && meta.attacker && meta.attacker.playerId === 'P1';
    triggerArcadeCallout('💥 PHÁ GIÁP!', '#ff6a42', isP1 ? 'left' : 'right');
  } else if (type === 'GUARD') {
    sound.playGuard();
    if (meta && meta.defender && meta.defender.playerId === 'P1') matchStats.guards++;
    else if (meta && meta.defender && meta.defender.playerId === 'P2') matchStatsP2.guards++;
  } else if (type === 'HIT_LIGHT' || type === 'HIT_HEAVY') {
    sound.playHit(type === 'HIT_HEAVY');
    if (meta && meta.dmg) {
      const isP1Atk = meta.attacker && meta.attacker.playerId === 'P1';
      if (isP1Atk) matchStats.dmgDealt += meta.dmg;
      else if (meta.attacker && meta.attacker.playerId === 'P2') matchStatsP2.dmgDealt += meta.dmg;
      if (meta.defender && meta.defender.playerId === 'P1') matchStats.dmgTaken += meta.dmg;
      else if (meta.defender && meta.defender.playerId === 'P2') matchStatsP2.dmgTaken += meta.dmg;

      const atkKey = isP1Atk ? 'p1' : 'p2';
      const defKey = isP1Atk ? 'p2' : 'p1';
      const c = matchState.combo[atkKey];
      c.count += 1;
      c.dmg += meta.dmg;
      c.timer = 2.4;
      c.pop = 1.0;
      matchState.combo[defKey].count = 0;
      matchState.combo[defKey].dmg = 0;
      matchState.combo[defKey].timer = 0;

      if (meta.dmg >= 85) {
        triggerArcadeCallout('⚡ CHÍ MẠNG!', '#ffe066', isP1Atk ? 'left' : 'right');
      }
    }
  } else if (type === 'SKILL') {
    sound.playSkill(payload);
    if (meta && meta.isUltimate && meta.actor) {
      if (meta.actor.playerId === 'P1') matchStats.ults++;
      else if (meta.actor.playerId === 'P2') matchStatsP2.ults++;
    }
  } else if (type === 'KO') {
    sound.playGong();
  }
};

function syncAudioBtn() {
  if (introVideo) introVideo.muted = sound.muted;
  if (!btnAudio) return;
  btnAudio.textContent = sound.muted ? '🔇 Tắt tiếng' : '🔊 Âm thanh';
  btnAudio.classList.toggle('muted', sound.muted);
}

if (btnAudio) {
  btnAudio.addEventListener('click', () => {
    sound.unlock();
    sound.toggleMute();
    syncAudioBtn();
  });
}

// Unlock Web Audio automatically on first click/key anywhere
window.addEventListener('pointerdown', () => sound.unlock(), { once: true });

// Rematch shortcut on MATCH_END, Menu navigation & Mute toggle (M)
window.addEventListener('keydown', (e) => {
  sound.unlock();
  if (e.code === 'KeyM') {
    sound.toggleMute();
    syncAudioBtn();
    return;
  }
  if (phase === 'MODE_MENU') {
    if (e.code === 'ArrowLeft' || e.code === 'KeyA') menuState.selectedIdx = 0;
    else if (e.code === 'ArrowRight' || e.code === 'KeyD') menuState.selectedIdx = 1;
    else if (e.code === 'Enter' || e.code === 'Space') {
      enterSelectFromMenu(menuState.selectedIdx === 0 ? 'SINGLE' : 'VERSUS');
    }
    return;
  }
  if (phase === 'SELECT' && e.code === 'Escape') {
    returnToModeMenu();
    sound.playLockIn();
    return;
  }
  if (phase === 'INTRO_VIDEO') {
    if (e.code === 'Escape') finishIntroVideos();
    else if (e.code === 'Enter' || e.code === 'Space') _playNextIntroClip();
    return;
  }
  if (phase === 'STORY_INTRO') {
    if (e.code === 'Escape') finishStoryIntoMatch();
    else if (e.code === 'Enter' || e.code === 'Space') advanceStoryPanel();
    return;
  }
  if (phase === 'STAGE_LADDER' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) {
    finishStageLadder();
    return;
  }
  if (phase === 'BANTER' && (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape')) {
    enterRoundIntroFromPending();
    return;
  }
  if (phase === 'MATCH_END') {
    if (e.code === 'Escape') {
      returnToModeMenu();
    } else if (e.code === 'Enter' || e.code === 'Space') {
      if (gameMode === 'SINGLE' && campaignDefeated) {
        startCampaignStage();
      } else {
        returnToModeMenu();
      }
    }
  }
});

// Mouse click quick-select on Mode Menu, Story Skip, Match End & Dragon Select Screen
canvas.addEventListener('click', (e) => {
  sound.unlock();
  const rect = canvas.getBoundingClientRect();
  const mx = ((e.clientX - rect.left) / rect.width) * CANVAS_WIDTH;
  const my = ((e.clientY - rect.top) / rect.height) * CANVAS_HEIGHT;

  if (phase === 'MODE_MENU') {
    if (my >= 170 && my <= 610) {
      if (mx >= 112 && mx <= 610) enterSelectFromMenu('SINGLE');
      else if (mx >= 670 && mx <= 1168) enterSelectFromMenu('VERSUS');
    }
    return;
  }
  if (phase === 'INTRO_VIDEO') {
    _playNextIntroClip();
    return;
  }
  if (phase === 'STORY_INTRO') {
    advanceStoryPanel();
    return;
  }
  if (phase === 'STAGE_LADDER') {
    finishStageLadder();
    return;
  }
  if (phase === 'BANTER') {
    enterRoundIntroFromPending();
    return;
  }
  if (phase === 'MATCH_END') {
    if (gameMode === 'SINGLE' && campaignDefeated) startCampaignStage();
    else returnToModeMenu();
    return;
  }
  if (phase !== 'SELECT') return;
  if (my < 94 || my > 554) return;

  const cardW = 228;
  const gap = 16;
  const totalW = DRAGONS.length * cardW + (DRAGONS.length - 1) * gap;
  const startX = (CANVAS_WIDTH - totalW) * 0.5;

  for (let i = 0; i < DRAGONS.length; i++) {
    const x = startX + i * (cardW + gap);
    if (mx >= x && mx <= x + cardW) {
      if (!selectState.p1Locked) {
        selectState.p1Idx = i;
        selectState.p1Locked = true;
        selectState.p1LockProgress = 1;
        sound.playLockIn();
      } else if (gameMode === 'VERSUS' && !selectState.p2Locked) {
        selectState.p2Idx = i;
        selectState.p2Locked = true;
        selectState.p2LockProgress = 1;
        sound.playLockIn();
      }
      break;
    }
  }
});

// Webcam + MediaPipe HandTracker
handTracker = new HandTracker(
  videoEl,
  pipCanvas,
  (p1Cv, p2Cv) => input.updateCVState(p1Cv, p2Cv),
  (status, msg) => {
    pipStatus.textContent = msg;
    if (status === 'READY') {
      btnCam.textContent = '📷 Webcam CV: ON';
      pipContainer.classList.remove('hidden');
      input.setKeyboardMode(false);
      syncCameraLayout();
    } else if (status === 'ERROR') {
      btnCam.textContent = '📷 Thử lại Webcam';
      input.setKeyboardMode(true);
    }
  }
);
syncCameraLayout();

btnCam.addEventListener('click', () => {
  pipContainer.classList.remove('hidden');
  handTracker.start();
});
handTracker.start();

// Video Recorder
let mediaRecorder = null;
let recordedChunks = [];
btnRec.addEventListener('click', () => {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.stop();
    btnRec.textContent = '🔴 Quay Video';
    btnRec.classList.remove('recording');
    return;
  }
  try {
    const stream = pipCanvas.captureStream(30);
    recordedChunks = [];
    mediaRecorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
    mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) recordedChunks.push(e.data); };
    mediaRecorder.onstop = () => {
      const blob = new Blob(recordedChunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shadow-dragon-2p-${Date.now()}.webm`;
      a.click();
      URL.revokeObjectURL(url);
    };
    mediaRecorder.start();
    btnRec.textContent = '⏹ Dừng & Lưu';
    btnRec.classList.add('recording');
  } catch (err) {
    console.warn('Không thể quay video:', err);
  }
});

input.onTogglePip = () => pipContainer.classList.toggle('hidden');
input.onModeChange = (isKbd) => {
  modeBadge.textContent = isKbd ? 'KEYBOARD DEBUG [K]' : 'WEBCAM CV MODE [K]';
  modeBadge.className = isKbd ? 'badge-kbd' : 'badge-cv';
};

loop.start();

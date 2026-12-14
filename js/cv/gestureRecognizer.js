import { ARENA, HURTBOX } from '../config/constants.js';

export const GESTURES = {
  OPEN_PALM: 'OPEN_PALM',       // Xòe tay: Di chuyển tự do (Lùi sát biên ngoài = Đỡ đòn)
  CLOSED_FIST: 'CLOSED_FIST',   // Nắm đấm: Nạp lại Đánh thường tức thì (+ Giữ 1s chốt Rồng)
  POINT_INDEX: 'POINT_INDEX',   // 1 ngón trỏ: Đánh thường NGAY LẬP TỨC về hướng chỉ
  THUMB_ONLY: 'THUMB_ONLY',     // 1 ngón cái giơ lên: Chiêu 1 (địch nhảy/bay né được)
  INDEX_PINKY: 'INDEX_PINKY',   // 1 ngón trỏ + 1 ngón út: Chiêu 2 (chắc chắn trúng)
  MIDDLE_RING: 'MIDDLE_RING',   // Ngón giữa + Áp út: Chiêu 3 (chắc chắn trúng)
  MIDDLE_ONLY: 'MIDDLE_ONLY',   // 1 ngón giữa: Chiêu cuối S4 (chắc chắn trúng)
  NO_HAND: 'NO_HAND',
};

export const GESTURE_LABELS = {
  OPEN_PALM: 'Xòe Tay (Di chuyển)',
  CLOSED_FIST: '✊ Đã nạp đòn!',
  POINT_INDEX: '☝️ ĐÁNH THƯỜNG!',
  THUMB_ONLY: '👍 Ngón Cái (Chiêu 1)',
  INDEX_PINKY: '🤘 Trỏ + Út (Chiêu 2)',
  MIDDLE_RING: '🖖 Giữa + Áp (Chiêu 3)',
  MIDDLE_ONLY: '🖕 Ngón Giữa (Tuyệt Kỹ!)',
  NO_HAND: 'Không thấy tay',
};

// Exact 1/3 vertical camera zones (0.0 = top, 1.0 = bottom)
export const CV_ZONES = {
  FLY_Y: 1 / 3,   // 0.000 .. 0.333: 1/3 Trên -> BAY
  JUMP_Y: 2 / 3,  // 0.333 .. 0.667: 1/3 Giữa -> NHẢY
                  // 0.667 .. 1.000: 1/3 Dưới -> Ở ĐẤT
};

function dist2D(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Scale-invariant & foreshortening-tolerant hand classifier.
 * Specifically tuned so `Nắm đấm (✊) <-> Chỉ 1 ngón trỏ (☝️)` fires on Frame 1 with zero misfires!
 */
export function classifyHand(landmarks) {
  if (!landmarks || landmarks.length < 21) {
    return { gesture: GESTURES.NO_HAND, indexDir: null, indexCurled: true };
  }

  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const palmSize = Math.max(dist2D(wrist, middleMcp), 0.001);

  const fingerRatio = (tipIdx, pipIdx, mcpIdx) => {
    const tipDist = dist2D(landmarks[tipIdx], wrist) / palmSize;
    const pipDist = dist2D(landmarks[pipIdx], wrist) / palmSize;
    const mcpDist = dist2D(landmarks[mcpIdx], wrist) / palmSize;
    return { tipDist, pipDist, mcpDist };
  };

  const idx = fingerRatio(8, 6, 5);
  const mid = fingerRatio(12, 10, 9);
  const rng = fingerRatio(16, 14, 13);
  const pnk = fingerRatio(20, 18, 17);

  // Middle, Ring, Pinky standard checks
  const middleExt = mid.tipDist > mid.pipDist * 1.10 && mid.tipDist > mid.mcpDist * 1.20;
  const ringStrict = rng.tipDist > rng.pipDist * 1.09 && rng.tipDist > rng.mcpDist * 1.18;
  const pinkyExt = pnk.tipDist > pnk.pipDist * 1.09 && pnk.tipDist > pnk.mcpDist * 1.18;

  // Index extension: also catches sideways/forward pointing where 2D foreshortening occurs!
  const indexAwayFromMiddle = dist2D(landmarks[8], landmarks[10]) / palmSize;
  const indexStandardExt = idx.tipDist > idx.pipDist * 1.06 && idx.tipDist > idx.mcpDist * 1.15;
  const indexPointingOut =
    !middleExt &&
    !ringStrict &&
    idx.tipDist > mid.tipDist * 1.14 &&
    indexAwayFromMiddle > 0.42;
  const indexExt = indexStandardExt || indexPointingOut;
  const indexCurled = !indexExt && idx.tipDist < idx.pipDist * 1.04;

  // Forgiving ring check when paired with middle finger (S3)
  const ringPairedWithMiddle =
    middleExt &&
    rng.tipDist > rng.pipDist * 1.04 &&
    rng.tipDist > mid.tipDist * 0.82;

  // Strict Thumbs-Up check so a natural fist (where thumb rests beside index) NEVER misfires S1!
  const thumbTip = landmarks[4];
  const thumbIp = landmarks[3];
  const thumbMcp = landmarks[2];
  const indexPip = landmarks[6];
  const middlePip = landmarks[10];
  const pinkyMcp = landmarks[17];

  const thumbToIndexPip = dist2D(thumbTip, indexPip) / palmSize;
  const thumbToMiddlePip = dist2D(thumbTip, middlePip) / palmSize;
  const thumbToPinkyMcp = dist2D(thumbTip, pinkyMcp) / palmSize;
  const thumbRaisedUp = (thumbMcp.y - thumbTip.y) / palmSize > 0.24;
  const thumbOutClear =
    dist2D(thumbTip, wrist) > dist2D(thumbIp, wrist) * 1.08 &&
    thumbToIndexPip > 0.62 &&
    thumbToMiddlePip > 0.68 &&
    thumbToPinkyMcp > 0.96;

  const thumbUpSkill = thumbOutClear && thumbRaisedUp;

  const fourCount =
    (indexExt ? 1 : 0) +
    (middleExt ? 1 : 0) +
    (ringStrict ? 1 : 0) +
    (pinkyExt ? 1 : 0);

  // Direction of index finger in mirrored screen space (+1 = right, -1 = left)
  const idxDx = landmarks[8].x - landmarks[5].x;
  const indexDir = Math.abs(idxDx) > 0.012 ? (idxDx > 0 ? 1 : -1) : null;

  // 1. Open Palm (4 or 5 fingers extended)
  if (fourCount >= 4 || (fourCount === 3 && indexExt && middleExt && ringStrict && thumbOutClear)) {
    return { gesture: GESTURES.OPEN_PALM, indexDir: null, indexCurled: false };
  }

  // 2. Chiêu 2: Index + Pinky extended; Middle & Ring curled (🤘)
  if (indexExt && pinkyExt && !middleExt && !ringStrict) {
    return { gesture: GESTURES.INDEX_PINKY, indexDir: null, indexCurled: false };
  }

  // 3. Chiêu 3: Middle + Ring extended; Index & Pinky curled (🖖)
  if (middleExt && ringPairedWithMiddle && !indexExt && !pinkyExt) {
    return { gesture: GESTURES.MIDDLE_RING, indexDir: null, indexCurled };
  }

  // 4. Chiêu 4 (Ultimate): ONLY Middle finger extended; Index, Ring, Pinky curled (🖕)
  if (middleExt && !indexExt && !ringPairedWithMiddle && !pinkyExt) {
    return { gesture: GESTURES.MIDDLE_ONLY, indexDir: null, indexCurled };
  }

  // 5. Đánh thường: ONLY Index finger extended -> Fires IMMEDIATELY!
  if (indexExt && !middleExt && !ringStrict && !pinkyExt) {
    return { gesture: GESTURES.POINT_INDEX, indexDir, indexCurled: false };
  }

  // 6. Chiêu 1: Clear Thumbs-Up (👍) with all 4 fingers curled
  if (fourCount === 0 && thumbUpSkill) {
    return { gesture: GESTURES.THUMB_ONLY, indexDir: null, indexCurled: true };
  }

  // 7. Closed Fist (✊): All 4 fingers curled -> Immediately reloads Basic Attack!
  if (fourCount === 0) {
    return { gesture: GESTURES.CLOSED_FIST, indexDir: null, indexCurled: true };
  }

  return { gesture: GESTURES.OPEN_PALM, indexDir: null, indexCurled };
}

/**
 * Per-player CV Hand Processor:
 * - Instant Frame-1 Basic Attack (`POINT_INDEX`) + Instant Frame-1 Fist Reload (`CLOSED_FIST`)!
 * - 3 equal vertical zones: Bottom 1/3 = Ground, Middle 1/3 = Jump, Top 1/3 = Fly
 */
export class PlayerHandProcessor {
  constructor(playerId) {
    this.playerId = playerId;
    this.fullFrame = false;
    this.boxMin = playerId === 'P1' ? 0.05 : 0.54;
    this.boxMax = playerId === 'P1' ? 0.46 : 0.95;

    this.alpha = 0.44;
    this.deadzone = 0.003;

    this.smoothX = null;
    this.smoothY = null;
    this.lastHandSeenTime = 0;

    this.verticalZone = 'GROUND';
    this.prevVerticalZone = 'GROUND';

    // Armed initially -> Pointing out 1st time attacks IMMEDIATELY!
    this.basicArmed = true;

    this.candidateGesture = GESTURES.NO_HAND;
    this.stableFrames = 0;
    this.confirmedGesture = GESTURES.NO_HAND;
    this.triggeredSkillForHold = false;
  }

  setFullFrame(enabled) {
    this.fullFrame = !!enabled && this.playerId === 'P1';
    if (this.fullFrame) {
      this.boxMin = 0.08;
      this.boxMax = 0.92;
    } else {
      this.boxMin = this.playerId === 'P1' ? 0.05 : 0.54;
      this.boxMax = this.playerId === 'P1' ? 0.46 : 0.95;
    }
  }

  update(mirroredLandmarks, nowMs) {
    if (!mirroredLandmarks) {
      const lostMs = nowMs - this.lastHandSeenTime;
      if (this.smoothX !== null && lostMs < 250) {
        return {
          detected: true,
          moveX: 0,
          targetX: this._mapTargetX(this.smoothX),
          jumpPressed: false,
          jumpZoneActive: this.verticalZone === 'JUMP',
          flyActive: this.verticalZone === 'FLY',
          flyTargetY: this.verticalZone === 'FLY' ? this._computeFlyTargetY(this.smoothY) : null,
          guard: false,
          attackPressed: false,
          attackDir: null,
          basicArmed: this.basicArmed,
          skillPressed: 0,
          gestureName: this.confirmedGesture,
          debounceProgress: 0,
          verticalZone: this.verticalZone,
          normX: this.smoothX,
          normY: this.smoothY,
        };
      }

      this.stableFrames = 0;
      this.candidateGesture = GESTURES.NO_HAND;
      this.confirmedGesture = GESTURES.NO_HAND;
      this.triggeredSkillForHold = false;
      this.prevVerticalZone = 'GROUND';
      return {
        detected: false,
        moveX: 0,
        targetX: null,
        jumpPressed: false,
        jumpZoneActive: false,
        flyActive: false,
        flyTargetY: null,
        guard: false,
        attackPressed: false,
        attackDir: null,
        basicArmed: this.basicArmed,
        skillPressed: 0,
        gestureName: GESTURES.NO_HAND,
        debounceProgress: 0,
        verticalZone: 'GROUND',
        normX: this.smoothX,
        normY: this.smoothY,
      };
    }

    this.lastHandSeenTime = nowMs;
    const wrist = mirroredLandmarks[0];

    if (this.smoothX === null) {
      this.smoothX = wrist.x;
      this.smoothY = wrist.y;
    } else {
      const nextX = this.alpha * wrist.x + (1 - this.alpha) * this.smoothX;
      const nextY = this.alpha * wrist.y + (1 - this.alpha) * this.smoothY;
      if (Math.abs(nextX - this.smoothX) > this.deadzone) this.smoothX = nextX;
      if (Math.abs(nextY - this.smoothY) > this.deadzone) this.smoothY = nextY;
    }

    const targetX = this._mapTargetX(this.smoothX);

    if (this.smoothY < CV_ZONES.FLY_Y) {
      this.verticalZone = 'FLY';
    } else if (this.smoothY < CV_ZONES.JUMP_Y) {
      this.verticalZone = 'JUMP';
    } else {
      this.verticalZone = 'GROUND';
    }

    const jumpPressed = this.verticalZone === 'JUMP' && this.prevVerticalZone === 'GROUND';
    this.prevVerticalZone = this.verticalZone;

    const jumpZoneActive = this.verticalZone === 'JUMP';
    const flyActive = this.verticalZone === 'FLY';
    const flyTargetY = flyActive ? this._computeFlyTargetY(this.smoothY) : null;

    const { gesture: rawGesture, indexDir } = classifyHand(mirroredLandmarks);

    if (rawGesture === this.candidateGesture) {
      this.stableFrames++;
    } else {
      this.candidateGesture = rawGesture;
      this.stableFrames = 1;
      this.triggeredSkillForHold = false;
    }

    let attackPressed = false;
    let attackDir = null;
    let skillPressed = 0;

    // INSTANT RELOAD: Making a fist (`CLOSED_FIST`) reloads basic attack on Frame 1!
    if (rawGesture === GESTURES.CLOSED_FIST) {
      this.basicArmed = true;
      this.confirmedGesture = GESTURES.CLOSED_FIST;
    }

    // INSTANT ATTACK: Pointing 1 index finger (`POINT_INDEX`) when armed fires on Frame 1 (0ms debounce)!
    if (rawGesture === GESTURES.POINT_INDEX) {
      this.confirmedGesture = GESTURES.POINT_INDEX;
      if (this.basicArmed) {
        attackPressed = true;
        attackDir = indexDir;
        this.basicArmed = false; // Must close fist (`CLOSED_FIST`) to reload next shot!
      }
    }

    const isSkillGesture =
      rawGesture === GESTURES.THUMB_ONLY ||
      rawGesture === GESTURES.INDEX_PINKY ||
      rawGesture === GESTURES.MIDDLE_RING ||
      rawGesture === GESTURES.MIDDLE_ONLY;

    const requiredSkillFrames = 3;
    const debounceProgress = isSkillGesture ? Math.min(1, this.stableFrames / requiredSkillFrames) : 0;

    if (isSkillGesture && this.stableFrames >= requiredSkillFrames) {
      this.confirmedGesture = rawGesture;
      if (!this.triggeredSkillForHold) {
        if (rawGesture === GESTURES.THUMB_ONLY) skillPressed = 1;
        else if (rawGesture === GESTURES.INDEX_PINKY) skillPressed = 2;
        else if (rawGesture === GESTURES.MIDDLE_RING) skillPressed = 3;
        else if (rawGesture === GESTURES.MIDDLE_ONLY) skillPressed = 4;
        this.triggeredSkillForHold = true;
      }
    } else if (rawGesture === GESTURES.OPEN_PALM && this.stableFrames >= 2) {
      this.confirmedGesture = GESTURES.OPEN_PALM;
    }

    const atBackEdge = this.fullFrame
      ? this.smoothX < 0.115
      : (this.playerId === 'P1'
        ? this.smoothX < 0.085
        : this.smoothX > 0.915);
    const guard = this.verticalZone === 'GROUND' && this.confirmedGesture === GESTURES.OPEN_PALM && atBackEdge;

    return {
      detected: true,
      moveX: 0,
      targetX,
      jumpPressed,
      jumpZoneActive,
      flyActive,
      flyTargetY,
      guard,
      attackPressed,
      attackDir,
      basicArmed: this.basicArmed,
      skillPressed,
      gestureName: this.confirmedGesture,
      candidateGesture: this.candidateGesture,
      debounceProgress,
      verticalZone: this.verticalZone,
      normX: this.smoothX,
      normY: this.smoothY,
    };
  }

  _mapTargetX(normX) {
    const clampedX = Math.max(this.boxMin, Math.min(this.boxMax, normX));
    const ratio = (clampedX - this.boxMin) / (this.boxMax - this.boxMin);
    const minArenaX = ARENA.LEFT_WALL + HURTBOX.WIDTH * 0.5;
    const maxArenaX = ARENA.RIGHT_WALL - HURTBOX.WIDTH * 0.5;
    return minArenaX + ratio * (maxArenaX - minArenaX);
  }

  _computeFlyTargetY(y) {
    if (y === null || y === undefined) return null;
    const clamped = Math.max(0.05, Math.min(CV_ZONES.FLY_Y, y));
    const t = (clamped - 0.05) / (CV_ZONES.FLY_Y - 0.05);
    return ARENA.CEILING_Y + t * (350 - ARENA.CEILING_Y);
  }
}

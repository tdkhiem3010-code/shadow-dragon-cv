import { PlayerHandProcessor, GESTURE_LABELS, GESTURES, CV_ZONES } from './gestureRecognizer.js';

const MEDIAPIPE_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/vision_bundle.mjs';
const WASM_ROOT = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm';
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

/**
 * Asynchronous Webcam + MediaPipe HandLandmarker (numHands: 2, runningMode: VIDEO).
 * Renders the 3-tier Camera Monitor (1/3 Trên: BAY | 1/3 Giữa: NHẢY | 1/3 Dưới: ĐẤT).
 */
export class HandTracker {
  constructor(videoEl, pipCanvasEl, onStateUpdate, onStatusChange) {
    this.video = videoEl;
    this.pipCanvas = pipCanvasEl;
    this.pipCtx = pipCanvasEl ? pipCanvasEl.getContext('2d') : null;
    this.onStateUpdate = onStateUpdate;
    this.onStatusChange = onStatusChange;

    this.handLandmarker = null;
    this.stream = null;
    this.running = false;
    this.lastVideoTime = -1;

    this.p1Processor = new PlayerHandProcessor('P1');
    this.p2Processor = new PlayerHandProcessor('P2');
    this.singlePlayerMode = true;
    this.p1Processor.setFullFrame(true);

    this.lastP1Landmarks = null;
    this.lastP2Landmarks = null;
    this.lastP1State = null;
    this.lastP2State = null;
  }

  setSinglePlayerMode(enabled) {
    const next = !!enabled;
    if (this.singlePlayerMode === next) return;
    this.singlePlayerMode = next;
    this.p1Processor.setFullFrame(next);
    if (next) {
      this.lastP2Landmarks = null;
      this.lastP2State = null;
    }
  }

  async start() {
    if (this.running) return true;

    try {
      this._notify('LOADING', 'Đang tải MediaPipe...');

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Không hỗ trợ Webcam API.');
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      });
      this.video.srcObject = this.stream;
      await this.video.play();

      const vision = await import(MEDIAPIPE_CDN);
      const filesetResolver = await vision.FilesetResolver.forVisionTasks(WASM_ROOT);

      try {
        this.handLandmarker = await vision.HandLandmarker.createFromOptions(filesetResolver, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55,
        });
      } catch {
        this.handLandmarker = await vision.HandLandmarker.createFromOptions(filesetResolver, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 2,
          minHandDetectionConfidence: 0.55,
          minHandPresenceConfidence: 0.55,
          minTrackingConfidence: 0.55,
        });
      }

      this.running = true;
      this._notify('READY', this.singlePlayerMode ? '1 Tay Toàn Khung' : '2 Tay Sẵn Sàng');
      this._loop();
      return true;
    } catch (err) {
      console.warn('[HandTracker] Không thể bật Webcam CV:', err);
      this._notify('ERROR', 'Không có cam — Phím [K]');
      return false;
    }
  }

  stop() {
    this.running = false;
    if (this.stream) {
      for (const track of this.stream.getTracks()) track.stop();
      this.stream = null;
    }
  }

  _notify(status, message) {
    if (this.onStatusChange) this.onStatusChange(status, message);
  }

  _loop() {
    if (!this.running) return;

    if (this.video.readyState >= 2 && this.video.currentTime !== this.lastVideoTime) {
      this.lastVideoTime = this.video.currentTime;
      const nowMs = performance.now();

      const results = this.handLandmarker.detectForVideo(this.video, nowMs);
      let p1Lm = null;
      let p2Lm = null;

      if (results && results.landmarks) {
        if (this.singlePlayerMode) {
          // 1-Player Full-Cam Mode: Use the entire camera width without splitting left/right
          const mirroredList = results.landmarks.map((rawLm) =>
            rawLm.map((pt) => ({ x: 1 - pt.x, y: pt.y, z: pt.z }))
          );
          if (mirroredList.length === 1) {
            p1Lm = mirroredList[0];
          } else if (mirroredList.length > 1) {
            const refX = this.p1Processor.smoothX !== null ? this.p1Processor.smoothX : 0.5;
            mirroredList.sort((a, b) => Math.abs(a[0].x - refX) - Math.abs(b[0].x - refX));
            p1Lm = mirroredList[0];
          }
        } else {
          // 2-Player Solo Mode: Split left half (P1) | right half (P2)
          for (const rawLm of results.landmarks) {
            const mirrored = rawLm.map((pt) => ({ x: 1 - pt.x, y: pt.y, z: pt.z }));
            if (mirrored[0].x < 0.5) {
              if (!p1Lm) p1Lm = mirrored;
            } else {
              if (!p2Lm) p2Lm = mirrored;
            }
          }
        }
      }

      this.lastP1Landmarks = p1Lm;
      this.lastP2Landmarks = this.singlePlayerMode ? null : p2Lm;

      const p1State = this.p1Processor.update(p1Lm, nowMs);
      const p2State = this.singlePlayerMode
        ? this.p2Processor.update(null, nowMs)
        : this.p2Processor.update(p2Lm, nowMs);
      this.lastP1State = p1State;
      this.lastP2State = p2State;

      if (this.onStateUpdate) {
        this.onStateUpdate(p1State, p2State);
      }

      this._drawPIP();
    }

    requestAnimationFrame(() => this._loop());
  }

  _drawPIP() {
    if (!this.pipCtx || !this.pipCanvas) return;
    const ctx = this.pipCtx;
    const w = this.pipCanvas.width;
    const h = this.pipCanvas.height;

    ctx.save();
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(this.video, 0, 0, w, h);
    ctx.restore();

    ctx.fillStyle = 'rgba(8, 3, 12, 0.30)';
    ctx.fillRect(0, 0, w, h);

    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);

    // Center P1 | P2 split line ONLY in 2-Player Solo mode
    if (!this.singlePlayerMode) {
      ctx.strokeStyle = 'rgba(255, 210, 140, 0.75)';
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 0);
      ctx.lineTo(w * 0.5, h);
      ctx.stroke();
    }

    // Exact 1/3 horizontal zone dividers: Top 1/3 BAY | Middle 1/3 NHẢY | Bottom 1/3 ĐẤT
    const flyLineY = h * CV_ZONES.FLY_Y;
    const jumpLineY = h * CV_ZONES.JUMP_Y;

    ctx.strokeStyle = 'rgba(80, 255, 180, 0.75)';
    ctx.beginPath();
    ctx.moveTo(0, flyLineY);
    ctx.lineTo(w, flyLineY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 224, 102, 0.75)';
    ctx.beginPath();
    ctx.moveTo(0, jumpLineY);
    ctx.lineTo(w, jumpLineY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Zone labels at center
    ctx.font = 'bold 9px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#80ffb4';
    ctx.fillText('1/3 TRÊN: BAY', w * 0.5, flyLineY - 4);
    ctx.fillStyle = '#ffe066';
    ctx.fillText('1/3 GIỮA: NHẢY', w * 0.5, jumpLineY - 4);
    ctx.fillStyle = '#ffd0a8';
    ctx.fillText('1/3 DƯỚI: ĐẤT', w * 0.5, h - 18);

    if (this.lastP1Landmarks) this._drawHand(ctx, this.lastP1Landmarks, '#ff6b3d', this.lastP1State);
    if (!this.singlePlayerMode && this.lastP2Landmarks) {
      this._drawHand(ctx, this.lastP2Landmarks, '#45d4ff', this.lastP2State);
    }

    // Realtime player gesture + reload status at bottom
    ctx.font = 'bold 9.5px Segoe UI, sans-serif';
    if (this.singlePlayerMode) {
      ctx.fillStyle = '#ffb088';
      ctx.textAlign = 'center';
      ctx.fillText(`TAY ĐIỀU KHIỂN: ${this._formatStateText(this.lastP1State)}`, w * 0.5, h - 5);
    } else {
      ctx.fillStyle = '#ff9d76';
      ctx.textAlign = 'left';
      ctx.fillText(`P1: ${this._formatStateText(this.lastP1State)}`, 5, h - 5);

      ctx.fillStyle = '#8ee4ff';
      ctx.textAlign = 'right';
      ctx.fillText(`P2: ${this._formatStateText(this.lastP2State)}`, w - 5, h - 5);
    }
  }

  _formatStateText(st) {
    if (!st || !st.detected) return 'Chờ tay...';
    if (st.gestureName === GESTURES.POINT_INDEX && !st.basicArmed) {
      return '✊ Nắm đấm để nạp!';
    }
    return GESTURE_LABELS[st.gestureName] || st.gestureName;
  }

  _drawHand(ctx, lm, color, state) {
    const w = this.pipCanvas.width;
    const h = this.pipCanvas.height;

    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    for (const [a, b] of HAND_CONNECTIONS) {
      ctx.beginPath();
      ctx.moveTo(lm[a].x * w, lm[a].y * h);
      ctx.lineTo(lm[b].x * w, lm[b].y * h);
      ctx.stroke();
    }

    // Highlight wrist dot (green if basic attack armed, orange if needs fist reload)
    const wx = lm[0].x * w;
    const wy = lm[0].y * h;
    ctx.fillStyle = state && state.basicArmed ? '#66ffaa' : '#ffaa44';
    ctx.beginPath();
    ctx.arc(wx, wy, 4.5, 0, Math.PI * 2);
    ctx.fill();

    if (state && state.debounceProgress > 0 && state.debounceProgress < 1) {
      ctx.strokeStyle = '#ffe066';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wx, wy, 13, -Math.PI * 0.5, -Math.PI * 0.5 + state.debounceProgress * Math.PI * 2);
      ctx.stroke();
    }
  }
}

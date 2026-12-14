/**
 * Stable 60 FPS Game Loop with clamped deltaTime, hit-stop, and slow-motion support.
 */
export class GameLoop {
  constructor(updateFn, renderFn) {
    this.updateFn = updateFn;
    this.renderFn = renderFn;

    this.running = false;
    this.rafId = null;
    this.lastTime = 0;

    // Game feel timers
    this.hitStopTimer = 0;
    this.timeScale = 1.0;

    // FPS tracking
    this.fps = 60;
    this._frameCount = 0;
    this._fpsTimer = 0;
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame((now) => this._tick(now));
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  triggerHitStop(seconds) {
    this.hitStopTimer = Math.max(this.hitStopTimer, seconds);
  }

  setTimeScale(scale) {
    this.timeScale = scale;
  }

  _tick(now) {
    if (!this.running) return;

    const rawDt = Math.min((now - this.lastTime) / 1000, 0.05); // clamp to 50ms max
    this.lastTime = now;

    // Update FPS every 0.4s
    this._frameCount++;
    this._fpsTimer += rawDt;
    if (this._fpsTimer >= 0.4) {
      this.fps = Math.round(this._frameCount / this._fpsTimer);
      this._frameCount = 0;
      this._fpsTimer = 0;
    }

    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - rawDt);
      // Still render during hit-stop (for screen shake / flash)
      this.renderFn(rawDt);
    } else {
      const scaledDt = rawDt * this.timeScale;
      this.updateFn(scaledDt, rawDt);
      this.renderFn(rawDt);
    }

    this.rafId = requestAnimationFrame((t) => this._tick(t));
  }
}

/**
 * Hybrid Real-Sample + Procedural Web Audio Engine for SHADOW DRAGON: NGŨ NGUYÊN CHIẾN
 * Features:
 * - Preloads real royalty-free .mp3 SFX (dragon roars, elemental skills, impacts, parry, guard, gong)
 * - Automatic fallback to procedural Web Audio synthesis if a sample is still loading or unavailable
 * - Auto-unlock on first user gesture (click / keydown)
 * - Dynamic procedural Martial Taiko + Dark Pentatonic BGM (menu / story / battle moods)
 */
const SFX_FILES = {
  roar: 'assets/sounds/roar.mp3',
  roar_boss: 'assets/sounds/roar_boss.mp3',
  fire: 'assets/sounds/fire.mp3',
  ice: 'assets/sounds/ice.mp3',
  bolt: 'assets/sounds/bolt.mp3',
  wind: 'assets/sounds/wind.mp3',
  earth: 'assets/sounds/earth.mp3',
  hit_light: 'assets/sounds/hit_light.mp3',
  hit_heavy: 'assets/sounds/hit_heavy.mp3',
  parry: 'assets/sounds/parry.mp3',
  guard: 'assets/sounds/guard.mp3',
  gong: 'assets/sounds/gong.mp3',
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.bgmEnabled = true;
    this.bgmMood = null; // 'MENU' | 'FIGHT' | null
    this._bgmTimer = null;
    this._bgmStep = 0;
    this._noiseCache = null;
    this._buffers = {};
    this._loadingSamples = false;
  }

  unlock() {
    const ctx = this._ensureCtx();
    if (ctx) {
      this._preloadSamples(ctx);
      if (this.bgmEnabled && this.bgmMood && !this._bgmTimer) {
        this._startBgmLoop();
      }
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.muted) this.stopBgm();
    else if (this.bgmEnabled && this.bgmMood) this._startBgmLoop();
    return this.muted;
  }

  setBgmMood(mood) {
    if (this.bgmMood === mood && this._bgmTimer) return;
    this.bgmMood = mood;
    this.stopBgm();
    if (!this.muted && this.bgmEnabled && mood) {
      this._startBgmLoop();
    }
  }

  stopBgm() {
    if (this._bgmTimer) {
      clearInterval(this._bgmTimer);
      this._bgmTimer = null;
    }
  }

  _startBgmLoop() {
    this.stopBgm();
    this._bgmStep = 0;
    const stepMs = this.bgmMood === 'FIGHT' ? 220 : 420;
    this._bgmTimer = setInterval(() => {
      if (this.muted || !this.bgmEnabled || !this.ctx || this.ctx.state !== 'running') return;
      this._playBgmStep(this._bgmStep++);
    }, stepMs);
  }

  _playBgmStep(step) {
    const ctx = this.ctx;
    const now = ctx.currentTime;

    if (this.bgmMood === 'FIGHT') {
      // Intense Shadow-Fight style Taiko percussion + D-minor pentatonic battle bass
      const beat = step % 8;
      // Taiko drum hits on beats 0, 3, 4, 6
      if (beat === 0 || beat === 3 || beat === 4 || beat === 6) {
        const strong = beat === 0 || beat === 4;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(strong ? 105 : 88, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.16);
        g.gain.setValueAtTime(strong ? 0.14 : 0.08, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.19);
      }
      // Crisp wooden clack / hi-hat on odd beats
      if (beat % 2 === 1) {
        const src = ctx.createBufferSource();
        src.buffer = this._getNoise(ctx);
        const flt = ctx.createBiquadFilter();
        flt.type = 'highpass';
        flt.frequency.value = 3400;
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.032, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
        src.connect(flt).connect(g).connect(ctx.destination);
        src.start(now);
        src.stop(now + 0.06);
      }
      // Pentatonic koto/synth motif (D3, F3, G3, A3, C4, D4)
      const riff = [146.83, 0, 174.61, 196.0, 220.0, 0, 196.0, 174.61, 146.83, 0, 220.0, 261.63, 293.66, 0, 220.0, 196.0];
      const freq = riff[step % riff.length];
      if (freq > 0) {
        const osc = ctx.createOscillator();
        const flt = ctx.createBiquadFilter();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        flt.type = 'lowpass';
        flt.frequency.setValueAtTime(1400, now);
        flt.frequency.exponentialRampToValueAtTime(320, now + 0.24);
        g.gain.setValueAtTime(0.055, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(flt).connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.28);
      }
    } else {
      // Mystic Sanctuary Menu / Story ambient pentatonic chords + slow temple pulse
      const notes = [146.83, 220.0, 261.63, 293.66, 220.0, 174.61, 196.0, 146.83];
      const freq = notes[step % notes.length];
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.048, now + 0.08);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);

      if (step % 4 === 0) {
        const bass = ctx.createOscillator();
        const bg = ctx.createGain();
        bass.type = 'triangle';
        bass.frequency.setValueAtTime(73.42, now);
        bg.gain.setValueAtTime(0.06, now);
        bg.gain.exponentialRampToValueAtTime(0.001, now + 1.1);
        bass.connect(bg).connect(ctx.destination);
        bass.start(now);
        bass.stop(now + 1.15);
      }
    }
  }

  _ensureCtx() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this._preloadSamples(this.ctx);
    return this.ctx;
  }

  _preloadSamples(ctx) {
    if (this._loadingSamples || !ctx || typeof fetch !== 'function') return;
    this._loadingSamples = true;
    this._sampleMeta = {};
    for (const [key, url] of Object.entries(SFX_FILES)) {
      fetch(url)
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((arr) => (arr ? ctx.decodeAudioData(arr) : null))
        .then((decoded) => {
          if (!decoded) return;
          this._buffers[key] = decoded;
          // Precompute leading-silence trim offset and peak for punchy playback
          const data = decoded.getChannelData(0);
          let peak = 0;
          for (let i = 0; i < data.length; i++) {
            const a = Math.abs(data[i]);
            if (a > peak) peak = a;
          }
          const thresh = Math.max(0.03, peak * 0.14);
          let startIdx = 0;
          for (let i = 0; i < data.length; i++) {
            if (Math.abs(data[i]) >= thresh) {
              startIdx = Math.max(0, i - Math.floor(decoded.sampleRate * 0.02));
              break;
            }
          }
          this._sampleMeta[key] = {
            offset: startIdx / decoded.sampleRate,
            normGain: peak > 0.01 ? Math.min(2.2, 0.92 / peak) : 1.0,
          };
        })
        .catch(() => {});
    }
  }

  _playSample(key, { volume = 0.72, rate = 1.0, jitter = 0.05, maxDur = 0, bassBoost = false } = {}) {
    if (this.muted) return true;
    const ctx = this._ensureCtx();
    const buf = this._buffers[key];
    if (!ctx || !buf) return false;

    const meta = (this._sampleMeta && this._sampleMeta[key]) || { offset: 0, normGain: 1.0 };
    const offset = Math.min(meta.offset, Math.max(0, buf.duration - 0.15));
    const effVol = volume * meta.normGain;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const delta = jitter > 0 ? (Math.random() * 2 - 1) * jitter : 0;
    src.playbackRate.setValueAtTime(Math.max(0.5, rate + delta), now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(effVol, now);
    const playLen = Math.max(0.1, buf.duration - offset);
    if (maxDur > 0 && playLen > maxDur) {
      g.gain.setValueAtTime(effVol, now + Math.max(0.05, maxDur - 0.16));
      g.gain.exponentialRampToValueAtTime(0.001, now + maxDur);
    }

    if (bassBoost) {
      const shelf = ctx.createBiquadFilter();
      shelf.type = 'lowshelf';
      shelf.frequency.value = 180;
      shelf.gain.value = 8;
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -14;
      comp.ratio.value = 4;
      src.connect(shelf).connect(g).connect(comp).connect(ctx.destination);
    } else {
      src.connect(g).connect(ctx.destination);
    }

    src.start(now, offset, maxDur > 0 ? maxDur + 0.02 : undefined);
    return true;
  }

  _getNoise(ctx) {
    if (this._noiseCache && this._noiseCache.sampleRate === ctx.sampleRate) {
      return this._noiseCache;
    }
    const len = Math.floor(ctx.sampleRate * 0.6);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
    this._noiseCache = buf;
    return buf;
  }

  playRoar(isBoss = false) {
    if (this._playSample(isBoss ? 'roar_boss' : 'roar', {
      volume: isBoss ? 1.05 : 0.92,
      rate: isBoss ? 0.94 : 1.0,
      jitter: 0.05,
      maxDur: isBoss ? 1.9 : 1.5,
      bassBoost: true,
    })) {
      // Sub-bass chest rumble layer so the roar feels massive
      const ctx = this._ensureCtx();
      if (ctx) {
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(isBoss ? 72 : 90, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.48);
        const flt = ctx.createBiquadFilter();
        flt.type = 'lowpass';
        flt.frequency.value = 180;
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.connect(flt).connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.52);
      }
      return;
    }
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const dur = isBoss ? 0.72 : 0.52;
    const base = isBoss ? 86 : 112;

    // Dual detuned sawtooth growl through sweeping lowpass
    [base, base * 1.07].forEach((f) => {
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f * 1.35, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.52, now + dur);

      flt.type = 'lowpass';
      flt.frequency.setValueAtTime(920, now);
      flt.frequency.exponentialRampToValueAtTime(210, now + dur);
      flt.Q.value = 4.2;

      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.20, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(flt).connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    });

    // Breath roar noise layer
    const src = ctx.createBufferSource();
    src.buffer = this._getNoise(ctx);
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.setValueAtTime(isBoss ? 360 : 480, now);
    flt.frequency.exponentialRampToValueAtTime(160, now + dur);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.22, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(flt).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  playGong() {
    if (this._playSample('gong', { volume: 0.80, jitter: 0.02, maxDur: 2.2 })) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const freqs = [110, 165, 224, 338, 495];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 1.6);
      gain.gain.setValueAtTime(0.24 / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.85);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.9);
    });
  }

  playParry() {
    if (this._playSample('parry', { volume: 0.76, jitter: 0.06 })) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    [1320, 2140, 3480].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.26 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    });
  }

  playGuard() {
    if (this._playSample('guard', { volume: 0.68, jitter: 0.06 })) return;
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.14);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  playHit(heavy = false) {
    if (this._playSample(heavy ? 'hit_heavy' : 'hit_light', {
      volume: heavy ? 0.78 : 0.64,
      jitter: 0.07,
      maxDur: heavy ? 0.9 : 0.5,
    })) {
      return;
    }
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy sub-bass thump
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 165 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + (heavy ? 0.26 : 0.14));
    gain.gain.setValueAtTime(heavy ? 0.48 : 0.30, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.28 : 0.16));
    osc.connect(gain).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);

    // Impact crack noise
    const src = ctx.createBufferSource();
    src.buffer = this._getNoise(ctx);
    const flt = ctx.createBiquadFilter();
    flt.type = 'bandpass';
    flt.frequency.value = heavy ? 620 : 1100;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(heavy ? 0.32 : 0.18, now);
    ng.gain.exponentialRampToValueAtTime(0.001, now + (heavy ? 0.16 : 0.09));
    src.connect(flt).connect(ng).connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.18);
  }

  playSkill(elementOrPayload, isUltimate = false) {
    const payload = typeof elementOrPayload === 'object' && elementOrPayload !== null
      ? elementOrPayload
      : { element: elementOrPayload, isUltimate };
    const element = payload.element || 'FIRE';
    const ult = Boolean(payload.isUltimate || isUltimate);

    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    if (ult) {
      this.playRoar(true);
    } else if (!this._playSample('roar', { volume: 0.82, rate: 1.03, jitter: 0.06, maxDur: 1.25, bassBoost: true })) {
      this.playRoar(false);
    }

    const keyMap = { FIRE: 'fire', ICE: 'ice', BOLT: 'bolt', WIND: 'wind', EARTH: 'earth' };
    const sampleKey = keyMap[element] || 'fire';
    if (this._playSample(sampleKey, {
      volume: ult ? 0.82 : 0.66,
      rate: element === 'ICE' ? 1.15 : 1.0,
      jitter: 0.06,
      maxDur: ult ? 1.8 : 1.1,
    })) {
      if (element === 'ICE') {
        // Subtle crystalline chime layer over real shard whoosh
        [2080, 3120].forEach((f, idx) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(f, now);
          g.gain.setValueAtTime(0.06 / (idx + 1), now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
          osc.connect(g).connect(ctx.destination);
          osc.start(now);
          osc.stop(now + 0.26);
        });
      }
      return;
    }

    if (element === 'FIRE' || element === 'WIND') {
      const src = ctx.createBufferSource();
      src.buffer = this._getNoise(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(element === 'FIRE' ? 460 : 1320, now);
      filter.frequency.exponentialRampToValueAtTime(element === 'FIRE' ? 140 : 480, now + 0.36);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.36, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      src.connect(filter).connect(g).connect(ctx.destination);
      src.start(now);
      src.stop(now + 0.4);
    } else if (element === 'ICE') {
      [1560, 2340, 3120].forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f, now);
        g.gain.setValueAtTime(0.18 / (idx + 1), now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.34);
        osc.connect(g).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.36);
      });
    } else if (element === 'BOLT') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.24);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    } else {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(102, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.42);
      g.gain.setValueAtTime(0.45, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
      osc.connect(g).connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.46);
    }
  }

  playLockIn() {
    const ctx = this._ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.setValueAtTime(780, now + 0.08);
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(g).connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

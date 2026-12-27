// Vibrant, Cheerful Christmas Arcade Web Audio Synthesizer (festive major melody + sleigh bells + SFX)

class StealthAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private isConnected = false;
  private stepIdx = 0;
  private muted = false;
  private musicEnabled = true;
  private atmosphereMode: 'festive' | 'mystery' = 'festive';
  private lastClickMs = 0;

  // Eerie horror/mystery minor-key loop for the Grinch Origin backstory: [celestaHz, echoHz, darkBassHz, windWhoosh]
  private readonly mysteryMelody: [number, number, number, boolean][] = [
    [587.33, 0, 73.42, true],     // D5 / D2
    [698.46, 587.33, 0, false],   // F5 / D5
    [659.25, 0, 77.78, false],    // E5 / Eb2 (creepy minor-2nd tension)
    [554.37, 659.25, 0, false],   // C#5 / E5
    [440.0, 0, 69.3, true],       // A4 / C#2
    [466.16, 440.0, 0, false],    // Bb4 / A4
    [554.37, 0, 103.83, false],   // C#5 / G#2 (tritone chill)
    [587.33, 440.0, 73.42, false],// D5 / D2
    [698.46, 0, 73.42, true],     // F5 / D2
    [622.25, 587.33, 0, false],   // Eb5 / D5
    [554.37, 0, 69.3, false],     // C#5 / C#2
    [440.0, 349.23, 0, false],    // A4 / F4
    [392.0, 0, 65.41, true],      // G4 / C2
    [415.3, 392.0, 0, false],     // G#4 / G4
    [554.37, 0, 69.3, false],     // C#5 / C#2
    [587.33, 293.66, 73.42, false],// D5 / D4 / D2
  ];

  // Upbeat, bright C-Major festive Christmas arcade loop: [leadHz, harmonyHz, bassHz, sleighBell]
  private readonly cheerfulMelody: [number, number, number, boolean][] = [
    // Phrase 1: Sparkling Jingle bounce (C major -> F major)
    [659.25, 523.25, 130.81, true],  // E5 + C5 / C3
    [659.25, 0, 196.0, false],       // E5 / G3
    [659.25, 523.25, 130.81, true],  // E5 + C5 / C3
    [783.99, 0, 261.63, false],      // G5 / C4
    [659.25, 523.25, 174.61, true],  // E5 + C5 / F3
    [523.25, 392.0, 261.63, false],  // C5 + G4 / C4
    [587.33, 440.0, 174.61, true],   // D5 + A4 / F3
    [659.25, 523.25, 196.0, true],   // E5 + C5 / G3

    // Phrase 2: Cheerful North Pole dance (F major -> G7 -> C major)
    [698.46, 523.25, 174.61, true],  // F5 + C5 / F3
    [698.46, 0, 220.0, false],       // F5 / A3
    [698.46, 587.33, 174.61, true],  // F5 + D5 / F3
    [659.25, 523.25, 261.63, false], // E5 + C5 / C4
    [659.25, 493.88, 196.0, true],   // E5 + B4 / G3
    [587.33, 392.0, 293.66, false],  // D5 + G4 / D4
    [587.33, 493.88, 196.0, true],   // D5 + B4 / G3
    [783.99, 587.33, 196.0, true],   // G5 + D5 / G3

    // Phrase 3: Happy rising chime (C major -> A minor -> F -> G)
    [659.25, 523.25, 130.81, true],  // E5 + C5 / C3
    [783.99, 659.25, 196.0, false],  // G5 + E5 / G3
    [880.0, 659.25, 220.0, true],    // A5 + E5 / A3
    [783.99, 523.25, 261.63, false], // G5 + C5 / C4
    [698.46, 523.25, 174.61, true],  // F5 + C5 / F3
    [659.25, 523.25, 196.0, false],  // E5 + C5 / G3
    [587.33, 493.88, 196.0, true],   // D5 + B4 / G3
    [523.25, 392.0, 130.81, true],   // C5 + G4 / C3

    // Phrase 4: Joyful festive turnaround with high sparkle
    [783.99, 659.25, 130.81, true],  // G5 + E5 / C3
    [880.0, 0, 261.63, false],       // A5 / C4
    [1046.5, 783.99, 174.61, true],  // C6 + G5 / F3
    [880.0, 659.25, 220.0, false],   // A5 + E5 / A3
    [783.99, 587.33, 196.0, true],   // G5 + D5 / G3
    [659.25, 493.88, 246.94, false], // E5 + B4 / B3
    [523.25, 392.0, 130.81, true],   // C5 + G4 / C3
    [659.25, 523.25, 196.0, true],   // E5 + C5 / G3
  ];

  private isSoundOn(): boolean {
    return !this.muted && this.musicEnabled;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.isSoundOn() ? 0.95 : 0;
      if (this.isSoundOn()) {
        this.masterGain.connect(this.ctx.destination);
        this.isConnected = true;
      }

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.isSoundOn() ? 0.68 : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.isSoundOn() ? 0.95 : 0;
      this.sfxGain.connect(this.masterGain);
    }
    if (this.isSoundOn()) {
      if (!this.isConnected && this.masterGain) {
        this.masterGain.connect(this.ctx.destination);
        this.isConnected = true;
      }
      if (this.ctx.state === 'suspended') {
        void this.ctx.resume().catch(() => {});
      }
    }
    return this.ctx;
  }

  public dispose(): void {
    this.stopMusic();
    this.muted = true;
    this.musicEnabled = false;
    if (this.masterGain && this.isConnected) {
      try {
        this.masterGain.disconnect();
      } catch {
        // Ignore disconnect error
      }
      this.isConnected = false;
    }
    if (this.ctx && this.ctx.state !== 'closed') {
      void this.ctx.close().catch(() => {});
    }
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
  }

  private runWithAudio(fn: (ctx: AudioContext, sfxDest: GainNode) => void): void {
    if (!this.isSoundOn()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const sfxDest = this.sfxGain;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.isSoundOn()) fn(ctx, sfxDest);
      }).catch(() => {});
    } else {
      fn(ctx, sfxDest);
    }
  }

  public unlock(): void {
    if (!this.isSoundOn()) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      void ctx.resume().then(() => {
        if (this.isSoundOn()) {
          this.stopMusic();
          this.startMusic();
        }
      }).catch(() => {});
    } else if (this.musicTimer === null) {
      this.startMusic();
    }
  }

  private triggerHaptic(pattern: number | number[] = 14): void {
    if (!this.isSoundOn() && pattern !== 0) return;
    try {
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
      }
    } catch {
      // Ignore vibration failures in restricted contexts
    }
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const len = Math.floor(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buf;
    return buf;
  }

  public sync(muted: boolean, musicEnabled: boolean): void {
    this.muted = muted;
    this.musicEnabled = musicEnabled;
    const on = this.isSoundOn();

    if (!on) {
      this.stopMusic();
      this.triggerHaptic(0);
      if (this.ctx && this.masterGain && this.musicGain && this.sfxGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0, now);
        this.musicGain.gain.cancelScheduledValues(now);
        this.musicGain.gain.setValueAtTime(0, now);
        this.sfxGain.gain.cancelScheduledValues(now);
        this.sfxGain.gain.setValueAtTime(0, now);
        if (this.isConnected) {
          try {
            this.masterGain.disconnect();
          } catch {
            // Ignore disconnect errors
          }
          this.isConnected = false;
        }
        if (this.ctx.state === 'running') {
          void this.ctx.suspend().catch(() => {});
        }
      }
      return;
    }

    const ctx = this.ensureContext();
    if (ctx && this.masterGain && this.musicGain && this.sfxGain) {
      const now = ctx.currentTime;
      if (!this.isConnected) {
        this.masterGain.connect(ctx.destination);
        this.isConnected = true;
      }
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(0.95, now);
      this.musicGain.gain.cancelScheduledValues(now);
      this.musicGain.gain.setValueAtTime(0.68, now);
      this.sfxGain.gain.cancelScheduledValues(now);
      this.sfxGain.gain.setValueAtTime(0.95, now);
      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }
    }
    this.startMusic();
  }

  public setAtmosphereMode(mode: 'festive' | 'mystery'): void {
    if (this.atmosphereMode === mode) return;
    this.atmosphereMode = mode;
    this.stepIdx = 0;
    if (this.isSoundOn()) {
      this.stopMusic();
      this.startMusic();
    }
  }

  public setVoiceDucking(ducked: boolean): void {
    if (!this.isSoundOn() || !this.ctx || !this.musicGain) return;
    const now = this.ctx.currentTime;
    const target = ducked ? 0.16 : 0.68;
    this.musicGain.gain.cancelScheduledValues(now);
    this.musicGain.gain.setTargetAtTime(target, now, 0.12);
  }

  public isAudioEnabled(): boolean {
    return this.isSoundOn();
  }

  public startMusic(): void {
    if (!this.isSoundOn() || this.musicTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const tick = () => {
      if (!this.isSoundOn()) {
        this.stopMusic();
        return;
      }

      if (this.atmosphereMode === 'mystery') {
        const [celesta, echo, darkBass, coldWind] =
          this.mysteryMelody[this.stepIdx % this.mysteryMelody.length];
        this.stepIdx += 1;

        if (celesta > 0) this.musicTone(celesta, 0.34, 'sine', 0.14);
        if (echo > 0) this.musicTone(echo, 0.32, 'sine', 0.07, 0.11);
        if (darkBass > 0) this.musicTone(darkBass, 0.52, 'sawtooth', 0.055);
        if (coldWind) {
          this.musicTone(146.83, 0.45, 'triangle', 0.06, 0.02);
        }
        this.musicTimer = window.setTimeout(tick, 340);
        return;
      }

      const [lead, harmony, bass, sleighBell] =
        this.cheerfulMelody[this.stepIdx % this.cheerfulMelody.length];
      this.stepIdx += 1;

      if (lead > 0) this.musicTone(lead, 0.17, 'triangle', 0.19);
      if (harmony > 0) this.musicTone(harmony, 0.16, 'sine', 0.11, 0.01);
      if (bass > 0) this.musicTone(bass, 0.15, 'triangle', 0.16);
      if (sleighBell) {
        this.musicTone(2637.02, 0.065, 'sine', 0.06, 0.015);
        this.musicTone(3135.96, 0.075, 'sine', 0.05, 0.03);
      }

      this.musicTimer = window.setTimeout(tick, 195);
    };
    tick();
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private musicTone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    vol = 0.16,
    delay = 0
  ): void {
    if (!this.isSoundOn()) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain || ctx.state === 'suspended') return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(vol, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  private tone(
    freq: number,
    dur: number,
    type: OscillatorType = 'sine',
    vol = 0.16,
    delay = 0,
    slideTo?: number
  ): void {
    if (!this.isSoundOn()) return;
    this.runWithAudio((ctx, sfxDest) => {
      const start = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
      }
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(sfxDest);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  }

  public playClick(): void {
    if (!this.isSoundOn()) return;
    const nowMs = typeof performance !== 'undefined' ? performance.now() : Date.now();
    if (nowMs - this.lastClickMs < 75) return;
    this.lastClickMs = nowMs;

    this.triggerHaptic(14);
    this.runWithAudio((ctx, sfxDest) => {
      const t = ctx.currentTime;

      // Hollow wooden block resonance (crisp "tik/tock!")
      const bodyOsc = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      bodyOsc.type = 'sine';
      bodyOsc.frequency.setValueAtTime(760, t);
      bodyOsc.frequency.exponentialRampToValueAtTime(520, t + 0.075);
      bodyGain.gain.setValueAtTime(0.001, t);
      bodyGain.gain.linearRampToValueAtTime(0.58, t + 0.002);
      bodyGain.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      bodyOsc.connect(bodyGain);
      bodyGain.connect(sfxDest);
      bodyOsc.start(t);
      bodyOsc.stop(t + 0.09);

      // Tuned upper hollow partial (woodblock character)
      const overOsc = ctx.createOscillator();
      const overGain = ctx.createGain();
      overOsc.type = 'triangle';
      overOsc.frequency.setValueAtTime(1160, t);
      overOsc.frequency.exponentialRampToValueAtTime(860, t + 0.055);
      overGain.gain.setValueAtTime(0.001, t);
      overGain.gain.linearRampToValueAtTime(0.34, t + 0.002);
      overGain.gain.exponentialRampToValueAtTime(0.001, t + 0.062);
      overOsc.connect(overGain);
      overGain.connect(sfxDest);
      overOsc.start(t);
      overOsc.stop(t + 0.068);

      // Snappy mallet tick transient
      const noise = ctx.createBufferSource();
      noise.buffer = this.getNoiseBuffer(ctx);
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2500, t);
      filter.Q.setValueAtTime(3.6, t);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.2, t);
      nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.018);
      noise.connect(filter);
      filter.connect(nGain);
      nGain.connect(sfxDest);
      noise.start(t);
      noise.stop(t + 0.022);
    });
  }

  public playWhoosh(): void {
    if (!this.isSoundOn()) return;
    this.triggerHaptic([12, 22, 18]);
    this.runWithAudio((ctx, sfxDest) => {
      const t = ctx.currentTime;

      // Duck music briefly so the whoosh shines cleanly during screen transition
      if (this.musicGain && this.isSoundOn()) {
        this.musicGain.gain.cancelScheduledValues(t);
        this.musicGain.gain.setValueAtTime(0.68, t);
        this.musicGain.gain.linearRampToValueAtTime(0.22, t + 0.06);
        this.musicGain.gain.linearRampToValueAtTime(0.68, t + 0.48);
      }

      // Bold wide-swept wind whoosh across 480ms
      const src = ctx.createBufferSource();
      src.buffer = this.getNoiseBuffer(ctx);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.Q.setValueAtTime(3.4, t);
      filter.frequency.setValueAtTime(160, t);
      filter.frequency.exponentialRampToValueAtTime(4200, t + 0.16);
      filter.frequency.exponentialRampToValueAtTime(240, t + 0.47);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.95, t + 0.11);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(sfxDest);
      src.start(t);
      src.stop(t + 0.5);

      // Deep air sweep body + festive shimmer glide
      const airOsc = ctx.createOscillator();
      const airGain = ctx.createGain();
      airOsc.type = 'sine';
      airOsc.frequency.setValueAtTime(150, t);
      airOsc.frequency.exponentialRampToValueAtTime(560, t + 0.17);
      airOsc.frequency.exponentialRampToValueAtTime(210, t + 0.42);
      airGain.gain.setValueAtTime(0.001, t);
      airGain.gain.linearRampToValueAtTime(0.28, t + 0.09);
      airGain.gain.exponentialRampToValueAtTime(0.001, t + 0.43);
      airOsc.connect(airGain);
      airGain.connect(sfxDest);
      airOsc.start(t);
      airOsc.stop(t + 0.45);
    });
  }

  public playLoot(): void {
    this.tone(659.25, 0.09, 'sine', 0.16, 0);
    this.tone(987.77, 0.15, 'triangle', 0.15, 0.06);
  }

  public playKey(): void {
    this.tone(880, 0.08, 'sine', 0.16, 0);
    this.tone(1174.66, 0.14, 'sine', 0.16, 0.07);
    this.tone(1318.5, 0.18, 'sine', 0.14, 0.14);
  }

  public playDoor(): void {
    this.tone(180, 0.14, 'sawtooth', 0.09, 0, 260);
  }

  public playHide(): void {
    this.tone(320, 0.1, 'sine', 0.11, 0, 190);
  }

  public playSwitch(): void {
    this.tone(440, 0.06, 'square', 0.09, 0);
    this.tone(660, 0.1, 'square', 0.09, 0.06);
  }

  public playPotion(): void {
    this.tone(523.25, 0.12, 'sine', 0.14, 0, 783.99);
    this.tone(783.99, 0.18, 'triangle', 0.14, 0.08, 1174.66);
    this.tone(1046.5, 0.22, 'sine', 0.12, 0.16, 1567.98);
  }

  public playSuspicious(): void {
    this.tone(420, 0.11, 'triangle', 0.16, 0, 560);
  }

  public playAlert(): void {
    this.tone(720, 0.12, 'sawtooth', 0.16, 0, 960);
    this.tone(960, 0.16, 'sawtooth', 0.16, 0.12, 740);
  }

  public playBusted(): void {
    this.tone(380, 0.18, 'sawtooth', 0.18, 0, 220);
    this.tone(240, 0.34, 'sawtooth', 0.18, 0.18, 120);
  }

  public playStep(sprinting: boolean): void {
    this.tone(sprinting ? 140 : 190, 0.04, 'triangle', sprinting ? 0.08 : 0.035, 0, 90);
  }

  public playCarHorn(): void {
    // Classic 1920s vintage dual-tone "HONK-HONK!" car horn
    this.tone(311.13, 0.14, 'sawtooth', 0.14, 0);
    this.tone(392.0, 0.14, 'sawtooth', 0.12, 0);
    this.tone(311.13, 0.22, 'sawtooth', 0.16, 0.19);
    this.tone(392.0, 0.22, 'sawtooth', 0.13, 0.19);
  }

  public playSlap(): void {
    // Snappy cartoon slap smack + dizzy birdie chime!
    this.tone(520, 0.06, 'sawtooth', 0.22, 0, 130);
    this.tone(180, 0.09, 'square', 0.16, 0.02, 70);
    this.tone(1046.5, 0.11, 'sine', 0.09, 0.1, 1318.5);
    this.tone(1318.5, 0.12, 'sine', 0.08, 0.22, 987.77);
  }

  public playVictory(): void {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      this.tone(f, idx === 3 ? 0.38 : 0.12, 'triangle', 0.18, idx * 0.1);
    });
  }

  public playIcePlace(): void {
    if (!this.isSoundOn()) return;
    this.triggerHaptic(16);
    // Shimmering frozen crystal chime + frost sparkle
    this.tone(1760, 0.09, 'sine', 0.18, 0, 2637.02);
    this.tone(2637.02, 0.14, 'triangle', 0.13, 0.04, 3135.96);
    this.tone(1318.5, 0.12, 'sine', 0.1, 0.02);
  }

  public playFrozenWin(): void {
    if (!this.isSoundOn()) return;
    this.triggerHaptic([18, 30, 24]);
    [1046.5, 1318.5, 1567.98, 2093.0, 2637.02].forEach((f, idx) => {
      this.tone(f, idx === 4 ? 0.36 : 0.11, 'sine', 0.17, idx * 0.075);
    });
  }

  public playBowTwang(): void {
    if (!this.isSoundOn()) return;
    this.triggerHaptic(18);
    this.tone(240, 0.09, 'triangle', 0.22, 0, 560);
    this.tone(880, 0.12, 'sine', 0.12, 0.03, 1420);
  }

  public playDiceRoll(): void {
    if (!this.isSoundOn()) return;
    this.triggerHaptic([10, 22, 10, 22]);
    [0, 0.06, 0.12, 0.18, 0.25].forEach((delay, idx) => {
      this.tone(460 + idx * 75, 0.045, 'triangle', 0.16, delay, 310);
    });
  }

  public playDarkPotionTransform(): void {
    if (!this.isSoundOn()) return;
    this.triggerHaptic([20, 30, 35]);
    this.tone(110, 0.55, 'sawtooth', 0.12, 0, 58);
    this.tone(554.37, 0.22, 'sine', 0.16, 0.08, 783.99);
    this.tone(698.46, 0.34, 'triangle', 0.14, 0.18, 415.3);
  }
}

declare global {
  interface Window {
    __grinchAudioEngine?: StealthAudioEngine;
  }
}

if (typeof window !== 'undefined' && window.__grinchAudioEngine) {
  window.__grinchAudioEngine.dispose();
}

export const stealthAudio = new StealthAudioEngine();

if (typeof window !== 'undefined') {
  window.__grinchAudioEngine = stealthAudio;
}

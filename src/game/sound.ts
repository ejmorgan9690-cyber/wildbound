class RetroSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureCtx(): AudioContext | null {
    if (!this.enabled) return null;
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'square',
    gainPeak = 0.08,
    delay = 0,
    slideTo?: number,
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  blip() {
    this.tone(660, 0.06, 'square', 0.05);
  }

  confirm() {
    this.tone(523.25, 0.06, 'triangle', 0.08, 0);
    this.tone(783.99, 0.09, 'triangle', 0.08, 0.055);
  }

  encounter() {
    const notes = [330, 440, 554, 659, 440, 554, 659, 880];
    notes.forEach((n, i) => this.tone(n, 0.07, 'square', 0.07, i * 0.05));
  }

  private noiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    filterFreq: number,
    gainPeak = 0.22,
    delay = 0,
    q = 1,
  ) {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frameCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const now = ctx.currentTime + delay;
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + duration + 0.02);
  }

  hit(superEffective = false, vfxType?: string) {
    if (vfxType === 'impact' || vfxType === 'rock') {
      // Heavy physical tackle / body-slam THUD: low punchy kick-drop + muffled impact crunch
      this.tone(145, 0.16, 'sine', superEffective ? 0.32 : 0.26, 0, 36);
      this.tone(95, 0.12, 'triangle', superEffective ? 0.2 : 0.15, 0, 32);
      this.noiseBurst(0.11, 'lowpass', superEffective ? 920 : 640, superEffective ? 0.26 : 0.2, 0, 0.9);
      if (superEffective) {
        this.tone(190, 0.14, 'triangle', 0.16, 0.055, 58);
        this.noiseBurst(0.09, 'bandpass', 1200, 0.14, 0.05, 1.2);
      }
      return;
    }

    if (vfxType === 'slash') {
      // Sharp claw/blade slice: crisp high-pass swish + quick snap
      this.noiseBurst(0.11, 'bandpass', 2100, superEffective ? 0.22 : 0.17, 0, 1.4);
      this.tone(175, 0.1, 'triangle', 0.15, 0.02, 55);
      if (superEffective) {
        this.noiseBurst(0.1, 'highpass', 2600, 0.16, 0.055, 1.1);
      }
      return;
    }

    // Elemental & general strikes: solid low impact + bright shimmer on super-effective
    this.tone(superEffective ? 210 : 165, 0.14, 'triangle', superEffective ? 0.22 : 0.17, 0, 48);
    this.noiseBurst(0.1, 'lowpass', superEffective ? 1400 : 950, superEffective ? 0.18 : 0.13, 0);
    if (superEffective) {
      this.tone(740, 0.1, 'triangle', 0.09, 0.04, 1180);
    }
  }

  coreShake() {
    this.tone(360, 0.09, 'triangle', 0.07, 0, 520);
  }

  captureSuccess() {
    const melody = [523.25, 659.25, 783.99, 1046.5];
    melody.forEach((n, i) => this.tone(n, i === 3 ? 0.34 : 0.11, 'triangle', 0.1, i * 0.11));
  }

  heal() {
    const arpeggio = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    arpeggio.forEach((n, i) => this.tone(n, 0.16, 'sine', 0.09, i * 0.085));
  }

  levelUp() {
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((n, i) => this.tone(n, i === 3 ? 0.3 : 0.1, 'square', 0.07, i * 0.09));
  }

  evolve() {
    const notes = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, i === 6 ? 0.45 : 0.12, 'triangle', 0.09, i * 0.11));
  }

  pickup() {
    this.tone(587.33, 0.08, 'triangle', 0.08, 0);
    this.tone(880, 0.16, 'triangle', 0.09, 0.08);
  }
}

export const sfx = new RetroSoundEngine();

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

  hit(superEffective = false) {
    if (superEffective) {
      this.tone(240, 0.14, 'sawtooth', 0.1, 0, 110);
      this.tone(880, 0.08, 'square', 0.07, 0.04, 1320);
    } else {
      this.tone(180, 0.12, 'sawtooth', 0.08, 0, 80);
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

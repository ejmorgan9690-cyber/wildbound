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

  /** Tailored launch / cast audio played as a move animation begins */
  moveCast(vfxType: string) {
    switch (vfxType) {
      case 'bite':
        // Quick jaw open-whoosh right before the crisp snap on impact
        this.noiseBurst(0.07, 'bandpass', 1100, 0.12, 0, 1.2);
        this.tone(260, 0.08, 'triangle', 0.08, 0.02, 140);
        break;
      case 'peck':
        // Rapid darting beak/lance double-zip
        this.tone(720, 0.045, 'triangle', 0.1, 0, 340);
        this.tone(820, 0.045, 'triangle', 0.1, 0.09, 360);
        this.tone(920, 0.05, 'triangle', 0.11, 0.18, 380);
        break;
      case 'wave':
        // Surging liquid water splash whoosh
        this.noiseBurst(0.24, 'bandpass', 780, 0.18, 0, 1.8);
        this.tone(240, 0.18, 'sine', 0.08, 0.02, 460);
        break;
      case 'burst':
        // Fiery ignition roar
        this.noiseBurst(0.24, 'lowpass', 950, 0.22, 0, 0.7);
        this.tone(180, 0.18, 'sawtooth', 0.07, 0.02, 75);
        break;
      case 'spark':
        // Crackling electric zap arpeggio
        this.noiseBurst(0.14, 'highpass', 2400, 0.16, 0, 1.6);
        this.tone(1180, 0.05, 'square', 0.06, 0, 620);
        this.tone(1480, 0.06, 'square', 0.06, 0.06, 780);
        break;
      case 'frost':
        // Crystalline ice chimes + winter chill
        this.tone(1560, 0.12, 'sine', 0.09, 0, 1180);
        this.tone(2090, 0.14, 'sine', 0.08, 0.05, 1620);
        this.noiseBurst(0.18, 'highpass', 3200, 0.12, 0.02, 1.2);
        break;
      case 'gust':
      case 'leaf':
        // Sweeping wind / rustling blade whoosh
        this.noiseBurst(0.22, 'bandpass', 1450, 0.17, 0, 1.4);
        this.tone(420, 0.16, 'sine', 0.06, 0, 680);
        break;
      case 'spore':
        // Bubbling alchemical fizz
        this.tone(320, 0.06, 'sine', 0.09, 0, 520);
        this.tone(410, 0.06, 'sine', 0.09, 0.07, 640);
        this.tone(360, 0.07, 'sine', 0.08, 0.14, 580);
        this.noiseBurst(0.18, 'bandpass', 1650, 0.11, 0.03, 2.2);
        break;
      case 'drain':
        // Rising harmonic vitality siphon
        this.tone(330, 0.14, 'sine', 0.08, 0, 520);
        this.tone(440, 0.16, 'sine', 0.09, 0.08, 720);
        this.tone(587, 0.18, 'triangle', 0.08, 0.16, 880);
        break;
      case 'beam':
        // Radiant Aether laser harmonic sweep
        this.tone(520, 0.24, 'triangle', 0.1, 0, 960);
        this.tone(780, 0.22, 'sine', 0.08, 0.03, 1240);
        break;
      case 'shadow':
        // Deep eerie twilight pulse
        this.tone(220, 0.22, 'triangle', 0.11, 0, 98);
        this.tone(233, 0.22, 'sine', 0.08, 0.03, 104);
        break;
      case 'buff':
        // Crisp upward empowerment shimmer
        this.tone(440, 0.1, 'triangle', 0.08, 0, 587);
        this.tone(587, 0.14, 'triangle', 0.09, 0.08, 880);
        break;
      default:
        // Physical rush whoosh for impact / slash / rock
        this.noiseBurst(0.09, 'bandpass', 850, 0.11, 0, 1);
        break;
    }
  }

  hit(superEffective = false, vfxType?: string) {
    if (vfxType === 'bite') {
      // Crisp snappy CHOMP / CRUNCH bite sound!
      this.noiseBurst(0.07, 'bandpass', 1850, superEffective ? 0.3 : 0.24, 0, 1.5);
      this.tone(210, 0.08, 'triangle', superEffective ? 0.24 : 0.19, 0, 62);
      // Secondary crunch snap 55ms later
      this.noiseBurst(0.06, 'highpass', 1400, superEffective ? 0.22 : 0.16, 0.055, 1.1);
      this.tone(150, 0.09, 'sine', 0.2, 0.05, 44);
      return;
    }

    if (vfxType === 'peck') {
      // Crisp sharp piercing poke/pop
      this.tone(560, 0.065, 'triangle', superEffective ? 0.22 : 0.17, 0, 140);
      this.noiseBurst(0.06, 'bandpass', 2200, 0.18, 0, 1.6);
      if (superEffective) this.tone(880, 0.08, 'triangle', 0.12, 0.04, 1240);
      return;
    }

    if (vfxType === 'impact' || vfxType === 'rock') {
      // Heavy physical tackle / body-slam / boulder THUD
      const deeper = vfxType === 'rock';
      this.tone(deeper ? 120 : 145, 0.18, 'sine', superEffective ? 0.34 : 0.28, 0, deeper ? 30 : 38);
      this.tone(deeper ? 82 : 98, 0.14, 'triangle', superEffective ? 0.22 : 0.16, 0, 30);
      this.noiseBurst(0.13, 'lowpass', superEffective ? 960 : 620, superEffective ? 0.28 : 0.22, 0, 0.85);
      if (superEffective) {
        this.tone(190, 0.14, 'triangle', 0.16, 0.055, 58);
        this.noiseBurst(0.09, 'bandpass', 1200, 0.14, 0.05, 1.2);
      }
      return;
    }

    if (vfxType === 'slash') {
      // Sharp claw/blade slice: crisp high-pass swish + tight snap
      this.noiseBurst(0.12, 'bandpass', 2200, superEffective ? 0.24 : 0.18, 0, 1.4);
      this.tone(175, 0.1, 'triangle', 0.15, 0.02, 55);
      if (superEffective) {
        this.noiseBurst(0.1, 'highpass', 2700, 0.18, 0.055, 1.1);
      }
      return;
    }

    if (vfxType === 'frost') {
      // Shattering glass-ice impact
      this.noiseBurst(0.14, 'highpass', 3000, superEffective ? 0.22 : 0.17, 0, 1.3);
      this.tone(1320, 0.12, 'sine', 0.11, 0, 660);
      this.tone(1760, 0.1, 'triangle', 0.09, 0.03, 980);
      return;
    }

    if (vfxType === 'wave') {
      // Wet water splash impact
      this.noiseBurst(0.16, 'bandpass', 920, superEffective ? 0.26 : 0.2, 0, 1.2);
      this.tone(170, 0.14, 'sine', 0.18, 0, 65);
      if (superEffective) this.tone(620, 0.1, 'sine', 0.1, 0.04, 920);
      return;
    }

    if (vfxType === 'spark') {
      // Electric shock snap
      this.noiseBurst(0.12, 'highpass', 2200, superEffective ? 0.24 : 0.18, 0, 1.5);
      this.tone(920, 0.08, 'square', 0.08, 0, 260);
      this.tone(180, 0.12, 'triangle', 0.18, 0.02, 55);
      return;
    }

    if (vfxType === 'spore') {
      // Fizzy toxic pop
      this.noiseBurst(0.15, 'bandpass', 1500, 0.18, 0, 1.8);
      this.tone(260, 0.12, 'sine', 0.14, 0, 140);
      return;
    }

    // Burst / Beam / Gust / Leaf / Shadow / Drain impacts
    this.tone(superEffective ? 210 : 165, 0.15, 'triangle', superEffective ? 0.24 : 0.18, 0, 48);
    this.noiseBurst(0.12, 'lowpass', superEffective ? 1450 : 980, superEffective ? 0.2 : 0.15, 0);
    if (superEffective) {
      this.tone(740, 0.1, 'triangle', 0.1, 0.04, 1180);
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
    // Rich, uplifting RPG Level-Up chord fanfare with bright sparkle harmonics!
    const notes = [440, 554.37, 659.25, 880, 1108.73, 1318.51];
    notes.forEach((n, i) => {
      const dur = i === notes.length - 1 ? 0.44 : 0.11;
      const vol = i === notes.length - 1 ? 0.13 : 0.1;
      this.tone(n, dur, 'triangle', vol, i * 0.08);
      if (i >= 3) {
        this.tone(n * 1.5, dur * 0.85, 'sine', 0.045, i * 0.08 + 0.02);
      }
    });
  }

  /** Classic OSRS-inspired celebratory skill level-up fanfare with magical firework sparkles! */
  skillLevelUp() {
    // Soft firework launch crackle
    this.noiseBurst(0.16, 'highpass', 2400, 0.07, 0.02, 1.4);
    this.noiseBurst(0.18, 'highpass', 3200, 0.08, 0.36, 1.6);
    // Iconic triumphant rising medieval brass + bell arpeggio (C5 - E5 - G5 - C6 - G5 - C6 - E6!)
    const melody: Array<[number, number, number]> = [
      [523.25, 0.0, 0.12],
      [659.25, 0.11, 0.12],
      [783.99, 0.22, 0.14],
      [1046.5, 0.35, 0.20],
      [783.99, 0.54, 0.12],
      [1046.5, 0.66, 0.48],
    ];
    for (const [freq, delay, dur] of melody) {
      this.tone(freq, dur, 'triangle', 0.13, delay);
      this.tone(freq * 0.5, dur * 0.9, 'sine', 0.07, delay);
      if (delay >= 0.35) {
        this.tone(freq * 1.5, dur * 0.85, 'sine', 0.055, delay + 0.025);
      }
    }
    // High magical shimmer tail
    this.tone(1567.98, 0.32, 'sine', 0.05, 0.72, 2093.0);
  }

  evolve() {
    const notes = [392, 493.88, 587.33, 783.99, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, i === 6 ? 0.45 : 0.12, 'triangle', 0.09, i * 0.11));
  }

  pickup() {
    this.tone(587.33, 0.08, 'triangle', 0.08, 0);
    this.tone(880, 0.16, 'triangle', 0.09, 0.08);
  }

  splash() {
    this.noiseBurst(0.2, 'bandpass', 920, 0.18, 0, 1.4);
    this.tone(320, 0.12, 'sine', 0.09, 0.02, 540);
    this.tone(480, 0.14, 'sine', 0.07, 0.09, 260);
  }

  mineStrike() {
    // Crisp metallic pickaxe clink-clink + stone crack
    this.tone(1480, 0.06, 'triangle', 0.12, 0, 1120);
    this.noiseBurst(0.06, 'highpass', 2400, 0.14, 0, 1.4);
    this.tone(1620, 0.07, 'triangle', 0.13, 0.12, 1180);
    this.noiseBurst(0.1, 'bandpass', 1400, 0.18, 0.14, 1.1);
  }

  dig() {
    // Crunchy earthy shovel plunge + tossed dirt clods
    this.noiseBurst(0.12, 'bandpass', 620, 0.22, 0, 1.0);
    this.tone(130, 0.1, 'triangle', 0.18, 0, 52);
    this.noiseBurst(0.14, 'bandpass', 960, 0.16, 0.14, 1.2);
    this.tone(165, 0.08, 'sine', 0.11, 0.15, 78);
  }

  chestOpen() {
    // Crisp wooden chest latch pop + triumphant sparkling RPG treasure fanfare!
    this.tone(190, 0.06, 'triangle', 0.14, 0, 120);
    this.noiseBurst(0.05, 'bandpass', 1200, 0.11, 0, 1.4);
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((n, i) => {
      this.tone(n, i === 5 ? 0.48 : 0.12, 'triangle', i === 5 ? 0.13 : 0.11, 0.06 + i * 0.08);
      if (i >= 3) {
        this.tone(n * 1.5, 0.22, 'sine', 0.045, 0.08 + i * 0.08);
      }
    });
  }

  faint() {
    // Distinct RPG Wildkin defeat/collapse sound: downward power-drop slide + soft thud
    this.tone(420, 0.24, 'triangle', 0.16, 0, 140);
    this.tone(280, 0.34, 'sine', 0.14, 0.09, 72);
    this.noiseBurst(0.14, 'lowpass', 520, 0.16, 0.26, 0.9);
    this.tone(110, 0.16, 'sine', 0.18, 0.28, 44);
  }

  fishCatch(isTrophy = false) {
    // Crisp splash + buoyant angler reel-in chime (extra fanfare for trophy lunkers!)
    this.noiseBurst(0.16, 'bandpass', 1100, 0.16, 0, 1.3);
    const notes = isTrophy
      ? [523.25, 659.25, 783.99, 1046.5, 1318.51]
      : [493.88, 659.25, 783.99];
    notes.forEach((n, i) =>
      this.tone(n, i === notes.length - 1 ? 0.36 : 0.1, 'triangle', 0.11, 0.06 + i * 0.085),
    );
  }

  doorCreak() {
    // Warm medieval oak door latch & subtle timber creak when entering/exiting cottages
    this.tone(210, 0.06, 'triangle', 0.08, 0, 145);
    this.tone(310, 0.14, 'sine', 0.045, 0.05, 420);
    this.noiseBurst(0.08, 'bandpass', 680, 0.06, 0.04, 1.8);
  }

  villageBird() {
    // Soft distant meadow songbird double-chirp
    this.tone(2480, 0.07, 'sine', 0.028, 0, 3120);
    this.tone(2940, 0.09, 'sine', 0.024, 0.1, 2320);
  }

  itemReceived() {
    // Crisp sparkling RPG "Item Obtained!" 4-note crystal chime
    const notes = [587.33, 739.99, 880.0, 1174.66];
    notes.forEach((n, i) => {
      this.tone(n, i === 3 ? 0.34 : 0.11, 'triangle', i === 3 ? 0.12 : 0.095, i * 0.085);
      if (i === 3) {
        this.tone(n * 1.5, 0.28, 'sine', 0.055, i * 0.085 + 0.03);
      }
    });
  }

  aetherTouched() {
    // Ethereal crystalline starlight harp cascade announcing an ultra-rare Aether-Touched Wildkin!
    const notes = [659.25, 830.61, 987.77, 1244.51, 1479.98, 1975.53];
    notes.forEach((n, i) => {
      const start = i * 0.07;
      this.tone(n, i === notes.length - 1 ? 0.55 : 0.2, 'sine', i === notes.length - 1 ? 0.11 : 0.085, start);
      this.tone(n * 2, 0.14, 'triangle', 0.035, start + 0.02);
    });
  }
}

export const sfx = new RetroSoundEngine();

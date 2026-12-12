export type MusicTrackId =
  | 'none'
  | 'village'
  | 'route'
  | 'mystic'
  | 'crisis'
  | 'battle_wild'
  | 'battle_trainer';

interface NoteStep {
  mel?: number; // MIDI note number
  harm?: number;
  bass?: number;
  perc?: 'kick' | 'hat' | 'snare';
}

interface TrackDef {
  channel: 'overworld' | 'battle';
  tempoBpm: number;
  stepsPerBeat: number;
  melWave: OscillatorType;
  harmWave: OscillatorType;
  bassWave: OscillatorType;
  steps: NoteStep[];
}

function midiToHz(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// Original JRPG-inspired melodic loops (zero copyrighted melodies, warm harmonic progressions)
const TRACKS: Record<Exclude<MusicTrackId, 'none'>, TrackDef> = {
  // Cozy sunlit harp & flute town theme (C major / A minor pastoral waltz feel)
  village: {
    channel: 'overworld',
    tempoBpm: 96,
    stepsPerBeat: 2,
    melWave: 'triangle',
    harmWave: 'sine',
    bassWave: 'sine',
    steps: [
      { mel: 72, harm: 64, bass: 48 }, { harm: 67 },
      { mel: 74, harm: 67 }, { mel: 76, harm: 64 },
      { mel: 79, harm: 67, bass: 55 }, { harm: 71 },
      { mel: 76, harm: 67 }, { mel: 74, harm: 62 },
      { mel: 72, harm: 64, bass: 57 }, { harm: 69 },
      { mel: 71, harm: 64 }, { mel: 72, harm: 69 },
      { mel: 74, harm: 65, bass: 53 }, { harm: 69 },
      { mel: 72, harm: 65 }, { mel: 69, harm: 60 },
      { mel: 67, harm: 64, bass: 48 }, { harm: 67 },
      { mel: 72, harm: 64 }, { mel: 76, harm: 67 },
      { mel: 77, harm: 69, bass: 53 }, { mel: 76, harm: 65 },
      { mel: 74, harm: 65 }, { mel: 72, harm: 62 },
      { mel: 74, harm: 67, bass: 55 }, { harm: 71 },
      { mel: 76, harm: 67 }, { mel: 74, harm: 71 },
      { mel: 72, harm: 64, bass: 48 }, { harm: 67 },
      { harm: 72 }, { harm: 64 },
    ],
  },

  // Upbeat sunlit adventure trail theme (G major bright JRPG route stride)
  route: {
    channel: 'overworld',
    tempoBpm: 118,
    stepsPerBeat: 2,
    melWave: 'triangle',
    harmWave: 'sine',
    bassWave: 'triangle',
    steps: [
      { mel: 67, harm: 62, bass: 43, perc: 'kick' }, { mel: 71, perc: 'hat' },
      { mel: 74, harm: 67, perc: 'hat' }, { mel: 76, perc: 'hat' },
      { mel: 79, harm: 71, bass: 48, perc: 'kick' }, { mel: 78, perc: 'hat' },
      { mel: 76, harm: 67, perc: 'snare' }, { mel: 74, perc: 'hat' },
      { mel: 71, harm: 67, bass: 47, perc: 'kick' }, { mel: 74, perc: 'hat' },
      { mel: 76, harm: 64, perc: 'hat' }, { mel: 74, perc: 'hat' },
      { mel: 71, harm: 62, bass: 50, perc: 'kick' }, { mel: 69, perc: 'hat' },
      { mel: 67, harm: 62, perc: 'snare' }, { perc: 'hat' },
      { mel: 72, harm: 64, bass: 48, perc: 'kick' }, { mel: 74, perc: 'hat' },
      { mel: 76, harm: 67, perc: 'hat' }, { mel: 79, perc: 'hat' },
      { mel: 78, harm: 69, bass: 50, perc: 'kick' }, { mel: 76, perc: 'hat' },
      { mel: 74, harm: 66, perc: 'snare' }, { mel: 71, perc: 'hat' },
      { mel: 72, harm: 64, bass: 45, perc: 'kick' }, { mel: 71, perc: 'hat' },
      { mel: 69, harm: 62, bass: 50, perc: 'hat' }, { mel: 71, perc: 'hat' },
      { mel: 67, harm: 62, bass: 43, perc: 'kick' }, { harm: 67, perc: 'hat' },
      { mel: 74, harm: 67, perc: 'snare' }, { perc: 'hat' },
    ],
  },

  // Ethereal forest / Waystone sanctuary theme (D Dorian gentle mystical chimes)
  mystic: {
    channel: 'overworld',
    tempoBpm: 84,
    stepsPerBeat: 2,
    melWave: 'sine',
    harmWave: 'triangle',
    bassWave: 'sine',
    steps: [
      { mel: 74, harm: 65, bass: 50 }, { harm: 69 },
      { mel: 77, harm: 69 }, { harm: 72 },
      { mel: 76, harm: 67, bass: 48 }, { harm: 72 },
      { mel: 74, harm: 65 }, { harm: 69 },
      { mel: 72, harm: 64, bass: 45 }, { harm: 69 },
      { mel: 71, harm: 62 }, { mel: 72, harm: 64 },
      { mel: 74, harm: 65, bass: 46 }, { harm: 70 },
      { mel: 76, harm: 69, bass: 48 }, { harm: 72 },
      { mel: 79, harm: 72, bass: 50 }, { harm: 74 },
      { mel: 77, harm: 69 }, { mel: 76, harm: 67 },
      { mel: 74, harm: 65, bass: 45 }, { harm: 69 },
      { mel: 72, harm: 64 }, { harm: 69 },
      { mel: 69, harm: 62, bass: 46 }, { harm: 65 },
      { mel: 72, harm: 67, bass: 48 }, { harm: 71 },
      { mel: 74, harm: 65, bass: 50 }, { harm: 69 },
      { harm: 74 }, {},
    ],
  },

  // Intense Wild Encounter battle theme (D Minor / Phrygian deep orchestral war-drum & low-string pulse)
  battle_wild: {
    channel: 'battle',
    tempoBpm: 132,
    stepsPerBeat: 2,
    melWave: 'triangle',
    harmWave: 'sine',
    bassWave: 'triangle',
    steps: [
      { mel: 57, harm: 50, bass: 38, perc: 'kick' }, { bass: 38, perc: 'hat' },
      { mel: 58, harm: 53, bass: 38, perc: 'kick' }, { mel: 57, bass: 38, perc: 'hat' },
      { mel: 60, harm: 53, bass: 41, perc: 'snare' }, { mel: 58, bass: 41, perc: 'hat' },
      { mel: 57, harm: 50, bass: 38, perc: 'kick' }, { mel: 55, bass: 38, perc: 'hat' },
      { mel: 57, harm: 50, bass: 38, perc: 'kick' }, { bass: 38, perc: 'hat' },
      { mel: 62, harm: 57, bass: 45, perc: 'snare' }, { mel: 60, bass: 45, perc: 'hat' },
      { mel: 58, harm: 53, bass: 46, perc: 'kick' }, { mel: 57, bass: 46, perc: 'hat' },
      { mel: 55, harm: 52, bass: 43, perc: 'snare' }, { mel: 53, bass: 43, perc: 'hat' },
      { mel: 62, harm: 57, bass: 38, perc: 'kick' }, { bass: 38, perc: 'hat' },
      { mel: 64, harm: 57, bass: 38, perc: 'kick' }, { mel: 62, bass: 38, perc: 'hat' },
      { mel: 65, harm: 58, bass: 46, perc: 'snare' }, { mel: 64, bass: 46, perc: 'hat' },
      { mel: 62, harm: 57, bass: 45, perc: 'kick' }, { mel: 60, bass: 45, perc: 'hat' },
      { mel: 58, harm: 53, bass: 43, perc: 'kick' }, { mel: 60, bass: 43, perc: 'hat' },
      { mel: 62, harm: 57, bass: 45, perc: 'snare' }, { mel: 57, bass: 45, perc: 'hat' },
      { mel: 55, harm: 50, bass: 38, perc: 'kick' }, { bass: 38, perc: 'hat' },
      { mel: 57, harm: 50, bass: 38, perc: 'snare' }, { bass: 38, perc: 'hat' },
    ],
  },

  // Brooding Heroic Duel / Trainer & Syndicate battle theme (C Minor dark cinematic low-brass & drums)
  battle_trainer: {
    channel: 'battle',
    tempoBpm: 138,
    stepsPerBeat: 2,
    melWave: 'sawtooth',
    harmWave: 'triangle',
    bassWave: 'triangle',
    steps: [
      { mel: 55, harm: 48, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 55, harm: 51, bass: 36, perc: 'kick' }, { mel: 56, bass: 36, perc: 'hat' },
      { mel: 58, harm: 51, bass: 39, perc: 'snare' }, { mel: 56, bass: 39, perc: 'hat' },
      { mel: 55, harm: 48, bass: 36, perc: 'kick' }, { mel: 53, bass: 36, perc: 'hat' },
      { mel: 51, harm: 48, bass: 44, perc: 'kick' }, { mel: 53, bass: 44, perc: 'hat' },
      { mel: 55, harm: 51, bass: 43, perc: 'snare' }, { mel: 58, bass: 43, perc: 'hat' },
      { mel: 60, harm: 55, bass: 41, perc: 'kick' }, { mel: 58, bass: 41, perc: 'hat' },
      { mel: 56, harm: 51, bass: 43, perc: 'snare' }, { mel: 55, bass: 43, perc: 'hat' },
      { mel: 60, harm: 55, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 63, harm: 56, bass: 36, perc: 'kick' }, { mel: 62, bass: 36, perc: 'hat' },
      { mel: 60, harm: 55, bass: 44, perc: 'snare' }, { mel: 58, bass: 44, perc: 'hat' },
      { mel: 56, harm: 51, bass: 41, perc: 'kick' }, { mel: 55, bass: 41, perc: 'hat' },
      { mel: 58, harm: 53, bass: 39, perc: 'kick' }, { mel: 60, bass: 39, perc: 'hat' },
      { mel: 62, harm: 55, bass: 43, perc: 'snare' }, { mel: 59, bass: 43, perc: 'hat' },
      { mel: 60, harm: 51, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 55, harm: 48, bass: 36, perc: 'snare' }, { bass: 36, perc: 'hat' },
    ],
  },

  // Intense ominous Rift / Syndicate crisis theme (C Phrygian dark pulsing bass, tritone tension & heartbeat drums)
  crisis: {
    channel: 'overworld',
    tempoBpm: 136,
    stepsPerBeat: 2,
    melWave: 'sawtooth',
    harmWave: 'triangle',
    bassWave: 'sawtooth',
    steps: [
      { mel: 60, harm: 55, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 61, harm: 56, bass: 36, perc: 'kick' }, { harm: 55, bass: 36, perc: 'hat' },
      { mel: 60, harm: 55, bass: 37, perc: 'snare' }, { mel: 59, bass: 37, perc: 'hat' },
      { mel: 61, harm: 56, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 67, harm: 60, bass: 36, perc: 'kick' }, { mel: 66, bass: 36, perc: 'hat' },
      { mel: 67, harm: 61, bass: 43, perc: 'snare' }, { mel: 68, bass: 43, perc: 'hat' },
      { mel: 66, harm: 60, bass: 42, perc: 'kick' }, { bass: 42, perc: 'hat' },
      { mel: 61, harm: 55, bass: 37, perc: 'snare' }, { mel: 60, bass: 36, perc: 'hat' },
      { mel: 72, harm: 63, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 73, harm: 64, bass: 37, perc: 'kick' }, { mel: 72, bass: 37, perc: 'hat' },
      { mel: 70, harm: 61, bass: 44, perc: 'snare' }, { mel: 68, bass: 44, perc: 'hat' },
      { mel: 67, harm: 60, bass: 43, perc: 'kick' }, { bass: 43, perc: 'hat' },
      { mel: 66, harm: 59, bass: 42, perc: 'kick' }, { mel: 67, bass: 42, perc: 'hat' },
      { mel: 61, harm: 56, bass: 37, perc: 'snare' }, { mel: 60, bass: 37, perc: 'hat' },
      { mel: 59, harm: 55, bass: 36, perc: 'kick' }, { bass: 36, perc: 'hat' },
      { mel: 60, harm: 55, bass: 36, perc: 'snare' }, { perc: 'hat' },
    ],
  },
};

class SolaraMusicEngine {
  private ctx: AudioContext | null = null;
  private overworldGain: GainNode | null = null;
  private battleGain: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;

  private currentTrack: MusicTrackId = 'none';
  private stepIdx = 0;
  private timerId: number | null = null;

  private overworldVolume = 0.45;
  private overworldMuted = false;
  private battleVolume = 0.5;
  private battleMuted = false;
  private voiceDucking = false;
  private unlocked = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const unlock = () => {
        this.unlocked = true;
        if (this.ctx?.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        if (this.currentTrack !== 'none' && this.timerId === null) {
          this.startScheduler();
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
    }
  }

  private ensureGraph(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();

      this.overworldGain = this.ctx.createGain();
      this.overworldGain.connect(this.ctx.destination);

      this.battleGain = this.ctx.createGain();
      this.battleGain.connect(this.ctx.destination);

      // Reusable soft percussion noise buffer
      const sr = this.ctx.sampleRate;
      const len = Math.floor(sr * 0.12);
      this.noiseBuf = this.ctx.createBuffer(1, len, sr);
      const data = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

      this.applyGains();
    }
    if (this.ctx.state === 'suspended' && this.unlocked) {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private applyGains() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const duckMult = this.voiceDucking ? 0.62 : 1.0;
    const ramp = this.voiceDucking ? 0.08 : 0.18;
    if (this.overworldGain) {
      const target = this.overworldMuted ? 0 : Math.max(0, Math.min(1, this.overworldVolume)) * 0.34 * duckMult;
      this.overworldGain.gain.setTargetAtTime(target, now, ramp);
    }
    if (this.battleGain) {
      const target = this.battleMuted ? 0 : Math.max(0, Math.min(1, this.battleVolume)) * 0.18 * duckMult;
      this.battleGain.gain.setTargetAtTime(target, now, ramp);
    }
  }

  public setVoiceDucking(ducking: boolean) {
    if (this.voiceDucking === ducking) return;
    this.voiceDucking = ducking;
    this.applyGains();
  }

  public setOverworldSettings(volume: number, muted: boolean) {
    this.overworldVolume = Math.max(0, Math.min(1, volume));
    this.overworldMuted = muted;
    this.applyGains();
  }

  public setBattleSettings(volume: number, muted: boolean) {
    this.battleVolume = Math.max(0, Math.min(1, volume));
    this.battleMuted = muted;
    this.applyGains();
  }

  public play(track: MusicTrackId) {
    if (track === this.currentTrack) {
      if (track !== 'none' && this.timerId === null && this.unlocked) {
        this.startScheduler();
      }
      return;
    }
    this.currentTrack = track;
    this.stepIdx = 0;
    this.stopScheduler();
    if (track !== 'none') {
      this.startScheduler();
    }
  }

  public stop() {
    this.currentTrack = 'none';
    this.stopScheduler();
  }

  private stopScheduler() {
    if (this.timerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  private startScheduler() {
    if (typeof window === 'undefined' || this.currentTrack === 'none') return;
    const def = TRACKS[this.currentTrack];
    const stepMs = Math.round((60_000 / def.tempoBpm) / def.stepsPerBeat);
    this.stopScheduler();
    this.playStep(def, stepMs / 1000);
    this.timerId = window.setInterval(() => {
      if (this.currentTrack === 'none') return;
      const curr = TRACKS[this.currentTrack];
      this.playStep(curr, stepMs / 1000);
    }, stepMs);
  }

  private playVoice(
    ctx: AudioContext,
    dest: AudioNode,
    midi: number,
    wave: OscillatorType,
    dur: number,
    peak: number,
    filterHz: number,
  ) {
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = wave;
    osc.frequency.setValueAtTime(midiToHz(midi), now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(filterHz, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  private playPerc(ctx: AudioContext, dest: AudioNode, kind: 'kick' | 'hat' | 'snare') {
    const now = ctx.currentTime;
    if (kind === 'kick') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(128, now);
      osc.frequency.exponentialRampToValueAtTime(42, now + 0.09);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
      osc.connect(gain);
      gain.connect(dest);
      osc.start(now);
      osc.stop(now + 0.12);
      return;
    }

    if (!this.noiseBuf) return;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const filter = ctx.createBiquadFilter();
    filter.type = kind === 'hat' ? 'highpass' : 'bandpass';
    filter.frequency.setValueAtTime(kind === 'hat' ? 5200 : 1650, now);
    const gain = ctx.createGain();
    const dur = kind === 'hat' ? 0.045 : 0.09;
    const peak = kind === 'hat' ? 0.055 : 0.11;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  private playStep(def: TrackDef, stepSec: number) {
    const ctx = this.ensureGraph();
    if (!ctx || ctx.state !== 'running') return;
    const isMuted = def.channel === 'battle' ? this.battleMuted || this.battleVolume <= 0.001 : this.overworldMuted || this.overworldVolume <= 0.001;
    if (isMuted) {
      this.stepIdx = (this.stepIdx + 1) % def.steps.length;
      return;
    }
    const dest = def.channel === 'battle' ? this.battleGain : this.overworldGain;
    if (!dest) return;

    const step = def.steps[this.stepIdx % def.steps.length];
    this.stepIdx = (this.stepIdx + 1) % def.steps.length;

    const noteDur = Math.max(0.14, stepSec * 1.45);
    if (step.mel) {
      this.playVoice(ctx, dest, step.mel, def.melWave, noteDur, def.channel === 'battle' ? 0.12 : 0.22, def.channel === 'battle' ? 1100 : 3200);
    }
    if (step.harm) {
      this.playVoice(ctx, dest, step.harm, def.harmWave, noteDur * 1.15, def.channel === 'battle' ? 0.08 : 0.14, def.channel === 'battle' ? 950 : 1800);
    }
    if (step.bass) {
      this.playVoice(ctx, dest, step.bass, def.bassWave, noteDur * 1.35, def.channel === 'battle' ? 0.16 : 0.20, 560);
    }
    if (step.perc) {
      this.playPerc(ctx, dest, step.perc);
    }
  }
}

export const music = new SolaraMusicEngine();

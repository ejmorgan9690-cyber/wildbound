import { music } from './music';

/**
 * Deterministic 32-bit FNV-1a hash used by both the voice generator script and
 * the runtime player to map (speaker, dialogue line) -> /audio/voices/npc_<hash>.mp3.
 */
export function normalizeVoiceKey(speaker: string, text: string, playerName?: string): string {
  const cleanSpeaker = speaker.trim().toLowerCase();
  let cleanText = text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
  if (playerName && playerName.trim().length > 0) {
    const escaped = playerName.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleanText = cleanText.replace(new RegExp(`\\b${escaped}\\b`, 'g'), '{name}');
  }
  return `${cleanSpeaker}|${cleanText}`;
}

export function hashVoiceLine(speaker: string, text: string, playerName?: string): string {
  const str = normalizeVoiceKey(speaker, text, playerName);
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

/**
 * Plays pre-rendered studio character voice clips from /audio/voices/<clipId>.mp3.
 * Routes audio through a warm fantasy-RPG Web Audio bus (gentle high-pass & low-pass EQ,
 * subtle world-space room ambience, smooth fade-in, and automatic background music ducking)
 * so voices blend naturally into the cozy RPG world instead of sounding like a dry podcast mic.
 */
class VoiceEngine {
  private current: HTMLAudioElement | null = null;
  private currentSource: MediaElementAudioSourceNode | null = null;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private inputNode: AudioNode | null = null;
  private playSeq = 0;
  private volume = 0.35;
  private muted = false;

  private computeGain(): number {
    // 25% quieter baseline + perceptual curve so voices sit softly in the mix
    return Math.pow(this.volume, 1.4) * 0.21;
  }

  private ensureAudioBus(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        const ctx = new AudioCtx();
        this.ctx = ctx;

        // Warm RPG voice EQ chain: trim close-mic boom & harsh podcast sibilance
        const highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 155;

        const warmth = ctx.createBiquadFilter();
        warmth.type = 'peaking';
        warmth.frequency.value = 1150;
        warmth.Q.value = 0.9;
        warmth.gain.value = 1.8;

        const lowpass = ctx.createBiquadFilter();
        lowpass.type = 'lowpass';
        lowpass.frequency.value = 5000;

        // Subtle warm room-space impulse response (0.32s gentle air so voices sit in the world)
        const convolver = ctx.createConvolver();
        const irLen = Math.floor(ctx.sampleRate * 0.32);
        const irBuf = ctx.createBuffer(2, irLen, ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const data = irBuf.getChannelData(ch);
          for (let i = 0; i < irLen; i++) {
            const decay = Math.pow(1 - i / irLen, 3.2);
            data[i] = (Math.random() * 2 - 1) * decay * 0.35;
          }
        }
        convolver.buffer = irBuf;

        const dryGain = ctx.createGain();
        dryGain.gain.value = 0.86;
        const wetGain = ctx.createGain();
        wetGain.gain.value = 0.16;

        const master = ctx.createGain();
        master.gain.value = this.computeGain();
        this.masterGain = master;

        highpass.connect(warmth);
        warmth.connect(lowpass);
        lowpass.connect(dryGain);
        lowpass.connect(convolver);
        convolver.connect(wetGain);
        dryGain.connect(master);
        wetGain.connect(master);
        master.connect(ctx.destination);

        this.inputNode = highpass;
      } catch {
        this.ctx = null;
        return null;
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setSettings(volume: number, muted: boolean) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.muted || this.volume <= 0.001) {
      this.stop();
    } else {
      const g = this.computeGain();
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(g, this.ctx.currentTime, 0.04);
      } else if (this.current) {
        this.current.volume = g;
      }
    }
  }

  play(clipId: string) {
    this.stop();
    if (this.muted || this.volume <= 0.001) return;

    const seq = ++this.playSeq;
    const audio = new Audio(`/audio/voices/${clipId}.mp3`);
    audio.crossOrigin = 'anonymous';
    audio.preload = 'auto';
    this.current = audio;

    const ctx = this.ensureAudioBus();
    if (ctx && this.inputNode && this.masterGain) {
      try {
        const src = ctx.createMediaElementSource(audio);
        src.connect(this.inputNode);
        this.currentSource = src;
        audio.volume = 1;
        // Smooth 40ms fade-in so dialogue never pops abruptly
        const now = ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(0.0001, now);
        this.masterGain.gain.linearRampToValueAtTime(this.computeGain(), now + 0.045);
      } catch {
        audio.volume = this.computeGain();
      }
    } else {
      audio.volume = this.computeGain();
    }

    const cleanup = () => {
      if (this.playSeq === seq) {
        this.current = null;
        this.disconnectSource();
        music.setVoiceDucking(false);
      }
    };

    audio.addEventListener('playing', () => {
      if (this.playSeq === seq) {
        music.setVoiceDucking(true);
      }
    });
    audio.addEventListener('ended', cleanup);
    audio.addEventListener('error', cleanup);

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        cleanup();
      });
    }
  }

  playNpcLine(speaker: string, text: string, playerName?: string) {
    if (!speaker || !text) return;
    if (
      speaker === 'Wooden Signpost' ||
      speaker === 'System' ||
      speaker === 'Waystone Obelisk' ||
      speaker === 'Town Notice Board'
    ) {
      this.stop();
      return;
    }
    const hash = hashVoiceLine(speaker, text, playerName);
    this.play(`npc_${hash}`);
  }

  private disconnectSource() {
    if (this.currentSource) {
      try {
        this.currentSource.disconnect();
      } catch {
        // ignore
      }
      this.currentSource = null;
    }
  }

  stop() {
    this.playSeq++;
    music.setVoiceDucking(false);
    this.disconnectSource();
    if (this.current) {
      try {
        this.current.pause();
        this.current.currentTime = 0;
        this.current.src = '';
      } catch {
        // ignore
      }
      this.current = null;
    }
  }
}

export const voice = new VoiceEngine();

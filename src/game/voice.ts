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
 * Supports independent Voice Volume & Mute settings from the Game Menu, stops
 * previous clips cleanly on advance/skip, and silently ignores missing files.
 */
class VoiceEngine {
  private current: HTMLAudioElement | null = null;
  private playSeq = 0;
  private volume = 0.35;
  private muted = false;

  private computeGain(): number {
    // Perceptual volume curve + studio-loudness attenuation so ElevenLabs MP3s
    // sit gently alongside cozy RPG music instead of blasting over it.
    return Math.pow(this.volume, 1.4) * 0.28;
  }

  setSettings(volume: number, muted: boolean) {
    this.volume = Math.max(0, Math.min(1, volume));
    this.muted = muted;
    if (this.muted || this.volume <= 0.001) {
      this.stop();
    } else if (this.current) {
      this.current.volume = this.computeGain();
    }
  }

  play(clipId: string) {
    this.stop();
    if (this.muted || this.volume <= 0.001) return;

    const seq = ++this.playSeq;
    const audio = new Audio(`/audio/voices/${clipId}.mp3`);
    audio.volume = this.computeGain();
    audio.preload = 'auto';
    this.current = audio;

    audio.addEventListener('ended', () => {
      if (this.playSeq === seq) {
        this.current = null;
      }
    });
    audio.addEventListener('error', () => {
      if (this.playSeq === seq) {
        this.current = null;
      }
    });

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Ignore autoplay restrictions or missing clip 404s cleanly
      });
    }
  }

  playNpcLine(speaker: string, text: string, playerName?: string) {
    if (!speaker || !text) return;
    // Skip non-character inanimate objects / system notices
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

  stop() {
    this.playSeq++;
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

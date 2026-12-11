import { sfx } from './sound';

/**
 * Plays pre-rendered studio character voice clips from /audio/voices/<clipId>.mp3.
 * Gracefully stops previous clips when the player advances or skips, and silently
 * ignores missing files so unvoiced scenes stay clean and error-free.
 */
class VoiceEngine {
  private current: HTMLAudioElement | null = null;
  private playSeq = 0;

  play(clipId: string) {
    this.stop();
    if (!sfx.enabled) return;

    const seq = ++this.playSeq;
    const audio = new Audio(`/audio/voices/${clipId}.mp3`);
    audio.volume = 0.96;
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

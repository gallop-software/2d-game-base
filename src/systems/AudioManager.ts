import { Howl, Howler, type HowlOptions } from 'howler';

/**
 * Audio system built on Howler.js. Howler is the standard for web games:
 * Web Audio + HTML5 fallback, sprite slicing, fades, master volume, mute.
 *
 * Howler auto-handles AudioContext unlocking on the first user gesture, so
 * you don't need to manually call resume() — just register sounds in
 * PreloadScene and play them by key.
 *
 * Usage:
 *   await game.audio.register(ASSETS.audio.pickup, 'assets/audio/pickup.wav');
 *   game.audio.play(ASSETS.audio.pickup);
 */
export class AudioManager {
  private sounds = new Map<string, Howl>();
  private muted = false;

  /** Master volume, 0–1. */
  setVolume(value: number): void {
    Howler.volume(Math.max(0, Math.min(1, value)));
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    Howler.mute(this.muted);
    return this.muted;
  }

  /** Pre-load and register a sound by key. Call from PreloadScene. */
  register(
    key: string,
    src: string | string[],
    options: Partial<HowlOptions> = {},
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const howl = new Howl({
        ...options,
        src: Array.isArray(src) ? src : [src],
        onload: () => resolve(),
        onloaderror: (_id, err) => reject(new Error(`Failed to load ${key}: ${err}`)),
      });
      this.sounds.set(key, howl);
    });
  }

  play(key: string): number | undefined {
    const sound = this.sounds.get(key);
    if (!sound) {
      console.warn(`AudioManager.play("${key}"): not registered. Call audio.register() first.`);
      return undefined;
    }
    return sound.play();
  }

  stop(key: string): void {
    this.sounds.get(key)?.stop();
  }
}

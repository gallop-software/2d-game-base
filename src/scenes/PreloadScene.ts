import { Graphics, Text } from 'pixi.js';
import { ASSETS, COLORS } from '../constants';
import { Scene } from '../core/Scene';
import { MenuScene } from './MenuScene';

/**
 * Loads all game assets and shows a progress bar. As you add more assets:
 *
 *   await this.game.assets.loadMap({
 *     player: 'assets/sprites/player.png',
 *     coin:   'assets/sprites/coin.png',
 *   }, (p) => this.setProgress(p));
 *
 *   await this.game.audio.register(ASSETS.audio.pickup, 'assets/audio/pickup.wav');
 */
export class PreloadScene extends Scene {
  private bar!: Graphics;
  private barOutline!: Graphics;
  private statusText!: Text;
  private progress = 0;

  override async enter(): Promise<void> {
    this.barOutline = new Graphics();
    this.bar = new Graphics();
    this.statusText = new Text({
      text: 'Loading…',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 20,
        fill: COLORS.text,
      },
    });
    this.statusText.anchor.set(0.5);

    this.addChild(this.barOutline, this.bar, this.statusText);
    this.draw();

    // Audio assets. Add your own .wav / .mp3 / .ogg files in
    // public/assets/audio/ and register them here.
    const audioTasks: Array<Promise<void>> = [
      this.game.audio.register(ASSETS.audio.pickup, 'assets/audio/pickup.wav'),
    ];

    // Texture assets. Drop sprites in public/assets/sprites/ and load like:
    //   await this.game.assets.loadMap({ player: 'assets/sprites/player.png' }, ...)
    // The placeholder uses procedural Graphics, so nothing to load yet.

    let done = 0;
    const total = audioTasks.length;
    await Promise.all(
      audioTasks.map((task) =>
        task.then(() => {
          done += 1;
          this.setProgress(done / total);
        }),
      ),
    );

    // Hide the HTML loading splash defined in index.html.
    const splash = document.getElementById('loading');
    if (splash) {
      splash.classList.add('hidden');
      splash.addEventListener('transitionend', () => splash.remove(), { once: true });
    }

    await this.game.scenes.switch(MenuScene);
  }

  setProgress(value: number): void {
    this.progress = Math.max(0, Math.min(1, value));
    this.draw();
  }

  override resize(_width: number, _height: number): void {
    this.draw();
  }

  private draw(): void {
    const w = this.game.width;
    const h = this.game.height;
    const barW = Math.min(420, w * 0.5);
    const barH = 14;
    const cx = w / 2;
    const cy = h / 2;

    this.barOutline.clear();
    this.barOutline
      .roundRect(cx - barW / 2 - 2, cy - barH / 2 - 2, barW + 4, barH + 4, 4)
      .stroke({ color: 0xffffff, width: 2, alpha: 0.85 });

    this.bar.clear();
    this.bar
      .roundRect(cx - barW / 2, cy - barH / 2, barW * this.progress, barH, 3)
      .fill({ color: COLORS.accent });

    this.statusText.position.set(cx, cy - 36);
  }
}

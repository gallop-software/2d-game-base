import { Container, Graphics } from 'pixi.js';
import { ASSETS, COIN_COUNT, COLORS } from '../constants';
import { Scene } from '../core/Scene';
import { Player } from '../objects/Player';
import { Coin } from '../objects/Coin';
import { HUD } from '../ui/HUD';
import { GameOverScene } from './GameOverScene';
import { randInt } from '../utils/math';

/**
 * Placeholder game: top-down "collect the coins" demo. Exercises every
 * subsystem (Pixi rendering, Rapier physics, Howler audio, tween bobbing,
 * input, scene transitions) so the developer has a working reference for
 * each.
 *
 * REPLACE the gameplay specifics — coins, scoring, win condition — with
 * your own game logic. The frame loop and resize wiring are the parts to
 * keep.
 */
export class GameScene extends Scene {
  private grid!: Graphics;
  private worldLayer!: Container;
  private player!: Player;
  private coins: Coin[] = [];
  private hud!: HUD;
  private score = 0;
  private unbindMute?: () => void;

  override enter(): void {
    // Reset physics for a fresh run.
    this.game.physics.reset({ x: 0, y: 0 });

    this.grid = new Graphics();
    this.worldLayer = new Container();
    this.addChild(this.grid, this.worldLayer);

    this.hud = new HUD();
    this.game.uiRoot.addChild(this.hud);

    const w = this.game.width;
    const h = this.game.height;

    this.player = new Player(this.game.physics, w / 2, h / 2);
    this.worldLayer.addChild(this.player);

    this.spawnCoins(COIN_COUNT, w, h);

    this.unbindMute = this.game.input.onPress('KeyM', () => this.game.audio.toggleMute());

    this.score = 0;
    this.hud.setScore(0, COIN_COUNT);
  }

  override update(_dt: number): void {
    this.player.move(this.game.input.getMoveVector());
    this.game.physics.step();

    // Query coin pickups BEFORE clamping the player position. clampTo() may
    // call setTranslation(), which can desync the broad-phase index until
    // the next step() — querying first uses the post-step state.
    // Collect the matches first; mutating the world (via collect → destroy)
    // mid-iteration would invalidate the broad-phase walk.
    const hits: Coin[] = [];
    this.game.physics.forEachIntersection(this.player.collider, (other) => {
      const coin = this.coins.find((c) => c.collider.handle === other.handle);
      if (coin) hits.push(coin);
    });
    for (const coin of hits) this.collect(coin);

    this.player.clampTo(this.game.width, this.game.height);
    this.player.sync();
  }

  override resize(width: number, height: number): void {
    this.drawGrid(width, height);
    this.hud?.resize(width, height);
  }

  override exit(): void {
    this.unbindMute?.();
    this.game.uiRoot.removeChild(this.hud);
    this.hud.destroy({ children: true });
    for (const c of this.coins) c.destroy({ children: true });
    this.coins = [];
    this.player.destroy({ children: true });
  }

  private drawGrid(width: number, height: number): void {
    if (!this.grid) return;
    this.grid.clear();
    const step = 48;
    const stroke = { color: COLORS.grid, width: 1, alpha: 1 };
    for (let x = 0; x <= width; x += step) {
      this.grid.moveTo(x, 0).lineTo(x, height);
    }
    for (let y = 0; y <= height; y += step) {
      this.grid.moveTo(0, y).lineTo(width, y);
    }
    this.grid.stroke(stroke);
  }

  private spawnCoins(count: number, width: number, height: number): void {
    const margin = 60;
    for (let i = 0; i < count; i += 1) {
      const x = randInt(margin, width - margin);
      const y = randInt(margin, height - margin);
      const coin = new Coin(this.game.physics, x, y);
      this.coins.push(coin);
      this.worldLayer.addChild(coin);
    }
  }

  private collect(coin: Coin): void {
    const idx = this.coins.indexOf(coin);
    if (idx === -1) return;
    this.coins.splice(idx, 1);
    coin.destroy({ children: true });

    this.score += 1;
    this.game.audio.play(ASSETS.audio.pickup);
    this.hud.setScore(this.score, COIN_COUNT);

    if (this.coins.length === 0) {
      void this.game.scenes.switch(GameOverScene, {
        score: this.score,
        total: COIN_COUNT,
      });
    }
  }
}

import { Application, Container } from 'pixi.js';
import * as TWEEN from '@tweenjs/tween.js';
import { COLORS } from '../constants';
import { InputManager } from '../systems/InputManager';
import { AudioManager } from '../systems/AudioManager';
import { AssetManager } from '../systems/AssetManager';
import { PhysicsWorld } from '../systems/PhysicsWorld';
import { SceneManager } from './SceneManager';

/**
 * Top-level game orchestrator. Owns the PIXI application, systems (input,
 * audio, physics, assets), and the scene manager.
 *
 * Lifecycle:
 *   const game = new Game();
 *   await game.init(rootElement);   // bootstraps PIXI + Rapier
 *   await game.scenes.switch(MenuScene);
 *
 * The render loop is driven by PIXI's ticker; per-frame logic delegates to
 * SceneManager.update(dt). The canvas auto-resizes to the parent and propagates
 * through to the active scene's resize() hook.
 */
export class Game {
  readonly app: Application;
  readonly sceneRoot: Container;
  readonly uiRoot: Container;

  scenes!: SceneManager;
  input!: InputManager;
  audio!: AudioManager;
  assets!: AssetManager;
  physics!: PhysicsWorld;

  constructor() {
    this.app = new Application();
    this.sceneRoot = new Container();
    this.uiRoot = new Container();
  }

  /** Bootstrap PIXI, Rapier, systems, and mount the canvas. */
  async init(parent: HTMLElement): Promise<void> {
    await this.app.init({
      // Match the viewport at native pixel density. autoDensity scales the CSS
      // size back to logical pixels so the buffer is DPR-multiplied — this is
      // the single biggest reason text and sprites render crisply on Retina.
      width: window.innerWidth,
      height: window.innerHeight,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
      backgroundColor: COLORS.background,
      antialias: true,
      resizeTo: window,
      preference: 'webgl',
      powerPreference: 'high-performance',
    });

    parent.appendChild(this.app.canvas);

    // Layer order: scenes first, UI on top.
    this.app.stage.addChild(this.sceneRoot);
    this.app.stage.addChild(this.uiRoot);

    // Systems
    this.input = new InputManager(this.app.canvas);
    this.audio = new AudioManager();
    this.assets = new AssetManager();
    this.physics = new PhysicsWorld();
    await this.physics.init();

    this.scenes = new SceneManager(this, this.sceneRoot);

    // Frame loop: PIXI ticker → tween + scene update.
    this.app.ticker.add((tick) => {
      const dt = tick.deltaMS / 1000;
      TWEEN.update();
      this.scenes.update(dt);
    });

    // Forward viewport changes to the active scene.
    window.addEventListener('resize', this.handleResize);
  }

  private handleResize = (): void => {
    this.scenes.resize(this.width, this.height);
  };

  get width(): number {
    return this.app.screen.width;
  }

  get height(): number {
    return this.app.screen.height;
  }

  destroy(): void {
    window.removeEventListener('resize', this.handleResize);
    this.input.destroy();
    this.app.destroy(true, { children: true });
  }
}

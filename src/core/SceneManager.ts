import type { Container } from 'pixi.js';
import type { Game } from './Game';
import { Scene, type SceneClass } from './Scene';

/**
 * Owns the currently-active Scene and provides instant scene transitions.
 *
 * Lifecycle on switch():
 *   1. previous.exit()      — scene cleans up listeners, physics bodies, etc.
 *   2. previous removed and destroyed (children too)
 *   3. new scene constructed and added to root
 *   4. await new.enter(data)
 *   5. new.resize(w, h)     — gives the scene its starting size before first frame
 */
export class SceneManager {
  private current?: Scene;

  constructor(
    private game: Game,
    private root: Container,
  ) {}

  get active(): Scene | undefined {
    return this.current;
  }

  async switch<T = unknown>(SceneClassRef: SceneClass<T>, data?: T): Promise<void> {
    // Defer the swap by one microtask so callers running inside the active
    // scene's update() (e.g. "I just hit the goal — switch to GameOver")
    // finish their current tick before we tear down their scene. Without
    // this, code after the switch() call would dereference destroyed state.
    await Promise.resolve();

    if (this.current) {
      this.current.exit();
      this.root.removeChild(this.current);
      this.current.destroy({ children: true });
      this.current = undefined;
    }

    const next = new SceneClassRef(this.game) as Scene<T>;
    this.root.addChild(next);
    this.current = next;

    await next.enter(data);

    // enter() may itself have switched scenes (e.g. PreloadScene finishes by
    // switching to MenuScene), which destroys `next`. Resizing a destroyed
    // scene would draw on null Graphics contexts, so only resize if it's
    // still the active scene.
    if (this.current === next) {
      next.resize(this.game.width, this.game.height);
    }
  }

  update(deltaSeconds: number): void {
    this.current?.update(deltaSeconds);
  }

  resize(width: number, height: number): void {
    this.current?.resize(width, height);
  }
}

/**
 * Unified input. Reads keyboard (arrows + WASD) and exposes a normalized
 * direction vector each frame. Also tracks pointer state and supports
 * subscribing to discrete key events (jump, pause, etc.).
 *
 * Touch support: a virtual joystick is not included by default — most polished
 * 2D games render a custom on-screen control. Hook touchstart/touchmove on
 * scenes that need it, or extend this class.
 */
type KeyHandler = () => void;

export class InputManager {
  /**
   * Movement keys the game always consumes. Combined with any key that has an
   * active onPress handler, these get preventDefault()'d on keydown so the
   * browser doesn't scroll the page (Arrow keys + Space) while playing.
   */
  private static readonly MOVE_KEYS = new Set([
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'KeyW',
    'KeyA',
    'KeyS',
    'KeyD',
  ]);

  private down = new Set<string>();
  private justPressed = new Set<string>();
  private pressHandlers = new Map<string, KeyHandler[]>();
  pointer = { x: 0, y: 0, isDown: false };

  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.clear);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('pointerdown', this.onPointerDown);
    canvas.addEventListener('pointerup', this.onPointerUp);
    canvas.addEventListener('pointerleave', this.onPointerUp);
  }

  /** Returns a unit-length direction vector based on currently held keys. */
  getMoveVector(): { x: number; y: number } {
    let x = 0;
    let y = 0;
    if (this.down.has('ArrowLeft') || this.down.has('KeyA')) x -= 1;
    if (this.down.has('ArrowRight') || this.down.has('KeyD')) x += 1;
    if (this.down.has('ArrowUp') || this.down.has('KeyW')) y -= 1;
    if (this.down.has('ArrowDown') || this.down.has('KeyS')) y += 1;
    if (x !== 0 && y !== 0) {
      const inv = 1 / Math.SQRT2;
      x *= inv;
      y *= inv;
    }
    return { x, y };
  }

  isDown(code: string): boolean {
    return this.down.has(code);
  }

  /** Register a handler for a single keyup → keydown transition. */
  onPress(code: string, handler: KeyHandler): () => void {
    const list = this.pressHandlers.get(code) ?? [];
    list.push(handler);
    this.pressHandlers.set(code, list);
    return () => {
      const next = (this.pressHandlers.get(code) ?? []).filter((h) => h !== handler);
      this.pressHandlers.set(code, next);
    };
  }

  destroy(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.clear);
    this.canvas.removeEventListener('pointermove', this.onPointerMove);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    this.canvas.removeEventListener('pointerup', this.onPointerUp);
    this.canvas.removeEventListener('pointerleave', this.onPointerUp);
  }

  /** Keys the game owns: movement, plus any with an active onPress handler. */
  private consumes(code: string): boolean {
    return (
      InputManager.MOVE_KEYS.has(code) ||
      (this.pressHandlers.get(code)?.length ?? 0) > 0
    );
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    // Stop the browser scrolling the page on Arrow keys / Space. Done before
    // the dedupe return below so held-key repeats are suppressed too.
    if (this.consumes(e.code)) e.preventDefault();
    if (this.down.has(e.code)) return;
    this.down.add(e.code);
    this.justPressed.add(e.code);
    const handlers = this.pressHandlers.get(e.code);
    if (handlers) for (const h of handlers) h();
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.down.delete(e.code);
    this.justPressed.delete(e.code);
  };

  private clear = (): void => {
    this.down.clear();
    this.justPressed.clear();
    this.pointer.isDown = false;
  };

  private onPointerMove = (e: PointerEvent): void => {
    const rect = this.canvas.getBoundingClientRect();
    this.pointer.x = e.clientX - rect.left;
    this.pointer.y = e.clientY - rect.top;
  };

  private onPointerDown = (e: PointerEvent): void => {
    this.pointer.isDown = true;
    this.onPointerMove(e);
  };

  private onPointerUp = (): void => {
    this.pointer.isDown = false;
  };
}

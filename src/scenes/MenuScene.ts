import { Container, FederatedPointerEvent, Graphics, Text } from 'pixi.js';
import { COLORS } from '../constants';
import { Scene } from '../core/Scene';
import { GameScene } from './GameScene';

/**
 * Title screen. Press SPACE / ENTER or click START to begin.
 *
 * Layout is recomputed in resize(), so the menu stays centered on any
 * viewport, including live window resizes.
 */
export class MenuScene extends Scene {
  private title!: Text;
  private subtitle!: Text;
  private hint!: Text;
  private button!: Container;
  private unbind: Array<() => void> = [];

  override enter(): void {
    this.title = new Text({
      text: '2D Game Base',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 64,
        fontWeight: 'bold',
        fill: COLORS.text,
      },
    });
    this.title.anchor.set(0.5);

    this.subtitle = new Text({
      text: 'PixiJS · Rapier · Howler — replace this scene with your own',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 16,
        fill: COLORS.textMuted,
      },
    });
    this.subtitle.anchor.set(0.5);

    this.hint = new Text({
      text: 'Move with WASD or arrow keys · M to mute',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 13,
        fill: COLORS.textDim,
      },
    });
    this.hint.anchor.set(0.5);

    this.button = this.makeButton('START', () => this.startGame());

    this.addChild(this.title, this.subtitle, this.button, this.hint);

    this.unbind.push(this.game.input.onPress('Space', () => this.startGame()));
    this.unbind.push(this.game.input.onPress('Enter', () => this.startGame()));
  }

  override resize(width: number, height: number): void {
    if (!this.title) return;
    const cx = width / 2;
    const cy = height / 2;
    // Shrink text that would run off a narrow screen.
    for (const line of [this.title, this.subtitle, this.hint]) {
      line.scale.set(1);
      line.scale.set(Math.min(1, (width - 40) / line.width));
    }
    this.title.position.set(cx, cy - 110);
    this.subtitle.position.set(cx, cy - 50);
    this.button.position.set(cx, cy + 30);
    this.hint.position.set(cx, height - 30);
  }

  override exit(): void {
    for (const u of this.unbind) u();
    this.unbind = [];
  }

  private startGame(): void {
    void this.game.scenes.switch(GameScene);
  }

  private makeButton(label: string, onClick: () => void): Container {
    const w = 220;
    const h = 56;

    const container = new Container();
    container.eventMode = 'static';
    container.cursor = 'pointer';
    container.hitArea = { contains: (x, y) => x >= -w / 2 && x <= w / 2 && y >= -h / 2 && y <= h / 2 };

    const bg = new Graphics();
    const drawBg = (color: number): void => {
      bg.clear();
      bg.roundRect(-w / 2, -h / 2, w, h, 10)
        .fill({ color })
        .stroke({ color: 0xffffff, width: 2, alpha: 0.85 });
    };
    drawBg(COLORS.accent);

    const text = new Text({
      text: label,
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 24,
        fontWeight: 'bold',
        fill: 0x0f172a,
      },
    });
    text.anchor.set(0.5);

    container.addChild(bg, text);
    container.on('pointerover', () => drawBg(COLORS.accentHover));
    container.on('pointerout', () => drawBg(COLORS.accent));
    container.on('pointertap', (_e: FederatedPointerEvent) => onClick());
    return container;
  }
}

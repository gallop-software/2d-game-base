import { Container, Graphics, Text } from 'pixi.js';
import { COLORS } from '../constants';
import { Scene } from '../core/Scene';
import type { GameOverData } from '../types';
import { GameScene } from './GameScene';

/**
 * End-of-run screen. Displays the final score and offers a restart.
 * Layout recomputes in resize().
 */
export class GameOverScene extends Scene<GameOverData> {
  private title!: Text;
  private summary!: Text;
  private button!: Container;
  private unbind: Array<() => void> = [];

  override enter(data?: GameOverData): void {
    const { score = 0, total = 0 } = data ?? {};

    this.title = new Text({
      text: 'You Win!',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 64,
        fontWeight: 'bold',
        fill: COLORS.text,
      },
    });
    this.title.anchor.set(0.5);

    this.summary = new Text({
      text: `You collected ${score} of ${total} coins.`,
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 20,
        fill: 0xcbd5e1,
      },
    });
    this.summary.anchor.set(0.5);

    this.button = this.makeButton('PLAY AGAIN', () => this.replay());

    this.addChild(this.title, this.summary, this.button);

    this.unbind.push(this.game.input.onPress('Space', () => this.replay()));
    this.unbind.push(this.game.input.onPress('Enter', () => this.replay()));
  }

  override resize(width: number, height: number): void {
    if (!this.title) return;
    const cx = width / 2;
    const cy = height / 2;
    // Shrink text that would run off a narrow screen.
    for (const line of [this.title, this.summary]) {
      line.scale.set(1);
      line.scale.set(Math.min(1, (width - 40) / line.width));
    }
    this.title.position.set(cx, cy - 100);
    this.summary.position.set(cx, cy - 30);
    this.button.position.set(cx, cy + 50);
  }

  override exit(): void {
    for (const u of this.unbind) u();
    this.unbind = [];
  }

  private replay(): void {
    void this.game.scenes.switch(GameScene);
  }

  private makeButton(label: string, onClick: () => void): Container {
    const w = 240;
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
        fontSize: 22,
        fontWeight: 'bold',
        fill: 0x0f172a,
      },
    });
    text.anchor.set(0.5);

    container.addChild(bg, text);
    container.on('pointerover', () => drawBg(COLORS.accentHover));
    container.on('pointerout', () => drawBg(COLORS.accent));
    container.on('pointertap', () => onClick());
    return container;
  }
}

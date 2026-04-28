import { Container, Text } from 'pixi.js';
import { COLORS } from '../constants';

/**
 * In-game HUD: score readout in the top-left. Lives in a separate Container
 * so it can be added to game.uiRoot (above scenes) or to a single scene.
 *
 * Usage:
 *   const hud = new HUD();
 *   game.uiRoot.addChild(hud);
 *   hud.setScore(3, 5);
 *   hud.resize(width, height);
 */
export class HUD extends Container {
  private scoreText: Text;
  private subtitleText: Text;

  constructor() {
    super();

    this.scoreText = new Text({
      text: 'Score: 0',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 22,
        fontWeight: 'bold',
        fill: COLORS.text,
      },
    });
    this.scoreText.position.set(20, 16);

    this.subtitleText = new Text({
      text: '',
      style: {
        fontFamily: 'system-ui, sans-serif',
        fontSize: 14,
        fill: COLORS.textMuted,
      },
    });
    this.subtitleText.position.set(20, 46);

    this.addChild(this.scoreText, this.subtitleText);
  }

  setScore(score: number, total: number): void {
    this.scoreText.text = `Score: ${score}`;
    this.subtitleText.text = `${score} / ${total} coins collected`;
  }

  /** Hook for future right-edge / bottom-edge anchors. Currently top-left only. */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  resize(_width: number, _height: number): void {
    // no-op: anchored to top-left already.
  }
}

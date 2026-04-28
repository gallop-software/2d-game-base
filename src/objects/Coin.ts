import { Container, Graphics } from 'pixi.js';
import * as TWEEN from '@tweenjs/tween.js';
import type RAPIER from '@dimforge/rapier2d-compat';
import { COIN_RADIUS, COLORS } from '../constants';
import type { PhysicsWorld } from '../systems/PhysicsWorld';

/**
 * Sensor pickup. Fixed Rapier body with a sensor ball collider that fires a
 * collision-start event when the player overlaps it. The display object is a
 * tiny Graphics circle that bobs via tween.js.
 */
export class Coin extends Container {
  readonly body: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;
  private bobTween?: TWEEN.Tween<Container>;

  constructor(
    private physics: PhysicsWorld,
    x: number,
    y: number,
  ) {
    super();
    this.x = x;
    this.y = y;

    const visual = new Graphics();
    visual
      .circle(0, 0, COIN_RADIUS)
      .fill({ color: COLORS.coin })
      .stroke({ color: COLORS.coinStroke, width: 1.5 });
    this.addChild(visual);

    this.body = physics.createFixedBody(x, y);
    this.collider = physics.createBallCollider(this.body, COIN_RADIUS, true);

    this.startBobbing();
  }

  private startBobbing(): void {
    const baseY = this.y;
    this.bobTween = new TWEEN.Tween(this)
      .to({ y: baseY - 6 }, 600 + Math.random() * 400)
      .easing(TWEEN.Easing.Sinusoidal.InOut)
      .yoyo(true)
      .repeat(Infinity)
      .start();
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.bobTween?.stop();
    this.physics.removeBody(this.body);
    super.destroy(options);
  }
}

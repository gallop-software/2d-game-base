import { Container, Graphics } from 'pixi.js';
import type RAPIER from '@dimforge/rapier2d-compat';
import { COLORS, PLAYER_HALF_SIZE, PLAYER_SPEED } from '../constants';
import type { PhysicsWorld } from '../systems/PhysicsWorld';

/**
 * Example player entity: a Pixi Container holding a Graphics shape, paired
 * with a Rapier kinematic body.
 *
 * Pattern: each frame, scene.update() reads input, calls player.move(dir),
 * then steps physics, then calls player.sync() to copy the body's
 * translation back onto the sprite.
 *
 * Replace the Graphics shape with a Sprite + texture once you have art.
 */
export class Player extends Container {
  readonly body: RAPIER.RigidBody;
  readonly collider: RAPIER.Collider;

  constructor(
    private physics: PhysicsWorld,
    x: number,
    y: number,
  ) {
    super();
    this.x = x;
    this.y = y;

    const visual = new Graphics();
    const s = PLAYER_HALF_SIZE;
    visual
      .roundRect(-s, -s, s * 2, s * 2, 6)
      .fill({ color: COLORS.player })
      .stroke({ color: 0xffffff, width: 2, alpha: 0.85 });
    this.addChild(visual);

    this.body = physics.createKinematicBody(x, y);
    this.collider = physics.createBoxCollider(this.body, s, s);
  }

  /** Apply a normalized direction vector. Call from scene.update() each frame. */
  move(direction: { x: number; y: number }): void {
    this.body.setLinvel(
      { x: direction.x * PLAYER_SPEED, y: direction.y * PLAYER_SPEED },
      true,
    );
  }

  /** Copy physics body translation onto the display object. */
  sync(): void {
    const t = this.body.translation();
    this.x = t.x;
    this.y = t.y;
  }

  override destroy(options?: Parameters<Container['destroy']>[0]): void {
    this.physics.removeBody(this.body);
    super.destroy(options);
  }

  /** Clamp body translation into the world bounds (call after physics.step). */
  clampTo(width: number, height: number): void {
    const t = this.body.translation();
    const s = PLAYER_HALF_SIZE;
    const x = Math.max(s, Math.min(width - s, t.x));
    const y = Math.max(s, Math.min(height - s, t.y));
    if (x !== t.x || y !== t.y) {
      this.body.setTranslation({ x, y }, true);
    }
  }
}

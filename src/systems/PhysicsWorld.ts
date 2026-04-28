import RAPIER from '@dimforge/rapier2d-compat';

/**
 * Wraps a Rapier 2D physics world.
 *
 * Rapier is a Rust → WASM physics engine — deterministic, fast, and the
 * modern choice for 2D and 3D web physics. We use the `-compat` build,
 * which embeds the WASM in the JS bundle so there's no separate fetch.
 *
 * After construction, you MUST `await world.init()` before using it (the
 * WASM module loads asynchronously). The Game class does this for you.
 *
 * Usage:
 *   const body = world.createDynamicBody(x, y);
 *   const collider = world.createBoxCollider(body, halfW, halfH);
 *   world.step();
 *   const { x, y } = body.translation();
 */
export class PhysicsWorld {
  private world?: RAPIER.World;
  private events?: RAPIER.EventQueue;
  private initialized = false;

  async init(): Promise<void> {
    if (this.initialized) return;
    await RAPIER.init();
    this.world = new RAPIER.World({ x: 0, y: 0 });
    this.events = new RAPIER.EventQueue(true);
    this.initialized = true;
  }

  /** Reset the world (e.g. between gameplay scenes). */
  reset(gravity: { x: number; y: number } = { x: 0, y: 0 }): void {
    this.assertReady();
    this.world!.free();
    this.world = new RAPIER.World(gravity);
    this.events = new RAPIER.EventQueue(true);
  }

  /** Step physics forward. Call once per frame. */
  step(): void {
    this.assertReady();
    this.world!.step(this.events);
  }

  get raw(): RAPIER.World {
    this.assertReady();
    return this.world!;
  }

  get rapier(): typeof RAPIER {
    return RAPIER;
  }

  /**
   * Drain collision-start events from the last step(). Pass a handler that
   * receives the two collider handles whenever a contact begins.
   *
   * Note: events only fire for the frame on which the contact begins. For
   * "is X currently overlapping Y" queries, prefer forEachIntersection().
   */
  drainCollisions(handler: (a: number, b: number) => void): void {
    this.assertReady();
    this.events!.drainCollisionEvents((a, b, started) => {
      if (started) handler(a, b);
    });
  }

  /**
   * Iterate every sensor collider currently intersecting `collider`. Reads
   * the live broad-phase state, so this is the right call for "is the
   * player currently overlapping any pickup" each frame.
   */
  forEachIntersection(
    collider: RAPIER.Collider,
    callback: (other: RAPIER.Collider) => void,
  ): void {
    this.assertReady();
    this.world!.intersectionPairsWith(collider, callback);
  }

  // -------- Convenience factories --------

  createDynamicBody(x: number, y: number): RAPIER.RigidBody {
    this.assertReady();
    return this.world!.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x, y));
  }

  createKinematicBody(x: number, y: number): RAPIER.RigidBody {
    this.assertReady();
    return this.world!.createRigidBody(
      RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(x, y),
    );
  }

  createFixedBody(x: number, y: number): RAPIER.RigidBody {
    this.assertReady();
    return this.world!.createRigidBody(RAPIER.RigidBodyDesc.fixed().setTranslation(x, y));
  }

  createBoxCollider(
    body: RAPIER.RigidBody,
    halfWidth: number,
    halfHeight: number,
    sensor = false,
  ): RAPIER.Collider {
    this.assertReady();
    const desc = RAPIER.ColliderDesc.cuboid(halfWidth, halfHeight)
      .setSensor(sensor)
      .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)
      // Rapier's DEFAULT only enables collision detection involving dynamic
      // bodies. ALL turns on kinematic-vs-fixed and kinematic-vs-kinematic
      // too, which we need for top-down games where the player is kinematic.
      .setActiveCollisionTypes(RAPIER.ActiveCollisionTypes.ALL);
    return this.world!.createCollider(desc, body);
  }

  createBallCollider(
    body: RAPIER.RigidBody,
    radius: number,
    sensor = false,
  ): RAPIER.Collider {
    this.assertReady();
    const desc = RAPIER.ColliderDesc.ball(radius)
      .setSensor(sensor)
      .setActiveEvents(RAPIER.ActiveEvents.COLLISION_EVENTS)
      .setActiveCollisionTypes(RAPIER.ActiveCollisionTypes.ALL);
    return this.world!.createCollider(desc, body);
  }

  removeBody(body: RAPIER.RigidBody): void {
    this.assertReady();
    this.world!.removeRigidBody(body);
  }

  private assertReady(): void {
    if (!this.initialized || !this.world) {
      throw new Error('PhysicsWorld.init() must be awaited before use.');
    }
  }
}

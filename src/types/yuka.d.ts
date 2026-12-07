/** Minimal typings for the yuka ESM build used by DungeonRush (package ships no types). */
declare module 'yuka' {
  export class Vector3 {
    x: number;
    y: number;
    z: number;
    constructor(x?: number, y?: number, z?: number);
    set(x: number, y: number, z: number): this;
    copy(v: Vector3): this;
    length(): number;
  }
  export class Vehicle {
    position: Vector3;
    velocity: Vector3;
    maxSpeed: number;
    maxForce: number;
    mass: number;
    steering: SteeringManager;
    update(delta: number): this;
  }
  export class SteeringManager {
    add(behavior: SteeringBehavior): this;
    clear(): this;
  }
  export class SteeringBehavior {
    active: boolean;
  }
  export class SeekBehavior extends SteeringBehavior {
    constructor(target?: Vector3);
    target: Vector3;
  }
  export class ArriveBehavior extends SteeringBehavior {
    constructor(target?: Vector3, deceleration?: number, tolerance?: number);
    target: Vector3;
  }
  export class FleeBehavior extends SteeringBehavior {
    constructor(target?: Vector3, panicDistance?: number);
    target: Vector3;
  }
}

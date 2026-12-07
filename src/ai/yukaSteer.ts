/**
 * Thin Yuka steering bridge for DungeonRush (vanilla three.js, XZ plane).
 * Ext clone: /Volumes/Ext/worktrees/_ref/Mugen87__yuka (MIT). npm: yuka@0.7.8.
 */
import { ArriveBehavior, FleeBehavior, SeekBehavior, Vector3 as YVec3, Vehicle } from 'yuka';

export interface SteerSample {
  /** desired velocity on the XZ plane (y unused) */
  vx: number;
  vz: number;
  speed: number;
}

const _vehicle = new Vehicle();
const _target = new YVec3();
const _seek = new SeekBehavior(_target);
const _arrive = new ArriveBehavior(_target, 2.5, 0.15);
const _flee = new FleeBehavior(_target, 8);
let _mode: 'seek' | 'arrive' | 'flee' | null = null;

function ensure(mode: 'seek' | 'arrive' | 'flee'): void {
  if (_mode === mode) return;
  _vehicle.steering.clear();
  if (mode === 'seek') _vehicle.steering.add(_seek);
  else if (mode === 'arrive') _vehicle.steering.add(_arrive);
  else _vehicle.steering.add(_flee);
  _mode = mode;
}

function run(
  mode: 'seek' | 'arrive' | 'flee',
  fromX: number,
  fromZ: number,
  targetX: number,
  targetZ: number,
  maxSpeed: number,
  dt: number,
  vx0 = 0,
  vz0 = 0,
): SteerSample {
  ensure(mode);
  _vehicle.position.set(fromX, 0, fromZ);
  _vehicle.velocity.set(vx0, 0, vz0);
  _vehicle.maxSpeed = Math.max(0.01, maxSpeed);
  _vehicle.maxForce = Math.max(1, maxSpeed * 8);
  _vehicle.mass = 1;
  _target.set(targetX, 0, targetZ);
  const step = Number.isFinite(dt) && dt > 0 ? Math.min(dt, 0.05) : 1 / 60;
  _vehicle.update(step);
  const vx = _vehicle.velocity.x;
  const vz = _vehicle.velocity.z;
  const speed = Math.hypot(vx, vz);
  return { vx, vz, speed };
}

/** Seek a point on the floor plane. */
export function yukaSeek(
  fromX: number,
  fromZ: number,
  targetX: number,
  targetZ: number,
  maxSpeed: number,
  dt: number,
  vx0?: number,
  vz0?: number,
): SteerSample {
  return run('seek', fromX, fromZ, targetX, targetZ, maxSpeed, dt, vx0, vz0);
}

/** Arrive (slow near target). */
export function yukaArrive(
  fromX: number,
  fromZ: number,
  targetX: number,
  targetZ: number,
  maxSpeed: number,
  dt: number,
  vx0?: number,
  vz0?: number,
): SteerSample {
  return run('arrive', fromX, fromZ, targetX, targetZ, maxSpeed, dt, vx0, vz0);
}

/** Flee a threat point within panic distance. */
export function yukaFlee(
  fromX: number,
  fromZ: number,
  threatX: number,
  threatZ: number,
  maxSpeed: number,
  dt: number,
  vx0?: number,
  vz0?: number,
): SteerSample {
  return run('flee', fromX, fromZ, threatX, threatZ, maxSpeed, dt, vx0, vz0);
}

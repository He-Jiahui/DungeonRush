/**
 * Listener-relative attenuation and stereo pan (pure). The listener is the player at its position facing the
 * camera aim yaw. Yaw convention (core/types): forward = (sin yaw, cos yaw); with Y up, screen-right is
 * (-cos yaw, sin yaw) on the XZ plane.
 */
import type { Vec2 } from '../core/types';

export interface SpatialConfig {
  /** full volume inside this distance (m) */
  near: number;
  /** beyond this distance sounds are culled (m) */
  far: number;
  /** gain at `far` before the cull */
  farGain: number;
  /** maximum |pan| */
  maxPan: number;
  /** gain multiplier for sounds directly behind the listener */
  behindGain: number;
}

export const DEFAULT_SPATIAL: SpatialConfig = { near: 4, far: 42, farGain: 0.12, maxPan: 0.8, behindGain: 0.8 };

export interface SpatialOut {
  gain: number;
  pan: number;
}

/** writes gain (0 = culled) and pan (-1 left .. +1 right) into out and returns it */
export function spatialize(pos: Vec2 | null, listener: Vec2, yaw: number, out: SpatialOut, cfg: SpatialConfig = DEFAULT_SPATIAL): SpatialOut {
  out.gain = 1;
  out.pan = 0;
  if (!pos || !Number.isFinite(pos.x) || !Number.isFinite(pos.z) || !Number.isFinite(listener.x) || !Number.isFinite(listener.z)) return out;
  const dx = pos.x - listener.x;
  const dz = pos.z - listener.z;
  const dist = Math.hypot(dx, dz);
  if (dist > cfg.far) {
    out.gain = 0;
    return out;
  }
  if (dist > cfg.near) {
    // linear-in-dB falloff from 0 dB at near to farGain at far
    const t = (dist - cfg.near) / (cfg.far - cfg.near);
    out.gain = Math.pow(cfg.farGain, t);
  }
  if (dist > 1e-3 && Number.isFinite(yaw)) {
    const rx = -Math.cos(yaw);
    const rz = Math.sin(yaw);
    const fx = Math.sin(yaw);
    const fz = Math.cos(yaw);
    const side = (dx * rx + dz * rz) / dist;
    const front = (dx * fx + dz * fz) / dist;
    // close sounds are kept nearer the centre so the player's own melee does not jump between ears
    const width = Math.min(1, dist / 3);
    out.pan = Math.max(-cfg.maxPan, Math.min(cfg.maxPan, side * cfg.maxPan * width));
    if (front < 0) out.gain *= 1 - (1 - cfg.behindGain) * -front;
  }
  return out;
}

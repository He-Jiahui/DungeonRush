import { angleDiff, DEG, vclampLen, vdist, yawDir, yawOf, yawTo } from './math';
import type { CameraMode, ControlState, ISessionView, ReplicatedEntity, Vec2 } from './types';

/** The slider and both camera implementations use browser CSS pixels. */
export const dragDegreesPer100px = (sensitivity: number) =>
  20 * (Number.isFinite(sensitivity) ? sensitivity : 1);
export const dragRadiansPerPixel = (sensitivity: number) => dragDegreesPer100px(sensitivity) * DEG / 100;

const steering = (ctl: ControlState) => ctl.draggingCamera || ctl.lookX !== 0 || ctl.lookY !== 0;

/** Local input only. Automatic yaw must not feed back into a held strafe or backpedal. */
export class CameraFollow {
  private basis = 0;
  private moveAngle?: number;
  private mode?: CameraMode;
  private grace = 0;
  private override?: { id: number; bearing: number };

  reset(): void {
    this.moveAngle = this.mode = this.override = undefined;
    this.grace = 0;
  }

  movement(ctl: ControlState, yaw: number): Vec2 {
    const mode = ctl.cameraMode ?? 'auto';
    if (mode !== this.mode) {
      this.reset();
      this.mode = mode;
    }
    const {moveX, moveY} = ctl;
    if (!moveX && !moveY) {
      this.moveAngle = undefined;
      return {x:0, z:0};
    }
    const angle = Math.atan2(moveX, moveY);
    if (mode === 'manual' || mode === 'target' || steering(ctl) || this.moveAngle === undefined ||
        Math.abs(angleDiff(this.moveAngle, angle)) > 5 * DEG) {
      this.basis = yaw;
      this.moveAngle = angle;
    }
    const fwd = yawDir(this.basis);
    return vclampLen({x:fwd.x * moveY - fwd.z * moveX, z:fwd.z * moveY + fwd.x * moveX}, 1);
  }

  heading(ctl: ControlState, player: ISessionView['player'], target: ReplicatedEntity | undefined, dt: number): number | undefined {
    const mode = ctl.cameraMode ?? 'auto';
    if (mode === 'manual' || !player.alive || player.downed) return;
    const move = player.intent.move;
    const moving = Math.hypot(move.x, move.z) > .05;
    const distance = target?.alive ? vdist(player.pos, target.pos) : 0;
    const tracked = mode !== 'movement' && distance > .25 && distance <= 40 ? target : undefined;
    const bearing = tracked ? yawTo(player.pos, tracked.pos) : 0;
    if (steering(ctl)) {
      this.grace = .4;
      this.override = tracked && {id:tracked.id, bearing};
      return;
    }
    this.grace = Math.max(0, this.grace - dt);
    if (this.grace > 0 || ctl.targeting) return;
    // Keep a stationary manual adjustment until the player moves or the tracked bearing changes.
    if (this.override && !moving && this.override.id === tracked?.id &&
        Math.abs(angleDiff(this.override.bearing, bearing)) < 4 * DEG) return;
    this.override = undefined;
    if (!tracked) return moving && mode !== 'target' ? yawOf(move) : undefined;
    if (mode === 'target' || !moving) return bearing;
    // Bias toward travel while keeping the target within about 25 degrees, even when backing away.
    const facing = yawDir(bearing);
    return Math.atan2(facing.x + .42 * move.x, facing.z + .42 * move.z);
  }
}

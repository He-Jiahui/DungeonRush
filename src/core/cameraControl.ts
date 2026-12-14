import { angleDiff, DEG, vclampLen, vdist, wrapAngle, yawDir, yawOf, yawTo } from './math';
import type { CameraMode, ControlState, ISessionView, ReplicatedEntity, Vec2 } from './types';

/** The slider and both camera implementations use browser CSS pixels. */
export const dragDegreesPer100px = (sensitivity: number) =>
  20 * (Number.isFinite(sensitivity) ? sensitivity : 1);
export const dragRadiansPerPixel = (sensitivity: number) => dragDegreesPer100px(sensitivity) * DEG / 100;
export const verticalDragScale = .72;
export const zoomFactor = (notches: number) => Math.exp(.105 * notches);

const steering = (ctl: ControlState) => ctl.draggingCamera || ctl.steerCharacter || ctl.lookX !== 0 || ctl.lookY !== 0;

/** Body orientation survives a free orbit, an attack facing its target, and a network correction. */
export class CameraFollow {
  private basis = 0;
  private moveAngle?: number;
  private mode?: CameraMode;
  private grace = 0;
  private override?: { id: number; bearing: number };
  private facing?: number;
  private followingTurn = false;

  reset(): void {
    this.moveAngle = this.mode = this.override = this.facing = undefined;
    this.grace = 0;
    this.followingTurn = false;
  }

  movement(ctl: ControlState, yaw: number, player: ISessionView['player'], dt: number): Vec2 {
    const mode = ctl.cameraMode ?? 'auto';
    if (mode !== this.mode) {
      this.reset();
      this.mode = mode;
    }
    const {moveX, moveY, turnX} = ctl;
    if (turnX !== undefined) {
      const turn = turnX * 130 * DEG * Math.min(.075, Math.max(0, dt));
      this.facing = ctl.steerCharacter ? yaw : wrapAngle((this.facing ?? player.yaw) - turn);
      player.intent.facingYaw = this.facing;
      this.basis = this.facing;
      this.moveAngle = undefined;
    } else {
      this.facing = undefined;
      delete player.intent.facingYaw;
      // Analog movement remains camera-relative. Keep the basis through an automatic turn.
      const angle = Math.atan2(moveX, moveY);
      if (mode !== 'movement' || steering(ctl) || this.moveAngle === undefined ||
          Math.abs(angleDiff(this.moveAngle, angle)) > 5 * DEG) this.basis = yaw;
      this.moveAngle = moveX || moveY ? angle : undefined;
    }
    const fwd = yawDir(this.basis);
    const forward = turnX !== undefined && moveY < 0 ? moveY * .65 : moveY;
    return vclampLen({x:fwd.x * forward - fwd.z * moveX, z:fwd.z * forward + fwd.x * moveX}, 1);
  }

  heading(ctl: ControlState, player: ISessionView['player'], target: ReplicatedEntity | undefined, dt: number, yaw: number): number | undefined {
    const mode = ctl.cameraMode ?? 'auto';
    if (mode === 'manual' || !player.alive || player.downed) return;
    const distance = mode === 'target' && target?.alive ? vdist(player.pos, target.pos) : 0;
    const tracked = distance > .25 && distance <= 40 ? target : undefined;
    const bearing = tracked ? yawTo(player.pos, tracked.pos) : 0;
    if (steering(ctl) || ctl.targeting) {
      this.grace = .85;
      this.followingTurn = false;
      this.override = tracked && {id:tracked.id, bearing};
      return;
    }
    this.grace = Math.max(0, this.grace - dt);
    if (mode === 'target') {
      if (!tracked || this.grace > 0) return;
      if (!ctl.moveX && !ctl.moveY && this.override?.id === tracked.id &&
          Math.abs(angleDiff(this.override.bearing, bearing)) < 4 * DEG) return;
      this.override = undefined;
      return bearing;
    }
    if (this.facing !== undefined) {
      if (ctl.turnX) this.followingTurn = true;
      if (this.followingTurn && Math.abs(angleDiff(yaw, this.facing)) < .15 * DEG) this.followingTurn = false;
      if (this.followingTurn) return this.facing;
      if (this.grace > 0 || ctl.moveY <= 0 || Math.abs(angleDiff(yaw, this.facing)) < 1.5 * DEG) return;
      return this.facing;
    }
    const move = player.intent.move;
    if (mode === 'movement' && this.grace <= 0 && Math.hypot(move.x, move.z) > .05) return yawOf(move);
  }
}

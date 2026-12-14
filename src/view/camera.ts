import * as THREE from 'three';
import { dragRadiansPerPixel, verticalDragScale, zoomFactor } from '../core/cameraControl';
import { angleDiff, clamp, wrapAngle } from '../core/math';
import type { AimState, DungeonLayout, FeelTier, Settings, Vec2 } from '../core/types';
import { TUNING } from '../core/tuning';
import { cellElevation, groundY } from './ground';
import { damp, finiteOr } from './util';

/** y is the height of the sample (the camera boom rises with pitch); undefined = test the cell at any height */
export type BlockedFn = (x: number, z: number, y?: number) => boolean;

/** true when (x, z) lies in a solid grid cell or outside the grid */
export function layoutBlocked(layout: DungeonLayout, x: number, z: number): boolean {
  const c = Math.floor((x - layout.origin.x) / layout.cell);
  const r = Math.floor((z - layout.origin.z) / layout.cell);
  if (!(c >= 0 && r >= 0 && c < layout.cols && r < layout.rows)) return true;
  return layout.solid[r * layout.cols + c] !== 0;
}

/** true for layouts the view builds as an open-air, multi-level instance (camera collision is then height-aware) */
export function isOpenLayout(layout: DungeonLayout): boolean {
  return !!layout.elevation || !!layout.theme?.sky;
}

/**
 * Camera collision for open-air, multi-level layouts. Walls (and solid props or closed doors standing on the floor)
 * block at any height. A ledge blocks only below the top of its parapet, a floor cell only below its own surface (the
 * underside of a terrace), and void never: the camera may swing out over a parapet into the night. Outside the grid
 * is open sky. Enclosed layouts keep the plain grid test (layoutBlocked), so they behave exactly as before.
 */
export function cameraBlocked(layout: DungeonLayout, x: number, z: number, y?: number): boolean {
  if (!isOpenLayout(layout)) return layoutBlocked(layout, x, z);
  const c = Math.floor((x - layout.origin.x) / layout.cell);
  const r = Math.floor((z - layout.origin.z) / layout.cell);
  if (!(c >= 0 && r >= 0 && c < layout.cols && r < layout.rows)) return false;
  const i = r * layout.cols + c;
  const t = layout.tiles[i];
  if (t === 2) return true;
  if (t === 0) return false;
  if (y === undefined) return t === 1 && layout.solid[i] !== 0;
  if (t === 3) return y < cellElevation(layout, c, r) + (layout.theme.ledgeHeight ?? 1.1) + 0.3;
  // floor: a solid prop or closed door blocks like a wall; otherwise only the space under the floor is solid
  if (layout.solid[i] !== 0) return true;
  return y < groundY(layout, x, z) + 0.25;
}

/** blocked test of a square probe (centre + 4 corners) so the near plane never pokes into a wall */
export function probeBlocked(blocked: BlockedFn, x: number, z: number, probe: number, y?: number): boolean {
  return (
    blocked(x, z, y) ||
    blocked(x - probe, z - probe, y) ||
    blocked(x + probe, z - probe, y) ||
    blocked(x - probe, z + probe, y) ||
    blocked(x + probe, z + probe, y)
  );
}

/**
 * March a boom from (px, pz) along the horizontal direction (dirX, dirZ) — the horizontal part of a unit 3D boom,
 * so its length may be below 1 — in steps of at most `step` metres of boom length, and return the longest boom
 * length (≤ maxDist) whose every sample is free. Returns 0 when the start itself is blocked.
 * With py / dirY given, each sample is also tested at its height py + dirY * t (height-aware collision).
 */
export function boomLength(
  blocked: BlockedFn,
  px: number,
  pz: number,
  dirX: number,
  dirZ: number,
  maxDist: number,
  step = 0.25,
  probe = 0.3,
  py?: number,
  dirY = 0,
): number {
  if (!(maxDist > 0)) return 0;
  if (probeBlocked(blocked, px, pz, probe, py)) return 0;
  const horiz = Math.hypot(dirX, dirZ);
  // shrink the step when the boom is mostly horizontal so ground distance between samples stays ≤ step
  const s = Math.min(step, step / Math.max(horiz, 1e-3));
  let free = 0;
  for (let t = s; ; t += s) {
    const tt = Math.min(t, maxDist);
    if (probeBlocked(blocked, px + dirX * tt, pz + dirZ * tt, probe, py === undefined ? undefined : py + dirY * tt)) {
      // Refine the last clear interval so sliding along a wall does not ratchet the lens in 25 cm steps.
      let blockedAt = tt;
      for (let i = 0; i < 5; i++) {
        const mid = (free + blockedAt) / 2;
        if (probeBlocked(blocked, px + dirX * mid, pz + dirZ * mid, probe, py === undefined ? undefined : py + dirY * mid)) blockedAt = mid;
        else free = mid;
      }
      return free;
    }
    free = tt;
    if (tt >= maxDist) return free;
  }
}

const MIN_BOOM = 0.6;
const STICK_RAD_PER_UNIT = 0.0022;
const SHAKE_OFFSET = 0.16;

/** third-person orbit rig: smoothed follow, grid collision, trauma shake (real time), aim ray */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  yaw = 0;
  pitch = TUNING.camera.pitch;
  distance = TUNING.camera.distance;
  trauma = 0;
  private boom = TUNING.camera.distance;
  private zoomDistance = TUNING.camera.distance;
  private headroom = 0;
  private pendingTrauma = 0;
  private pendingKick = 0;
  private kick = 0;
  private sourceLoad = 0;
  private impactYaw?: number;
  private shakeTime = 0;
  private fovPunch = 0;
  private hasFocus = false;
  private readonly focus = new THREE.Vector3();
  /** smoothed floor height under the focus (follows stairs without popping) */
  private focusY = 0;
  private layout: DungeonLayout | null = null;
  /** open-air layouts allow a slightly longer zoom */
  private openAir = false;
  readonly pivot = new THREE.Vector3();
  /** camera position before shake (used for aim so aim never jitters) */
  readonly basePos = new THREE.Vector3();
  readonly finalPos = new THREE.Vector3();
  private readonly lookTarget = new THREE.Vector3();
  private readonly fwd = new THREE.Vector3();
  private settings: Settings;
  private width = 1;
  private height = 1;

  constructor(settings: Settings) {
    this.settings = settings;
    this.camera = new THREE.PerspectiveCamera(settings.fov || TUNING.camera.fov, 1, 0.1, 220);
  }

  applySettings(s: Settings): void {
    this.settings = s;
  }

  setSize(width: number, height: number): void {
    this.width = Math.max(1, width);
    this.height = Math.max(1, height);
    this.camera.aspect = this.width / this.height;
    this.camera.updateProjectionMatrix();
  }

  /** hard-cut to a new position (spawn, teleport, new session) */
  reset(yaw: number, at: Vec2): void {
    this.yaw = finiteOr(yaw, 0);
    this.pitch = TUNING.camera.pitch;
    this.distance = TUNING.camera.distance;
    this.boom = this.distance;
    this.zoomDistance = this.distance;
    this.headroom = 0;
    this.trauma = 0;
    this.pendingTrauma = 0;
    this.kick = this.pendingKick = this.sourceLoad = 0;
    this.impactYaw = undefined;
    this.fovPunch = 0;
    this.focusY = groundY(this.layout, at.x, at.z);
    this.focus.set(at.x, this.focusY, at.z);
    this.hasFocus = true;
  }

  /** dev / screenshot rig: set the orbit directly */
  setPose(yaw: number, pitch: number, distance: number): void {
    const c = TUNING.camera;
    this.yaw = finiteOr(yaw, this.yaw);
    this.pitch = Math.min(c.maxPitch, Math.max(c.minPitch, finiteOr(pitch, this.pitch)));
    this.distance = Math.min(this.maxDistance(), Math.max(c.minDistance, finiteOr(distance, this.distance)));
    this.zoomDistance = this.distance;
    this.boom = this.distance;
  }

  /** the layout the rig collides with and stands on (set by the view per session; update() also takes it) */
  setLayout(layout: DungeonLayout | null): void {
    this.layout = layout;
    this.openAir = !!layout && isOpenLayout(layout);
  }

  private maxDistance(): number {
    return TUNING.camera.maxDistance * (this.openAir ? 1.25 : 1);
  }

  look(dx: number, dy: number, zoom: number, stick = false): void {
    const k = stick ? STICK_RAD_PER_UNIT : dragRadiansPerPixel(this.settings.mouseSensitivity);
    const inv = this.settings.invertY ? -1 : 1;
    this.yaw -= finiteOr(dx, 0) * k;
    this.yaw = Math.atan2(Math.sin(this.yaw), Math.cos(this.yaw));
    const c = TUNING.camera;
    this.pitch = clamp(this.pitch + finiteOr(dy, 0) * k * inv * (stick ? 1 : verticalDragScale), c.minPitch, c.maxPitch);
    const z = finiteOr(zoom, 0);
    if (z !== 0) this.distance = clamp(this.distance * zoomFactor(z), c.minDistance, this.maxDistance());
  }

  smoothDistance(dt: number): number {
    this.zoomDistance += (this.distance - this.zoomDistance) * damp(10, clamp(dt, 0, .1));
    return this.zoomDistance;
  }

  /** Ease along the shortest horizontal arc, preserving pitch and zoom. */
  autoAlign(targetYaw: number, dt: number, rate: number, maxSpeed = Infinity): void {
    if (!Number.isFinite(targetYaw)) return;
    dt = finiteOr(dt, 0);
    if (dt <= 0) return;
    const step = angleDiff(this.yaw, targetYaw) * damp(rate, dt);
    this.yaw = wrapAngle(this.yaw + clamp(step, -maxSpeed * dt, maxSpeed * dt));
  }

  /** feel-tier trauma from an impact at distance d; several hits in one frame keep the strongest */
  addImpact(tier: FeelTier, dist: number, weight = 1, yaw?: number): void {
    const base = TUNING.feel.trauma[tier] ?? 0;
    if (base <= 0) return;
    const fall = Math.max(0, 1 - Math.max(0,dist) / Math.max(1, TUNING.feel.feelFalloffDist));
    this.addTrauma(base * fall * weight, yaw);
    if (tier === 'large' && fall > 0.4 && weight > 0) this.fovPunch = Math.max(this.fovPunch, 2 * fall * Math.min(1,weight));
  }

  addHighlight(kill: boolean, dist: number, yaw: number, gain = 1): void {
    const fall = Math.max(.35,1-dist/Math.max(1,TUNING.feel.feelFalloffDist)) * gain;
    this.addTrauma((kill ? .65 : .43)*fall,yaw);
    this.fovPunch = Math.max(this.fovPunch,(kill ? 2.45 : 2.15)*fall);
  }

  addTrauma(amount: number, yaw?: number): void {
    if (!(amount > 0) || !Number.isFinite(amount)) return;
    this.pendingTrauma = Math.max(this.pendingTrauma, amount);
    if (amount > this.pendingKick && Number.isFinite(yaw)) {
      this.pendingKick = Math.min(1,amount);
      this.impactYaw = yaw;
    }
  }

  private impactGain(): number {
    if (this.settings.reduceMotion) return 0;
    const quality = this.settings.quality === 'low' ? .6 : 1;
    return .38 * quality * clamp(finiteOr(this.settings.shake, 1), 0, 1);
  }

  /** A source-owned camera consumes the same aggregated combat impacts as the legacy orbit. */
  applySourceImpact(camera:{shake(strength:number):void;fovPunch(degrees:number):void;kick?(pitch:number,yaw:number):void},dt:number):void {
    // The source spring adds velocity. Limit the total injected during its settling time.
    this.sourceLoad*=Math.exp(-10*dt);
    const gain=this.impactGain(), room=Math.max(0,.8-this.sourceLoad);
    const strength=Math.min(room,this.pendingTrauma*gain);
    if(strength>0){
      this.sourceLoad+=strength;
      camera.shake(strength);
      if(this.pendingKick>0 && this.impactYaw!==undefined){
        const relative=this.impactYaw-this.yaw, kick=Math.min(strength,this.pendingKick*gain);
        camera.kick?.(-.032*Math.cos(relative)*kick,.045*Math.sin(relative)*kick);
      }
      if(this.fovPunch>0)camera.fovPunch(Math.min(2.5,this.fovPunch*strength/this.pendingTrauma));
    }
    this.trauma=Math.max(0,Math.min(1,this.trauma+this.pendingTrauma)-dt*TUNING.feel.traumaDecay);
    this.pendingTrauma=this.pendingKick=0;
    this.fovPunch=0;
  }

  /** Fit the rest height above the aim ray, before each camera's collision sweep.
   * Using the stable rig height prevents the lens from chasing every limb. */
  frameOpponent(dt: number, distance: number, pivot: Vec2, pivotY: number, pitch: number, fov: number,
    opponent?: Vec2 & {topY(): number}): number {
    let extra = 0;
    if (opponent && distance >= 1.5 && !this.settings.reduceMotion && this.settings.cameraMode !== 'manual') {
      const dx = opponent.x - pivot.x, dz = opponent.z - pivot.z;
      const sy = Math.sin(this.yaw), cy = Math.cos(this.yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const ahead = dx * sy + dz * cy;
      const side = Math.abs(dx * cy - dz * sy);
      const height = opponent.topY() - pivotY + .48;
      const halfFov = THREE.MathUtils.degToRad(finiteOr(fov, TUNING.camera.fov)) / 2;
      const required = (height * cp + ahead * sp) / (.82 * Math.tan(halfFov)) + height * sp - ahead * cp;
      const visible = THREE.MathUtils.smoothstep(ahead, -1, 1) * (1 - THREE.MathUtils.smoothstep(side, 3, 7));
      extra = visible * THREE.MathUtils.clamp(required - distance, 0, 8);
    }
    const elapsed = THREE.MathUtils.clamp(finiteOr(dt, 0), 0, .1);
    this.headroom += (extra - this.headroom) * damp(extra > this.headroom ? 4.5 : 2, elapsed);
    return Math.max(distance, Math.min(this.maxDistance(), distance + this.headroom));
  }

  update(realDt: number, target: Vec2, layout: DungeonLayout | null, bossActive: boolean,
    opponent?: Vec2 & {topY(): number}): void {
    const c = TUNING.camera;
    const dt = Math.min(Math.max(finiteOr(realDt, 0), 0), 0.1);
    const tx = finiteOr(target.x, this.focus.x);
    const tz = finiteOr(target.z, this.focus.z);
    if (layout !== this.layout) this.setLayout(layout);
    const gy = groundY(layout, tx, tz);
    if (!this.hasFocus || Math.hypot(tx - this.focus.x, tz - this.focus.z) > 6) {
      this.focusY = gy;
      this.focus.set(tx, gy, tz);
      this.hasFocus = true;
    } else {
      const k = damp(c.followRate, dt);
      this.focus.x += (tx - this.focus.x) * k;
      this.focus.z += (tz - this.focus.z) * k;
      // a gentler rate on height so a walk up a stair glides instead of bobbing tread by tread
      this.focusY += (gy - this.focusY) * damp(7, dt);
      this.focus.y = this.focusY;
    }
    const blocked: BlockedFn = layout ? (x, z, y) => cameraBlocked(layout, x, z, y) : () => false;
    const baseY = this.focusY;

    const sy = Math.sin(this.yaw);
    const cy = Math.cos(this.yaw);
    // shoulder offset toward screen-right, shortened when the player hugs a wall
    const rightX = -cy;
    const rightZ = sy;
    const shoulder = boomLength(blocked, tx, tz, rightX, rightZ, c.shoulder, 0.2, 0.25, baseY + c.height, 0);
    this.pivot.set(this.focus.x + rightX * shoulder, baseY + c.height, this.focus.z + rightZ * shoulder);
    if (probeBlocked(blocked, this.pivot.x, this.pivot.z, 0.25, this.pivot.y)) this.pivot.set(tx, baseY + c.height, tz);

    let want = this.smoothDistance(dt);
    const cp = Math.cos(this.pitch);
    const sp = Math.sin(this.pitch);
    want = this.frameOpponent(dt, want, this.pivot, this.pivot.y, this.pitch, this.settings.fov || c.fov, bossActive ? opponent : undefined);
    // boom direction (unit): behind the player and up by pitch
    const bx = -sy * cp;
    const bz = -cy * cp;
    if (sp < 0) want = Math.min(want, (c.height - 0.35) / -sp);
    const hit = Math.max(MIN_BOOM, boomLength(blocked, this.pivot.x, this.pivot.z, bx, bz, want, 0.25, 0.3, this.pivot.y, sp));
    const goal = Math.min(want, hit);
    this.boom += (goal - this.boom) * damp(goal < this.boom ? 18 : 4, dt);
    this.boom = Math.min(this.boom, hit);
    this.basePos.set(this.pivot.x + bx * this.boom, this.pivot.y + sp * this.boom, this.pivot.z + bz * this.boom);

    // trauma shake: decays in real time; visible shake = trauma²
    this.trauma = Math.min(1, this.trauma + this.pendingTrauma);
    this.pendingTrauma = 0;
    this.trauma = Math.max(0, this.trauma - TUNING.feel.traumaDecay * dt);
    this.shakeTime += dt;
    const gain = this.impactGain();
    const shake = Math.min(1,this.trauma * this.trauma * gain);
    this.kick = this.pendingKick || this.kick * Math.exp(-16*dt);
    this.pendingKick = 0;
    const t = this.shakeTime * 26;
    const ox = SHAKE_OFFSET * shake * (Math.sin(t * 1.13) * 0.6 + Math.sin(t * 2.71) * 0.4);
    const oy = SHAKE_OFFSET * 0.7 * shake * (Math.sin(t * 1.57 + 1.3) * 0.6 + Math.sin(t * 3.19) * 0.4);
    this.finalPos.set(this.basePos.x + rightX * ox, this.basePos.y + oy, this.basePos.z + rightZ * ox);
    if (this.impactYaw !== undefined) {
      const recoil = SHAKE_OFFSET * Math.min(1,this.kick * gain);
      this.finalPos.x += Math.sin(this.impactYaw) * recoil;
      this.finalPos.z += Math.cos(this.impactYaw) * recoil;
    }
    if (probeBlocked(blocked, this.finalPos.x, this.finalPos.z, 0.2, this.finalPos.y)) this.finalPos.copy(this.basePos);
    this.lookTarget.set(this.pivot.x + rightX * ox, this.pivot.y + oy, this.pivot.z + rightZ * ox);
    if (probeBlocked(blocked, this.finalPos.x, this.finalPos.z, 0.05, this.finalPos.y)) {
      this.finalPos.copy(this.pivot);
      this.lookTarget.set(this.pivot.x + sy, this.pivot.y - 0.2, this.pivot.z + cy);
    }

    this.camera.position.copy(this.finalPos);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(this.lookTarget);

    this.fovPunch *= Math.exp(-7 * dt);
    let fov = finiteOr(this.settings.fov, c.fov) + Math.min(2.5, this.fovPunch * gain);
    if (this.camera.aspect < 1) fov = Math.min(100, fov / Math.sqrt(this.camera.aspect));
    if (Math.abs(this.camera.fov - fov) > 1e-3) {
      this.camera.fov = fov;
      this.camera.updateProjectionMatrix();
    }
    this.camera.updateMatrixWorld();
  }

  /** yaw = camera forward on the ground; point = ground hit of the screen-centre ray, clamped around the player */
  getAim(player: Vec2): AimState {
    // Sample the orbit angles at the input edge, even before this frame renders.
    const yaw=this.yaw;
    this.fwd.set(Math.sin(yaw)*Math.cos(this.pitch),-Math.sin(this.pitch),Math.cos(yaw)*Math.cos(this.pitch));
    const px = finiteOr(player.x, 0);
    const pz = finiteOr(player.z, 0);
    let x = px + Math.sin(yaw) * 20;
    let z = pz + Math.cos(yaw) * 20;
    if (this.fwd.y < -1e-4) {
      // the aim ray meets the floor level the player stands on
      const t = (this.focusY - this.pivot.y) / this.fwd.y;
      x = this.pivot.x + this.fwd.x * t;
      z = this.pivot.z + this.fwd.z * t;
      const d = Math.hypot(x - px, z - pz);
      if (d > 40) {
        x = px + ((x - px) / d) * 40;
        z = pz + ((z - pz) / d) * 40;
      }
    }
    return { yaw, point: { x, z } };
  }

  private readonly projV = new THREE.Vector3();
  /** screen position of a point `height` metres above the floor at pos */
  project(pos: Vec2, height: number): { x: number; y: number } | null {
    const v = this.projV.set(pos.x, height + groundY(this.layout, pos.x, pos.z), pos.z);
    if (!Number.isFinite(v.x + v.y + v.z)) return null;
    v.applyMatrix4(this.camera.matrixWorldInverse);
    if (v.z > -this.camera.near) return null;
    v.applyMatrix4(this.camera.projectionMatrix);
    return { x: (v.x * 0.5 + 0.5) * this.width, y: (0.5 - v.y * 0.5) * this.height };
  }
}

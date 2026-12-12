import { Color, MathUtils, SpotLight, Vector3, WebGPUCoordinateSystem } from 'three';
import type { Camera, Object3D } from 'three';
import type { Settings } from '../../core/types';
import type { SurfaceStyle } from './castSurfaces';

/** One broad lobe from the visible core towards its receivers. A short spot can shadow
 * the hand, a struck face and the floor in one pass. All positions stay in dungeon space. */
export class CastLight {
  readonly light = new SpotLight(0xffffff, 0, 4, 1.38, .55, 2);
  private readonly position = new Vector3();
  private readonly direction = new Vector3();
  private readonly tint = new Color();
  private score = 0;
  private nextId = 0;
  private nextPower = 0;
  private nextReach = 0;
  private owner?: number;
  private dt = 0;
  private shadowAge = Infinity;

  constructor(parent: Object3D, private camera: Camera, settings: Settings,
    private clearAt: (p: Vector3, radius: number) => boolean, private refresh: () => void) {
    const {light} = this, shadow = light.shadow;
    light.name = 'Spell radiance';
    light.target.name = 'Spell light target';
    light.position.y = 1;
    shadow.mapSize.set(256, 256);
    shadow.camera.near = .11;
    shadow.bias = -.00035;
    shadow.normalBias = .014;
    shadow.autoUpdate = false;
    // The gameplay graph uses GL-era Three. Native depth is already [0,1]; only
    // X/Y need biasing into texture space. Keep the fitted spot camera and frustum.
    const fit = shadow.updateMatrices.bind(shadow);
    shadow.updateMatrices = source => {
      fit(source);
      const c = shadow.camera;
      if (c.coordinateSystem === WebGPUCoordinateSystem && !c.reversedDepth) {
        shadow.matrix.set(.5,0,0,.5, 0,.5,0,.5, 0,0,1,0, 0,0,0,1)
          .multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
      }
    };
    parent.add(light, light.target);
    this.begin(0, settings);
  }

  begin(dt: number, settings: Settings) {
    this.dt = Math.min(.25, Math.max(0, dt));
    this.score = 0;
    const enabled = settings.quality !== 'low' && settings.fxDensity !== 'essential' && !settings.reduceFlash;
    // Keep the shader's light count stable between casts. A preference change can
    // remove the slot entirely; an idle slot has no energy and schedules no shadow.
    this.light.visible = enabled;
    this.light.castShadow = enabled && settings.quality === 'high' && settings.dynamicShadows !== 'off';
    if (!enabled) this.clear();
  }

  offer(kind: 'charge'|'impact', pose: Object3D, s: SurfaceStyle, floor: number) {
    if (!this.light.visible || s.school === 'physical' || s.simple || (kind === 'charge' && !s.spill)) return;
    const p = pose.position, size = Math.min(1.8, Math.abs(pose.scale.x)), t = s.phase;
    const reach = Math.min(4.8, 3.1 + size * 1.4);
    const distance = p.distanceTo(this.camera.position);
    if (distance >= 26 || p.y < floor - .05 || !this.clearAt(p,reach)) return;
    const peak = Math.max(s.color.r,s.color.g,s.color.b);
    if (peak < .012) return;
    const hit = kind === 'impact';
    const envelope = hit ? (1-t)**1.4 : s.wake ? .90 : .22 + .78 * MathUtils.smoothstep(t,0,.8);
    const power = Math.min(20, (9 + 12*size) * Math.min(1.3,s.gain) * peak * envelope)
      * (1 - MathUtils.smoothstep(distance,16,26)) * (s.school === 'shadow' ? .48 : 1);
    // Prefer a contribution which is already visible, so equally bright party casts
    // do not swap the single shadow map back and forth every frame.
    const score = power / (1 + .018 * distance*distance) * (s.seed === this.owner ? 1.24 : 1);
    if (score <= this.score || power < .045) return;
    this.score = score; this.nextId = s.seed; this.nextPower = power; this.nextReach = reach;
    this.tint.copy(s.color).multiplyScalar(.92 / peak).addScalar(.08);
    this.position.copy(p);
    const yaw = pose.rotation.y, forward = hit ? .95 : s.wake ? .70 : .06;
    this.direction.set(forward*Math.sin(yaw),-1,forward*Math.cos(yaw));
    if (hit) {
      // A light embedded behind the struck surface cannot light its front face.
      this.position.x -= .22 * Math.sin(yaw);
      this.position.z -= .22 * Math.cos(yaw);
    }
    this.position.y = Math.max(floor+.17,this.position.y);
  }

  end() {
    const l = this.light;
    if (!l.visible) return;
    if (!this.score && (!l.intensity || !this.clearAt(l.position,l.distance))) { this.clear(); return; }
    const changed = this.score > 0 && this.owner !== this.nextId;
    const moved = this.score > 0 && l.position.distanceToSquared(this.position) > .38**2;
    if (this.score) {
      if (changed && moved) l.intensity = 0;
      this.owner = this.nextId;
      l.position.copy(this.position);
      l.target.position.copy(l.position).add(this.direction);
      l.distance = this.nextReach;
      l.color.copy(this.tint);
    }
    // The attack and afterlight run on simulation time, including hit stop and pause.
    l.intensity = MathUtils.lerp(l.intensity, this.score ? this.nextPower : 0, -Math.expm1(-this.dt*(this.score ? 44 : 36)));
    if (!this.score && l.intensity < .065) { this.clear(); return; }
    this.shadowAge += this.dt;
    if (l.castShadow && l.intensity > 0 && (changed || this.shadowAge >= 1/30-1e-6)) {
      l.shadow.needsUpdate = true;
      this.refresh();
      this.shadowAge = 0;
    }
  }

  clear() {
    this.score = this.light.intensity = 0;
    this.owner = undefined;
    this.shadowAge = Infinity;
    this.light.shadow.needsUpdate = false;
  }
  dispose() {
    this.light.removeFromParent(); this.light.target.removeFromParent(); this.light.dispose();
  }
}

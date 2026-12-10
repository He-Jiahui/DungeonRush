import * as THREE from 'three';
import type { CameraEffect, Vec2 } from '../core/types';
export class SkillLens {
  private cue?: { data: CameraEffect; point: Vec2; age: number; cast?: number; cancel: number };
  private p = new THREE.Vector3();
  private q = new THREE.Quaternion();
  private target = new THREE.Vector3();
  private turn = new THREE.Quaternion();
  start(data: CameraEffect, point: Vec2, cast?: number) {
    this.cue = { data, point, cast, age: 0, cancel: 1 };
  }
  stop(cast?: number) {
    if (this.cue?.cast === cast && this.cue) this.cue.cancel = 0.999;
  }
  clear() {
    this.cue = undefined;
  }
  render(camera: THREE.PerspectiveCamera, dt: number, draw: () => void) {
    const c = this.cue;
    if (!c) return draw();
    c.age += dt;
    const d = c.data;
    if (c.cancel < 1) c.cancel = Math.max(0, c.cancel - dt / 0.12);
    if (c.age >= d.duration || !c.cancel) {
      this.clear();
      return draw();
    }
    const weight = Math.sin((Math.PI * c.age) / d.duration) * c.cancel;
    const fov = camera.fov;
    this.p.copy(camera.position);
    this.q.copy(camera.quaternion);
    try {
      camera.translateX(weight * (d.offset[0] + d.shake * Math.sin(c.age * 87)));
      camera.translateY(weight * (d.offset[1] + d.shake * Math.sin(c.age * 113)));
      camera.translateZ(weight * d.offset[2]);
      camera.fov = THREE.MathUtils.clamp(fov + d.zoom * weight, 25, 100);
      if (d.focus) {
        this.target.set(c.point.x, this.p.y * 0.35, c.point.z);
        camera.lookAt(this.target);
        this.turn.copy(camera.quaternion);
        camera.quaternion.copy(this.q).slerp(this.turn, weight);
      }
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      draw();
    } finally {
      camera.position.copy(this.p);
      camera.quaternion.copy(this.q);
      camera.fov = fov;
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    }
  }
}

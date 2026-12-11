/**
 * three.quarks batch layer for additive combat bursts (vanilla WebGLRenderer).
 * Ext clone: /Volumes/Ext/worktrees/_ref/Alchemist0823__three.quarks (MIT). npm: three.quarks@0.18.0.
 * Kept beside the existing custom ParticleSystem — does not replace it.
 */
import * as THREE from 'three';
import {
  BatchedRenderer,
  ConstantColor,
  ConstantValue,
  IntervalValue,
  ParticleSystem as QuarksParticleSystem,
  PointEmitter,
  RenderMode,
  Vector4 as QuarksVector4,
} from 'three.quarks';

interface Slot {
  system: QuarksParticleSystem;
  busyUntil: number;
}

export class QuarksLayer {
  readonly batch = new BatchedRenderer();
  private readonly mat: THREE.MeshBasicMaterial;
  private readonly slots: Slot[] = [];
  private free: Slot[] = [];
  private disposed = false;
  private clock = 0;

  constructor(private readonly parent: THREE.Object3D, pool = 8) {
    this.mat = new THREE.MeshBasicMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      color: 0xffffff,
    });
    parent.add(this.batch);
    for (let i = 0; i < pool; i++) this.free.push(this.makeSlot());
  }

  private makeSlot(): Slot {
    const system = new QuarksParticleSystem({
      duration: 0.45,
      looping: false,
      startLife: new IntervalValue(0.07, 0.14),
      startSpeed: new IntervalValue(2.5, 5),
      startSize: new IntervalValue(0.04, 0.09),
      startColor: new ConstantColor(new QuarksVector4(1, 0.85, 0.45, 1)),
      worldSpace: true,
      emissionOverTime: new ConstantValue(0),
      emissionOverDistance: new ConstantValue(0),
      emissionBursts: [
        {
          time: 0,
          count: new ConstantValue(18),
          cycle: 1,
          interval: 0,
          probability: 1,
        },
      ],
      shape: new PointEmitter(),
      material: this.mat,
      renderMode: RenderMode.BillBoard,
    });
    system.stop();
    // Quarks checks the emitter itself for a Scene ancestor on update.
    this.parent.add(system.emitter);
    this.batch.addSystem(system);
    const slot: Slot = { system, busyUntil: 0 };
    this.slots.push(slot);
    return slot;
  }

  /** One-shot spark burst at a world point (crit / heavy hit accent). */
  burst(x: number, y: number, z: number, hex = 0xffc857, count = 18): void {
    if (this.disposed) return;
    const slot = this.free.pop();
    if (!slot) return;
    const c = new THREE.Color(hex);
    slot.system.startColor = new ConstantColor(new QuarksVector4(c.r, c.g, c.b, 1));
    const burst = slot.system.emissionBursts[0];
    if (burst) burst.count = new ConstantValue(Math.max(4, Math.min(48, count)));
    slot.system.emitter.position.set(x, y, z);
    slot.system.restart();
    slot.busyUntil = this.clock + 0.7;
  }

  update(dt: number): void {
    if (this.disposed) return;
    this.clock += Math.max(0, dt);
    this.batch.update(dt);
    for (const slot of this.slots) {
      if (slot.busyUntil > 0 && this.clock >= slot.busyUntil) {
        slot.system.stop();
        slot.busyUntil = 0;
        if (!this.free.includes(slot)) this.free.push(slot);
      }
    }
  }

  dispose(): void {
    this.disposed = true;
    this.free.length = 0;
    for (const slot of this.slots) {
      try {
        slot.system.dispose(); // Unregisters the system and detaches its emitter.
      } catch {
        /* ignore */
      }
    }
    this.slots.length = 0;
    this.batch.parent?.remove(this.batch);
    this.mat.dispose();
  }

  clear(): void {
    for (const slot of this.slots) {
      slot.system.stop();
      slot.busyUntil = 0;
    }
    this.free = this.slots.slice();
  }
}

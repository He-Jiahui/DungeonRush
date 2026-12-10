import { PointLight, Vector3 } from 'three';

// Every source family has one six-light pool in its original scene. DungeonRush
// simulates casts in local coordinates, then draws their roots in one shared scene.
export class SourceLights {
  constructor(scene, Light=PointLight) {
    this.slots = Array.from({length:6}, () => new Light(0xffffff,0));
    scene.add(...this.slots);
    this.position = new Vector3();
    this.contributors = [];
    this.visible = [];
  }
  collect(stages, camera) {
    this.contributors.length = 0;
    for (const stage of stages) {
      for (const {light} of stage.lights.lights) {
        if (!light.visible) continue;
        this.visible.push(light);
        light.visible = false;
        // Preserve the source pool's complete uniform block for a single cast, including
        // radius and position on its unlit lights. Overlapping casts compete for lit slots.
        if (light.intensity <= 0 && stages.length > 1) continue;
        light.getWorldPosition(this.position);
        // More than six simultaneous lights compete for the same finite
        // pool as in the source. Prefer the strongest nearby contribution.
        const distanceSq = this.position.distanceToSquared(camera.position);
        const score = light.intensity / Math.max(1,distanceSq);
        this.contributors.push({light,score});
      }
    }
    if (this.contributors.length > this.slots.length)
      this.contributors.sort((a,b) => b.score-a.score);
    for (let i=0; i<this.slots.length; i++) {
      const slot = this.slots[i], source = this.contributors[i]?.light;
      slot.intensity = source?.intensity ?? 0;
      if (!source) continue;
      source.getWorldPosition(slot.position);
      slot.color.copy(source.color);
      slot.distance = source.distance;
      slot.decay = source.decay;
    }
  }
  restore() {
    for (const light of this.visible) light.visible = true;
    this.visible.length = 0;
    this.contributors.length = 0;
  }
  dispose() {
    this.restore();
    for (const slot of this.slots) {slot.removeFromParent();slot.dispose();}
  }
}

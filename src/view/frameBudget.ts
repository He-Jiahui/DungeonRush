import type { Settings } from '../core/types';

export type GraphicsRecommendation = { quality: Settings['quality']; fps: 30 | 60 | 90; device: string };

export function recommendGraphics(gpu: string, userAgent: string, cores: number, memory?: number): GraphicsRecommendation {
  const model = /Android[^;)]*;\s*(?:[a-z]{2}[-_][A-Z]{2};\s*)?([^;)]+?)(?:\s+Build\/[^;)]+)?[;)]/.exec(userAgent)?.[1];
  const mobile = /Android|iPad|iPhone|Mobile/.test(userAgent);
  const device = [model && model !== 'K' ? model : '', gpu].filter(Boolean).join(' · ');
  const low = /swiftshader|llvmpipe|software|Adreno.*\b[345]\d\d\b|Mali-[TG](?:5[12]|[47]\d\d)\b/i.test(gpu)
    || (memory !== undefined && memory <= 3) || (cores > 0 && cores <= 2);
  if (low) return { device, quality:'low', fps:30 };
  const fast = /GeForce RTX|Radeon RX (?:[67][78]\d\d|9\d{3})|Apple M[1-9]|Adreno.*\b[78][345]\d\b/i.test(gpu);
  if (fast) return { device, quality:'high', fps:mobile ? 60 : 90 };
  return { device, quality:mobile && cores <= 4 ? 'low' : 'medium', fps:mobile && cores <= 4 ? 30 : 60 };
}

/** Schedule presentations on the display clock. Input, simulation and network ticks retain their own cadence. */
export class FrameBudget {
  fps = 60;
  scale = 1;
  private deadline = 0;
  private last = 0;
  private elapsed = 0;
  private callbacks = 0;
  private headroom = 0;
  private minimumInterval = Infinity;

  reset(fps: number) {
    this.fps = fps;
    this.scale = 1;
    this.deadline = this.last = this.elapsed = this.callbacks = this.headroom = 0;
    this.minimumInterval = Infinity;
  }

  due(now: number, ceiling: number, adaptive: boolean) {
    const dt = this.last ? now - this.last : 0;
    this.last = now;
    if (dt > 250 || dt < 0) {
      this.deadline = this.elapsed = this.callbacks = this.headroom = 0;
      this.minimumInterval = Infinity;
    } else if (dt > 0 && adaptive) {
      this.elapsed += dt;
      this.callbacks++;
      this.minimumInterval = Math.min(this.minimumInterval, dt);
      if (this.elapsed >= 2000) {
        const mean = this.elapsed / this.callbacks;
        const budget = 1000 / this.fps;
        if (mean > budget * 1.18) {
          this.headroom = 0;
          if (this.scale > .7) this.scale = Math.max(.7, +(this.scale - .1).toFixed(1));
          else this.fps = this.fps > 60 ? 60 : 30;
        } else if (mean < budget * 1.08 && ++this.headroom >= 4) {
          // A stable 60 Hz display cannot present a 90 Hz target.
          const next = this.fps === 30 ? 60 : 90;
          if (next <= ceiling && mean < 1100 / next && this.minimumInterval < 1050 / next) this.fps = next;
          else if (this.scale < 1) this.scale = Math.min(1, +(this.scale + .1).toFixed(1));
          this.headroom = 0;
        } else if (mean >= budget * 1.08) this.headroom = 0;
        this.elapsed = this.callbacks = 0;
        this.minimumInterval = Infinity;
      }
    }
    if (!ceiling) return true;
    const interval = 1000 / this.fps;
    if (now + .5 < this.deadline) return false;
    this.deadline += interval;
    if (this.deadline <= now + .5) this.deadline = now + interval;
    return true;
  }
}

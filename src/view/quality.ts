import type { Settings } from '../core/types';

export interface QualityProfile {
  pixelRatioCap: number;
  shadows: boolean;
  shadowMapSize: number;
  /** EffectComposer with selective bloom; false renders straight to the canvas */
  composer: boolean;
  msaaSamples: number;
  /** constant number of torch point lights (never changes at runtime: light count is part of the program key) */
  torchLights: number;
  /** constant number of transient impact lights */
  impactLights: number;
  particleScale: number;
  ambientCount: number;
  bloomStrength: number;
  /** screen-space light shafts from the moon / sun (open-air themes; needs the composer) */
  shafts: boolean;
  /** Maximum number of high-tier WebGPU surface samples, independent of display DPR. */
  contactPixels: number;
}

export function qualityProfile(q: Settings['quality']): QualityProfile {
  switch (q) {
    case 'low':
      return { pixelRatioCap: 1, shadows: false, shadowMapSize: 1024, composer: false, msaaSamples: 0, torchLights: 4, impactLights: 1, particleScale: 0.55, ambientCount: 160, bloomStrength: 0, shafts: false, contactPixels: 0 };
    case 'high':
      // Native-resolution colour and bloom. The half-float scene target is resolved on
      // every post pass; multisampling it also multiplies bandwidth in a crowded fight.
      return { pixelRatioCap: 2, shadows: true, shadowMapSize: 2048, composer: true, msaaSamples: 0, torchLights: 8, impactLights: 2, particleScale: 1, ambientCount: 520, bloomStrength: 0.5, shafts: true, contactPixels: 960 * 540 };
    default:
      return { pixelRatioCap: 1.35, shadows: true, shadowMapSize: 2048, composer: true, msaaSamples: 4, torchLights: 6, impactLights: 2, particleScale: 0.85, ambientCount: 340, bloomStrength: 0.42, shafts: true, contactPixels: 0 };
  }
}

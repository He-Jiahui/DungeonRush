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
}

export function qualityProfile(q: Settings['quality']): QualityProfile {
  switch (q) {
    case 'low':
      return { pixelRatioCap: 1, shadows: false, shadowMapSize: 1024, composer: false, msaaSamples: 0, torchLights: 4, impactLights: 1, particleScale: 0.55, ambientCount: 160, bloomStrength: 0 };
    case 'high':
      return { pixelRatioCap: 2, shadows: true, shadowMapSize: 4096, composer: true, msaaSamples: 4, torchLights: 8, impactLights: 2, particleScale: 1, ambientCount: 520, bloomStrength: 0.72 };
    default:
      return { pixelRatioCap: 1.35, shadows: true, shadowMapSize: 2048, composer: true, msaaSamples: 4, torchLights: 6, impactLights: 2, particleScale: 0.85, ambientCount: 340, bloomStrength: 0.62 };
  }
}

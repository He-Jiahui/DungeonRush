import * as THREE from 'three';
import type { ThemeDef } from '../core/types';
import { mixHex, scaleHex } from './util';

/**
 * The scene's light rig per theme: a hemisphere fill and one shadow-casting key. Enclosed dungeons take their theme
 * colours as they are; open-air themes get a stronger cool key and a paler sky fill.
 */

export interface LightLook {
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  keyColor: number;
  keyIntensity: number;
  /** half extent of the key light's shadow box, metres */
  shadowHalf: number;
  /** camera far plane, metres */
  cameraFar: number;
}

export const SHADOW_HALF = 22;

export function lightLook(t: ThemeDef): LightLook {
  if (t.sky) {
    // moonlit open air: a stronger cool key carries the shapes, a softer sky fill keeps faces out of black
    // the sky fill is a pale moonlit blue (not the theme's deep ambient), so stone in moon shadow stays a readable
    // grey-blue instead of sinking to brown-black; the ground bounce is a neutral cool grey
    return {
      hemiSky: mixHex(t.ambient, 0xb2bdd2, 0.58),
      hemiGround: mixHex(scaleHex(t.floor, 0.32), 0x2c3240, 0.5),
      hemiIntensity: 2.5,
      keyColor: t.key,
      keyIntensity: 2.6,
      shadowHalf: 30,
      cameraFar: 900,
    };
  }
  return { hemiSky: t.ambient, hemiGround: scaleHex(t.floor, 0.5), hemiIntensity: 2.1, keyColor: t.key, keyIntensity: 1.9, shadowHalf: SHADOW_HALF, cameraFar: 220 };
}

export class LightRig {
  look: LightLook | null = null;
  constructor(private readonly hemi: THREE.HemisphereLight, private readonly key: THREE.DirectionalLight) {}

  /** set the lights for a theme; returns the look so the view can size its shadow box and far plane */
  apply(_scene: THREE.Scene, _renderer: THREE.WebGLRenderer, theme: ThemeDef, _keyDir: THREE.Vector3): LightLook {
    const look = lightLook(theme);
    this.look = look;
    this.hemi.color.setHex(look.hemiSky);
    this.hemi.groundColor.setHex(look.hemiGround);
    this.hemi.intensity = look.hemiIntensity;
    this.key.color.setHex(look.keyColor);
    this.key.intensity = look.keyIntensity;
    return look;
  }

  /** drop anything the rig added to the scene for the session */
  clear(_scene: THREE.Scene): void {
    this.look = null;
  }

  dispose(): void {
    this.look = null;
  }
}

// adapted from StarKnightt/golden-line/src/render/{lighting,timeofday}.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from Leonxlnx/unsung-vale/src/engine/{sky,lighting}.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import { track } from './scenes/assets';
import * as THREE from 'three';
import type { ThemeDef } from '../core/types';
import { mixHex, scaleHex } from './util';

/**
 * The scene's light rig per theme: a hemisphere fill, one shadow-casting key and a small procedural environment map
 * (image-based light) built once per session from the theme's own colours.
 *
 * Open-air themes (ThemeDef.sky) are lit as a moonlit night: a cold, fairly strong key carries the shapes and lays
 * long crisp shadows, the sky fill is a darker navy so the warm lamp pools (baked light plus the torch spots) read as
 * amber on blue, and the environment dome (navy zenith, paler horizon, a soft moon lobe, a faint warm band low down
 * where the lamps of the courts are) gives stone, trim and wet paving a cool sheen instead of flat matte paint.
 * Enclosed dungeons keep their theme colours; their environment is a dim dome of fog, ambient and glow colours so wall
 * masses never crush to black, with the floor side tinted by the theme's glow (forge bounce, drowned teal).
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
  /** PCF filter radius of the key's shadow, in shadow-map texels (soft edges) */
  shadowRadius: number;
  /** scene.environmentIntensity for the procedural environment */
  envIntensity: number;
  /** environment dome colours: straight up, at the horizon, below the horizon */
  envZenith: number;
  envHorizon: number;
  envGround: number;
  /** soft lobe toward the key light (moon / sun / forge mouth) and its strength */
  envGlow: number;
  envGlowStrength: number;
  /** a faint band just above the horizon (the lamps of the courts seen from far away) and its strength */
  envBand: number;
  envBandStrength: number;
  /** warm lantern tint: flickering layout lights are pulled toward it (open air only) */
  lampColor: number;
  /** multiplier on lantern (flickering) light, baked and dynamic */
  lampScale: number;
  /** multiplier on the cool steady fill lights, baked and dynamic */
  fillScale: number;
  /** additive light shafts and lamp mist cones (0 = none) */
  shaftStrength: number;
  /** extra floor gloss: 0 = the floor's own roughness, 1 = fully wet */
  wetness: number;
}

export const SHADOW_HALF = 22;

/** linear-light luminance-free warmth measure of a colour: blue over red (higher = cooler) */
export function coolness(hex: number): number {
  const r = ((hex >> 16) & 255) + 1;
  const b = (hex & 255) + 1;
  return b / r;
}

export function lightLook(t: ThemeDef): LightLook {
  if (t.sky) {
    // moonlit open air (the LanternTown family): a cold key, a darker navy fill so lamp pools pop, a navy sky dome
    // for reflections, lanterns pulled toward a rich amber
    const road = t.style === 'steppe' || t.style === 'town' || t.style === 'crag';
    const zenith = t.sky.zenith;
    const horizon = t.sky.horizon;
    return {
      hemiSky: t.style==='steppe'?0x93a8d2:t.style==='crag'?0xb1c2da:mixHex(t.ambient, 0x7f8fbc, 0.4),
      hemiGround: t.style==='steppe'?0x7f5b3c:t.style==='crag'?0xa78365:mixHex(scaleHex(t.floor, 0.2), 0x161c2c, 0.65),
      hemiIntensity: t.style==='steppe'?.92:t.style==='crag'?1.52:t.style==='town'?.46:1.5,
      keyColor: road ? t.key : mixHex(t.key, 0x8eaaff, 0.18),
      keyIntensity: t.style==='steppe'?5:t.style==='crag'?18.103:t.style==='town'?.48:3.1,
      shadowHalf: 30,
      cameraFar: 900,
      shadowRadius: t.style==='steppe'?1.6:2.5,
      envIntensity: 0.5,
      envZenith: mixHex(zenith, 0x3a4c80, 0.5),
      envHorizon: mixHex(horizon, 0x7487bd, 0.3),
      envGround: mixHex(scaleHex(t.floor, 0.18), 0x121828, 0.6),
      envGlow: t.sky.orb ?? t.key,
      envGlowStrength: 2.2,
      envBand: 0xffb066,
      envBandStrength: 0.18,
      lampColor: 0xffb466,
      lampScale: 3.0,
      fillScale: 0.55,
      shaftStrength: 1,
      wetness: t.style==='town'?.86:t.style==='steppe'?.06:.35,
    };
  }
  // enclosed: the theme's own colours; the dome is dim, the floor side carries the glow colour as bounce
  const wet = t.particles === 'drips';
  return {
    hemiSky: t.ambient,
    hemiGround: scaleHex(t.floor, 0.5),
    hemiIntensity: 2.0,
    keyColor: t.key,
    keyIntensity: 1.9,
    shadowHalf: SHADOW_HALF,
    cameraFar: 220,
    shadowRadius: 2,
    envIntensity: wet ? 0.95 : 0.7,
    envZenith: mixHex(scaleHex(t.fog, 2.2), t.ambient, 0.5),
    envHorizon: mixHex(scaleHex(t.ambient, 1.6), t.glow, 0.12),
    envGround: mixHex(scaleHex(t.floor, 1.4), t.glow, wet ? 0.22 : 0.2),
    envGlow: mixHex(t.key, t.glow, 0.4),
    envGlowStrength: 0.6,
    envBand: t.glow,
    envBandStrength: wet ? 0.1 : 0.16,
    lampColor: mixHex(t.glow, 0xffd8a0, 0.35),
    lampScale: wet ? .35 : .72,
    fillScale: 1,
    shaftStrength: 0,
    wetness: wet ? 0.55 : 0,
  };
}

/** the environment dome: direction -> colour, linear light (rendered once into a PMREM) */
const EnvShader = {
  vertexShader: /* glsl */ `
    varying vec3 vDir;
    void main() {
      vDir = normalize(position);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }`,
  fragmentShader: /* glsl */ `
    uniform vec3 uZenith; uniform vec3 uHorizon; uniform vec3 uGround; uniform vec3 uGlow; uniform vec3 uBand;
    uniform vec3 uKey; uniform float uGlowK; uniform float uBandK;
    varying vec3 vDir;
    void main() {
      vec3 d = normalize(vDir);
      float y = d.y;
      vec3 sky = mix(uHorizon, uZenith, pow(clamp(y, 0.0, 1.0), 0.55));
      vec3 c = y >= 0.0 ? sky : mix(uHorizon * 0.6 + uGround * 0.4, uGround, clamp(-y * 3.0, 0.0, 1.0));
      float m = max(dot(d, uKey), 0.0);
      c += uGlow * uGlowK * (pow(m, 48.0) * 1.6 + pow(m, 6.0) * 0.22);
      c += uBand * uBandK * exp(-abs(y - 0.04) * 14.0);
      gl_FragColor = vec4(c, 1.0);
    }`,
};

/** render the theme's dome once into a prefiltered environment map */
export function buildEnvironment(renderer: THREE.WebGLRenderer, look: LightLook, keyDir: THREE.Vector3): THREE.WebGLRenderTarget {
  const col = (hex: number): THREE.Color => new THREE.Color(hex);
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uZenith: { value: col(look.envZenith) },
      uHorizon: { value: col(look.envHorizon) },
      uGround: { value: col(look.envGround) },
      uGlow: { value: col(look.envGlow) },
      uBand: { value: col(look.envBand) },
      uKey: { value: keyDir.clone().normalize() },
      uGlowK: { value: look.envGlowStrength },
      uBandK: { value: look.envBandStrength },
    },
    vertexShader: EnvShader.vertexShader,
    fragmentShader: EnvShader.fragmentShader,
    side: THREE.BackSide,
    depthWrite: false,
  });
  const geo = new THREE.SphereGeometry(40, 48, 24);
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(geo, mat));
  const pm = new THREE.PMREMGenerator(renderer);
  try {
    return pm.fromScene(scene, 0.03, 0.1, 100);
  } finally {
    pm.dispose();
    geo.dispose();
    mat.dispose();
  }
}

export class LightRig {
  look: LightLook | null = null;
  private env: THREE.WebGLRenderTarget | null = null;
  private fieldProbe: THREE.Texture | null = null;
  private panorama: THREE.Texture | null = null;
  private readonly keyDir = new THREE.Vector3(0, 1, 0);
  constructor(private readonly hemi: THREE.HemisphereLight, private readonly key: THREE.DirectionalLight) {}

  /** set the lights for a theme; returns the look so the view can size its shadow box and far plane */
  apply(scene: THREE.Scene, renderer: THREE.WebGLRenderer | null, theme: ThemeDef, keyDir: THREE.Vector3, nativeLighting = false): LightLook {
    const look = lightLook(theme);
    this.look = look;
    this.hemi.color.setHex(look.hemiSky);
    this.hemi.groundColor.setHex(look.hemiGround);
    this.hemi.intensity = look.hemiIntensity;
    this.key.color.setHex(look.keyColor);
    this.key.intensity = look.keyIntensity;
    this.key.shadow.radius = look.shadowRadius;
    this.keyDir.copy(keyDir);
    // A nested content scene is lit by the outer renderer's environment.
    if (nativeLighting || !renderer) return look;
    const name=theme.style==='steppe'?'golden':theme.style==='crag'?'vale':theme.style==='town'||theme.style==='citadel'?'lantern':null;
    this.bindEnv(scene, renderer, look);
    if (name && typeof Image !== 'undefined') {
      const makeTexture = () => {
        const tex = new THREE.Texture();
        tex.mapping = THREE.EquirectangularReflectionMapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      };
      const sky = this.panorama = makeTexture();
      // Golden Line lights surfaces with its separate, disk-free ground/sky dome. The visible sun is the key.
      const probe = name === 'golden' ? (this.fieldProbe = makeTexture()) : sky;
      const decode = async (tex: THREE.Texture, file: string) => {
        const img = new Image(); img.src = `./scenes/${file}.webp`; await img.decode();
        if (this.panorama === sky) { tex.image = img; tex.needsUpdate = true; }
      };
      const images = [decode(sky, `${name}-sky`)];
      if (probe !== sky) images.push(decode(probe, 'golden-ibl'));
      void track(Promise.all(images).then(() => {
        if (this.panorama !== sky) return;
        this.dropEnv(scene);
        scene.background = sky; scene.environment = probe;
        scene.backgroundRotation.y = scene.environmentRotation.y = name === 'vale' ? Math.PI / 2 : 0;
        scene.backgroundIntensity = name === 'lantern' ? 1 : 8;
        scene.environmentIntensity = name === 'lantern' ? .65 : name === 'golden' ? 4.4 : 8;
      })).catch(err => console.error('Sky bake', name, err));
    }
    return look;
  }

  /** the environment map is rendered content: a restored WebGL context has lost it, so render it again */
  restore(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
    if (this.look && !this.panorama?.image) this.bindEnv(scene, renderer, this.look);
  }

  private bindEnv(scene: THREE.Scene, renderer: THREE.WebGLRenderer, look: LightLook): void {
    this.dropEnv(scene);
    scene.environmentIntensity = look.envIntensity;
    try {
      this.env = buildEnvironment(renderer, look, this.keyDir);
      scene.environment = this.env.texture;
    } catch (err) {
      // no environment is a look downgrade, never a reason to fail a session
      console.warn('[view] environment map', err);
      this.env = null;
    }
  }

  private dropEnv(scene: THREE.Scene | null): void {
    if (this.env) {
      if (scene && scene.environment === this.env.texture) scene.environment = null;
      this.env.dispose();
      this.env = null;
    }
  }

  /** drop anything the rig added to the scene for the session */
  clear(scene: THREE.Scene): void {
    this.dropEnv(scene);
    if (this.fieldProbe) {
      if (scene.environment === this.fieldProbe) scene.environment = null;
      this.fieldProbe.dispose(); this.fieldProbe = null;
    }
    if(this.panorama){if(scene.background===this.panorama)scene.background=null;if(scene.environment===this.panorama)scene.environment=null;this.panorama.dispose();this.panorama=null;}
    scene.backgroundRotation.y=scene.environmentRotation.y=0;scene.backgroundIntensity=1;
    scene.environmentIntensity = 1;
    this.look = null;
  }

  dispose(): void {
    this.dropEnv(null);
    this.fieldProbe?.dispose(); this.fieldProbe = null;
    this.panorama?.dispose(); this.panorama = null;
    this.look = null;
  }
}

import * as THREE from 'three';
import {src_art_locomotion as locomotion} from '../objects/gameplayResources';
import { BB, FB, HB, SB, SWARM_MEMBERS, type RigTemplate } from './rig';

/** action pose channels (radians unless noted) */
export const CH = {
  twist: 0, lean: 1, crouch: 2, lunge: 3, armRP: 4, armRR: 5, elbowR: 6, armLP: 7, armLR: 8, elbowL: 9,
  head: 10, spin: 11, raise: 12, pulse: 13, recoil: 14, jaw: 15, kickHip: 16, kickKnee: 17,
} as const;
export const CH_COUNT = 18;
type Pose = Partial<Record<keyof typeof CH, number>>;

export interface Clip {
  /** The cast resolves when the strike pose is reached. The following swing interval is its follow-through. */
  contactOnRelease?: boolean;
  /** anticipation pose reached at the end of the wind-up */
  A: Pose;
  /** strike pose reached at the end of the release swing */
  S: Pose;
  /** release swing duration (s) */
  swing: number;
}

const TAU = Math.PI * 2;
export const CLIPS: Record<string, Clip> = {
  blade_cut: {
    contactOnRelease: true,
    A: { twist: 0.93, armRP: 1.65, armRR: 1.05, elbowR: 0.9, armLP: 0.55, crouch: 0.26 },
    S: { twist: -0.98, armRP: 1.28, armRR: -0.48, elbowR: 0.08, armLR: 0.7, crouch: 0.45, kickHip: 0.42, lean: 0.32, lunge: 0.22 },
    swing: 0.12,
  },
  blade_return: {
    contactOnRelease: true,
    A: { twist: -0.82, armLP: 1.25, armLR: 0.9, elbowL: 1.0, armRP: 0.85, crouch: 0.32 },
    S: { twist: 0.98, armLP: 1.7, armLR: -0.4, elbowL: 0.1, armRR: 0.68, kickHip: 0.74, kickKnee: 0.22, crouch: 0.38, lean: 0.38, lunge: 0.24 },
    swing: 0.14,
  },
  blade_finisher: {
    contactOnRelease: true,
    A: { twist: 0.8, armRR: 0.3, armLR: 0.45, elbowR: 1.1, elbowL: 0.9, crouch: 0.6 },
    S: { twist: -0.86, armRP: 1.65, armLP: 0.64, armLR: 0.68, armRR: 0.72, kickHip: -0.52, kickKnee: 0.85, crouch: 0.3, lean: 0.56 },
    swing: 0.25,
  },
  blade_heel: {
    contactOnRelease: true,
    A: { kickHip: 0.95, kickKnee: 1.65, twist: -0.5, crouch: 0.26, armRP: 0.7, elbowR: 1.1 },
    S: { kickHip: 2.14, kickKnee: 0.04, twist: 0.35, lean: -0.57, armRR: 0.58, armLP: 1.62, elbowL: 0.9, lunge: 0.16 },
    swing: 0.13,
  },
  swing_r: {
    contactOnRelease: true,
    A: { twist: 0.75, armRP: 1.35, armRR: 0.95, elbowR: 0.7, lean: -0.1, crouch: 0.2, jaw: 0.6 },
    S: { twist: -0.85, armRP: 1.0, armRR: -0.25, elbowR: 0.1, lean: 0.35, lunge: 0.32, crouch: 0.3, armLP: 0.3 },
    swing: 0.12,
  },
  swing_l: {
    contactOnRelease: true,
    A: { twist: -0.75, armLP: 1.35, armLR: 0.95, elbowL: 0.7, armRP: 0.9, armRR: 0.6, lean: -0.1, crouch: 0.2, jaw: 0.6 },
    S: { twist: 0.85, armLP: 1.0, armLR: -0.25, elbowL: 0.1, armRP: 0.4, lean: 0.35, lunge: 0.32, crouch: 0.3 },
    swing: 0.12,
  },
  overhead: {
    contactOnRelease: true,
    A: { armRP: 2.85, armLP: 2.6, elbowR: 0.8, elbowL: 0.8, lean: -0.35, crouch: 0.05, raise: 0.6, jaw: 0.8 },
    S: { armRP: 0.55, armLP: 0.6, elbowR: 0.1, lean: 0.6, crouch: 0.45, lunge: 0.4, pulse: 0.04 },
    swing: 0.15,
  },
  thrust: {
    contactOnRelease: true,
    A: { twist: 0.5, armRP: 0.4, elbowR: 1.7, lean: -0.12, crouch: 0.25, jaw: 0.4 },
    S: { twist: -0.35, armRP: 1.55, elbowR: 0.0, lean: 0.3, lunge: 0.6 },
    swing: 0.1,
  },
  spin: {
    A: { twist: 1.0, crouch: 0.35, armRR: 1.3, armLR: 1.3, armRP: 0.4 },
    S: { spin: TAU, armRR: 1.4, armLR: 1.4, crouch: 0.3, armRP: 0.3 },
    swing: 0.28,
  },
  cast_fwd: {
    A: { armRP: 0.9, elbowR: 1.3, armLP: 0.9, elbowL: 1.3, lean: -0.15, pulse: 0.05, raise: 0.3 },
    S: { armRP: 1.55, elbowR: 0.0, armLP: 1.5, elbowL: 0.05, lean: 0.2, lunge: 0.12, pulse: -0.03 },
    swing: 0.12,
  },
  cast_up: {
    A: { armRP: 0.5, armLP: 0.5, elbowR: 0.6, elbowL: 0.6, crouch: 0.25, head: 0.2, pulse: 0.05 },
    S: { armRP: 2.9, armLP: 2.9, armRR: 0.3, armLR: 0.3, head: -0.4, lean: -0.2, raise: 0.6, pulse: 0.06 },
    swing: 0.16,
  },
  slam: {
    contactOnRelease: true,
    A: { armRP: 2.9, armLP: 2.9, lean: -0.4, crouch: -0.05, raise: 1, jaw: 0.9 },
    S: { armRP: 0.3, armLP: 0.3, lean: 0.75, crouch: 0.6, pulse: 0.1, lunge: 0.2 },
    swing: 0.14,
  },
  shield_bash: {
    contactOnRelease: true,
    A: { armLP: 0.7, armLR: 0.4, twist: -0.5, crouch: 0.3, jaw: 0.4 },
    S: { armLP: 1.5, armLR: 0.0, twist: 0.4, lunge: 0.7, lean: 0.3 },
    swing: 0.1,
  },
  roar: {
    A: { lean: 0.3, crouch: 0.3, armRR: 0.3, armLR: 0.3, head: 0.4 },
    S: { lean: -0.45, head: -0.6, armRR: 1.2, armLR: 1.2, armRP: 0.6, armLP: 0.6, raise: 1, pulse: 0.08, jaw: 1 },
    swing: 0.2,
  },
  shoot: {
    contactOnRelease: true,
    A: { armLP: 1.55, armRP: 1.5, elbowR: 2.0, twist: 0.5, jaw: 0.3 },
    S: { armLP: 1.55, armRP: 1.3, elbowR: 0.3, twist: 0.4, recoil: 0.15 },
    swing: 0.08,
  },
  channel: {
    A: { armRP: 1.0, armLP: 1.0, elbowR: 0.6, elbowL: 0.6, pulse: 0.03 },
    S: { armRP: 1.35, armLP: 1.35, elbowR: 0.4, elbowL: 0.4, lean: 0.1, raise: 0.3 },
    swing: 0.15,
  },
  // ── weapon-specific variants (picked by ActorView.clipFor for the later classes' weapons) ──
  /** off-hand stab: paired blades alternate thrusts */
  thrust_l: {
    A: { twist: -0.5, armLP: 0.4, elbowL: 1.7, lean: -0.12, crouch: 0.25, jaw: 0.4 },
    S: { twist: 0.35, armLP: 1.55, elbowL: 0.0, lean: 0.3, lunge: 0.6 },
    swing: 0.1,
  },
  /** both blades driven in together, low and committed */
  twin_thrust: {
    A: { armRP: 0.5, armLP: 0.5, elbowR: 1.9, elbowL: 1.9, armRR: 0.25, armLR: 0.25, lean: -0.2, crouch: 0.38, jaw: 0.5 },
    S: { armRP: 1.5, armLP: 1.5, elbowR: 0.1, elbowL: 0.1, armRR: -0.18, armLR: -0.18, lean: 0.5, lunge: 0.8, crouch: 0.32 },
    swing: 0.1,
  },
  /** overarm throw (hammers, smoke pots) */
  throw: {
    A: { armRP: 2.7, elbowR: 1.2, twist: 0.7, lean: -0.22, armLP: 0.9, crouch: 0.15, jaw: 0.4 },
    S: { armRP: 1.1, elbowR: 0.1, twist: -0.6, lean: 0.38, lunge: 0.3, armLP: 0.3, crouch: 0.25 },
    swing: 0.12,
  },
  /** wand caster: draw the glyph beside the head, then point the wand down the line */
  wand_fwd: {
    A: { armRP: 2.1, elbowR: 1.5, armRR: 0.15, armLP: 0.75, elbowL: 1.2, twist: 0.3, lean: -0.1, raise: 0.2 },
    S: { armRP: 1.6, elbowR: 0.0, armLP: 0.45, elbowL: 1.0, twist: -0.2, lean: 0.15, lunge: 0.1 },
    swing: 0.1,
  },
  /** wand raised to the sky (ground runes, falling stars) */
  wand_up: {
    A: { armRP: 1.2, elbowR: 0.9, armLP: 0.7, elbowL: 0.9, crouch: 0.15, head: 0.1, pulse: 0.04 },
    S: { armRP: 3.0, elbowR: 0.1, armRR: 0.15, armLP: 1.0, elbowL: 0.6, head: -0.35, lean: -0.15, raise: 0.5, pulse: 0.05 },
    swing: 0.16,
  },
  /** a bow raised high and drawn for a volley loosed into the sky */
  shoot_up: {
    A: { armLP: 2.55, armRP: 2.3, elbowR: 2.1, twist: 0.45, lean: -0.3, head: -0.45, jaw: 0.3 },
    S: { armLP: 2.55, armRP: 2.1, elbowR: 0.4, twist: 0.35, lean: -0.25, head: -0.4, recoil: 0.12 },
    swing: 0.1,
  },
  /** crook held up, open palm pushed forward */
  // the staff hand stays low with the forearm near upright, so the crook (and the censer hung from it) stays up beside
  // the head instead of tipping back over the shoulder; the off hand does the pushing
  bless_fwd: {
    A: { armRP: -0.25, elbowR: 0.45, armRR: 0.1, armLP: 1.1, elbowL: 1.2, lean: -0.1, raise: 0.25 },
    S: { armRP: -0.35, elbowR: 0.6, armRR: 0.12, armLP: 1.6, elbowL: 0.05, lean: 0.12, lunge: 0.08 },
    swing: 0.12,
  },
  /** censer channel: crook kept upright at the side, the free hand held out over the target */
  censer_hold: {
    A: { armRP: -0.2, elbowR: 0.4, armRR: 0.1, armLP: 0.9, elbowL: 0.9, pulse: 0.03 },
    S: { armRP: -0.3, elbowR: 0.55, armRR: 0.12, armLP: 1.35, elbowL: 0.35, lean: 0.08, raise: 0.3 },
    swing: 0.15,
  },
  /** censer invocation: crook upright, the free hand raised to the sky */
  censer_up: {
    A: { armRP: -0.2, elbowR: 0.4, armRR: 0.1, armLP: 0.6, elbowL: 0.7, crouch: 0.2, head: 0.2, pulse: 0.05 },
    S: { armRP: -0.3, elbowR: 0.5, armRR: 0.12, armLP: 2.8, armLR: 0.3, head: -0.4, lean: -0.15, raise: 0.6, pulse: 0.06 },
    swing: 0.16,
  },
};

/** resting arm channels per weapon, held while no action plays (only the later classes' weapons carry one) */
export const STANCES: Record<string, Pose> = {
  // shield carried across the body, hammer low
  shield_hammer: { armLP: 0.75, elbowL: 1.0, armLR: -0.12 },
  // blades held low and out, ready
  shortswords: { armRR: 0.32, armLR: 0.32, elbowR: 0.55, elbowL: 0.55, armRP: 0.25, armLP: 0.25 },
  // wand hand up at the waist
  tome: { armRP: 0.4, elbowR: 0.9 },
  wand: { armRP: 0.4, elbowR: 0.9 },
};

const KEYS = Object.keys(CH) as (keyof typeof CH)[];
/** pose as a dense channel array (cached per clip) */
const dense = new Map<Pose, Float32Array>();
export function poseArray(p: Pose): Float32Array {
  let d = dense.get(p);
  if (!d) {
    d = new Float32Array(CH_COUNT);
    for (const k of KEYS) d[CH[k]] = p[k] ?? 0;
    dense.set(p, d);
  }
  return d;
}

export interface PoseIn {
  t: number;
  gait: number;
  /** locomotion amplitude 0..1 */
  amp: number;
  /** local velocity direction (unit-ish): fwd > 0 forward, side > 0 toward local +X (left) */
  fwd: number;
  side: number;
  ch: Float32Array;
  /** 0..1, and the push direction in local space */
  flinch: number;
  flinchX: number;
  flinchZ: number;
  slump: number;
  collapse: number;
  downed: number;
  /** 0..1 wind-up / channel intensity (drives orbit speed etc.) */
  charge: number;
  chargeTime?: number;
  stepSeconds?: number;
  swarmYaw?: number[];
  armed: boolean;
  bladeRun?: number;
}

function resetBones(bones: THREE.Bone[], tpl: RigTemplate): void {
  for (let i = 0; i < bones.length; i++) {
    const b = bones[i];
    if (tpl.bones[i].name.startsWith('cloth.')) continue;
    b.position.copy(tpl.bones[i].local);
    b.rotation.set(0, 0, 0);
    b.scale.set(1, 1, 1);
  }
}

const strideBones = [HB.thR,HB.knR,HB.thL,HB.knL];
const strideA = new THREE.Quaternion(), strideB = new THREE.Quaternion();
function captureStride(bones: THREE.Bone[], P: PoseIn) {
  const strike = Math.min(1, Math.abs(P.ch[CH.kickHip]) + Math.abs(P.ch[CH.kickKnee]));
  const amount = P.amp * Math.abs(P.fwd) * (1 - P.collapse) * (1 - P.downed) * (1 - strike);
  if (amount < .02) return;
  const frames = P.amp > .72 ? locomotion.run : locomotion.walk;
  const phase = ((P.gait / TAU * Math.sign(P.fwd)) % 1 + 1) % 1 * frames.length;
  const start = Math.floor(phase), next = (start + 1) % frames.length;
  for (const [i,bone] of strideBones.entries()) {
    strideA.fromArray(frames[start],i*4).normalize();
    strideB.fromArray(frames[next],i*4).normalize();
    bones[bone].quaternion.slerp(strideA.slerp(strideB,phase-start),Math.min(.9,amount));
  }
}

function humanoid(bones: THREE.Bone[], tpl: RigTemplate, P: PoseIn, golem: boolean): void {
  const ch = P.ch;
  const s = Math.sin(P.gait);
  const c = Math.cos(P.gait);
  const a = P.amp;
  const legK = golem ? 0.45 : 0.7;
  const armsBusy = Math.min(1, Math.abs(ch[CH.armRP]) + Math.abs(ch[CH.armLP]) + Math.abs(ch[CH.armRR]) * 0.5);
  const breathe = Math.sin(P.t * 1.7) * (1 - a);
  const hips = bones[HB.hips];
  const legLen = tpl.bones[HB.hips].local.y;
  const crouch = ch[CH.crouch] + P.slump * 0.35 + P.downed * 0.4;

  const sideK = Math.max(-1, Math.min(1, P.side));
  const fwdK = Math.max(-1, Math.min(1, P.fwd));
  bones[HB.thR].rotation.x = -s * a * legK * Math.abs(fwdK) - crouch * 0.6;
  bones[HB.thL].rotation.x = s * a * legK * Math.abs(fwdK) - crouch * 0.6;
  bones[HB.thR].rotation.z = s * a * 0.35 * sideK;
  bones[HB.thL].rotation.z = -s * a * 0.35 * sideK;
  bones[HB.knR].rotation.x = a * (0.12 + 0.95 * Math.max(0, c)) + crouch * 1.1;
  bones[HB.knL].rotation.x = a * (0.12 + 0.95 * Math.max(0, -c)) + crouch * 1.1;
  if (!golem) captureStride(bones,P);
  bones[HB.thR].rotation.x -= ch[CH.kickHip];
  bones[HB.knR].rotation.x += ch[CH.kickKnee];
  // Soldier's walk/run blend shares one phase, including changes of speed and direction.
  if (P.bladeRun) {
    const run = P.bladeRun * a;
    bones[HB.thR].rotation.x -= s * 0.26 * run;
    bones[HB.thL].rotation.x += s * 0.26 * run;
    hips.rotation.x = 0.14 * run;
    hips.position.y += 0.048 * run * Math.cos(2 * P.gait);
  }
  hips.position.y += a * 0.045 * Math.cos(2 * P.gait) - crouch * 0.2 * legLen;
  hips.rotation.y = s * a * 0.12;
  if (golem) hips.rotation.z = s * a * 0.06;

  const spine = bones[HB.spine];
  const chest = bones[HB.chest];
  spine.rotation.x = ch[CH.lean] * 0.45 + a * 0.12 * fwdK + P.slump * 0.45 - ch[CH.recoil] + P.flinch * P.flinchZ * 0.4;
  spine.rotation.z = -P.flinch * P.flinchX * 0.4 + (golem ? s * a * 0.08 : 0);
  chest.rotation.x = ch[CH.lean] * 0.55;
  chest.rotation.y = ch[CH.twist] - s * a * 0.18;
  const br = 1 + breathe * 0.018;
  chest.scale.set(br, 1 + breathe * 0.01, br);

  const head = bones[HB.head];
  head.rotation.x = ch[CH.head] - ch[CH.lean] * 0.3 + P.slump * 0.5 - P.flinch * P.flinchZ * 0.3;
  head.rotation.y = -ch[CH.twist] * 0.4;

  const swing = a * (golem ? 0.75 : 0.6) * (1 - armsBusy);
  const relax = 1 - P.slump * 0.8;
  const idleElbowR = P.armed ? 0.55 : 0.25;
  bones[HB.shR].rotation.x = -(ch[CH.armRP] * relax) + s * swing + P.downed * 0.4;
  bones[HB.shR].rotation.z = -(0.1 + ch[CH.armRR] * relax) - P.downed * 0.5;
  bones[HB.elR].rotation.x = -(idleElbowR + ch[CH.elbowR]) * relax;
  bones[HB.shL].rotation.x = -(ch[CH.armLP] * relax) - s * swing + P.downed * 0.4;
  bones[HB.shL].rotation.z = 0.1 + ch[CH.armLR] * relax + P.downed * 0.5;
  bones[HB.elL].rotation.x = -(0.25 + ch[CH.elbowL]) * relax;

  const root = bones[HB.root];
  root.position.z += ch[CH.lunge];
  root.rotation.y = ch[CH.spin];
  const pulse = 1 + ch[CH.pulse];
  root.scale.set(pulse, pulse, pulse);

  bones[HB.cape].rotation.x = 0.08 + a * 0.6 * Math.max(0, fwdK) + Math.sin(P.t * 2.1) * 0.05 + P.flinch * 0.2;
}

function beast(bones: THREE.Bone[], P: PoseIn, look: RigTemplate['look']): void {
  const ch = P.ch;
  const a = P.amp;
  const g = P.gait;
  const legs: [number, number, number, number][] = [
    [BB.flU, BB.flL, 0, 1],
    [BB.brU, BB.brL, 0, -1],
    [BB.frU, BB.frL, Math.PI, 1],
    [BB.blU, BB.blL, Math.PI, -1],
  ];
  const crouch = ch[CH.crouch] + P.slump * 0.5 + P.downed * 0.6;
  for (const [u, l, ph, bend] of legs) {
    const s = Math.sin(g + ph);
    bones[u].rotation.x = -s * a * 0.7 - crouch * 0.4 * bend;
    bones[l].rotation.x = bend * (a * (0.15 + 0.8 * Math.max(0, Math.cos(g + ph))) + crouch * 0.8);
  }
  // A rider aims with the upper body. A charging animal braces on both forelegs.
  const mounted = look === 'mounted';
  const hoofLift = mounted ? 0 : look === 'bull' || look === 'ram' ? .085 : .22;
  bones[BB.frU].rotation.x -= ch[CH.armRP] * hoofLift;
  bones[BB.flU].rotation.x -= ch[CH.armLP] * hoofLift;
  const hind = bones[BB.hind];
  hind.position.y += a * 0.04 * Math.cos(2 * g) - crouch * 0.18 + Math.sin(P.t * 1.6) * 0.008;
  hind.rotation.y = Math.sin(g) * 0.08 * a + ch[CH.twist] * 0.5;
  const pitch = mounted ? 0 : THREE.MathUtils.clamp(ch[CH.lean] * .21 - ch[CH.raise] * .13, -.16, .18);
  hind.rotation.x = pitch + P.flinch * P.flinchZ * .18;
  hind.rotation.z = -P.flinch * P.flinchX * 0.3;
  bones[BB.front].rotation.y = ch[CH.twist] * 0.5;
  bones[BB.neck].rotation.x = ch[CH.head] * 0.6 + ch[CH.lean] * 0.3 + P.slump * 0.5;
  bones[BB.neck].rotation.y = Math.sin(P.t * 0.9) * 0.15 * (1 - a);
  bones[BB.head].rotation.x = ch[CH.head] * 0.4 - ch[CH.raise] * 0.3;
  bones[BB.jaw].rotation.x = Math.max(0, ch[CH.jaw]) * 0.7 + P.charge * 0.2;
  const wag = 1 + (1 - a) * 0.5;
  bones[BB.tail0].rotation.y = Math.sin(P.t * 3.2) * 0.3 * wag;
  bones[BB.tail1].rotation.y = Math.sin(P.t * 3.2 - 0.8) * 0.35 * wag;
  bones[BB.tail2].rotation.y = Math.sin(P.t * 3.2 - 1.6) * 0.4 * wag;
  bones[BB.tail0].rotation.x = -0.3 + a * 0.4 - P.slump * 0.6;
  const root = bones[BB.root];
  root.position.z += ch[CH.lunge] * 1.3;
  root.rotation.y = ch[CH.spin];
  const pulse = 1 + ch[CH.pulse];
  root.scale.set(pulse, pulse, pulse);
}

function floater(bones: THREE.Bone[], P: PoseIn): void {
  const ch = P.ch;
  const core = bones[FB.core];
  core.position.y += Math.sin(P.t * 2.0) * 0.08 - ch[CH.crouch] * 0.25 + ch[CH.raise] * 0.25 - P.slump * 0.3;
  core.rotation.x = P.fwd * P.amp * 0.3 + ch[CH.lean] * 0.5 + P.flinch * P.flinchZ * 0.5;
  core.rotation.z = -P.side * P.amp * 0.3 - P.flinch * P.flinchX * 0.5;
  core.rotation.y = ch[CH.twist] * 0.6 + ch[CH.spin];
  const pulse = 1 + ch[CH.pulse] * 2 + P.charge * 0.08 * Math.sin(P.t * 18);
  core.scale.set(pulse, pulse, pulse);
  bones[FB.eye].rotation.x = ch[CH.head] * 0.5;
  const orbit = P.t * 1.2 + (P.chargeTime ?? 0) * 5 + ch[CH.spin];
  for (let i = 0; i < 3; i++) {
    const o = bones[FB.orb0 + i];
    o.rotation.y = orbit + (i * Math.PI * 2) / 3;
    o.rotation.z = Math.sin(P.t * 1.3 + i) * 0.3;
    const sc = 1 + ch[CH.raise] * 0.4;
    o.scale.set(sc, sc, sc);
  }
  for (let i = 0; i < 3; i++) {
    const ta = bones[FB.tent0 + i * 2];
    const tb = bones[FB.tent0 + i * 2 + 1];
    ta.rotation.x = Math.sin(P.t * 2.4 + i * 2.1) * 0.25 - P.amp * 0.5 * P.fwd;
    ta.rotation.z = Math.cos(P.t * 2.0 + i) * 0.2;
    tb.rotation.x = Math.sin(P.t * 2.4 + i * 2.1 - 0.9) * 0.35 - P.amp * 0.3 * P.fwd + ch[CH.raise] * 0.6;
  }
  bones[FB.root].position.z += ch[CH.lunge] * 1.2;
}

function serpent(bones: THREE.Bone[], P: PoseIn): void {
  const ch = P.ch;
  const phase = P.gait * 1.6 + P.t * 0.9;
  const amp = 0.35 + 0.65 * P.amp;
  for (let i = 1; i <= 6; i++) {
    bones[SB.body0 + i].rotation.y = Math.sin(phase - i * 0.9) * (0.1 + 0.045 * i) * amp;
  }
  bones[SB.body0].rotation.y = Math.sin(phase) * 0.08 * amp;
  const n0 = bones[SB.neck0];
  n0.rotation.x = -0.05 + ch[CH.lean] * 0.55 - ch[CH.raise] * 0.4 + P.slump * 0.5 + P.flinch * P.flinchZ * 0.4;
  n0.rotation.y = ch[CH.twist] * 0.5 + Math.sin(P.t * 1.3) * 0.08;
  n0.rotation.z = -P.flinch * P.flinchX * 0.4;
  bones[SB.neck1].rotation.x = ch[CH.lean] * 0.45 + ch[CH.head] * 0.4 - ch[CH.raise] * 0.2 + P.slump * 0.4;
  bones[SB.head].rotation.x = ch[CH.head] * 0.5 - ch[CH.lean] * 0.4;
  bones[SB.jaw].rotation.x = Math.max(0, ch[CH.jaw]) * 0.8 + P.charge * 0.25;
  const root = bones[SB.root];
  root.position.z += ch[CH.lunge] * 1.2;
  root.position.y -= ch[CH.crouch] * 0.1;
  root.rotation.y = ch[CH.spin];
  const pulse = 1 + ch[CH.pulse];
  root.scale.set(pulse, pulse, pulse);
}

function swarm(bones: THREE.Bone[], P: PoseIn, look:RigTemplate['look']): void {
  const ch = P.ch;
  const facing = Math.min(1, P.amp * 1.5 + Math.abs(ch[CH.lunge]));
  const headings = P.swarmYaw ??= [];
  for (let i = 0; i < SWARM_MEMBERS; i++) {
    const m = bones[1 + i * 3];
    const ang = (P.t + (P.chargeTime ?? 0) * 1.5) * (1.6 + 0.3 * i) + (i * Math.PI * 2) / SWARM_MEMBERS;
    const r = 0.55 + 0.15 * Math.sin(P.t * 1.3 + i) - P.charge * 0.2;
    m.position.set(
      Math.sin(ang) * r,
      0.95 + 0.22 * Math.sin(P.t * 2.1 + i * 1.7) - ch[CH.crouch] * 0.4 + ch[CH.raise] * 0.3 - P.slump * 0.5 - P.collapse * 0.85,
      Math.cos(ang) * r + ch[CH.lunge] * (1.4 - i * 0.12),
    );
    const tangent = ang + Math.PI / 2;
    const goal = Math.atan2((1-facing)*Math.sin(tangent), facing+(1-facing)*Math.cos(tangent));
    const previous = headings[i] ?? goal;
    const difference = Math.atan2(Math.sin(goal-previous),Math.cos(goal-previous));
    const step = (P.stepSeconds ?? 1/60) * 12;
    m.rotation.y = headings[i] = previous + THREE.MathUtils.clamp(difference,-step,step);
    if (look==='leech') {
      m.position.y=.075+.022*Math.sin(P.t*7+i);
      m.rotation.y=ang+Math.PI/2;
      m.scale.z=1+.17*Math.sin(P.t*7+i);
      continue;
    }
    if(look==='shrike'){ m.position.x=0;m.position.z=ch[CH.lunge]*.55;m.rotation.y=0; }
    const flap = Math.sin(P.t * 30 + i * 1.9) * 0.7 * (1 - P.collapse);
    bones[2 + i * 3].rotation.z = flap;
    bones[3 + i * 3].rotation.z = -flap;
  }
  bones[0].rotation.y = ch[CH.spin];
}

/** pose the actor's bones from the procedural state */
export function animate(bones: THREE.Bone[], tpl: RigTemplate, P: PoseIn): void {
  resetBones(bones, tpl);
  switch (tpl.archetype) {
    case 'beast':
      beast(bones,P,tpl.look);
      if(tpl.look==='bull') bones[BB.neck].rotation.x+=.37*P.charge+.14*P.amp;
      if(tpl.look==='mounted') {
        const r=17;
        for(const side of [HB.thL,HB.thR]) {bones[r+side].rotation.x=-.84;bones[r+side].rotation.z=side===HB.thL?.43:-.43;}
        bones[r+HB.knL].rotation.x=bones[r+HB.knR].rotation.x=1.22;
        bones[r+HB.chest].rotation.y=P.ch[CH.twist]*.7;
        bones[r+HB.shL].rotation.x=-.82-P.charge*.57;
        bones[r+HB.shR].rotation.x=-.6-P.charge*.49;
        bones[r+HB.elR].rotation.x=-.75-P.charge*.66;
      }
      break;
    case 'floater': floater(bones, P); break;
    case 'serpent': serpent(bones, P); break;
    case 'swarm': swarm(bones, P,tpl.look); break;
    case 'golem': humanoid(bones, tpl, P, true); break;
    default: humanoid(bones, tpl, P, false);
  }
}

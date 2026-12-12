import * as THREE from 'three';
import { getStatus, hasStatusDef } from '../core/registry';
import type { ActionState, ReplicatedEntity, School, Settings, WorldView } from '../core/types';
import type { SigBeat, SigForm, SigTint } from '../data/sigForms';
import type { ActorManager, ActorView } from './actors';
import { GlyphLayer } from './billboards';
import type { AbilityLook } from './looks';
import { DANGER_RIM, HEAL_COLOR, SCHOOL_COLOR } from './palette';
import { playerSignature, signatureTint } from './signatureLayer';

// The inner mark tells what is being cast. The outer stroke describes how it travels.
// All paths are original, in a 64-unit cell. The dark backing follows the strokes
// themselves so the mark reads against both torchlight and a black cloak.
const ink = {
  physical: 'M22 44L38 20 41 19 40 26 27 47Z M19 36L31 44',
  fire: 'M29 47Q16 42 24 31Q25 36 29 35Q27 27 36 16Q33 27 40 33Q47 43 34 47 M30 42L34 35',
  frost: 'M32 16V48 M18 24L46 40 M18 40L46 24 M28 19L32 23 36 19 M28 45L32 41 36 45',
  storm: 'M35 15L20 35H30L27 49 45 28H34Z',
  shadow: 'M38 18C16 15 15 45 34 47Q42 47 46 40C28 43 24 29 38 18Z',
  holy: 'M32 15L36 27 46 32 36 36 32 49 28 37 17 32 28 27Z',
  nature: 'M19 44Q17 21 45 19Q45 44 24 44 M24 40L38 27',
  arcane: 'M32 16L46 31 32 48 18 31Z M24 31L32 23 39 31 32 39Z',
  heal: 'M27 19H37V27H45V37H37V45H27V37H19V27H27Z',
  shield: 'M19 22L32 17 45 22V32Q43 42 32 48Q21 42 19 32Z',
  cleanse: 'M19 38Q26 44 35 31L43 21 M19 30Q22 32 26 29 M35 42L43 38',
  interrupt: 'M19 24L30 28 26 35 16 32 M38 29L48 32 44 39 33 36 M34 18L31 24',
  buff: 'M18 39L32 25 46 39 M24 43L32 35 40 43',
  debuff: 'M18 24L32 39 46 24 M24 38L32 46 40 38',
} satisfies Record<School | Exclude<SigTint,'class'|'role'> | 'buff' | 'debuff', string>;
type Ink = keyof typeof ink;
const carrier = {
  point: 'M10 26L7 32 10 38 M49 17L54 12 M50 45L55 50',
  shot: 'M10 35L7 43 M15 40L9 51 M46 17L54 9 M46 9H54V17',
  field: 'M7 36Q8 43 14 46 M50 46Q56 42 57 36 M17 50Q32 57 47 50',
  fall: 'M22 7L19 14 M32 5V13 M42 7L45 14 M13 42L9 49H17 M51 42L55 49H47',
  guard: 'M11 20V35Q12 47 23 52 M53 20V35Q52 47 41 52',
  sweep: 'M8 42Q14 53 30 53 M38 52Q49 49 56 34L50 37',
  hostile: 'M6 17H19L11 24 M58 17H45L53 24 M13 47L21 54 M51 47L43 54',
};
type Carrier = keyof typeof carrier;
const delivery: Partial<Record<SigForm, Carrier>> = {
  dart:'shot', bolt:'shot', lance:'shot', volley:'shot', chain:'shot', thrust:'shot', lunge:'shot', wave:'shot',
  seal:'field', field:'field', wall:'field', trap:'field', post:'field', bloom:'field', nova:'field',
  skyfall:'fall', leap:'fall', slam:'fall', rise:'fall', ward:'guard', stance:'guard', rally:'guard',
  mend:'guard', wash:'guard', bind:'guard', arc:'sweep', spin:'sweep', roll:'sweep',
};
const beatTime: Record<SigBeat, number> = { tick:.10, snap:.14, sweep:.21, swell:.24, drop:.25, pulse:.23, hold:.27 };
const colors = new THREE.Color(), hand = new THREE.Vector3(), up = new THREE.Vector3(), right = new THREE.Vector3();
const toCamera = new THREE.Vector3();
const shapes = Object.keys(ink) as Ink[], frames = Object.keys(carrier) as Carrier[];
// Each shape has a second, wider mask in the same atlas for its keyline.
const variants = ['', ' M7 9L10 13', ' M7 9L10 13 M13 7L16 11'];
const darkOffset = shapes.length + frames.length*variants.length;
function markTexture() {
  const canvas = document.createElement('canvas'), size = 72;
  canvas.width = canvas.height = size*9;
  const ctx = canvas.getContext('2d')!;
  const paths = [...Object.values(ink), ...Object.values(carrier).flatMap(path=>variants.map(ticks=>path+ticks))];
  paths.forEach((path, index) => {
    const shape = new Path2D(path);
    for (const [tile,width] of [[index,3.3],[darkOffset+index,6.7]]) {
      ctx.save(); ctx.translate((tile%9)*size, Math.floor(tile/9)*size); ctx.scale(size/64,size/64);
      ctx.lineJoin = ctx.lineCap = 'round'; ctx.lineWidth = width; ctx.strokeStyle = '#fff'; ctx.stroke(shape);
      ctx.restore();
    }
  });
  return new THREE.CanvasTexture(canvas);
}
const fallbackFrame = { chain:'sweep', thrust:'shot', crush:'fall', projectile:'shot', channel:'point',
  summon:'field', support:'guard', field:'field', technique:'point' } satisfies Record<AbilityLook['timeline']['form'],Carrier>;
/** One depth-tested batch. ActorView supplies the animated casting socket and
 * actual simulation phase; the sampled scene depth still hides marks behind walls. */
export class CombatMarks {
  private readonly layer: GlyphLayer;
  private readonly silhouette = new THREE.Color(0x20232b);
  constructor(root: THREE.Object3D) {
    this.layer = new GlyphLayer(64,markTexture());
    this.layer.mesh.name = 'combat-identities';
    this.layer.mesh.material.depthTest = true;
    root.add(this.layer.mesh);
  }
  update(actors: ActorManager, world: WorldView, player: ReplicatedEntity, camera: THREE.PerspectiveCamera, settings: Settings) {
    this.layer.begin();
    up.setFromMatrixColumn(camera.matrixWorld,1);
    right.setFromMatrixColumn(camera.matrixWorld,0);
    toCamera.setFromMatrixColumn(camera.matrixWorld,2);
    // Guarantee the controlled caster a slot even with a crowded LAN snapshot.
    const own = actors.get(player.id);
    if (own?.group.visible && own.cameraFade >= .6 && player.alive) this.actor(own,player,world.renderAction?.(player.id) ?? player.action,true,settings);
    for (const actor of actors.views.values()) {
      if (actor === own || !actor.group.visible || actor.cameraFade < .6) continue;
      const e = world.getEntity(actor.id);
      if (!e?.alive || (actor.x-player.pos.x)**2 + (actor.z-player.pos.z)**2 > 16**2) continue;
      if (e.team === 'party' || e.id === player.targetId || (e.inCombat && (e.tier === 'boss' || e.tier === 'miniboss')))
        this.actor(actor,e,world.renderAction?.(e.id) ?? e.action,false,settings);
    }
    this.layer.end();
  }
  private cast(actor: ActorView, e: ReplicatedEntity, a: ActionState | null, own: boolean, settings: Settings) {
    const look = a ? actor.castLook : actor.releaseMark;
    if (!look) return;
    const hostile = e.team === 'hostile';
    const sig = hostile ? undefined : playerSignature(look.id);
    const healing = sig?.tint === 'heal' || look.heal;
    const recovery = !a || a.phase === 'recovery';
    // Enemy releases already have a contact cue. Broken copper corners belong
    // only to an actual hostile windup or channel.
    if (hostile && (recovery || !(a.telegraph || look.interruptible || a.duration >= .45))) return;
    if (!hostile && !own && !healing && sig?.tint !== 'shield' && (settings.fxDensity === 'essential' || sig?.loudness === 0)) return;
    const phase = a ? Math.min(1,a.t/Math.max(.001,a.duration)) : 1;
    const fade = recovery ? Math.max(0,1-(a?.t ?? actor.releaseAge)/beatTime[sig?.beat ?? 'snap']) : 1;
    if (!fade) return;
    const kind = sig?.tint ?? (healing ? 'heal' : look.school);
    const tile = shapes.indexOf(kind === 'class' || kind === 'role' ? look.school : kind);
    const frame = hostile ? 'hostile' : sig ? delivery[sig.form] ?? 'point' : fallbackFrame[look.timeline.form];
    const tint = sig ? signatureTint(sig,e.role ?? 'dps') : healing ? HEAL_COLOR : SCHOOL_COLOR[look.school];
    const size = (own ? .78 : .66) * (settings.reduceMotion || a?.phase === 'channel' ? 1 : recovery ? 1.12-.12*fade : .69+.31*phase);
    actor.castPoint(hand);
    const side = (hand.x-actor.x)*right.x + (hand.z-actor.z)*right.z;
    const clearance = Math.max(.14, Math.min(1.15,e.radius+.34)-Math.abs(side));
    hand.addScaledVector(right,(side < 0 ? -1 : 1)*clearance).addScaledVector(up,.28);
    const opacity = (own ? .98 : .87) * (settings.reduceFlash ? .8 : 1) * fade;
    const border = shapes.length + frames.indexOf(frame)*variants.length + (sig?.variant ?? 1)-1;
    this.stroke(border,size,hostile ? DANGER_RIM : sig?.trim ?? tint,opacity);
    this.stroke(tile,size,tint,opacity);
  }
  private actor(actor: ActorView, e: ReplicatedEntity, a: ActionState | null, own: boolean, settings: Settings) {
    if (e.faded || e.downed) return;
    this.cast(actor,e,a,own,settings);
    let age = .9, kind: 'buff'|'debuff'|undefined;
    for (const s of e.statuses) {
      const elapsed = s.duration - s.timeLeft;
      if (!Number.isFinite(elapsed) || elapsed < 0 || elapsed >= age || !hasStatusDef(s.id)) continue;
      const def = getStatus(s.id);
      if (def.tags?.includes('passive') || !(def.vfx || def.dispellable || def.guardSurface || def.dot || def.hot || def.stun)) continue;
      age = elapsed; kind = def.kind;
    }
    if (kind) {
      const buff = kind === 'buff', rise = settings.reduceMotion ? 0 : age*.23;
      const visibility = Math.min(1,(.9-age)/.30) * (settings.reduceFlash ? .75 : .95);
      // A melee weapon can extend well past the collision capsule. Anchor next
      // to the upper silhouette and a little in front of the near shoulder.
      const reach = Math.max(e.radius+.23,actor.topH()*.54);
      hand.set(actor.x,actor.gy+actor.topH()*.74,actor.z)
        .addScaledVector(right,reach).addScaledVector(toCamera,Math.min(.85,e.radius*.60))
        .addScaledVector(up,buff ? rise : -rise);
      this.stroke(shapes.indexOf(kind),.55*Math.min(1.5,Math.max(1,actor.scale)),buff ? 0xa0e6c3 : 0xf69aad,visibility);
    }
  }
  private stroke(tile: number, size: number, pigment: number, opacity: number) {
    this.layer.add(hand.x,hand.y,hand.z,size,tile+darkOffset,this.silhouette,opacity);
    this.layer.add(hand.x,hand.y,hand.z,size,tile,colors.setHex(pigment),opacity);
  }
  dispose() { this.layer.dispose(); }
}

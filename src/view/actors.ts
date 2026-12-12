import {unitObject,type V3} from '../objects/catalog';
import { bindSourceHumanoid } from './scenes/greywolf-skeleton';
import {importedModels,instantiateModel} from '../objects/importedModel';
import {bakedMotions} from '../objects/motionData';
import {sourceModel} from '../objects/modelCatalog';
import {poseBaked} from '../objects/retargetMotion';
import {viewMontage} from '../montage/catalog';
import {sampleSlots,sourcePhase} from '../montage/sampling';
import { applyPaintedSurface } from '../art/paintedSurface';
import { characterRelief, floorBounce } from './characterRelief';
import { addFootContacts, FootPlacement } from './footContact';
import { axisPose, BeastMotion, CharacterMotion,previewMotion } from './characterMotion';
import {motionAssets} from '../timeline/assets';
import {stepMachine,animationPhase,type Cursor} from '../objects/stateMachine';
import { ClothMotion } from './cloth';
import { ActorContour, contourBudget, contourPigment, type ContourMode } from './actorContour';
import { artMap, type ArtMap } from './astraTexture';
import { Disposer } from './util';
import { patchSurface, surfaceUniforms, resolveOverlay, SKIN, OVERLAY, RIM } from './surfaces';
import * as THREE from 'three';
import { SIM_DT, type ReplicatedEntity, type WorldView, type Settings, type Vec2 } from '../core/types';
import { TUNING } from '../core/tuning';
import { ContactHold, reactionWeight, type ContactFeedback } from '../game/feel';
import { CH, CH_COUNT, CLIPS, STANCES, animate, poseArray, type Clip, type PoseIn } from './anim';
import { getClass, hasClass } from '../core/registry';
import { withAtmosphere } from './atmosphere';
import type { AbilityLook, LookCache } from './looks';
import { DANGER_FILL, ROLE_COLOR } from './palette';
import { HB, type RigLibrary, type RigTemplate } from './rig';
import type { HealthBars } from './billboards';
import type { GroundFn } from './ground';
import { clamp01, damp, easeOutBack, easeOutCubic, finiteOr, lerpAngle, makeRadialTexture, smoothstep, wrapPi } from './util';

const jointPose = new WeakMap<THREE.Bone, { rotation: THREE.Quaternion; position: THREE.Vector3 }>();
const delta = new THREE.Quaternion();
function sampleRig(e: ReplicatedEntity, bones: THREE.Bone[], source: string,
  model?: Awaited<ReturnType<typeof instantiateModel>>) {
  const a = e.action, m = a && viewMontage(a.abilityId);
  if (!a || !m || !e.alive) return;
  for (const sample of sampleSlots(a, m)) {
    const { segment, track, weight } = sample;
    const baked = bakedMotions.get(segment.asset);
    const clip = model && importedModels.get(source)?.motions.find(s => s.id === segment.asset);
    if (baked ? sourceModel(baked.target) !== source : !clip) continue;
    for (const bone of bones) {
      let prior = jointPose.get(bone);
      if (!prior) jointPose.set(bone, prior = { rotation: new THREE.Quaternion(), position: new THREE.Vector3() });
      prior.rotation.copy(bone.quaternion);
      prior.position.copy(bone.position);
    }
    if (baked) poseBaked(baked, bones, sourcePhase(sample, baked.duration), false);
    else if (model && clip) {
      const action = model.action(clip.id, 0);
      if (!action) continue;
      action.time = sourcePhase(sample, clip.duration) * Math.max(0, clip.duration - 1e-8);
      model.mixer.update(0);
    }
    for (const b of bones) {
      const prior = jointPose.get(b)!;
      const masked = track.bones ? !track.bones.includes(b.name) : track.slot === 'upper' &&
        /hips|root|pelvis|leg|thigh|calf|foot|toe/i.test(b.name);
      const w = masked ? 0 : weight;
      if (track.slot === 'additive') {
        delta.identity().slerp(b.quaternion, w);
        b.quaternion.copy(prior.rotation).multiply(delta);
        b.position.copy(prior.position);
      } else {
        b.quaternion.slerp(prior.rotation, 1-w);
        b.position.lerp(prior.position, 1-w);
      }
    }
  }
}

const nativeJointNames=['hips','spine','chest','head','armR','forearmR','handR','armL','forearmL','handL','thighR','shinR','thighL','shinL'];
const TAU = Math.PI * 2;
const IDENTITY = new THREE.Matrix4();
const FLASH = new THREE.Color(1, 0.92, 0.82);
const DANGER = new THREE.Color(DANGER_FILL);
const _col = new THREE.Color();
const _v = new THREE.Vector3();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();

function rimMaterial(rim: THREE.Color, uniforms: ReturnType<typeof surfaceUniforms>, bodyCeiling:THREE.IUniform): THREE.MeshStandardMaterial {
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: false, roughness: 0.78, metalness: 0.025, alphaHash: true });
  mat.userData.paintedActor={surface:uniforms.uSurface.value,ground:uniforms.uGround.value,rim,bodyCeiling};
  mat.userData.contour={value:.55};
  const uRim = { value: rim };
  mat.onBeforeCompile = (shader) => {
    withAtmosphere(shader);
    shader.uniforms.uRimColor = uRim;
    shader.uniforms.uContour = mat.userData.contour;
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uRimColor;');
    patchSurface(shader, uniforms);
    shader.fragmentShader = '#define DR_COMBAT_SURFACE\n' + shader.fragmentShader;
    applyPaintedSurface(shader);
    shader.uniforms.uBodyCeiling = bodyCeiling;
    shader.fragmentShader =
      'uniform float uBodyCeiling; uniform float uContour;\n' +
      shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `float ink=(1.-smoothstep(.035,.28,abs(dot(nonPerturbedNormal,normalize(vViewPosition)))))*uContour;
         outgoingLight=mix(outgoingLight,diffuseColor.rgb*.16,ink*.82);
         outgoingLight*=min(1.,uBodyCeiling/max(.001,dot(outgoingLight,vec3(.2126,.7152,.0722))));
         #include <opaque_fragment>`,
      );
  };
  mat.customProgramCacheKey = () => 'dr-actor-relief';
  return mat;
}

export class ActorView {
  readonly contact = new ContactHold();
  readonly uniforms = surfaceUniforms();
  readonly bodyCeiling = { value: 100 };
  private socketOffsets?:Record<string,V3>;
  readonly id: number;
  readonly definitionId: string;
  readonly tpl: RigTemplate;
  motion: CharacterMotion | null;
  beastMotion: BeastMotion | null;
  readonly group = new THREE.Group();
  readonly tilt = new THREE.Group();
  readonly bones: THREE.Bone[];
  readonly skeleton: THREE.Skeleton;
  readonly body: THREE.SkinnedMesh;
  readonly outline: ActorContour;
  readonly glow: THREE.SkinnedMesh | null;
  readonly mat: THREE.MeshStandardMaterial;
  readonly glowMat: THREE.MeshBasicMaterial | null;
  readonly rim = new THREE.Color();
  readonly scale: number;
  readonly weapon: string;
  /** statusTint is written by the effects layer each frame */
  readonly statusTint = new THREE.Color(0, 0, 0);

  prevX = 0;
  prevZ = 0;
  currX = 0;
  currZ = 0;
  prevYaw = 0;
  currYaw = 0;
  x = 0;
  z = 0;
  yaw = 0;
  /** floor height under the actor (written by the manager each frame; 0 on flat layouts) */
  gy = 0;
  speed = 0;
  private animation?:Cursor;
  private fadePose?:{q:THREE.Quaternion;p:THREE.Vector3}[];
  private blendAnimation(bones:THREE.Bone[],cursor:Cursor){
    if(!this.fadePose)return;
    const w=Math.min(1,cursor.age/(cursor.edge?.blend||1));
    for(let i=0;i<bones.length;i++){
      const old=this.fadePose[i];
      bones[i].quaternion.slerp(old.q,1-w);
      bones[i].position.lerp(old.p,1-w);
    }
    if(w>=1)this.fadePose=undefined;
  }
  gait = 0;
  amp = 0;
  fwd = 0;
  side = 0;
  readonly ch = new Float32Array(CH_COUNT);
  private readonly target = new Float32Array(CH_COUNT);
  flash = 0;
  flinch = 0;
  flinchX = 0;
  flinchZ = 0;
  private freshReaction = false;
  private newFlash = false;
  private flashGuard = 0;
  slump = 0;
  collapse = 0;
  downed = 0;
  dash = 0;
  tremble = 0;
  charge = 0;
  animT = Math.random() * 10;
  private chargeTime = 0;
  leap?:{elapsed:number;duration:number;height:number};
  spawnT = 1;
  deathT = 0;
  fade = 1;
  /** 0..1 dither-out applied when the camera is pressed close to this actor (written by the view each frame) */
  cameraFade = 1;
  lagHp = 1;
  barAlpha = 0;
  ghostT = 0;
  swingClip: Clip | null = null;
  swingT = 0;
  castLook: AbilityLook | null = null;
  releaseMark: AbilityLook | null = null;
  releaseAge = 0;
  /** alternates paired-blade strikes between the hands */
  alt = 0;
  /** stealth fade 0..1 (veilT is written by the effects layer each frame while a veiling status holds) */
  veil = 0;
  veilT = 0;
  /** resting arm pose of the weapon (later classes only), dense channels or null */
  private readonly stance: Float32Array | null;
  private readonly cloth: ClothMotion | undefined;
  private placement?:FootPlacement;
  private hair?:THREE.Vector4;
  private imported?:Awaited<ReturnType<typeof instantiateModel>>;
  get importedRoot(){return this.imported?.root;}
  private disposed=false;
  lastStepPhase = 0;
  stepped = false;

  constructor(e: ReplicatedEntity, tpl: RigTemplate, fresh: boolean, private readonly frost?: () => ArtMap, paint?: THREE.Texture, relief?: THREE.Texture) {
    this.id = e.id;
    this.definitionId = e.classKey ?? e.defId;
    this.socketOffsets=unitObject(this.definitionId)?.sockets;
    this.tpl = tpl;
    this.cloth = tpl.cloth?.length ? new ClothMotion(tpl.cloth) : undefined;
    this.beastMotion=BeastMotion.forRig(tpl);
    this.motion=tpl.archetype==='humanoid'||tpl.archetype==='golem'||tpl.look==='mounted'?new CharacterMotion(tpl):null;
    this.scale = Math.max(0.2, finiteOr(e.visual.scale ?? 1, 1));
    this.weapon = e.visual.weapon ?? 'none';
    this.stance = STANCES[this.weapon] ? poseArray(STANCES[this.weapon]) : null;
    const sourceSkin=tpl.archetype==='humanoid';
    this.bones = sourceSkin?bindSourceHumanoid(tpl,this.tilt,!!e.classKey):tpl.bones.map((b) => {
      const bone = new THREE.Bone();
      bone.name = b.name;
      bone.position.copy(b.local);
      return bone;
    });
    if(!sourceSkin)tpl.bones.forEach((b, i) => (b.parent >= 0 ? this.bones[b.parent] : this.tilt).add(this.bones[i]));
    this.group.add(this.tilt);
    this.skeleton = new THREE.Skeleton(
      this.bones,
      tpl.inverses.map((m) => m.clone()),
    );
    if (e.team === 'party' && e.role) {
      // the later classes wear their own identity colour on the rim; the founding three keep their seat colour
      const own =
        e.classKey && e.classKey !== e.role && hasClass(e.classKey) ? getClass(e.classKey).color : ROLE_COLOR[e.role];
      this.rim.setHex(own).multiplyScalar(0.55);
    } else this.rim.setHex(e.visual.glow ?? e.visual.secondary).multiplyScalar(0.18);
    this.mat = rimMaterial(this.rim, this.uniforms, this.bodyCeiling);
    if(e.classKey==='rogue'||e.classKey==='priest'){
      const neck=tpl.inverses[HB.head].clone().invert().elements[13];
      this.mat.userData.paintedActor.hair=this.hair=new THREE.Vector4(0,0,0,neck);
    }
    if (paint) this.mat.map=paint; // procedural fittings share the atlas; plain pieces already sample its white cell
    if (relief) this.mat.normalMap=relief;
    this.body = new THREE.SkinnedMesh(tpl.body, this.mat);
    this.body.castShadow = true;
    this.body.receiveShadow = true;
    const sphere = new THREE.Sphere(new THREE.Vector3(0, tpl.height * 0.5, 0), tpl.height * 0.75 + 1.6);
    this.body.boundingSphere = sphere;
    this.group.add(this.body);
    this.body.bind(this.skeleton, IDENTITY);
    this.outline = new ActorContour(this.body, this.tilt);
    if (tpl.glow) {
      this.glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, alphaHash: true });
      // Authored vertex colours include HDR accents. Clamp after multiplying by the actual vertex
      // colour; a clamp on the material multiplier alone still blooms through nearby warnings.
      if (e.team === 'party')
        this.glowMat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            '#include <opaque_fragment>',
            `outgoingLight *= min(1., .47/max(.001,dot(outgoingLight,vec3(.2126,.7152,.0722))));\n#include <opaque_fragment>`,
          );
        };
      this.glow = new THREE.SkinnedMesh(tpl.glow, this.glowMat);
      this.glow.boundingSphere = sphere.clone();
      this.group.add(this.glow);
      this.glow.bind(this.skeleton, IDENTITY);
    } else {
      this.glowMat = null;
      this.glow = null;
    }
    this.spawnT = fresh ? 0 : 1;
    const unit=unitObject(this.definitionId),model=unit&&importedModels.get(sourceModel(unit.model));
    if(model)void instantiateModel(model).then(instance=>{
      if(this.disposed){instance.dispose();return;}
      this.imported=instance;this.tilt.add(instance.root);this.outline.setSource(instance.root);this.body.visible=false;if(this.glow)this.glow.visible=false;
    }).catch(error=>console.warn('无法载入角色模型',model.name,error));
    this.prevX = this.currX = this.x = e.pos.x;
    this.prevZ = this.currZ = this.z = e.pos.z;
    this.prevYaw = this.currYaw = this.yaw = e.yaw;
  }

  /** chosen procedural clip for an ability on this body */
  clipFor(look: AbilityLook): Clip {
    if (look.id === 'dps.cut1' || look.id === 'dps.st.arc1') return CLIPS.blade_cut;
    if (look.id === 'dps.cut2' || look.id === 'dps.st.arc2') return CLIPS.blade_return;
    if (look.id === 'dps.cut3' || look.id === 'dps.st.arc3') return CLIPS.blade_finisher;
    if (look.id === 'dps.kick' || look.id === 'dps.st.heel') return CLIPS.blade_heel;
    let name = look.clip;
    if (!look.clipExplicit) {
      if (look.projectile && this.weapon === 'bow') name = 'shoot';
      else if (
        name === 'thrust' &&
        (this.weapon === 'shield_sword' || this.weapon === 'shield_mace') &&
        look.feel !== 'large'
      )
        name = 'shield_bash';
    }
    // the later classes' weapons pick their own variant of a generic clip (founding weapons are never remapped)
    switch (this.weapon) {
      case 'shortswords':
        if (look.release === 'backstab') name = 'twin_thrust';
        else if (name === 'thrust' && this.alt) name = 'thrust_l';
        else if (name === 'shoot') name = 'throw';
        break;
      case 'shield_hammer':
        if (name === 'shoot') name = 'throw';
        break;
      case 'tome':
      case 'wand':
        if (name === 'cast_fwd') name = 'wand_fwd';
        else if (name === 'cast_up') name = 'wand_up';
        break;
      case 'bow':
        // only the new trap and volley presets are remapped, so the founding bowmen keep their clips
        if (look.release === 'trap_toss') name = 'throw';
        else if (look.release === 'arrow_loose' && name === 'cast_up') name = 'shoot_up';
        break;
      case 'carved_staff':
      case 'censer':
        if (name === 'cast_fwd') name = 'bless_fwd';
        else if (name === 'channel') name = 'censer_hold';
        else if (name === 'cast_up') name = 'censer_up';
        break;
      default:
        break;
    }
    return CLIPS[name] ?? CLIPS.swing_r;
  }

  onStart(): void {
    this.contact.clear();
    this.releaseMark = null;
    this.motion?.onStart();
    this.swingClip = null;
  }

  resetPreviewPose(e: ReplicatedEntity) {
    this.contact.clear();
    this.socketOffsets = unitObject(e.classKey ?? e.defId)?.sockets;
    if (this.motion) this.motion = new CharacterMotion(this.tpl);
    this.placement=undefined;
    if(this.hair)this.hair.x=this.hair.y=this.hair.z=0;
    this.beastMotion = BeastMotion.forRig(this.tpl);
    this.prevX = this.currX = this.x = e.pos.x;
    this.prevZ = this.currZ = this.z = e.pos.z;
    this.prevYaw = this.currYaw = this.yaw = e.yaw;
    this.swingClip = this.castLook = this.releaseMark = null;
    this.leap = undefined;
    this.charge = this.flinch = this.flash = this.dash = this.downed = this.deathT = 0;
    this.freshReaction = false;
    this.newFlash = false;
    this.flashGuard = 0;
    this.gait = this.speed = this.amp = this.alt = this.animT = this.chargeTime = 0;
    this.animation=this.fadePose=undefined;
    this.poseIn.swarmYaw = undefined;
    this.poseIn.charge = 0;
    this.cloth?.reset();
    this.collapse = this.slump = this.veil = this.veilT = this.ghostT = this.tremble = 0;
    this.fwd = this.side = this.lastStepPhase = 0;
    this.spawnT = this.fade = 1;
    this.lagHp = e.hp / Math.max(1,e.stats.maxHp);
    this.ch.fill(0);
  }

  onRelease(look: AbilityLook): void {
    this.releaseMark = look;
    this.releaseAge = 0;
    if (look.dash && look.release === 'none') return;
    this.swingClip = this.clipFor(look);
    this.motion?.onRelease(this.swingClip,this.weapon,look);
    this.beastMotion?.release();
    this.swingT = 0;
    if (this.swingClip.contactOnRelease) this.ch.set(poseArray(this.swingClip.S));
    this.alt ^= 1;
  }

  onHit(src: Vec2 | null, hit: ContactFeedback, resist: boolean, settings: Settings): void {
    const weight = reactionWeight(hit,resist);
    if (!settings.reduceFlash && !this.flashGuard) {
      this.flash = Math.max(this.flash, weight ? .45 + .36 * Math.min(1,weight) : .28);
      this.flashGuard = .36;
      this.newFlash = true;
    }
    if (!weight || settings.reduceMotion || (this.freshReaction && weight <= this.flinch)) return;
    this.freshReaction = true;
    this.flinch = weight;
    const k = Math.min(1,weight), incomingYaw = hit.incomingYaw;
    if (src || incomingYaw!==undefined) {
      let dx = incomingYaw!==undefined ? Math.sin(incomingYaw) : this.x - src!.x;
      let dz = incomingYaw!==undefined ? Math.cos(incomingYaw) : this.z - src!.z;
      const d = Math.hypot(dx, dz);
      if (d > 1e-4) {
        dx /= d;
        dz /= d;
        const c = Math.cos(this.yaw);
        const s = Math.sin(this.yaw);
        this.flinchX = dx * c - dz * s;
        this.flinchZ = dx * s + dz * c;
        this.motion?.onHit(this.flinchX,this.flinchZ,k);
        return;
      }
    }
    this.flinchX = 0;
    this.flinchZ = -1;
    this.motion?.onHit(0,-1,k);
  }

  private nativeFocus?: (out:THREE.Vector3)=>THREE.Vector3|null;
  private nativeRig:{joints:Record<string,THREE.Object3D>;scale:number;hipY:number}|null=null;
  /** Grey Wolf faces -Z in model space. Its parent turns it toward DungeonRush +Z. */
  applyNativeMotion(joints:Record<string,THREE.Object3D>, modelScale:number):void {
    if(!this.motion||(this.tpl.archetype!=='humanoid'&&this.tpl.archetype!=='golem'))return;
    if(!this.nativeRig||this.nativeRig.joints!==joints)this.bindNativeSockets(joints,modelScale);
    const rest=this.tpl.bones[HB.hips].local.y;
    if(rest>0&&joints.hips)joints.hips.position.y=this.nativeRig!.hipY*this.bones[HB.hips].position.y/rest;
    for(let i=0;i<nativeJointNames.length;i++){
      const q=this.bones[i+1].quaternion;
      joints[nativeJointNames[i]]?.quaternion.set(-q.x,q.y,-q.z,q.w);
    }
  }
  bindNativeSockets(joints:Record<string,THREE.Object3D>,scale:number,focus?:(out:THREE.Vector3)=>THREE.Vector3|null):void {
    this.nativeFocus=focus;
    if(this.nativeRig?.joints!==joints)this.nativeRig={joints,scale,hipY:joints.hips?.position.y??0};
  }
  clearNativeMotion():void {this.nativeRig=null;this.nativeFocus=undefined;this.outline.setSource(this.imported?.root ?? this.body);}
  footContacts(target: THREE.InstancedMesh, ground: GroundFn) {
    if (this.imported || !this.body.castShadow || this.tilt.position.y > .1) return;
    addFootContacts(target, this.tpl, this.bones, this.nativeRig?.joints, this.group.scale.x, this.gy, ground);
  }
  socket(which: 'handR' | 'handL' | 'head', out: THREE.Vector3): THREE.Vector3 {
    const name=unitObject(this.definitionId)?.socketBones?.[which];
    const bound=name&&this.imported?.bones.find(b=>b.name===name);
    if(bound)return bound.localToWorld(out.fromArray(this.socketOffsets?.[which]??[0,0,0]));
    const visible=this.nativeRig?.joints[which];
    const node=visible??this.bones[this.tpl[which]],off=this.socketOffsets?.[which];
    if(off)return node.localToWorld(out.fromArray(off));return node.getWorldPosition(out);
  }
  /** where this body gathers casts and looses bolts: the weapon focus (wand tip, censer, hammer head), else the hand */
  castPoint(out: THREE.Vector3, fallback: 'handR' | 'handL' = 'handR'): THREE.Vector3 {
    const point=this.baseCastPoint(out,fallback),off=this.socketOffsets?.weapon;
    if(off){const c=Math.cos(this.yaw),s=Math.sin(this.yaw);point.x+=(off[0]*c+off[2]*s)*this.scale;point.y+=off[1]*this.scale;point.z+=(off[2]*c-off[0]*s)*this.scale;}return point;
  }
  private baseCastPoint(out:THREE.Vector3,fallback:'handR'|'handL'){
    if(this.imported){
      const name=unitObject(this.definitionId)?.socketBones?.weapon;
      const bound=name&&this.imported.bones.find(b=>b.name===name);
      return bound?bound.getWorldPosition(out):this.socket(fallback,out);
    }
    if(this.nativeFocus?.(out))return out;
    const f = this.tpl.focus;
    if (!f) return this.socket(fallback, out);
    const native=this.nativeRig,visible=native?.joints[nativeJointNames[f.bone-1]];
    if(native&&visible)return visible.localToWorld(out.set(-f.off[0],f.off[1],-f.off[2]).divideScalar(native.scale));
    return this.bones[f.bone].localToWorld(out.set(f.off[0], f.off[1], f.off[2]));
  }
  /** true when the rig carries its own cast focus (the later classes' weapons) */
  hasFocus(): boolean {
    return !!this.nativeFocus || this.tpl.focus !== null;
  }
  /** world height of the chest (floor height included) */
  chestY(): number {
    return this.gy + this.tpl.chestY * this.scale;
  }
  /** world height of the top of the body (floor height included) */
  topY(): number {
    return this.gy + this.tpl.height * this.scale;
  }
  /** chest height above the actor's own floor */
  chestH(): number {
    return this.tpl.chestY * this.scale;
  }
  /** body height above the actor's own floor */
  topH(): number {
    return this.tpl.height * this.scale;
  }

  /** advance animation (simDt) and visuals (realDt) from the entity's current state */
  update(
    e: ReplicatedEntity,
    looks: LookCache,
    alpha: number,
    simDt: number,
    realDt: number,
    isBossish: boolean,
    low = false,
    dungeon = '',
    reduceFlash = false,
    ground?: GroundFn,
    focusYaw?: number,
  ): void {
    this.x = this.prevX + (this.currX - this.prevX) * alpha;
    this.z = this.prevZ + (this.currZ - this.prevZ) * alpha;
    const yawTarget = lerpAngle(this.prevYaw, this.currYaw, alpha);
    const surface = e.visual.surface,
      overlay = resolveOverlay(e.statuses);
    const u = this.uniforms.uSurface.value;
    const active = overlay ? OVERLAY[overlay.id] : 0;
    if ((active === OVERLAY.frozen || active === OVERLAY.rime) && this.frost && this.uniforms.uFrostReady.value === 0) {
      const layer = this.frost();
      this.uniforms.uFrostMap.value = layer.texture;
      this.uniforms.uFrostReady.value = layer.ready.value;
    }
    const held = active >= 5 || e.statuses.some((s) => s.id === 'st.e.dormant');
    const contactHeld = this.contact.holdFrame(realDt, e.action?.phase === 'windup', !!e.dashing);
    if (!held) this.animT += simDt;
    u.x = SKIN[surface?.skin ?? 'default'];
    if (active && u.y !== active) {
      u.y = active;
      u.z = 0;
    }
    u.z = active ? Math.min(1, u.z + realDt / (held ? 0.1 : 0.15)) : Math.max(0, u.z - realDt / 0.25);
    if (u.z === 0) u.y = 0;
    u.w = overlay?.height ?? u.w;
    this.uniforms.uMotion.value.set(this.animT, this.tpl.height, low ? 0 : 1, e.team === 'party' ? 0.6 : 0);
    const stone =
      surface?.stone ?? (dungeon === 'dg.reliquary' ? 'marble' : dungeon === 'dg.moonwake' ? 'ashlar' : 'basalt');
    this.uniforms.uFinish.value.set(
      stone === 'marble' ? 1 : stone === 'ashlar' ? 2 : 0,
      RIM[surface?.rim ?? 'none'],
      surface?.tideline ?? 0,
      surface?.seams ?? (e.statuses.some((s) => s.id === 'st.e.dormant') ? 0.14 : 0),
    );
    this.body.castShadow = u.x < 2 || active >= 5;

    // locomotion from the sim velocity
    const vx = finiteOr(e.vel.x, 0);
    const vz = finiteOr(e.vel.z, 0);
    const sp = Math.min(30, Math.hypot(vx, vz));
    this.speed += (sp - this.speed) * damp(14, simDt);
    const yawError = wrapPi(yawTarget - this.yaw);
    const turnLimit = simDt * (e.dashing ? 28 : isBossish ? 12 : 18);
    const turn = yawError * damp(e.dashing ? 40 : 22, simDt);
    this.yaw = wrapPi(this.yaw + Math.max(-turnLimit, Math.min(turnLimit, turn)));
    const c = Math.cos(this.yaw);
    const s = Math.sin(this.yaw);
    if (sp > 0.05) {
      this.fwd += ((vx * s + vz * c) / sp - this.fwd) * damp(10, simDt);
      this.side += ((vx * c - vz * s) / sp - this.side) * damp(10, simDt);
    }
    const stride = Math.max(0.3, this.tpl.stride * this.scale);
    const dir = this.fwd < -0.35 ? -1 : 1;
    this.gait += dir * (this.speed / stride) * Math.PI * simDt;
    if (this.gait > 1e4 || this.gait < -1e4) this.gait %= TAU;
    const ampTarget = e.dashing ? 0.3 : clamp01(this.speed / (2.6 * this.scale));
    this.amp += (ampTarget - this.amp) * damp(10, simDt);
    // heavy footfall marker for large bodies (consumed by the effects layer)
    const stepPhase = Math.floor(this.gait / Math.PI);
    this.stepped = stepPhase !== this.lastStepPhase && this.amp > 0.4;
    this.lastStepPhase = stepPhase;

    // An instant action can release and end between two presented frames.
    const firstRelease = this.releaseMark && this.releaseAge === 0;
    if (this.releaseMark && (this.releaseAge += simDt) >= .3) this.releaseMark = null;

    // action pose
    this.target.fill(0);
    this.charge = 0;
    const a = e.alive ? e.action : null;
    if (a) {
      const look = looks.ability(a.abilityId);
      this.castLook = look;
      if (a.phase === 'windup') {
        const p = a.duration > 0 ? clamp01(a.t / a.duration) : 1;
        const w = smoothstep(p);
        const clip = this.clipFor(look);
        const A = poseArray(clip.A);
        if (clip.contactOnRelease) {
          // Preserve the readable anticipation of slow casts; meet the target on release.
          const approach = Math.min(.5,clip.swing/Math.max(a.duration,.001));
          const S = poseArray(clip.S), swing = smoothstep(clamp01((p-1+approach)/approach));
          for (let i = 0; i < CH_COUNT; i++) this.target[i] = A[i] * w * (1 - swing) + S[i] * swing;
        } else for (let i = 0; i < CH_COUNT; i++) this.target[i] = A[i] * w;
        this.charge = p;
        this.swingClip = null;
      } else if (a.phase === 'channel') {
        const S = poseArray(CLIPS.channel.S);
        const pulse = 1 + 0.12 * Math.sin(this.animT * 9);
        for (let i = 0; i < CH_COUNT; i++) this.target[i] = S[i] * pulse;
        this.charge = 0.6;
      }
    } else {
      this.castLook = null;
    }
    let spin = 0;
    if (this.swingClip) {
      const clip = this.swingClip;
      if (!firstRelease || !clip.contactOnRelease) this.swingT += simDt;
      const k = this.swingT / clip.swing;
      const A = poseArray(clip.A);
      const S = poseArray(clip.S);
      if (clip.contactOnRelease) {
        const recovery = a?.phase==='recovery' ? a.duration : clip.swing+.1;
        const recover = smoothstep(clamp01((this.swingT - 0.04) / Math.max(.04,recovery)));
        for (let i = 0; i < CH_COUNT; i++) this.target[i] = S[i] * (1 - recover);
        if (recover >= 1) this.swingClip = null;
      } else if (k < 1) {
        const e2 = easeOutBack(k, 2.0);
        for (let i = 0; i < CH_COUNT; i++) this.target[i] = A[i] + (S[i] - A[i]) * e2;
        spin = S[CH.spin] * easeOutCubic(k);
      } else {
        const settle = smoothstep((this.swingT - clip.swing - 0.04) / 0.3);
        for (let i = 0; i < CH_COUNT; i++) this.target[i] = S[i] * (1 - settle);
        if (settle >= 1) this.swingClip = null;
      }
      this.target[CH.spin] = 0;
    }
    if (this.stance && !this.swingClip && !(a && (a.phase === 'windup' || a.phase === 'channel'))) {
      const st = this.stance;
      const k = 1 - Math.min(1, this.downed + this.slump);
      for (let i = 0; i < CH_COUNT; i++) this.target[i] += st[i] * k;
    }
    const rate = damp(this.swingClip ? 60 : 28, simDt);
    for (let i = 0; i < CH_COUNT; i++) this.ch[i] += (this.target[i] - this.ch[i]) * rate;
    this.ch[CH.spin] = spin;

    // reactions
    // Time accumulated before the draw must not consume the initial recoil.
    if (!this.freshReaction) this.flinch *= Math.exp(-9 * simDt);
    this.freshReaction = false;
    if (!this.newFlash) {
      this.flashGuard = Math.max(0,this.flashGuard-realDt);
      this.flash = Math.max(0, this.flash - TUNING.feel.flashDecay * realDt);
    }
    this.newFlash = false;
    let staggered = e.stunned;
    for (const st of e.statuses) if (st.id === 'st.staggered') staggered = true;
    this.slump += ((staggered && e.alive ? 1 : 0) - this.slump) * damp(10, simDt);
    this.dash += ((e.dashing ? 1 : 0) - this.dash) * damp(e.dashing ? 30 : 10, simDt);
    const lowHp = e.alive && isBossish && e.hp / Math.max(1, e.stats.maxHp) < 0.25;
    this.tremble += ((lowHp ? 1 : 0) - this.tremble) * damp(4, realDt);

    const party = e.team === 'party';
    if (!e.alive && !party) {
      this.deathT += simDt;
      this.collapse = easeOutCubic(this.deathT / 0.55);
      this.fade = 1 - clamp01((this.deathT - 1.1) / 1.4);
    } else {
      this.deathT = 0;
      this.collapse -= this.collapse * damp(8, simDt);
      this.fade = 1;
    }
    this.downed += ((party && (e.downed || !e.alive) ? 1 : 0) - this.downed) * damp(e.downed ? 5 : 3, simDt);
    if (this.spawnT < 1) this.spawnT = Math.min(1, this.spawnT + simDt / 0.45);

    const P = this.poseIn;
    P.t = this.animT;
    P.gait = this.gait;
    P.amp = this.amp;
    P.fwd = this.fwd;
    P.side = this.side;
    P.ch = this.ch;
    P.flinch = this.flinch;
    P.flinchX = this.flinchX;
    P.flinchZ = this.flinchZ;
    P.slump = this.slump;
    P.collapse = this.collapse;
    P.downed = this.downed;
    // Integrate only time actually spent charging. Changing playback speed must
    // never rescale the entire lifetime of an orbit or a flock.
    if (!held) this.chargeTime += this.charge * simDt;
    P.chargeTime = this.chargeTime;
    P.stepSeconds = simDt;
    if (!held) P.charge += (this.charge - P.charge) * damp(24, simDt);
    P.armed = this.weapon !== 'none';
    P.bladeRun = e.classKey === 'dps' ? clamp01((this.speed - 2) / 4) : 0;
    const machine=unitObject(this.definitionId)?.animation;
    if(machine&&!held&&!contactHeld){
      this.animation=stepMachine(machine,this.animation,{hp:e.hp/Math.max(1,e.stats.maxHp),speed:this.speed,
        casting:!!e.action,hit:this.flinch>.1,dead:!e.alive},simDt);
      if(this.animation.entered)this.fadePose=this.animation.edge?.blend?(this.imported?.bones??this.bones)
        .map(b=>({q:b.quaternion.clone(),p:b.position.clone()})):undefined;
    }
    const stateNode=machine?.states.find(s=>s.id===this.animation?.id),motionId=stateNode?.motion?.id;
    const phase=(duration:number)=>animationPhase(stateNode!,this.animation!.age,duration);
    const detailed=ground && !this.imported && this.tpl.archetype==='humanoid' && !low;
    if (!held && !contactHeld) {
      animate(this.bones,this.tpl,P);
      this.beastMotion?.update(this.bones,P,this.speed,simDt,this.tpl.stride*this.scale,e.alive);
      if(this.motion){
        const clip=a&&this.castLook?this.clipFor(this.castLook):null;
        const atContact=this.swingClip?.contactOnRelease
          ? 1-smoothstep(clamp01((this.swingT-.045)/.095))
          : clip?.contactOnRelease&&a?.phase==='windup'
            ? smoothstep(clamp01(1-(a.duration-a.t)/Math.max(.001,Math.min(.12,a.duration*.4)))) : 0;
        const lookYaw=a?.yaw??focusYaw??yawTarget;
        this.motion.update(this.bones,e,P,this.speed,simDt,clip,atContact,this.castLook??undefined,
          detailed?yawError:undefined,detailed?wrapPi(lookYaw-this.yaw):0);
      }
      if(!this.imported&&motionId&&motionAssets[motionId])previewMotion(this.bones,this.tpl,motionId,phase(motionAssets[motionId].duration));
      if(!this.imported&&motionId&&bakedMotions.has(motionId)){
        const motion=bakedMotions.get(motionId)!;
        poseBaked(motion,this.bones,phase(motion.duration),false);
      }
      if(!this.imported&&this.animation)this.blendAnimation(this.bones,this.animation);
      axisPose(this.bones,this.tpl,e);
      if(!this.imported&&bakedMotions.size){
        const unit=unitObject(this.definitionId),state=e.action?'attack':this.flinch>.1?'hit':this.speed>2?'run':this.speed>.1?'walk':'idle';
        const motion=bakedMotions.get(motionId?'':unit?.motions[state]??'');
        const source=sourceModel(unit?.model??this.definitionId);
        if(motion&&sourceModel(motion.target)===source)poseBaked(motion,this.bones,(this.animT%motion.duration)/motion.duration,false);
        sampleRig(e,this.bones,source);
      }
    }

    // whole-body posture
    const t = this.tilt;
    const arch = this.tpl.archetype;
    t.rotation.set(0, 0, 0);
    const hop = clamp01((e.air ?? 0) / TUNING.player.jump.airtime);
    let elevation=4*hop*(1-hop)*TUNING.player.jump.apex;
    if(this.leap){
      this.leap.elapsed+=simDt;
      const progress=clamp01(this.leap.elapsed/this.leap.duration);
      if(!e.dashing || progress>=1)this.leap=undefined;
      else elevation=Math.max(elevation,4*progress*(1-progress)*this.leap.height);
    }
    t.position.set(0,elevation/this.scale,0);
    if (this.collapse > 0) {
      if ((arch === 'humanoid' || arch === 'golem')&&!this.motion?.capturedFall) t.rotation.x = -this.collapse * 1.42;
      else if (arch === 'beast' || arch === 'serpent') t.rotation.z = this.collapse * 1.3;
      else if (arch === 'floater') {
        t.rotation.x = this.collapse * 0.7;
        t.position.y = -this.collapse * 0.95;
      }
      t.position.y -= clamp01((this.deathT - 1.1) / 1.4) * 0.6;
    }
    if (e.statuses.some((s) => s.id === 'st.e.fallen')) t.rotation.x = -1.4;
    if (this.downed > 0&&!this.motion?.capturedFall) {
      t.rotation.z = this.downed * 1.38;
      t.position.y += this.downed * 0.1;
    }
    if (this.tremble > 0.01) t.position.x = Math.sin(this.animT * 57) * 0.016 * this.tremble;
    if (this.flinch > .01 && !e.dashing && this.downed < .01) {
      // Read push along the blow, without translating the root or its telegraph.
      const c = Math.cos(this.yaw), s = Math.sin(this.yaw);
      const push = (vx*c-vz*s)*this.flinchX + (vx*s+vz*c)*this.flinchZ;
      const lean = this.flinch * (low ? .65 : 1) * (e.alive ? .055 + .045*clamp01(push/6) + .035*this.slump : .14);
      t.rotation.x += this.flinchZ * lean;
      t.rotation.z -= this.flinchX * lean;
    }
    const d = this.dash;
    const fl = this.flinch * 0.08;
    t.scale.set((1 - 0.12 * d) * (1 + fl * 0.5), (1 - 0.06 * d) * (1 - fl), (1 + 0.32 * d) * (1 + fl * 0.5));

    const spawnS = this.spawnT < 1 ? Math.max(0.02, easeOutBack(this.spawnT, 1.6)) : 1;
    this.group.position.set(this.x, this.gy, this.z);
    this.group.rotation.y = this.yaw;
    this.group.scale.setScalar(this.scale * spawnS);
    this.group.visible = this.fade > 0.001;
    if(this.imported && !contactHeld){
      const unit=unitObject(this.definitionId),state=e.action?'attack':this.flinch>.1?'hit':this.speed>2?'run':this.speed>.1?'walk':'idle';
      const source=sourceModel(unit!.model);
      const clip=motionId??unit?.motions[state]??unit?.motions.idle??importedModels.get(source)?.motions[0]?.id;
      const baked=bakedMotions.get(clip??'');
      if(baked){this.imported.mixer.stopAllAction();poseBaked(baked,this.imported.bones,motionId?phase(baked.duration):(this.animT%baked.duration)/baked.duration,false);}
      else if(motionId){
        const a=this.imported.action(motionId,0);
        if(a){if(!a.isRunning())a.play();const d=a.getClip().duration;a.time=Math.min(d-.000001,d*phase(d));}
        this.imported.mixer.update(0);
      }else {if(clip)this.imported.action(clip,e.action?.blendSeconds);this.imported.mixer.update(simDt);}
      if(this.animation)this.blendAnimation(this.imported.bones,this.animation);
      sampleRig(e,this.imported.bones,source,this.imported);
    }

    // materials
    this.veil += (this.veilT - this.veil) * damp(this.veilT > this.veil ? 14 : 6, realDt);
    let opacity = this.fade * clamp01(this.spawnT * 2.2) * this.cameraFade * (e.faded ? 0.4 : 1 - 0.62 * this.veil);
    if (u.y === OVERLAY.phased) opacity *= 1 - u.z * (low ? 0.4 : 0.6);
    if (u.y === OVERLAY.veil && !this.veilT) opacity *= 1 - 0.3 * u.z;
    if (active >= 5) opacity = this.fade * clamp01(this.spawnT * 2.2) * this.cameraFade * (e.faded ? 0.4 : 1);
    this.mat.opacity = opacity;
    // a sharp pop that falls off fast; bosses take hits constantly, so their flash is kept below the bloom threshold
    const hitFlash=this.flash*(reduceFlash?.33:1);
    this.mat.emissive.copy(FLASH).multiplyScalar(hitFlash * hitFlash * (isBossish ? 0.4 : 0.85));
    if (e.team === 'hostile' && a && a.phase === 'windup')
      this.mat.emissive.add(_col.copy(DANGER).multiplyScalar(0.38 * this.charge * this.charge));
    this.mat.emissive.add(_col.copy(this.statusTint).multiplyScalar(active >= 5 ? 0.3 : 1));
    // hard cap: an actor's own colours and silhouette must always survive hit flashes and status tints
    const cap = isBossish ? 0.22 : e.team === 'party' ? 0.3 : 0.38;
    const em = this.mat.emissive;
    em.setRGB(Math.min(em.r, cap), Math.min(em.g, cap), Math.min(em.b, cap));
    const tone = this.downed > 0.5 ? 0.55 : 1;
    this.mat.color.setRGB(tone, tone, tone * 1.05);
    if (this.glowMat) {
      this.glowMat.opacity = opacity;
      const g =
        Math.min(isBossish ? 1.6 : 2.0, 1 + 1.2 * this.charge + hitFlash * 0.4) * (this.downed > 0.5 ? 0.3 : 1);
      this.glowMat.color.setScalar(g * (active === OVERLAY.frozen ? 0.3 : active === OVERLAY.phased ? 0.6 : 1));
      if (this.glow) this.glow.visible = !this.imported && active !== OVERLAY.petrified;
    }
    this.group.updateMatrixWorld(true);
    const graph=this.motion?.graph;
    if(graph && (held||contactHeld))graph.markers.length=0;
    if(this.hair){
      const h=this.hair;
      if(!graph||!detailed)h.x=h.y=h.z=0;
      else if(!held&&!contactHeld){
        const load=clamp01(this.speed/5);
        h.x=THREE.MathUtils.damp(h.x,.044*Math.sin(yawError)-.025*load*this.side,13,simDt);
        h.y=THREE.MathUtils.damp(h.y,.013*load*Math.sin(2*this.gait),19,simDt);
        h.z=THREE.MathUtils.damp(h.z,-.034*load*this.fwd,11,simDt);
      }
    }
    if(detailed && ground && graph && !held && !contactHeld){
      this.placement??=new FootPlacement(this.tpl);
      this.placement.fit(this.bones,this.gy,ground,this.group.scale.x,simDt,graph.stance!=='free'&&this.spawnT>=1);
    }else if(!detailed)this.placement=undefined;
    if (!this.imported) this.cloth?.update(this.bones, this.group, simDt, this.gy, held || contactHeld);
  }

  private readonly poseIn: PoseIn = {
    t: 0,
    gait: 0,
    amp: 0,
    fwd: 0,
    side: 0,
    ch: new Float32Array(CH_COUNT),
    flinch: 0,
    flinchX: 0,
    flinchZ: 0,
    slump: 0,
    collapse: 0,
    downed: 0,
    charge: 0,
    armed: false,
  };

  dispose(): void {
    this.outline.dispose();
    this.disposed=true;this.imported?.dispose();
    this.group.removeFromParent();
    this.mat.dispose();
    this.glowMat?.dispose();
    this.skeleton.dispose();
  }
}

/** frozen additive copies of an actor's pose (dash trails, perfect dodges) */
class GhostPool {
  private readonly slots: { mesh: THREE.SkinnedMesh; bones: THREE.Bone[]; skel: THREE.Skeleton; mat: THREE.MeshBasicMaterial; life: number; max: number; alpha: number }[] = [];
  private readonly empty = new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([],3));
  constructor(parent: THREE.Object3D, n: number) {
    for (let i = 0; i < n; i++) {
      const bones = Array.from({ length: 33 }, () => new THREE.Bone());
      const skel = new THREE.Skeleton(bones, bones.map(() => new THREE.Matrix4()));
      const mat = new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.NormalBlending, depthWrite: false });
      const mesh = new THREE.SkinnedMesh(this.empty, mat);
      mesh.bind(skel, IDENTITY);
      mesh.frustumCulled = false;
      mesh.visible = false;
      mesh.renderOrder = 15;
      parent.add(mesh);
      this.slots.push({ mesh, bones, skel, mat, life: 0, max: 1, alpha: 0.5 });
    }
  }
  spawn(v: ActorView, color: THREE.Color, life: number, alpha: number): void {
    let slot = this.slots[0];
    for (const s of this.slots) {
      if (s.life <= 0) { slot = s; break; }
      if (s.life < slot.life) slot = s;
    }
    slot.mesh.geometry = v.tpl.body;
    if (v.bones.length > slot.bones.length) {
      slot.skel.dispose();
      slot.bones = Array.from({ length: v.bones.length }, () => new THREE.Bone());
      slot.skel = new THREE.Skeleton(slot.bones, slot.bones.map(() => new THREE.Matrix4()));
      slot.mesh.bind(slot.skel, IDENTITY);
    }
    for (let i = 0; i < slot.bones.length; i++) {
      if (i < v.bones.length) {
        slot.bones[i].matrixWorld.copy(v.bones[i].matrixWorld);
        slot.skel.boneInverses[i].copy(v.tpl.inverses[i]);
      } else {
        slot.bones[i].matrixWorld.identity();
      }
    }
    slot.mat.color.copy(color);
    slot.life = slot.max = life;
    slot.alpha = alpha * v.cameraFade;
    slot.mesh.visible = true;
  }
  update(dt: number): void {
    for (const s of this.slots) {
      if (s.life <= 0) continue;
      s.life -= dt;
      if (s.life <= 0) {
        s.mesh.visible = false;
        continue;
      }
      s.mat.opacity = s.alpha * Math.pow(s.life / s.max, 1.5);
    }
  }
  clear(): void {
    for (const s of this.slots) {
      s.life = 0;
      s.mesh.visible = false;
      s.mesh.geometry = this.empty;
    }
  }
  dispose(): void {
    for (const s of this.slots) {
      s.mesh.removeFromParent();
      s.mat.dispose();
      s.skel.dispose();
    }
    this.empty.dispose();
  }
}

const BODY_SHADOWS = 160, CONTACT_ACTORS = 12;

/** owns every entity's visual; reads the world, never writes it */
export class ActorManager {
  detailedMotion=false;
  readonly views = new Map<number, ActorView>();
  private readonly artOwner = new Disposer();
  private paint?:THREE.Texture;
  private relief?:THREE.DataTexture;
  private actorPaint():THREE.Texture {
    if(!this.paint){
      this.paint=this.artOwner.add(new THREE.TextureLoader().load('./actors/character-paint.webp'));
      this.paint.colorSpace=THREE.SRGBColorSpace;
      this.paint.anisotropy=2;
    }
    return this.paint;
  }
  private frostMap?: ArtMap;
  private readonly frost = () => this.frostMap ??= artMap(this.artOwner, 'overlay.frost');
  readonly ghosts: GhostPool;
  readonly blobs: THREE.InstancedMesh;
  private bodyShadows = 0;
  private readonly blobTex: THREE.CanvasTexture;
  private readonly seen = new Set<number>();
  private started = false;
  private lastTick = -1;
  /** floor height lookup for the bound layout (flat until the view binds one) */
  private lowQuality=false;
  // Shared with the modular guard bodies, whose visible skin lives in the source scene.
  guardLiveryBudget=0;
  private contour = .55;
  setContour(mode: 'off'|'soft'|'strong' = 'soft'){
    this.contour=mode==='off'?0:mode==='strong'?1:.55;
    for(const actor of this.views.values())actor.mat.userData.contour.value=this.contour;
  }
  private readonly contourFrustum = new THREE.Frustum();
  private readonly contourSphere = new THREE.Sphere();
  private readonly outlined: ActorContour[] = [];
  private readonly contourCandidates: { actor: ActorView; entity: ReplicatedEntity; priority: number; distance: number }[] = [];

  updateContours(world: WorldView, player: ReplicatedEntity, camera: THREE.PerspectiveCamera, settings: Settings, scale: number) {
    this.guardLiveryBudget = settings.quality === 'low' || scale <= .8 ? 0 : settings.quality === 'high' && scale >= .99 ? 6 : 3;
    const mode: ContourMode = settings.actorContour ?? 'soft';
    let budget = contourBudget(settings.quality, scale, mode);
    // The pose and camera are final here, including replacement guards. Share the
    // visibility and priority pass, but contacts remain independent of the ink switch.
    let contacts = this.low || scale <= .8 ? 0 : settings.quality === 'high' && scale >= .99 ? CONTACT_ACTORS : 4;
    this.blobs.count = this.bodyShadows;
    for (const outline of this.outlined) outline.hide();
    this.outlined.length = 0;
    if (!budget && !contacts) return;
    const candidates = this.contourCandidates;
    candidates.length = 0;
    this.contourFrustum.setFromProjectionMatrix(_m.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse), camera.coordinateSystem);
    for (const actor of this.views.values()) {
      if (!actor.group.visible || actor.mat.opacity < .97 || actor.cameraFade < .97) continue;
      const e = world.getEntity(actor.id);
      if (!e?.alive || e.faded || e.downed || e.visual.surface?.skin?.startsWith('ghost')) continue;
      const h = actor.topH(), bounds = this.contourSphere;
      bounds.center.set(actor.x,actor.gy + h*.5,actor.z); bounds.radius = Math.max(h*.8,e.radius);
      const distance = bounds.center.distanceToSquared(camera.position);
      const self = actor.id === player.id, target = actor.id === player.targetId;
      const boss = e.tier === 'boss' || e.tier === 'miniboss';
      const range = boss ? 30 : target ? 25 : e.team === 'party' || e.tier === 'elite' ? 18 : 12;
      if (distance > range*range || !this.contourFrustum.intersectsSphere(bounds)) continue;
      const priority = self ? 0 : target ? 1 : boss ? 2 : e.tier === 'elite' ? 3 : e.team === 'party' ? 4 : 5;
      candidates.push({actor,entity:e,priority,distance});
    }
    candidates.sort((a,b) => a.priority - b.priority || a.distance - b.distance || a.actor.id - b.actor.id);
    for (const {actor,entity,distance} of candidates) {
      if (contacts && distance < (actor.topH() * 7) ** 2) {
        const count = this.blobs.count;
        actor.footContacts(this.blobs, this.ground);
        if (this.blobs.count > count) contacts--;
      }
      if (!budget && !contacts) break;
      if (!budget) continue;
      const pigment = contourPigment(actor.id === player.id, entity.team, entity.tier);
      budget -= actor.outline.show(mode,pigment,actor.topH(),budget);
      this.outlined.push(actor.outline);
    }
  }
  get low():boolean {return this.lowQuality;}
  set low(value:boolean) {
    if(this.lowQuality===value)return;
    this.lowQuality=value;
    for(const view of this.views.values()){view.group.removeFromParent();view.dispose();}
    this.views.clear();
  }
  ground: GroundFn = () => 0;

  constructor(private readonly parent: THREE.Object3D, private readonly lib: RigLibrary, private readonly looks: LookCache) {
    this.ghosts = new GhostPool(parent, 16);
    this.blobTex = makeRadialTexture(64, 1.6);
    const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
    const blobMat = new THREE.MeshBasicMaterial({ map: this.blobTex, color: 0x000000, transparent: true, opacity: 0.55, depthWrite: false });
    this.blobs = new THREE.InstancedMesh(blobGeo, blobMat, BODY_SHADOWS + 2 * CONTACT_ACTORS);
    this.blobs.frustumCulled = false;
    this.blobs.renderOrder = 2;
    this.blobs.count = 0;
    parent.add(this.blobs);
  }

  get(id: number): ActorView | undefined {
    return this.views.get(id);
  }

  reset(): void {
    for (const v of this.views.values()) v.dispose();
    this.views.clear();
    this.blobs.count = this.bodyShadows = 0;
    this.outlined.length = this.contourCandidates.length = 0;
    this.ghosts.clear();
    this.started = false;
    this.lastTick = -1;
  }

  rewindPreview(world: WorldView, changedTake = false): void {
    this.ghosts.clear();
    if (changedTake) this.started = false;
    this.lastTick = -1;
    for (const [id, v] of this.views) {
      const e = world.getEntity(id);
      if (!e || (changedTake && (v.definitionId !== (e.classKey ?? e.defId) ||
        v.scale !== Math.max(.2, e.visual.scale ?? 1) || v.tpl !== this.lib.get(e.visual,e.defId,e.classKey,this.low)))) {
        v.dispose();
        this.views.delete(id);
        continue;
      }
      v.resetPreviewPose(e);
    }
  }

  /** a ghost of the actor's current pose */
  ghost(id: number, color: THREE.Color, life = 0.32, alpha = 0.45): void {
    const v = this.views.get(id);
    if (v && v.group.visible) this.ghosts.spawn(v, color, life, alpha);
  }

  sync(world: WorldView, alpha: number, simDt: number, realDt: number, bars: HealthBars, ghostColor: (e: ReplicatedEntity) => THREE.Color, player?:ReplicatedEntity,reduceFlash=false): void {
    const tick = world.tick;
    const steps = this.lastTick < 0 ? 0 : tick - this.lastTick;
    this.lastTick = tick;
    this.seen.clear();
    let blobCount = 0;
    const a = clamp01(finiteOr(alpha, 1));
    for (const e of world.entities) {
      if (!Number.isFinite(e.pos.x + e.pos.z)) continue;
      // Dormant packs in later rooms still exist in the simulation. Allocate their
      // visual rigs on approach; the wider retirement radius avoids boundary churn.
      if (player && e.team === 'hostile' && !e.inCombat && e.targetId !== player.id) {
        const distance = this.low ? 64 : 96;
        const radius = this.views.has(e.id) ? distance + 16 : distance;
        if ((e.pos.x-player.pos.x)**2 + (e.pos.z-player.pos.z)**2 > radius**2) continue;
      }
      this.seen.add(e.id);
      let v = this.views.get(e.id);
      if (!v) {
        const relief = this.low ? undefined : this.relief ??= this.artOwner.add(characterRelief());
        v = new ActorView(e, this.lib.get(e.visual,e.defId,e.classKey,this.low), this.started && e.team === 'hostile', this.frost,this.actorPaint(),relief);
        v.uniforms.uGround.value.copy(floorBounce(world.layout.theme.floor));
        v.mat.userData.contour.value=this.contour;
        this.views.set(e.id, v);
        this.parent.add(v.group);
      } else if (steps > 0) {
        if (steps === 1) {
          v.prevX = v.currX;
          v.prevZ = v.currZ;
          v.prevYaw = v.currYaw;
        } else {
          v.prevX = e.pos.x - finiteOr(e.vel.x, 0) * SIM_DT;
          v.prevZ = e.pos.z - finiteOr(e.vel.z, 0) * SIM_DT;
          v.prevYaw = e.yaw;
        }
        v.currX = e.pos.x;
        v.currZ = e.pos.z;
        v.currYaw = finiteOr(e.yaw, v.currYaw);
        if (Math.hypot(v.currX - v.prevX, v.currZ - v.prevZ) > 3) {
          v.prevX = v.currX;
          v.prevZ = v.currZ;
          v.x = v.currX;
          v.z = v.currZ;
        }
      }
      const bossish = e.tier === 'elite' || e.tier === 'miniboss' || e.tier === 'boss';
      const pose = world.renderPosition?.(e.id);
      if (pose) { v.prevX = v.currX = pose.x; v.prevZ = v.currZ = pose.z; v.prevYaw = v.currYaw = pose.yaw; }
      v.gy = e.pos.y ?? this.ground(v.prevX + (v.currX - v.prevX) * a, v.prevZ + (v.currZ - v.prevZ) * a);
      const predicted=world.renderAction?.(e.id);
      const detailed=this.detailedMotion && e.team==='party' && !this.low;
      const target=detailed && e.targetId!=null ? world.getEntity(e.targetId) : undefined;
      const focus=target?.alive && target!==e ? Math.atan2(target.pos.x-e.pos.x,target.pos.z-e.pos.z) : undefined;
      v.update(predicted?{...e,action:predicted}:e, this.looks, a, simDt, realDt, bossish,this.low,world.layout.dungeonId,reduceFlash,
        detailed?this.ground:undefined,focus);

      if (e.dashing || v.uniforms.uSurface.value.y===OVERLAY.phased) {
        v.ghostT += simDt;
        if (v.ghostT >= 0.07) {
          // sparse, faint afterimages: overlapping additive copies must not sum to a white silhouette
          v.ghostT = 0;
          this.ghosts.spawn(v, ghostColor(e), 0.24, e.team === 'party' ? 0.26 : 0.16);
        }
      }

      if (v.body.castShadow && v.group.visible && blobCount < BODY_SHADOWS) {
        const r = Math.max(0.35, e.radius) * 2.6 * (v.tpl.archetype === 'floater' || v.tpl.archetype === 'swarm' ? 0.8 : 1);
        _m.compose(_v.set(v.x, v.gy + 0.012, v.z), _q.identity(), _s.set(r, 1, r));
        this.blobs.setMatrixAt(blobCount++, _m);
      }

      const authoredBar=unitObject(e.classKey??e.defId)?.npc?.showHealthBar;
      if (authoredBar??(e.team === 'hostile')) {
        const hpF = clamp01(e.hp / Math.max(1, e.stats.maxHp));
        const targetsYou=e.targetId===player?.id;
        const major=e.tier==='boss'||e.tier==='miniboss';
        const range=major?32:e.tier==='elite'?22:12;
        const nearby=player && Math.hypot(e.pos.x-player.pos.x,e.pos.z-player.pos.z)<=range;
        const show=e.alive && (nearby || e.inCombat || targetsYou);
        const cue=player?.role==='tank'&&e.inCombat&&e.targetId!==null&&!targetsYou?2:targetsYou&&player?.role!=='tank'?1:0;
        v.barAlpha += ((show ? 1 : 0) - v.barAlpha) * damp(show ? 12 : 5, realDt);
        if (hpF > v.lagHp) v.lagHp = hpF;
        else v.lagHp = Math.max(hpF, v.lagHp - 0.55 * realDt);
        if (v.barAlpha > 0.02) {
          let cast = 0;
          let intr = false;
          const act = e.action;
          if (act && e.alive && act.duration > 0 && (act.phase === 'windup' || act.phase === 'channel')) {
            cast = act.phase === 'windup' ? clamp01(act.t / act.duration) : clamp01(1 - act.t / act.duration);
            cast = Math.max(cast, 0.001);
            intr = this.looks.ability(act.abilityId).interruptible;
          }
          const rank = e.tier==='boss'?4:e.tier==='miniboss'?3:e.tier==='elite'?2:e.tier==='minion'?0:1;
          const w = [0.75,1.1,1.45,1.7,1.9][rank];
          bars.add(v.x, v.topY() + 0.42, v.z, w, hpF, clamp01(e.shield / Math.max(1, e.stats.maxHp)), v.lagHp, cast,intr,rank,v.barAlpha,v.uniforms.uSurface.value.y===OVERLAY.phased,cue,e.bared);
        }
      }
    }
    this.blobs.count = this.bodyShadows = blobCount;
    this.blobs.instanceMatrix.needsUpdate = true;
    for (const [id, v] of this.views) {
      if (!this.seen.has(id)) {
        v.dispose();
        this.views.delete(id);
      }
    }
    this.ghosts.update(simDt);
    this.started = true;
  }

  dispose(): void {
    this.reset();
    this.ghosts.dispose();
    this.artOwner.dispose();
    this.blobs.removeFromParent();
    this.blobs.dispose();
    this.blobs.geometry.dispose();
    (this.blobs.material as THREE.Material).dispose();
    this.blobTex.dispose();
  }
}

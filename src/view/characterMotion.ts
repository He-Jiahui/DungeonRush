import {unitObject} from '../objects/catalog';
import {axes,phaseTime,clipTime,liveClips} from '../timeline/axis';
import {compatibleMotion,motionAssets,nativeSource} from '../timeline/assets';
import { Quaternion, type Bone } from 'three';
import { unzlibSync } from 'three/addons/libs/fflate.module.js';
import clips from '../art/combat-motion.json';
import animalClips from '../art/beast-motion.json';
import studyClips from '../art/study-motion.json';
import { getAbility, hasAbility } from '../core/registry';
import type { WeaponAction } from '../core/weaponAction';
import { CLIPS, type Clip, type PoseIn } from './anim';
import { type RigTemplate } from './rig';
import type { ReplicatedEntity } from '../core/types';
import { TUNING } from '../core/tuning';

export type MotionClip = keyof typeof clips | keyof typeof studyClips;
type Travel = 'idle'|'walk'|'run'|'takeoff'|'airborne'|'land'|'dash'|'stagger'|'down';
type Gesture = 'ready'|'windup'|'channel'|'release'|'recovery';
const JOINTS=14;
const library=motionAssets;
type AnimalClip=keyof typeof animalClips;
const bank = new WeakMap<object,Int16Array>();
const scratch = new Quaternion(), next = new Quaternion(), proc = new Quaternion();
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const pose=()=>Array.from({length:JOINTS},()=>new Quaternion());

function blend(out:Quaternion[],key:keyof typeof library,phase:number,weight:number,upperOnly=false,additive=false,mask?:boolean[]):void {
  if(weight<=0)return;
  const entry=library[key];let data=bank.get(entry);
  if(!data){const bytes=unzlibSync(Uint8Array.from(atob(entry.data),v=>v.charCodeAt(0)));data=new Int16Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/2);bank.set(entry,data);}
  const t=clamp(phase)*(entry.frames-1),a=Math.floor(t),b=Math.min(a+1,entry.frames-1);
  for(let j=upperOnly?1:0;j<(upperOnly?10:out.length);j++){
    if(mask&&!mask[j])continue;
    const from=(a*out.length+j)*4,to=(b*out.length+j)*4;
    scratch.fromArray(data,from).normalize();next.fromArray(data,to).normalize();scratch.slerp(next,t-a);
    const amount=upperOnly&&j===1?weight*.65:weight;
    if(additive)out[j].multiply(next.identity().slerp(scratch,amount));
    else out[j].slerp(scratch,amount);
  }
}
const attacks=new Map<Clip,MotionClip>([
  [CLIPS.blade_cut,'dual'],[CLIPS.blade_return,'jab'],[CLIPS.blade_finisher,'spin'],[CLIPS.blade_heel,'kick'],
  [CLIPS.swing_r,'chop'],[CLIPS.swing_l,'slice'],[CLIPS.thrust,'thrust'],[CLIPS.thrust_l,'jab'],[CLIPS.twin_thrust,'jab'],
  [CLIPS.spin,'spin'],[CLIPS.overhead,'heavy'],[CLIPS.slam,'heavy'],[CLIPS.shield_bash,'bash'],[CLIPS.throw,'toss'],
  [CLIPS.shoot,'bow'],[CLIPS.shoot_up,'bow'],[CLIPS.cast_up,'raise'],[CLIPS.censer_up,'raise'],[CLIPS.wand_up,'raise'],
]);
function actionClip(clip:Clip,weapon:string):MotionClip {
  const selected=attacks.get(clip);
  if(selected==='thrust' && ['halberd','scythe','carved_staff'].includes(weapon))return 'pole';
  if(selected==='chop' && ['daggers','shortswords'].includes(weapon))return 'dual';
  if(selected==='chop' && ['greatsword','hammer'].includes(weapon))return 'heavy';
  return selected??'cast';
}
const contact:Partial<Record<MotionClip,number>>={bow:.45,toss:.56,heavy:.57,spin:.62,kick:.52,cast:.54,raise:.60};

/** One graph per visible actor. Timers use simulation seconds; travel phase follows distance.
 * The base layer owns the feet. Upper-body casts follow the authoritative action timeline. */
export class CharacterMotion {
  travel:Travel='idle';gesture:Gesture='ready';action:MotionClip='cast';
  private elapsed=0;
  private clock=0;
  private stride=0;
  private airborne=false;
  private wasDashing=false;
  private wasDisabled=false;
  private dashClip:MotionClip='dashF';
  private dashDuration=.25;
  private eventDash=false;
  private released=false;
  private releasedMotion?:WeaponAction;
  private pulseAbility='';
  private pulseTime=Infinity;
  private flinchTime=Infinity;
  private flinchWeight=0;
  private flinchClip:'flinch_left'|'flinch_right'|'flinch_back'='flinch_back';
  private releaseTime=0;
  private swingDuration=.24;
  private movingWeight=0;
  private runWeight=0;
  private initial=true;
  private readonly target=pose();
  private readonly previous=pose();
  private readonly transitionFrom=pose();
  private transitionCast:number|undefined;
  private transitionAge=0;
  private readonly rider:boolean;
  constructor(readonly rig:RigTemplate){this.rider=rig.look==='mounted';}
  onStart():void {this.released=false;this.releasedMotion=undefined;this.pulseTime=Infinity;this.gesture='ready';}
  onPulse(id:string):void {
    this.pulseAbility=id;
    this.pulseTime=0;
  }
  onRelease(clip:Clip,weapon:string,motion?:WeaponAction):void {
    this.action=motion?.clip??actionClip(clip,weapon);
    this.releasedMotion=motion;
    this.releaseTime=0;this.swingDuration=Math.max(1/60,motion?motion.recover/60:clip.swing+.12);this.released=true;
  }
  onHit(side:number,forward:number,weight:number):void {
    this.flinchClip=Math.abs(side)>Math.abs(forward)*.65?(side>0?'flinch_left':'flinch_right'):'flinch_back';
    this.flinchTime=0;
    this.flinchWeight=weight;
  }
  onDash(fwd:number,side:number,duration:number):void {
    this.dashClip=Math.abs(side)>Math.abs(fwd)?(side>0?'two_dodge_left':'two_dodge_right'):(fwd<0?'two_dodge_back':'two_dodge_front');
    this.dashDuration=Math.max(.06,duration);this.eventDash=true;
  }
  update(bones:Bone[],e:ReplicatedEntity,p:PoseIn,speed:number,dt:number,active:Clip|null,contactPose:number):void {
    if(dt<=0&&!this.initial)return this.restore(bones);
    this.clock+=dt;
    const air=clamp((e.air??0)/TUNING.player.jump.airtime),landed=this.airborne&&air===0;
    const disabled=!e.alive||e.downed||e.stunned||p.slump>.6;
    if(disabled || this.wasDisabled){this.onStart();this.flinchTime=Infinity;}
    this.wasDisabled=disabled;
    const moving=clamp((speed-.07)/.9),running=clamp((speed-2.05)/1.45);
    this.movingWeight+=(moving-this.movingWeight)*(1-Math.exp(-14*dt));
    this.runWeight+=(running-this.runWeight)*(1-Math.exp(-10*dt));
    let base:Travel;
    if(!e.alive||e.downed)base='down';
    else if(disabled)base='stagger';
    else if(e.dashing)base='dash';
    else if(air>0)base=air>.73?'takeoff':'airborne';
    else if(landed||(this.travel==='land'&&this.elapsed<.16))base='land';
    else if(this.movingWeight<.08)base='idle';
    else base=this.runWeight>.50?'run':'walk';
    if(e.dashing&&!this.wasDashing&&!this.eventDash)this.onDash(p.fwd,p.side,.25);
    this.eventDash=false;this.wasDashing=e.dashing;this.airborne=air>0;
    this.elapsed=base===this.travel?this.elapsed+dt:0;this.travel=base;
    const travelSpeed=speed/Math.max(.25,(e.visual.scale??1)*this.rig.stride*2);
    if(air===0&&!e.dashing)this.stride=(this.stride+dt*travelSpeed)%1;
    const custom=unitObject(e.classKey??e.defId)?.motions;const idle=(custom?.idle && custom.idle in library?custom.idle:'idle') as MotionClip;
    blend(this.target,idle,(this.clock/library[idle].duration)%1,1);
    // Barycentric forward/backward/strafe blend, with phase-locked walk and run cycles.
    if(!this.rider&&this.movingWeight>.001){
      const forward=Math.abs(p.fwd),side=Math.abs(p.side),sideMix=side/Math.max(.001,side+forward);
      blend(this.target,p.fwd<0?'back':(custom?.walk&&custom.walk in library?custom.walk:'walk') as MotionClip,this.stride,this.movingWeight);
      if(p.fwd>=0)blend(this.target,(custom?.run && custom.run in library?custom.run:'run') as MotionClip,this.stride,this.movingWeight*this.runWeight);
      blend(this.target,p.side>0?'left':'right',this.stride,this.movingWeight*sideMix);
    }
    if(base==='takeoff')blend(this.target,'lift',(1-air)/.27,1);
    if(base==='airborne')blend(this.target,'air',((1-air)*1.3)%1,1);
    if(base==='land')blend(this.target,'land',this.elapsed/.16,1-clamp(this.elapsed/.16)*.45);
    if(base==='dash')blend(this.target,this.dashClip,this.elapsed/this.dashDuration,1);
    if(base==='down')blend(this.target,'fall',this.elapsed/clips.fall.duration,1);
    if(base==='stagger')blend(this.target,(custom?.hit&&custom.hit in library?custom.hit:'hit') as MotionClip,Math.min(.62,this.elapsed/clips.hit.duration),1);
    const a=disabled?null:e.action;
    const motion=a && hasAbility(a.abilityId)?getAbility(a.abilityId).motion:this.releasedMotion;
    const impact=motion?.contact;
    let upper:MotionClip|null=null,phase=0;
    this.gesture='ready';
    if(a?.phase==='windup'&&active){
      this.action=motion?.clip??actionClip(active,e.visual.weapon??'none');this.released=false;this.gesture='windup';
      const progress=clamp(a.t/Math.max(.001,a.duration));
      upper=this.action==='bow'?'aim':this.action;phase=this.action==='bow'?progress:progress*(impact??contact[this.action]??.5);
    }else if(a?.phase==='channel'){
      this.gesture='channel';upper='channel';phase=(a.t/clips.channel.duration)%1;
    }else if(this.released||a?.phase==='recovery'){
      if(motion)this.action=motion.clip;
      else if(!this.released&&active)this.action=actionClip(active,e.visual.weapon??'none');
      const progress=a?.phase==='recovery'?clamp(a.t/Math.max(.001,a.duration)):clamp(this.releaseTime/this.swingDuration);
      this.gesture=progress<.30?'release':'recovery';upper=this.action;
      const accent=impact??contact[this.action]??.50;phase=accent+(1-accent)*progress;
      this.releaseTime+=dt;if(this.releaseTime>=this.swingDuration)this.released=false;
    }
    if(!disabled&&upper&&motion?.clip!=='dashF'){
      const full=upper==='kick'&&base!=='dash'&&air===0;
      blend(this.target,(custom?.attack&&custom.attack in library?custom.attack:upper) as MotionClip,phase,base==='dash'?.38:1,!full);
    }else if(!disabled&&e.inCombat&&e.visual.weapon?.startsWith('shield'))blend(this.target,'guard',.60,.40,true);
    if(a?.phase==='channel'&&a.abilityId===this.pulseAbility&&this.pulseTime<.12){
      blend(this.target,'cast',.54+.15*this.pulseTime/.12,.40*(1-this.pulseTime/.12),true);
    }
    this.pulseTime+=dt;
    if(!disabled&&this.flinchTime<studyClips[this.flinchClip].duration){
      const phase=this.flinchTime/studyClips[this.flinchClip].duration;
      blend(this.target,this.flinchClip,phase,this.flinchWeight*(1-phase),true,true);
      this.flinchTime+=dt;
    }
    const offset=this.rider?17:0;
    const inertia=this.initial?1:1-Math.exp(-dt*(this.gesture==='release'?40:20));
    const authoredBlend=a?.blendSeconds;
    if(a?.castId!==this.transitionCast){
      this.transitionCast=a?.castId;this.transitionAge=0;
      if(authoredBlend)for(let j=0;j<JOINTS;j++)this.transitionFrom[j].copy(this.previous[j]);
    }
    this.transitionAge+=dt;
    for(let j=0;j<JOINTS;j++){
      if(this.rider&&(j===0||j>=10))continue;
      const bone=bones[offset+j+1];
      // Layer authored weapon grip and exact contact poses over the source animation.
      const sourcePose=this.action in studyClips;
      const contactWeight=sourcePose?(j===6||j===9?contactPose*.22:0):(j<10||this.action==='kick'?contactPose:0);
      const detail=Math.max(contactWeight,j>=4&&j<=9&&!disabled?(upper ? .12 : .19):0);
      proc.copy(bone.quaternion);this.target[j].slerp(proc,detail);
      const accentWeight=sourcePose&&j<10&&this.gesture==='release'?1:inertia;
      if(authoredBlend!==undefined&&this.transitionAge<=authoredBlend&&authoredBlend>0)
        this.previous[j].copy(this.transitionFrom[j]).slerp(this.target[j],clamp(this.transitionAge/authoredBlend));
      else this.previous[j].slerp(this.target[j],authoredBlend===0?1:Math.max(contactWeight,accentWeight));
      bone.quaternion.copy(this.previous[j]);
    }
    this.initial=false;
  }
  private restore(bones:Bone[]):void {
    for(let j=0;j<JOINTS;j++)if(!this.rider||(j>0&&j<10))bones[(this.rider?17:0)+j+1].quaternion.copy(this.previous[j]);
  }
}

const animalSets={
  wolf:['wolf_walk','wolf_run','wolf_attack_01'],bull:['bovidae_walk','bovidae_run','bovidae_attack'],
  ram:['bovidae_walk','bovidae_run','bovidae_attack'],mounted:['horse_trot','horse_gallop',null],
} as const;
/** Sample a library asset directly in the object editor at a normalized time. */
export function previewMotion(bones: Bone[], rig: RigTemplate, asset: string, phase: number) {
  if (!compatibleMotion(asset, rig.archetype, rig.look)) return;
  const animal = Object.hasOwn(animalClips,nativeSource(asset));
  const start = !animal && rig.look === 'mounted' ? 18 : 1;
  const count = animal ? 16 : JOINTS;
  const joints = bones.slice(start, start + count).map((bone) => bone.quaternion);
  if (joints.length === count) blend(joints, asset as keyof typeof library, phase, 1);
}
export class BeastMotion {
  private phase=0;
  private attackTime=Infinity;
  private readonly sample=Array.from({length:16},()=>new Quaternion());
  private readonly tracks:readonly [AnimalClip,AnimalClip,AnimalClip|null];
  constructor(look:keyof typeof animalSets){this.tracks=animalSets[look];}
  static forRig(rig:RigTemplate):BeastMotion|null {
    const look=rig.look;return look&&Object.hasOwn(animalSets,look)?new BeastMotion(look as keyof typeof animalSets):null;
  }
  release():void{this.attackTime=0;}
  update(bones:Bone[],p:PoseIn,speed:number,dt:number,stride:number,alive:boolean):void {
    if(!alive){this.attackTime=Infinity;return;}
    this.phase=(this.phase+dt*speed/Math.max(.25,2*stride))%1;this.attackTime+=dt;
    const [walk,run,attack]=this.tracks;
    blend(this.sample,walk,this.phase,1);blend(this.sample,run,this.phase,clamp((speed-1.8)/2.0));
    const strike=attack?clamp(1-this.attackTime/animalClips[attack].duration):0;
    if(attack&&strike>0)blend(this.sample,attack,1-strike,Math.min(1,strike*4));
    const w=clamp(Math.max(p.amp,strike))*(1-p.slump);
    for(let i=0;i<this.sample.length;i++)bones[i+1].quaternion.slerp(this.sample[i],w*((i===2||i===3) ? .64 : .92));
  }
}

/** Sample an authored layer after locomotion and before the source skeleton receives its pose. */
export function axisPose(bones:Bone[],rig:RigTemplate,e:ReplicatedEntity){
  const action=e.action;
  if(!action || !e.alive)return;
  const axis=axes.get(action.abilityId);
  const clips=axis?liveClips(axis):[];
  if(!axis||!clips.length)return;
  const time=phaseTime(action,axis);
  for(const clip of clips){
    if(clip.kind!=='motion'||!compatibleMotion(clip.asset,rig.archetype,rig.look))continue;
    const t=time-clipTime(axis,clip);
    if(t<0||t>=clip.duration)continue;
    const key=clip.asset as keyof typeof library;
    const animal=Object.hasOwn(animalClips,nativeSource(String(key)));
    const count=animal?16:JOINTS,offset=!animal && rig.look==='mounted'?17:0;
    const target=bones.slice(offset+1,offset+1+count).map(b=>b.quaternion);
    if(target.length!==count)continue;
    let w=clip.blend>0?clamp(Math.min(t,clip.duration-t)/clip.blend):1;
    const previous=clips.filter(other=>other!==clip&&other.kind==='motion'&&clipTime(axis,other)<clipTime(axis,clip)&&compatibleMotion(other.asset,rig.archetype,rig.look));
    const overlap=Math.max(0,...previous.map(other=>clipTime(axis,other)+other.duration-clipTime(axis,clip)));
    if(overlap>0&&t<overlap)w=Math.min(w,t/overlap);if(clip.transition==='smooth')w=w*w*(3-2*w);
    const mask=clip.bones?rig.bones.slice(offset+1,offset+1+count).map(b=>clip.bones!.includes(b.name)):undefined;
    blend(target,key,(clip.trim+t*clip.speed)/library[key].duration,w,clip.poseLayer==='upper',clip.poseLayer==='additive',mask);
  }
}

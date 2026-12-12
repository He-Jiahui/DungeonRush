import {unitObject} from '../objects/catalog';
import {viewMontage} from '../montage/catalog';
import {sampleSlots,sourcePhase} from '../montage/sampling';
import {weaponSlot} from '../montage/upgrade';
import {compatibleMotion,hasNativeMotion,motionAssets,nativeSource} from '../timeline/assets';
import { Quaternion, type Bone } from 'three';
import { rotationSamples } from './motionSamples';
import { StrideGraph } from './strideGraph';
import animalClips from '../art/beast-motion.json';
import { getStatus, hasStatusDef } from '../core/registry';
import { CLIPS, type Clip, type PoseIn } from './anim';
import type { AbilityLook } from './looks';
import { channelMotion, selectMotion, type MotionClip, type MotionStyle } from './motionSelection';
import { type RigTemplate } from './rig';
import type { ReplicatedEntity } from '../core/types';
import { TUNING } from '../core/tuning';

export type { MotionClip } from './motionSelection';
export type Travel = 'idle'|'walk'|'run'|'takeoff'|'airborne'|'land'|'dash'|'stagger'|'down';
export type Gesture = 'ready'|'windup'|'channel'|'release'|'recovery';
const JOINTS=14;
const library=motionAssets;
type AnimalClip=keyof typeof animalClips;
const bank = new WeakMap<object,Int16Array>();
const scratch = new Quaternion(), next = new Quaternion(), proc = new Quaternion(), root = new Quaternion();
const rootIdentity = new Quaternion();
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const pose=()=>Array.from({length:JOINTS},()=>new Quaternion());
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;

function hipOffset(key:string,phase:number) {
  const { hips, frames }=library[key];
  if(!hips)return 0;
  const index=clamp(phase)*(frames-1), frame=Math.floor(index);
  return mix(hips[frame],hips[Math.min(frame+1,frames-1)],index-frame)/1000;
}

function blend(out:Quaternion[],key:string,phase:number,weight:number,upperOnly=false,additive=false,mask?:boolean[],carryTorso=false):void {
  if(weight<=0)return;
  const entry=library[key];let data=bank.get(entry);
  if(!data){data=rotationSamples(entry);bank.set(entry,data);}
  const t=clamp(phase)*(entry.frames-1),a=Math.floor(t),b=Math.min(a+1,entry.frames-1);
  if(carryTorso){
    root.fromArray(data,a*out.length*4).normalize().slerp(next.fromArray(data,b*out.length*4).normalize(),t-a);
    root.slerp(rootIdentity,.45);
  }
  for(let j=upperOnly?1:0;j<(upperOnly?10:out.length);j++){
    if(mask&&!mask[j])continue;
    const from=(a*out.length+j)*4,to=(b*out.length+j)*4;
    scratch.fromArray(data,from).normalize();next.fromArray(data,to).normalize();scratch.slerp(next,t-a);
    if(carryTorso&&j===1)scratch.premultiply(root);
    const amount=upperOnly&&j===1?weight*.65:weight;
    if(additive)out[j].multiply(next.identity().slerp(scratch,amount));
    else out[j].slerp(scratch,amount);
  }
}

const gaits = {
  default: { idle:'idle', walk:'walk', run:'run', hit:'hit', fall:'fall' },
  undead: { idle:'undeadIdle', walk:'undeadWalk', run:'undeadRun', hit:'undeadHit', fall:'undeadFall' },
  brute: { idle:'bruteIdle', walk:'bruteWalk', run:'bruteRun', hit:'hit', fall:'bruteFall' },
} as const;
const fullBodyStrikes = new Set<MotionClip>(['kick','spin','heavy','bruteLeap','bruteRoar','undeadCry','undeadBite']);
const namedMotion = (id: string | undefined, fallback: MotionClip): MotionClip =>
  id && hasNativeMotion(id) && !Object.hasOwn(animalClips, nativeSource(id)) ? id as MotionClip : fallback;

/** One graph per visible actor. Timers use simulation seconds; travel phase follows distance.
 * The base layer owns the feet. Upper-body casts follow the authoritative action timeline. */
export class CharacterMotion {
  graph?:StrideGraph;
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
  private releasedLook?:AbilityLook;
  private pulseAbility='';
  private pulseTime=Infinity;
  private flinchTime=Infinity;
  private flinchWeight=0;
  private flinchClip:MotionClip='hitBack';
  private releaseTime=0;
  private recoverySeen=false;
  private channelExit=false;
  private swingDuration=.24;
  private movingWeight=0;
  private runWeight=0;
  private initial=true;
  private hipY=0;
  private appliedHipY=0;
  capturedFall=false;
  private readonly target=pose();
  private readonly locomotion=pose();
  private readonly strafe=pose();
  private readonly previous=pose();
  private readonly transitionFrom=pose();
  private transitionCast:number|undefined;
  private transitionAge=0;
  private readonly rider:boolean;
  private readonly style:MotionStyle;
  constructor(readonly rig:RigTemplate){
    this.rider=rig.look==='mounted';
    this.style=rig.look==='skeleton'?'undead':rig.archetype==='golem'||rig.look==='minotaur'?'brute':'default';
  }
  onStart():void {this.channelExit=false;this.released=false;this.releasedLook=undefined;this.pulseTime=Infinity;this.gesture='ready';}
  onPulse(id:string):void {
    this.pulseAbility=id;
    this.pulseTime=0;
  }
  onRelease(clip:Clip,weapon:string,look?:AbilityLook):void {
    this.action=selectMotion(clip,weapon,this.style,look);
    this.releasedLook=look;
    const timing=look?.motion;
    this.releaseTime=0;this.recoverySeen=false;
    this.swingDuration=timing?.recover ? timing.recover/60 : Math.max(.16,clip.swing+.12);
    this.released=true;
  }
  onHit(side:number,forward:number,weight:number):void {
    this.flinchClip=Math.abs(side)>Math.abs(forward)*.65?(side>0?'hitLeft':'hitRight'):'hitBack';
    this.flinchTime=0;
    this.flinchWeight=weight;
  }
  onDash(fwd:number,side:number,duration:number):void {
    this.dashClip=Math.abs(side)>Math.abs(fwd)?(side>0?'dashL':'dashR'):(fwd<0?'dashB':'dashF');
    this.dashDuration=Math.max(.06,duration);this.eventDash=true;
  }
  update(bones:Bone[],e:ReplicatedEntity,p:PoseIn,speed:number,dt:number,active:Clip|null,contactPose:number,look?:AbilityLook,
    turn?:number,gaze=0):void {
    if(turn===undefined)this.graph=undefined;
    if(dt<=0&&!this.initial){if(this.graph)this.graph.markers.length=0;return this.restore(bones);}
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
    const style=gaits[this.style];
    const custom=unitObject(e.classKey??e.defId)?.motions;
    const idle=namedMotion(custom?.idle,style.idle);
    const idlePhase=(this.clock/library[idle].duration)%1;
    blend(this.target,idle,idlePhase,1);
    let hip=hipOffset(idle,idlePhase);
    // Barycentric forward/backward/strafe blend, with phase-locked walk and run cycles.
    if(!this.rider&&this.movingWeight>.001){
      const forward=Math.abs(p.fwd),side=Math.abs(p.side),sideMix=side/Math.max(.001,side+forward);
      const walk=p.fwd<0?'back':namedMotion(custom?.walk,style.walk);
      const run=p.fwd<0?'runBack':namedMotion(custom?.run,style.run);
      blend(this.locomotion,walk,this.stride,1);
      blend(this.locomotion,run,this.stride,this.runWeight);
      let travelHip=mix(hipOffset(walk,this.stride),hipOffset(run,this.stride),this.runWeight);
      if(sideMix>.001){
        const sideWalk=p.side>0?'left':'right',sideRun=p.side>0?'runLeft':'runRight';
        blend(this.strafe,sideWalk,this.stride,1);
        blend(this.strafe,sideRun,this.stride,this.runWeight);
        travelHip=mix(travelHip,mix(hipOffset(sideWalk,this.stride),hipOffset(sideRun,this.stride),this.runWeight),sideMix);
      }
      hip=mix(hip,travelHip,this.movingWeight);
      for(let j=0;j<JOINTS;j++){
        if(sideMix>.001)this.locomotion[j].slerp(this.strafe[j],sideMix);
        this.target[j].slerp(this.locomotion[j],this.movingWeight);
      }
    }
    if(base==='takeoff'){
      const phase=(1-air)/.27;
      blend(this.target,'lift',phase,1);
      hip=Math.min(0,hipOffset('lift',phase));
    }
    if(base==='airborne')blend(this.target,'air',(1-air/.73),1);
    if(base==='land'){
      const phase=this.elapsed/.16, weight=1-clamp(phase)*.75;
      blend(this.target,'land',phase,weight);
      hip=mix(hip,Math.min(0,hipOffset('land',phase)),weight);
    }
    if(base==='dash'){
      const phase=this.elapsed/this.dashDuration;
      blend(this.target,this.dashClip,phase,1);
      hip=hipOffset(this.dashClip,phase);
    }
    this.capturedFall=base==='down'&&!this.rider&&!!library[style.fall].hips;
    if(base==='down'){
      const phase=this.elapsed/Math.min(.72,library[style.fall].duration);
      blend(this.target,style.fall,phase,1);
      hip=hipOffset(style.fall,phase);
    }
    if(base==='stagger'){
      const hit=namedMotion(custom?.hit,style.hit);
      blend(this.target,hit,Math.min(library[hit].contact??.62,this.elapsed/library[hit].duration),1);
    }
    const a=disabled?null:e.action;
    const montage=a&&viewMontage(a.abilityId);
    const weapon=a&&montage&&sampleSlots(a,montage).find(s=>s.track.id===weaponSlot);
    const timing=(look??this.releasedLook)?.motion;
    if(a&&active)this.action=selectMotion(active,e.visual.weapon??'none',this.style,look);
    const strike=namedMotion(custom?.attack,this.action);
    const impact=library[strike].contact??timing?.contact??.5;
    let upper:MotionClip|null=null,phase=0;
    this.gesture='ready';
    if(this.recoverySeen&&!a)this.released=false;
    if(a?.phase==='windup'&&active){
      this.released=false;this.gesture='windup';
      const progress=clamp(a.t/Math.max(.001,a.duration));
      upper=strike==='bow'?'aim':strike;
      phase=strike==='bow'?progress:weapon?sourcePhase(weapon,library[strike].duration):progress*impact;
    }else if(a?.phase==='channel'){
      this.released=false;
      this.channelExit=true;
      this.gesture='channel';upper=channelMotion(strike);phase=(a.t/library[upper].duration)%1;
    }else if(a?.phase==='recovery'&&this.channelExit){
      // Ease from the last channel sample to locomotion, without replaying the original impact.
      this.gesture='recovery';
    }else if(this.released||a?.phase==='recovery'){
      // A delayed draw may receive release several ticks into recovery. Sample contact once first.
      const progress=this.released&&this.releaseTime===0?0:
        a?.phase==='recovery'?clamp(a.t/Math.max(.001,a.duration)):clamp(this.releaseTime/this.swingDuration);
      this.recoverySeen=a?.phase==='recovery';
      this.gesture=progress<.30?'release':'recovery';upper=strike;
      phase=weapon && progress>0 ? sourcePhase(weapon,library[strike].duration) : impact+(1-impact)*progress;
      this.releaseTime+=dt;if(this.releaseTime>=this.swingDuration)this.released=false;
    }
    if(!disabled&&upper&&upper!=='dashF'){
      const full=!this.rider&&fullBodyStrikes.has(upper)&&air===0&&(base==='idle'||upper==='bruteLeap');
      blend(this.target,upper,phase,(base==='dash'&&!full?.35:1)*(weapon?.weight??1),!full,false,undefined,!full);
      if(full){
        hip=hipOffset(upper,phase);
        if(upper==='bruteLeap')hip=Math.min(.18,hip);
      }
    }else if(!disabled&&e.visual.weapon?.startsWith('shield')){
      const guarding=e.statuses.some(s=>hasStatusDef(s.id)&&!!getStatus(s.id).guardSurface);
      if(guarding||e.inCombat)blend(this.target,'guardHold',(this.clock/library.guardHold.duration)%1,guarding?1:.55,true);
    }
    if(a?.phase==='channel'&&a.abilityId===this.pulseAbility&&this.pulseTime<.12){
      blend(this.target,strike,impact+(1-impact)*.3*this.pulseTime/.12,.40*(1-this.pulseTime/.12),true);
    }
    this.pulseTime+=dt;
    if(!disabled&&this.flinchTime<library[this.flinchClip].duration){
      const phase=this.flinchTime/library[this.flinchClip].duration;
      blend(this.target,this.flinchClip,phase,this.flinchWeight*(1-phase),true,true);
      this.flinchTime+=dt;
    }
    if(turn!==undefined && !this.rider){
      const graph=this.graph??=new StrideGraph();
      graph.advance(dt,base,this.gesture,a?.castId,a?Math.max(0,a.duration-a.t):0,this.stride,
        Math.hypot(e.vel.x,e.vel.z),turn,gaze);
      hip+=graph.layer(this.target,this.runWeight,p.fwd,p.side);
    }
    const offset=this.rider?17:0;
    // Accelerate into the contact frame and ease out of the follow-through. An instant
    // cast has no anticipation frames, so its first sample must still blend from the last pose.
    const approaching=a?.phase==='windup'?clamp(1-(a.duration-a.t)/.10):0;
    const response=this.gesture==='release'?36:20+approaching*24;
    const inertia=this.initial?1:1-Math.exp(-dt*response);
    if(!this.rider){
      const restY=this.rig.bones[1].local.y;
      this.hipY=mix(this.hipY,restY*hip,inertia);
      this.appliedHipY=restY+this.hipY;
      bones[1].position.y=this.appliedHipY;
    }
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
      const contactWeight=j===6||j===9?contactPose*.18:0;
      const detail=Math.max(contactWeight,j>=4&&j<=9&&!disabled?(upper ? .12 : .19):0);
      proc.copy(bone.quaternion);this.target[j].slerp(proc,detail);
      const previous=this.previous[j];
      if(authoredBlend!==undefined&&this.transitionAge<=authoredBlend&&authoredBlend>0){
        const u=clamp(this.transitionAge/authoredBlend);
        previous.copy(this.transitionFrom[j]).slerp(this.target[j],u*u*(3-2*u));
      }else if(this.initial||authoredBlend===0)previous.copy(this.target[j]);
      else if(this.graph){
        // Approach the timed strike sample on the last windup frames. Keep
        // instant releases rate-limited and respect explicit authored blends.
        const arrival=j>0&&j<10?approaching*approaching:0;
        this.graph.resolve(j,previous,this.target[j],dt,Math.max(inertia,arrival),j===3?17:j<3?21:31);
      }else {
        const angle=previous.angleTo(this.target[j]);
        const limit=dt*(j===3?17:j<3?21:31);
        const weight=Math.max(contactWeight,inertia);
        previous.slerp(this.target[j],angle*weight>limit?limit/angle:weight);
      }
      bone.quaternion.copy(this.previous[j]);
    }
    this.initial=false;
  }
  private restore(bones:Bone[]):void {
    if(!this.rider)bones[1].position.y=this.appliedHipY;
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
  if (joints.length === count) {
    blend(joints, asset, phase, 1);
    if(!animal&&start===1)bones[1].position.y=rig.bones[1].local.y*(1+hipOffset(asset,phase));
  }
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
    const enter = clamp(this.attackTime / .085);
    const attackWeight = enter * enter * (3 - 2 * enter) * Math.min(1, strike * 4);
    if(attack && attackWeight>0)blend(this.sample,attack,1-strike,attackWeight);
    const w=clamp(Math.max(p.amp,strike*attackWeight))*(1-p.slump);
    for(let i=0;i<this.sample.length;i++)bones[i+1].quaternion.slerp(this.sample[i],w*((i===2||i===3) ? .64 : .92));
  }
}

/** Sample an authored layer after locomotion and before the source skeleton receives its pose. */
export function axisPose(bones:Bone[],rig:RigTemplate,e:ReplicatedEntity){
  const action=e.action;
  if(!action || !e.alive)return;
  const m=viewMontage(action.abilityId);
  if(!m?.slots.length)return;
  for(const sample of sampleSlots(action,m)){
    const {segment,track,weight}=sample;
    // Imported strike timing is sampled by the locomotion mixer, including the one-frame contact hold.
    if(track.id===weaponSlot)continue;
    if(!compatibleMotion(segment.asset,rig.archetype,rig.look))continue;
    const key=segment.asset as keyof typeof library;
    const animal=Object.hasOwn(animalClips,nativeSource(String(key)));
    const count=animal?16:JOINTS,offset=!animal && rig.look==='mounted'?17:0;
    const target=bones.slice(offset+1,offset+1+count).map(b=>b.quaternion);
    if(target.length!==count)continue;
    const mask=track.bones?rig.bones.slice(offset+1,offset+1+count).map(b=>track.bones!.includes(b.name)):undefined;
    blend(target,key,sourcePhase(sample,library[key].duration),weight,track.slot==='upper',track.slot==='additive',mask);
  }
}

import * as THREE from 'three';
import { GuardBarriers } from './guardBarriers';
import { FrozenCrystals } from './frozenCrystals';
import { RecallBlades } from './recallBlades';
import {BurstMode, BurstSystem} from './upstream/linear-extended/effects/BurstSphere.js';
import {DecalType, DecalSystem} from './upstream/linear-extended/effects/GroundDecals.js';
import {frame} from './upstream/linear-extended/core/FrameUniforms.js';
import type {School,WorldView} from '../../core/types';
import type {GroundFn} from '../ground';
import {projectileFlightY} from './flightWake';
import {playerSignature} from '../signatureLayer';
import {ResidueFootprints} from './groundResidue';
import type {CastSurfaces} from './castSurfaces';
import type {AbilityLook} from '../looks';
import type {ActorManager} from '../actors';

const modes:Record<School,number>={physical:BurstMode.EARTH,fire:BurstMode.FIRE,frost:BurstMode.FROST,
  storm:BurstMode.STORM,arcane:BurstMode.STORM,holy:BurstMode.WATER,nature:BurstMode.AIR,shadow:BurstMode.AIR};
const surfaces:Record<School,number>={physical:DecalType.CRACK,fire:DecalType.SCORCH,frost:DecalType.FROST,
  storm:DecalType.ARC,arcane:DecalType.ARC,holy:DecalType.RIPPLE,nature:DecalType.FOAM,shadow:DecalType.SCORCH};
type Burst=ReturnType<BurstSystem['spawn']>;
type Phase='windup'|'release'|'travel'|'pulse'|'contact'|'residue'|'recovery'|'interrupt'|'armed';

/** Drives the source bursts and residue and emits directed contact strokes at settled hits. */
export class ReferenceTimeline {
  readonly recallBlades:RecallBlades;
  readonly frozen:FrozenCrystals;
  readonly guards:GuardBarriers;
  private readonly bursts:BurstSystem;
  private readonly decals:DecalSystem;
  private readonly position=new THREE.Vector3();
  private readonly footprints:ResidueFootprints;
  private readonly a=new THREE.Color();
  private readonly b=new THREE.Color();
  private readonly c=new THREE.Color();
  // DR uses ordinary hardware depth testing. The reference soft-fade sampler expects packed far depth
  // wherever there is no additional soft intersection; sampling an unbound texture discards the shell.
  private readonly farDepth=new THREE.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  private readonly charges=new Map<number,{caster:number;handle:Burst;height:number}>();
  private readonly flights=new Map<number,{handle:Burst;fromX:number;fromZ:number}>();
  private readonly returns=new Map<Burst,{caster:number;x:number;y:number;z:number}>();
  private readonly hammers:{mesh:THREE.Mesh;from:THREE.Vector3;caster:number;start:number;duration:number;end:THREE.Vector3}[]=[];
  private readonly spareHammers:THREE.Mesh[]=[];
  constructor(private parent:THREE.Object3D,private ground:GroundFn,private surfaces:CastSurfaces) {
    this.recallBlades=new RecallBlades(parent);
    this.frozen=new FrozenCrystals(parent);
    this.farDepth.needsUpdate=true;
    this.guards=new GuardBarriers(parent,this.farDepth);
    this.bursts=new BurstSystem(parent);
    this.decals=new DecalSystem(parent);
    this.footprints=new ResidueFootprints(this.decals.geometry,ground);
  }
  shaderSamples():THREE.Object3D[] {
    const samples:THREE.Object3D[] = [this.recallBlades.mesh,this.frozen.mesh,this.guards.sample];
    for (const pool of [this.bursts, this.decals]) {
      const release = pool.prewarm();
      try {
        for (const mesh of pool.group.children) {
          mesh.layers.set(0); // DR draws timeline bursts and residue on the HDR world pass.
          samples.push(mesh);
        }
      } finally { release(); }
    }
    return samples;
  }
  private burst(phase:Phase,x:number,y:number,z:number,mode:number,color:number,from:number,to:number,life:number,gain:number,squash=1){
    if (phase !== 'windup' && phase !== 'travel' && phase !== 'recovery') {
      from *= .65;
      to *= .65;
      life = Math.min(.14, life * .4);
    }
    const handle=this.bursts.spawn(mode,this.position.set(x,y,z),{radius:from,endRadius:to,life,
      colorA:this.a.setHex(color).multiplyScalar(.34),colorB:this.b.setHex(color),
      colorC:this.c.setHex(color).lerp(upColor,.62),squash,intensity:1.16,opacity:gain,
      turbulence:.8,displace:mode===BurstMode.EARTH?.42:.16});
    handle.mesh.layers.set(0);
    handle.material.uniforms.uSceneDepth.value=this.farDepth;
    handle.mesh.userData.timelinePhase=phase;
    handle.mesh.renderOrder=4;
    return handle;
  }
  private surface(phase:Phase,x:number,z:number,kind:number,color:number,radius:number,life:number,gain:number){
    radius *= .54;
    life = Math.min(.14, life * .22);
    const height=this.ground(x,z);
    const decal=this.decals.spawn(kind,this.position.set(x,height,z),{height,radius,life,growth:.18,width:.09,
      colorA:this.a.setHex(color).multiplyScalar(.34),colorB:this.b.setHex(color),intensity:gain*.63});
    decal.mesh.layers.set(0);
    decal.mesh.renderOrder=1;
    decal.mesh.userData.timelinePhase=phase;
    this.footprints.place(decal.mesh,decal.growth);
  }
  start(cast:number|undefined,caster:number,x:number,y:number,z:number,look:AbilityLook,seconds:number,gain:number){
    if(cast===undefined || seconds<=0 || look.timeline.stages.windup==='silent')return;
    // The wind-up marks the hand, while the release and the floor tell carry range.
    // A quick jab and a long ritual should not inflate the same body-sized shell.
    const buildup=THREE.MathUtils.smoothstep(seconds,.10,1.15);
    const radius=Math.min(.13+look.timeline.size*.044+.16*buildup,look.timeline.ultimate?.55:.42);
    const handle=this.burst('windup',x,y,z,modes[look.school],look.color,.07,radius,seconds+.1,gain*(.49+.21*buildup));
    this.charges.set(cast,{caster,handle,height:y-this.ground(x,z)});
  }
  stop(cast:number|undefined){
    if(cast===undefined)return;
    const slot=this.charges.get(cast);
    if(slot){slot.handle.age=slot.handle.life;slot.handle.mesh.visible=false;this.charges.delete(cast);}
  }
  release(x:number,y:number,z:number,look:AbilityLook,gain:number){
    const t=look.timeline;
    this.burst('release',x,y,z,modes[look.school],look.color,.15,t.size*.33,.19,gain*.7,t.form==='crush'?.38:1);
  }
  travel(id:number,x:number,y:number,z:number,look:AbilityLook,gain:number){
    const handle=this.burst('travel',x,y,z,modes[look.school],look.color,.16,.31,.42,gain);
    this.flights.set(id,{handle,fromX:x,fromZ:z});
  }
  recovery(x:number,y:number,z:number,look:AbilityLook,gain:number){
    this.burst('recovery',x,y,z,BurstMode.AIR,look.color,.50,.075,.18,gain*.80);
  }
  contact(x:number,y:number,z:number,school:School,color:number,look:AbilityLook|undefined,gain:number,yaw:number,seed:number){
    const size=look?.timeline.size??1.75,stone=look?.timeline.form==='crush'&&school==='physical';
    this.surfaces.hit(x,stone?this.ground(x,z)+.13:y,z,yaw,school,color,size*.46,gain,stone,Math.min(.14,(stone?.39:.27)*.4),seed);
    this.surface('residue',x,z,surfaces[school],stone?0xf2ad67:color,size*.56,stone?.92:.63,gain*.82);
  }
  reposition(from:{x:number;z:number},to:{x:number;z:number},height:number,thrown:boolean,gain:number){
    const color=thrown?0xd6a06a:0xb993ff;
    const mode=thrown?BurstMode.EARTH:BurstMode.AIR;
    this.burst('release',from.x,this.ground(from.x,from.z)+height,from.z,mode,color,.95,.16,.32,gain);
    this.burst('contact',to.x,this.ground(to.x,to.z)+(thrown?.22:height),to.z,mode,color,.18,thrown?1.6:1.1,.35,gain,thrown?.50:1);
    this.surface('residue',to.x,to.z,thrown?DecalType.CRACK:DecalType.RIPPLE,color,thrown?1.9:1.3,.64,gain);
  }
  discharge(x:number,z:number,radius:number,consumed:boolean,gain:number){
    const color=consumed?0x8bdcff:0xadbafa;
    this.burst('pulse',x,this.ground(x,z)+.57,z,BurstMode.STORM,color,.26,radius*1.25,.4,gain,.7);
    this.surface('residue',x,z,DecalType.ARC,color,radius*2,.9,gain);
  }
  coin(x:number,z:number,gain:number){
    const y=this.ground(x,z);
    this.burst('contact',x,y+.16,z,BurstMode.EARTH,0xffcb5a,.22,.82,.29,gain,.35);
    this.surface('residue',x,z,DecalType.RIPPLE,0xffcb5a,2.3,.55,gain);
  }
  blast(x:number,z:number,radius:number,school:School,color:number,gain:number){
    const y=this.ground(x,z);
    this.burst('contact',x,y+.55,z,modes[school],color,.35,radius*1.25,.46,gain,.72);
    this.surface('residue',x,z,surfaces[school],color,radius*1.65,.85,gain);
  }
  drain(caster:number,x:number,y:number,z:number,gain:number){
    this.burst('pulse',x,y,z,BurstMode.AIR,0xb57ce8,1.32,.14,.40,gain,.9);
    const orb=this.burst('travel',x,y,z,BurstMode.STORM,0xdb9dff,.24,.31,.30,gain);
    this.returns.set(orb,{caster,x,y,z});
  }
  returnHammer(geometry:THREE.BufferGeometry,material:THREE.Material,caster:number,from:THREE.Vector3,end:THREE.Vector3,start:number,duration:number,gain:number){
    const mesh=this.spareHammers.pop()??new THREE.Mesh(geometry,material);
    mesh.name='Returning gavel';mesh.scale.setScalar(2.1);mesh.position.copy(from);this.parent.add(mesh);
    this.hammers.push({mesh,caster,from:from.clone(),end:end.clone(),start,duration:Math.max(.001,duration)});
    this.burst('contact',from.x,from.y,from.z,BurstMode.EARTH,0xffcb68,.16,1.45,.28,gain);
  }
  private retireHammer(i:number){
    const {mesh}=this.hammers[i];mesh.removeFromParent();this.spareHammers.push(mesh);this.hammers.splice(i,1);
  }
  freezing(x:number,y:number,z:number,radius:number,gain:number,applied:boolean){
    const ice=0x94ddff;
    this.burst('pulse',x,y,z,BurstMode.FROST,ice,applied?radius*1.9:radius,applied?radius:.12,.35,gain,applied?1.25:.72);
    if(applied)this.surface('residue',x,z,DecalType.FROST,ice,radius*2,.7,gain);
  }
  blessing(x:number,y:number,z:number,radius:number,cue:'bloom'|'vow',gain:number){
    const bloom=cue==='bloom', color=bloom?0x73e39a:0xffcf72;
    this.burst('contact',x,y,z,bloom?BurstMode.AIR:BurstMode.WATER,color,.12,radius*1.8,.4,gain,bloom?1.15:.55);
    this.surface('residue',x,z,bloom?DecalType.FOAM:DecalType.RIPPLE,color,radius*2.3,.62,gain);
  }
  support(x:number,y:number,z:number,color:number,radius:number,gain:number,inward=false){
    this.burst('contact',x,y,z,BurstMode.WATER,color,inward?radius:.12,inward?.08:radius,.39,gain*.88);
    if(!inward)this.surface('residue',x,z,DecalType.RIPPLE,color,radius*1.28,.56,gain);
  }
  pulse(x:number,y:number,z:number,color:number,gain:number,school:School='storm'){
    this.burst('pulse',x,y,z,modes[school],color,.25,1.27,.34,gain,.8);
  }
  interrupt(x:number,y:number,z:number,color:number,gain:number){
    this.burst('interrupt',x,y,z,BurstMode.FROST,color,1.03,.08,.26,gain);
  }
  landing(x:number,z:number,radius:number,school:School,color:number,gain:number){
    this.burst('armed',x,this.ground(x,z)+.22,z,modes[school],color,.24,Math.min(radius,2.4),.37,gain,.56);
    this.surface('residue',x,z,surfaces[school],color,radius*.86,.81,gain);
  }
  update(dt:number,world:WorldView,actors:ActorManager,reducedFlash=false,paintedFlights?:ReadonlySet<number>){
    this.recallBlades.update(dt,actors,reducedFlash);
    for(let i=this.hammers.length-1;i>=0;i--){
      const h=this.hammers[i], t=THREE.MathUtils.clamp((world.time-h.start)/h.duration,0,1);
      if(t>=1){this.retireHammer(i);continue;}
      actors.get(h.caster)?.socket('handR',h.end);
      h.mesh.position.lerpVectors(h.from,h.end,t);h.mesh.position.y+=Math.sin(t*Math.PI)*.4;
      h.mesh.rotation.set(t*Math.PI*3,Math.atan2(h.end.x-h.from.x,h.end.z-h.from.z),.32,'YXZ');
    }
    frame.uTime.value+=dt;frame.uDelta.value=dt;
    for(const [id,{caster,handle,height}] of this.charges){
      const e=world.getEntity(caster),action=e?.action;
      if(!e || action?.castId!==id || action.phase!=='windup'){this.stop(id);continue;}
      const socket=actors.get(caster)?.castPoint(this.position);
      const lift=.06+.045*THREE.MathUtils.smoothstep(action.t,0,action.duration);
      handle.mesh.position.set((socket?.x??e.pos.x)+.11*Math.sin(action.yaw),
        (socket?.y??this.ground(e.pos.x,e.pos.z)+height)+lift,(socket?.z??e.pos.z)+.11*Math.cos(action.yaw));
      // The source shader dissolves late in its lifetime. Hold the charge together until real release.
      handle.life=Math.max(.05,action.duration);
      handle.age=Math.max(0,action.t*.43-dt);
    }
    for(const [id,{handle,fromX,fromZ}] of this.flights){
      const p=world.projectiles.find(p=>p.id===id);
      if(!p){handle.age=handle.life;this.flights.delete(id);continue;}
      // A sampled wake carries its own core. Restore the generic glow on any frame where
      // the timeline did not submit that clip (trim, expiry or pool saturation).
      handle.mesh.visible=!paintedFlights?.has(id);
      if(handle.mesh.visible)handle.mesh.position.set(p.pos.x,
        projectileFlightY(p,this.ground,p.pos.x,p.pos.z,fromX,fromZ,p.team==='party'&&!!playerSignature(p.abilityId)),p.pos.z);
      handle.age=Math.min(handle.life*.48,handle.age);
    }
    for(const [orb,start] of this.returns){
      const caster=actors.get(start.caster);
      if(!caster)orb.age=orb.life;
      else{
        const t=Math.min(1,(orb.age+dt)/orb.life);
        orb.mesh.position.set(start.x+(caster.x-start.x)*t,
          start.y+(caster.chestY()-start.y)*t+.45*Math.sin(Math.PI*t),start.z+(caster.z-start.z)*t);
      }
      if(orb.age+dt>=orb.life)this.returns.delete(orb);
    }
    this.bursts.update(dt);this.decals.update(dt);this.footprints.update();
  }
  reset(){while(this.hammers.length)this.retireHammer(this.hammers.length-1);this.guards.clear();this.frozen.clear();this.recallBlades.clear();this.charges.clear();this.flights.clear();this.returns.clear();this.bursts.clear();this.decals.clear();this.footprints.clear();}
  dispose(){this.reset();this.guards.dispose();this.frozen.dispose();this.recallBlades.dispose();this.bursts.dispose();this.footprints.dispose();this.decals.dispose();this.farDepth.dispose();}
}
const upColor=new THREE.Color(0xfff0d4);

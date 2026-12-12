import * as THREE from 'three';
import type { Projectile } from '../../core/types';
import type { GroundFn } from '../ground';

/** Same dungeon-space height for the gameplay missile, its luminous core and its wake. */
export function projectileFlightY(shot:Projectile, floor:GroundFn, x:number,z:number,fromX:number,fromZ:number,signature:boolean) {
  if(signature)return floor(x,z)+.85+(shot.def.lob?2*Math.sin(Math.PI*shot.progress):0);
  if(!shot.def.lob && !shot.lobTarget)return floor(x,z)+1.1;
  const k=THREE.MathUtils.clamp(shot.progress,0,1), dest=shot.lobTarget;
  const distance=dest?Math.max(1,Math.hypot(dest.x-fromX,dest.z-fromZ)):1;
  const y0=floor(fromX,fromZ),y1=dest?floor(dest.x,dest.z):y0;
  return (y0+1.1)*(1-k)+(y1+.25)*k+4*k*(1-k)*THREE.MathUtils.clamp(distance*.3,1.2,4.5);
}

/** Fixed history in dungeon space. Sample backwards by distance: a turn is a bend in
 * the ribbon, a teleport is a new stroke, and rendering a paused frame adds no length. */
export class FlightWake {
  private readonly samples=Array.from({length:16},()=>new THREE.Vector3());
  private readonly times=new Float64Array(16);
  private next=0;
  private count=0;
  private index(back:number) { return (this.next-1-back+32)%16; }
  length=0;
  record(point:THREE.Vector3,time:number,speed:number,limit:number) {
    let add=true;
    if(this.count){
      const i=this.index(0),dt=time-this.times[i],dist=this.samples[i].distanceTo(point);
      if(dt<0 || dt>.24 || dist>Math.max(.8,speed*Math.max(dt,1/60)*1.75+.25)) this.count=0;
      else if(dt===0 || dist<.015) {
        // Keep the time of a stationary point: the old tail must drain away behind it.
        if(dt===0)this.samples[i].copy(point);
        add=false;
      }
    }
    if(add){
      this.samples[this.next].copy(point);this.times[this.next]=time;
      this.next=(this.next+1)%16;this.count=Math.min(16,this.count+1);
    }
    const cut=time-.135;
    this.length=0;
    for(let j=1;j<this.count;j++){
      const i=this.index(j),newer=this.index(j-1),until=this.times[newer];
      if(until<=cut)break;
      const fraction=THREE.MathUtils.clamp((until-cut)/Math.max(.0001,until-this.times[i]),0,1);
      this.length+=fraction*this.samples[i].distanceTo(this.samples[newer]);
      if(this.length>=limit){this.length=limit;break;}
    }
  }
  sample(behind:number,out:THREE.Vector3) {
    if(!this.count)return out.set(0,0,0);
    let remaining=Math.min(this.length,Math.max(0,behind));
    out.copy(this.samples[this.index(0)]);
    for(let j=1;j<this.count && remaining>0;j++){
      const prev=this.samples[this.index(j)],length=out.distanceTo(prev);
      if(remaining<=length)return out.lerp(prev,remaining/length);
      remaining-=length;out.copy(prev);
    }
    return out;
  }
}

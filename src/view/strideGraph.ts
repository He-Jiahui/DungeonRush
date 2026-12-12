import { MathUtils, Quaternion, Vector3 } from 'three';
import type { Gesture, Travel } from './characterMotion';

type Stance = 'rest' | 'start' | 'stride' | 'brake' | 'pivot' | 'free';
type Marker = 'left' | 'right' | 'land' | 'contact';
const x = new Vector3(1,0,0), y = new Vector3(0,1,0), z = new Vector3(0,0,1);
const q = new Quaternion(), delta = new Quaternion(), identity = new Quaternion();
const clamp = MathUtils.clamp;
const grounded = (t:Travel) => t==='idle' || t==='walk' || t==='run';

function travelTime(from:Travel, to:Travel) {
  if(to==='land')return .053;
  if(to==='takeoff'||to==='dash'||to==='stagger')return .047;
  if(from==='dash'||from==='stagger')return .14;
  if(to==='down')return .095;
  if(to==='idle')return .18;
  if(from==='idle')return .094;
  return .075;
}

function upperTime(from:Gesture, to:Gesture, windup:number) {
  if(to==='release')return from==='windup'?0:.046;
  if(to==='windup')return Math.min(.11,windup*.55);
  if(to==='channel')return .086;
  if(to==='ready')return from==='recovery'?.135:.17;
  return 0;
}

// A new edge starts from what was displayed, even if the previous edge
// never finished. Capture the last local rotation increment, not Euler rates.
class JointArc {
  private readonly origin=new Quaternion();
  private readonly velocity=new Quaternion();
  private readonly carry=new Quaternion();
  private lastDt=0;
  private duration=0;
  private elapsed=0;

  apply(current:Quaternion, target:Quaternion, edge:number|undefined, dt:number, response:number, limit:number) {
    if(edge!==undefined){
      this.duration=edge;
      this.elapsed=0;
      this.origin.copy(current);
      // Hold at most 35 ms of outgoing momentum, then settle into the new clip.
      const seconds=Math.min(.035,edge*.35);
      this.carry.copy(identity).slerp(this.velocity,Math.min(seconds/Math.max(.001,this.lastDt),
        .28/Math.max(.001,identity.angleTo(this.velocity)))).normalize();
    }
    this.elapsed+=dt;
    delta.copy(current).invert();
    if(this.elapsed<this.duration){
      const t=this.elapsed/this.duration;
      const f=1-Math.exp(-this.elapsed/Math.min(.035,this.duration*.35));
      q.copy(identity).slerp(this.carry,f).premultiply(this.origin).slerp(target,t*t*(3-2*t));
    }else q.copy(current).slerp(target,response);
    current.rotateTowards(q,dt*limit);
    this.velocity.copy(delta).multiply(current).normalize();
    this.lastDt=dt;
  }
}

/** Extra presentation channels on the fitted humanoid, never a simulation clock. */
export class StrideGraph {
  stance:Stance='rest';
  readonly markers:Marker[]=[];
  private readonly joints=Array.from({length:14},()=>new JointArc());
  private travel:Travel='idle';
  private gesture:Gesture='ready';
  private cast?:number;
  private stride=0;
  private age=0;
  private turn=0;
  private gaze=0;
  private lowerEdge?:number;
  private upperEdge?:number;

  advance(dt:number, travel:Travel, gesture:Gesture, cast:number|undefined, remaining:number,
    stride:number, speed:number, yawError:number, gaze:number) {
    this.markers.length=0;
    const changing=travel!==this.travel;
    const action=gesture!==this.gesture || cast!==this.cast;
    this.lowerEdge=changing?travelTime(this.travel,travel):undefined;
    this.upperEdge=action?upperTime(this.gesture,gesture,remaining):
      gesture==='ready'||!grounded(travel)?this.lowerEdge:undefined;
    if(gesture==='release'&&(this.gesture!=='release'||(cast!==undefined&&this.cast!==undefined&&cast!==this.cast)))
      this.markers.push('contact');
    if(changing&&travel==='land')this.markers.push('land');
    if(grounded(travel)&&speed>.3&&(stride>=.5)!==(this.stride>=.5))this.markers.push(stride>=.5?'left':'right');
    this.travel=travel;this.gesture=gesture;this.cast=cast;this.stride=stride;
    this.turn=MathUtils.damp(this.turn,clamp(yawError*1.7,-1,1),18,dt);
    this.gaze=MathUtils.damp(this.gaze,clamp(gaze,-.95,.95),16,dt);
    this.age+=dt;
    let next:Stance;
    if(!grounded(travel))next='free';
    else if(speed>.32){
      const settled=this.stance==='stride'||(this.stance==='start'&&this.age>=.23);
      next=settled?'stride':'start';
    }else if(this.stance==='stride'||this.stance==='start'||(this.stance==='brake'&&this.age<.28))next='brake';
    else next=Math.abs(this.turn)>.13?'pivot':'rest';
    if(next!==this.stance){this.age=0;this.stance=next;}
  }

  // Target indices follow the 14 mapped joints, excluding the root. Keep
  // the grip, elbows and released strike out of the additive locomotion mask.
  layer(target:Quaternion[], run:number, forward:number, side:number) {
    if(this.stance==='free')return 0;
    const push=this.stance==='start'?Math.sin(this.age*Math.PI/.23):0;
    const stop=this.stance==='brake'?Math.sin(this.age*Math.PI/.28):0;
    const brace=this.stance==='pivot'?Math.abs(this.turn):0;
    const lean=push*.32-stop*.27+run*.16;
    const ready=this.gesture==='ready';
    const wind=this.gesture==='channel'||this.gesture==='windup';
    const look=ready||wind?this.gaze:0;
    const drive=ready?1:.27;
    target[1].multiply(q.setFromAxisAngle(x,lean*forward*drive));
    target[1].multiply(q.setFromAxisAngle(z,(-lean*side-.15*this.turn)*drive));
    target[2].multiply(q.setFromAxisAngle(y,(.25*this.turn+.22*look)*drive));
    target[3].multiply(q.setFromAxisAngle(y,.58*look));
    target[3].multiply(q.setFromAxisAngle(x,-.56*lean*forward*drive));
    const crouch=stop*.54+push*.32+brace*.28;
    for(let j=10;j<=12;j+=2){
      const pivot=(j===10?-1:1)*this.turn*brace;
      target[j].multiply(q.setFromAxisAngle(x,-crouch*.5+pivot*.22));
      target[j+1].multiply(q.setFromAxisAngle(x,crouch));
    }
    return -.12*crouch*crouch;
  }

  resolve(j:number, current:Quaternion, target:Quaternion, dt:number, response:number, limit:number) {
    const upper=j>0&&j<10;
    this.joints[j].apply(current,target,upper?this.upperEdge:this.lowerEdge,dt,response,limit);
  }
}

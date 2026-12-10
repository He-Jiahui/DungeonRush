import {Vector3} from 'three/src/math/Vector3.js';
import {unzlibSync} from 'fflate';
import data from '../../assets/greywolf/collision.json';
import type {SourceNav,SourcePhysics} from '../../assets/greywolf/library';
import * as source from '../../assets/greywolf/physics';
import type {DungeonLayout,Vec2} from '../core/types';

type Point=Vec2;
type Cave={x:number;z:number;width:number;height:number;unit:number;palette:number[];cells:string};
type RecordData={bounds:{min:number[];max:number[]};navOptions:object;colliders:string;cave?:Cave};
function inflate(s:string){return unzlibSync(Uint8Array.from(atob(s),c=>c.charCodeAt(0)));}
const instances=new WeakMap<DungeonLayout,GreyWolfPhysics>();
const navigationByMap=new Map<string,SourceNav>();
// A DungeonRush hero has a 0.45 m combat footprint. The source mover's standing
// hero is 0.36 m wide in radius; damage queries continue to use the combat footprint.
const movementRadius=(radius:number)=>radius*(.36/.45);

/** Static geometry can be recreated on a headless server from the exact authored boxes.
 * Physics always sees source metres. Dungeon XZ and its replicated foot height travel together. */
export class GreyWolfPhysics {
  private readonly physics:SourcePhysics;
  private readonly a=new Vector3();
  private readonly b=new Vector3();
  private readonly bodies=new WeakMap<Vec2,{feet:Vector3;vy:number}>();
  private readonly offsetX:number;
  private readonly offsetZ:number;
  private readonly heightAt:(x:number,z:number)=>number;
  constructor(private readonly layout:DungeonLayout,id:string,private readonly record:RecordData) {
    const c=record.cave;
    if(c){
      const values=inflate(c.cells);
      this.heightAt=(x,z)=>{
        const col=Math.floor((x-c.x)/c.unit),row=Math.floor((z-c.z)/c.unit);
        return col>=0&&row>=0&&col<c.width&&row<c.height?c.palette[values[row*c.width+col]]:0;
      };
    }else{
      const surfaces:Record<string,(x:number,z:number)=>number>={outpost:source.outpostHeight,courtyard:source.yardHeight,
        huangquan_ferry:source.huangquanHeight,yanluo_hall:source.yanluoHeight,sunken_bell_mine:()=>0};
      this.heightAt=surfaces[id];
    }
    this.offsetX=Math.floor(record.bounds.min[0])-1;
    this.offsetZ=Math.floor(record.bounds.min[2])-1;
    this.physics=source.createPhysics({bounds:record.bounds,heightAt:this.heightAt,
      colliders:JSON.parse(new TextDecoder().decode(inflate(record.colliders)))});
  }
  private feet(p:Point,out:Vector3) {
    const x=p.x+this.offsetX,z=p.z+this.offsetZ;
    if(Number.isFinite(p.y))return out.set(x,p.y!,z);
    const cellX=Math.floor((p.x-this.layout.origin.x)/this.layout.cell);
    const cellZ=Math.floor((p.z-this.layout.origin.z)/this.layout.cell);
    const expected=this.layout.elevation?.[cellZ*this.layout.cols+cellX]??this.heightAt(x,z);
    return out.set(x,this.physics.groundAt(x,z,expected+.5).y,z);
  }
  private local(p:Vector3):Point{return {x:p.x-this.offsetX,y:p.y,z:p.z-this.offsetZ};}
  private navigation(radius?:number){
    // Enemy and party capsule widths differ. A path through a shoulder-wide doorway must fit
    // the same cylinder the movement solver sweeps, including at the source cave's sharp bends.
    const key=`${this.layout.dungeonId}/${radius??'default'}`;
    let nav=navigationByMap.get(key);
    if(!nav){nav=this.physics.buildNav({...this.record.navOptions,...(radius!==undefined&&{radius:movementRadius(radius)})});navigationByMap.set(key,nav);}
    return nav;
  }
  walkable(p:Point,r:number) {
    r=movementRadius(r);
    const feet=this.feet(p,this.a),{min,max}=this.record.bounds;
    return feet.x>=min[0]+r&&feet.z>=min[2]+r&&feet.x<=max[0]-r&&feet.z<=max[2]-r&&
      this.physics.capsuleFree(feet,Math.max(r,.001),1.7,.38);
  }
  nearest(p:Point,r:number):Point|null{
    if(this.walkable(p,r))return this.local(this.a);
    const nearest=this.navigation().nearest(this.feet(p,this.a));
    if(!nearest)return null;
    const target=this.local(nearest);
    return this.walkable(target,r)?target:null;
  }
  sight(p:Point,q:Point){
    const a=this.feet(p,this.a),b=this.feet(q,this.b);a.y+=1.35;b.y+=1.35;
    return this.physics.lineClear(a,b,true);
  }
  ray(p:Point,yaw:number,distance:number){
    const a=this.feet(p,this.a);a.y+=1.35;
    return this.physics.raycast(a,this.b.set(Math.sin(yaw),0,Math.cos(yaw)),distance)?.t??distance;
  }
  move(p:Point,dx:number,dz:number,r:number,elapsed?:number){
    let body=this.bodies.get(p);
    if(!body){body={feet:new Vector3(),vy:0};this.bodies.set(p,body);}
    const dt=elapsed||1/60, feet=this.feet(p,body.feet);
    const requestedX=dx,requestedZ=dz;
    if(this.record.cave && (dx||dz)){
      // These galleries have two walkable floors separated by a vertical shaft. Combat
      // strafing and body separation use the same supported step as the route planner.
      const fromY=feet.y;
      const supported=(x:number,z:number)=>this.physics.groundAt(x,z,fromY+.38).y>=fromY-.5;
      if(supported(feet.x,feet.z)&&!supported(feet.x+dx,feet.z+dz)){
        if(supported(feet.x+dx,feet.z))dz=0;
        else if(supported(feet.x,feet.z+dz))dx=0;
        else dx=dz=0;
      }
    }
    const vy=elapsed?body.vy-22*dt:0;
    this.b.set(dx/dt,vy,dz/dt);
    const hit=this.physics.moveCapsule(feet,this.b,dt,{radius:movementRadius(r),height:1.7,stepHeight:.38});
    if(elapsed)body.vy=hit.grounded?0:this.b.y;
    const mx=feet.x-this.offsetX-p.x,mz=feet.z-this.offsetZ-p.z;
    p.x=feet.x-this.offsetX;p.y=feet.y;p.z=feet.z-this.offsetZ;
    return {blockedX:dx!==requestedX||hit.hitWall&&Math.abs(dx-mx)>1e-4,blockedZ:dz!==requestedZ||hit.hitWall&&Math.abs(dz-mz)>1e-4};
  }
  path(p:Point,q:Point,radius?:number){
    return this.navigation(radius).findPath(this.feet(p,this.a),this.feet(q,this.b))?.map(node=>this.local(node))??null;
  }
  reachable(p:Point,q:Point){
    const nav=this.navigation(),component=nav.componentOf(this.feet(p,this.a));
    return component>=0&&component===nav.componentOf(this.feet(q,this.b));
  }
  segment(p:Point,q:Point,r:number){
    const a=this.feet(p,this.a),end=this.feet(q,this.b).y;
    const dx=q.x-p.x,dz=q.z-p.z,steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.25));
    const opts={radius:Math.max(.02,movementRadius(r)),height:1.7,stepHeight:.38};
    for(let i=1;i<=steps;i++){
      const fromY=a.y;
      this.b.set(dx/steps,0,dz/steps);
      const result=this.physics.moveCapsule(a,this.b,1,opts);
      if(result.hitWall || Math.abs(a.x-this.offsetX-p.x-i*dx/steps)>.08 || Math.abs(a.z-this.offsetZ-p.z-i*dz/steps)>.08)return false;
      // A horizontal velocity alone can cross thin air at the same height. Match the feet
      // to a real support after every sample, so path smoothing cannot cut across a pit.
      const ground=this.physics.groundAt(a.x,a.z,fromY+opts.stepHeight).y;
      if(Math.abs(ground-fromY)>.5)return false;
      a.y=ground;
    }
    return Math.abs(a.y-end)<.45;
  }
}

export function greyWolfPhysics(layout:DungeonLayout) {
  if(!layout.dungeonId?.startsWith('gw.'))return null;
  const id=layout.dungeonId.slice(3),record=(data as Record<string,RecordData>)[id];
  if(!record)return null;
  let world=instances.get(layout);
  if(!world){world=new GreyWolfPhysics(layout,id,record);instances.set(layout,world);}
  return world;
}

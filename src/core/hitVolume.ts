import type {Vec2} from './types';

export type VolumePrimitive='sphere'|'cylinder'|'sector'|'box';
export interface VolumeLayer {
  kind:VolumePrimitive; operation:'add'|'subtract'; x:number;y:number;z:number;yaw:number;
  radius:number;height:number;width:number;length:number;arc:number;
}
export function volumeLayer(kind:VolumePrimitive='cylinder',operation:VolumeLayer['operation']='add'):VolumeLayer {
  return {kind,operation,x:0,y:0,z:0,yaw:0,radius:operation==='add'?3:1,height:3,width:3,length:4,arc:90};
}
/** Coordinates are metres in the anchor's local space. Subtractive layers cut safe holes in the entire union. */
export function insideVolume(layers:readonly VolumeLayer[],x:number,y:number,z:number){
  let included=false;
  for(const l of layers){
    const dx=x-l.x,dy=y-l.y,dz=z-l.z,angle=l.yaw*Math.PI/180;
    const side=dx*Math.cos(angle)-dz*Math.sin(angle),forward=dx*Math.sin(angle)+dz*Math.cos(angle);
    const rr=side*side+forward*forward;
    const inside=l.kind==='sphere'?rr+dy*dy<=l.radius*l.radius:
      Math.abs(dy)<=l.height/2&&(l.kind==='box'?Math.abs(side)<=l.width/2&&Math.abs(forward)<=l.length/2:
      rr<=l.radius*l.radius&&(l.kind==='cylinder'||Math.abs(Math.atan2(side,forward))<=l.arc*Math.PI/360));
    if(inside&&l.operation==='subtract')return false;
    if(inside)included=true;
  }
  return included;
}
export function volumeContact(layers:readonly VolumeLayer[],origin:Vec2,yaw:number,pos:Vec2,height:number){
  const x=pos.x-origin.x,z=pos.z-origin.z;
  return insideVolume(layers,x*Math.cos(yaw)-z*Math.sin(yaw),height,x*Math.sin(yaw)+z*Math.cos(yaw));
}

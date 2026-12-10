import { angleDiff, clamp, DEG, yawTo } from './math';
import type { ResolvedShape, Vec2 } from './types';

/** A point on the striking band near the listener, including lanes whose origin is outside the court. */
export function waveContact(shape:ResolvedShape,listener:Vec2):Vec2 {
  const {pos,yaw}=shape;
  if(shape.kind==='line'){
    const dx=Math.sin(yaw), dz=Math.cos(yaw);
    const along=clamp((listener.x-pos.x)*dx+(listener.z-pos.z)*dz,0,shape.length??0);
    return {x:pos.x+dx*along,z:pos.z+dz*along};
  }
  let heading=yawTo(pos,listener);
  let radius=shape.radius===undefined?0:shape.radius*.5;
  if(shape.kind==='ring')radius=((shape.inner??0)+(shape.outer??0))*.5;
  if(shape.kind==='cone'){
    const half=(shape.arcDeg??0)*DEG*.5;
    heading=yaw+clamp(angleDiff(yaw,heading),-half,half);
    radius=(shape.range??0)*.6;
  }
  return {x:pos.x+Math.sin(heading)*radius,z:pos.z+Math.cos(heading)*radius};
}

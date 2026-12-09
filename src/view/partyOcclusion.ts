type Point3 = {x:number;y:number;z:number};

/** How much of an ally to draw when its torso covers the line from the lens to the controlled hero. */
export function partySightOpacity(camera:Point3, focus:Point3, x:number, chest:number, z:number, width:number) {
  const dx=focus.x-camera.x, dy=focus.y-camera.y, dz=focus.z-camera.z;
  const length2=dx*dx+dy*dy+dz*dz;
  if(length2<1) return 1;
  const rx=x-camera.x, ry=chest-camera.y, rz=z-camera.z;
  const along=(rx*dx+ry*dy+rz*dz)/length2;
  if(along<=0 || along>=1) return 1;
  const distance=Math.hypot(rx-dx*along,(ry-dy*along)*.65,rz-dz*along);
  const blend=Math.max(0,Math.min(1,(distance/width-.35)/.65));
  return .24+.76*blend*blend*(3-2*blend);
}

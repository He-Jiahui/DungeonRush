import { BufferGeometry, Float32BufferAttribute } from 'three';

/** Distance to the scuffed earth between the Wardrings, in metres. There is no painted rim around the arena. */
export function wardTrailDistance(x:number,z:number) {
  if(x<78 && z>126)return Math.hypot(x-44-.95*Math.sin((z-132)*.15), Math.max(0,132-z,z-169));
  if(x>98 && x<153 && z<62)return Math.hypot(x-128-.52*Math.sin(z*.2), Math.max(0,26-z,z-58));
  return Math.hypot(z-74-1.22*Math.sin((x-104)*.113), Math.max(0,102-x,x-151));
}

// Three curved blades on different planes plus a short folded shoot. Ten triangles, the same
// budget as the former two parallel blades. Width and curvature are authored in clump space.
export function wardTuft() {
  const pos:number[]=[],index:number[]=[];
  for(const [angle,ox,oz,h,hw,reach] of [[.31,-.08,.05,1,.075,.40],[2.61,.07,.04,.78,.070,.43],
    [4.54,-.04,-.07,.66,.067,.36]]) {
    const a=Math.cos(angle),b=Math.sin(angle),i=pos.length/3;
    for(const [y,r,width] of [[0,0,hw],[h*.54,reach*.26,hw*.66]]) {
      const x=ox+a*r,z=oz+b*r;
      pos.push(x-b*width,y,z+a*width,x+b*width,y,z-a*width);
    }
    pos.push(ox+a*reach,h,oz+b*reach);
    index.push(i,i+1,i+2,i+2,i+1,i+3,i+2,i+3,i+4);
  }
  const i=pos.length/3;pos.push(.02,0,-.04,.13,0,.01,.22,.48,.08);index.push(i,i+1,i+2);
  const geometry=new BufferGeometry();geometry.setAttribute('position',new Float32BufferAttribute(pos,3));
  geometry.setIndex(index);geometry.computeVertexNormals();return geometry;
}

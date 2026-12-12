import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import { hash2, smoothstep, valueNoise, type Disposer } from '../util';

/** Put scale and use back into the repeating masonry. Sample shared world corners, including
 * open door thresholds, so adjacent one-metre floor quads never acquire a checkerboard seam. */
export function wearMasonry(l:DungeonLayout,g:T.BufferGeometry,mat:T.MeshStandardMaterial) {
  const forge=l.dungeonId==='dg.emberfall';
  if(!forge && l.dungeonId!=='dg.reliquary')return;
  const w=l.cols+1,h=l.rows+1;
  const doors=new Set(l.doors.flatMap(door=>door.cells));
  const floor=(x:number,z:number)=>x>=0&&z>=0&&x<l.cols&&z<l.rows&&(l.tiles[z*l.cols+x]===1||doors.has(z*l.cols+x));
  const contact=new Float32Array(w*h);
  for(const prop of l.props) {
    if(!prop.solid && prop.kind!=='brazier')continue;
    const cx=(prop.pos.x-l.origin.x)/l.cell,cz=(prop.pos.z-l.origin.z)/l.cell;
    const radius=Math.max(1.2,Math.min(3.6,prop.scale*1.6+.6))/l.cell;
    for(let z=Math.max(0,Math.floor(cz-radius));z<=Math.min(h-1,cz+radius);z++)
      for(let x=Math.max(0,Math.floor(cx-radius));x<=Math.min(w-1,cx+radius);x++) {
        const f=1-smoothstep(Math.hypot(x-cx,z-cz)/radius);
        contact[z*w+x]=Math.max(contact[z*w+x],f);
      }
  }
  const colors=g.getAttribute('color'),pos=g.getAttribute('position');
  const cache=new Float32Array(w*h*3);
  for(let i=0;i<pos.count;i++) {
    const x=pos.getX(i),z=pos.getZ(i),cx=Math.round((x-l.origin.x)/l.cell),cz=Math.round((z-l.origin.z)/l.cell),k=cz*w+cx,j=k*3;
    if(!cache[j]) {
      let occlusion=0;
      for(const [dx,dz] of [[-1,-1],[1,-1],[-1,1],[1,1]]) {
        const ox=dx<0?-1:0,oz=dz<0?-1:0;
        occlusion+=(floor(cx+ox,cz+oz)?0:.18)+(floor(cx+ox+dx,cz+oz+dz)?0:.07);
      }
      const shelter=Math.min(1,occlusion+contact[k]*.60);
      const age=.67*valueNoise(x*.156,z*.156)+.33*valueNoise(x*.55+9,z*.55);
      const open=1-smoothstep(shelter), light=.87+.17*age+.05*open;
      // Carbon and iron dust along the foundry margins; cold, mineral-stained seams in the nave.
      cache[j]=light*(1-shelter*(forge?.28:.46));
      cache[j+1]=light*(1-shelter*(forge?.42:.29));
      cache[j+2]=light*(1-shelter*(forge?.51:.32));
    }
    colors.setXYZ(i,cache[j],cache[j+1],cache[j+2]);
  }
  mat.vertexColors=true; mat.userData.masonryWear=true;
}

/** Opaque stone and metal set into the floor. Highest corner is 1.6 cm; the hostile cue plane is
 * 5 cm above the floor. No extra light, decal slot, collision or shadow caster. One draw per hall. */
export function masonryInlays(l:DungeonLayout,root:T.Group,d:Disposer) {
  const forge=l.dungeonId==='dg.emberfall';
  if(!forge&&l.dungeonId!=='dg.reliquary')return;
  const p:number[]=[],c:number[]=[],ix:number[]=[];
  const color=new T.Color();
  function quad(corners:number[],hex:number,variation=1) {
    const i=p.length/3;p.push(...corners);ix.push(i,i+1,i+2,i,i+2,i+3);
    color.setHex(hex).multiplyScalar(variation);
    for(let n=0;n<4;n++)c.push(color.r,color.g,color.b);
  }
  function plate(x:number,z:number,hx:number,hz:number,y:number,hex:number,variation=1) {
    quad([x-hx,y,z-hz,x-hx,y,z+hz,x+hx,y,z+hz,x+hx,y,z-hz],hex,variation);
  }
  if(forge) {
    // Short, removable drain grates on the margins of the Slag Causeway; the haul lane stays open.
    for(const x of [25.25,30.75])for(let z=18.5;z<59;z+=3.25) {
      const wear=.80+.30*hash2(x*4,z*4);
      plate(x,z,.255,1.19,.004,0x373533,wear);
      for(const side of [-1,1]){
        plate(x+side*.226,z,.027,1.18,.014,0x846f57,wear);
        plate(x,z+side*1.15,.21,.027,.013,0x72695b,wear);
      }
      for(let bar=-.99;bar<=1;bar+=.18){
        // The top bevel catches the existing forge light; the slot itself remains matte and dark.
        plate(x,z+bar,.205,.042,.015,0x706a5d,wear);
        quad([x-.205,.009,z+bar+.065,x+.205,.009,z+bar+.065,x+.205,.015,z+bar+.042,x-.205,.015,z+bar+.042],0x49463f,wear);
      }
    }
  } else {
    // A processional border: paired grey-green courses and individual tarnished clasps flank the nave.
    for(const z of [13.74,18.26])for(let x=20.5;x<63;x+=1){
      const worn=.80+.31*hash2(x*2,z*50);
      plate(x,z,.493,.217,.004,0x3c5252,worn);
      for(const side of [-1,1])plate(x,z+side*.181,.489,.014,.010,0x928469,worn);
      const recurring=(x-.5)%4===0;
      if(recurring)quad([x-.29,.013,z,x,.013,z+.124,x+.29,.013,z,x,.013,z-.124],0xb0a184,worn);
      else plate(x,z,.418,.059,.009,0x627776,worn);
    }
  }
  const g=d.add(new T.BufferGeometry());g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const m=d.add(new T.MeshStandardMaterial({vertexColors:true,roughness:forge?.70:.63,metalness:forge?.40:.19}));
  const mesh=new T.Mesh(g,m);mesh.name=forge?'Causeway drain grates':'Nave processional border';mesh.receiveShadow=true;root.add(mesh);
}

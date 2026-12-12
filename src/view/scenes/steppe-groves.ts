import type { DungeonLayout } from '../../core/types';
import { hash2 } from '../util';
import { trees } from './golden-fields.json';
import { isDroveWagon } from './drove-camp';

// The west windbreak and the chalk crest frame the road without putting trunks on the combat raster.
const placements = [...trees];
for (const [kind,x,z,size,yaw] of trees) {
  if (x>=600 && x<=700 && z>=80 && z<=370) placements.push([kind,x-398,z+104,size,yaw]);
  if (x>=610 && x<820 && z>=80 && z<=850 && Math.sin(z*.014)>.05) {
    const clump=Math.sin(z*.035);
    placements.push([kind,200+z,1057+(x-700)*.022+clump*13,size*(kind===3?.61:.90),yaw]);
  }
}
const groveCache=new WeakMap<DungeonLayout,typeof placements>();
export function steppeGroves(l:DungeonLayout) {
  let rows=groveCache.get(l);
  if (!rows) {
    rows=placements.filter(([,px,pz])=>{
      const x=Math.floor(px/10), z=Math.floor(pz/10);
      return x<0 || z<0 || x>=l.cols || z>=l.rows || l.tiles[z*l.cols+x]!==1;
    });
    groveCache.set(l,rows);
  }
  return rows;
}

/** Static contact shade, baked at the metre terrain vertices. Leave real sun shadows to the light rig. */
export function steppeContact(l:DungeonLayout) {
  const w=l.cols+1, grid=new Uint8Array(w*(l.rows+1));
  function stamp(x:number,z:number,rx:number,rz:number,strength:number) {
    for(let k=Math.max(0,Math.ceil(z-rz));k<=Math.min(l.rows,z+rz);k++)
      for(let j=Math.max(0,Math.ceil(x-rx));j<=Math.min(l.cols,x+rx);j++) {
        const f=Math.max(0,1-((j-x)/rx)**2-((k-z)/rz)**2);
        grid[k*w+j]=Math.max(grid[k*w+j],Math.round(255*strength*f*f));
      }
  }
  for(const [kind,px,pz,size] of steppeGroves(l)) {
    const x=px/10,z=pz/10, radius=(kind===3?2.4:4.5)*size/135;
    stamp(x,z,radius,radius*(.85+.25*hash2(px,pz)),.36);
  }
  for(const p of l.props.filter(isDroveWagon)) stamp(p.pos.x,p.pos.z,p.scale*1.42,p.scale*1.26,.47);
  // Exposed sockets retain the darker crushed turf even after a lintel falls.
  l.props.forEach(({kind,pos,yaw},index)=>{
    if(kind!=='stalagmite')return;
    for(const offset of index%3 ? [-1.05,1.05] : [0])
      stamp(pos.x+Math.cos(yaw)*offset,pos.z-Math.sin(yaw)*offset,index%3?1.78:2.24,1.66,.88);
  });
  return (x:number,z:number)=> x>=0 && z>=0 && x<=l.cols && z<=l.rows ? grid[z*w+x]/255 : 0;
}

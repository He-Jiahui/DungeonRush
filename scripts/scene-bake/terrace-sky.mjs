// Integrate a cosine-weighted sky hemisphere against the actual rails, piers, armillaries
// and planters on the Dawn Terrace. The game's sun and spell shadows are still dynamic.
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { dawnTerrace, terraceSkyBounds } from '../../src/view/scenes/dawn.js';
import { MeshBuilder } from '../../src/view/scenes/vale-builder.js';
const {step,minX,minZ,width,height}=terraceSkyBounds;
export function bakeTerraceVisibility(g){
  const heights=new Float32Array(width*height),p=g.getAttribute('position'),ix=g.index;
  for(let j=0;j<ix.count;j+=3){
    const a=ix.getX(j),b=ix.getX(j+1),c=ix.getX(j+2),ay=p.getY(a),by=p.getY(b),cy=p.getY(c);
    if(Math.max(ay,by,cy)<.095 || Math.min(ay,by,cy)>12)continue;
    const ax=p.getX(a),az=p.getZ(a),bx=p.getX(b),bz=p.getZ(b),cx=p.getX(c),cz=p.getZ(c);
    const area=(bx-ax)*(cz-az)-(bz-az)*(cx-ax);if(Math.abs(area)<.00001)continue;
    const x0=Math.max(1,Math.ceil((Math.min(ax,bx,cx)-minX)/step-.5)),x1=Math.min(width-2,Math.floor((Math.max(ax,bx,cx)-minX)/step-.5));
    const z0=Math.max(1,Math.ceil((Math.min(az,bz,cz)-minZ)/step-.5)),z1=Math.min(height-2,Math.floor((Math.max(az,bz,cz)-minZ)/step-.5));
    for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++){
      const dx=minX+(x+.5)*step-ax,dz=minZ+(z+.5)*step-az;
      const u=(dx*(cz-az)-dz*(cx-ax))/area,v=(dz*(bx-ax)-dx*(bz-az))/area;
      if(u>=0&&v>=0&&u+v<=1){const k=z*width+x;heights[k]=Math.max(heights[k],Math.min(9,ay+(by-ay)*u+(cy-ay)*v));}
    }
  }
  const data=new Uint8Array(width*height);data.fill(255);
  const directions=Array.from({length:12},(_,k)=>[Math.cos(k*Math.PI/6),Math.sin(k*Math.PI/6)]);
  for(let z=1;z<height-1;z++)for(let x=1;x<width-1;x++){
    let blocked=0;
    for(const [dx,dz] of directions){let horizon=0;
      for(const r of [1,2,4,7,12,20]){const xx=Math.round(x+dx*r),zz=Math.round(z+dz*r);if(xx<0||zz<0||xx>=width||zz>=height)break;
        horizon=Math.max(horizon,heights[zz*width+xx]/(step*r));}
      blocked+=horizon*horizon/(1+horizon*horizon);
    }
    const i=z*width+x,visibility=Math.max(.15,1-blocked/directions.length-(heights[i]>.18?.23:0));
    data[i]=Math.round(255*visibility);
  }
  return data;
}
if(process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href){
  const b=new MeshBuilder();dawnTerrace(b);const g=b.build(),data=bakeTerraceVisibility(g);g.dispose();
  const encode=spawnSync('python3',['-c',`from PIL import Image
import sys
Image.frombytes('L',(${width},${height}),sys.stdin.buffer.read()).save(sys.argv[1],lossless=True,method=6)`,
    'public/hd/crags-textures/dawn-sky-visibility.webp'],{input:data});
  if(encode.status!==0)throw Error(encode.stderr?.toString()||String(encode.error));
}

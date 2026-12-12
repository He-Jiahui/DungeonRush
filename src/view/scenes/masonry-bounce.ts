import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import type { Disposer } from '../util';

// Coordinates here are in cells. Stepping exactly at grid boundaries prevents a ray from
// missing a thin corner or a solid wall between two nearby chapels.
export function clearMasonryPath(l:DungeonLayout,ax:number,az:number,bx:number,bz:number){
  const open=(x:number,z:number)=>x>=0&&x<l.cols&&z>=0&&z<l.rows&&l.tiles[z*l.cols+x]===1;
  let x=Math.floor(ax),z=Math.floor(az);const endX=Math.floor(bx),endZ=Math.floor(bz);
  const dx=bx-ax,dz=bz-az,sx=Math.sign(dx),sz=Math.sign(dz),stepX=dx?1/Math.abs(dx):Infinity,stepZ=dz?1/Math.abs(dz):Infinity;
  let tx=dx?((sx>0?x+1:x)-ax)/dx:Infinity,tz=dz?((sz>0?z+1:z)-az)/dz:Infinity;
  while(open(x,z)){
    if(x===endX&&z===endZ)return true;
    if(tx===tz){if(!open(x+sx,z)||!open(x,z+sz))return false;x+=sx;z+=sz;tx+=stepX;tz+=stepZ;}
    else if(tx<tz){x+=sx;tx+=stepX;}else{z+=sz;tz+=stepZ;}
  }
  return false;
}

/** First diffuse bounce from lit masonry onto the floor. Each exposed one-cell wall face
 * gathers nearby fixture light, then scatters into the floor cells it actually faces.
 * The static result lives in linear RGB; direct lamp/specular lighting still runs normally. */
export function wallBounce(l:DungeonLayout){
  const {cols,rows,cell}=l,forge=l.dungeonId==='dg.emberfall';
  const field=new Float32Array(cols*rows*3),rgb=new T.Color();
  const open=(x:number,z:number)=>x>=0&&x<cols&&z>=0&&z<rows&&l.tiles[z*cols+x]===1;
  const surfaces=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const lamp of l.lights){
    const lx=(lamp.pos.x-l.origin.x)/cell,lz=(lamp.pos.z-l.origin.z)/cell, reach=Math.min(9,lamp.radius)/cell;
    if(!open(Math.floor(lx),Math.floor(lz)))continue;
    const amber=(!forge&&lamp.height===3.4)||(forge&&lamp.height===3.2);
    rgb.setHex(amber?(forge?0xffbc73:0xffcba0):lamp.color);
    for(let z=Math.max(0,Math.floor(lz-reach));z<Math.min(rows,lz+reach);z++)for(let x=Math.max(0,Math.floor(lx-reach));x<Math.min(cols,lx+reach);x++){
      if(!open(x,z))continue;
      for(const [nx,nz] of surfaces){
        if(open(x-nx,z-nz))continue;
        const sx=x+.5-.48*nx,sz=z+.5-.48*nz,dx=(lx-sx)*cell,dz=(lz-sz)*cell;
        const d2=dx*dx+dz*dz+(lamp.height-1.35)**2,cos=(dx*nx+dz*nz)/Math.sqrt(d2+.01);
        if(cos<=0 || d2>reach*reach*cell*cell || !clearMasonryPath(l,lx,lz,sx,sz))continue;
        const incident=lamp.intensity*19*cos/(1+d2),radius=Math.ceil(5.5/cell);
        for(let rz=Math.max(0,z-radius);rz<=Math.min(rows-1,z+radius);rz++)for(let rx=Math.max(0,x-radius);rx<=Math.min(cols-1,x+radius);rx++){
          if(!open(rx,rz))continue;
          const px=(rx+.5-sx)*cell,pz=(rz+.5-sz)*cell,outward=px*nx+pz*nz,dist2=px*px+pz*pz+1.35**2;
          if(outward<=0 || dist2>32 || !clearMasonryPath(l,sx,sz,rx+.5,rz+.5))continue;
          const power=incident*1.35*outward/(dist2*dist2)*(1-dist2/32)*cell*cell;
          const i=(rz*cols+rx)*3;field[i]+=power*rgb.r*(forge?.69:.63);field[i+1]+=power*rgb.g*(forge?.41:.68);field[i+2]+=power*rgb.b*(forge?.26:.70);
        }
      }
    }
  }
  return field;
}
export function illuminateMasonryFloor(l:DungeonLayout,g:T.BufferGeometry,m:T.MeshStandardMaterial,d:Disposer){
  const f=wallBounce(l),pixels=new Uint8Array(l.cols*l.rows*4),range=3;
  for(let i=0;i<f.length/3;i++){
    for(let c=0;c<3;c++)pixels[4*i+c]=Math.min(255,Math.round(f[3*i+c]*(255/range)));
    pixels[4*i+3]=255;
  }
  const t=d.add(new T.DataTexture(pixels,l.cols,l.rows));t.name='Wall bounce / '+l.dungeonId;t.colorSpace=T.LinearSRGBColorSpace;
  t.magFilter=t.minFilter=T.LinearFilter;t.channel=1;t.needsUpdate=true;
  const pos=g.getAttribute('position'),uv=new Float32Array(pos.count*2);
  for(let i=0;i<pos.count;i++){uv[i*2]=(pos.getX(i)-l.origin.x)/(l.cols*l.cell);uv[i*2+1]=(pos.getZ(i)-l.origin.z)/(l.rows*l.cell);}
  g.setAttribute('uv1',new T.BufferAttribute(uv,2));m.lightMap=t;m.lightMapIntensity=range;
}

// Bake the original solids once. The server needs no WebGL or drawable world meshes.
import * as THREE from 'three';
import {deflateSync} from 'node:zlib';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {sharedLibrary} from '../../assets/greywolf/library.js';
import {maps,buildMap} from '../../assets/greywolf/maps.js';

const output={};
for(const map of maps){
  const material=new THREE.MeshStandardMaterial();
  const group=()=>new THREE.Group();
  const gfx={scene:new THREE.Scene(),mats:{get:()=>material,make:()=>material,define(){}},
    createGround:group,createGrass:group,createFlame:group};
  const level=buildMap(sharedLibrary(map.theme),gfx,map);
  const colliders=level.navColliders??level.colliders;
  const record={bounds:level.bounds,navOptions:level.navOptions??{},colliders:zip(JSON.stringify(colliders.map(
    ({c,h,yaw,walk,see,seeThrough,mat})=>({c,h,yaw,walk,see,seeThrough,mat}))))};
  if(map.size){
    // Every cave room uses a 256 x 256 class grid over exactly 32 metres.
    const unit=.125,[x,,z]=level.bounds.min;
    const width=Math.ceil((level.bounds.max[0]-x)/unit),height=Math.ceil((level.bounds.max[2]-z)/unit);
    const pixels=new Uint8Array(width*height),palette=[];
    for(let row=0;row<height;row++)for(let col=0;col<width;col++){
      const y=level.heightAt(x+(col+.5)*unit,z+(row+.5)*unit);
      let index=palette.indexOf(y);
      if(index<0){index=palette.length;palette.push(y);}
      if(index>255)throw Error('Cave terrain exceeds palette');
      pixels[row*width+col]=index;
    }
    record.cave={x,z,width,height,unit,palette,cells:zip(pixels)};
  }
  output[map.id]=record;
  console.log(map.id,colliders.length);
  // These builders may share GPU resources. No GPU has been created by the bake.
  level.dispose();
  material.dispose();
}
const bytes=JSON.stringify(output)+'\n';
writeFileSync('assets/greywolf/collision.json',bytes);
writeFileSync('assets/greywolf/collision-version.json',JSON.stringify(createHash('sha256').update(bytes).digest('hex'))+'\n');
function zip(data){return deflateSync(data,{level:9}).toString('base64');}

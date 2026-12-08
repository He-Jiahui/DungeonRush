import * as THREE from 'three';
import type { DungeonLayout } from '../core/types';
import { Disposer } from './util';
import { makeRng } from '../core/math';
import { groundOf } from './ground';

// Meshes of the same primitive share a draw call, including distant wildlife and skyline props.
export function dressRoad(l:DungeonLayout, root:THREE.Group, d:Disposer) {
  const batches=new Map<string,{m:THREE.Matrix4;color:number}[]>();
  const rng=makeRng(707), obj=new THREE.Object3D(), floor=groundOf(l);
  function piece(kind:string,x:number,y:number,z:number,w:number,h:number,depth:number,color:number,roll=0,yaw=0) {
    obj.position.set(x,y,z); obj.rotation.set(0,yaw,roll); obj.scale.set(w,h,depth); obj.updateMatrix();
    const list=batches.get(kind)??[];list.push({m:obj.matrix.clone(),color});batches.set(kind,list);
  }
  if(l.theme.style==='steppe') {
    for(const prop of l.props.filter(p=>p.kind==='stalagmite')) {
      const {x,z}=prop.pos,g=floor(x,z);const h=z>140?8:5;
      piece('stone',x,g+h*.48,z,prop.scale*1.6,h,prop.scale*1.4,0x817968,rng.range(-.14,.14));
    }
    for(const prop of l.props.filter(p=>p.kind==='crate')) {
      const {x,z}=prop.pos,g=floor(x,z);
      piece('box',x,g+1.6,z,3.8,1.3,2.4,0x705238);piece('stone',x,g+2.6,z,3.9,1.6,2.6,0xb5a481);
      for(const dx of [-1.4,1.4]) for(const dz of [-1.2,1.2]) piece('round',x+dx,g+.65,z+dz,1.2,1.2,.36,0x494435);
      piece('box',x+2.5,g+1,z,.45,1.6,.45,0x765540);piece('round',x+2.5,g+1.95,z,.46,.53,.45,0xb48f69);
    }
    for(let i=0;i<22;i++) {
      const x=6+rng.range(-18,6),z=78+rng.range(-32,40),g=-1;
      piece('round',x,g+1.5,z,3.4,1.8,1.7,0x645e51);piece('round',x+1.5,g+1.2,z,1.1,1.35,1.3,0x494338);
      for(const dx of [-1,.95]) for(const dz of [-.5,.5]) piece('box',x+dx,g+.5,z+dz,.45,1,.45,0x50493d);
    }
    for(let i=0;i<35;i++) {const x=rng.range(65,103),y=rng.range(13,20),z=rng.range(114,128);for(const s of [-1,1]) piece('box',x+s*.47,y,z,1.1,.09,.28,0x363736,s*.23);}
  }
  const mat=d.add(new THREE.MeshStandardMaterial({roughness:.88,flatShading:true}));
  for(const [kind,batch] of batches){
    const geometry=kind==='box'?new THREE.BoxGeometry():kind==='stone'?new THREE.CylinderGeometry(.42,.55,1,6):new THREE.IcosahedronGeometry(.55,0);
    const mesh=d.add(new THREE.InstancedMesh(d.add(geometry),mat,batch.length));
    batch.forEach((v,i)=>{mesh.setMatrixAt(i,v.m);mesh.setColorAt(i,new THREE.Color(v.color));});mesh.castShadow=true;root.add(mesh);
  }
}

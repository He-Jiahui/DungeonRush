// Bake KayKit Adventurers 1.0 (Kay Lousberg, CC0) onto the DungeonRush arms-down rig.
// node scripts/actors/bake-motion.mjs <Knight.glb>
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deflateSync } from 'node:zlib';
import { Object3D, Quaternion, Vector3 } from 'three';

const file = readFileSync(process.argv[2]);
if(createHash('sha256').update(file).digest('hex')!=='60428e3abc09ba83e595d256e3af8c5c976b46cdae599f0802fc82b4a3445168') throw Error('Expected KayKit Adventurers 1.0 Knight.glb');
const length=file.readUInt32LE(12), gltf=JSON.parse(file.subarray(20,20+length)), bin=file.subarray(28+length);
const nodes=gltf.nodes.map(n=>{
  const o=new Object3D();o.name=n.name;
  if(n.translation)o.position.fromArray(n.translation);
  if(n.rotation)o.quaternion.fromArray(n.rotation);
  if(n.scale)o.scale.fromArray(n.scale);
  return o;
});
gltf.nodes.forEach((n,i)=>n.children?.forEach(c=>nodes[i].add(nodes[c])));
const scene=new Object3D();nodes.filter(n=>!n.parent).forEach(n=>scene.add(n));scene.updateMatrixWorld(true);
const rest=nodes.map(n=>({p:n.position.clone(),q:n.quaternion.clone(),s:n.scale.clone()}));
const names=['hips','spine','chest','head','upperarm.r','lowerarm.r','hand.r','upperarm.l','lowerarm.l','hand.l','upperleg.r','lowerleg.r','upperleg.l','lowerleg.l'];
const joints=names.map(s=>nodes.find(n=>n.name===s));
const parent=[-1,0,1,2,2,4,5,2,7,8,0,10,0,12];
const bind=joints.map(n=>n.getWorldQuaternion(new Quaternion()).invert());
const correction=joints.map(()=>new Quaternion());
for(const [shoulder,sign] of [[4,-1],[7,1]]){
  for(let j=shoulder;j<=shoulder+1;j++){
    const dir=joints[j+1].getWorldPosition(new Vector3()).sub(joints[j].getWorldPosition(new Vector3())).normalize();
    correction[j].setFromUnitVectors(new Vector3(sign*.25,-.968,0).normalize(),dir);
  }
  correction[shoulder+2].copy(correction[shoulder+1]);
}
const selections={idle:'Idle',guard:'Block',walk:'Walking_A',run:'Running_A',back:'Walking_Backwards',left:'Running_Strafe_Left',right:'Running_Strafe_Right',lift:'Jump_Start',air:'Jump_Idle',land:'Jump_Land',dashF:'Dodge_Forward',dashB:'Dodge_Backward',dashL:'Dodge_Left',dashR:'Dodge_Right',chop:'1H_Melee_Attack_Chop',slice:'1H_Melee_Attack_Slice_Horizontal',thrust:'1H_Melee_Attack_Stab',heavy:'2H_Melee_Attack_Chop',spin:'2H_Melee_Attack_Spin',pole:'2H_Melee_Attack_Stab',dual:'Dualwield_Melee_Attack_Slice',jab:'Dualwield_Melee_Attack_Stab',kick:'Unarmed_Melee_Attack_Kick',bash:'Block_Attack',bow:'2H_Ranged_Shoot',aim:'2H_Ranged_Aiming',cast:'Spellcast_Shoot',raise:'Spellcast_Raise',channel:'Spellcasting',toss:'Throw',hit:'Hit_A',fall:'Death_A'};
function floats(index){
  const a=gltf.accessors[index],v=gltf.bufferViews[a.bufferView],n={SCALAR:1,VEC3:3,VEC4:4}[a.type];
  if(a.componentType!==5126||v.byteStride&&v.byteStride!==n*4)throw Error('Unexpected animation format');
  return new Float32Array(bin.buffer,bin.byteOffset+(v.byteOffset||0)+(a.byteOffset||0),a.count*n);
}
const bank={};
for(const [key,name] of Object.entries(selections)){
  const a=gltf.animations.find(a=>a.name===name);
  const tracks=a.channels.map(c=>{const s=a.samplers[c.sampler];if(s.interpolation&&s.interpolation!=='LINEAR')throw Error(name);return {node:nodes[c.target.node],path:c.target.path,t:floats(s.input),v:floats(s.output)};});
  const duration=Math.max(...tracks.map(s=>s.t.at(-1))), frames=Math.max(2,Math.ceil(duration*20)+1), bytes=Buffer.alloc(frames*joints.length*4*2);
  const last=joints.map(()=>new Quaternion());
  nodes.forEach((n,i)=>{n.position.copy(rest[i].p);n.quaternion.copy(rest[i].q);n.scale.copy(rest[i].s);});
  for(let frame=0;frame<frames;frame++){
    const time=duration*frame/(frames-1);
    for(const {node,path,t,v} of tracks){
      let k=0;while(k+1<t.length && t[k+1]<=time)k++;
      const h=Math.min(k+1,t.length-1),mix=h===k?0:Math.max(0,(time-t[k])/(t[h]-t[k]));
      if(path==='rotation')node.quaternion.fromArray(v,4*k).slerp(new Quaternion().fromArray(v,4*h),mix);
      else (path==='scale'?node.scale:node.position).fromArray(v,k*3).lerp(new Vector3().fromArray(v,h*3),mix);
    }
    scene.updateMatrixWorld(true);
    const world=joints.map((n,i)=>n.getWorldQuaternion(new Quaternion()).multiply(bind[i]).multiply(correction[i]).normalize());
    world.forEach((q,i)=>{
      const local=parent[i]<0?q.clone():world[parent[i]].clone().invert().multiply(q);
      const sign=local.dot(last[i])<0?-1:1;
      const values=local.toArray().map(v=>v*sign);last[i].fromArray(values);
      values.forEach((v,c)=>bytes.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),((frame*joints.length+i)*4+c)*2));
    });
  }
  bank[key]={duration:+duration.toFixed(5),frames,data:deflateSync(bytes,{level:9}).toString('base64')};
}
writeFileSync('src/art/combat-motion.json',JSON.stringify(bank)+'\n');console.log(Object.keys(bank).length,'retargeted clips');

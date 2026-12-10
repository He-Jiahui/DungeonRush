// Rebuild the combat tracks from the pinned B/C/E study data. Run from the repo root.
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { deflateSync, inflateSync } from 'node:zlib';
import { Matrix4, Quaternion, Vector3 } from 'three';

const cache = '.cache/strike-study';
await mkdir(cache, { recursive: true });
async function source(site, name, hash, assignment) {
  const path = `${cache}/${site}-${name}.js`;
  let bytes;
  try { bytes = await readFile(path); } catch (err) { if (err.code !== 'ENOENT') throw err; }
  if (!bytes || digest(bytes) !== hash) {
    const url = `https://game-rebuild-study-${site}.pages.dev/immutable/${name}.${hash}.js`;
    const response = await fetch(url);
    if (!response.ok) throw Error(`${url}: ${response.status}`);
    bytes = Buffer.from(await response.arrayBuffer());
    if (digest(bytes) !== hash) throw Error(`Unexpected source revision: ${url}`);
    await writeFile(path, bytes);
  }
  const text = bytes.toString('utf8');
  if (!assignment) return text;
  const start = text.indexOf(assignment);
  if (start < 0) throw Error(`Missing ${assignment}`);
  return JSON.parse(text.slice(text.indexOf('{', start + assignment.length), text.indexOf('};', start) + 1));
}
const digest = bytes => createHash('sha256').update(bytes).digest('hex').slice(0, 16);
const [bBank, bMesh, bRules, cBank, cMesh, cRules, eHero] = await Promise.all([
  source('b','module-04','ffd7adb2655fc087','window.MHO_ANIM_CLIPS ='),
  source('b','module-09','72e103b77b13a544','window.MHO_PROTAGONIST ='),
  source('b','module-02','e8de9862a241410f'),
  source('c','module-05','a7a89b76c07d7ee1','window.WWM_ANIMS ='),
  source('c','module-09','20bcaae8069c66f8','window.WWM_PROTAGONIST ='),
  source('c','module-06','f5d7179efb9a0a5c','global.WWM_DATA ='),
  source('e','hero-01','3e5c7903624f5219',"window.__DL_HEROES['abrams'] ="),
]);
const bip = ['Pelvis','Spine','Spine1','Head','R UpperArm','R Forearm','R Hand','L UpperArm','L Forearm','L Hand','R Thigh','R Calf','L Thigh','L Calf','L Foot','L Toe0'];
const valve = ['pelvis','spine_0','spine_3','head','arm_upper_R','arm_lower_R','hand_R','arm_upper_L','arm_lower_L','hand_L','leg_upper_R','leg_lower_R','leg_upper_L','leg_lower_L','ankle_L','ball_L'];
const parents = [-1,0,1,2,2,4,5,2,7,8,0,10,0,12];
const joints = parents.length;
const vec = () => new Vector3();
const quat = () => new Quaternion();
const matrix = () => new Matrix4();
const typed = (Type, bytes, offset=0, count=(bytes.length-offset)/Type.BYTES_PER_ELEMENT) =>
  new Type(bytes.buffer, bytes.byteOffset+offset, count);
const base64 = value => Buffer.from(value,'base64');
const b = bMesh.skeleton;
const cRest = typed(Float32Array,base64(cMesh.restLocalB64));
const eRest = inflateSync(base64(eHero.skelZ));
function rig(names, parent, mapped, restMatrix) {
  const ids = mapped.map(name => names.indexOf(name));
  if (ids.includes(-1)) throw Error(`Missing bones: ${mapped.filter((_,i)=>ids[i]<0)}`);
  const rest = names.map((_,i)=>restMatrix(i));
  const world = rest.map(m=>m.clone());
  const worldQ = names.map(quat);
  for (let i=0;i<world.length;i++) {
    if (parent[i]>=0) world[i].premultiply(world[parent[i]]);
    world[i].decompose(vec(),worldQ[i],vec());
  }
  const point = i => vec().setFromMatrixPosition(world[ids[i]]);
  const y = point(3).sub(point(0)).normalize();
  const x = point(7).sub(point(4));
  x.addScaledVector(y,-x.dot(y)).normalize();
  const z = vec().crossVectors(x,y);
  if (z.dot(point(15).sub(point(14))) < 0) z.negate();
  const basis = matrix().makeBasis(x,y,z), inverse = basis.clone().transpose();
  const align = parents.map((_,i)=>{
    if (![4,5,7,8].includes(i)) return quat();
    const arm = point(i+1).sub(point(i)).applyMatrix4(inverse).normalize();
    return quat().setFromUnitVectors(new Vector3(0,-1,0),arm);
  });
  align[6].copy(align[5]); align[9].copy(align[8]);
  return {parent,ids,basis,inverse,align,bind:worldQ,local:rest.map(m=>{const q=quat();m.decompose(vec(),q,vec());return q;})};
}
function restFrom(pos,rot,i) {
  return matrix().compose(vec().fromArray(pos,i*3),quat().fromArray(rot,i*4).normalize(),new Vector3(1,1,1));
}
const bRig = rig(b.names,b.parents,bip.map(n=>'Bip001-'+n.replaceAll(' ','-')),i=>restFrom(b.refT,b.refQ,i));
const cRig = rig(cMesh.boneNames,cMesh.parents,bip.map(n=>'Bip001 '+n),i=>matrix().fromArray(cRest,i*16));
const eRig = rig(eHero.boneNames,eHero.boneParents,valve,i=>restFrom(typed(Float32Array,eRest,0,eHero.joints*3),typed(Float32Array,eRest,eHero.joints*12,eHero.joints*4),i));
const output = {}, timings = {};
function bake(name, rig, track, {start=0,end=1,additive=false}={}) {
  const {rotation,bones,frames,duration,boneMajor}=track;
  const slots=new Map(bones.map((bone,i)=>[bone,i]));
  const count=Math.max(3,Math.ceil(duration*(end-start)*24)+1);
  const bytes=Buffer.alloc(count*joints*8), last=parents.map(quat);
  for(let f=0;f<count;f++){
    const sample=(start+(end-start)*f/(count-1))*(frames-1), first=Math.floor(sample);
    const world=[];
    for(let i=0;i<rig.parent.length;i++){
      const q=rig.local[i].clone(), slot=slots.get(i);
      if(slot!==undefined){
        const offset=k=>4*(boneMajor?slot*frames+k:k*bones.length+slot);
        const read=k=>quat().fromArray(rotation,offset(k)).normalize();
        const motion=read(first).slerp(read(Math.min(first+1,frames-1)),sample-first);
        if(additive)q.multiply(motion);else q.copy(motion);
      }
      if(rig.parent[i]>=0)q.premultiply(world[rig.parent[i]]);
      world.push(q);
    }
    const rotated=parents.map((_,i)=>{
      const id=rig.ids[i], delta=world[id].clone().multiply(rig.bind[id].clone().invert());
      const m=matrix().makeRotationFromQuaternion(delta).premultiply(rig.inverse).multiply(rig.basis);
      const rotation=quat().setFromRotationMatrix(m).normalize();
      return additive?rotation:rotation.multiply(rig.align[i]);
    });
    for(let i=0;i<joints;i++){
      const local=rotated[i].clone();
      if(parents[i]>=0)local.premultiply(rotated[parents[i]].clone().invert());
      const sign=last[i].dot(local)<0?-1:1;
      const components=local.toArray().map(v=>v*sign);
      last[i].fromArray(components);
      components.forEach((v,k)=>bytes.writeInt16LE(Math.round(Math.max(-1,Math.min(1,v))*32767),((f*joints+i)*4+k)*2));
    }
  }
  output[name]={frames:count,duration:+(duration*(end-start)).toFixed(5),data:deflateSync(bytes,{level:9}).toString('base64')};
}
function bipTrack(c) {
  return {rotation:typed(Int16Array,base64(c.qB64??c.quatB64)),bones:c.bones,frames:c.samples??c.frames,duration:c.duration??c.dur};
}
for(const name of ['TaBuZfromSWO','two_atk_xuli']){
  const block=bRules.split(`montage: { clip: "${name}",`)[1].split('enableMove:')[0];
  const numbers=field=>JSON.parse(block.match(new RegExp(`${field}: (\\[[\\d.\\[\\], ]+\\])`))[1]);
  const [from,to,rate]=numbers('segs')[0];
  const hit=Number(block.match(/hits: \[\{ start: ([\d.]+)/)[1]);
  const duration=(to-from)/rate;
  timings[name]={contact:hit/duration,chain:numbers('jumpCat0')[0]/duration,dodge:numbers('jumpCat2')[0]/duration};
  const clip=bBank[name];
  bake(name,bRig,bipTrack(clip),{start:from/clip.duration,end:Math.min(1,to/clip.duration)});
}
for(const name of ['two_dodge_front','two_dodge_back','two_dodge_left','two_dodge_right'])
  bake(name,bRig,bipTrack(bBank[name]));
for(const family of ['shuangdao','jian','qiang','shoujia','shan','umbrella']){
  const skills=cRules.weapons[family].abilities;
  for(const [suffix,id] of [['l1','Light1'],['l2','Light2'],['l3','Light3'],['h1','Heavy1'],['martial','Martial']]){
    const name=`${family}_${suffix}`, clip=cBank.clips[name], skill=skills[id];
    if(!clip||!skill?.hitTimes?.length)continue;
    const hit=skill.hitTimes[0], duration=skill.duration;
    timings[name]={contact:hit/duration,chain:Math.max(hit,skill.comboHandoff??skill.comboStart)/duration,dodge:Math.max(hit,skill.movePost)/duration};
    bake(name,cRig,bipTrack(clip));
  }
}
for(const name of ['flinch_back','flinch_left','flinch_right']){
  const clip=eHero.clips[name], bytes=inflateSync(base64(clip.z));
  const rotation=typed(Int16Array,bytes,(clip.nR+clip.nP)*2,clip.nR*clip.nf*4);
  bake(name,eRig,{rotation,bones:[...typed(Uint16Array,bytes,0,clip.nR)],frames:clip.nf,duration:clip.dur,boneMajor:true},{additive:true});
}
await writeFile('src/art/study-motion.json',JSON.stringify(output)+'\n');
await writeFile('src/core/study-windows.json',JSON.stringify(timings,null,2)+'\n');
console.log(`Baked ${Object.keys(output).length} tracks with ${Object.keys(timings).length} attack timelines`);

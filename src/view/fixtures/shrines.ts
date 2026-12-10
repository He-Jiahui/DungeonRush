import * as THREE from 'three';
import type { FixtureKind } from '../../run/fixtureSites';
import type { FixtureModel } from './types';

const tau = Math.PI * 2;
const surface = (color: number, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, metalness, roughness: metalness ? .52 : .92 });
const glow = (color: number) => new THREE.MeshBasicMaterial({ color, toneMapped: false });

function part(parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: THREE.Material,
  x = 0, y = 0, z = 0) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.castShadow = material instanceof THREE.MeshStandardMaterial;
  mesh.receiveShadow = mesh.castShadow;
  parent.add(mesh);
  return mesh;
}
function ring(parent: THREE.Object3D, material: THREE.Material, radius: number, thickness: number, height: number) {
  const mesh = part(parent, new THREE.TorusGeometry(radius, thickness, 6, 32), material, 0, height);
  mesh.rotation.x = Math.PI / 2;
  return mesh;
}
function socket(parent: THREE.Object3D, material: THREE.Material, radius: number, height: number, sides: number) {
  return part(parent, new THREE.CylinderGeometry(radius, radius * 1.08, height, sides), material, 0, height / 2);
}

/** A small sighting stone beside the Heel Stone, and a sliding votive tablet beside the Altar Stone. */
function solstice(altar: boolean): FixtureModel {
  const root = new THREE.Group();
  const stone = surface(altar ? 0x756e61 : 0x716e60);
  const insert = surface(0x998a66);
  const marker = glow(0xffcc78);
  if (altar) {
    const bed = part(root, new THREE.BoxGeometry(.94, .15, .5), stone, 0, .075);
    bed.rotation.y = -.09;
    const tablet = part(root, new THREE.BoxGeometry(.49, .075, .34), insert, -.17, .19);
    const grooves = new THREE.Group();
    root.add(grooves);
    for (let i = 0; i < 3; i++)
      part(grooves, new THREE.BoxGeometry(.13 + i * .055, .008, .021), marker, -.19, .154, -.08 + i * .08);
    return { root, update(progress) {
      tablet.position.x = -.17 + .39 * progress;
      grooves.visible = progress > .02;
    }};
  }
  socket(root, stone, .44, .19, 9);
  const dial = new THREE.Group();
  root.add(dial);
  part(dial, new THREE.CylinderGeometry(.34, .37, .1, 14), insert, 0, .25);
  const fin = part(dial, new THREE.ConeGeometry(.13, .35, 3), stone, 0, .46);
  fin.scale.x = .38;
  part(dial, new THREE.BoxGeometry(.023, .012, .26), marker, 0, .306, .17);
  part(root, new THREE.BoxGeometry(.035, .018, .09), insert, 0, .203, .4);
  return { root, update(progress) { dial.rotation.y = (1 - progress) * Math.PI * .72; } };
}

/** Crank the town lamp's brass collar to raise the wick and open its shutter. */
function lamp(): FixtureModel {
  const root = new THREE.Group();
  const iron = surface(0x34302b,.66), brass = surface(0xac8151,.65);
  const lens = new THREE.MeshStandardMaterial({ color: 0x9e7640, emissive: 0xffae48, roughness: .35 });
  socket(root,iron,.25,.12,8);
  part(root,new THREE.CylinderGeometry(.065,.11,.63,8),iron,0,.43);
  part(root,new THREE.CylinderGeometry(.205,.145,.11,6),brass,0,.79);
  part(root,new THREE.CylinderGeometry(.14,.125,.28,6),lens,0,.96);
  for(let i=0;i<6;i++){
    const angle=i*tau/6;
    part(root,new THREE.BoxGeometry(.025,.32,.025),iron,.15*Math.cos(angle),.965,.15*Math.sin(angle));
  }
  part(root,new THREE.ConeGeometry(.225,.17,6),iron,0,1.195);
  const collar=new THREE.Group();
  root.add(collar);
  ring(collar,brass,.105,.026,.62);
  part(collar,new THREE.BoxGeometry(.22,.04,.044),brass,.16,.62);
  part(collar,new THREE.CylinderGeometry(.034,.034,.105,8),iron,.265,.66);
  const shutter=part(root,new THREE.CylinderGeometry(.162,.15,.18,6,1,true),iron,0,.99);
  return {root,update(progress,time){
    collar.rotation.y=progress*Math.PI*1.6;
    shutter.scale.y=1-.85*progress;
    shutter.position.y=1.06-.08*(1-progress);
    lens.emissiveIntensity=.10+progress*(1.6+.10*Math.sin(time*6.1));
  }};
}

/** White limestone and gilt resonators echo the instruments of the Dawn Terrace. */
function resonator(): FixtureModel {
  const root=new THREE.Group(), ivory=surface(0xd5cab0),gold=surface(0xb08d46,.7);
  socket(root,ivory,.49,.14,12);
  ring(root,gold,.41,.018,.15);
  const posts=Array.from({length:5},(_,i)=>{
    const a=i*tau/5;
    const post=part(root,new THREE.CylinderGeometry(.039,.053,1,8),gold,.26*Math.cos(a),0,.26*Math.sin(a));
    return post;
  });
  const pearl=part(root,new THREE.IcosahedronGeometry(.103,1),glow(0xa5deeb),0,.35);
  return {root, update(progress,time){
    posts.forEach((post,i)=>{
      const height=.25+.06*i+progress*.22;
      post.position.y=.15+height/2;
      post.scale.y=height;
      post.rotation.z=Math.sin(time*8+i)*.023*progress;
    });
    pearl.position.y=.32+progress*.35;
    pearl.scale.setScalar(.65+.42*progress);
  }};
}

/** Loose keystones split across the grip of the rune target. The pose is reversible on a replay. */
function focus(): FixtureModel {
  const root=new THREE.Group(), dark=surface(0x48434c),silver=surface(0x908994,.48);
  socket(root,dark,.46,.16,8);
  ring(root,silver,.33,.024,.17);
  const core=part(root,new THREE.OctahedronGeometry(.23),glow(0x80b9f8),0,.59);
  const shards=Array.from({length:4},(_,i)=>{
    const shard=part(root,new THREE.ConeGeometry(.135,.58,3),dark);
    shard.rotation.y=i*Math.PI/2+.4;
    return shard;
  });
  return {root,update(progress){
    core.scale.setScalar(1-progress);
    core.visible=progress<1;
    shards.forEach((shard,i)=>{
      const a=i*Math.PI/2;
      const tilt=progress*(1.15+.09*i);
      shard.position.set(Math.sin(a)*(.15+.22*progress),.19+.27*Math.cos(tilt),Math.cos(a)*(.15+.22*progress));
      shard.rotation.order='YXZ';
      shard.rotation.set(tilt,a,0);
    });
  }};
}

function elementSeal(wind:boolean): FixtureModel {
  const root=new THREE.Group(), slate=surface(wind?0x596366:0x675040);
  const trace=glow(wind?0x9ee7dc:0xe1ac6a);
  socket(root,slate,.52,.12,wind?12:6);
  ring(root,surface(wind?0x93a6a0:0x977855,.35),.445,.019,.134);
  const petals=new THREE.Group();
  root.add(petals);
  const pieces=Array.from({length:wind?3:4},(_,i)=>{
    const arm=new THREE.Group();
    arm.rotation.y=i*tau/(wind?3:4);
    petals.add(arm);
    if(wind){
      const vane=part(arm,new THREE.TorusGeometry(.135,.026,5,12,Math.PI*1.3),trace,.085,.175,.16);
      vane.rotation.set(Math.PI/2,0,.46);
      part(arm,new THREE.BoxGeometry(.03,.028,.17),trace,.04,.17,.085);
    }else{
      const ridge=part(arm,new THREE.ConeGeometry(.17,.4,3),slate,0,.28,.19);
      ridge.scale.z=.62;
      part(arm,new THREE.BoxGeometry(.025,.015,.15),trace,0,.134,.34);
    }
    return arm;
  });
  return {root,update(progress,time){
    if(wind)petals.rotation.y=progress*Math.PI*1.7;
    pieces.forEach((p,i)=>{
      p.position.y=progress*(wind?.11+.012*Math.sin(time*2+i):.19);
      if(!wind)p.rotation.x=-.36*(1-progress);
    });
  }};
}

/** A bell-shaped snuffer lowers over the wick of a votive in the original candle circle. */
function candle(): FixtureModel {
  const root=new THREE.Group(), brass=surface(0x996d3a,.65),wax=surface(0xd6c1a0);
  socket(root,brass,.26,.07,16);
  ring(root,brass,.227,.019,.081);
  part(root,new THREE.CylinderGeometry(.09,.10,.38,16),wax,0,.26);
  part(root,new THREE.CylinderGeometry(.012,.015,.065,6),surface(0x332920),0,.463);
  const flame=part(root,new THREE.SphereGeometry(.057,10,8),glow(0xffb759),0,.55);
  const snuffer=new THREE.Group();
  snuffer.position.set(.23,.37,0);root.add(snuffer);
  part(snuffer,new THREE.BoxGeometry(.25,.023,.033),brass,-.112,.19,0);
  part(snuffer,new THREE.ConeGeometry(.108,.14,12),brass,-.23,.157,0);
  return {root,update(progress,time){
    snuffer.rotation.z=(1-progress)*-1.55;
    flame.visible=progress<.97;
    flame.scale.set(.76*(1-progress),1.67*(1-progress)*(1+.09*Math.sin(time*9)),.76*(1-progress));
  }};
}

export function shrineFixture(kind:FixtureKind):FixtureModel|undefined {
  switch(kind){
    case 'sunStone': return solstice(false);
    case 'altarStone': return solstice(true);
    case 'fountainLamp': return lamp();
    case 'echoDais': return resonator();
    case 'focusRune': return focus();
    case 'earthSeal': return elementSeal(false);
    case 'windSeal': return elementSeal(true);
    case 'ritualCandle': return candle();
  }
}

import * as THREE from 'three';
import type { FixtureKind } from '../../run/fixtureSites';
import type { FixtureModel } from './types';

// Local +Z faces the operator. Each fixture owns the resources reachable from its root.
function parts(kind: FixtureKind) {
  const root = new THREE.Group();
  root.name = kind;
  const boxGeometry = new THREE.BoxGeometry();
  const metal = (color: number, metalness = .55) => new THREE.MeshStandardMaterial({color, metalness, roughness: .68});
  let iron: THREE.MeshStandardMaterial | undefined;
  let brass: THREE.MeshStandardMaterial | undefined;
  let timber: THREE.MeshStandardMaterial | undefined;
  function mesh(parent: THREE.Object3D, shape: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z: number) {
    const part = new THREE.Mesh(shape, material);
    part.position.set(x,y,z);
    parent.add(part);
    return part;
  }
  function box(parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number,
    width: number, height: number, depth: number) {
    const part = mesh(parent,boxGeometry,material,x,y,z);
    part.scale.set(width,height,depth);
    return part;
  }
  function cylinder(parent: THREE.Object3D, material: THREE.Material, x: number, y: number, z: number,
    top: number, bottom: number, height: number, sides = 12) {
    return mesh(parent,new THREE.CylinderGeometry(top,bottom,height,sides),material,x,y,z);
  }
  function pivot(x: number,y: number,z: number) {
    const group = new THREE.Group();
    group.position.set(x,y,z);
    root.add(group);
    return group;
  }
  function wheel(x: number,y: number,z: number,radius: number) {
    const group = pivot(x,y,z);
    mesh(group,new THREE.TorusGeometry(radius,.035,6,22),kit.brass,0,0,0);
    for(let i=0;i<3;i++) box(group,kit.iron,0,0,0,.036,2*radius,.045).rotation.z=i*Math.PI/3;
    cylinder(group,kit.brass,0,0,.04,.055,.055,.13).rotation.x=Math.PI/2;
    return group;
  }
  const kit={root,metal,mesh,box,cylinder,pivot,wheel,
    get iron(){return iron ??= metal(0x414246);},
    get brass(){return brass ??= metal(0xa0783c);},
    get timber(){return timber ??= metal(0x694b31,0);},
  };
  return kit;
}

type Parts = ReturnType<typeof parts>;
const turn = Math.PI*2;

function reliefValve(p:Parts):FixtureModel {
  const {root,box,cylinder,iron,brass}=p;
  box(root,iron,0,.09,0,1.32,.18,.88);
  cylinder(root,iron,0,.5,-.12,.21,.21,1.44).rotation.z=Math.PI/2;
  for(const x of [-.53,.53]) cylinder(root,brass,x,.5,-.12,.29,.29,.1).rotation.z=Math.PI/2;
  cylinder(root,iron,0,.7,-.12,.26,.32,.32);
  box(root,brass,0,1.03,-.12,.39,.1,.26);
  for(const x of [-.15,.15]) box(root,iron,x,.9,-.12,.055,.3,.075);
  const stem=cylinder(root,brass,0,1.11,-.12,.064,.064,.47);
  const handle=p.wheel(0,1.33,-.12,.33);
  handle.rotation.x=-Math.PI/2;
  const slit=p.metal(0xb15326,.25);
  slit.emissive.setHex(0xff6423);
  const flow=box(root,slit,.76,.46,-.12,.1,.03,.18);
  return {root,update(progress){
    stem.position.y=1.11+.19*progress;
    handle.position.y=1.33+.19*progress;
    handle.rotation.z=progress*turn*1.33;
    flow.scale.y=.03+.15*progress;
    slit.emissiveIntensity=.12+1.3*progress;
  }};
}

function choirBell(p:Parts):FixtureModel {
  const {root,box,cylinder,timber,iron,brass}=p;
  for(const x of [-.6,.6]){
    box(root,timber,x,.95,0,.15,1.9,.16);
    box(root,iron,x,.08,0,.36,.16,.69);
  }
  box(root,timber,0,1.89,0,1.48,.18,.23);
  const bell=p.pivot(0,1.72,0);
  cylinder(bell,brass,0,-.34,0,.2,.32,.52);
  cylinder(bell,brass,0,-.67,0,.32,.46,.14);
  cylinder(bell,iron,0,-.753,0,.42,.42,.03);
  cylinder(bell,brass,0,-.81,0,.072,.09,.18);
  const damper=p.pivot(.58,.89,0);
  box(damper,iron,-.19,0,0,.44,.08,.09);
  box(damper,timber,-.41,.07,0,.17,.19,.24);
  return {root,update(progress,time){
    bell.rotation.z=Math.sin(time*2.6)*.21*(1-progress);
    damper.rotation.z=.93*(1-progress)-.27*progress;
  }};
}

function herdBeacon(p:Parts):FixtureModel {
  const {root,box,cylinder,timber,iron,brass}=p;
  cylinder(root,iron,0,.1,0,.28,.41,.2,8);
  cylinder(root,timber,0,1.43,0,.065,.11,2.68,10);
  box(root,brass,0,2.66,0,.45,.09,.11);
  cylinder(root,iron,-.15,1.5,.03,.019,.019,2.25,6);
  const flag=p.pivot(.04,.83,0);
  const cloth=p.metal(0xba4f32,0);
  box(flag,brass,.39,0,0,.88,.05,.065);
  box(flag,cloth,.39,-.19,0,.76,.34,.035);
  box(flag,brass,.22,-.17,.023,.12,.32,.014);
  return {root,update(progress,time){
    flag.position.y=.83+1.74*progress;
    flag.rotation.y=.1*Math.sin(time*2.2)*progress;
  }};
}

function streetLamp(p:Parts):FixtureModel {
  const {root,box,cylinder,iron,brass}=p;
  cylinder(root,iron,0,.12,0,.2,.34,.24,8);
  cylinder(root,iron,0,.84,0,.07,.105,1.44,8);
  cylinder(root,brass,0,1.56,0,.22,.105,.15,6);
  const glass=p.metal(0x5b5149,.1);
  glass.emissive.setHex(0xffa947);
  cylinder(root,glass,0,1.83,0,.25,.17,.46,6);
  for(let i=0;i<6;i++){
    const a=i*turn/6;
    box(root,iron,.21*Math.sin(a),1.83,.21*Math.cos(a),.032,.5,.032);
  }
  cylinder(root,iron,0,2.14,0,.045,.32,.2,6);
  const wick=cylinder(root,brass,0,1.42,.125,.045,.045,.14);
  return {root,update(progress,time){
    glass.emissiveIntensity=.035+progress*(1.65+.085*Math.sin(time*8));
    wick.rotation.z=progress*Math.PI/2;
  }};
}

function signalFire(p:Parts):FixtureModel {
  const {root,box,cylinder,iron,brass}=p;
  // The native keep already has the brazier. Its separate release lever stands on walkable floor.
  box(root,iron,0,.09,0,.52,.18,.62);
  for(const x of [-.14,.14])box(root,iron,x,.49,0,.08,.82,.26);
  const lever=p.pivot(0,.79,0);
  cylinder(lever,brass,0,0,0,.09,.09,.41).rotation.z=Math.PI/2;
  box(lever,iron,0,.26,0,.07,.55,.09);
  cylinder(lever,brass,0,.54,0,.065,.065,.32).rotation.z=Math.PI/2;
  const paint=p.metal(0xb24a32);
  box(lever,paint,0,-.19,0,.29,.27,.045);
  return {root,update(progress){
    lever.rotation.x=-.72+1.62*progress;
    paint.color.setHex(progress>=1?0x62615a:0xb24a32);
  }};
}

function intakeGate(p:Parts):FixtureModel {
  const {root,box,cylinder,timber,iron,brass}=p;
  box(root,iron,0,.07,0,1.55,.14,.57);
  for(const x of [-.64,.64])box(root,timber,x,1.04,0,.17,2.08,.24);
  box(root,iron,0,2.04,0,1.5,.15,.37);
  const gate=p.pivot(0,.19,0);
  for(let i=0;i<3;i++)box(gate,timber,0,.18+i*.25,0,1.13,.24,.12);
  for(const x of [-.43,.43])box(gate,iron,x,.42,.085,.09,.76,.055);
  cylinder(gate,brass,0,1.15,0,.05,.05,.88);
  const crank=p.wheel(0,1.94,.24,.235);
  return {root,update(progress){gate.position.y=.19+.85*progress;crank.rotation.z=turn*1.27*progress;}};
}

function drainPump(p:Parts):FixtureModel {
  const {root,box,cylinder,iron,brass}=p;
  box(root,iron,0,.09,0,1.43,.18,.82);
  cylinder(root,iron,-.39,.48,0,.27,.29,.63);
  cylinder(root,brass,-.39,.8,0,.31,.31,.095);
  const rod=cylinder(root,brass,-.39,1,0,.048,.048,.55);
  cylinder(root,iron,-.68,.5,0,.105,.105,.5).rotation.z=Math.PI/2;
  box(root,iron,.37,.51,-.03,.2,.83,.28);
  const fly=p.wheel(.37,.9,.19,.45);
  const crank=p.pivot(.37,.9,.26);
  box(crank,brass,0,.14,0,.085,.28,.085);
  const link=box(root,brass,0,1,.27,.7,.062,.072);
  return {root,update(progress,time){
    const phase=time*3.1;
    fly.rotation.z=progress*Math.PI/2+(progress===1?phase:0);
    crank.rotation.z=fly.rotation.z;
    const pinX=.37-.28*Math.sin(crank.rotation.z),pinY=.9+.28*Math.cos(crank.rotation.z);
    const pistonY=pinY;
    rod.position.y=pistonY-.17;
    link.position.set((pinX-.39)/2,(pistonY+pinY)/2,.27);
    link.rotation.z=Math.atan2(pinY-pistonY,pinX+.39);
    link.scale.x=Math.hypot(pinX+.39,pinY-pistonY);
  }};
}

function mooringWinch(p:Parts):FixtureModel {
  const {root,box,cylinder,timber,iron,brass}=p;
  box(root,timber,0,.09,.03,1.59,.18,.94);
  for(const x of [-.55,.55])box(root,timber,x,.52,0,.16,.93,.35);
  const drum=p.pivot(0,.74,0);
  cylinder(drum,timber,0,0,0,.24,.24,.96).rotation.z=Math.PI/2;
  for(const x of [-.43,.43])cylinder(drum,iron,x,0,0,.34,.34,.065).rotation.z=Math.PI/2;
  const rope=p.metal(0xbaa17c,0);
  for(let i=0;i<7;i++)cylinder(drum,rope,-.32+.1*i,0,0,.277,.277,.07).rotation.z=Math.PI/2;
  box(drum,iron,.7,.22,0,.07,.5,.09);
  cylinder(drum,brass,.83,.47,0,.057,.057,.25).rotation.z=Math.PI/2;
  const line=p.mesh(root,new THREE.CylinderGeometry(.036,.036,1,6),rope,0,0,0);
  const from=new THREE.Vector3(-.15,.76,-.24),to=new THREE.Vector3(),axis=new THREE.Vector3(0,1,0);
  return {root,update(progress){
    drum.rotation.x=turn*1.35*progress;
    to.set(-.15,.21+.48*progress,-1.13);
    line.position.copy(from).lerp(to,.5);
    to.sub(from);line.scale.y=to.length();line.quaternion.setFromUnitVectors(axis,to.normalize());
  }};
}

function signalLock(p:Parts):FixtureModel {
  const {root,box,iron,brass,timber}=p;
  box(root,timber,0,.7,0,.24,1.4,.26);
  box(root,iron,0,.12,0,.69,.24,.56);
  box(root,iron,0,1.26,0,.63,.47,.33);
  box(root,brass,-.24,1.25,.2,.095,.19,.16);
  const bolt=box(root,brass,0,1.25,.22,.49,.074,.08);
  const handle=box(root,iron,.16,1.34,.31,.08,.21,.1);
  const flag=p.pivot(.28,1.49,0);
  box(flag,p.metal(0xdcb85c),.21,0,0,.45,.13,.055);
  return {root,update(progress){
    bolt.position.x=.27*progress;handle.position.x=.16+.27*progress;flag.rotation.z=Math.PI/2*progress;
  }};
}

function switchLever(p:Parts):FixtureModel {
  const {root,box,cylinder,iron,brass,timber}=p;
  box(root,timber,0,.08,-.02,.98,.16,1.28);
  for(const x of [-.2,.2])box(root,iron,x,.34,0,.09,.47,.53);
  cylinder(root,brass,0,.54,0,.08,.08,.54).rotation.z=Math.PI/2;
  const lever=p.pivot(0,.54,0);
  box(lever,iron,0,.53,0,.11,1.12,.09);
  cylinder(lever,p.metal(0x9e4036),0,.29,0,.21,.21,.13).rotation.z=Math.PI/2;
  cylinder(lever,brass,0,1.08,0,.08,.08,.32).rotation.z=Math.PI/2;
  const rod=box(root,iron,0,.22,-.43,.075,.075,.87);
  return {root,update(progress){lever.rotation.x=.83-1.66*progress;rod.position.z=-.32-.24*progress;}};
}

const builders:Partial<Record<FixtureKind,(p:Parts)=>FixtureModel>>={
  slagValve:reliefValve,choirBell,herdBeacon,streetLamp,signalFire,intakeGate,drainPump,mooringWinch,signalLock,switchLever,
};

export function industrialFixture(kind:FixtureKind):FixtureModel|undefined {
  const build=builders[kind];
  if(!build)return;
  const model=build(parts(kind));
  model.update(0,0);
  return model;
}

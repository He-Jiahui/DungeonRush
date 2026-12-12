import assert from 'node:assert/strict';
import test from 'node:test';
import { Color, Group, Mesh, Object3D, PerspectiveCamera, Vector3 } from 'three';
import { installContent } from '../../src/content';
import type { Projectile } from '../../src/core/types';
import { defaultSettings } from '../../src/meta/profile';
import { impactClip } from '../../src/objects/render';
import { makeTestLayout, makeTestMemberSpec } from '../../src/sim/testing';
import { World } from '../../src/sim/world';
import type { ActorManager } from '../../src/view/actors';
import type { FxDeps } from '../../src/view/fx';
import { ClarityGovernor } from '../../src/view/clarity';
import { DecalPool } from '../../src/view/decals';
import { playerSignature, SignatureLayer, type Stamp } from '../../src/view/signatureLayer';
import { projectileJewels } from '../../src/view/signatureSurfaces';
import { LookCache } from '../../src/view/looks';
import { AxisEffects } from '../../src/view/vfx/axisEffects';
import { CastSurfaces, type SurfaceStyle } from '../../src/view/vfx/castSurfaces';
import { FlightWake, projectileFlightY } from '../../src/view/vfx/flightWake';
import type { ReferenceCasts } from '../../src/view/vfx/referenceCasts';
import { ReferenceTimeline } from '../../src/view/vfx/referenceTimeline';

const v=(x:number,y=0,z=0)=>new Vector3(x,y,z);
const style:SurfaceStyle={school:'physical',color:new Color(0x77ccee),phase:.5,gain:1,seed:15,
  grounded:true,faceHit:false,reverse:false,reducedMotion:false,simple:false,spill:true};

test('a wake turns along the observed path, drains while stationary and never bridges a teleport or rewind',()=>{
  const trail=new FlightWake(),out=new Vector3();
  trail.record(v(0),0,32,3);trail.record(v(1),.04,32,3);trail.record(v(1,0,1),.08,32,3);
  assert.equal(trail.length,2);
  assert.deepEqual(trail.sample(.5,out).toArray(),[1,0,.5]);
  assert.deepEqual(trail.sample(1.5,out).toArray(),[.5,0,0]);
  trail.record(v(1,0,1),.08,32,3);assert.equal(trail.length,2);
  trail.record(v(1,0,1),.23,32,3);assert.equal(trail.length,0);
  trail.record(v(19),.24,32,3);assert.equal(trail.length,0);
  trail.record(v(20),.28,32,.3);assert.equal(trail.length,.3);
  trail.record(v(12),.05,32,3);assert.equal(trail.length,0);
});

test('a lob connects the launch and landing floors, while a signature keeps its authored arc',()=>{
  const floor=(x:number)=>x*.18;
  const shot={progress:0,lobTarget:{x:10,z:0},def:{lob:true}} as Projectile;
  const at=(x:number,signed=false)=>projectileFlightY(shot,floor,x,0,0,0,signed);
  assert.equal(at(0),1.1);shot.progress=.5;
  assert.ok(Math.abs(at(5)-4.575)<1e-6);assert.ok(Math.abs(at(5,true)-3.75)<1e-6);
  shot.progress=1;assert.ok(Math.abs(at(10)-(floor(10)+.25))<1e-6);
});

test('ground film does not put triangles down a ledge; Low detail keeps the rim and close film fades at the lens',()=>{
  const group=new Group(),camera=new PerspectiveCamera(),pose=new Object3D();camera.position.set(0,5,8);
  const floor=(x:number,z:number)=>.16*z+(x>.1?2:0);
  const fx=new CastSurfaces(group,floor,camera);pose.position.y=.06;pose.updateMatrix();
  const triangles=(simple:boolean)=>{
    fx.begin();assert.ok(fx.draw('ring',pose,{...style,simple}));fx.end();
    const mesh=group.children[0] as Mesh,g=mesh.geometry,p=g.attributes.position,idx=g.index!;
    for(let i=0;i<g.drawRange.count;i+=3){
      const [a,b,c]=[0,1,2].map(j=>idx.getX(i+j));
      for(const n of [a,b,c]){
        const clearance=p.getY(n)-floor(p.getX(n),p.getZ(n));assert.ok(clearance>.04&&clearance<.1);
      }
      assert.ok(Math.max(p.getY(a),p.getY(b),p.getY(c))-Math.min(p.getY(a),p.getY(b),p.getY(c))<.65);
    }
    return g.drawRange.count/3;
  };
  const high=triangles(false),low=triangles(true);assert.ok(low>0 && low<high);
  camera.position.set(0,0,0);fx.begin();fx.draw('charge',pose,{...style,grounded:false,spill:false});fx.end();
  const g=(group.children[0] as Mesh).geometry;
  assert.ok(Array.from(g.index!.array.slice(0,g.drawRange.count)).every(i=>g.attributes.color.getW(i)===0));
  fx.dispose();assert.equal(group.children.length,0);
});

test('confirmed contact opens outward from the struck face and a reused effect respects its new direction and lifetime',()=>{
  const scene=new Group(),camera=new PerspectiveCamera();camera.position.set(4,3,6);
  const fx=new CastSurfaces(scene,()=>0,camera),settings=defaultSettings();
  function hit(yaw:number){
    fx.hit(0,1,0,yaw,'frost',0xcceeff,1,1,false,.1,2);
    fx.begin(.05,settings);fx.end();
    const mesh=scene.children[0] as Mesh,g=mesh.geometry,p=g.attributes.position;
    const z=Array.from(g.index!.array.slice(0,g.drawRange.count),i=>p.getZ(i));
    assert.ok(yaw===0 ? Math.min(...z)<-.1&&Math.max(...z)<1e-5 : Math.max(...z)>.1&&Math.min(...z)>-1e-5);
    fx.begin(.06,settings);fx.end();assert.equal(scene.children.length,0);return mesh;
  }
  assert.equal(hit(0),hit(Math.PI));fx.dispose();
});

test('the visible jewel meets the simulated head at any heading; a hand-held cast retains its authored pivot',()=>{
  installContent();const root=new Group(),time={value:0},decals=new DecalPool(root,1,time);
  const layer=new SignatureLayer(root,time,decals.maskUniforms),gov=new ClarityGovernor(),settings=defaultSettings();
  const sig=playerSignature('mage.bolt1')!,socket=projectileJewels[sig.form]!;
  const stamp:Stamp={s:sig,own:true,received:false,role:'dps',x:3,y:1.7,z:8,yaw:0,width:.75,reach:1.7,height:1,age:0,life:.2,phase:.47,projectile:true};
  for(const angle of [0,.74,Math.PI]){
    stamp.yaw=angle;layer.begin();layer.draw(stamp,stamp,gov,settings);
    const mesh=layer.shaderSample;mesh.updateMatrix();
    const jewel=v(0,socket.y,socket.z).applyMatrix4(mesh.matrix);
    assert.ok(jewel.distanceTo(v(stamp.x,stamp.y,stamp.z))<1e-6);
  }
  stamp.projectile=false;layer.begin();layer.draw(stamp,stamp,gov,settings);
  assert.deepEqual(layer.shaderSample.position.toArray(),[stamp.x,stamp.y,stamp.z]);layer.dispose();decals.dispose();
});

test('only an admitted flight replaces the generic glow; a capped, trimmed or expired clip leaves the missile visible',()=>{
  installContent();const world=new World(makeTestLayout(30,30),242), actor=world.spawnPartyMember(makeTestMemberSpec('dps'),{x:5,z:5});
  const root=new Group(),time={value:0},looks=new LookCache();
  const deps={parent:root,time,looks,settings:defaultSettings,actors:{get:()=>undefined}} as unknown as FxDeps;
  const layers=new AxisEffects(deps,{} as ReferenceCasts,()=>0);
  const timeline=new ReferenceTimeline(root,()=>0,layers.surfaces), id='mage.bolt1';
  const clip={...impactClip('charge'),trigger:'projectile' as const,anchor:'projectile' as const,duration:.16};
  const shots=Array.from({length:9},()=>{
    const p=world.spawnProjectile({ownerId:actor.id,team:'party',pos:{x:5,z:5},yaw:0,abilityId:id,
      def:{type:'projectile',range:18,speed:12,radius:.14},school:'arcane'});
    layers.handle({type:'projectileSpawn',id:p.id,pos:{...p.pos}},world,0,undefined,[clip]);
    timeline.travel(p.id,p.pos.x,1,p.pos.z,looks.ability(id),.7);return p;
  });
  const draw=(dt:number)=>{time.value+=dt;layers.update(dt,world,actor.id);
    timeline.update(dt,world,{} as ActorManager,false,layers.paintedFlights);};
  const lit=()=>root.getObjectByName('Bursts')!.children.filter(o=>o.visible).length;
  draw(.03);assert.equal(layers.paintedFlights.size,8);assert.ok(!layers.paintedFlights.has(shots[8].id));assert.equal(lit(),1);
  world.projectiles.shift();draw(.03);assert.ok(layers.paintedFlights.has(shots[8].id));assert.equal(lit(),0);
  for(let i=0;i<5;i++)draw(.03);
  assert.equal(layers.paintedFlights.size,0);assert.equal(lit(),8);
  layers.reset();timeline.reset();assert.equal(lit(),0);layers.dispose();timeline.dispose();
});

test('a delayed flash crossed by one slow frame is presented once, then retired',()=>{
  installContent();
  const w=new World(makeTestLayout(30,30),242), actor=w.spawnPartyMember(makeTestMemberSpec('tank'),{x:6,z:6});
  const root=new Group(),time={value:0},looks=new LookCache();
  const deps={parent:root,time,looks,settings:defaultSettings,actors:{get:()=>undefined}} as unknown as FxDeps;
  const layer=new AxisEffects(deps,{} as ReferenceCasts,()=>0);
  const clip={...impactClip('slash'),at:.01,duration:.02,blend:.005};
  layer.handle({type:'abilityRelease',id:actor.id,abilityId:'tank.slam',yaw:0,pos:actor.pos,aimPoint:actor.pos,feel:'small'},w,0,undefined,[clip]);
  layer.update(.05,w,actor.id);
  assert.ok(root.getObjectByName('Timeline slash surface'));
  layer.update(.016,w,actor.id);
  assert.equal(root.getObjectByName('Timeline slash surface'),undefined);
  layer.dispose();
});

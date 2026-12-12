import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import * as THREE from 'three';
import {createSession} from '../../src/game/session';
import {newProfile} from '../../src/meta/profile';
import {EntryScene} from '../../src/view/entryScene';
import {splitTrainBuild} from '../../scripts/scene-bake/native-golden.mjs';

for (const dungeonId of ['scene.golden-line','dg.moonwake']) {
  test(`entry renders the live floor, actors and combat cues in ${dungeonId}`, () => {
    const session=createSession({dungeonId,depth:1,partyMode:'solo',role:'dps',classKey:'mage',seed:42},newProfile());
    const entry=new EntryScene(session);
    const {player,playerId}=session;
    const camera=new THREE.PerspectiveCamera();
    const group=new THREE.Group();
    const mat=new THREE.MeshStandardMaterial();
    const body=new THREE.SkinnedMesh(new THREE.BoxGeometry(),mat);
    body.bind(new THREE.Skeleton([new THREE.Bone()]));
    const actor={id:playerId,group,body,mat,...player.pos,topY:()=>group.position.y+2};
    const actors=new Map([[playerId,actor]]);
    const {x,z}=player.pos;
    group.position.set(x,entry.ground(x,z),z);
    entry.update(actors,camera,null);
    const mesh=entry.scene.children.find(o=>o instanceof THREE.SkinnedMesh) as THREE.SkinnedMesh;
    assert.notEqual(mesh,body);
    assert.equal(mesh.skeleton,body.skeleton);
    assert.deepEqual(mesh.position,group.position);
    const floor=entry.scene.children[0].children[0] as THREE.Mesh;
    const cues=entry.scene.children[1] as THREE.Mesh;
    const vertices=floor.geometry.getAttribute('position');
    assert.ok(vertices.count>0 && vertices.array.every(Number.isFinite));
    const initial=cues.geometry.drawRange.count;
    group.position.z+=.5;
    entry.update(actors,camera,{kind:'cone',pos:player.pos,yaw:0,range:8,arcDeg:90});
    assert.ok(cues.geometry.drawRange.count>initial);
    assert.equal(mesh.position.z,group.position.z);
    entry.event({type:'abilityRelease',id:playerId,castId:1,abilityId:'mage.bolt1',
      pos:player.pos,aimPoint:player.pos,yaw:0,feel:'large'});
    entry.update(actors,camera,null);
    assert.ok(cues.geometry.drawRange.count>initial);
    actors.clear();
    entry.update(actors,camera,null);
    assert.equal(mesh.parent,null);
    let disposed=0;
    for(const geometry of [floor.geometry,cues.geometry]) geometry.addEventListener('dispose',()=>disposed++);
    body.geometry.addEventListener('dispose',()=>assert.fail('actor mesh belongs to the detailed scene'));
    mat.addEventListener('dispose',()=>assert.fail('entry must not dispose the shared material'));
    entry.dispose();
    assert.equal(disposed,2);
    assert.equal(entry.scene.children.length,0);
  });
}

test('meadow blades preserve floor depth and projected edges stop at missing cells in both entry modes',()=>{
  const session=createSession({dungeonId:'scene.golden-line',depth:1,partyMode:'solo',role:'dps',classKey:'mage',seed:42},newProfile());
  const {layout}=session.world, {x,z}=session.player.pos;
  const gap=(Math.floor(z)+2)*layout.cols+Math.floor(x);
  layout.tiles[gap]=0;
  const camera=new THREE.PerspectiveCamera();
  for(const compact of [false,true]) {
    const entry=new EntryScene(session,compact);
    const patches=entry.scene.children[0].children as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>[];
    const blades=patches.find(m=>!m.material.depthWrite), floor=patches.find(m=>m.material.depthWrite);
    assert.ok(blades && floor && blades.renderOrder>floor.renderOrder);
    assert.equal(blades.material.depthTest,true);
    const cue=entry.scene.children[1] as THREE.Mesh<THREE.BufferGeometry,THREE.MeshBasicMaterial>;
    assert.equal(cue.material.depthTest,true);
    assert.equal(cue.material.depthWrite,false);
    entry.update(new Map(),camera,{kind:'line',pos:{x,z},yaw:0,width:.4,length:5});
    const pos=cue.geometry.attributes.position;
    const color=cue.geometry.attributes.color;
    const target=new THREE.Color(0x5affdc);
    let before=false,after=false;
    for(let i=0;i<cue.geometry.drawRange.count;i+=3) {
      if(Math.abs(color.getX(i)-target.r)>.001 || Math.abs(color.getY(i)-target.g)>.001) continue;
      const row=Math.floor((pos.getZ(i)+pos.getZ(i+1)+pos.getZ(i+2))/3);
      assert.notEqual(row,Math.floor(z)+2);
      if(row<Math.floor(z)+2) before=true;
      if(row>Math.floor(z)+2) after=true;
    }
    assert.ok(before && after);
    entry.dispose();
  }
});

test('train construction yields between factory calls without changing update callbacks',()=>{
  const source='export async function create(ctx){const a=engine(ctx);const b=cab(a);return {update(){const t=tick(b)}}}';
  const built=splitTrainBuild(source);
  assert.equal(built.match(/await new Promise/g)?.length,2);
  assert.ok(built.endsWith('return {update(){const t=tick(b)}}}'));
  const dir='public/hd/fx-native/';
  const bundle=readFileSync(dir+'goldenline.mjs');
  const {modules}=JSON.parse(readFileSync(dir+'sources.json','utf8'));
  assert.equal(createHash('sha256').update(bundle).digest('hex'),modules['goldenline.mjs']);
});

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

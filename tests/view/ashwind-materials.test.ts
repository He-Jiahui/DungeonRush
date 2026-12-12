import assert from 'node:assert/strict';
import {statSync} from 'node:fs';
import {test} from 'node:test';
import * as T from 'three';
import {buildLayout} from '../../src/run';
import {Disposer} from '../../src/view/util';
import {steppeGround} from '../../src/view/scenes/steppe-ground';
import {droveTrack, fordMoisture, steppeHeight} from '../../src/view/scenes/steppe-land';
import {steppeContact} from '../../src/view/scenes/steppe-groves';
import {sarsen} from '../../src/view/scenes/sarsen.js';
import {wardTrailDistance} from '../../src/view/scenes/ward-turf';
import {wardAtlas} from '../../src/view/scenes/ward-atlas';

const layout = buildLayout('dg.steppe', 7);

test('wet silt follows the low ford, the drove climbs to the last Wardring', () => {
  const height = steppeHeight(layout);
  assert.ok(fordMoisture(191,74,height(191,74)) > .9);
  assert.equal(fordMoisture(191,74,0),0);
  assert.equal(fordMoisture(128,74,-3),0);
  for (const [x,z] of [[189,74],[214,74],[214,105],[214,135],[160,134],[84,120],[44,120],[44,165]])
    assert.ok(droveTrack(x,z)<1.6, `${x},${z}`);
  for(let z=120;z<=169;z++) assert.ok(wardTrailDistance(44,z)<1);
  assert.ok(wardTrailDistance(128,64)<1);
});

test('terrain tiles share a four-byte habitat field and shadows under the stone feet', () => {
  const root=new T.Group(), owner=new Disposer();
  steppeGround(layout, root, owner, false);
  const tiles=root.children as T.Mesh<T.BufferGeometry,T.MeshStandardMaterial>[];
  const {fieldHabitat,fieldCover,position}=tiles[0].geometry.attributes;
  assert.ok(fieldHabitat.normalized && fieldHabitat.array instanceof Uint8Array);
  assert.equal(fieldHabitat.array.length,position.count*4);
  for(const t of tiles) assert.equal(t.geometry.attributes.fieldHabitat,fieldHabitat);
  const at=(x:number,z:number)=>(x+45)*(layout.rows+96)+z+45;
  assert.ok(fieldHabitat.getX(at(191,74))>.9);
  assert.ok(fieldCover.getZ(at(191,74))<.1);
  const shadow=steppeContact(layout);
  const stones=layout.props.filter(p=>p.kind==='stalagmite');
  assert.ok(stones.length>0);
  for (const {pos} of stones) {
    const x=Math.round(pos.x), z=Math.round(pos.z);
    assert.ok(shadow(x,z)>.04);
    assert.ok(Math.abs(shadow(x,z)-fieldCover.getW(at(x,z)))<.0001);
  }
  assert.equal(tiles[0].material.userData.steppe.uniforms.wardReady.value,0);
  owner.dispose();
});

test('piers darken in their sockets without staining the underside of lintels', () => {
  for (const cap of [true,false]) {
    const geo=sarsen(1.2,4,1.1,42,cap), {position,color}=geo.attributes;
    assert.equal(color.count,position.count);
    let floor=0;
    for(let i=0;i<position.count;i++) if(position.getY(i)<.02){
      assert.equal(color.getX(i)<color.getZ(i),!cap);
      floor++;
    }
    assert.ok(floor>0);
    geo.dispose();
  }
});

test('both atlas planes must decode, are shared per scene and fit their transfer budget', () => {
  const owner=new Disposer(), a=new T.Texture(), b=new T.Texture();
  const low=wardAtlas(owner,false,a,b), ground=wardAtlas(owner,true,a,b), stone=wardAtlas(owner,true,a,b);
  assert.equal(low.wardSurface.value,a);
  assert.equal(low.wardRelief.value,b);
  assert.equal(ground.wardSurface.value,stone.wardSurface.value);
  assert.equal(ground.wardRelief.value,stone.wardRelief.value);
  assert.equal(ground.wardSurface.value.colorSpace,T.SRGBColorSpace);
  assert.equal(ground.wardRelief.value.colorSpace,T.NoColorSpace);
  ground.wardSurface.value.image={width:640,height:640};
  assert.equal(stone.wardReady.value,0);
  ground.wardRelief.value.image={width:448,height:448};
  assert.equal(stone.wardReady.value,1);
  assert.equal(low.wardReady.value,0);
  for(const key of ['surface','relief'])
    assert.ok(statSync(`public/hd/steppe-textures/ward-${key}.webp`).size<256000);
  owner.dispose();
});

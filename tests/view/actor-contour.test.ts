import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import { ActorContour, contourBudget } from '../../src/view/actorContour';

test('rigid equipment follows its own joint in one draw, including gear shown after the outline was built', () => {
  const actor = new THREE.Group(), source = new THREE.Group();
  actor.add(source);
  const metal = new THREE.MeshBasicMaterial(), glass = new THREE.MeshBasicMaterial({transparent:true});
  const body = new THREE.Mesh(new THREE.BoxGeometry(),metal);
  const weapon = new THREE.Mesh(new THREE.BoxGeometry(.2,.6,.2),metal);
  const glint = new THREE.Mesh(new THREE.BoxGeometry(),glass);
  source.add(body,weapon,glint); weapon.visible = false;
  const outline = new ActorContour(source,actor);
  assert.equal(outline.show('soft',0xfaf0ac,2,4),1);
  const hull = actor.getObjectByName('actor-silhouette') as THREE.SkinnedMesh;
  assert.equal(hull.geometry.index!.count,body.geometry.index!.count+weapon.geometry.index!.count);
  assert.equal(hull.skeleton.bones[0].matrixWorld,body.matrixWorld);
  assert.equal(hull.skeleton.bones[1].matrixWorld.determinant(),0);
  weapon.position.y = 2; weapon.visible = true; actor.updateMatrixWorld(true);
  outline.show('soft',0xfaf0ac,2,4);
  assert.equal(hull.skeleton.bones[1].matrixWorld,weapon.matrixWorld);
  assert.equal(hull.skeleton.bones[1].matrixWorld.elements[13],2);
  outline.setSource(body);
  assert.equal(hull.parent,null);
  assert.equal(body.parent,source);
  outline.dispose();
  for (const m of [body,weapon,glint]) m.geometry.dispose();
  metal.dispose(); glass.dispose();
});

test('mixed-material skinned imports outline only opaque groups and retain their skeleton after a mode change', () => {
  const root = new THREE.Group(), geometry = new THREE.BoxGeometry();
  const count = geometry.getAttribute('position').count;
  geometry.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(new Uint16Array(count*4),4));
  const weights = new Float32Array(count*4);
  for (let i=0; i<count; i++) weights[i*4]=1;
  geometry.setAttribute('skinWeight',new THREE.Float32BufferAttribute(weights,4));
  const paints = [new THREE.MeshBasicMaterial(),new THREE.MeshBasicMaterial({alphaTest:.5})];
  geometry.groups.forEach((g,i)=>g.materialIndex = i%2);
  const body = new THREE.SkinnedMesh(geometry,paints), bone = new THREE.Bone();
  root.add(body); body.add(bone); body.bind(new THREE.Skeleton([bone]));
  let disposed = false; geometry.addEventListener('dispose',()=>{disposed=true;});
  const outline = new ActorContour(body,root);
  for (const mode of ['strong','soft'] as const) {
    assert.equal(outline.show(mode,0,2,1),1);
    const hull = body.getObjectByName('actor-silhouette') as THREE.SkinnedMesh;
    assert.equal(hull.geometry.index!.count,geometry.index!.count/2);
    assert.equal(hull.skeleton,body.skeleton);
    assert.equal(body.children.filter(m=>m.name==='actor-silhouette').length,1);
    assert.equal(hull.castShadow,false);
    assert.ok(hull.renderOrder < body.renderOrder);
    outline.hide();
    assert.equal(body.renderOrder,0);
  }
  outline.dispose(); assert.equal(disposed,false); assert.equal(bone.parent,body);
  geometry.dispose(); body.skeleton.dispose(); paints.forEach(m=>m.dispose());
});

test('quality, adaptive resolution and the off switch bound silhouette draws', () => {
  assert.equal(contourBudget('high',1,'strong'),10);
  assert.equal(contourBudget('high',.9,'soft'),4);
  assert.equal(contourBudget('medium',1,'strong'),4);
  for (const mode of ['strong','soft'] as const) {
    assert.equal(contourBudget('low',1,mode),0);
    assert.equal(contourBudget('high',.8,mode),0);
  }
  assert.equal(contourBudget('high',1,'off'),0);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { Group, PerspectiveCamera, PointLight, Scene, Vector3 } from 'three';
import { SourceLights } from '../../src/view/vfx/sourceLights';

test('overlapping source casts keep six shader lights and preserve emitter positions and expiry',()=>{
  const scene=new Scene(),camera=new PerspectiveCamera(),rig=new SourceLights(scene);
  function stage(offset:number){
    const root=new Group();root.position.x=offset;scene.add(root);
    const lights=Array.from({length:6},(_,i)=>{
      const light=new PointLight(0xffae52,i===0?2:0,8,2);
      light.position.set(1,3,2);root.add(light);return {light};
    });
    return {root,lights:{lights}};
  }
  const a=stage(2),b=stage(-2);
  for(const stages of [[a],[a,b],[b]]){
    for(const s of [a,b])s.root.visible=stages.includes(s);
    rig.collect(stages,camera);
    const visible:PointLight[]=[];
    scene.traverseVisible(o=>{if(o instanceof PointLight)visible.push(o);});
    assert.equal(visible.length,6);
    const lit=visible.filter(l=>l.intensity>0);
    assert.deepEqual(lit.map(l=>l.position.toArray()),stages.map(s=>s.lights.lights[0].light.getWorldPosition(new Vector3()).toArray()));
    assert.ok(lit.every(l=>l.color.getHex()===0xffae52 && l.distance===8 && l.intensity===2));
    rig.restore();
    assert.ok(stages.every(s=>s.lights.lights.every(({light})=>light.visible)));
  }
  rig.dispose();
  assert.equal(scene.children.length,2);
});

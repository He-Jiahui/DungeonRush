import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { allEnemies, allClasses, getEnemy } from '../../src/core/registry';
import { RigLibrary } from '../../src/view/rig';
import { enemyLooks,classOutfits } from '../../src/art/actorModels';

installContent();
test('every registered actor has a body with valid UVs and normalized, in-range skin weights',()=>{
  const library=new RigLibrary();
  try {
    assert.deepEqual([...enemyLooks.keys()].sort(),allEnemies().map(d=>d.id).sort());
    assert.equal(new Set(Object.values(classOutfits)).size,allClasses().length);
    const templates=[...allEnemies().map(d=>library.get(d.visual,d.id)),...allClasses().map(d=>library.get(d.visual,'',d.key))];
    for(const tpl of templates){
      assert.ok(tpl.look); const geo=tpl.body, uv=geo.getAttribute('uv'), skin=geo.getAttribute('skinIndex'), weights=geo.getAttribute('skinWeight');
      assert.equal(uv.count,geo.getAttribute('position').count,tpl.key);
      for(let i=0;i<weights.count;i++){
        assert.ok(Math.abs(weights.getX(i)+weights.getY(i)+weights.getZ(i)+weights.getW(i)-1)<.001,tpl.key);
        for(let j=0;j<4;j++)assert.ok(skin.getComponent(i,j)<tpl.bones.length,tpl.key);
      }
    }
  } finally { library.dispose(); }
});
test('riders fire from the rider hand and bat quality levels share the wing rig',()=>{
  const library=new RigLibrary(); const rig=(id:string,low=false)=>library.get(getEnemy(id).visual,id,undefined,low);
  try{
    for(const id of ['boss.unbridled','mob.steppe.cindershod.bowrider']){
      const r=rig(id);assert.equal(r.look,'mounted');assert.equal(r.bones[r.focus!.bone].name,'haL');
    }
    const bat=rig('mob.crag.vermin.rafterbat'),low=rig('mob.crag.vermin.rafterbat',true);
    assert.deepEqual(bat.bones.map(b=>b.name),low.bones.map(b=>b.name));assert.ok(low.body.index!.count<bat.body.index!.count);
    assert.notEqual(bat,rig('mob.tide.leech'));assert.equal(rig('boss.ysolde.add.reflection').archetype,'serpent');
  }finally{library.dispose();}
});

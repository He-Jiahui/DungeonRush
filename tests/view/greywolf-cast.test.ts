import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4} from 'three';
import {bindSourceHumanoid} from '../../src/view/scenes/greywolf-skeleton';
import {foePresentation} from '../../src/view/scenes/greywolf-foes';
import {RigLibrary} from '../../src/view/rig';
import {installContent} from '../../src/content';
import {allClasses} from '../../src/core/registry';

installContent();
test('all 36 equipped specializations fit the native joint tree and preserve their original mesh bind matrices',()=>{
  const rigs=new RigLibrary();let count=0;
  try{for(const cls of allClasses())for(const spec of cls.specs??[]){
    const visual={...cls.visual,...spec.visual};const t=rigs.get(visual,cls.id,cls.key), root=new Group();
    const bones=bindSourceHumanoid(t,root,true);root.updateMatrixWorld(true);
    assert.equal(root.children.length,1,spec.id);assert.equal(bones[t.handR].name,'handR');assert.equal(bones[t.handL].name,'handL');
    assert.ok(root.getObjectByName('neck'));assert.equal(bones[t.head].parent?.name,'neck');
    bones.forEach((bone,i)=>{const product=new Matrix4().multiplyMatrices(bone.matrixWorld,t.inverses[i]);const identity=new Matrix4();assert.ok(product.elements.every((n,j)=>Math.abs(n-identity.elements[j])<1e-6),spec.id+' '+bone.name);});count++;
  }assert.equal(count,36);}finally{rigs.dispose();}
});
test('the source map selects its patrol, elite and guardian, preserving species on the original DungeonRush maps',()=>{
 for(const [map,costume,boss,mob,elite] of [
  ['gw.sunken_bell_mine','classic','boss.vharn','mob.ember.slinger','mob.ember.crusher'],['gw.goblin_caves','classic','boss.vharn','mob.ember.thrall','mob.ember.crusher'],['gw.huangquan_ferry','youming','boss.eclipsed','mob.moon.bowman','mob.moon.templar'],['gw.yanluo_hall','youming','boss.eclipsed','mob.moon.vigilant','mob.moon.templar'],
 ] as const)for(const id of [boss,mob,elite])assert.ok(foePresentation(map,costume,id),map+' '+id);
 assert.deepEqual(foePresentation('gw.goblin_caves_5x5','classic','boss.vharn','cyclops'),{asset:'cyclops'});
 assert.equal(foePresentation('dg.steppe','classic','boss.cinderhorn'),null);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { ReferenceCasts } from '../../src/view/vfx/referenceCasts';
import { ClarityGovernor } from '../../src/view/clarity';
import { defaultSettings } from '../../src/meta/profile';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';

test('five simultaneous party releases preserve the player cast and respect the live effect density', () => {
  const settings=defaultSettings();
  const session=createSession({dungeonId:'dg.emberfall',depth:1,partyMode:'party',role:'dps',classKey:'mage',seed:42},newProfile());
  const root=new Group();
  const casts=new ReferenceCasts(root,()=>0,new ClarityGovernor());
  const party=session.world.party();
  assert.equal(party.length,5);
  let playerCast;
  for(const e of party){
    casts.handle({type:'abilityRelease',id:e.id,castId:e.id,abilityId:'mage.eq.ult',
      pos:e.pos,aimPoint:e.pos,yaw:0,feel:'large'},session.world,session.playerId,settings);
    if(e.id===session.playerId)playerCast=root.children.filter(group=>group.userData.source).at(-1);
  }
  assert.ok(playerCast);
  const visible=()=>root.children.filter(group=>group.userData.source && group.visible);
  for(const [density,count] of [['focus',2],['essential',1],['full',4]] as const){
    casts.update(0,session.world,{...settings,fxDensity:density});
    assert.equal(visible().length,count);
    assert.ok(visible().includes(playerCast),'player cast remains visible');
    assert.ok(visible().every(group=>group.scale.y<group.scale.x),'vertical columns have a lower profile');
  }
  casts.dispose();
});

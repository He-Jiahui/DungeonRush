import {getBlueprint} from '../../src/run/dungeons';
import {authoredWaves} from '../../src/run/encounterSites';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getStatus,hasStatusDef,hasEnemy} from '../../src/core/registry';
import {newProfile} from '../../src/meta/profile';
import {activeProject,selectProject} from '../../src/objects/project';
import {listDungeons} from '../../src/run';
import {baseScaling} from '../../src/run/scaling';
import {createSession} from '../../src/game/session';
import {sceneAsset,nativeSceneId,validateWorldContent,type DungeonAsset,type SceneAsset} from '../../src/objects/worldContent';
import {SceneEncounter} from '../../src/run/sceneEncounter';
import {arena} from './helpers';
installContent();
test('placed units honor map offsets, facing, delayed activation and cleanup',()=>{
  const scene=structuredClone(sceneAsset(nativeSceneId('dg.emberfall')));
  const unit={kind:'unit' as const,id:'mob.ember.crusher'};
  scene.placements=[
    {id:'gate',name:'Gate',unit,x:4,z:6,yaw:90,inCombat:false,onStart:true},
    {id:'late',name:'Late',unit,x:8,z:6,yaw:0,inCombat:true,onStart:false}];
  scene.rules=[{id:'arrive',name:'Reinforce',once:true,event:{kind:'clear',wave:'gate'},conditions:[],actions:[{kind:'spawn',wave:'late'}]}];
  const worldContent={scenes:[scene],dungeons:[]};
  validateWorldContent(worldContent,hasEnemy,hasStatusDef);
  const {world}=arena();
  const encounter=new SceneEncounter(world,JSON.parse(JSON.stringify(scene)),{x:1,z:1},1,{hpMult:1,dmgMult:1},()=>{});
  encounter.update(.1);assert.equal(encounter.enemies.length,1);
  const guard=encounter.enemies[0];
  assert.deepEqual(guard.pos,{x:5,z:7});assert.equal(guard.yaw,Math.PI/2);
  assert.equal(guard.inCombat,false);world.despawn(guard.id);
  encounter.update(.1);assert.equal(encounter.enemies.length,1);
  assert.equal(encounter.enemies[0].inCombat,true);
  encounter.dispose();assert.equal(encounter.enemies.length,0);
  scene.placements[0].unit.id='broken.unit';
  assert.throws(()=>validateWorldContent(worldContent,hasEnemy,hasStatusDef),/放置单位/);
});
test('registered campaign preserves the party across two real maps, applies difficulty and resolves ordered region ECA and wave-clear progression',()=>{
  const previous=activeProject,first=structuredClone(sceneAsset(nativeSceneId('dg.emberfall'))),second=structuredClone(sceneAsset(nativeSceneId('dg.moonwake')));
  first.id='qa.campaign.first';first.name='Entry encounter';second.id='qa.campaign.last';
  const region=first.regions[0].id;
  first.waves=[{id:'guard',name:'Guards',region,members:[{unit:'mob.ember.crusher',count:2}]}];
  first.rules=[{id:'entry',name:'Entry',once:true,event:{kind:'enter',region},conditions:[{kind:'depth',min:3}],actions:[{kind:'flag',name:'armed',value:true},{kind:'spawn',wave:'guard'}]},
    {id:'won',name:'Go',once:true,event:{kind:'clear',wave:'guard'},conditions:[{kind:'flag',name:'armed',value:true},{kind:'cleared',wave:'guard'}],actions:[{kind:'advance'}]}];
  second.rules=[{id:'finish',name:'Finish',once:true,event:{kind:'timer',seconds:.1},conditions:[],actions:[{kind:'advance'}]}];
  const d:DungeonAsset={id:'dungeon.qa.two-maps',name:'Test run',description:'QA',stages:[first.id,second.id],timeLimit:90,difficulty:[{depth:3,hp:2,damage:1.2}],penalties:[{depth:3,status:'st.chilled'}]};
  const data={scenes:[first,second],dungeons:[d]};validateWorldContent(data,hasEnemy,hasStatusDef);
  try{selectProject({...previous,worldContent:data});assert.equal(listDungeons().find(x=>x.id===d.id)?.roomCount,2);
    const s=createSession({dungeonId:d.id,partyMode:'solo',role:'tank',classKey:'tank',depth:3,seed:242},newProfile(),false);const p=s.player,pid=p.id,ends:string[]=[];s.world.onEvent(e=>{if(e.type==='runComplete')ends.push(e.result.dungeonId);});
    const old=new Set(s.world.entities.map(e=>e.id));s.step();assert.equal(s.world.layout.dungeonId,'dg.emberfall');assert.ok(s.world.hasStatus(p,'st.chilled'));const guards=s.world.entities.filter(e=>!old.has(e.id)&&e.defId==='mob.ember.crusher'&&e.custom.hpMult===baseScaling(3,'solo').hpMult*2);assert.equal(guards.length,2);assert.equal(guards[0].custom.hpMult,baseScaling(3,'solo').hpMult*2);
    for(const e of guards)s.world.dealDamage(p.id,e,1e8,{raw:true});s.step();assert.equal(s.run.roomIndex,1);assert.equal(s.world.layout.dungeonId,'dg.moonwake');assert.equal(s.player.id,pid);assert.equal(s.player,p);assert.ok(s.world.isWalkable(p.pos,p.radius));assert.deepEqual(ends,[]);for(let i=0;i<12;i++)s.step();assert.deepEqual(ends,[d.id]);assert.equal(s.run.result?.success,true);assert.equal(s.run.forces,2);
  }finally{selectProject(previous);}
});


test('explicit native arena waves retain edited count and budgets in the director plan',()=>{
  const previous=activeProject,b=getBlueprint('dg.steppe');const arena=b.arenas.find(a=>{const recipe=authoredWaves(b.info.id,b.rooms.findIndex(r=>r.id===a.room),a).recipe;return ['surge','counterattack'].includes(recipe.type);})!;
  const scene=structuredClone(sceneAsset(nativeSceneId(b.info.id)));const waves=[3,17,4,12,9].map(budget=>({budget}));scene.arenas={[arena.room]:waves};
  try{selectProject({...previous,worldContent:{scenes:[scene],dungeons:[]}});const s=createSession({dungeonId:b.info.id,partyMode:'solo',role:'tank',classKey:'tank',depth:1,seed:242},newProfile(),false);
    assert.equal(s.run.rooms.find(r=>r.id===arena.room)?.waves,waves.length);assert.deepEqual(authoredWaves(b.info.id,b.rooms.findIndex(r=>r.id===arena.room),arena,waves).waves.map(w=>w.budget),[3,17,4,12,9]);
  }finally{selectProject(previous);}
});


import {test} from 'node:test';
import assert from 'node:assert/strict';
import {installContent} from '../../src/content';
import {getEnemy} from '../../src/core/registry';
import {authored,objectKey} from '../../src/objects/catalog';
import {installObject,unitFrom} from '../../src/objects/install';
import {checkObjects} from '../../src/objects/check';
import {arena,ability,member,run} from './helpers';
import {stepMachine,animationPhase,checkMachine,type Machine} from '../../src/objects/stateMachine';
import {replaceReferences} from '../../src/objects/assetOperations';
import {assetLinks} from '../../src/timeline/assetLinks';
import type {ProjectConfig} from '../../src/objects/project';
installContent();
test('reference locations and replacements include phase nodes, motion nodes, point spawns, events and dungeon penalties',()=>{
  const o=unitFrom(getEnemy('mob.ember.crusher'));
  o.lifecycle={initial:'phase',states:[{id:'phase',name:'Phase',skill:{kind:'skill',id:'tank.slam'}}],edges:[]};
  o.animation={initial:'pose',states:[{id:'pose',name:'Pose',motion:{kind:'motion',id:'idle'}}],edges:[]};
  const data:ProjectConfig={version:1,objects:[o],axes:[],worldContent:{
    scenes:[{id:'room',name:'room',regions:[],source:'dg.emberfall',waves:[],
      placements:[{id:'point',name:'Guard',unit:{kind:'unit',id:'guard'},x:0,z:1,yaw:180,inCombat:false,onStart:true}],
      rules:[{id:'rule',name:'After',once:true,event:{kind:'clear',wave:'point'},conditions:[],actions:[{kind:'status',status:'old'}]}]}],
    dungeons:[{id:'route',name:'Room',description:'',timeLimit:60,stages:['room'],difficulty:[],penalties:[{depth:3,status:'old'}]}]}};
  const links=()=>assetLinks([],[o],[],data);
  for(const [kind,id,key] of [['skill','tank.slam','phase'],['motion','idle','pose'],['unit','guard','point'],['status','old','rule']] as const){
    assert.ok(links().some(l=>l.ref.kind===kind&&l.ref.id===id&&l.clip===key));
    replaceReferences(data,{kind,id},id+'.new');
    assert.ok(!links().some(l=>l.ref.kind===kind&&l.ref.id===id),kind);
    assert.ok(links().some(l=>l.ref.kind===kind&&l.ref.id===id+'.new'&&l.clip===key));
  }
  replaceReferences(data,{kind:'scene',id:'room'},'room2');
  assert.deepEqual(data.worldContent!.dungeons[0].stages,['room2']);
  assert.equal(data.worldContent!.scenes[0].name,'room');
});
test('animation graph handles speed, priority, any-state holds and timed fades',()=>{
  const m:Machine={initial:'idle',states:['idle','move','hit'].map(id=>({id,name:id})),edges:[
    {from:'idle',to:'move',when:'moving',value:2,priority:1,blend:.15},
    {from:'*',to:'hit',when:'hit',value:0,priority:3,blend:.05},
    {from:'hit',to:'idle',when:'elapsed',value:.2,priority:1,blend:.2}]};
  const a={casting:false,hp:1,speed:2};
  checkMachine(m,'animation',[]);
  assert.equal(stepMachine(m,undefined,a,0).id,'move');
  let state=stepMachine(m,undefined,{...a,hit:true},0);
  assert.equal(state.id,'hit');assert.equal(state.edge?.blend,.05);
  state=stepMachine(m,state,{...a,hit:true},.2);
  assert.equal(state.id,'hit');assert.equal(state.entered,false);
  assert.equal(stepMachine(m,state,a,0).id,'idle');
  assert.equal(animationPhase({...m.states[0],speed:2},.75,1),.5);
  assert.equal(animationPhase({...m.states[0],loop:false},1.25,1),1);
  m.edges[0].to='gone';assert.throws(()=>checkMachine(m,'animation',[]),/连线/);
});
test('independent enemy lifecycles enter on the inclusive HP boundary and cast once in the simulation',()=>{
  const spell=ability('qa.phase.enter',{targeting:'enemy',range:12,castTime:0,effects:[{type:'damage',shape:{kind:'target'},amount:{base:17},canCrit:false}]});
  const o=unitFrom(getEnemy('mob.ember.crusher'));o.id='qa.phase.actor';o.abilities=[spell.id];
  o.lifecycle={initial:'first',states:[{id:'first',name:'Before'},{id:'second',name:'After',skill:{kind:'skill',id:spell.id}}],
    edges:[{from:'first',to:'second',when:'health',value:.5,priority:1,blend:0}]};
  checkObjects([JSON.parse(JSON.stringify(o))]);authored.set(objectKey(o),o);installObject(o);
  const {world,events}=arena();member(world,'dps',[],4,4);
  const a=world.spawnEnemy(o.id,{x:7,z:4},{inCombat:true}),b=world.spawnEnemy(o.id,{x:9,z:4},{inCombat:true});
  run(world,.1);assert.equal(a.custom.phase,1);
  a.hp=a.stats.maxHp*.5;run(world,.6);
  assert.equal(a.custom.phase,2);assert.equal(b.custom.phase,1);
  assert.equal(events.filter(e=>e.type==='damage'&&e.srcId===a.id&&e.abilityId===spell.id).length,1);
  o.animation={initial:'a',edges:[],states:[{id:'a',name:'broken',motion:{kind:'motion',id:'missing'}}]};
  assert.throws(()=>checkObjects([o]),/骨架/);
});

import test,{beforeEach} from 'node:test';
import assert from 'node:assert/strict';
import {showcaseA,showcaseB,showcaseC,emptyMontage} from '../../src/montage/showcases';
import type {World} from '../../src/sim/world';
import {SIM_DT} from '../../src/core/types';
import {activeProject} from '../../src/objects/project';
import {upgradeEdge} from '../../src/timeline/flows';
import {applyMontage} from '../../src/montage/compile';
import {validateMontage} from '../../src/montage/validate';
import type {Notify,SkillMontage} from '../../src/montage/model';
import {viewFx} from '../../src/montage/sampling';
import {makeTestAbility} from '../../src/sim/testing';
import {arena,member,dummy,ofType,resetContent,run} from './helpers';

beforeEach(resetContent);
function stage(m:SkillMontage){
  validateMontage(m);
  const {world,events}=arena();
  const def=applyMontage(makeTestAbility(m.id),m);
  const actor=member(world,'dps',[def],10,10,true),target=dummy(world,10,11.5);
  actor.intent.held=1;
  assert.ok(world.tryUseAbility(actor,def.id,{targetId:target.id,yaw:0}));
  return {world,actor,target,events};
}
test('showcase A: second contact alone gates the finisher',()=>{
  for(const connected of [true,false]){
    const {world,actor,target,events}=stage(showcaseA());
    run(world,.4);
    if(!connected)world.teleport(target,{x:10,z:18},0);
    run(world,.25);
    world.teleport(target,{x:10,z:11.5},0);
    run(world,1);
    assert.deepEqual(ofType(events,'damage').map(e=>e.timelineKey),connected?['hit1','hit2','hit3']:['hit1']);
    assert.deepEqual(events.filter(e=>e.type.startsWith('ability')).map(e=>e.type),['abilityStart','abilityRelease','abilityEnd']);
    assert.equal(actor.action,null);
  }
});
test('conditional FX use confirmed hits and cast-local state exactly once',()=>{
  const m=showcaseA();
  const cue:Notify={key:'clock',class:'Fx',track:'fx',at:.15,when:[{fn:'hit',args:['hit1']}],
    fx:{asset:'ring',anchor:'caster',offset:[0,0,0],scale:1,speed:1,trim:0,yaw:0,blend:0}};
  m.notifies.push(cue,{...cue,key:'bound',on:{event:'hit',source:'hit1'},at:0},
    {...cue,key:'never',when:[false]});
  const {world,events}=stage(m);run(world,2);
  assert.deepEqual(ofType(events,'objectFx').map(e=>e.timelineKey),['$fx:bound','$fx:clock']);
  assert.deepEqual(viewFx(m),{ruler:[],events:[]});
  cue.when=[{fn:'lt',args:[{fn:'randomReal',args:[0,1]},.5]}];
  assert.throws(()=>validateMontage(m),/随机/);
});
test('showcase B: release on second pass or hold to cap, preserving movement and potency',()=>{
  for(const early of [true,false]){
    const {world,actor,events}=stage(showcaseB());
    const p=(world as World).rt(actor).playback!;
    assert.equal(p.movement(),.65);run(world,.3);assert.equal(p.movement(),.25);
    run(world,.2);assert.equal(p.movement(),.65);
    if(early)actor.intent.held=0;
    run(world,.35);
    assert.equal(ofType(events,'abilityRelease').length,early?1:0);
    run(world,1);
    assert.deepEqual(events.filter(e=>e.type.startsWith('ability')||e.type==='damage').map(e=>e.type),['abilityStart','abilityRelease','damage','abilityEnd']);
    assert.equal(p.logic!.values.get('passes'),early?2:3);
    assert.equal(ofType(events,'damage')[0].amount,early?20:30);
  }
});
test('showcase C: shorten the live pulse interval; refund only before pulse three',()=>{
  for(const limit of [1.1,1.35,2]){
    const {world,actor,events}=stage(showcaseC());
    run(world,limit);
    const state=actor.abilities[0],left=state.cooldownLeft;
    if(limit<2){
      assert.equal(world.interrupt(actor),true);
      assert.equal(left-state.cooldownLeft,limit<1.25?4:0);
    }
    const times=[.5,1,1.25,1.5].filter(t=>t<limit);
    assert.deepEqual(ofType(events,'abilityPulse').map(ev=>ev.simTick),times.map(t=>Math.round(t/SIM_DT)));
    assert.deepEqual(ofType(events,'damage').map(ev=>ev.pulseIndex),times.map((_,i)=>i+1));
    assert.deepEqual(events.filter(e=>e.type.startsWith('ability')||e.type==='interrupted').map(e=>e.type),
      ['abilityStart','abilityRelease',...times.map(()=>'abilityPulse'),...limit<2?['interrupted']:[],'abilityEnd']);
  }
});
test('logic: reject invalid types, excessive steps, depth, static groups and names',()=>{
  const m=showcaseB(),t=m.triggers![0];
  t.conditions=[{var:'passes'}];assert.throws(()=>validateMontage(m),/变量/);
  t.conditions=[];t.actions=Array(257).fill({action:'end'});assert.throws(()=>validateMontage(m),/步骤/);
  t.actions=[];for(let i=0;i<9;i++)t.actions=[{action:'if',args:[true],then:t.actions}];
  assert.throws(()=>validateMontage(m),/嵌套/);
  t.actions=[{action:'each',args:[Array(65).fill(1)]}];assert.throws(()=>validateMontage(m),/单位组/);
  t.actions=Array.from({length:17},(_,i)=>({action:'timer',args:[String(i),1]}));assert.throws(()=>validateMontage(m),/计时器/);
  t.actions=[];m.variables=Array.from({length:33},(_,i)=>({type:'number',initial:0,name:String(i)}));assert.throws(()=>validateMontage(m),/上限/);
  m.variables=[];m.triggers=Array.from({length:33},(_,i)=>({...t,id:String(i)}));assert.throws(()=>validateMontage(m),/上限/);
});
test('logic: recursion and expanded loops abort locally, never enter wire events',()=>{
  for(const reason of ['depth','steps']){
    const m=emptyMontage('budget','预算');
    m.variables=[{name:'group',type:'group',initial:Array(64).fill(1)}];
    m.triggers=[{id:'recurse',name:'递归',conditions:[],events:[{event:'started'},{event:'custom'}],actions:reason==='depth'?
      [{action:'emit',args:['again']}]:[{action:'each',args:[{var:'group'}],then:Array(5).fill({action:'resource',args:[1]})}]}];
    const {world,events}=stage(m);run(world,2);
    assert.deepEqual(ofType(events,'montageDiagnostic').map(e=>e.reason),[reason]);
    assert.equal(ofType(world.drainEvents(),'montageDiagnostic').length,0);
    assert.equal(ofType(events,'abilityEnd').length,1);
  }
});
test('logic: seeded runs, class parameters, state callbacks and timer ownership',()=>{
  const original=activeProject.notifyClasses;
  activeProject.notifyClasses=[{id:'roll',name:'掷点',kind:'state',parameters:[{name:'vol',type:'number',initial:1}],
    onBegin:[{action:'sound',args:['begin',{var:'vol'}]}],onTick:[{action:'sound',args:['tick',{fn:'randomReal',args:[0,1]}]}],
    onEnd:[{action:'sound',args:['end',1]}]}];
  try{
    const m=emptyMontage('seed','随机');
    m.notifies.push({class:'roll',key:'roll',track:'battle',at:0,duration:.1,params:{vol:.25}});
    m.triggers=[{id:'timers',name:'延迟',events:[{event:'started'}],conditions:[],actions:[{action:'timer',args:['short',1.5]},
      {action:'timer',args:['long',1.5],outlive:true}]},{id:'ring',name:'响铃',events:[{event:'timer'}],conditions:[],actions:[{action:'sound',args:['ring',1]}]}];
    const sim=()=>{const {world,events}=stage(m);run(world,2);return ofType(events,'presentationCue').map(e=>e.cue);};
    const a=sim();assert.deepEqual(sim(),a);assert.equal(a[0].gain,.25);
    assert.equal(a[1].sound,'tick');assert.notEqual(a[1].gain,a[2].gain);
    assert.deepEqual(a.slice(-2).map(e=>e.sound),['end','ring']);
  }finally{activeProject.notifyClasses=original;}
});
test('logic: a confirmed edge enters the specified section and evaluates the following edge',()=>{
  const m=showcaseA(),next=emptyMontage('follow','追击'),end=emptyMontage('end','收尾');
  next.sections.push({id:'late',start:.5,name:'追击'});
  next.notifies[0].at=.5;
  m.defaults.flows=[{name:'追击',owner:'dps',trigger:'attack',steps:[m.id,next.id,end.id],window:2,edges:[
    {...upgradeEdge({from:m.id,to:next.id,condition:'hit',input:'skill',minResource:0,priority:1,start:0,end:1,interrupt:true}),section:'late'},
    {from:next.id,to:end.id,when:[{fn:'sameText',args:[{fn:'section',args:[]},'late']}],input:'skill',minResource:0,priority:1,start:0,end:1,interrupt:true}]}];
  validateMontage(m);
  const {world,events}=arena(),actor=member(world,'dps',[m,next,end].map(a=>applyMontage(makeTestAbility(a.id),a)),10,10,true);
  dummy(world,10,11.5);
  assert.ok(world.tryUseAbility(actor,m.id,{yaw:0}));
  assert.equal(world.tryUseAbility(actor,next.id),false);
  run(world,.2);assert.ok(world.tryUseAbility(actor,next.id));
  assert.equal(actor.action?.section,1);
  run(world,.1);assert.ok(world.tryUseAbility(actor,end.id));
  assert.deepEqual(ofType(events,'abilityRelease').map(e=>e.abilityId),[m.id,next.id,end.id]);
});

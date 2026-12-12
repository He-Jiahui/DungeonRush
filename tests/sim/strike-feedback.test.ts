import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HitStop } from '../../src/game/feel';
import { castHistory } from '../../src/core/castHistory';
import { axes, clipTrigger } from '../../src/timeline/axis';
import { ability, arena, dummy, member, ofType, resetContent, run } from './helpers';

const cut = { type: 'damage', shape: { kind: 'cone', range: 3, arcDeg: 130 },
  amount: { base: 50 }, canCrit: false, feel: 'large' } as const;

function setup() {
  resetContent();
  const {world, events} = arena(40,40);
  const swing = ability('tank.slam', {targeting:'direction', castTime:.2, recovery:.2, range:3,
    interruptible:true, effects:[cut]});
  const fan = ability('test.fan', {targeting:'direction', castTime:0, recovery:.1, range:8,
    effects:[{type:'projectile', speed:8, radius:.08, range:8, count:3, spreadDeg:60,
      onHit:[{...cut, shape:{kind:'target'}}]}]});
  const p = member(world,'tank',[swing,fan],15,15,true);
  return {world, events, p, swing, fan};
}

test('a full shield uses its own cue and the next body in a cleave still gets the hit accent', () => {
  const {world,events,p,swing} = setup();
  const guard = dummy(world,14.2,17), exposed = dummy(world,15.8,17);
  world.addShield(guard,5000,5,guard.id);
  const history = castHistory(world);
  assert.ok(world.tryUseAbility(p,swing.id,{yaw:0}));
  run(world,.24);
  const hits = ofType(events,'damage');
  assert.equal(hits.length,2);
  const shield = hits.find(e=>e.targetId===guard.id)!, body = hits.find(e=>e.targetId===exposed.id)!;
  assert.ok(shield.absorbed > 0 && shield.amount === 0 && body.amount > 0);
  assert.equal(body.primary,true);
  assert.equal(clipTrigger(shield),undefined);
  assert.equal(clipTrigger(body),'hit');
  assert.equal(ofType(events,'strikeOutcome').length,0);
  const clips = history.at(world.time).filter(c=>c.clipKey==='contact');
  assert.deepEqual(clips.map(c=>c.event.type==='damage'&&c.event.targetId),[exposed.id]);
  const stop = new HitStop();
  stop.onEvents([shield],{playerId:p.id});
  assert.equal(stop.remaining,0);
  stop.onEvents([body],{playerId:p.id});
  assert.ok(stop.active);
  stop.update(.3);
  assert.equal(stop.update(1/60),1);
});

test('one primary attack clip survives a double hit, cleave and allied heal in the same cast history', () => {
  const {world,p} = setup(), history = castHistory(world);
  const target = dummy(world,15,17), other = dummy(world,16,17);
  const cast = {srcId:p.id,abilityId:'hawk.sl.dart3',castId:81};
  const hit = {...cast,type:'damage',targetId:target.id,pos:target.pos,amount:15,absorbed:0,
    school:'physical',killed:false,crit:false,primary:true,feel:'medium'} as const;
  const heal = {...cast,type:'heal',targetId:p.id,pos:p.pos,amount:12,crit:false} as const;
  world.emit(hit);
  world.emit({...hit,primary:false});
  world.emit({...hit,targetId:other.id,primary:false});
  world.emit(heal);
  const cues = history.at(world.time).filter(c => c.clipKey);
  assert.deepEqual(cues.map(c => c.clipKey), ['contact','afterglow']);
  assert.ok(cues.every(c => c.event.type === 'damage' && c.event.targetId === target.id));
  assert.equal(clipTrigger({...hit,dot:true}), undefined);
  assert.equal(clipTrigger({...hit,pulseIndex:1}), undefined);
  assert.equal(clipTrigger({...heal,abilityId:'gale.rp.flick3'}), undefined);
  assert.equal(clipTrigger({...heal,abilityId:'heal.mend'}), 'hit');
  assert.equal(clipTrigger({...hit,abilityId:'test.multi',primary:false}), 'hit');
});

test('a hastened finisher passes from preparation to the edge and drops both on interrupt', () => {
  const {world,p} = setup(), history = castHistory(world);
  const abilityId = 'tank.br.arc3', axis = axes.get(abilityId)!, castTime = axis.windup / 2;
  world.emit({type:'abilityStart',id:p.id,abilityId,castTime,castId:86,yaw:0,telegraph:null,interruptible:true});
  const layers = (time:number) => history.at(time).filter(c => c.clipKey).map(c => c.clipKey);
  assert.deepEqual(layers(0), ['prepare','approach']);
  assert.deepEqual(layers(castTime * .8), ['approach']);
  assert.deepEqual(layers(castTime), []);
  world.emit({type:'abilityStart',id:p.id,abilityId,castTime,castId:87,yaw:0,telegraph:null,interruptible:true});
  world.emit({type:'interrupted',id:p.id,abilityId,castId:86,byId:null});
  assert.deepEqual(layers(0), ['prepare','approach']);
  world.emit({type:'interrupted',id:p.id,abilityId,castId:87,byId:null});
  assert.deepEqual(layers(0), []);
});

test('an empty swing reports once on release and an interrupted windup never reports a miss', () => {
  for (const interrupted of [false,true]) {
    const {world,events,p,swing}=setup();
    assert.ok(world.tryUseAbility(p,swing.id,{yaw:0}));
    run(world,.1);
    if (interrupted) assert.ok(world.interrupt(p));
    run(world,.5);
    const misses = ofType(events,'strikeOutcome');
    assert.equal(misses.length,interrupted?0:1);
    if (!interrupted) {
      const [release]=ofType(events,'abilityRelease');
      assert.deepEqual([misses[0].outcome, misses[0].castId, misses[0].simTick],['miss',release.castId,release.simTick]);
    }
  }
});

test('a volley can outlive recovery: only its last empty flight reports a miss', () => {
  for (const lands of [false,true]) {
    const {world,events,p,fan}=setup();
    if (lands) dummy(world,15,18);
    assert.ok(world.tryUseAbility(p,fan.id,{yaw:0}));
    run(world,.2);
    assert.equal(p.action,null);
    assert.equal(ofType(events,'strikeOutcome').length,0);
    run(world,1);
    const ends=ofType(events,'projectileEnd'), misses=ofType(events,'strikeOutcome');
    assert.equal(ends.length,3);
    assert.equal(misses.length,lands?0:1);
    if (!lands) assert.deepEqual([misses[0].simTick,misses[0].castId], [ends[2].simTick,ends[2].castId]);
  }
});

test('a front-facing pavise reports a block without damage or a second miss at expiry', () => {
  const {world,events,p,fan}=setup();
  const reload = ability('test.reload',{castTime:0, recovery:3, targeting:'none',effects:[]});
  const guard=dummy(world,15,18,{abilities:[reload.id]});
  guard.defId='mob.watch.boltman';
  world.teleport(guard,guard.pos,Math.PI);
  assert.ok(world.tryUseAbility(guard,reload.id,{yaw:Math.PI}));
  assert.ok(world.tryUseAbility(p,fan.id,{yaw:0}));
  run(world,1.2);
  assert.deepEqual(ofType(events,'strikeOutcome').map(e=>[e.outcome,e.targetId]),[['block',guard.id]]);
  assert.equal(ofType(events,'damage').length,0);
});

test('restored preparation ends on the true hastened release and skips an instant cast', () => {
  const {world,p,swing}=setup(), history=castHistory(world), axis=axes.get(swing.id)!;
  const start={type:'abilityStart',id:p.id,abilityId:swing.id,castTime:axis.windup/2,castId:41,
    yaw:0,telegraph:null,interruptible:true} as const;
  world.emit(start);
  const half=world.time+axis.windup/4;
  assert.ok(history.at(half).some(c=>c.clipKey==='prepare'));
  assert.ok(!history.at(world.time+start.castTime+.001).some(c=>c.clipKey==='prepare'));
  world.emit({...start,castTime:0,castId:42});
  assert.ok(!history.at(world.time).some(c=>c.clipKey==='prepare'&&c.event.castId===42));
});

test('an armed field can connect after recovery, and an empty field reports once at expiry', () => {
  for (const lands of [false,true]) {
    const {world,events}=setup();
    const field=ability('test.feedback.pool',{range:12,targeting:'ground',castTime:0,recovery:.1,
      effects:[{type:'zone',at:'aim',shape:{kind:'circle',radius:2},delay:.25,duration:1,interval:.2,
        onTick:[{...cut, shape:{kind:'target'}}]}]});
    const p=member(world,'dps',[field],20,20,true), point={x:20,z:26};
    assert.ok(world.tryUseAbility(p,field.id,{point}));
    run(world,.6);
    assert.equal(ofType(events,'strikeOutcome').length,0);
    if (lands) dummy(world,point.x,point.z);
    run(world,.9);
    const end=ofType(events,'zoneEnd').at(-1)!, misses=ofType(events,'strikeOutcome');
    assert.ok(end);
    assert.equal(misses.length,lands?0:1);
    if (!lands) assert.deepEqual([misses[0].castId,misses[0].simTick],[end.castId,end.simTick]);
  }
});

test('a channel gives one miss on natural completion and only the break cue on interruption', () => {
  for(const interrupted of [false,true]) {
    const {world,events}=setup();
    const song=ability('test.feedback.channel',{range:4,targeting:'direction',castTime:0,recovery:.2,interruptible:true,
      effects:[],channel:{duration:.6,interval:.2},channelEffects:[cut]});
    const p=member(world,'healer',[song],20,20,true);
    assert.ok(world.tryUseAbility(p,song.id,{yaw:0}));
    run(world,.3);
    assert.equal(ofType(events,'strikeOutcome').length,0);
    if(interrupted)assert.ok(world.interrupt(p));
    run(world,.6);
    assert.equal(ofType(events,'strikeOutcome').length,interrupted?0:1);
  }
});

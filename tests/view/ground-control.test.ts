import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { PlayerControl } from '../../src/game/playerControl';
import { newProfile } from '../../src/meta';
import { areaSkill, groundFootprint, groundPoint } from '../../src/core/groundCast';
import { getAbility } from '../../src/core/registry';
import type { ControlState, IView } from '../../src/core/types';
import { validatedIntent } from '../../src/net/validate';
import { RunHost } from '../../src/server/runHost';
import { summaryFromProfile } from '../../src/meta/summary';
import { idleIntent } from '../../src/net/netSession';

const input:ControlState={moveX:0,moveY:0,lookX:0,lookY:0,zoom:0,held:{},pressed:[],pause:false,interact:false,lockTarget:false};
const start=()=>createSession({dungeonId:'dg.moonwake',depth:1,role:'dps',classKey:'mage',partyMode:'party',seed:242},newProfile());

test('preview uses landing, channeled and selected shapes while homing spells still select units',()=>{
  const origin=start().player.pos, aim={x:origin.x,z:origin.z+6};
  const footprint=(id:string)=>{
    const def=getAbility(id);
    assert.ok(areaSkill(def,'a1'),id);
    return groundFootprint(def,origin,aim);
  };
  for (const [id,radius] of [['tank.br.ult',5],['mage.hf.ult',8]] as const) {
    const shape=footprint(id);
    assert.equal(shape.radius,radius);
    assert.deepEqual(shape.pos,aim);
  }
  assert.equal(footprint('hawk.lc.ult').width,3);
  assert.equal(footprint('hawk.lc.quiver').kind,'cone');
  assert.equal(footprint('snare.wf.sidewind').arcDeg,28);
  assert.equal(areaSkill(getAbility('mage.ult'),'ult'),false);
});

test('free cursor previews and confirms the clicked ground while movement stays camera-relative',()=>{
  const s=start(), p=s.player, control=new PlayerControl();
  const view = {
    look(){},
    getAim(cursor) {
      return {yaw:0, point:{...p.pos}, cursorPoint:cursor && {x:p.pos.x+cursor.x, z:p.pos.z+cursor.y}};
    },
  } satisfies Pick<IView,'look'|'getAim'>;
  const click={x:3,y:1}, moved={x:-2,y:3};
  for (const cursor of [moved, click]) {
    control.readFrame(s, {...input,moveY:1,targeting:'a1',cursor},view);
    assert.equal(p.intent.move.x,0);
    assert.equal(p.intent.move.z,1);
    assert.deepEqual(control.preview?.pos,groundPoint(s.world,p.pos,22,{x:p.pos.x+cursor.x,z:p.pos.z+cursor.y}));
    control.beforeTick(s);
    assert.deepEqual(p.intent.use,[]);
    control.afterTick(s);
  }
  const expected=control.preview!.pos;
  control.readFrame(s,{...input,cursor:moved,slotEdges:[{slot:'a1',down:true,dx:0,dy:0,click}]},view);
  control.readFrame(s,{...input,cursor:moved},view); // no simulation tick since the click
  assert.equal(control.preview,null);
  control.beforeTick(s);
  assert.deepEqual(p.intent.use,[p.loadout.a1]);
  assert.deepEqual(p.intent.placements,[{abilityId:p.loadout.a1,point:expected}]);
  s.step();
  assert.deepEqual(p.action?.aimPoint,expected);
  control.afterTick(s);
  control.beforeTick(s);
  assert.deepEqual(p.intent.use,[]);
});

test('confirmed lanes ignore later cursor motion and aim assist, including during buffering',()=>{
  const s=start(), p=s.player, control=new PlayerControl();
  const aim={yaw:0,point:p.pos,cursorPoint:{x:p.pos.x+6,z:p.pos.z}};
  control.frame(s,{...input,targeting:'a2'},aim);
  assert.equal(control.preview?.kind,'line');
  assert.equal(control.preview?.yaw,Math.PI/2);
  const edge={slot:'a2' as const,down:true,dx:0,dy:0,click:{x:100,y:100}};
  control.frame(s,{...input,slotEdges:[edge]},{yaw:0,point:p.pos},[aim]);
  control.beforeTick(s);
  const accepted=validatedIntent(p.intent,p,s.world)!;
  assert.deepEqual(accepted.placements,[{abilityId:p.loadout.a2,point:aim.cursorPoint}]);
  p.intent=accepted;
  const spell=p.abilities.find(a=>a.def.id===p.loadout.a2)!;
  spell.charges=0;spell.cooldownLeft=.06;
  s.world.spawnEnemy('mob.ember.thrall',{x:p.pos.x+4,z:p.pos.z+1},{inCombat:true});
  const events=s.step();
  control.afterTick(s);
  for(let i=0;i<8;i++) {
    p.intent.aimYaw=-Math.PI/2;
    events.push(...s.step());
  }
  const starts=events.filter(e=>e.type==='abilityStart'&&e.id===p.id);
  assert.equal(starts.length,1);
  assert.ok(starts[0].type==='abilityStart' && starts[0].yaw===Math.PI/2);
});

test('Ashbinder summons automatically select an enemy even in manual area mode',()=>{
  const s=createSession({dungeonId:'dg.moonwake',depth:1,role:'dps',classKey:'ashbinder',partyMode:'party',seed:242},newProfile());
  const p=s.player, control=new PlayerControl();
  const near=s.world.spawnEnemy('mob.ember.thrall',{x:p.pos.x,z:p.pos.z+2},{inCombat:true});
  const far=s.world.spawnEnemy('mob.ember.thrall',{x:p.pos.x+3,z:p.pos.z+5},{inCombat:true});
  const aim={yaw:0,point:near.pos,cursorPoint:{...far.pos}};
  control.frame(s,{...input,autoArea:false,pressed:['a1']},aim);
  assert.equal(control.preview,null);
  control.beforeTick(s);
  assert.deepEqual(p.intent.use,[p.loadout.a1]);
  assert.equal(p.intent.placements,undefined);
  const forged={...p.intent,placements:[{abilityId:p.loadout.a1!,point:far.pos}]};
  assert.ok(!validatedIntent(forged,p,s.world)?.placements?.length);
  s.step();
  assert.equal(p.action?.targetId,near.id);
});

test('a released placement survives camera turns, host validation and a busy simulation tick',()=>{
  const session=start(), control=new PlayerControl(), player=session.player;
  const spell=player.abilities.find(a=>a.def.id===player.loadout.a1)!;
  assert.equal(spell.def.targeting,'ground');
  const aim={yaw:0,point:{x:player.pos.x,z:player.pos.z+4}};
  const expected=groundPoint(session.world,player.pos,spell.def.range,aim.point);
  const edge={slot:'a1' as const,dx:0,dy:0};
  control.frame(session,{...input,held:{a1:true},slotEdges:[{...edge,down:true}]},aim);
  assert.deepEqual(control.preview?.pos,expected);
  control.beforeTick(session);
  assert.deepEqual(player.intent.use,[]);
  control.afterTick(session);
  const turned={yaw:1,point:{x:player.pos.x+4,z:player.pos.z}};
  control.frame(session,{...input,slotEdges:[{...edge,down:false}]},turned,[aim]);
  control.beforeTick(session);
  assert.equal(control.preview,null);
  const accepted=validatedIntent(player.intent,player,session.world)!;
  assert.deepEqual(accepted.placements,[{abilityId:spell.def.id,point:expected}]);
  assert.equal(validatedIntent({...accepted,placements:[{abilityId:player.loadout.basic,point:expected}]},player,session.world),null);
  spell.charges=0;spell.cooldownLeft=.05;
  player.intent=accepted;
  session.step();control.afterTick(session);
  let casts=0;
  for(let i=0;i<8;i++) {
    player.intent.aimPoint=turned.point;
    casts+=session.step().filter(e=>e.type==='abilityStart'&&e.id===player.id&&e.abilityId===spell.def.id).length;
  }
  assert.equal(casts,1);
  assert.deepEqual(player.action?.aimPoint,expected);
});

test('an idle, death or lost hold cancels the pending ground cast',()=>{
  const session=start(),p=session.player,control=new PlayerControl();
  const aim={yaw:0,point:p.pos},edge={slot:'a1' as const,dx:0,dy:0};
  for(const cancel of ['idle','death','lost hold']){
    control.frame(session,{...input,held:{a1:true},slotEdges:[{...edge,down:true}]},aim);
    if(cancel==='idle')control.idle();
    else { p.alive=cancel!=='death';control.frame(session,input,aim);p.alive=true; }
    control.frame(session,{...input,slotEdges:[{...edge,down:false}]},aim);
    control.beforeTick(session);assert.equal(control.preview,null);assert.deepEqual(p.intent.use,[]);
  }
});

test('a subsequent LAN look packet cannot move a ground cast awaiting its host tick',()=>{
  const host=new RunHost({dungeonId:'dg.moonwake',depth:1,role:'dps',partyMode:'party',seed:242},
    [{seat:'dps',classKey:'mage',summary:summaryFromProfile(newProfile(),'mage')}],false);
  host.drive('dps','player','Mage');
  const mage=host.entity('dps'), id=mage.loadout.a1;
  assert.ok(id, 'Mage must have a first skill equipped');
  const point=host.session.world.nearestWalkable({x:mage.pos.x,z:mage.pos.z+4});
  host.input('dps',{...idleIntent(),use:[id],placements:[{abilityId:id,point}]});
  host.input('dps',{...idleIntent(),aimYaw:2.8,aimPoint:{x:mage.pos.x-3,z:mage.pos.z}});
  const events=host.step();
  assert.deepEqual(mage.action?.aimPoint,point);
  assert.equal(events.filter(ev=>ev.type==='abilityStart'&&ev.id===mage.id).length,1);
  assert.equal(mage.intent.placements,undefined);
});

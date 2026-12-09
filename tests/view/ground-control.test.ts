import assert from 'node:assert/strict';
import test from 'node:test';
import { createSession } from '../../src/game/session';
import { PlayerControl } from '../../src/game/playerControl';
import { newProfile } from '../../src/meta';
import { groundPoint } from '../../src/core/groundCast';
import type { ControlState } from '../../src/core/types';
import { validatedIntent } from '../../src/net/validate';

const input:ControlState={moveX:0,moveY:0,lookX:0,lookY:0,zoom:0,held:{},pressed:[],pause:false,interact:false,lockTarget:false};
const start=()=>createSession({dungeonId:'dg.moonwake',depth:1,role:'dps',classKey:'mage',partyMode:'party',seed:242},newProfile());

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

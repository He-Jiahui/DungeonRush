import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TUNING } from '../../src/core/tuning';
import type { DungeonLayout, Settings } from '../../src/core/types';
import { CameraRig, boomLength, layoutBlocked } from '../../src/view/camera';
import { angleDiff, DEG, yawOf, yawTo } from '../../src/core/math';
import { PlayerControl } from '../../src/game/playerControl';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import type { CameraMode, ControlState } from '../../src/core/types';

const SETTINGS: Settings = { masterVolume: 1, sfxVolume: 1, musicVolume: 1, shake: 1, reduceFlash: false, mouseSensitivity: 1, invertY: false, quality: 'medium', showDamageNumbers: true, fov: 62 };

function controls(cameraMode: CameraMode) {
  const session = createSession({dungeonId:'dg.moonwake',depth:1,role:'dps',classKey:'mage',partyMode:'party',seed:242},newProfile());
  const player = session.player, rig = new CameraRig(SETTINGS), control = new PlayerControl();
  player.yaw = 0;
  rig.reset(0,player.pos);
  const target = session.world.spawnEnemy('mob.ember.thrall',{x:player.pos.x,z:player.pos.z+6});
  const view = {
    look:rig.look.bind(rig),
    getAim:()=>rig.getAim(player.pos),
    followYaw:(yaw:number,dt:number)=>rig.autoAlign(yaw,dt,5,Math.PI),
  };
  const input: ControlState = {cameraMode,moveX:0,moveY:0,lookX:0,lookY:0,zoom:0,held:{},pressed:[],pause:false,interact:false,lockTarget:false};
  const run=(change:Partial<ControlState>,frames=1)=>{
    for(let i=0;i<frames;i++)control.readFrame(session,{...input,...change},view,1/60);
  };
  return {rig,run,player,target,session};
}

test('mouse drag is measured in degrees per 100 CSS pixels and does not change stick speed',()=>{
  for(const sensitivity of [.1,1,1.5,5]){
    const rig = new CameraRig({...SETTINGS,mouseSensitivity:sensitivity});
    rig.look(100,0,0);
    assert.ok(Math.abs(rig.yaw/DEG + 20*sensitivity)<1e-8);
    const yaw=rig.yaw;
    rig.look(-100,0,0,true);
    assert.ok(Math.abs(rig.yaw-yaw-.22)<1e-8);
  }
});

test('analog movement follow turns once, without feeding camera rotation back into held movement',()=>{
  for(const [moveX,moveY] of [[1,0],[0,-1],[-1,1]]) {
    const {rig,player,target,run} = controls('movement');
    player.targetId = target.id;
    const {pitch,distance}=rig, expected=Math.atan2(-moveX,moveY);
    run({moveX,moveY});
    assert.ok(Math.abs(rig.yaw)<=Math.PI/60+.00001);
    run({moveX,moveY},240);
    assert.ok(Math.abs(angleDiff(expected,rig.yaw))<.001);
    assert.ok(Math.abs(angleDiff(expected,yawOf(player.intent.move)))<.001);
    assert.equal(rig.pitch,pitch);
    assert.equal(rig.distance,distance);
    const end=rig.yaw;
    run({},90);
    assert.equal(rig.yaw,end);
  }
});

test('target follow crosses the yaw seam along the short arc',()=>{
  const {player,target,rig,run}=controls('target');
  player.targetId=target.id;
  const {pitch}=rig;
  run({moveX:-1},120);
  assert.equal(rig.yaw,0);
  rig.yaw = Math.PI-.05;
  target.pos={x:player.pos.x-.3,z:player.pos.z-5};
  run({});
  assert.ok(angleDiff(Math.PI-.05,rig.yaw)>0);
  run({},120);
  assert.ok(Math.abs(angleDiff(rig.yaw,yawTo(player.pos,target.pos)))<.001);
  assert.equal(rig.pitch,pitch);
  target.alive=false;
  const end=rig.yaw;
  run({},15);
  assert.equal(rig.yaw,end);
});

test('free orbit preserves forward travel and waits for forward input to return behind the player',()=>{
  const {player,target,rig,run}=controls('auto');
  player.targetId=target.id;
  target.pos={x:player.pos.x+1,z:player.pos.z-4};
  run({turnX:0,moveY:1,draggingCamera:true,lookX:400});
  assert.equal(player.intent.move.z,1);
  const yaw=rig.yaw;
  run({turnX:0,moveY:1},35);
  assert.equal(rig.yaw,yaw);
  run({turnX:0,moveX:1},90);
  assert.equal(rig.yaw,yaw);
  run({turnX:0,moveY:-1},120);
  assert.equal(rig.yaw,yaw);
  assert.equal(player.intent.move.z,-.65);
  run({turnX:0},80);
  assert.equal(rig.yaw,yaw);
  run({turnX:0,moveY:1},180);
  assert.ok(Math.abs(rig.yaw)<2*DEG);
});

test('keyboard turn and right steering change body heading, strafing and backing up keep it',()=>{
  const {player,rig,run,session}=controls('auto');
  run({turnX:1},30);
  assert.ok(Math.abs(player.intent.facingYaw! + 65*DEG)<1e-6);
  run({turnX:0,steerCharacter:true,lookX:40,moveX:1});
  const yaw=rig.yaw;
  assert.equal(player.intent.facingYaw,yaw);
  assert.ok(Math.abs(angleDiff(yaw,yawOf(player.intent.move))+Math.PI/2)<1e-6);
  run({turnX:0,moveY:-1},90);
  for(let i=0;i<15;i++)session.step();
  assert.ok(Math.abs(angleDiff(yaw,player.yaw))<.001);
  assert.equal(rig.yaw,yaw);
});

test('manual rotation overrides all follow modes, including a stationary drag and skill preview',()=>{
  for(const mode of ['auto','movement','target','manual'] as const) {
    const {player,target,rig,run}=controls(mode);
    player.targetId=target.id;
    run({lookX:100,lookY:30,draggingCamera:true});
    const {pitch,yaw}=rig;
    assert.ok(Math.abs(yaw+20*DEG)<.0001);
    run({draggingCamera:true,moveX:1},100);
    run({},100);
    assert.equal(rig.yaw,yaw);
    target.pos={x:player.pos.x+7,z:player.pos.z};
    run({targeting:'a1',moveX:-1},90);
    assert.equal(rig.yaw,yaw);
    run({turnX:0,moveY:1},120);
    if(mode==='manual')assert.equal(rig.yaw,yaw);
    else assert.notEqual(rig.yaw,yaw);
    assert.equal(rig.pitch,pitch);
  }
});

/** 2 m cells; solid border plus an interior pillar block and a narrow corridor */
function layout(): DungeonLayout {
  const cols = 20;
  const rows = 20;
  const solid = new Uint8Array(cols * rows);
  const tiles = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const border = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      const block = c >= 8 && c <= 10 && r >= 8 && r <= 10;
      const corridorWall = c === 4 && r >= 2 && r <= 14;
      const s = border || block || corridorWall ? 1 : 0;
      solid[r * cols + c] = s;
      tiles[r * cols + c] = s ? 2 : 1;
    }
  }
  return { cols, rows, cell: 2, origin: { x: 0, z: 0 }, solid, tiles } as unknown as DungeonLayout;
}

test('boomLength: open space returns the full distance; a start inside a wall returns 0', () => {
  const free = () => false;
  assert.equal(boomLength(free, 0, 0, 1, 0, 8.5), 8.5);
  assert.equal(boomLength(() => true, 0, 0, 1, 0, 8.5), 0);
  assert.equal(boomLength(free, 0, 0, 1, 0, 0), 0);
});

test('boomLength stops short of a wall and never reports a blocked sample', () => {
  const wallX = 5;
  const blocked = (x: number) => x >= wallX;
  const len = boomLength(blocked, 0, 0, 1, 0, 10, 0.25, 0.3);
  assert.ok(len < wallX - 0.3 + 1e-9, 'boom ' + len + ' reaches the wall');
  assert.ok(len > wallX - 0.3 - 0.26, 'boom ' + len + ' gives up more than one step early');
  // thin wall (one 0.3 m slab) cannot be skipped by a long horizontal boom
  const slab = (x: number) => x > 3 && x < 3.3;
  assert.ok(boomLength(slab, 0, 0, 1, 0, 10, 0.25, 0.05) < 3);
});

test('CameraRig never ends a frame inside a solid cell, with or without shake', () => {
  const L = layout();
  const rig = new CameraRig(SETTINGS);
  rig.setSize(1280, 720);
  const spots = [{ x: 3, z: 3 }, { x: 7.4, z: 10 }, { x: 15, z: 17 }, { x: 37, z: 37 }, { x: 22.6, z: 18 }, { x: 10, z: 3.2 }];
  let frames = 0;
  for (const at of spots) {
    rig.reset(0, at);
    for (let k = 0; k < 48; k++) {
      rig.look(97 * (k % 7) - 300, (k % 5) * 40 - 80, k % 3 === 0 ? 2 : -1);
      if (k % 9 === 0) rig.addTrauma(1);
      for (let f = 0; f < 6; f++) {
        rig.update(1 / 60, at, L, k % 4 === 0);
        frames++;
        const p = rig.finalPos;
        assert.ok(Number.isFinite(p.x + p.y + p.z), 'non-finite camera');
        assert.ok(!layoutBlocked(L, p.x, p.z), 'camera inside a solid cell at ' + p.x.toFixed(2) + ',' + p.z.toFixed(2));
      }
    }
  }
  assert.ok(frames > 1000);
});

test('the source camera takes the strongest contact direction once and respects reduced motion',()=>{
  const rig=new CameraRig({...SETTINGS}),kicks:number[][]=[],shakes:number[]=[];
  rig.yaw=0;
  const source={shake:(s:number)=>shakes.push(s),fovPunch:()=>{},kick:(p:number,y:number)=>kicks.push([p,y])};
  rig.addImpact('large',0,1,Math.PI/2);
  rig.addImpact('small',0,1,-Math.PI/2);
  rig.applySourceImpact(source,1/60);
  rig.applySourceImpact(source,1/60);
  assert.equal(shakes.length,1);
  assert.equal(kicks.length,1);
  assert.ok(kicks[0][1]>0 && Math.abs(kicks[0][0])<1e-10);
  rig.applySettings({...SETTINGS,reduceMotion:true});
  rig.addImpact('large',0,1,-Math.PI/2);
  rig.applySourceImpact(source,1/60);
  assert.equal(kicks.length,1);
  assert.equal(shakes.length,1);
});

test('source impacts keep direction through a competing cue and bound repeated impulses',()=>{
  const rig=new CameraRig({...SETTINGS});
  const yaw:number[]=[],shake:number[]=[],lens:number[]=[];
  const source={kick:(_:number,y:number)=>yaw.push(y),shake:(a:number)=>shake.push(a),fovPunch:(a:number)=>lens.push(a)};
  for(let i=0;i<240;i++){
    rig.addImpact('large',0,1,Math.PI/2);
    rig.addTrauma(.75);
    rig.applySourceImpact(source,0);
  }
  assert.ok(yaw[0]>0 && shake.reduce((a,b)=>a+b,0)<=.80001);
  assert.ok(lens[0]>0 && lens.reduce((a,b)=>a+b,0)<2.5);
  rig.reset(0,{x:0,z:0});
  rig.addImpact('small',0,1,-Math.PI/2);
  rig.applySourceImpact(source,1/60);
  assert.ok(yaw.at(-1)!<0);
});

test('low tier and shake attenuate orbit FOV without changing aim',()=>{
  const run=(shake:number,quality:Settings['quality'])=>{
    const rig=new CameraRig({...SETTINGS,shake,quality}),at={x:0,z:0};
    rig.reset(0,at);rig.addImpact('large',0,1,1);rig.update(1/60,at,null,false);
    assert.equal(rig.getAim(at).yaw,0);
    return rig.camera.fov-SETTINGS.fov!;
  };
  const full=run(1,'high');
  assert.ok(full>0 && Math.abs(run(.5,'high')-full*.5)<1e-6 && run(1,'low')<full);
  assert.equal(run(0,'high'),0);
});

test('trauma decays to rest in bounded real time and stays within [0, 1]', () => {
  const rig = new CameraRig(SETTINGS);
  rig.reset(0, { x: 10, z: 10 });
  rig.addTrauma(5);
  rig.update(1 / 60, { x: 10, z: 10 }, null, false);
  assert.ok(rig.trauma <= 1 && rig.trauma > 0.9);
  const limit = 1 / TUNING.feel.traumaDecay + 0.1;
  for (let t = 0; t < limit; t += 1 / 60) rig.update(1 / 60, { x: 10, z: 10 }, null, false);
  assert.equal(rig.trauma, 0);
});

test('getAim: yaw follows the camera and the point is clamped around the player', () => {
  const rig = new CameraRig(SETTINGS);
  rig.setSize(1280, 720);
  rig.reset(0.7, { x: 0, z: 0 });
  rig.update(1 / 60, { x: 0, z: 0 }, null, false);
  const aim = rig.getAim({ x: 0, z: 0 });
  assert.ok(Math.abs(Math.atan2(Math.sin(aim.yaw - 0.7), Math.cos(aim.yaw - 0.7))) < 0.05, 'yaw ' + aim.yaw);
  assert.ok(Math.hypot(aim.point.x, aim.point.z) <= 40 + 1e-6);
  // looking up past the horizon: the ray misses the ground and the point falls 20 m ahead
  rig.look(0, -1e5, 0);
  rig.update(1 / 60, { x: 0, z: 0 }, null, false);
  const up = rig.getAim({ x: 0, z: 0 });
  assert.ok(Number.isFinite(up.point.x + up.point.z));
  assert.ok(Math.hypot(up.point.x, up.point.z) <= 40 + 1e-6);
});

test('project returns null behind the camera and CSS pixels in front of it', () => {
  const rig = new CameraRig(SETTINGS);
  rig.setSize(800, 600);
  rig.reset(0, { x: 0, z: 0 });
  rig.update(1 / 60, { x: 0, z: 0 }, null, false);
  const ahead = rig.project({ x: 0, z: 6 }, 1);
  assert.ok(ahead && ahead.x > 0 && ahead.x < 800 && ahead.y > 0 && ahead.y < 600, JSON.stringify(ahead));
  assert.equal(rig.project({ x: 0, z: -40 }, 1), null);
  assert.equal(rig.project({ x: NaN, z: 0 }, 1), null);
});

test('a tall boss in melee gains headroom smoothly without moving the ground aim',()=>{
  const rig = new CameraRig(SETTINGS);
  const at = {x:0,z:0}, boss = {x:0,z:4,topY:()=>7.3};
  rig.setSize(1280,720);
  rig.reset(0,at);
  rig.setPose(0,.28,6.6);
  rig.update(1/60,at,null,false);
  const aim = rig.getAim(at);
  let last = rig.basePos.clone();
  for(let frame=0;frame<90;frame++){
    rig.update(1/60,at,null,true,boss);
    assert.ok(last.distanceTo(rig.basePos)<.25);
    last.copy(rig.basePos);
  }
  assert.ok(rig.project(boss,boss.topY())!.y>36);
  assert.deepEqual(rig.getAim(at),aim);
  for(let frame=0;frame<240;frame++)rig.update(1/60,at,null,false);
  assert.ok(Math.abs(rig.basePos.distanceTo(rig.pivot)-6.6)<.01);
});

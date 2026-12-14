import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Input, type InputEnv } from '../../src/input';
import { codeLabel, radialDeadzone, wheelNotches } from '../../src/input/bindings';
import { t } from '../../src/i18n';
import { createSession } from '../../src/game/session';
import { newProfile, sanitizeProfile } from '../../src/meta/profile';

type Fn = (ev: Event) => void;
class FakeTarget {
  private readonly map = new Map<string, Set<Fn>>();
  addEventListener(type: string, fn: Fn): void {
    if (!this.map.has(type)) this.map.set(type, new Set());
    (this.map.get(type) as Set<Fn>).add(fn);
  }
  removeEventListener(type: string, fn: Fn): void {
    this.map.get(type)?.delete(fn);
  }
  count(): number {
    let n = 0;
    for (const s of this.map.values()) n += s.size;
    return n;
  }
  fire(type: string, props: Record<string, unknown> = {}): { prevented: boolean } {
    const ev = { type, prevented: false, preventDefault() { this.prevented = true; }, ...props };
    for (const fn of this.map.get(type) ?? []) fn(ev as unknown as Event);
    return ev;
  }
}

interface Pad { connected: boolean; mapping: string; axes: number[]; buttons: { pressed: boolean; value: number }[] }

function rig() {
  const win = new FakeTarget();
  const doc = new FakeTarget();
  const canvas = new FakeTarget();
  let now = 0;
  const pads: (Pad | null)[] = [];
  const env: InputEnv = { window: win, document: doc, now: () => now, getGamepads: () => pads };
  const input = new Input(() => env);
  input.attach(canvas as unknown as HTMLElement);
  input.applySettings({bindMode:'classic', areaTargeting:'manual'});
  input.consume(mage);
  return { input, win, doc, canvas, pads, tick: (ms: number) => { now += ms; } };
}
const mage = createSession({dungeonId:'dg.moonwake',depth:1,role:'dps',classKey:'mage',partyMode:'party',seed:242},newProfile()).player;
const key = (t: FakeTarget, type: 'keydown' | 'keyup', code: string, repeat = false) => t.fire(type, { code, repeat });

test('acknowledge consumed taps before a tick without generating another press', () => {
  const {input,win,canvas,tick} = rig();
  input.applySettings({bindMode:'classic',areaTargeting:'auto'});
  input.capture();
  canvas.fire('mousedown',{button:0,clientX:10,clientY:10});
  win.fire('mouseup',{button:0,clientX:10,clientY:10});
  key(win,'keydown','KeyQ');
  tick(180);
  assert.equal(input.recentPress('basic'),false);
  assert.deepEqual(input.consume().pressed,['basic','a1']);
  assert.ok(input.recentPress('basic') && input.recentPress('a1'));
  tick(99);
  assert.deepEqual(input.consume().pressed,[]);
  assert.ok(input.recentPress('basic'));
  tick(1);
  input.consume();
  assert.equal(input.recentPress('basic'),false);
  assert.equal(input.recentPress('a1'),false);
  canvas.fire('mousedown',{button:0,clientX:10,clientY:10});
  input.consume();
  assert.equal(input.recentPress('basic'),false);
  win.fire('mouseup',{button:0,clientX:10,clientY:10});
  input.consume();
  assert.ok(input.recentPress('basic'));
  win.fire('blur');
  assert.equal(input.recentPress('basic'),false);
});

test('camera defaults to auto and the saved mode and drag sensitivity survive reload',()=>{
  const {input,canvas,doc,win}=rig();
  const profile = newProfile();
  assert.equal(profile.settings.cameraMode,'auto');
  const saved=JSON.parse(JSON.stringify(profile));
  delete saved.settings.cameraMode;
  assert.equal(sanitizeProfile(saved).settings.cameraMode,'auto');
  saved.settings.cameraMode='bad';
  assert.equal(sanitizeProfile(saved).settings.cameraMode,'auto');
  for(const mode of ['auto','movement','target','manual']){
    saved.settings.cameraMode=mode;
    saved.settings.mouseSensitivity=2.25;
    const settings=sanitizeProfile(saved).settings;
    assert.equal(settings.mouseSensitivity,2.25);
    input.applySettings(settings);
    assert.equal(input.consume().cameraMode,mode);
  }
  input.capture();
  canvas.fire('mousedown',{button:0,clientX:20,clientY:50});
  doc.fire('mousemove',{buttons:1,clientX:550,clientY:50});
  assert.equal(input.consume().lookX,530);
  assert.equal(input.consume().draggingCamera,true);
  win.fire('mouseup',{button:0,clientX:550,clientY:50});
  assert.equal(input.consume().draggingCamera,false);
});

test('default and legacy profiles auto-cast areas and manual mode survives a save', () => {
  const {input, win} = rig();
  const profile = newProfile();
  assert.equal(profile.settings.areaTargeting,'auto');
  assert.equal(profile.settings.bindMode,'numbers');
  delete profile.settings.areaTargeting;
  assert.equal(sanitizeProfile(JSON.parse(JSON.stringify(profile))).settings.areaTargeting,'auto');
  input.applySettings(profile.settings);
  input.capture();
  key(win,'keydown','Digit1');
  key(win,'keyup','Digit1');
  const auto = input.consume(mage);
  assert.equal(auto.autoArea,true);
  assert.deepEqual(auto.pressed,['a1']);
  assert.equal(auto.targeting,undefined);
  profile.settings.areaTargeting='manual';
  input.applySettings(sanitizeProfile(JSON.parse(JSON.stringify(profile))).settings);
  key(win,'keydown','Digit1');
  assert.equal(input.consume(mage).targeting,'a1');
  input.applySettings({areaTargeting:'auto'});
  assert.equal(input.consume(mage).targeting,undefined);
});

test('manual area targeting never puts a unit spell into click-to-cast mode', () => {
  const {input,win}=rig();
  const player=createSession({dungeonId:'dg.moonwake',depth:1,role:'dps',classKey:'ashbinder',partyMode:'party',seed:242},newProfile()).player;
  input.capture();
  input.consume(player);
  key(win,'keydown','KeyR');
  key(win,'keyup','KeyR');
  assert.equal(input.consume(player).targeting,'a3');
  key(win,'keydown','KeyQ');
  const frame=input.consume(player);
  assert.equal(frame.targeting,undefined);
  assert.deepEqual(frame.pressed,['a1']);
});

test('a skill key selects until a click, which snapshots its position before the next mouse move', () => {
  const {input,win,doc,canvas}=rig();
  input.capture();
  key(win,'keydown','KeyQ');
  key(win,'keyup','KeyQ');
  doc.fire('mousemove',{clientX:18,clientY:5});
  const preview=input.consume();
  assert.equal(preview.targeting,'a1');
  assert.equal(input.recentPress('a1'),false);
  assert.deepEqual(preview.pressed,[]);
  assert.equal(preview.lookX,0);
  assert.deepEqual(preview.cursor,{x:18,y:5});
  canvas.fire('mousedown',{button:0,clientX:20,clientY:5});
  win.fire('mouseup',{button:0,clientX:21,clientY:5});
  doc.fire('mousemove',{clientX:40,clientY:6});
  const frame=input.consume();
  assert.equal(frame.targeting,undefined);
  assert.deepEqual(frame.pressed,['a1']);
  assert.ok(input.recentPress('a1'));
  assert.deepEqual(frame.slotEdges,[{slot:'a1',down:true,dx:0,dy:0,click:{x:21,y:5}}]);
  assert.deepEqual(frame.cursor,{x:40,y:6});
  assert.deepEqual(input.consume().slotEdges,[]);
});

test('gamepad release is a single skill edge and disconnect cancels a hold',()=>{
  const {input,pads,tick}=rig();
  const buttons=Array.from({length:17},()=>({pressed:false,value:0}));
  const pad={connected:true,mapping:'standard',axes:[1,0,0,0],buttons};
  pads.push(pad);input.consume();
  buttons[2]={pressed:true,value:1};tick(16);
  assert.equal(input.consume().slotEdges?.[0]?.down,true);
  assert.ok(input.recentPress('a1'));
  buttons[2]={pressed:false,value:0};tick(16);
  assert.deepEqual(input.consume().slotEdges,[{slot:'a1',down:false,dx:0,dy:0}]);
  buttons[2]={pressed:true,value:1};tick(16);input.consume();
  pads.length=0;
  const cancelled=input.consume();
  assert.deepEqual(cancelled.held,{});
  assert.deepEqual(cancelled.slotEdges,[]);
});

test('radialDeadzone: dead centre, full deflection, direction and garbage', () => {
  assert.deepEqual(radialDeadzone(0.1, 0.1, 0.2), { x: 0, y: 0 });
  const full = radialDeadzone(1, 0, 0.2);
  assert.ok(Math.abs(full.x - 1) < 1e-9 && full.y === 0);
  const diag = radialDeadzone(1, 1, 0.2);
  assert.ok(Math.hypot(diag.x, diag.y) <= 1 + 1e-9);
  assert.ok(Math.abs(diag.x - diag.y) < 1e-9);
  const mid = radialDeadzone(0.6, 0, 0.2, 1.6);
  assert.ok(mid.x > 0 && mid.x < 0.5);
  assert.deepEqual(radialDeadzone(NaN, Infinity, 0.2), { x: 0, y: 0 });
});

test('wheel notches and key labels', () => {
  assert.equal(wheelNotches(100, 0), 1);
  assert.equal(wheelNotches(-3, 1), -1);
  assert.equal(wheelNotches(500, 2), 1);
  assert.equal(wheelNotches(NaN, 0), 0);
  assert.equal(codeLabel('KeyQ'), 'Q');
  assert.equal(codeLabel('Digit4'), '4');
  assert.equal(codeLabel('Escape'), 'Esc');
});

test('nothing reaches the game before entering gameplay', () => {
  const { input, win, canvas } = rig();
  key(win, 'keydown', 'KeyW');
  canvas.fire('mousedown', { button: 0 });
  const c = input.consume();
  assert.equal(c.moveY, 0);
  assert.deepEqual(c.pressed, []);
  assert.equal(input.active, false);
});

test('turn keys strafe under RMB, last pressed wins, diagonals normalised', () => {
  const { input, win, canvas } = rig();
  input.capture();
  assert.equal(input.active, true);
  key(win, 'keydown', 'KeyW');
  assert.equal(input.consume().moveY, 1);
  key(win, 'keydown', 'KeyA');
  assert.equal(input.consume().turnX,-1);
  canvas.fire('mousedown',{button:2,clientX:10,clientY:10});
  key(win, 'keydown', 'KeyD');
  let c = input.consume();
  assert.equal(c.moveX, 1 / Math.SQRT2);
  key(win, 'keyup', 'KeyD');
  c = input.consume();
  assert.ok(c.moveX < 0 && Math.abs(Math.hypot(c.moveX, c.moveY) - 1) < 1e-9);
  key(win, 'keyup', 'KeyA');
  key(win, 'keyup', 'KeyW');
  c = input.consume();
  assert.equal(c.moveX, 0);
  assert.equal(c.moveY, 0);
  win.fire('mouseup',{button:2,clientX:10,clientY:10});
  assert.deepEqual(input.consume().pressed,[]);
});

test('a running right click attacks once while holding it steers without attacking',()=>{
  const {input,win,canvas,tick}=rig();
  input.capture();
  key(win,'keydown','KeyW');
  const button={button:2,clientX:20,clientY:40};
  canvas.fire('mousedown',button);
  tick(80);
  assert.equal(input.consume().steerCharacter,false);
  win.fire('mouseup',button);
  assert.deepEqual(input.consume().pressed,['heavy']);
  canvas.fire('mousedown',button);
  tick(200);
  assert.equal(input.consume().steerCharacter,true);
  win.fire('mouseup',button);
  assert.deepEqual(input.consume().pressed,[]);
});

test('right drag steers through a rapid release, and both mouse orders run without attacks',()=>{
  const {input,win,doc,canvas}=rig();
  input.capture();
  canvas.fire('mousedown',{button:2,clientX:20,clientY:10});
  doc.fire('mousemove',{buttons:2,clientX:60,clientY:24});
  win.fire('mouseup',{button:2,clientX:60,clientY:24});
  const drag=input.consume();
  assert.deepEqual([drag.lookX,drag.lookY,drag.steerCharacter,drag.pressed],[40,14,true,[]]);
  for(const first of [0,2]) {
    for(const button of [first,2-first])canvas.fire('mousedown',{button,clientX:60,clientY:24});
    const running=input.consume();
    assert.equal(running.moveY,1);
    assert.equal(running.steerCharacter,true);
    win.fire('mouseup',{button:first,clientX:60,clientY:24});
    assert.equal(input.consume().moveY,0);
    win.fire('mouseup',{button:2-first,clientX:60,clientY:24});
    assert.deepEqual(input.consume().slotEdges,[]);
  }
});

test('dragging rotates without attacking or confirming, even when returning to the initial pixel', () => {
  const {input, win, doc, canvas} = rig();
  input.capture();
  for (const targeting of [false, true]) {
    if (targeting) key(win,'keydown','KeyQ');
    canvas.fire('mousedown',{button:0,clientX:50,clientY:60});
    const held = input.consume();
    assert.deepEqual(held.pressed,[]);
    assert.equal(held.held.basic,undefined);
    doc.fire('mousemove',{buttons:1,clientX:52,clientY:59});
    assert.equal(input.consume().lookX,0);
    doc.fire('mousemove',{buttons:1,clientX:70,clientY:51});
    const drag = input.consume();
    assert.deepEqual([drag.lookX,drag.lookY],[20,-9]);
    doc.fire('mousemove',{buttons:1,clientX:50,clientY:60});
    win.fire('mouseup',{button:0,clientX:50,clientY:60});
    const end = input.consume();
    assert.equal(end.targeting,targeting ? 'a1' : undefined);
    assert.deepEqual(end.slotEdges,[]);
  }
});

test('right click or Esc cancels, with no attack or pause leaking through', () => {
  const {input, win, canvas} = rig();
  input.capture();
  key(win,'keydown','KeyQ');
  key(win,'keydown','KeyE');
  key(win,'keydown','KeyQ',true);
  assert.equal(input.consume().targeting,'a2');
  canvas.fire('mousedown',{button:2,clientX:20,clientY:20});
  win.fire('mouseup',{button:2,clientX:20,clientY:20});
  assert.equal(input.selectedSlot,undefined);
  assert.deepEqual(input.consume().slotEdges,[]);
  key(win,'keydown','KeyR');
  key(win,'keydown','Escape');
  assert.equal(input.consume().pause,false);
  assert.equal(input.selectedSlot,undefined);
  canvas.fire('mousedown',{button:0,clientX:10,clientY:10});
  win.fire('mouseup',{button:0,clientX:10,clientY:10});
  assert.deepEqual(input.consume().pressed,['basic']);
  canvas.fire('mousedown',{button:2,clientX:10,clientY:10});
  assert.deepEqual(input.consume().pressed,[]);
  win.fire('mouseup',{button:2,clientX:10,clientY:10});
  assert.deepEqual(input.consume().pressed,['heavy']);
});

test('mouse look, wheel zoom and UI edges', () => {
  const { input, win, doc, canvas } = rig();
  input.capture();
  canvas.fire('mousedown', {button:0,clientX:0,clientY:10});
  doc.fire('mousemove', {buttons:1,clientX:12,clientY:6});
  doc.fire('mousemove', {buttons:1,clientX:3012,clientY:6});
  const wheel = canvas.fire('wheel', { deltaY: 200, deltaMode: 0 });
  assert.equal(wheel.prevented, true);
  const tab = key(win, 'keydown', 'Tab');
  assert.equal(tab.prevented, true);
  key(win, 'keydown', 'KeyG');
  const c = input.consume();
  assert.equal(c.lookX, 12);
  assert.equal(c.lookY, -4);
  assert.equal(c.zoom, 2);
  assert.equal(c.lockTarget, true);
  assert.equal(c.interact, true);
  const d = input.consume();
  assert.equal(d.lockTarget || d.interact || d.lookX !== 0, false);
});

test('blur or release drops a pending selection and Escape pauses when idle', () => {
  const { input, win } = rig();
  input.capture();
  key(win, 'keydown', 'KeyQ');
  win.fire('blur');
  assert.equal(input.consume().targeting,undefined);
  key(win, 'keydown', 'Escape');
  assert.equal(input.consume().pause,true);
  key(win, 'keydown', 'KeyR');
  input.release();
  input.capture();
  assert.equal(input.consume().targeting,undefined);
  assert.equal(input.consume().pause,false);
});

test('Escape while unlocked toggles pause; blur clears held keys', () => {
  const { input, win, tick } = rig();
  tick(1000);
  key(win, 'keydown', 'Escape');
  assert.equal(input.consume().pause, true);
  input.capture();
  key(win, 'keydown', 'KeyS');
  win.fire('blur');
  assert.equal(input.consume().moveY, 0);
});

test('detach removes every listener', () => {
  const { input, win, doc, canvas } = rig();
  input.detach();
  assert.equal(win.count() + doc.count() + canvas.count(), 0);
});

test('rumble requires opt-in and a live pad, limits bursts and tolerates unavailable hardware',()=>{
  const {input,pads,win,tick}=rig();
  const pulses:GamepadEffectParameters[]=[],resets:number[]=[];
  const pad={connected:true,mapping:'standard',axes:[0,-1,0,0],buttons:[],vibrationActuator:{
    playEffect(_type:string,params:GamepadEffectParameters){pulses.push(params);return Promise.reject(new Error('not allowed'));},
    reset(){resets.push(1);return Promise.resolve('complete');},
  }};
  const hit={type:'damage',srcId:1,targetId:2,feel:'large',school:'physical',pos:{x:1,z:1},amount:10,absorbed:0,crit:false,killed:false} as const;
  pads.push(pad);input.consume();input.feedback([hit],1);
  input.applySettings({controllerRumble:true});
  input.feedback([{...hit,pulseIndex:0},{...hit,dot:true},{...hit,srcId:3}],1);
  assert.equal(pulses.length,0);
  input.feedback([hit,{...hit,killed:true}],1);input.feedback([hit],1);
  assert.equal(pulses.length,1);assert.equal(pulses[0].duration,72);
  win.fire('blur');tick(200);input.feedback([hit],1);
  assert.equal(resets.length,1);assert.equal(pulses.length,1);
  win.fire('focus');input.applySettings({controllerRumble:true,reduceMotion:true});input.feedback([hit],1);
  assert.equal(pulses.length,1);
  input.applySettings({controllerRumble:true});input.feedback([hit],1);
  pad.connected=false;input.consume();tick(200);input.feedback([hit],1);
  assert.equal(pulses.length,2);assert.equal(resets.length,2);
});

test('gamepad: stick moves, triggers fire slots, labels follow the last device', () => {
  const { input, pads, tick } = rig();
  assert.equal(input.label('basic'), 'LMB');
  assert.equal(input.label('heavy'), 'RMB');
  assert.equal(input.label('a1'), 'Q');
  assert.equal(input.label('dodge'), 'Shift');
  assert.equal(input.actionLabel('move'), 'W A S D');
  assert.equal(input.actionLabel('look'), t('input.mouse'));
  assert.equal(input.actionLabel('zoom'), t('input.wheel'));
  assert.equal(input.actionLabel('lockTarget'), 'Tab');
  assert.equal(input.actionLabel('pause'), 'Esc');
  const buttons = Array.from({ length: 17 }, () => ({ pressed: false, value: 0 }));
  const pad: Pad = { connected: true, mapping: 'standard', axes: [0, -1, 0, 0], buttons };
  pads.push(pad);
  tick(16);
  let c = input.consume();
  assert.equal(input.active, true);
  assert.ok(c.moveY > 0.99);
  buttons[7] = { pressed: true, value: 1 };
  tick(16);
  c = input.consume();
  assert.ok(c.pressed.includes('basic'));
  assert.equal(c.held.basic, true);
  tick(16);
  assert.deepEqual(input.consume().pressed, []);
  assert.equal(input.label('basic'), 'RT');
  assert.equal(input.label('a1'), 'X');
  assert.equal(input.actionLabel('move'), 'L Stick');
  buttons[9] = { pressed: true, value: 1 };
  tick(16);
  assert.equal(input.consume().pause, true);
});

import { bindingsFor, rebind, toCustom, readBindSettings } from '../../src/input/bindings';
test('all layouts keep the full action set and labels track the live layout',()=>{
 const {input,win,canvas}=rig(); input.capture();
 for(const [mode,skill4,dodge] of [['classic','X','Shift'],['numbers','4','Shift'],['hybrid','Q','E']] as const){
  input.applySettings({bindMode:mode}); assert.equal(input.label('a4'),skill4);assert.equal(input.label('dodge'),dodge);
  assert.equal(new Set(Object.values(bindingsFor({bindMode:mode}))).size,22);
  assert.equal(input.actionLabel('strafe'),mode==='numbers'?'Q E':'Z C');
  key(win,'keydown','Space');assert.equal(input.consume().jump,true);assert.ok(!input.consume().jump);key(win,'keyup','Space');
 }
 canvas.fire('wheel',{deltaX:100,deltaY:0,deltaMode:0});assert.equal(input.consume().zoom,1);
});
test('custom bindings swap, reserve browser shortcuts, and reject malformed saves',()=>{
 const custom=toCustom(bindingsFor({bindMode:'hybrid'}));const updated=rebind(custom,'dodge','KeyQ');assert.ok(updated);assert.deepEqual(updated.a4,['KeyE']);assert.deepEqual(updated.dodge,['KeyQ']);
 assert.equal(rebind(custom,'jump','F1'),null);assert.equal(rebind(custom,'jump','Mouse3'),null);
 assert.equal(readBindSettings({bindMode:'custom',customBinds:{jump:['F2']}}).bindMode,'classic');
 assert.equal(bindingsFor({bindMode:'custom',customBinds:updated}).KeyQ,'dodge');
});

for (const mode of ['classic', 'numbers', 'custom'] as const)
  test(`saving M/N/B preferences preserves held movement and selected skills in ${mode}`, () => {
    const {input, win, canvas} = rig();
    const settings = {bindMode:mode, areaTargeting:'manual' as const, customBinds:toCustom(bindingsFor({bindMode:'classic'}))};
    input.applySettings(settings);
    input.capture();
    key(win, 'keydown', 'KeyW');
    const skill = mode === 'numbers' ? 'Digit1' : 'KeyQ';
    key(win, 'keydown', skill);
    assert.equal(input.consume().targeting,'a1');
    for (const [code, action] of [['KeyM','view'], ['KeyN','next'], ['KeyB','span']]) {
      key(win, 'keydown', code);
      assert.equal(input.consume().tallyAction, action);
      input.applySettings(structuredClone(settings)); // App.updateSettings reapplies the saved bindings.
      key(win, 'keyup', code);
      const next = input.consume();
      assert.equal(next.moveY, 1);
      assert.equal(next.targeting,'a1');
      assert.deepEqual(next.pressed, []);
    }
    input.applySettings({bindMode:'hybrid'});
    const reset = input.consume();
    assert.equal(reset.moveY, 0);
    assert.deepEqual(reset.held, {});
    assert.equal(reset.targeting,undefined);
  });

test('previous mode and Dodge have independent presses, and every custom Tally hint matches its key', () => {
  const {input, win} = rig();
  input.capture();
  key(win, 'keydown', 'ShiftLeft');
  const dodge = input.consume();
  assert.deepEqual(dodge.pressed, ['dodge']);
  assert.equal(dodge.tallyAction, undefined);
  key(win, 'keyup', 'ShiftLeft');
  key(win, 'keydown', 'KeyV');
  const previous = input.consume();
  assert.equal(previous.tallyAction, 'previous');
  assert.deepEqual(previous.pressed, []);
  assert.deepEqual(previous.held, {});
  key(win, 'keyup', 'KeyV');
  const custom = {...toCustom(bindingsFor({bindMode:'classic'})), tallyView:['KeyI'], tallyMode:['KeyL'], tallySpan:['KeyP'], tallyPrevious:['KeyO']};
  input.applySettings({bindMode:'custom', customBinds:custom});
  for (const [binding, hint, command] of [['tallyView','I','view'], ['tallyMode','L','next'], ['tallyPrevious','O','previous'], ['tallySpan','P','span']] as const) {
    assert.equal(input.actionLabel(binding), hint);
    key(win, 'keydown', 'Key'+hint);
    const state = input.consume();
    assert.equal(state.tallyAction, command);
    assert.deepEqual(state.pressed, []);
    key(win, 'keyup', 'Key'+hint);
  }
  key(win, 'keydown', 'KeyN');
  assert.equal(input.consume().tallyAction, undefined);
});

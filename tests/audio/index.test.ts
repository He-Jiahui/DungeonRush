import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createAudio } from '../../src/audio';
import { createAudio as createEngine } from '../../assets/greywolf/audio.js';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta';
import { isHighlight } from '../../src/game/impact';
import type { IGameSession, Settings } from '../../src/core/types';

test('createAudio is a silent no-op under node (no AudioContext)', () => {
  const a = createAudio();
  assert.doesNotThrow(() => {
    a.unlock();
    a.unlock();
    a.applySettings({ masterVolume: 0.5, sfxVolume: 0.5, musicVolume: 0.5 } as Settings);
    a.handleEvents([{ type: 'wipe' }], {} as IGameSession);
    a.update(0.016, null);
    a.update(0.016, {} as IGameSession);
    a.ui('click');
    a.ui('not-a-sound');
    a.setMusic('boss');
    a.setMusic('not-a-state');
  });
});

test('one material transient per draw, pitch rotation and a protected music duck',()=>{
  const session = createSession({dungeonId:'dg.emberfall',depth:1,classKey:'mage',role:'dps',partyMode:'solo',seed:242},newProfile());
  const target=session.world.hostiles()[0];
  const layers:string[]=[],pitches:number[]=[],ducks:number[]=[];
  const audio=createAudio({...createEngine(),ready:true,play(){return true;},impactDuck(db){ducks.push(db);}},(a,source)=>{
    if(a.key.startsWith('contact.')){layers.push(source);pitches.push(a.pitch);}
  });
  const hit={type:'damage',srcId:session.playerId,targetId:target.id,feel:'large',school:'physical',pos:target.pos,amount:10,absorbed:0,crit:false,killed:false} as const;
  target.visual={...target.visual,surface:{skin:'stone'}};
  audio.handleEvents(Array(240).fill(hit),session);
  audio.handleEvents([hit],session);
  assert.deepEqual(layers,['arrow_hit_stone','arrow_hit_stone']);
  assert.notEqual(pitches[0],pitches[1]);assert.deepEqual(ducks,[3]);
  audio.handleEvents([{...hit,dot:true},{...hit,primary:false},{...hit,pulseIndex:0}],session);
  audio.applySettings({...newProfile().settings,quality:'low'});
  audio.handleEvents([hit],session);
  assert.equal(layers.length,2);
});

test('only local lethal blows and the first actual ultimate contact get the accent',()=>{
  const session=createSession({dungeonId:'dg.emberfall',depth:1,classKey:'mage',role:'dps',partyMode:'solo',seed:242},newProfile());
  const id=session.playerId;
  const hit={srcId:id,targetId:88,amount:1,feel:'small',killed:false,primary:true,crit:false,abilityId:'mage.hf.ult'} as const;
  assert.ok(isHighlight({...hit,pulseIndex:1},id));
  assert.ok(isHighlight({...hit,abilityId:'tank.slam',killed:true},id));
  for(const patch of [{primary:false,pulseIndex:2},{amount:0},{srcId:id+1},{dot:true},{abilityId:'mage.bolt1'}])
    assert.equal(isHighlight({...hit,...patch},id),false);
});

test('short windups keep their onset but only sustained casts start the fading bed', () => {
  const session = createSession({ dungeonId: 'dg.emberfall', depth: 1, classKey: 'mage', role: 'dps', partyMode: 'solo', seed: 242 }, newProfile());
  const cues: string[] = [];
  const audio = createAudio({
    ...createEngine(), ready: true,
    play(name) { cues.push(name); return true; },
    loop(name) { cues.push(name); return { stop() {}, setPos() {} }; },
  });
  const start = (castTime: number) => audio.handleEvents([{
    type: 'abilityStart', id: session.playerId, abilityId: 'mage.bolt1', castTime,
    yaw: 0, telegraph: null, interruptible: false,
  }], session);
  start(.5);
  assert.equal(cues.length, 1);
  start(1);
  assert.deepEqual(cues, [cues[0], cues[0], 'heal_loop']);
});

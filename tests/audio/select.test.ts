import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { AbilityDef, FeelTier, RunResult, SimEvent, School } from '../../src/core/types';
import { hasPreset, SCHOOLS } from '../../src/audio/presets';
import { sourceCue } from '../../src/audio/greywolfCues';
import { hitKey, mergePlays, newSelectState, releaseKey, resolveSfxKey, selectSounds, type EntityInfo, type PlayAction, type SoundAction, type SoundCtx } from '../../src/audio/select';

const PLAYER = 1;
const ALLY = 2;
const MOB = 10;
const BOSS = 20;
const entities: Record<number, EntityInfo> = {
  [PLAYER]: { team: 'party', tier: null, kind: 'player' },
  [ALLY]: { team: 'party', tier: null, kind: 'companion' },
  [MOB]: { team: 'hostile', tier: 'normal', kind: 'enemy' },
  [BOSS]: { team: 'hostile', tier: 'boss', kind: 'enemy' },
};

const ab = (over: Partial<AbilityDef>): AbilityDef => ({ id: 'x', name: 'x', description: '', cooldown: 1, castTime: 0, recovery: 0.2, range: 3, targeting: 'direction', effects: [], ...over });
const abilities: Record<string, AbilityDef> = {
  'mob.bolt': ab({ id: 'mob.bolt', school: 'fire', castTime: 1.4, interruptible: true, tags: ['ranged'], effects: [{ type: 'projectile', speed: 10, range: 20, radius: 0.3 }] }),
  'mob.slam': ab({ id: 'mob.slam', castTime: 1.6, vfx: { release: 'slam' }, effects: [{ type: 'damage', shape: { kind: 'circle', radius: 4 }, amount: { base: 100 } }] }),
  'dps.slash': ab({ id: 'dps.slash', tags: ['basic', 'melee'], vfx: { release: 'slash_arc' } }),
  'tank.custom': ab({ id: 'tank.custom', sfx: 'slam' }),
  'tank.bogus': ab({ id: 'tank.bogus', sfx: 'no-such-preset', tags: ['melee'] }),
};

function makeCtx(): SoundCtx {
  return {
    playerId: PLAYER,
    state: newSelectState(),
    entity: (id) => (id === null ? undefined : entities[id]),
    ability: (_c, id) => (id ? abilities[id] : undefined),
    positionOf: (id) => (entities[id] ? { x: id, z: 0 } : null),
    zone: (id) => (id === 5 ? { team: 'party', pos: { x: 1, z: 1 } } : undefined),
  };
}

function run(ev: SimEvent, ctx = makeCtx()): SoundAction[] {
  const out: SoundAction[] = [];
  selectSounds(ev, ctx, out);
  return out;
}
const keys = (acts: SoundAction[]): string[] => acts.filter((a): a is PlayAction => a.kind === 'play').map((a) => a.key);
const P = { x: 3, z: 4 };

test('an enemy placing a friendly washing pool sounds its preparation and the field arming',()=>{
  const ctx=makeCtx();
  ctx.ability=()=>ab({id:'mech.067',effects:[{type:'zone',at:'aim',shape:{kind:'circle',radius:3},duration:8,onTick:[],
    wash:{patterns:['MP-078'],shrink:.6,exhaustedRadius:.5}}]});
  assert.deepEqual(keys(run({type:'abilityStart',id:MOB,abilityId:'mech.067',castTime:1,yaw:0,
    telegraph:{kind:'circle',pos:P,yaw:0,radius:3},interruptible:false},ctx)),['cast.holy']);
  assert.deepEqual(run({type:'abilityRelease',id:MOB,abilityId:'mech.067',pos:P,aimPoint:P,yaw:0,feel:'small'},ctx),[{kind:'stopCast',id:MOB}]);
  assert.deepEqual(keys(run({type:'zoneArmed',id:5},ctx)),['zone.armed.friendly']);
});

test('shield phases play distinct donor sounds and partial damage mixes one shield impact',()=>{
  for(const [phase,source] of [['gain','relic'],['break','frost_shatter'],['expire','cloth'],['dispel','silence_release']] as const){
    const [action]=run({type:'shieldChange',phase,targetId:ALLY,pos:P,amount:10,castId:3,simTick:7,simTime:7/60});
    assert.ok(action.kind==='play' && hasPreset(action.key));
    assert.deepEqual([sourceCue(action.key),action.pos,action.castId,action.simTick,action.simTime],[source,P,3,7,7/60]);
  }
  const layer=run({type:'shieldChange',phase:'absorb',targetId:ALLY,pos:P,amount:10});
  const hit=run({type:'damage',srcId:MOB,targetId:ALLY,amount:10,absorbed:20,crit:false,school:'frost',pos:P,feel:'small',killed:false});
  assert.deepEqual(keys([...layer,...layer,...hit]),['hit.absorb','hit.frost.small']);
});

test('a bolt sounds body contact only once HP loss is confirmed, including partial absorption', () => {
  const hit = {type:'projectileHit',id:7,targetId:MOB,pos:P,castId:12,simTick:18} as const;
  const damage = {type:'damage',srcId:PLAYER,targetId:MOB,pos:{x:4,z:4},contact:P,amount:8,absorbed:4,
    school:'physical',feel:'medium',crit:false,killed:false,castId:12,simTick:18} as const;
  assert.deepEqual(keys(run(hit)), []);
  assert.deepEqual(keys(run({...hit,targetId:null})), ['proj.terrain']);
  assert.deepEqual(keys(run({...damage,amount:0})), ['hit.absorb']);
  const blocked = run({type:'strikeOutcome',outcome:'block',id:PLAYER,targetId:MOB,abilityId:'shot',pos:P});
  assert.deepEqual(keys(blocked), ['hit.block']);
  const sounds = run(damage) as PlayAction[];
  assert.deepEqual(keys(sounds), ['hit.absorb','proj.impact','hit.physical.medium']);
  assert.deepEqual([sounds[1].pos,sounds[1].simTick,sounds[1].castId], [P,18,12]);
  assert.ok(sounds[2].pitch < 1);
  assert.deepEqual(keys(run({...damage,contact:undefined,absorbed:0})), ['hit.physical.medium']);
});

test('basic overhead release carries air even on a miss and leaves explicit audio alone', () => {
  const slam = ab({tags:['basic','melee'], vfx:{release:'slam'}});
  assert.equal(releaseKey({...slam,comboNext:'next'},'medium'),'rel.swing');
  assert.equal(releaseKey(slam,'medium'),'rel.heavy');
  assert.equal(releaseKey({...slam,sfx:'slam'},'medium'),'rel.slam');
  assert.deepEqual(keys(run({type:'strikeOutcome',outcome:'miss',id:PLAYER,abilityId:slam.id,pos:P})), ['miss.air']);
});

test('every School × FeelTier resolves to an existing preset; unknown school falls back', () => {
  const tiers: FeelTier[] = ['none', 'small', 'medium', 'large'];
  for (const s of SCHOOLS) for (const t of tiers) assert.ok(hasPreset(hitKey(s, t)), s + '/' + t);
  assert.equal(hitKey('plasma' as School, 'medium'), 'hit.physical.medium');
  assert.equal(hitKey(undefined, undefined), 'hit.physical.small');
});

test('damage: player hurt is distinct, crit and kill add emphasis, absorbed hits ping', () => {
  const base = { type: 'damage', srcId: MOB, targetId: PLAYER, amount: 30, absorbed: 0, crit: false, school: 'shadow', pos: P, feel: 'medium', killed: false } as const;
  const hurt = keys(run(base));
  assert.ok(hurt.includes('hurt.player'));
  assert.ok(keys(run({ ...base, feel: 'large' })).includes('hurt.player.heavy'));
  const out = run({ ...base, srcId: PLAYER, targetId: MOB, crit: true, killed: true, feel: 'large' });
  assert.deepEqual(keys(out), ['hit.shadow.large', 'hit.crit', 'hit.kill']);
  assert.ok(!keys(out).some((k) => k.startsWith('hurt')));
  assert.deepEqual(keys(run({ ...base, targetId: MOB, amount: 0, absorbed: 20 })), ['hit.absorb']);
});

test('abilityStart: hostile interruptible casts warn, long hostile wind-ups swell, instant casts are silent', () => {
  const s = { type: 'abilityStart', id: MOB, abilityId: 'mob.bolt', castTime: 1.4, telegraph: null, interruptible: true, yaw: 0 } as const;
  const k1 = keys(run(s));
  assert.ok(k1.includes('cast.fire') && k1.includes('warn.interrupt'));
  const k2 = keys(run({ ...s, abilityId: 'mob.slam', interruptible: false, castTime: 1.6, telegraph: { kind: 'circle', pos: P, yaw: 0, radius: 4 } }));
  assert.ok(k2.includes('warn.windup'));
  assert.equal(run({ ...s, castTime: 0 }).length, 0);
  const cast = run(s).find((a): a is PlayAction => a.kind === 'play' && a.key === 'cast.fire')!;
  assert.equal(cast.castOwner, MOB);
  assert.ok((cast.hold ?? 0) > 0.5);
});

test('abilityRelease resolves by sfx key, vfx, tags and effects with fallbacks', () => {
  assert.equal(releaseKey(abilities['mob.slam'], 'large'), 'rel.slam');
  assert.equal(releaseKey(abilities['dps.slash'], 'small'), 'rel.swing');
  assert.equal(releaseKey(abilities['dps.slash'], 'large'), 'rel.heavy');
  assert.equal(releaseKey(abilities['tank.custom'], 'small'), 'rel.slam');
  assert.equal(releaseKey(abilities['tank.bogus'], 'small'), 'rel.swing');
  assert.equal(releaseKey(abilities['mob.bolt'], 'small'), 'rel.cast.fire');
  assert.equal(releaseKey(ab({ effects: [{ type: 'dash', distance: 5, duration: 0.2 }] }), 'small'), 'move.dash');
  assert.equal(releaseKey(ab({ tags: ['heal'] }), 'small'), 'rel.healcast');
  assert.equal(releaseKey(ab({ vfx: { anim: 'roar' } }), 'small'), 'rel.roar');
  assert.equal(releaseKey(ab({ vfx: { release: 'nova' }, school: 'frost' }), 'small'), 'rel.nova');
  assert.equal(releaseKey(undefined, 'medium'), 'rel.swing');
  assert.equal(resolveSfxKey('nonsense', ['rel.']), null);
  for (const school of SCHOOLS) assert.ok(hasPreset(releaseKey(ab({ school }), 'medium')));
  const r = run({ type: 'abilityRelease', id: MOB, abilityId: 'unknown.id', yaw: 0, pos: P, aimPoint: P, feel: 'small' });
  assert.equal(r[0].kind, 'stopCast');
  assert.ok(hasPreset(keys(r)[0]));
});

test('every SimEvent type is handled without throwing and only emits existing presets', () => {
  const result: RunResult = { dungeonId: 'dg.x', depth: 1, affixes: [], partyMode: 'party', role: 'dps', success: true, timed: true, upgrade: 1, elapsed: 1, timeLimit: 2, finalTime: 1, deaths: 0, deathLimit: 8, beats: [], tokens: 0, forcesPct: 100, members: [], score: 1 };
  const evs: SimEvent[] = [
    { type: 'spawn', id: MOB },
    { type: 'despawn', id: MOB },
    { type: 'damage', srcId: null, targetId: 999, amount: 5, absorbed: 0, crit: false, school: 'nature', pos: P, feel: 'none', killed: false, dot: true },
    { type: 'heal', srcId: ALLY, targetId: PLAYER, amount: 300, crit: false, pos: P },
    { type: 'heal', srcId: ALLY, targetId: ALLY, amount: 10, crit: false, pos: P, hot: true },
    { type: 'dodged', targetId: PLAYER, srcId: MOB, pos: P },
    { type: 'death', id: MOB, killerId: PLAYER, pos: P, team: 'hostile', tier: 'minion' },
    { type: 'death', id: MOB, killerId: PLAYER, pos: P, team: 'hostile', tier: 'elite' },
    { type: 'death', id: BOSS, killerId: PLAYER, pos: P, team: 'hostile', tier: 'boss' },
    { type: 'death', id: ALLY, killerId: MOB, pos: P, team: 'party', tier: null },
    { type: 'death', id: PLAYER, killerId: MOB, pos: P, team: 'party', tier: null },
    { type: 'revive', id: PLAYER, byId: ALLY },
    { type: 'abilityStart', id: BOSS, abilityId: 'nope', castTime: 2, telegraph: null, interruptible: false, yaw: 0 },
    { type: 'abilityRelease', id: PLAYER, abilityId: 'dps.slash', yaw: 0, pos: P, aimPoint: P, feel: 'medium' },
    { type: 'abilityEnd', id: PLAYER, abilityId: 'dps.slash' },
    { type: 'abilityFailed', id: PLAYER, abilityId: 'dps.slash', reason: 'cooldown' },
    { type: 'interrupted', id: MOB, abilityId: 'mob.bolt', byId: PLAYER },
    { type: 'staggered', id: BOSS, duration: 1.2 },
    { type: 'statusApplied', id: MOB, statusId: 'st.ignited', srcId: PLAYER, stacks: 1, duration: 5 },
    { type: 'statusRemoved', id: MOB, statusId: 'st.ignited', expired: true },
    { type: 'combo', srcId: PLAYER, targetId: MOB, primer: 'ignite', pos: P },
    { type: 'combo', srcId: ALLY, targetId: MOB, primer: 'unknown-primer', pos: P },
    { type: 'projectileSpawn', id: 3 },
    { type: 'projectileHit', id: 3, targetId: null, pos: P },
    { type: 'projectileHit', id: 3, targetId: MOB, pos: P },
    { type: 'damage', srcId: PLAYER, targetId: MOB, amount: 5, absorbed: 0, crit: false, school: 'physical', pos: P, contact: P, feel: 'small', killed: false },
    { type: 'projectileEnd', id: 3, pos: P },
    { type: 'zoneSpawn', id: 5 },
    { type: 'zoneArmed', id: 5 },
    { type: 'zoneArmed', id: 6 },
    { type: 'zoneEnd', id: 5 },
    { type: 'dash', id: PLAYER, from: P, to: P, duration: 0.2 },
    { type: 'taunt', id: MOB, byId: PLAYER },
    { type: 'aggro', id: MOB, targetId: PLAYER },
    { type: 'door', doorId: 'd1', open: true },
    { type: 'door', doorId: 'd1', open: false },
    { type: 'runPhase', phase: 'active' },
    { type: 'roomEnter', roomId: 'r1', kind: 'arena' },
    { type: 'roomCleared', roomId: 'r1' },
    { type: 'waveStart', roomId: 'r1', wave: 1, of: 3 },
    { type: 'waveCleared', roomId: 'r1', wave: 1, of: 3 },
    { type: 'forces', value: 50, required: 40 },
    { type: 'timerPenalty', seconds: 10, reason: 'death' },
    { type: 'wipe' },
    { type: 'checkpoint', pos: P },
    { type: 'bossEngage', id: BOSS, defId: 'boss.dross' },
    { type: 'bossPhase', id: BOSS, defId: 'boss.dross', phase: 2, of: 3 },
    { type: 'bossDefeated', id: BOSS, defId: 'boss.dross' },
    { type: 'announce', msg: {key:'announce.lastLight'}, style: 'danger' },
    { type: 'announce', msg: {key:'announce.lastLight'}, style: 'warning' },
    { type: 'announce', msg: {key:'announce.lastLight'}, style: 'info' },
    { type: 'runComplete', result },
    { type: 'runComplete', result: { ...result, success: false } },
  ];
  const ctx = makeCtx();
  const seen = new Set<string>();
  for (const ev of evs) {
    const acts = run(ev, ctx);
    for (const k of keys(acts)) {
      assert.ok(hasPreset(k), ev.type + ' → ' + k);
      seen.add(k);
    }
  }
  for (const k of ['sting.boss', 'sting.phase', 'sting.bossDefeated', 'sting.wipe', 'clock.penalty', 'alert.danger', 'alert.warning', 'sting.victory', 'sting.defeat', 'combo.ignite', 'combo', 'death.boss', 'death.player', 'death.party', 'interrupt', 'stagger', 'dodge.perfect', 'heal.big', 'door.open', 'wave.start', 'wave.cleared', 'room.cleared', 'checkpoint', 'forces.complete', 'zone.armed.friendly', 'zone.armed.hostile', 'proj.impact']) {
    assert.ok(seen.has(k), 'expected ' + k);
  }
  // forces chime plays once per run
  assert.equal(keys(run({ type: 'forces', value: 60, required: 40 }, ctx)).length, 0);
  // big moments duck the music
  assert.ok(run({ type: 'bossEngage', id: BOSS, defId: 'boss.dross' }).some((a) => a.kind === 'duck'));
});

test('mergePlays collapses an AoE batch into one louder voice', () => {
  const acts: SoundAction[] = [];
  const ctx = makeCtx();
  for (let i = 0; i < 12; i++) selectSounds({ type: 'damage', srcId: PLAYER, targetId: MOB, amount: 50, absorbed: 0, crit: false, school: 'fire', pos: { x: i, z: 0 }, feel: 'medium', killed: false }, ctx, acts);
  const merged = mergePlays(acts).filter((a): a is PlayAction => a.kind === 'play');
  assert.equal(merged.length, 1);
  assert.ok(merged[0].gain > 1 && merged[0].gain <= 1.41);
});

test('batched channel beats retain their host clocks and distinct cast instances', () => {
  const actions:SoundAction[] = [];
  const ctx = makeCtx();
  const beats = [[9,1,120],[10,1,120],[9,2,180]];
  for (const [castId,index,simTick] of beats)
    selectSounds({type:'abilityPulse', id:MOB, abilityId:'mech.006', pos:P, castId, index,
      simTick, simTime:simTick/60},ctx,actions);
  const plays = mergePlays(actions).filter((a):a is PlayAction=>a.kind==='play');
  assert.deepEqual(plays.map(a=>[a.castId,a.pulseIndex,a.simTick]),beats);
  assert.deepEqual(plays.map(a=>a.simTime),[2,2,3]);
});

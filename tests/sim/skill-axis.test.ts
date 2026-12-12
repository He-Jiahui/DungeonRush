import { validateAxis } from '../../src/timeline/validate';
import { editTracks } from '../../src/timeline/trackEdits';
import test from 'node:test';
import assert from 'node:assert/strict';
import { axes, applyAxis, liveClips, type SkillAxis } from '../../src/timeline/axis';
import { arena, member, dummy, run, resetContent, ability, ofType } from '../sim/helpers';
import { defaultWindow, ordered } from '../../src/montage/model';
import { axisProjection, asMontage } from '../../src/montage/projection';
import { validateSkill } from '../../src/timeline/validate';

test('all registered and room skills load round-trippable editable axes', async () => {
  const { installContent } = await import('../../src/content');
  installContent();
  const { allAbilities } = await import('../../src/core/registry');
  const { roomCasts } = await import('../../src/run/beats/casts');
  const defs = [...allAbilities(), ...roomCasts];
  assert.equal(defs.length, axes.size);
  for (const def of defs) {
    const a = JSON.parse(JSON.stringify(axes.get(def.id)));
    validateAxis(a);
    const compiled = applyAxis(def, a);
    const roundTrip=JSON.parse(JSON.stringify(editTracks(structuredClone(a),()=>{})));
    assert.deepEqual(roundTrip,a,def.id);
    assert.deepEqual(applyAxis(def,roundTrip),applyAxis(def,axes.get(def.id)),def.id);
    assert.equal(compiled.castTime, a.windup, def.id);
    assert.equal(compiled.recovery, a.recovery, def.id);
    assert.deepEqual(
      compiled.effects,
      a.events.filter((k) => k.phase === 'release' && !k.at).map((k) => k.effect),
    );
  }
});

test('muted lanes drop their combat keys and clips; lane references are validated', async () => {
  const { installContent } = await import('../../src/content');
  installContent();
  const { getAbility } = await import('../../src/core/registry');
  const axis = structuredClone(axes.get('tank.slam')!);
  axis.tracks = [
    { id: 'motion', name: '角色动作', kind: 'motion' },
    { id: 'fx', name: '特效', kind: 'fx' },
    { id: 'extra-fx', name: '附加特效', kind: 'fx', muted: true },
    { id: 'battle', name: '战斗事件', kind: 'battle' },
    { id: 'extra-hit', name: '附加判定', kind: 'battle', muted: true },
    ...(axis.tracks ?? []).filter(t => t.kind === 'presentation'),
  ];
  const hit = { type: 'damage', amount: { base: 3 }, shape: { kind: 'target' } } as const;
  axis.events.push({ key: 'muted-hit', phase: 'release', at: 0, effect: hit, track: 'extra-hit' });
  axis.clips.push({ ...structuredClone(axis.clips.find((c) => c.kind === 'fx')!), key: 'muted-fx', track: 'extra-fx' });
  validateAxis(axis);
  const def = getAbility('tank.slam');
  assert.ok(!applyAxis(def, axis).effects.includes(axis.events.at(-1)!.effect));
  assert.ok(!liveClips(axis).some((c) => c.key === 'muted-fx'));
  axis.tracks[4].muted = axis.tracks[2].muted = false;
  assert.ok(applyAxis(def, axis).effects.includes(axis.events.at(-1)!.effect));
  assert.ok(liveClips(axis).some((c) => c.key === 'muted-fx'));
  axis.events.at(-1)!.track = 'extra-fx';
  assert.throws(() => validateAxis(axis), /所在轨道不存在或类型不符/);
  axis.events.at(-1)!.track = 'missing';
  assert.throws(() => validateAxis(axis), /所在轨道不存在或类型不符/);
});

test('removed weapon windows retain their timing after saving a montage and can be restored separately', () => {
  resetContent();
  const axis=structuredClone(axes.get('tank.slam')!);
  axis.motion!.disabledWindows=['dodge','buffer'];
  const m=structuredClone(asMontage(axis));
  const saved=JSON.parse(JSON.stringify(m)) as typeof m;
  validateSkill(saved);
  assert.deepEqual(ordered(saved).map(defaultWindow).filter(Boolean), ['link']);
  const projected=axisProjection(saved);
  assert.deepEqual(projected.motion!.disabledWindows, ['dodge','buffer']);
  assert.equal(projected.motion!.dodge,axis.motion!.dodge);
  assert.equal(projected.motion!.buffer,axis.motion!.buffer);
  const dodge=saved.notifies.find(n=>defaultWindow(n)==='dodge')!;
  delete dodge.params!.disabled;
  assert.ok(ordered(saved).includes(dodge));
  assert.deepEqual(axisProjection(saved).motion!.disabledWindows,['buffer']);
});

test('deleting default cancel markers blocks recovery cuts and buffering until restored or explicitly overridden', () => {
  resetContent();
  const next = ability('test.next');
  const dodge = ability('test.evade',{tags:['dodge'],cancelsRecovery:true});
  const queued = ability('test.queued');
  const base = ability('test.opener',{comboNext:next.id});
  for (const mode of ['original','deleted','explicit'] as const) {
    const axis = structuredClone(axes.get('tank.slam')!);
    axis.windup=0;
    axis.recovery=0.2;
    axis.events=[];
    axis.clips=[];
    axis.motion!.link=axis.motion!.dodge=0;
    if (mode!=='original') axis.motion!.disabledWindows=['link','dodge','buffer'];
    if (mode==='explicit') {
      axis.tracks=[{id:'override',kind:'timing',name:'Custom timing'}];
      axis.windows=(['link','dodge','buffer'] as const).map(action=>({
        key:'custom-'+action,kind:'timing',track:'override',action,at:0,duration:.2,
      }));
    }
    const stored = JSON.parse(JSON.stringify(axis));
    validateAxis(stored);
    const def = applyAxis(base, stored);
    const {world,events} = arena();
    const p = member(world,'tank',[def,next,dodge,queued],8,8,true);
    p.abilities[0].def=def;
    assert.ok(world.tryUseAbility(p,def.id,{yaw:0}));
    run(world,.1);
    assert.equal(p.action?.phase,'recovery');
    for(const candidate of [next,dodge])
      assert.equal(world.canUse(p,candidate.id),mode==='deleted'?'busy':'ok',mode+' '+candidate.id);
    p.intent.use.push(queued.id);
    run(world,.2);
    assert.equal(ofType(events,'abilityStart').some(e=>e.abilityId===queued.id),mode!=='deleted',mode);
  }
});

test('a second strike only lands once and cancels with its cast', () => {
  resetContent();
  const root = ability('test.axis', {
    castTime: 0.1,
    recovery: 0.5,
    targeting: 'direction',
    range: 3,
    effects: [],
  });
  const hit = {
    type: 'damage',
    amount: { base: 5 },
    shape: { kind: 'cone', range: 3, arcDeg: 90 },
    canCrit: false,
  } as const;
  const axis: SkillAxis = {
    version: 1,
    id: root.id,
    windup: 0.1,
    recovery: 0.5,
    visual: {},
    source: null,
    clips: [],
    events: [
      { key: 'one', at: 0, phase: 'release', effect: hit },
      { key: 'two', at: 0.2, phase: 'release', effect: { ...hit } },
    ],
  };
  for (const mode of ['hit', 'miss', 'cancel']) {
    const { world, events } = arena();
    const a = member(world, 'tank', [applyAxis(root, axis)], 8, 8);
    a.abilities[0].def = applyAxis(root, axis);
    dummy(world, 8, mode === 'miss' ? 16 : 10);
    assert.ok(world.tryUseAbility(a, root.id, { yaw: 0 }));
    run(world, 0.15);
    if (mode === 'cancel') (world as import('../../src/sim/world').World).endAction(a);
    run(world, 0.65);
    assert.deepEqual(
      ofType(events, 'damage')
        .filter((e) => e.abilityId === root.id)
        .map((e) => e.timelineKey),
      mode === 'hit' ? ['one', 'two'] : mode === 'cancel' ? ['one'] : [],
    );
  }
});

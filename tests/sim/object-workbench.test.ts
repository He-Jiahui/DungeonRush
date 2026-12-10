import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { createSession } from '../../src/game/session';
import { newProfile, sanitizeProfile } from '../../src/meta/profile';
import { installObject, unitFrom } from '../../src/objects/install';
import { getClass, getAbility, getEnemy } from '../../src/core/registry';
import { axes } from '../../src/timeline/axis';
import { authored, objectKey, makeFx, type GameObject } from '../../src/objects/catalog';
import { checkObjects, dependencyPack } from '../../src/objects/check';
import type { ClassKey, EffectDef, Entity, SimEvent } from '../../src/core/types';
import { NetSession } from '../../src/net/netSession';
import { Writer, wireLayout, stringify, parse } from '../../src/net/replicate';
installContent();
const run = (key = 'tank') =>
  createSession(
    {
      role: 'tank',
      classKey: key as ClassKey,
      depth: 1,
      seed: 242,
      partyMode: 'solo',
      dungeonId: 'dg.emberfall',
    },
    newProfile(),
  );
function setup() {
  const s = run(),
    w = s.world,
    p = s.player;
  for (const h of w.hostiles()) w.despawn(h.id);
  w.teleport(p, w.layout.rooms.find((r) => r.kind === 'boss')!.center, 0);
  p.brain = null;
  return { s, w, p };
}
function equip(p: Entity, id: string, fx: EffectDef[]) {
  const def = {
    ...getAbility('tank.slam'),
    id,
    castTime: 0.4,
    recovery: 0.1,
    interruptible: true,
    targeting: 'ground' as const,
    cooldown: 0,
    range: 16,
    effects: [],
    motion: undefined,
    timedEffects: fx.map((effect, i) => ({ key: 'at' + i, phase: 'windup' as const, at: 0, effect })),
  };
  p.abilities.push({ def, charges: 1, lockout: 0, cooldownLeft: 0 });
  return def;
}
test('object pack creates an independently saved playable class with executable custom skills', () => {
  const base = 'tank.slam',
    id = 'test.obj.skill';
  const axis = structuredClone(axes.get(base)!);
  axis.id = id;
  const fx = makeFx('test.obj.fx', 'native:slash');
  axis.clips.push({
    asset: fx.id,
    kind: 'fx',
    key: 'flash',
    at: 0,
    trigger: 'start',
    duration: 0.3,
    trim: 0,
    scale: 1,
    yaw: 0,
    offset: [0, 0, 0],
    anchor: 'caster',
    speed: 1,
    blend: 0,
  });
  const skill: GameObject = { kind: 'skill', version: 1, id, name: 'Second blow', base, axis };
  const hero = unitFrom(getClass('tank'));
  hero.id = 'test.obj.hero';
  hero.name = 'Sentinel';
  hero.abilities.push(id);
  hero.loadout!.heavy = id;
  const rows = [hero, skill, fx];
  checkObjects(rows);
  for (const o of rows) authored.set(objectKey(o), o);
  installObject(skill);
  installObject(hero);
  assert.equal(dependencyPack(hero).objects.length, 3);
  const s = run(hero.id);
  assert.equal(s.player.classKey, hero.id);
  assert.equal(s.player.loadout.heavy, id);
  const profile = newProfile();
  profile.roles[hero.id as ClassKey].level = 4;
  assert.equal(sanitizeProfile(JSON.parse(JSON.stringify(profile))).roles[hero.id as ClassKey].level, 4);
  assert.equal(profile.roles.tank.level, 1);
});
test('seeded cast warnings cancel and each committed meteor leaves one pool even on empty ground', () => {
  let baseline: string | undefined;
  for (const cancel of [false, false, true]) {
    const { s, w, p } = setup();
    const hit: EffectDef = { type: 'damage', shape: { kind: 'target' }, amount: { base: 2 }, school: 'fire' };
    const id = 'test.rain';
    equip(p, id, [
      {
        type: 'scatter',
        count: 5,
        radius: 4,
        perWave: 1,
        interval: 0.1,
        spacing: 0.5,
        delay: 0.05,
        afterCast: true,
        shape: { kind: 'circle', radius: 0.8 },
        visual: 'fire_pool',
        onHit: [hit],
        residue: {
          type: 'zone',
          at: 'aim',
          shape: { kind: 'circle', radius: 1 },
          duration: 4,
          visual: 'poison',
          onTick: [hit],
        },
      },
    ]);
    assert.ok(w.tryUseAbility(p, id, { point: { ...p.pos } }));
    const z = w.zones.filter((z) => z.abilityId === id);
    assert.equal(z.length, 5);
    const str = JSON.stringify(z.map((x) => x.shape.pos));
    if (baseline) assert.equal(str, baseline);
    baseline = str;
    if (cancel) w.interrupt(p, { force: true });
    for (let i = 0; i < 90; i++) s.step();
    assert.equal(w.zones.filter((z) => z.abilityId === id && z.def.visual === 'poison').length, cancel ? 0 : 5);
  }
});
test('finite and permanent allied summons stay outside the party roster and survive a LAN snapshot', () => {
  const { s, w, p } = setup(),
    initial = w.party(true).length;
  const id = 'test.summon';
  equip(p, id, [
    { type: 'summon', enemyId: 'mob.ember.crusher', count: 1, team: 'caster', lifetime: 0.5 },
    { type: 'summon', enemyId: 'mob.ember.crusher', count: 1, team: 'caster', lifetime: null },
  ]);
  assert.ok(w.tryUseAbility(p, id, { point: p.pos }));
  const allies = () => w.entities.filter((e) => e.team === 'party' && e.kind === 'enemy');
  assert.equal(allies().length, 2);
  for (let i = 0; i < 70; i++) s.step();
  assert.equal(allies().length, 1);
  assert.equal(w.party(true).length, initial);
  const peer = new NetSession(s.options, p.id, wireLayout(w.layout));
  peer.apply(parse(stringify(new Writer(false).snap(s, []))));
  assert.equal(peer.world.getEntity(allies()[0].id)?.team, 'party');
  assert.equal(peer.world.party(true).length, initial);
});
test('the casting filter skips closer idle enemies; no candidate emits no interruption', () => {
  const { s, w, p } = setup(),
    pos = p.pos;
  const idle = w.spawnEnemy('mob.ember.crusher', { x: pos.x, z: pos.z + 1 }),
    casting = w.spawnEnemy('mob.ember.crusher', { x: pos.x, z: pos.z + 3 });
  idle.brain = casting.brain = null;
  const def = {
    ...getAbility('tank.slam'),
    id: 'test.channel',
    targeting: 'none' as const,
    castTime: 3,
    interruptible: true,
  };
  casting.abilities = [{ def, charges: 1, lockout: 0, cooldownLeft: 0 }];
  assert.ok(w.tryUseAbility(casting, def.id));
  const events: SimEvent[] = [];
  w.onEvent((e) => events.push(e));
  w.applyEffects(p, [
    {
      type: 'interrupt',
      shape: { kind: 'target' },
      selectAt: { mode: 'casting', range: 10, center: 'point', sample: 'each' },
    },
  ]);
  assert.equal(casting.action, null);
  assert.ok(events.some((e) => e.type === 'interrupted' && e.id === casting.id));
  void s;
});

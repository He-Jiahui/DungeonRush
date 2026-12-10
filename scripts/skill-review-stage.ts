import * as THREE from 'three';
import { installContent } from '../src/content';
import { allClasses, allEnemies, getClass } from '../src/core/registry';
import { createWorld } from '../src/sim';
import { makeTestLayout, makeTestMemberSpec } from '../src/sim/testing';
import { axes } from '../src/timeline/axis';
import { definition } from '../src/timeline/preview';
import { ActorManager } from '../src/view/actors';
import { RigLibrary } from '../src/view/rig';
import { HealthBars } from '../src/view/billboards';
import { LookCache } from '../src/view/looks';
import { ReferenceCasts } from '../src/view/vfx/referenceCasts';
import { AxisEffects } from '../src/view/vfx/axisEffects';
import { ClarityGovernor } from '../src/view/clarity';
import { loadSourceSpell } from '../src/view/vfx/sourceSpellRuntime.js';
import { defaultSettings } from '../src/meta/profile';
import { abilityName } from '../src/ui/content';
import { setLocale } from '../src/i18n/runtime';
import { effectPayloads } from '../src/core/effectPayloads';
import type { FxDeps } from '../src/view/fx';
import type { Entity, ClassKey } from '../src/core/types';
installContent();
setLocale('zh-CN');
const owner = new Map<string, string>();
for (const e of allEnemies()) for (const id of e.abilities) owner.set(id, e.id);
for (const c of allClasses())
  for (const s of c.specs ?? [])
    for (const id of [...Object.values(s.kit), ...s.pool]) {
      let next: string | undefined = id;
      while (next && !owner.has(next)) {
        owner.set(next, c.key);
        next = definition(next).comboNext;
      }
    }
const scene = new THREE.Scene(),
  canvas = document.createElement('canvas'),
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, preserveDrawingBuffer: true });
renderer.setSize(300, 172, false);
scene.background = new THREE.Color(0x172128);
const floor = new THREE.Mesh(
  new THREE.PlaneGeometry(70, 70),
  new THREE.MeshStandardMaterial({ color: 0x363e43 }),
);
floor.rotation.x = -Math.PI / 2;
scene.add(floor);
const grid = new THREE.GridHelper(60, 60, 0x516066, 0x445055);
grid.position.y = 0.015;
scene.add(grid);
scene.add(new THREE.HemisphereLight(0xfff2df, 0x9ca4ac, 1.8));
const light = new THREE.DirectionalLight(0xffe7ca, 2.4);
light.position.set(4, 12, 8);
scene.add(light);
const camera = new THREE.PerspectiveCamera(38, 300 / 172, 0.1, 120);
camera.position.set(30, 28, 36);
camera.lookAt(20, 1, 21);
const looks = new LookCache(),
  actors = new ActorManager(scene, new RigLibrary(), looks),
  bars = new HealthBars(12),
  settings = { ...defaultSettings(), quality: 'medium' as const };
const time = { value: 0 };
const source = new ReferenceCasts(scene, () => 0, new ClarityGovernor(), camera);
const layer = new AxisEffects(
  { parent: scene, actors, looks, time, settings: () => settings } as FxDeps,
  source,
  () => 0,
);
const gray = new THREE.Color(0xaaaabb);
export async function capture(id: string) {
  const axis = axes.get(id)!,
    d = definition(id),
    w = createWorld({ layout: makeTestLayout(50, 50), seed: 242 });
  actors.reset();
  layer.reset();
  source.reset();
  time.value = 0;
  const who = owner.get(id),
    cls = allClasses().find((c) => c.key === who),
    player = cls?.key ?? 'tank';
  function member(key: ClassKey, x: number, z: number) {
    const c = getClass(key);
    return w.spawnPartyMember(
      makeTestMemberSpec(c.role, {
        classKey: key,
        classId: c.id,
        visual: c.visual,
        abilities: [],
        stats: { ...c.baseStats, maxHp: 30000, maxResource: 999, power: 80 },
      }),
      { x, z },
      0,
    );
  }
  const p = member(player, 20, 18),
    caster = cls ? p : w.spawnEnemy(who ?? 'mob.ember.crusher', { x: 20, z: 18 });
  const hostile = cls ? w.spawnEnemy('mob.ember.crusher', { x: 20, z: 21 }) : p;
  if (!cls) w.teleport(p, { x: 20, z: 18 + Math.max(1.2, Math.min(3, d.range * 0.8)) }, Math.PI);
  const a1 = member('healer', 18, 23),
    a2 = member('mage', 22, 24);
  const h1 = w.spawnEnemy('mob.ember.thrall', { x: 18, z: 23 }),
    h2 = w.spawnEnemy('mob.ember.slinger', { x: 23, z: 23 });
  // Keep opposing silhouettes separated and place eligible recipients on a readable diagonal.
  if (cls) {
    w.teleport(a1, { x: 17, z: 18 }, 0);
    w.teleport(a2, { x: 15, z: 21 }, 0);
  } else {
    w.teleport(h1, { x: 17, z: 18 }, 0);
    w.teleport(h2, { x: 15, z: 21 }, 0);
  }
  for (const e of w.entities) {
    e.brain = null;
    e.stats.maxHp = 30000;
    e.hp = 18000;
    e.stats.maxResource = 999;
    e.stats.haste = 0;
    e.resource = 999;
  }
  const target = d.targeting === 'ally' ? (cls ? a1 : h1) : hostile;
  caster.abilities = [{ def: d, cooldownLeft: 0, charges: d.charges ?? 1, lockout: 0 }];
  caster.intent.targetId = target.id;
  caster.intent.aimPoint = { ...target.pos };
  caster.targetId = target.id;
  caster.yaw = Math.atan2(target.pos.x - caster.pos.x, target.pos.z - caster.pos.z);
  const sync = (dt: number) => {
    bars.begin();
    actors.sync(w, 1, dt, dt, bars, () => gray);
    bars.end();
    scene.updateMatrixWorld(true);
  };
  sync(0);
  await new Promise<void>((r) => setTimeout(r, 80));
  for (const v of actors.views.values()) v.spawnT = 1;
  if (axis.source && axis.sourceGain !== 0) await loadSourceSpell(axis.source.family, axis.source.key);
  const log: { type: string; t: number }[] = [];
  w.onEvent((e) => {
    if ('abilityId' in e && e.abilityId && e.abilityId !== id) return;
    if (e.type === 'abilityRelease') actors.get(e.id)?.onRelease(looks.ability(id));
    if (e.type === 'abilityStart') actors.get(e.id)?.onStart();
    source.handle(e, w, caster.id, settings);
    layer.handle(e, w);
    if (
      [
        'abilityRelease',
        'damage',
        'heal',
        'abilityPulse',
        'skillLink',
        'skillWave',
        'zoneArmed',
        'projectileHit',
      ].includes(e.type)
    )
      log.push({ type: e.type, t: w.time });
  });
  const ok = w.tryUseAbility(caster, id, { targetId: target.id, point: { ...target.pos }, yaw: caster.yaw });
  const release = ok && caster.action?.phase === 'windup' ? caster.action.duration : 0;
  const types = effectPayloads([...d.effects, ...(d.channelEffects ?? [])]);
  const wave = types.find((e) => e.type === 'pulseWave'),
    chain = types.find((e) => e.type === 'chain');
  const hold =
    wave?.type === 'pulseWave'
      ? wave.radius / wave.speed
      : chain?.type === 'chain'
        ? (chain.hopTime ?? 0.08) * chain.count
        : d.channel
          ? d.channel.interval
          : types.some((e) => e.type === 'projectile')
            ? 0.16
            : 0.23;
  const frames = [
    Math.max(1, Math.round(release * 36)),
    Math.max(2, Math.round((release + 0.07) * 60)),
    Math.round((release + Math.max(0.15, hold * 0.55)) * 60),
    Math.round((release + Math.max(0.36, hold) * 1.05) * 60),
  ];
  const wide = wave?.type === 'pulseWave' ? Math.min(1.8, Math.max(1, wave.radius / 7)) : 1;
  camera.position.set(20 + 7 * wide, 6.2 * wide, 20 + 10 * wide);
  camera.lookAt(19.7, 1, 20.2);
  const strip = document.createElement('canvas');
  strip.width = 1200;
  strip.height = 172;
  const ctx = strip.getContext('2d')!;
  for (let f = 0; f <= frames[3]; f++) {
    if (f) {
      w.step(1 / 60);
      time.value += 1 / 60;
    }
    sync(f ? 1 / 60 : 0);
    layer.update(f ? 1 / 60 : 0, w, caster.id);
    source.update(f ? 1 / 60 : 0, w, settings, caster.id);
    if (frames.includes(f)) {
      await Promise.resolve();
      renderer.render(scene, camera);
      frames.forEach((n, i) => {
        if (n === f) ctx.drawImage(canvas, 300 * i, 0);
      });
    }
  }
  return {
    id,
    name: abilityName(d),
    owner: who ?? 'encounter',
    ok,
    frames,
    log: log.slice(0, 64),
    image: strip.toDataURL('image/webp', 0.82),
  };
}
export const ids = [...axes.keys()];

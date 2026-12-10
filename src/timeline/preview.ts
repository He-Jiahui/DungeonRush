import { authored, type UnitObject } from '../objects/catalog';
import { installContent } from '../content';
import { allClasses, allEnemies, getAbility, hasAbility } from '../core/registry';
import {
  CLASS_ROLE,
  SIM_DT,
  type ClassKey,
  type Entity,
  type IGameSession,
  type Settings,
  type SimEvent,
} from '../core/types';
import { createSession } from '../game/session';
import { defaultSettings, newProfile } from '../meta/profile';
import { createView } from '../view';
import { roomCastById } from '../run/beats/casts';
import { applyAxis, axes, type SkillAxis } from './axis';
import { resolveShape } from '../sim/shapes';
import { KITS } from '../data';
installContent();
const players = new Map<string, ClassKey>();
for (const k of KITS) for (const a of k.abilities) players.set(a.id, k.def.key);
const owners = new Map<string, string>();
for (const e of allEnemies()) for (const id of e.abilities) if (!owners.has(id)) owners.set(id, e.id);
export const definition = (id: string) => (hasAbility(id) ? getAbility(id) : roomCastById.get(id)!);
export const category = (id: string) =>
  players.get(id) ?? (id.startsWith('beat.') ? '房间' : id.startsWith('boss.') ? 'Boss' : '敌人与机制');
export function modelFor(id: string) {
  const k = players.get(id);
  return k
    ? allClasses().find((c) => c.key === k)!.visual
    : allEnemies().find((e) => e.id === (owners.get(id) ?? 'mob.ember.crusher'))!.visual;
}
export type Scenario = 'hit' | 'miss' | 'interrupt';
export class Preview {
  private view = createView();
  private session!: IGameSession;
  private actor!: Entity;
  private target!: Entity;
  private axis!: SkillAxis;
  private settings = defaultSettings();
  private dirty = false;
  unit?: UnitObject;
  seed = 242;
  frame = 0;
  scenario: Scenario = 'hit';
  distance = 2.3;
  shape = true;
  selectedEvent?: string;
  quality: Settings['quality'] = 'low';
  readonly events: { frame: number; type: string; key?: string }[] = [];
  constructor(private canvas: HTMLCanvasElement) {
    this.settings = { ...this.settings, quality: this.quality };
    this.view.init(canvas, this.settings);
    new ResizeObserver(([entry]) => {
      this.view.resize(entry.contentRect.width, entry.contentRect.height);
      this.paint();
    }).observe(canvas.parentElement!);
  }
  load(axis: SkillAxis) {
    this.axis = axis;
    this.dirty = true;
    this.frame = 0;
    this.events.length = 0;
  }
  reset() {
    this.dirty = false;
    const a = this.axis;
    axes.set(a.id, a);
    const object = authored.get('skill/' + a.id);
    const def = applyAxis(definition(a.id), a),
      cls = this.unit?.player
        ? (this.unit.id as ClassKey)
        : (players.get(object?.kind === 'skill' ? object.base : a.id) ?? 'tank');
    // The preview runs in its own page. Cache lookups in the actor graph read the same draft as the simulation.
    Object.assign(definition(a.id), def);
    this.settings = { ...this.settings, quality: this.quality };
    this.view.applySettings(this.settings);
    const s = (this.session = createSession(
      {
        dungeonId: 'dg.emberfall',
        classKey: cls,
        role: CLASS_ROLE[cls],
        depth: 1,
        seed: this.seed,
        partyMode: 'solo',
      },
      newProfile(this.settings),
    ));
    const w = s.world,
      p = s.player;
    p.brain = null;
    for (const e of [...w.hostiles()]) w.despawn(e.id);
    const dist = this.scenario === 'miss' ? Math.max(14, def.range + 4) : this.distance;
    const center = w.layout.rooms.find((r) => r.kind === 'boss')!.center;
    w.teleport(p, w.nearestWalkable(center, p.radius), 0);
    const enemy = w.spawnEnemy(
      this.unit && !this.unit.player ? this.unit.id : (owners.get(a.id) ?? 'mob.ember.crusher'),
      w.nearestWalkable({ x: p.pos.x, z: p.pos.z + dist }, 0.75),
    );
    enemy.brain = null;
    this.actor = (this.unit ? this.unit.player : players.has(a.id) || object?.kind === 'skill') ? p : enemy;
    this.target = def.targeting === 'ally' ? this.actor : this.actor === p ? enemy : p;
    this.target.hp = Math.max(1, Math.floor(this.target.stats.maxHp * 0.55));
    if (this.actor !== p) w.teleport(enemy, enemy.pos, Math.PI);
    this.actor.abilities = [
      ...this.actor.abilities.filter((x) => x.def.id !== a.id),
      { def, cooldownLeft: 0, lockout: 0, charges: 1 },
    ];
    this.actor.resource = Math.max(def.cost ?? 0, this.actor.stats.maxResource);
    this.view.setSession(s);
    this.view.resize(this.canvas.parentElement!.clientWidth, this.canvas.parentElement!.clientHeight);
    (this.view as unknown as { debugPose(yaw: number, pitch: number, d: number): void }).debugPose(
      0.24,
      0.42,
      6.5,
    );
    void this.view
      .entryReady?.()
      ?.then(() => {
        if (this.session === s) this.paint();
      })
      .catch(console.error);
    this.frame = 0;
    this.events.length = 0;
    w.onEvent((e) => this.record(e));
    this.view.render(1 / 60, 0, 1);
    const used = w.tryUseAbility(this.actor, a.id, {
      yaw: this.actor.yaw,
      targetId: this.target.id,
      point: { ...this.target.pos },
    });
    if (!used) this.events.push({ frame: 0, type: '施放受限 · ' + w.canUse(this.actor, a.id) });
    this.paintShape();
  }
  paint() {
    if (this.session) this.view.render(0, 0, 1);
  }
  private record(e: SimEvent) {
    const types = [
      'abilityStart',
      'abilityRelease',
      'damage',
      'heal',
      'projectileSpawn',
      'projectileHit',
      'abilityPulse',
      'zoneSpawn',
      'zoneArmed',
      'zoneEnd',
      'objectFx',
      'skillCamera',
      'interrupted',
      'abilityEnd',
    ];
    if (!types.includes(e.type) || ('abilityId' in e && e.abilityId !== this.axis.id)) return;
    this.events.push({ frame: this.frame, type: e.type, key: e.timelineKey });
  }
  private paintShape() {
    const entry =
      this.axis.events.find((k) => k.key === this.selectedEvent) ??
      this.axis.events.find((k) => 'shape' in k.effect);
    const shape =
      entry && 'shape' in entry.effect
        ? entry.effect.shape
        : entry?.effect.type === 'projectile'
          ? { kind: 'line' as const, length: entry.effect.range, width: entry.effect.radius * 2 }
          : null;
    this.view.setGroundPreview?.(
      this.shape && shape
        ? resolveShape(shape, this.actor.pos, this.actor.yaw, this.target.pos, this.target)
        : null,
    );
  }
  seek(frame: number) {
    if (this.dirty || frame < this.frame) this.reset();
    while (this.frame < frame) {
      this.frame++;
      if (this.scenario === 'interrupt' && this.frame === Math.max(1, Math.floor(this.axis.windup * 30)))
        this.session.world.interrupt(this.actor, { force: true });
      const events = this.session.step();
      this.view.handleEvents(events);
      this.view.render(SIM_DT, SIM_DT, 1);
    }
    this.paintShape();
    this.view.render(0, 0, 1);
  }
}

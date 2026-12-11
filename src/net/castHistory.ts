import { axes, liveClips } from '../timeline/axis';
import type { IWorld, RestoredCast, SimEvent } from '../core/types';
import { castDuration, contactTail } from '../core/castDuration';

interface Entry {
  event: Extract<SimEvent, { type: 'abilityStart' | 'abilityRelease' }>;
  at: number;
  expires: number;
  channel: boolean;
}
/** One listener per run, including when a new full-snapshot writer is created for a reconnecting peer. */
const histories = new WeakMap<IWorld, CastHistory>();
export function castHistory(world: IWorld) {
  let history = histories.get(world);
  if (!history) {
    history = new CastHistory(world);
    histories.set(world, history);
  }
  return history;
}

class CastHistory {
  private entries: Entry[] = [];
  private layers: { cue: RestoredCast; actor: number; at: number; start: number; end: number }[] = [];
  private observeLayers(event: SimEvent) {
    const now = this.world.time;
    if (event.type === 'wipe') {
      this.layers = [];
      return;
    }
    this.layers = this.layers.filter((c) => {
      if (c.end <= now) return false;
      if (event.type === 'projectileEnd' && c.cue.event.type === 'projectileSpawn')
        return c.cue.event.id !== event.id;
      if (
        event.type !== 'interrupted' &&
        event.type !== 'death' &&
        event.type !== 'despawn' &&
        event.type !== 'abilityEnd'
      )
        return true;
      if (event.id !== c.actor || (event.castId !== undefined && event.castId !== c.cue.event.castId))
        return true;
      return (
        ['damage', 'heal', 'projectileSpawn'].includes(c.cue.event.type) ||
        (event.type === 'abilityEnd' && c.start <= now)
      );
    });
    if (
      event.type !== 'abilityStart' &&
      event.type !== 'abilityRelease' &&
      event.type !== 'abilityPulse' &&
      event.type !== 'damage' &&
      event.type !== 'heal' &&
      event.type !== 'projectileSpawn'
    )
      return;
    const shot =
      event.type === 'projectileSpawn' ? this.world.projectiles.find((p) => p.id === event.id) : undefined;
    const id = 'abilityId' in event ? event.abilityId : shot?.abilityId;
    const actor = shot?.ownerId ?? ('srcId' in event ? event.srcId : 'id' in event ? event.id : undefined);
    if (!id || actor == null) return;
    const trigger =
      event.type === 'abilityStart'
        ? 'start'
        : event.type === 'abilityRelease'
          ? 'release'
          : event.type === 'abilityPulse'
            ? 'pulse'
            : event.type === 'projectileSpawn'
              ? 'projectile'
              : 'hit';
    const axis = axes.get(id);
    for (const clip of axis ? liveClips(axis) : []) {
      if (clip.kind !== 'fx' || clip.trigger !== trigger || (clip.event && clip.event !== event.timelineKey))
        continue;
      this.layers.push({
        actor,
        at: now,
        start: now + clip.at,
        end: now + clip.at + clip.duration,
        cue: { event: structuredClone(event), clipKey: clip.key, age: 0 },
      });
    }
  }
  constructor(private readonly world: IWorld) {
    world.onEvent((event) => this.observe(event));
  }
  private observe(event: SimEvent) {
    this.observeLayers(event);
    if (event.type === 'wipe') {
      this.entries = [];
      return;
    }
    if (event.type === 'damage' || event.type === 'heal') {
      if (event.castId !== undefined) {
        for (const entry of this.entries)
          if (
            !entry.channel &&
            entry.event.type === 'abilityRelease' &&
            entry.event.castId === event.castId &&
            entry.event.id === event.srcId
          )
            entry.expires = Math.min(entry.expires, this.world.time + contactTail);
      }
      return;
    }
    const start = event.type === 'abilityStart';
    if (
      !start &&
      event.type !== 'abilityRelease' &&
      event.type !== 'interrupted' &&
      event.type !== 'abilityEnd' &&
      event.type !== 'death' &&
      event.type !== 'despawn'
    )
      return;
    const now = this.world.time;
    this.entries = this.entries.filter((entry) => {
      if (entry.expires <= now) return false;
      if (entry.event.id !== event.id) return true;
      if (
        'abilityId' in event &&
        (entry.event.abilityId !== event.abilityId ||
          (event.castId !== undefined && entry.event.castId !== event.castId))
      )
        return true;
      if (entry.event.type === 'abilityStart') return false;
      if (event.type === 'abilityEnd' && entry.channel) {
        entry.channel = false;
        entry.expires = Math.min(entry.expires, now + contactTail);
      }
      return (
        !entry.channel || (event.type !== 'interrupted' && event.type !== 'despawn' && event.type !== 'death')
      );
    });
    if (event.type === 'abilityRelease' || event.type === 'abilityStart') {
      const ability = this.world
        .getEntity(event.id)
        ?.abilities.find((slot) => slot.def.id === event.abilityId)?.def;
      const seconds = event.type === 'abilityStart' ? event.castTime : ability ? castDuration(ability) : 0;
      if (seconds > 0)
        this.entries.push({
          event: structuredClone(event),
          at: now,
          expires: now + seconds,
          channel: !!ability?.channel,
        });
    }
  }
  at(now: number): RestoredCast[] {
    this.entries = this.entries.filter((entry) => entry.expires > now);
    return [
      ...this.entries.map((entry) => ({ event: entry.event, age: Math.max(0, now - entry.at) })),
      ...this.layers.filter((c) => c.end > now).map((c) => ({ ...c.cue, age: Math.max(0, now - c.at) })),
    ];
  }
}

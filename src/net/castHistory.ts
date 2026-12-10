import type { IWorld, RestoredCast, SimEvent } from '../core/types';
import { castDuration, contactTail } from '../core/castDuration';

interface Entry {
  event: RestoredCast['event'];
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
  constructor(private readonly world: IWorld) {
    world.onEvent(event => this.observe(event));
  }
  private observe(event: SimEvent) {
    if (event.type === 'wipe') { this.entries = []; return; }
    if (event.type === 'damage' || event.type === 'heal') {
      if (event.castId !== undefined) {
        for (const entry of this.entries)
          if (!entry.channel && entry.event.type === 'abilityRelease' && entry.event.castId === event.castId && entry.event.id === event.srcId)
            entry.expires = Math.min(entry.expires, this.world.time + contactTail);
      }
      return;
    }
    const start = event.type === 'abilityStart';
    if (!start && event.type !== 'abilityRelease' && event.type !== 'interrupted' && event.type !== 'abilityEnd' &&
        event.type !== 'death' && event.type !== 'despawn') return;
    const now = this.world.time;
    this.entries = this.entries.filter(entry => {
      if (entry.expires <= now) return false;
      if (entry.event.id !== event.id) return true;
      if ('abilityId' in event && (entry.event.abilityId !== event.abilityId ||
          (event.castId !== undefined && entry.event.castId !== event.castId))) return true;
      if (entry.event.type === 'abilityStart') return false;
      if (event.type === 'abilityEnd' && entry.channel) {
        entry.channel = false;
        entry.expires = Math.min(entry.expires, now + contactTail);
      }
      return !entry.channel || (event.type !== 'interrupted' && event.type !== 'despawn' && event.type !== 'death');
    });
    if (event.type === 'abilityRelease' || event.type === 'abilityStart') {
      const ability = this.world.getEntity(event.id)?.abilities.find(slot => slot.def.id === event.abilityId)?.def;
      const seconds = event.type === 'abilityStart' ? event.castTime : ability ? castDuration(ability) : 0;
      if (seconds > 0) this.entries.push({ event: structuredClone(event), at: now, expires: now + seconds, channel: !!ability?.channel });
    }
  }
  at(now: number): RestoredCast[] {
    this.entries = this.entries.filter(entry => entry.expires > now);
    return this.entries.map(entry => ({ event: entry.event, age: Math.max(0, now - entry.at) }));
  }
}

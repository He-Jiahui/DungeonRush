import type { IWorld, RestoredCast, SimEvent } from '../core/types';
import { castDuration } from '../core/castDuration';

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
      if (event.type === 'abilityEnd') entry.channel = false;
      return !entry.channel || (event.type !== 'interrupted' && event.type !== 'despawn' && event.type !== 'death');
    });
    if (event.type === 'abilityRelease' || event.type === 'abilityStart') {
      const ability = this.world.getEntity(event.id)?.abilities.find(slot => slot.def.id === event.abilityId)?.def;
      // The longest measured native spell has 21.85 s of animation and persistent ground traces.
      const seconds = event.type === 'abilityStart' ? event.castTime : Math.max(24, ability ? castDuration(ability) : 0);
      if (seconds > 0) this.entries.push({ event: structuredClone(event), at: now, expires: now + seconds, channel: !!ability?.channel });
    }
  }
  at(now: number): RestoredCast[] {
    this.entries = this.entries.filter(entry => entry.expires > now);
    return this.entries.map(entry => ({ event: entry.event, age: Math.max(0, now - entry.at) }));
  }
}

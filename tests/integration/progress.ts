/**
 * Profiles for depth-progression checks. A "progressed" profile is what a player plausibly brings to a depth:
 * class level min(20, 1 + 2·(depth − 1)), the automatic talent build for that level, and gear earned the real way:
 * timed clears of every earlier depth rolled through meta.applyRunResult, the best wearable piece per slot
 * equipped, everything else salvaged, and the shards spent on upgrades of the equipped set.
 */
import { makeRng } from '../../src/core/math';
import { CLASS_ROLE, GEAR_SLOTS } from '../../src/core/types';
import type { ClassKey, Item, Profile, RunResult } from '../../src/core/types';
import {GRADE} from '../../src/data/gear/budget';
import { LEVEL_CAP, autoTalents, meta, newProfile } from '../../src/meta';
import { deathLimitFor, listDungeons, timeLimitFor } from '../../src/run';

/** timed clears credited per earlier depth (a seal usually climbs +1 to +2 per timed clear) */
const CLEARS_PER_DEPTH = 2;

export const progressedLevel = (depth: number): number => Math.min(LEVEL_CAP, 1 + 2 * (Math.max(1, Math.floor(depth)) - 1));

const worth = (it: Item): number => it.ilvl * GRADE[it.grade].quality;

function timedClear(dungeonId: string, depth: number, cls: ClassKey): RunResult {
  const timeLimit = timeLimitFor(dungeonId, depth);
  const elapsed = timeLimit * 0.75;
  return {
    dungeonId, depth, affixes: [], partyMode: 'party', role: CLASS_ROLE[cls], classKey: cls, success: true, timed: true, upgrade: 1,
    elapsed, timeLimit, finalTime: elapsed, deaths: 1, deathLimit: deathLimitFor(depth, 'party'), beats: [], tokens: 0, forcesPct: 1, members: [], score: 0,
  };
}

function equipBest(p: Profile, role: ClassKey): void {
  for (const slot of GEAR_SLOTS) {
    const current = p.roles[role].gear[slot];
    const ranked = p.inventory.filter((it) => it.slot === slot && (!current || worth(it) > worth(current))).sort((a, b) => worth(b) - worth(a));
    // equip refuses pieces the class cannot wear; the next best is tried until one sticks
    for (const it of ranked) if (meta.equip(p, role, it.uid)) break;
  }
}

function spendShards(p: Profile, role: ClassKey): void {
  for (;;) {
    let pick: Item | null = null;
    for (const slot of GEAR_SLOTS) {
      const it = p.roles[role].gear[slot];
      const cost = it ? meta.upgradeCost(it) : 0;
      if (!it || cost === 0 || cost > p.shards) continue;
      if (!pick || meta.upgradeCost(it) < meta.upgradeCost(pick)) pick = it;
    }
    if (!pick || !meta.upgradeItem(p, pick.uid)) return;
  }
}

/** a fresh profile with starter gear (what resetProfile gives a new player) */
export function starterProfile(): Profile {
  return newProfile();
}

/** role: the class played (a Role plays that seat's founding class) */
export function progressedProfile(role: ClassKey, depth: number, seed = 1): Profile {
  const p = newProfile();
  const rng = makeRng(seed * 7919 + Math.floor(depth));
  const dungeons = listDungeons();
  for (let d = 1; d < depth; d++) {
    for (let k = 0; k < CLEARS_PER_DEPTH; k++) meta.applyRunResult(p, timedClear(dungeons[(d + k) % dungeons.length].id, d, role), rng);
  }
  const rp = p.roles[role];
  rp.level = progressedLevel(depth);
  rp.xp = 0;
  rp.talents = autoTalents(role, rp.level);
  equipBest(p, role);
  for (const it of p.inventory.slice()) meta.salvage(p, it.uid);
  spendShards(p, role);
  p.lastClass = role;
  p.lastRole = CLASS_ROLE[role];
  return p;
}

/**
 * Helpers for headless tests of any module: tiny layouts, plain party specs, test abilities and a dummy enemy.
 * Not used by the game itself.
 */
import { hasEnemy, registerEnemies } from '../core/registry';
import { defaultStats } from '../core/stats';
import { SLOT_KEYS } from '../core/types';
import type { AbilityDef, DoorDef, DungeonLayout, EnemyDef, PartyMemberSpec, Role, SlotKey, Stats, Vec2 } from '../core/types';

export interface CellRect { c0: number; r0: number; c1: number; r1: number }
export interface TestLayoutOpts {
  /** inner solid rectangles, inclusive cell bounds */
  walls?: CellRect[];
  /** a door: its cells are solid while closed */
  door?: CellRect & { id?: string; open?: boolean; kind?: DoorDef['kind'] };
  /** world position of cell (0,0); default (0,0) */
  origin?: Vec2;
}

/** an open rectangular room (cell = 1 m) with a solid one-cell border; spawn at the centre */
export function makeTestLayout(cols: number, rows: number, opts: TestLayoutOpts = {}): DungeonLayout {
  const origin = opts.origin ?? { x: 0, z: 0 };
  const solid = new Uint8Array(cols * rows);
  const tiles = new Uint8Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const border = r === 0 || c === 0 || r === rows - 1 || c === cols - 1;
      solid[r * cols + c] = border ? 1 : 0;
      tiles[r * cols + c] = border ? 2 : 1;
    }
  }
  const fill = (rect: CellRect, tile: number): number[] => {
    const cells: number[] = [];
    for (let r = Math.max(0, rect.r0); r <= Math.min(rows - 1, rect.r1); r++) {
      for (let c = Math.max(0, rect.c0); c <= Math.min(cols - 1, rect.c1); c++) {
        solid[r * cols + c] = 1;
        if (tile) tiles[r * cols + c] = tile;
        cells.push(r * cols + c);
      }
    }
    return cells;
  };
  for (const w of opts.walls ?? []) fill(w, 2);
  const doors: DoorDef[] = [];
  if (opts.door) {
    const d = opts.door;
    const cells = fill(d, 0);
    const open = d.open ?? false;
    if (open) for (const i of cells) solid[i] = 0;
    const w = d.c1 - d.c0 + 1;
    const h = d.r1 - d.r0 + 1;
    doors.push({
      id: d.id ?? 'door.test', cells, open, kind: d.kind ?? 'gate',
      pos: { x: origin.x + (d.c0 + d.c1 + 1) / 2, z: origin.z + (d.r0 + d.r1 + 1) / 2 },
      yaw: w >= h ? 0 : Math.PI / 2, width: Math.max(w, h),
    });
  }
  const center = { x: origin.x + cols / 2, z: origin.z + rows / 2 };
  return {
    dungeonId: 'dg.test',
    theme: {
      id: 'theme.test', name: 'Test Hall', floor: 0x333333, wall: 0x555555, trim: 0x777777, accent: 0x999999,
      fog: 0x000000, fogDensity: 0, ambient: 0x404040, key: 0xffffff, glow: 0xff8800, wallHeight: 3,
    },
    cell: 1, cols, rows, origin, solid, tiles,
    rooms: [{
      id: 'room.test', kind: 'arena', name: 'Test Hall', minX: origin.x + 1, minZ: origin.z + 1,
      maxX: origin.x + cols - 1, maxZ: origin.z + rows - 1, center, entry: { ...center }, portals: [],
    }],
    doors, props: [], lights: [], spawn: { ...center }, spawnYaw: 0,
  };
}

const ROLE_STATS: Record<Role, Partial<Stats>> = {
  tank: { maxHp: 1700, armor: 0.3, threatMult: 4, maxResource: 100, resourceRegen: 0 },
  dps: { maxHp: 1050, armor: 0.1, maxResource: 100, resourceRegen: 10 },
  healer: { maxHp: 950, armor: 0.08, maxResource: 100, resourceRegen: 8 },
};

/** a plain party member: baseline role stats (power 100, 6 m/s, no crit) and the given abilities in slot order */
export function makeTestMemberSpec(role: Role, over: Partial<PartyMemberSpec> = {}): PartyMemberSpec {
  const abilities = over.abilities ?? [];
  const loadout: Partial<Record<SlotKey, string>> = {};
  abilities.forEach((a, i) => {
    if (i < SLOT_KEYS.length) loadout[SLOT_KEYS[i]] = a.id;
  });
  return {
    classId: 'class.test.' + role,
    classKey: role,
    role,
    name: 'Test ' + role,
    isPlayer: false,
    stats: defaultStats({ power: 100, moveSpeed: 6, crit: 0, critMult: 1.75, ...ROLE_STATS[role] }),
    abilities,
    loadout,
    visual: { archetype: 'humanoid', primary: 0x4488ff, secondary: 0x222222 },
    flags: [],
    passives: [],
    ...over,
  };
}

/** an AbilityDef with neutral defaults (instant, no cooldown, 'direction' targeting, 3 m range) */
export function makeTestAbility(id: string, over: Partial<AbilityDef> = {}): AbilityDef {
  return {
    id, name: id, description: 'test ability', cooldown: 0, castTime: 0, recovery: 0, range: 3, targeting: 'direction',
    effects: [], ...over,
  };
}

export const TEST_DUMMY_ID = 'mob.test.dummy';

/** registers (once per registry lifetime) a brainless enemy; returns its id */
export function registerTestDummy(id = TEST_DUMMY_ID, over: Partial<EnemyDef> = {}): string {
  if (hasEnemy(id)) return id;
  registerEnemies([{
    id, name: 'Training Dummy', tier: 'normal', stats: { maxHp: 1000, power: 10, crit: 0 }, radius: 0.5, abilities: [],
    brain: 'brain.none', forces: 1, aggroRadius: 10,
    visual: { archetype: 'golem', primary: 0x886644, secondary: 0x443322 }, ...over,
  }]);
  return id;
}

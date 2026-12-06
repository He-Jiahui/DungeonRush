/**
 * Emberfall Foundry — an angular molten forge. Route: Cooling Yard → Slag Causeway (2 packs, seeded side alcoves)
 * → Bellows Pit (3-wave arena) → Anvil Gallery (3 packs, seeded wing) → Kiln Heart (mini-boss)
 * → Crucible Ring (4-wave cross-shaped arena) → Smelter Stair (rest beat) → The Forge-Throne (final boss).
 * Geometry is in cell coordinates (1 cell = 1 m, origin (0, 0)).
 */
import type { Rng, ThemeDef, Vec2 } from '../../core/types';
import { doorId, type Blueprint } from '../blueprint';
import type { LayoutCanvas } from '../canvas';
import { jitter, litProp, pickSome, ring, scatter } from './dress';

const THEME: ThemeDef = {
  id: 'theme.emberfall',
  name: 'Molten Forge',
  floor: 0x2b2320,
  wall: 0x3d322c,
  trim: 0x8c4a24,
  accent: 0xff7a2a,
  fog: 0x1a0f0b,
  fogDensity: 0.022,
  ambient: 0x46342b,
  key: 0xffb27a,
  glow: 0xff5a1a,
  wallHeight: 4.5,
  particles: 'embers',
};

const FIRE = 0xff8a3a;
const COAL = 0xff5a20;
const SLAG = 0xffb060;

const SPAWN: Vec2 = { x: 28, z: 7.5 };
const ALCOVES = [
  { x0: 18, z0: 25, x1: 24, z1: 31, at: { x: 21, z: 28 } },
  { x0: 32, z0: 36, x1: 38, z1: 42, at: { x: 35, z: 39 } },
  { x0: 18, z0: 47, x1: 24, z1: 53, at: { x: 21, z: 50 } },
];
const WINGS = [
  { x0: 70, z0: 88, x1: 78, z1: 96, at: { x: 74, z: 92 } },
  { x0: 56, z0: 58, x1: 64, z1: 66, at: { x: 60, z: 62 } },
];

function crate(c: LayoutCanvas, p: Vec2, rng: Rng): boolean {
  return c.prop('crate', p, rng.range(0, Math.PI), rng.range(0.9, 1.25), 0.6);
}
function pillar(c: LayoutCanvas, p: Vec2): boolean {
  return c.prop('pillar', p, 0, 1.1, 1.0);
}
function brazier(c: LayoutCanvas, p: Vec2): boolean {
  return litProp(c, 'brazier', p, FIRE, { solidRadius: 0.5, flicker: true, intensity: 2.4, radius: 10 });
}
function sconce(c: LayoutCanvas, p: Vec2, color = SLAG): void {
  c.light(p, 3.2, color, 1.6, 8, true);
}

function carve(c: LayoutCanvas, rng: Rng): void {
  // ── Cooling Yard (start) ──
  c.room('yard', 'start', 'Cooling Yard', { x: 28, z: 9 }, SPAWN);
  c.chamferRect(20, 2, 36, 16, 3);

  // ── Slag Causeway: a long 8 m causeway; one or two of three side alcoves exist ──
  c.room('causeway', 'corridor', 'Slag Causeway', { x: 28, z: 38 }, { x: 28, z: 18.5 });
  c.rect(24, 16, 32, 60);
  const alcoves = pickSome(rng, ALCOVES, rng.int(1, 2));
  for (const a of alcoves) c.rect(a.x0, a.z0, a.x1, a.z1);

  c.door(doorId('causeway', 'bellows'), 'arena', 25, 60, 31, 63, true);

  // ── Bellows Pit: octagonal 26 m arena ──
  const pit = { x: 28, z: 76 };
  c.room('bellows', 'arena', 'Bellows Pit', pit, { x: 28, z: 65 }, [
    { x: 18.5, z: 76 }, { x: 37.5, z: 76 }, { x: 28, z: 86.5 }, { x: 20.5, z: 84 }, { x: 35.5, z: 84 },
  ]);
  c.chamferRect(15, 63, 41, 89, 6);
  c.door(doorId('bellows', 'gallery'), 'gate', 41, 73, 44, 79, false);

  // ── Anvil Gallery: long pillared hall; a seeded wing (north or south) holds an optional pack ──
  c.room('gallery', 'pack', 'Anvil Gallery', { x: 65, z: 77 }, { x: 46.5, z: 76 });
  c.rect(44, 66, 86, 88);
  const wing = rng.pick(WINGS);
  c.rect(wing.x0, wing.z0, wing.x1, wing.z1);
  c.door(doorId('gallery', 'kiln'), 'gate', 86, 74, 89, 80, false);

  // ── Kiln Heart: 24 m mini-boss chamber ──
  const kiln = { x: 101, z: 77 };
  c.room('kiln', 'miniboss', 'Kiln Heart', kiln, { x: 91.5, z: 77 }, [{ x: 101, z: 86.5 }, { x: 110.5, z: 77 }, { x: 101, z: 67.5 }]);
  c.chamferRect(89, 65, 113, 89, 4);
  c.door(doorId('kiln', 'crucible'), 'gate', 98, 89, 104, 92, false);

  // ── Crucible Ring: cross-shaped 28 m arena, entered from the south arm ──
  const ring0 = { x: 101, z: 106 };
  c.room('crucible', 'arena', 'Crucible Ring', ring0, { x: 101, z: 94.5 }, [
    { x: 89.5, z: 106 }, { x: 112.5, z: 106 }, { x: 101, z: 118 }, { x: 89.5, z: 110.5 }, { x: 112.5, z: 101.5 },
  ]);
  c.rect(87, 99, 115, 113);
  c.rect(94, 92, 108, 120);
  c.door(doorId('crucible', 'stair'), 'gate', 84, 103, 87, 109, false);

  // ── Smelter Stair: quiet approach (rest beat before the climax) ──
  c.room('stair', 'corridor', 'Smelter Stair', { x: 75, z: 106 }, { x: 82.5, z: 106 });
  c.rect(66, 102, 84, 110);
  c.door(doorId('stair', 'throne'), 'boss', 63, 103, 66, 109, false);

  // ── The Forge-Throne: 30 m open boss floor, four pillars near the edges ──
  const throne = { x: 48, z: 106 };
  c.room('throne', 'boss', 'The Forge-Throne', throne, { x: 60.5, z: 106 }, [
    { x: 36.5, z: 106 }, { x: 48, z: 94.5 }, { x: 48, z: 117.5 },
  ]);
  c.chamferRect(33, 91, 63, 121, 4);

  dress(c, rng, { pit, kiln, ring0, throne, alcoves: alcoves.map((a) => a.at), wing: wing.at });
}

function dress(
  c: LayoutCanvas, rng: Rng,
  k: { pit: Vec2; kiln: Vec2; ring0: Vec2; throne: Vec2; alcoves: Vec2[]; wing: Vec2 },
): void {
  // yard: crates stacked in the corners, two braziers flank the exit
  scatter(rng, [{ x: 23.5, z: 5.5 }, { x: 32.5, z: 5.5 }, { x: 23, z: 12 }, { x: 33, z: 12 }], 2, (p, r) => crate(c, p, r));
  brazier(c, { x: 23.5, z: 14 });
  brazier(c, { x: 32.5, z: 14 });
  sconce(c, { x: 28, z: 3 });

  // causeway: wall sconces, hanging chains, banners; alcoves glow with slag
  for (let i = 0; i < 5; i++) sconce(c, { x: i % 2 ? 31.4 : 24.6, z: 21 + i * 8 }, i % 2 ? SLAG : FIRE);
  for (let z = 26; z < 58; z += 10) c.prop('chain', jitter({ x: 28, z }, rng, 1.5), rng.range(0, Math.PI), 1, 0);
  for (const z of [24, 44]) c.prop('banner', { x: 24.3, z }, Math.PI / 2, 1, 0);
  for (const a of k.alcoves) {
    c.light(a, 2.4, COAL, 2.0, 7, true);
    c.prop('rubble', jitter(a, rng, 1.2), rng.range(0, Math.PI), 1, 0);
  }

  // bellows pit: seeded cover ring (pillars or crate stacks), braziers on the chamfers
  const cover = [{ x: 22, z: 70 }, { x: 34, z: 70 }, { x: 22, z: 82 }, { x: 34, z: 82 }, { x: 28, z: 70.5 }, { x: 28, z: 81.5 }];
  const usePillars = rng.chance(0.5);
  scatter(rng, cover, 4, (p, r) => (usePillars && Number.isInteger(p.x) && Number.isInteger(p.z) ? pillar(c, p) : crate(c, p, r)));
  for (const p of [{ x: 19.5, z: 68.5 }, { x: 36.5, z: 68.5 }, { x: 19.5, z: 83.5 }, { x: 36.5, z: 83.5 }]) brazier(c, p);
  for (const p of [{ x: 16, z: 76 }, { x: 40, z: 76 }, { x: 28, z: 88 }, { x: 28, z: 64 }]) sconce(c, p);
  for (const p of [{ x: 21, z: 86 }, { x: 35, z: 86 }, { x: 21, z: 66 }, { x: 35, z: 66 }]) sconce(c, p, COAL);

  // anvil gallery: two pillar rows, seeded anvils (altars) breaking sightlines between packs, chains overhead
  for (const x of [55, 61, 69, 75]) {
    pillar(c, { x, z: 69 });
    pillar(c, { x, z: 85 });
    c.light({ x, z: 70.5 }, 3.0, FIRE, 1.8, 9, true);
    c.light({ x, z: 83.5 }, 3.0, SLAG, 1.6, 9, true);
  }
  scatter(rng, [{ x: 58, z: 77 }, { x: 72, z: 77 }, { x: 47.5, z: 70.5 }, { x: 83, z: 84 }], 2, (p, r) =>
    c.prop('altar', p, r.range(0, Math.PI), 1, 0.8));
  scatter(rng, [{ x: 48, z: 84 }, { x: 83, z: 70 }, { x: 48, z: 69.5 }], 2, (p, r) => crate(c, p, r));
  for (let x = 50; x < 84; x += 7) c.prop('chain', jitter({ x, z: 77 }, rng, 2), rng.range(0, Math.PI), 1.2, 0);
  c.prop('banner', { x: 65, z: 66.4 }, 0, 1.3, 0);
  c.prop('banner', { x: 65, z: 87.6 }, Math.PI, 1.3, 0);
  c.light(k.wing, 2.6, COAL, 2.2, 8, true);
  c.prop('bones', jitter(k.wing, rng, 1.5), rng.range(0, Math.PI), 1, 0);

  // kiln heart: braziers at the four corners, open floor for the mini-boss
  for (const p of [{ x: 93.5, z: 69.5 }, { x: 108.5, z: 69.5 }, { x: 93.5, z: 84.5 }, { x: 108.5, z: 84.5 }]) brazier(c, p);
  for (const p of ring(k.kiln, 10.5, 4, Math.PI / 4)) sconce(c, p, COAL);
  c.prop('chain', { x: k.kiln.x - 3, z: k.kiln.z + 3 }, 0, 1.4, 0);
  c.prop('chain', { x: k.kiln.x + 3, z: k.kiln.z - 3 }, 0, 1.4, 0);

  // crucible ring: cover at the inner corners of the cross, braziers at the arm ends
  const inner = [{ x: 97, z: 102 }, { x: 105, z: 102 }, { x: 97, z: 110 }, { x: 105, z: 110 }];
  const crucibleCover = rng.int(3, 4);
  scatter(rng, inner, crucibleCover, (p, r) => (r.chance(0.5) ? pillar(c, p) : crate(c, p, r)));
  for (const p of [{ x: 91, z: 102.5 }, { x: 111, z: 109.5 }, { x: 97.5, z: 117 }, { x: 104.5, z: 117 }]) brazier(c, p);
  for (const p of [{ x: 88, z: 106 }, { x: 114, z: 106 }, { x: 101, z: 119 }, { x: 101, z: 93 }]) sconce(c, p, FIRE);

  // smelter stair: chains and two dim sconces
  c.prop('chain', { x: 75, z: 106 }, 0, 1.2, 0);
  sconce(c, { x: 78, z: 102.6 }, COAL);
  sconce(c, { x: 70, z: 109.4 }, COAL);

  // forge-throne: open floor with four pillars near the edges; light comes from the walls and the pillar crowns
  for (const p of [{ x: 38, z: 96 }, { x: 58, z: 96 }, { x: 38, z: 116 }, { x: 58, z: 116 }]) {
    pillar(c, p);
    c.light({ x: p.x + (p.x < k.throne.x ? 1.2 : -1.2), z: p.z + (p.z < k.throne.z ? 1.2 : -1.2) }, 3.6, FIRE, 2.0, 10, true);
  }
  for (const p of ring(k.throne, 13.8, 8, Math.PI / 8)) sconce(c, p, COAL);
  c.prop('banner', { x: 33.6, z: 106 }, Math.PI / 2, 1.5, 0);
}

export const EMBERFALL: Blueprint = {
  info: {
    id: 'dg.emberfall',
    name: 'Emberfall Foundry',
    blurb: 'A forge that never cooled. Slag-born thralls still work its bellows, and something on the throne keeps the fires fed.',
    theme: THEME,
    parTime: 510,
    bossName: 'Vharn the Unquenched',
    minibossName: 'Kiln-Warden Dross',
    roomCount: 8,
  },
  rooms: [
    { id: 'yard', kind: 'start', name: 'Cooling Yard', expectedClear: 0 },
    { id: 'causeway', kind: 'corridor', name: 'Slag Causeway', expectedClear: 35 },
    { id: 'bellows', kind: 'arena', name: 'Bellows Pit', expectedClear: 60 },
    { id: 'gallery', kind: 'pack', name: 'Anvil Gallery', expectedClear: 60 },
    { id: 'kiln', kind: 'miniboss', name: 'Kiln Heart', expectedClear: 50 },
    { id: 'crucible', kind: 'arena', name: 'Crucible Ring', expectedClear: 80 },
    { id: 'stair', kind: 'corridor', name: 'Smelter Stair', expectedClear: 0 },
    { id: 'throne', kind: 'boss', name: 'The Forge-Throne', expectedClear: 170 },
  ],
  cols: 118,
  rows: 124,
  spawn: SPAWN,
  spawnYaw: 0,
  carve,
  tables: {
    'ember.pack': {
      entries: [
        { id: 'mob.ember.thrall', cost: 2, weight: 5 },
        { id: 'mob.ember.slinger', cost: 2, weight: 3, max: 2 },
        { id: 'mob.ember.acolyte', cost: 3, weight: 2, max: 1 },
        { id: 'mob.ember.hound', cost: 1, weight: 1, max: 2, group: 2 },
        { id: 'mob.ember.bomber', cost: 1, weight: 1, max: 2 },
      ],
      elite: { id: 'mob.ember.crusher', cost: 6 },
      maxCount: 7,
    },
    'ember.wave': {
      entries: [
        { id: 'mob.ember.thrall', cost: 2, weight: 4 },
        { id: 'mob.ember.slinger', cost: 2, weight: 3, max: 3 },
        { id: 'mob.ember.acolyte', cost: 3, weight: 2, max: 2 },
        { id: 'mob.ember.hound', cost: 1, weight: 1.5, max: 4, group: 2 },
        { id: 'mob.ember.bomber', cost: 1, weight: 1.5, max: 2 },
      ],
      elite: { id: 'mob.ember.crusher', cost: 6 },
      maxCount: 7,
    },
  },
  packs: [
    { room: 'causeway', at: { x: 28, z: 30 }, budget: 7, table: 'ember.pack' },
    { room: 'causeway', at: { x: 28, z: 49 }, budget: 8, table: 'ember.pack' },
    ...ALCOVES.map((a) => ({ room: 'causeway', at: a.at, budget: 5, table: 'ember.pack', optional: true, needsFloorAt: a.at })),
    { room: 'gallery', at: { x: 51, z: 73 }, budget: 8, table: 'ember.pack' },
    { room: 'gallery', at: { x: 65, z: 81 }, budget: 11, table: 'ember.pack', elite: true },
    { room: 'gallery', at: { x: 79, z: 73 }, budget: 11, table: 'ember.pack', elite: true },
    ...WINGS.map((w) => ({ room: 'gallery', at: w.at, budget: 7, table: 'ember.pack', optional: true, needsFloorAt: w.at })),
  ],
  arenas: [
    { room: 'bellows', table: 'ember.wave', waves: [{ budget: 6 }, { budget: 8 }, { budget: 9 }] },
    { room: 'crucible', table: 'ember.wave', waves: [{ budget: 7 }, { budget: 9 }, { budget: 10 }, { budget: 12, elite: true }] },
  ],
  bosses: [
    { room: 'kiln', enemyId: 'boss.dross', final: false },
    { room: 'throne', enemyId: 'boss.vharn', final: true },
  ],
  beats: [
    { room: 'yard', type: 'teach', intensity: 0.1 },
    { room: 'causeway', type: 'combat', intensity: 0.4 },
    { room: 'bellows', type: 'combat', intensity: 0.7 },
    { room: 'gallery', type: 'combat', intensity: 0.55 },
    { room: 'kiln', type: 'combat', intensity: 0.8 },
    { room: 'crucible', type: 'combat', intensity: 0.85 },
    { room: 'stair', type: 'rest', intensity: 0.15 },
    { room: 'throne', type: 'climax', intensity: 1 },
  ],
};

import type { Blueprint } from '../blueprint';

const p = (x: number, z: number) => ({ x, z });

export const TALLOWGATE: Blueprint = {
  cols: 204,
  rows: 234,
  spawn: p(100, 12),
  spawnYaw: 0,
  info: {
    id: 'dg.tallowgate',
    name: 'Tallowgate',
    blurb:
      'A toll-town grown fat on shards. Its lord takes every Seal at the gate, and the thieves who serve him put the lamps out behind you.',
    parTime: 630,
    recommendedDepth: 3,
    roomCount: 8,
    minibossName: 'The Wickless Queen',
    bossName: 'Burgrave Anselm Vasse',
    theme: {
      id: 'theme.tallowgate',
      name: 'Lamp-Lit Toll-Town',
      style: 'town',
      floor: 0x3a342d,
      wall: 0x8b7a5c,
      trim: 0x2a2520,
      accent: 0xffb24a,
      fog: 0x2a231c,
      fogDensity: 0.004,
      ambient: 0x3d3830,
      key: 0x9aade0,
      glow: 0x5fe0d8,
      wallHeight: 8,
      particles: 'drizzle',
      ledgeHeight: 1.1,
      sky: { zenith: 0x14110f, horizon: 0x4a3a28 },
    },
  },
  rooms: [
    { id: 'tollyard', kind: 'start', name: 'Tollgate Yard', zone: 'The Low Town', expectedClear: 0 },
    { id: 'chandlers', kind: 'pack', name: "Chandlers' Row", zone: 'The Low Town', expectedClear: 55 },
    { id: 'assay', kind: 'arena', name: 'Assay Square', zone: 'The Market', expectedClear: 60 },
    { id: 'snuffed', kind: 'pack', name: 'The Snuffed Quarter', zone: 'The Unlit Wards', expectedClear: 65 },
    { id: 'dousing', kind: 'miniboss', name: 'The Dousing Floor', zone: 'The Unlit Wards', expectedClear: 55 },
    { id: 'watchgate', kind: 'arena', name: 'Watchgate Parade', zone: 'The High Ward', expectedClear: 85 },
    { id: 'giltstair', kind: 'corridor', name: 'The Gilded Stair', zone: 'The High Ward', expectedClear: 0 },
    { id: 'counting', kind: 'boss', name: 'The Counting Hall', zone: "The Burgrave's Seat", expectedClear: 175 },
  ],
  carve(c, rng) {
    // Tollgate Yard
    c.room('tollyard', 'start', 'Tollgate Yard', p(100, 18), p(100, 12), [], { floor: 0, zone: 'The Low Town' });
    c.chamferRect(84, 6, 116, 30, 4);
    c.light(p(100, 12), 4, 0xffbf69, 0.8, 12);
    // Chandlers' Row
    c.room('chandlers', 'pack', "Chandlers' Row", p(100, 62), p(100, 32), [], { floor: 0, zone: 'The Low Town' });
    c.rect(92, 30, 108, 72);
    c.rect(108, 56, 164, 72);
    // Leave a full fighting court on the east side of the fountain.
    c.rect(108, 52, 134, 72);
    c.rect(88, 52, 92, 72);
    c.rect(108, 52, 112, 56);
    {
      const first = rng.chance(0.5);
      const both = rng.chance(0.5);
      if (first || both) c.rect(108, 36, 122, 50);
      if (!first || both) c.rect(128, 42, 142, 56);
    }
    c.light(p(100, 32), 4, 0xffbf69, 0.8, 12);
    // Assay Square
    c.room(
      'assay',
      'arena',
      'Assay Square',
      p(155, 96),
      p(155, 77.5),
      [p(134, 82), p(176, 82), p(134, 114), p(176, 114), p(155, 116)],
      { floor: 0, zone: 'The Market' },
    );
    c.chamferRect(128, 75, 182, 121, 4);
    c.light(p(155, 77.5), 4, 0xffbf69, 0.8, 12);
    // The Snuffed Quarter
    c.room('snuffed', 'pack', 'The Snuffed Quarter', p(79, 109), p(123.5, 97), [], {
      floor: 0,
      zone: 'The Unlit Wards',
    });
    c.rect(96, 84, 125, 110);
    c.rect(62, 92, 96, 126);
    c.rect(80, 126, 112, 152);
    {
      const first = rng.chance(0.5);
      const both = false;
      if (first || both) c.rect(48, 100, 62, 114);
      if (!first || both) c.rect(66, 128, 80, 142);
    }
    c.light(p(123.5, 97), 4, 0xffbf69, 0.8, 12);
    // The Dousing Floor
    c.room(
      'dousing',
      'miniboss',
      'The Dousing Floor',
      p(96, 170),
      p(96, 156.5),
      [p(84, 176), p(108, 176), p(96, 181)],
      { floor: 0, zone: 'The Unlit Wards', ceiling: 'hall' },
    );
    c.chamferRect(78, 155, 114, 185, 3);
    c.light(p(96, 156.5), 4, 0xffbf69, 0.8, 12);
    // Watchgate Parade
    c.room(
      'watchgate',
      'arena',
      'Watchgate Parade',
      p(155, 143),
      p(119.5, 170),
      [p(130, 130), p(180, 130), p(180, 156), p(155, 127), p(166, 158)],
      { floor: 4, zone: 'The High Ward' },
    );
    c.rect(117, 163, 133, 177);
    c.ramp(117, 163, 133, 177, 0, 4, 'x');
    c.rect(133, 163, 150, 177);
    c.rect(122, 123, 188, 163);
    c.light(p(119.5, 170), 4, 0xffbf69, 0.8, 12);
    // The Gilded Stair
    c.room('giltstair', 'corridor', 'The Gilded Stair', p(168, 178), p(168, 167.5), [], {
      floor: 4,
      zone: 'The High Ward',
    });
    c.rect(160, 166, 176, 170);
    c.rect(160, 170, 176, 186);
    c.ramp(160, 170, 176, 186, 4, 9, 'z');
    c.rect(160, 186, 176, 190);
    c.setElevation(160, 186, 176, 190, 9);
    c.light(p(168, 167.5), 4, 0xffbf69, 0.8, 12);
    // The Counting Hall
    c.room(
      'counting',
      'boss',
      'The Counting Hall',
      p(168, 211),
      p(168, 195.5),
      [p(150, 202), p(186, 202), p(150, 222), p(186, 222)],
      { floor: 9, zone: "The Burgrave's Seat", ceiling: 'hall' },
    );
    c.chamferRect(144, 193, 192, 229, 4);
    c.light(p(168, 195.5), 4, 0xffbf69, 0.8, 12);
    c.ledgeRect(117, 161, 133, 163);
    c.ledgeRect(128, 121, 182, 123);
    c.openEdge(126, 119, 184, 125);
    c.openEdge(158, 164, 178, 192);
    c.door('chandlers>assay', 'arena', 148, 72, 162, 75, true, 'marketchain');
    c.setElevation(148, 72, 162, 75, 0);
    c.door('assay>snuffed', 'gate', 125, 90, 128, 104, false, 'alleygate');
    c.setElevation(125, 90, 128, 104, 0);
    c.door('snuffed>dousing', 'gate', 89, 152, 103, 155, false, 'warehouse');
    c.setElevation(89, 152, 103, 155, 0);
    c.door('dousing>watchgate', 'gate', 114, 163, 117, 177, false, 'warehouse');
    c.setElevation(114, 163, 117, 177, 0);
    c.door('watchgate>giltstair', 'gate', 160, 163, 176, 166, false, 'portcullis');
    c.setElevation(160, 163, 176, 166, 4);
    c.door('giltstair>counting', 'boss', 160, 190, 176, 193, false, 'halldoors');
    c.setElevation(160, 190, 176, 193, 9);
    c.landmark('banner', p(91, 24), rng.range(-0.2, 0.2), 1, 1); // tollbar
    c.landmark('crate', p(110, 24), rng.range(-0.2, 0.2), 1.4, 1.4); // tollbooth
    c.landmark('statue', p(155, 106), rng.range(-0.2, 0.2), 2.4, 2.4); // assayscales
    c.landmark('fountain', p(100, 57.2), 0, 0.95, 2.6);
    c.landmark('crate', p(138, 100), rng.range(-0.2, 0.2), 1.3, 1.3); // marketstall
    c.landmark('crate', p(172, 100), rng.range(-0.2, 0.2), 1.3, 1.3); // marketstall
    c.landmark('fountain', p(70, 118), rng.range(-0.2, 0.2), 1.2, 1.2); // wellhead
    c.landmark('brazier', p(82, 160), rng.range(-0.2, 0.2), 1.6, 1.6); // tallowvat
    c.landmark('brazier', p(110, 160), rng.range(-0.2, 0.2), 1.6, 1.6); // tallowvat
    c.landmark('brazier', p(82, 181), rng.range(-0.2, 0.2), 1.6, 1.6); // tallowvat
    c.landmark('brazier', p(110, 181), rng.range(-0.2, 0.2), 1.6, 1.6); // tallowvat
    c.landmark('arch', p(157, 160.5), rng.range(-0.2, 0.2), 1.5, 1.5); // gatehouse
    c.landmark('arch', p(179, 160.5), rng.range(-0.2, 0.2), 1.5, 1.5); // gatehouse
    c.landmark('column', p(152, 199), rng.range(-0.2, 0.2), 1, 1); // hallpillar
    c.landmark('column', p(184, 199), rng.range(-0.2, 0.2), 1, 1); // hallpillar
    c.landmark('column', p(152, 223), rng.range(-0.2, 0.2), 1, 1); // hallpillar
    c.landmark('column', p(184, 223), rng.range(-0.2, 0.2), 1, 1); // hallpillar
  },
  packs: [
    { room: 'chandlers', at: { x: 100, z: 48 }, budget: 8, table: 'town.wickless.pack' },
    { room: 'chandlers', at: { x: 118, z: 64 }, budget: 9, table: 'town.watch.pack', lead: 'mob.town.watch.linkboy' },
    { room: 'chandlers', at: { x: 138, z: 64 }, budget: 11, table: 'town.watch.pack', elite: true },
    {
      room: 'chandlers',
      at: { x: 115, z: 43 },
      budget: 6,
      table: 'town.wickless.pack',
      optional: true,
      needsFloorAt: { x: 115, z: 43 },
    },
    {
      room: 'chandlers',
      at: { x: 135, z: 49 },
      budget: 6,
      table: 'town.wickless.pack',
      optional: true,
      needsFloorAt: { x: 135, z: 49 },
    },
    { room: 'snuffed', at: { x: 106, z: 98 }, budget: 9, table: 'town.wickless.pack' },
    { room: 'snuffed', at: { x: 76, z: 108 }, budget: 12, table: 'town.wickless.pack', elite: true },
    { room: 'snuffed', at: { x: 96, z: 140 }, budget: 12, table: 'town.wickless.pack', elite: true },
    {
      room: 'snuffed',
      at: { x: 55, z: 107 },
      budget: 7,
      table: 'town.wickless.pack',
      optional: true,
      needsFloorAt: { x: 55, z: 107 },
    },
    {
      room: 'snuffed',
      at: { x: 73, z: 135 },
      budget: 7,
      table: 'town.wickless.pack',
      optional: true,
      needsFloorAt: { x: 73, z: 135 },
    },
  ],
  arenas: [
    {
      room: 'assay',
      table: 'town.wickless.wave',
      waves: [{ budget: 6, lead: 'mob.town.wickless.snuffer' }, { budget: 8 }, { budget: 10, elite: true }],
    },
    {
      room: 'watchgate',
      table: 'town.watch.wave',
      waves: [
        { budget: 7 },
        { budget: 9 },
        { budget: 10 },
        { budget: 12, elite: true, lead: 'mob.town.watch.linkboy' },
      ],
    },
  ],
  bosses: [
    { room: 'dousing', enemyId: 'boss.wickless', final: false },
    { room: 'counting', enemyId: 'boss.burgrave', final: true },
  ],
  beats: [
    { room: 'tollyard', type: 'teach', intensity: 0.1 },
    { room: 'chandlers', type: 'combat', intensity: 0.4 },
    { room: 'assay', type: 'combat', intensity: 0.7 },
    { room: 'snuffed', type: 'combat', intensity: 0.6 },
    { room: 'dousing', type: 'combat', intensity: 0.8 },
    { room: 'watchgate', type: 'combat', intensity: 0.85 },
    { room: 'giltstair', type: 'rest', intensity: 0.15 },
    { room: 'counting', type: 'climax', intensity: 1 },
  ],
  tables: {
    'town.wickless.pack': {
      entries: [
        { id: 'mob.town.wickless.footpad', cost: 2, weight: 5 },
        { id: 'mob.town.wickless.dartsman', cost: 2, weight: 3, max: 2 },
        { id: 'mob.town.wickless.snuffer', cost: 3, weight: 2, max: 1 },
        { id: 'mob.town.wickless.cutpurse', cost: 1, weight: 2, max: 4, group: 2 },
      ],
      elite: { id: 'mob.town.wickless.bruiser', cost: 6 },
      maxCount: 7,
    },
    'town.watch.pack': {
      entries: [
        { id: 'mob.town.watch.liveryman', cost: 2, weight: 5 },
        { id: 'mob.town.watch.boltman', cost: 2, weight: 3, max: 2 },
        { id: 'mob.town.tallymen.tallyman', cost: 3, weight: 2, max: 1 },
        { id: 'mob.town.watch.linkboy', cost: 3, weight: 2, max: 1 },
      ],
      elite: { id: 'mob.town.watch.bailiff', cost: 6 },
      maxCount: 7,
    },
    'town.wickless.wave': {
      entries: [
        { id: 'mob.town.wickless.footpad', cost: 2, weight: 4 },
        { id: 'mob.town.wickless.dartsman', cost: 2, weight: 3, max: 3 },
        { id: 'mob.town.wickless.snuffer', cost: 3, weight: 2, max: 2 },
        { id: 'mob.town.wickless.cutpurse', cost: 1, weight: 3, max: 4, group: 2 },
      ],
      elite: { id: 'mob.town.wickless.bruiser', cost: 6 },
      maxCount: 7,
    },
    'town.watch.wave': {
      entries: [
        { id: 'mob.town.watch.liveryman', cost: 2, weight: 4 },
        { id: 'mob.town.watch.boltman', cost: 2, weight: 3, max: 3 },
        { id: 'mob.town.tallymen.tallyman', cost: 3, weight: 2, max: 2 },
        { id: 'mob.town.watch.linkboy', cost: 3, weight: 3, max: 2 },
      ],
      elite: { id: 'mob.town.watch.bailiff', cost: 6 },
      maxCount: 7,
    },
  },
  overlays: [
    { kind: 'unlit', room: 'tollyard', at: p(94, 16), radius: 9 },
    { kind: 'unlit', room: 'tollyard', at: p(106, 18), radius: 9 },
    { kind: 'unlit', room: 'tollyard', at: p(101, 25), radius: 9 },
    { kind: 'unlit', room: 'chandlers', at: p(95, 40), radius: 9 },
    { kind: 'unlit', room: 'chandlers', at: p(105, 52), radius: 9 },
    { kind: 'unlit', room: 'chandlers', at: p(95, 64), radius: 9 },
    { kind: 'unlit', room: 'chandlers', at: p(106, 70), radius: 9 },
    { kind: 'unlit', room: 'assay', at: p(141, 86), radius: 9 },
    { kind: 'unlit', room: 'assay', at: p(170, 92), radius: 9 },
    { kind: 'unlit', room: 'assay', at: p(146, 108), radius: 9 },
    { kind: 'unlit', room: 'snuffed', at: p(112, 98), radius: 9 },
    { kind: 'unlit', room: 'snuffed', at: p(98, 109), radius: 9 },
    { kind: 'unlit', room: 'snuffed', at: p(72, 107), radius: 9 },
    { kind: 'unlit', room: 'snuffed', at: p(72, 134), radius: 9 },
    { kind: 'unlit', room: 'dousing', at: p(83, 161), radius: 9 },
    { kind: 'unlit', room: 'dousing', at: p(108, 161), radius: 9 },
    { kind: 'unlit', room: 'dousing', at: p(83, 179), radius: 9 },
    { kind: 'unlit', room: 'dousing', at: p(108, 179), radius: 9 },
    { kind: 'unlit', room: 'watchgate', at: p(140, 133), radius: 9 },
    { kind: 'unlit', room: 'watchgate', at: p(166, 143), radius: 9 },
    { kind: 'unlit', room: 'watchgate', at: p(155, 157), radius: 9 },
    { kind: 'unlit', room: 'giltstair', at: p(163, 180), radius: 9 },
    { kind: 'unlit', room: 'counting', at: p(153, 202), radius: 9 },
    { kind: 'unlit', room: 'counting', at: p(181, 202), radius: 9 },
    { kind: 'unlit', room: 'counting', at: p(154, 218), radius: 9 },
    { kind: 'unlit', room: 'counting', at: p(182, 218), radius: 9 },
  ],
  ambient: [
    { id: 'lamps.snuff', kind: 'modifier', rooms: ['*'] },
    { id: 'checkpoint', kind: 'scenery', rooms: ['chandlers'] },
    { id: 'citizens', kind: 'scenery', rooms: ['tollyard', 'chandlers'] },
    { id: 'eaves.drop', kind: 'spawn-style', rooms: ['assay', 'snuffed'] },
    { id: 'bell.curfew', kind: 'modifier', rooms: ['watchgate'] },
    { id: 'hoard.surge', kind: 'hazard', rooms: ['counting'] },
  ],
};

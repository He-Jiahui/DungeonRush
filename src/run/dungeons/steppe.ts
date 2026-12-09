import type { Blueprint } from '../blueprint';
import { carveSolsticeSite } from './solstice-site';
import { BASTION_CORE } from '../bastion';

const p = (x: number, z: number) => ({ x, z });

export const STEPPE: Blueprint = {
  cols: 240,
  rows: 192,
  spawn: p(44, 21),
  spawnYaw: 0,
  info: {
    id: 'dg.steppe',
    name: 'Ashwind Steppe',
    blurb:
      'Ash from the Foundry rides the wind across the herd roads. The Cindershod are pulling down the old stone rings one by one, and their warlord means to break the last.',
    parTime: 660,
    recommendedDepth: 1,
    roomCount: 8,
    minibossName: 'Cinderhorn, the Branded Bull',
    bossName: 'Orrun the Unbridled',
    theme: {
      id: 'theme.steppe',
      name: 'Storm-Lit Plain',
      style: 'steppe',
      floor: 0x4d5a3a,
      wall: 0x6f6a5e,
      trim: 0x8c8468,
      accent: 0xe8c36a,
      fog: 0xb9a59d,
      fogDensity: 0.0021,
      ambient: 0x4a5560,
      key: 0xffac5e,
      glow: 0xff7a3a,
      wallHeight: 3,
      particles: 'chaff',
      ledgeHeight: 0.9,
      sky: { zenith: 0x48699c, horizon: 0xffbd78, orb: 0xfff0c8 },
    },
  },
  rooms: [
    { id: 'camp', kind: 'start', name: 'The Wagon-Ring', zone: 'The Drove Road', expectedClear: 0 },
    { id: 'longgrass', kind: 'pack', name: 'The Long Grass', zone: 'The Drove Road', expectedClear: 60 },
    { id: 'leaning', kind: 'arena', name: 'The Leaning Ring', zone: 'The Wardrings', expectedClear: 65 },
    { id: 'ford', kind: 'pack', name: 'The Dry Ford', zone: 'The Herd Trail', expectedClear: 70 },
    { id: 'branding', kind: 'miniboss', name: 'The Branding Ground', zone: 'The Herd Trail', expectedClear: 55 },
    { id: 'rise', kind: 'arena', name: 'Shelfcloud Rise', zone: 'The High Ground', expectedClear: 90 },
    { id: 'stonerow', kind: 'corridor', name: 'The Stone Row', zone: 'The High Ground', expectedClear: 0 },
    { id: 'greatring', kind: 'boss', name: 'The Unbroken Ring', zone: 'The Wardrings', expectedClear: 180 },
  ],
  carve(c, rng) {
    // The Wagon-Ring
    c.room('camp', 'start', 'The Wagon-Ring', p(44, 24), p(44, 21), [], { floor: 0, zone: 'The Drove Road' });
    c.circle(44, 24, 13);
    c.rect(38, 36, 50, 44);
    // The camp's warm pool belongs to the fire bowl inside its turning circle.
    c.light(p(44, 24), 0.74, 0xffb46a, 1.1, 5, true);
    // The Long Grass
    c.room('longgrass', 'pack', 'The Long Grass', p(57, 74), p(44, 46.5), [], { floor: 0, zone: 'The Drove Road' });
    c.chamferRect(16, 44, 98, 104, 12);
    // Optional crystal court north of the Long Grass. It shares the pasture entrance and never locks it.
    c.rect(74, 33, 82, 51);
    c.circle(BASTION_CORE.x, BASTION_CORE.z, 12);
    c.landmark('crystal', BASTION_CORE, 0.45, 2.2, 0.8);
    c.light(BASTION_CORE, 3, 0x72d9ff, 1.2, 9);
    {
      const first = rng.chance(0.5);
      const both = rng.chance(0.5);
      if (first || both) c.rect(2, 54, 16, 68);
      if (!first || both) c.rect(2, 80, 16, 94);
    }
    c.light(p(44, 46.5), 4, 0xecb884, 0.8, 12);
    // The Leaning Ring
    c.room(
      'leaning',
      'arena',
      'The Leaning Ring',
      p(128, 74),
      p(104.5, 74),
      [p(135, 94), p(148, 80), p(146, 62), p(128, 53), p(112, 58)],
      { floor: 0, zone: 'The Wardrings' },
    );
    c.rect(101, 66, 108, 82);
    c.circle(128, 74, 25);
    c.rect(148, 67, 153, 81);
    c.rect(118, 96, 138, 104);
    carveSolsticeSite(c);
    c.light(p(104.5, 74), 4, 0xecb884, 0.8, 12);
    // The Dry Ford
    c.room('ford', 'pack', 'The Dry Ford', p(189, 74), p(158.5, 74), [], { floor: 0, zone: 'The Herd Trail' });
    c.rect(156, 44, 172, 104);
    c.rect(172, 44, 180, 104);
    c.ramp(172, 44, 180, 104, 0, -3, 'x');
    c.rect(180, 44, 198, 104);
    c.setElevation(180, 44, 198, 104, -3);
    c.rect(198, 44, 206, 104);
    c.ramp(198, 44, 206, 104, -3, 0, 'x');
    c.rect(206, 44, 222, 104);
    {
      const first = rng.chance(0.5);
      const both = false;
      if (first || both) c.rect(222, 50, 236, 64);
      if (!first || both) c.rect(222, 86, 236, 100);
    }
    c.light(p(158.5, 74), 4, 0xecb884, 0.8, 12);
    // The Branding Ground
    c.room(
      'branding',
      'miniboss',
      'The Branding Ground',
      p(214, 140),
      p(214, 109.5),
      [p(201, 146), p(227, 146), p(214, 154)],
      { floor: 0, zone: 'The Herd Trail' },
    );
    c.rect(207, 107, 221, 124);
    c.circle(214, 140, 19);
    c.rect(195, 128, 201, 142);
    c.light(p(214, 109.5), 4, 0xecb884, 0.8, 12);
    // Shelfcloud Rise
    c.room(
      'rise',
      'arena',
      'Shelfcloud Rise',
      p(130, 130),
      p(189, 135),
      [p(98, 118), p(98, 142), p(130, 148), p(162, 146), p(150, 112)],
      { floor: 6, zone: 'The High Ground' },
    );
    c.rect(176, 128, 192, 142);
    c.ramp(176, 128, 192, 142, 6, 0, 'x');
    c.chamferRect(84, 106, 176, 154, 8);
    c.light(p(189, 135), 4, 0xecb884, 0.8, 12);
    // The Stone Row
    c.room('stonerow', 'corridor', 'The Stone Row', p(56, 117), p(78.5, 120), [], {
      floor: 6,
      zone: 'The High Ground',
    });
    c.rect(64, 106, 81, 128);
    c.rect(56, 106, 64, 128);
    c.ramp(56, 106, 64, 128, 8, 6, 'x');
    c.rect(30, 106, 56, 128);
    c.setElevation(30, 106, 56, 128, 8);
    c.light(p(78.5, 120), 4, 0xecb884, 0.8, 12);
    // The Unbroken Ring
    c.room(
      'greatring',
      'boss',
      'The Unbroken Ring',
      p(44, 162),
      p(44, 133.5),
      [p(44, 183), p(24, 168), p(64, 168), p(30, 146)],
      { floor: 8, zone: 'The Wardrings' },
    );
    c.rect(37, 131, 51, 142);
    c.circle(44, 162, 24);
    c.light(p(44, 133.5), 4, 0xecb884, 0.8, 12);
    c.ledgeRect(28, 104, 86, 106);
    c.ledgeRect(118, 104, 138, 106);
    c.ledgeRect(156, 104, 176, 106);
    c.openEdge(0, 0, 240, 192);
    c.door('longgrass>leaning', 'arena', 98, 66, 101, 82, true, 'firebreak');
    c.setElevation(98, 66, 101, 82, 0);
    c.door('leaning>ford', 'gate', 153, 67, 156, 81, false, 'thornbrake');
    c.setElevation(153, 67, 156, 81, 0);
    c.door('ford>branding', 'gate', 207, 104, 221, 107, false, 'drovegate');
    c.setElevation(207, 104, 221, 107, 0);
    c.door('branding>rise', 'gate', 192, 128, 195, 142, false, 'drovegate');
    c.setElevation(192, 128, 195, 142, 0);
    c.door('rise>stonerow', 'gate', 81, 114, 84, 126, false, 'stonegate');
    c.setElevation(81, 114, 84, 126, 6);
    c.door('stonerow>greatring', 'boss', 37, 128, 51, 131, false, 'stonegate');
    c.setElevation(37, 128, 51, 131, 8);
    c.landmark('stalagmite', p(128, 90), rng.range(-0.2, 0.2), 1.3, 1.3); // megalith
    c.landmark('stalagmite', p(141.9, 82), rng.range(-0.2, 0.2), 1.3, 1.3); // megalith
    c.landmark('stalagmite', p(141.9, 66), rng.range(-0.2, 0.2), 1.3, 1.3); // megalith
    c.landmark('stalagmite', p(128, 58), rng.range(-0.2, 0.2), 1.3, 1.3); // megalith
    c.landmark('stalagmite', p(114.1, 66), rng.range(-0.2, 0.2), 1.3, 1.3); // megalith
    c.landmark('stalagmite', p(114.1, 82), rng.range(-0.2, 0.2), 1.3, 1.3); // megalith
    c.landmark('stalagmite', p(49.3, 178.2), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(57.8, 172), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(61, 162), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(57.8, 152), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(49.3, 145.8), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(38.7, 145.8), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(30.2, 152), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(27, 162), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(30.2, 172), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('stalagmite', p(38.7, 178.2), rng.range(-0.2, 0.2), 1.4, 1.4); // megalith
    c.landmark('crate', p(36, 30), rng.range(-0.2, 0.2), 1.5, 1.5); // wagon
    c.landmark('crate', p(52, 30), rng.range(-0.2, 0.2), 1.5, 1.5); // wagon
    c.landmark('crate', p(36, 18), rng.range(-0.2, 0.2), 1.5, 1.5); // wagon
    c.landmark('crate', p(52, 18), rng.range(-0.2, 0.2), 1.5, 1.5); // wagon
    c.landmark('brazier', p(201, 131), rng.range(-0.2, 0.2), 0.8, 0.8); // brandfire
    c.landmark('brazier', p(227, 131), rng.range(-0.2, 0.2), 0.8, 0.8); // brandfire
    c.landmark('rubble', p(130, 112), rng.range(-0.2, 0.2), 1.6, 1.6); // cairn
  },
  packs: [
    {
      room: 'longgrass',
      at: { x: 38, z: 72 },
      budget: 8,
      table: 'steppe.pack',
      lead: 'mob.steppe.ringbreaker.torchrunner',
    },
    { room: 'longgrass', at: { x: 74, z: 62 }, budget: 9, table: 'steppe.pack' },
    { room: 'longgrass', at: { x: 66, z: 90 }, budget: 11, table: 'steppe.pack', elite: true },
    {
      room: 'longgrass',
      at: { x: 9, z: 61 },
      budget: 6,
      table: 'steppe.pack',
      optional: true,
      needsFloorAt: { x: 9, z: 61 },
    },
    {
      room: 'longgrass',
      at: { x: 9, z: 87 },
      budget: 6,
      table: 'steppe.pack',
      optional: true,
      needsFloorAt: { x: 9, z: 87 },
    },
    { room: 'ford', at: { x: 166, z: 94 }, budget: 9, table: 'steppe.pack' },
    { room: 'ford', at: { x: 189, z: 60 }, budget: 12, table: 'steppe.pack', elite: true },
    { room: 'ford', at: { x: 214, z: 90 }, budget: 12, table: 'steppe.pack', elite: true },
    {
      room: 'ford',
      at: { x: 229, z: 57 },
      budget: 7,
      table: 'steppe.pack',
      optional: true,
      needsFloorAt: { x: 229, z: 57 },
    },
    {
      room: 'ford',
      at: { x: 229, z: 93 },
      budget: 7,
      table: 'steppe.pack',
      optional: true,
      needsFloorAt: { x: 229, z: 93 },
    },
  ],
  arenas: [
    { room: 'leaning', table: 'steppe.wave', waves: [{ budget: 6 }, { budget: 8 }, { budget: 10, elite: true }] },
    {
      room: 'rise',
      table: 'steppe.wave',
      waves: [{ budget: 7 }, { budget: 9 }, { budget: 10 }, { budget: 12, elite: true }],
    },
  ],
  bosses: [
    { room: 'branding', enemyId: 'boss.cinderhorn', final: false },
    { room: 'greatring', enemyId: 'boss.unbridled', final: true },
  ],
  beats: [
    { room: 'camp', type: 'teach', intensity: 0.1 },
    { room: 'longgrass', type: 'combat', intensity: 0.45 },
    { room: 'leaning', type: 'combat', intensity: 0.7 },
    { room: 'ford', type: 'combat', intensity: 0.6 },
    { room: 'branding', type: 'combat', intensity: 0.8 },
    { room: 'rise', type: 'combat', intensity: 0.85 },
    { room: 'stonerow', type: 'rest', intensity: 0.15 },
    { room: 'greatring', type: 'climax', intensity: 1 },
  ],
  tables: {
    'steppe.pack': {
      entries: [
        { id: 'mob.steppe.ringbreaker.reaver', cost: 2, weight: 5 },
        { id: 'mob.steppe.cindershod.bowrider', cost: 2, weight: 3, max: 2 },
        { id: 'mob.steppe.ringbreaker.frontcaller', cost: 3, weight: 2, max: 1 },
        { id: 'mob.steppe.herd.jackal', cost: 1, weight: 1, max: 2, group: 2 },
        { id: 'mob.steppe.ringbreaker.torchrunner', cost: 1, weight: 1, max: 2, byMode: { party: { weight: 3 } } },
      ],
      elite: { id: 'mob.steppe.cindershod.outrider', cost: 6 },
      maxCount: 7,
    },
    'steppe.wave': {
      entries: [
        { id: 'mob.steppe.ringbreaker.reaver', cost: 2, weight: 4 },
        { id: 'mob.steppe.cindershod.bowrider', cost: 2, weight: 3, max: 3 },
        { id: 'mob.steppe.ringbreaker.frontcaller', cost: 3, weight: 2, max: 2 },
        { id: 'mob.steppe.herd.jackal', cost: 1, weight: 1.2, max: 4, group: 2 },
        { id: 'mob.steppe.ringbreaker.torchrunner', cost: 1, weight: 1.2, max: 2 },
      ],
      elite: { id: 'mob.steppe.cindershod.outrider', cost: 6 },
      maxCount: 7,
    },
  },
  ambient: [
    { id: 'herd.graze', kind: 'scenery', rooms: ['longgrass'] },
    { id: 'herd.stampede', kind: 'hazard', lane: [181, 44, 197, 104], period: 38, warn: 4, rooms: ['ford'] },
    { id: 'weather.lightning', kind: 'hazard', rooms: ['rise', 'greatring'] },
    { id: 'weather.wind', kind: 'modifier', rooms: ['*'] },
    { id: 'grassfire', kind: 'hazard', rooms: ['camp', 'longgrass', 'leaning', 'ford', 'rise', 'greatring'] },
  ],
};

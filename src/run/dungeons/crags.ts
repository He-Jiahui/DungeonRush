import type { Blueprint } from '../blueprint';

const p = (x: number, z: number) => ({ x, z });

const cloisterBridge = [178, 118, 190, 134] as const;

export const CRAGS: Blueprint = {
  projectileWind: { rect: cloisterBridge, eastPerMetre: 0.1 },
  cols: 232,
  rows: 226,
  spawn: p(50, 12),
  spawnYaw: 0,
  info: {
    id: 'dg.crags',
    name: 'The Shriven Crags',
    blurb:
      'The pilgrim road to the mountain abbey, shut at its highest gate. Wind, water and the dead have piled up in the gorge below, and the one who weighs them is of two minds.',
    parTime: 690,
    recommendedDepth: 6,
    roomCount: 8,
    minibossName: 'The Pale Hosteller',
    bossName: 'Meridane the Half-Lit',
    theme: {
      id: 'theme.crags',
      name: 'Pilgrim Gorge at Dawn',
      style: 'crag',
      floor: 0x6f7a5c,
      wall: 0x7c7f86,
      trim: 0xb9b3a4,
      accent: 0xdfe8f2,
      fog: 0x9fb2c8,
      fogDensity: 0.0018,
      ambient: 0x5a6a80,
      key: 0xffe5c7,
      glow: 0xc9d6ff,
      wallHeight: 10,
      particles: 'petals',
      ledgeHeight: 1.0,
      sky: { zenith: 0x5f86b8, horizon: 0xdfe6ee, orb: 0xfff6e0 },
    },
  },
  rooms: [
    { id: 'roadfoot', kind: 'start', name: 'Roadfoot Shrine', zone: 'The Low Road', expectedClear: 0 },
    { id: 'meadows', kind: 'pack', name: 'The Switchback Meadows', zone: 'The Low Road', expectedClear: 65 },
    { id: 'veilwater', kind: 'arena', name: 'Veilwater Shelf', zone: 'The Falls', expectedClear: 60 },
    { id: 'cloisters', kind: 'pack', name: 'The Hanging Cloisters', zone: 'The Hermitage', expectedClear: 70 },
    { id: 'guesthall', kind: 'miniboss', name: 'The Guest-Hall', zone: 'The Hermitage', expectedClear: 55 },
    { id: 'weighing', kind: 'arena', name: 'The Weighing Floor', zone: 'The High Road', expectedClear: 90 },
    { id: 'lastflight', kind: 'corridor', name: 'The Last Flight', zone: 'The High Road', expectedClear: 0 },
    { id: 'scalegate', kind: 'boss', name: 'The Scale Gate', zone: 'The High Road', expectedClear: 180 },
  ],
  carve(c, rng) {
    // Roadfoot Shrine
    c.room('roadfoot', 'start', 'Roadfoot Shrine', p(50, 18), p(50, 12), [], { floor: 0, zone: 'The Low Road' });
    c.chamferRect(32, 6, 68, 30, 4);
    c.rect(42, 30, 58, 34);
    c.light(p(50, 12), 4, 0xc4d8f3, 0.8, 12);
    // The Switchback Meadows
    c.room('meadows', 'pack', 'The Switchback Meadows', p(68, 56), p(50, 36), [], { floor: 3, zone: 'The Low Road' });
    c.rect(42, 34, 58, 44);
    c.ramp(42, 34, 58, 44, 0, 3, 'z');
    c.rect(36, 44, 100, 68);
    c.setElevation(36, 44, 100, 68, 3);
    c.rect(100, 44, 116, 58);
    c.setElevation(100, 44, 116, 58, 3);
    c.rect(102, 58, 116, 72);
    c.ramp(102, 58, 116, 72, 3, 7, 'z');
    c.rect(102, 72, 116, 86);
    c.setElevation(102, 72, 116, 86, 7);
    c.rect(100, 72, 102, 86);
    c.setElevation(100, 72, 102, 86, 7);
    c.rect(36, 70, 100, 94);
    c.setElevation(36, 70, 100, 94, 7);
    c.rect(20, 70, 36, 82);
    c.setElevation(20, 70, 36, 82, 7);
    c.rect(20, 82, 34, 98);
    c.ramp(20, 82, 34, 98, 7, 11, 'z');
    c.rect(20, 98, 34, 112);
    c.setElevation(20, 98, 34, 112, 11);
    c.rect(34, 98, 36, 112);
    c.setElevation(34, 98, 36, 112, 11);
    c.rect(36, 96, 100, 120);
    c.setElevation(36, 96, 100, 120, 11);
    {
      const first = rng.chance(0.5);
      const both = rng.chance(0.5);
      if (first || both) c.rect(20, 48, 36, 64);
      if (!first || both) c.rect(66, 30, 82, 44);
    }
    c.light(p(50, 36), 4, 0xc4d8f3, 0.8, 12);
    // Veilwater Shelf
    c.room(
      'veilwater',
      'arena',
      'Veilwater Shelf',
      p(132, 108),
      p(105.5, 108),
      [p(118, 96), p(146, 96), p(150, 112), p(142, 126), p(118, 124)],
      { floor: 11, zone: 'The Falls' },
    );
    c.rect(103, 101, 112, 115);
    c.circle(132, 110, 25);
    c.rect(152, 103, 157, 117);
    c.light(p(105.5, 108), 4, 0xc4d8f3, 0.8, 12);
    // The Hanging Cloisters
    c.room('cloisters', 'pack', 'The Hanging Cloisters', p(184, 104), p(162.5, 110), [], {
      floor: 11,
      zone: 'The Hermitage',
    });
    c.rect(160, 90, 210, 118);
    c.setElevation(160, 90, 210, 118, 11);
    c.rect(...cloisterBridge);
    c.setElevation(...cloisterBridge, 11);
    c.rect(178, 134, 190, 146);
    c.ramp(178, 134, 190, 146, 11, 16, 'z');
    c.rect(150, 146, 214, 174);
    c.setElevation(150, 146, 214, 174, 16);
    {
      const first = rng.chance(0.5);
      const both = false;
      if (first || both) c.rect(210, 97, 224, 111);
      if (!first || both) {
        c.rect(214, 153, 228, 167);
        c.setElevation(214, 153, 228, 167, 16);
      }
    }
    c.light(p(162.5, 110), 4, 0xc4d8f3, 0.8, 12);
    // The Guest-Hall
    c.room(
      'guesthall',
      'miniboss',
      'The Guest-Hall',
      p(126, 160),
      p(145, 160),
      [p(114, 168), p(114, 152), p(126, 174)],
      { floor: 16, zone: 'The Hermitage' },
    );
    c.rect(141, 153, 147, 167);
    c.circle(126, 160, 19);
    c.rect(107, 147, 112, 161);
    c.light(p(145, 160), 4, 0xc4d8f3, 0.8, 12);
    // The Weighing Floor
    c.room(
      'weighing',
      'arena',
      'The Weighing Floor',
      p(56, 146),
      p(101.5, 154),
      [p(34, 134), p(78, 134), p(34, 160), p(78, 162), p(56, 164)],
      { floor: 22, zone: 'The High Road' },
    );
    c.rect(88, 147, 104, 161);
    c.ramp(88, 147, 104, 161, 22, 16, 'x');
    c.chamferRect(24, 122, 88, 170, 8);
    c.light(p(101.5, 154), 4, 0xc4d8f3, 0.8, 12);
    // The Last Flight
    c.room('lastflight', 'corridor', 'The Last Flight', p(56, 198), p(56, 174.5), [], {
      floor: 22,
      zone: 'The High Road',
    });
    c.rect(46, 173, 66, 176);
    c.rect(46, 176, 66, 192);
    c.ramp(46, 176, 66, 192, 22, 27, 'z');
    c.rect(46, 192, 66, 206);
    c.setElevation(46, 192, 66, 206, 27);
    c.rect(66, 192, 76, 206);
    c.setElevation(66, 192, 76, 206, 27);
    c.light(p(56, 174.5), 4, 0xc4d8f3, 0.8, 12);
    // The Scale Gate
    c.room(
      'scalegate',
      'boss',
      'The Scale Gate',
      p(100, 200),
      p(81.5, 199),
      [p(100, 216), p(114, 208), p(114, 192), p(100, 184)],
      { floor: 27, zone: 'The High Road' },
    );
    c.rect(79, 193, 84, 205);
    c.circle(100, 200, 21);
    c.light(p(81.5, 199), 4, 0xc4d8f3, 0.8, 12);
    c.ledgeRect(36, 68, 100, 70);
    c.ledgeRect(100, 58, 102, 72);
    c.ledgeRect(36, 94, 100, 96);
    c.ledgeRect(34, 82, 36, 98);
    c.ledgeRect(36, 120, 80, 122);
    c.openEdge(0, 0, 120, 124);
    c.openEdge(174, 116, 194, 148);
    c.openEdge(20, 118, 92, 174);
    c.openEdge(40, 170, 82, 210);
    c.openEdge(76, 176, 124, 224);
    c.door('meadows>veilwater', 'arena', 100, 101, 103, 115, true, 'mistwall');
    c.setElevation(100, 101, 103, 115, 11);
    c.door('veilwater>cloisters', 'gate', 157, 103, 160, 117, false, 'rockfall');
    c.setElevation(157, 103, 160, 117, 11);
    c.door('cloisters>guesthall', 'gate', 147, 153, 150, 167, false, 'cloistergate');
    c.setElevation(147, 153, 150, 167, 16);
    c.door('guesthall>weighing', 'gate', 104, 147, 107, 161, false, 'cloistergate');
    c.setElevation(104, 147, 107, 161, 16);
    c.door('weighing>lastflight', 'gate', 49, 170, 63, 173, false, 'lightcurtain');
    c.setElevation(49, 170, 63, 173, 22);
    c.door('lastflight>scalegate', 'boss', 76, 193, 79, 205, false, 'lightcurtain');
    c.setElevation(76, 193, 79, 205, 27);
    c.landmark('altar', p(39, 11), rng.range(-0.2, 0.2), 1.3, 1.3); // shrine
    c.landmark('statue', p(61, 11), rng.range(-0.2, 0.2), 0.9, 0.9); // waystone
    c.landmark('rubble', p(84, 50), rng.range(-0.2, 0.2), 1.6, 1.6); // boulder
    c.landmark('rubble', p(48, 88), rng.range(-0.2, 0.2), 1.6, 1.6); // boulder
    c.landmark('rubble', p(88, 114), rng.range(-0.2, 0.2), 1.6, 1.6); // boulder
    c.landmark('fountain', p(132, 131), rng.range(-0.2, 0.2), 3.2, 3.2); // fallpool
    c.landmark('rubble', p(120, 112), rng.range(-0.2, 0.2), 1.4, 1.4); // boulder
    c.landmark('rubble', p(144, 104), rng.range(-0.2, 0.2), 1.4, 1.4); // boulder
    c.landmark('column', p(170, 94), rng.range(-0.2, 0.2), 1, 1); // cloisterpier
    c.landmark('column', p(200, 94), rng.range(-0.2, 0.2), 1, 1); // cloisterpier
    c.landmark('column', p(156, 150), rng.range(-0.2, 0.2), 1, 1); // cloisterpier
    c.landmark('column', p(208, 150), rng.range(-0.2, 0.2), 1, 1); // cloisterpier
    c.landmark('colossus', p(38, 152), rng.range(-0.2, 0.2), 2.4, 2.4); // weigher
    c.landmark('colossus', p(74, 152), rng.range(-0.2, 0.2), 2.4, 2.4); // weigher
    c.landmark('pillar', p(93, 217), rng.range(-0.2, 0.2), 1.6, 1.6); // gatepier
    c.landmark('pillar', p(107, 217), rng.range(-0.2, 0.2), 1.6, 1.6); // gatepier
  },
  packs: [
    { room: 'meadows', at: { x: 68, z: 56 }, budget: 8, table: 'crag.wild.pack' },
    { room: 'meadows', at: { x: 66, z: 82 }, budget: 9, table: 'crag.wild.pack' },
    { room: 'meadows', at: { x: 70, z: 108 }, budget: 11, table: 'crag.wild.pack', elite: true },
    {
      room: 'meadows',
      at: { x: 28, z: 56 },
      budget: 6,
      table: 'crag.wild.pack',
      optional: true,
      needsFloorAt: { x: 28, z: 56 },
    },
    {
      room: 'meadows',
      at: { x: 74, z: 37 },
      budget: 6,
      table: 'crag.wild.pack',
      optional: true,
      needsFloorAt: { x: 74, z: 37 },
    },
    {
      room: 'cloisters',
      at: { x: 186, z: 104 },
      budget: 9,
      table: 'crag.ruin.pack',
      lead: 'mob.crag.lingerers.wayworn',
    },
    { room: 'cloisters', at: { x: 168, z: 160 }, budget: 12, table: 'crag.ruin.pack', elite: true },
    { room: 'cloisters', at: { x: 198, z: 160 }, budget: 12, table: 'crag.ruin.pack', elite: true },
    {
      room: 'cloisters',
      at: { x: 217, z: 104 },
      budget: 7,
      table: 'crag.ruin.pack',
      optional: true,
      needsFloorAt: { x: 217, z: 104 },
    },
    {
      room: 'cloisters',
      at: { x: 221, z: 160 },
      budget: 7,
      table: 'crag.ruin.pack',
      optional: true,
      needsFloorAt: { x: 221, z: 160 },
    },
  ],
  arenas: [
    { room: 'veilwater', table: 'crag.falls.wave', waves: [{ budget: 6 }, { budget: 8 }, { budget: 10, elite: true }] },
    {
      room: 'weighing',
      table: 'crag.scale.wave',
      waves: [
        { budget: 7, table: 'crag.scale.pale' },
        { budget: 9, table: 'crag.scale.dark' },
        { budget: 10 },
        { budget: 12, elite: true },
      ],
    },
  ],
  bosses: [
    { room: 'guesthall', enemyId: 'boss.hosteller', final: false },
    { room: 'scalegate', enemyId: 'boss.halflit', final: true },
  ],
  beats: [
    { room: 'roadfoot', type: 'teach', intensity: 0.1 },
    { room: 'meadows', type: 'combat', intensity: 0.45 },
    { room: 'veilwater', type: 'combat', intensity: 0.7 },
    { room: 'cloisters', type: 'combat', intensity: 0.6 },
    { room: 'guesthall', type: 'combat', intensity: 0.8 },
    { room: 'weighing', type: 'combat', intensity: 0.9 },
    { room: 'lastflight', type: 'rest', intensity: 0.1 },
    { room: 'scalegate', type: 'climax', intensity: 1 },
  ],
  tables: {
    'crag.wild.pack': {
      entries: [
        { id: 'mob.crag.wildlife.ram', cost: 2, weight: 5, byMode: { party: { weight: 20 } } },
        { id: 'mob.crag.scarpkin.talon', cost: 2, weight: 3, max: 2, byMode: { party: { weight: 1.5 } } },
        { id: 'mob.crag.elemental.gustcaller', cost: 3, weight: 2, max: 1 },
        { id: 'mob.crag.wildlife.shrike', cost: 1, weight: 1.5, max: 2, group: 2 },
      ],
      elite: { id: 'mob.crag.scarpkin.roostguard', cost: 6 },
      maxCount: 7,
    },
    'crag.falls.wave': {
      entries: [
        { id: 'mob.crag.elemental.gust', cost: 2, weight: 4 },
        { id: 'mob.crag.scarpkin.talon', cost: 2, weight: 3, max: 3 },
        { id: 'mob.crag.elemental.sprite', cost: 3, weight: 2, max: 2, byMode: { solo: { weight: 0.66 } } },
        { id: 'mob.crag.elemental.screeling', cost: 1, weight: 2, max: 4, group: 2 },
      ],
      elite: { id: 'mob.crag.elemental.tor', cost: 6 },
      maxCount: 7,
    },
    'crag.ruin.pack': {
      entries: [
        { id: 'mob.crag.lingerers.wayworn', cost: 2, weight: 5 },
        { id: 'mob.crag.bloodless.cupbearer', cost: 3, weight: 2, max: 1 },
        { id: 'mob.crag.vermin.rafterbat', cost: 1, weight: 2, max: 2 },
      ],
      elite: { id: 'mob.crag.interred.penitent', cost: 6 },
      maxCount: 7,
    },
    'crag.scale.wave': {
      entries: [
        { id: 'mob.crag.host.laud', cost: 2, weight: 4, byMode: { party: { max: 2 } } },
        { id: 'mob.crag.umbral.lapse', cost: 2, weight: 4, byMode: { party: { weight: 2 } } },
        { id: 'mob.crag.vermin.rafterbat', cost: 1, weight: 2, max: 4 },
      ],
      elite: { id: 'mob.crag.weighers.weigher', cost: 6 },
      maxCount: 7,
    },
    'crag.scale.pale': {
      entries: [
        { id: 'mob.crag.host.laud', cost: 2, weight: 5, byMode: { party: { max: 2 } } },
        { id: 'mob.crag.vermin.rafterbat', cost: 1, weight: 2, max: 4 },
      ],
      elite: { id: 'mob.crag.weighers.weigher', cost: 6 },
      maxCount: 7,
    },
    'crag.scale.dark': {
      entries: [
        { id: 'mob.crag.umbral.lapse', cost: 2, weight: 5, byMode: { party: { weight: 2.5 } } },
        { id: 'mob.crag.vermin.rafterbat', cost: 1, weight: 2, max: 4 },
      ],
      elite: { id: 'mob.crag.weighers.weigher', cost: 6 },
      maxCount: 7,
    },
  },
  overlays: [
    { kind: 'wornway', room: 'roadfoot', at: p(40, 21), radius: 4 },
    { kind: 'wornway', room: 'cloisters', at: p(186.0, 100.0), radius: 10.0, rect: [176, 96, 196, 104] },
    { kind: 'wornway', room: 'cloisters', at: p(166.0, 160.0), radius: 10.0, rect: [156, 152, 176, 168] },
    { kind: 'wornway', room: 'cloisters', at: p(200.0, 160.0), radius: 10.0, rect: [190, 152, 210, 168] },
    { kind: 'wornway', room: 'guesthall', at: p(116, 152), radius: 6 },
    { kind: 'wornway', room: 'guesthall', at: p(136, 152), radius: 6 },
    { kind: 'wornway', room: 'guesthall', at: p(116, 168), radius: 6 },
    { kind: 'wornway', room: 'guesthall', at: p(136, 168), radius: 6 },
    { kind: 'scale', room: 'weighing', at: p(56, 146), radius: 24 },
    { kind: 'scale', room: 'scalegate', at: p(100, 200), radius: 21 },
  ],
  ambient: [
    { id: 'wildlife.graze', kind: 'scenery', rooms: ['meadows'] },
    {
      id: 'rockfall',
      period: 14,
      warn: 1.8,
      kind: 'hazard',
      spots: [
        { x: 90, z: 64 },
        { x: 56, z: 90 },
        { x: 60, z: 116 },
        { x: 148, z: 120 },
      ],
      rooms: ['meadows', 'veilwater'],
    },
    { id: 'updraft', kind: 'modifier', rooms: ['cloisters'] },
    { id: 'way.overlay', kind: 'overlay', rooms: ['roadfoot', 'cloisters', 'guesthall'] },
    { id: 'scale.overlay', kind: 'overlay', period: 30, rooms: ['weighing', 'scalegate'] },
  ],
};

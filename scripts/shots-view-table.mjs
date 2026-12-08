// Fixed player and camera positions for comparing terrain and cues across quality tiers.
function road(id, poses) {
  const stills = poses.map(([name, x, z, yaw, pitch, distance]) => ({
    name,
    run: new Function(
      'h',
      `h.ensure(${JSON.stringify(id)}, Q); h.pose(${JSON.stringify({ x, z, yaw, pitch, distance })});`,
    ),
  }));
  const arena = { 'dg.steppe': 'rise', 'dg.tallowgate': 'assay', 'dg.crags': 'weighing' }[id];
  return [
    ...stills,
    {
      name: 'combat',
      run: new Function(
        'h',
        `h.start({dungeonId:${JSON.stringify(id)},quality:Q,seed:7});if(h.runToRoom(${JSON.stringify(arena)},900)<0)throw Error('Arena unreachable');h.runUntil('windup',90);`,
      ),
    },
  ];
}
// Frame sets for a source comparison: reachable player position, unchanged game renderer and actors.
const fidelity = [
  ['steppe','drove-road',43,48,.14,.105,6.4], ['steppe','wardrings',112,73,1.45,.09,5.8],
  ['tallowgate','assay-court',138,102,1.64,.105,7], ['tallowgate','river-gate',100,16,0,.14,8],
  ['crags','dawn-terrace',50,10,3.14,.055,4.6], ['crags','dawn-valley',54,6,3.10,.38,3], ['crags','vale-overlook',101,213,-.04,.26,5.1], ['crags','veilwater-lookout',132,125,.24,.2,6], ['crags','hanging-cloister',202,101,1.17,.22,5], ['crags','lake-rim',32,146,-.72,.18,6],
  ['moonwake','bailey',116,74,.64,.11,7], ['emberfall','causeway',28,17,0,.15,5.4], ['reliquary','nave',32,16,1.55,.18,7],
].map(([id,name,x,z,yaw,pitch,distance])=>({name,run:new Function('h',`h.ensure('dg.${id}',Q);h.pose(${JSON.stringify({x,z,yaw,pitch,distance,settle:16})});`)}));
export const SETS = {
  fidelity,
  // The first pledge is at the west wagon. Include its ordinary steep orbit as well as the field skyline.
  'steppe-field': [
    ['west-wagon', 38.4, 27.4, -.72, .84, 6.7],
    ['crop-detail', 36, 61, -.72, .84, 6.7],
    ['camp-entry', 44, 21, 0, .42, 8.5],
    ['camp-gate', 44, 25, .12, .13, 7],
    ['drove-road', 43, 48, .14, .105, 6.4],
    ['wardrings', 112, 73, 1.45, .09, 5.8],
  ].map(([name,x,z,yaw,pitch,distance]) => ({ name, run: new Function('h',
    `h.start({dungeonId:'dg.steppe',seed:7,quality:Q,autoplay:false});h.pose(${JSON.stringify({x,z,yaw,pitch,distance,settle:18})});`)
  })),
  steppe: road('dg.steppe', [
    ['wagon-ring', 44, 22, 0, 0.16, 7],
    ['leaning-ring', 110, 74, 1.4, 0.24, 10],
    ['dry-ford', 168, 85, 1.6, 0.28, 11],
    ['overlook', 98, 115, 3, 0.24, 12],
    ['unbroken-ring', 45, 146, 0, 0.23, 10],
  ]),
  town: road('dg.tallowgate', [
    ['river-gate', 100, 16, 0, 0.14, 8],
    ['chandlers', 99, 56, 0, 0.21, 9],
    ['assay', 155, 81, 0, 0.17, 10],
    ['unlit', 79, 109, 0, 0.38, 12],
    ['parade', 151, 143, 3.14, 0.27, 12],
    ['hoard', 168, 201, 0, 0.27, 10],
  ]),
  crags: road('dg.crags', [
    ['shrine', 50, 15, 0, 0.12, 9],
    ['switchback', 62, 81, 1.3, 0.24, 10],
    ['falls', 131, 98, 0, 0.17, 10],
    ['bridge', 184, 125, 0, 0.28, 10],
    ['weighing', 56, 132, 0, 0.22, 10],
    ['gate', 100, 191, 0, 0.15, 9],
  ]),
};

export const maps = [
  ['courtyard', '演武庭院', 'classic', 'buildCourtyard'],
  ['outpost', '荒原哨站', 'classic', 'buildOutpost'],
  ['sunken_bell_mine', '沉钟矿井', 'classic', 'buildMine'],
  ['huangquan_ferry', '黄泉渡', 'youming', 'buildHuangquan'],
  ['yanluo_hall', '阎罗殿', 'youming', 'buildYanluo'],
].map(([id, name, theme, builder, size]) => ({id, name, theme, builder, size}));

export function buildMap(lib, gfx, map) {
  return lib[map.builder](gfx, map.size || {seed: 20261111});
}

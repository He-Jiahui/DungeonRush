export const maps = [
  ['courtyard', '演武庭院', 'classic', 'buildCourtyard'],
  ['outpost', '荒原哨站', 'classic', 'buildOutpost'],
  ['sunken_bell_mine', '沉钟矿井', 'classic', 'buildMine'],
  ['goblin_caves', '哥布林洞穴 · 2×2', 'classic', 'buildGoblinCaves', 2],
  ['goblin_caves_3x3', '哥布林洞穴 · 3×3', 'classic', 'buildGoblinCaves', 3],
  ['goblin_caves_4x4', '哥布林洞穴 · 4×4', 'classic', 'buildGoblinCaves', 4],
  ['goblin_caves_5x5', '哥布林洞穴 · 5×5', 'classic', 'buildGoblinCaves', 5],
  ['huangquan_ferry', '黄泉渡', 'youming', 'buildHuangquan'],
  ['yanluo_hall', '阎罗殿', 'youming', 'buildYanluo'],
].map(([id, name, theme, builder, size]) => ({id, name, theme, builder, size}));

export function buildMap(lib, gfx, map) {
  return lib[map.builder](gfx, map.size || {seed: 20261111});
}

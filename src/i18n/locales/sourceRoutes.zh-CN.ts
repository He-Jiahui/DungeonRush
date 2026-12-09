// The three names are the landmarks used by the source maps, in walking order.
const routes: Record<string, readonly [string, string, string, string]> = {
  'gw.courtyard': ['演武庭院', '演武道', '木桩场', '剑术考核'],
  'gw.outpost': ['荒原哨站', '沼径', '主楼密室', '南门烽火'],
  'gw.sunken_bell_mine': ['沉钟矿井', '钟口工棚', '盲泵房', '双炉烟道'],
  'gw.goblin_caves': ['哥布林洞穴 · 2×2', '演武道', '洞穴墓室 · 信物箱', '哥布林矿场 · 传送门'],
  'gw.goblin_caves_3x3': ['哥布林洞穴 · 3×3', '演武道', '鼹鼠隧道 · 信物箱', '哥布林矿场 · 传送门'],
  'gw.goblin_caves_4x4': ['哥布林洞穴 · 4×4', '演武道', '蜘蛛洞 · 信物箱', '哥布林迷宫 A · 传送门'],
  'gw.goblin_caves_5x5': ['哥布林洞穴 · 5×5', '演武道', '洞窟湖 A · 信物箱', '洞穴隧道 · 传送门'],
  'gw.huangquan_ferry': ['黄泉渡', '引魂坡', '往生殿正殿', '古道归魂阵'],
  'gw.yanluo_hall': ['阎罗殿', '神道', '阎罗殿公案', '西角门归魂阵'],
  'scene.stonehenge-solstice': ['夏至巨石阵', '巨石大道', '踵石', '石圈祭坛'],
  'scene.lanterntown': ['灯镇', '南门灯街', '喷泉广场', '露台纪念碑'],
  'scene.golden-line': ['金线铁路', '麦田道口', '轨旁信号牌', '金线终站'],
  'scene.unsung-vale': ['无名山谷', '黎明露台', '南侧拱廊', '山谷观景台'],
  'scene.night-watch': ['月下巡夜', '月下营地', '落叶巡径', '月影岗哨'],
  'scene.rune-court': ['符文术庭', '石庭入口', '符文靶列', '封印祭台'],
  'scene.bending-yard': ['元素试炼场', '试炼起点', '元素训练场', '驭术终试'],
  'scene.ritual-circle': ['烛光祭仪场', '烛道入口', '符阵圆心', '祭仪之门'],
};

export const sourceRouteChinese: Record<string, string> = {};
for (const [id, [name, entry, relic, exit]] of Object.entries(routes)) {
  sourceRouteChinese[`dungeon:${id}.name`] = name;
  sourceRouteChinese[`dungeon:${id}.blurb`] = [entry, relic, exit].join(' → ');
  sourceRouteChinese[`room:${id}/entry.name`] = entry;
  sourceRouteChinese[`room:${id}/relic.name`] = relic;
  sourceRouteChinese[`room:${id}/exit.name`] = exit;
}

import type {Vec2} from '../../core/types';

// Surveyed fighting ground between the working landmark and the guardian.
export const sourceMusters: Record<string, {pos:Vec2; name:string; chinese:string}> = {
  'gw.courtyard': {pos:{x:32.5,z:44.5}, name:'Shield Gallery', chinese:'盾阵侧廊'},
  'gw.outpost': {pos:{x:52.5,z:81.5}, name:'Southern Approach', chinese:'南门防线'},
  'gw.sunken_bell_mine': {pos:{x:41.5,z:29.5}, name:'Haulage Junction', chinese:'运矿岔道'},
  'gw.huangquan_ferry': {pos:{x:43.5,z:93.5}, name:'Toll Road', chinese:'渡税旧道'},
  'gw.yanluo_hall': {pos:{x:28.5,z:44.5}, name:'Bailiffs’ Muster', chinese:'鬼差集结地'},
  'scene.stonehenge-solstice': {pos:{x:126.5,z:88.5}, name:'Processional Ground', chinese:'仪仗空地'},
  'scene.lanterntown': {pos:{x:62.5,z:23.5}, name:'East Lamp Street', chinese:'东侧灯街'},
  'scene.golden-line': {pos:{x:24.5,z:89.5}, name:'Brake Siding', chinese:'制动侧线'},
  'scene.unsung-vale': {pos:{x:19.5,z:38.5}, name:'Echo Hollow', chinese:'回声洼地'},
  'scene.night-watch': {pos:{x:23.5,z:36.5}, name:'Western Picket', chinese:'西侧警戒线'},
  'scene.rune-court': {pos:{x:50.5,z:23.5}, name:'Inscription Court', chinese:'刻印庭'},
  'scene.bending-yard': {pos:{x:13.5,z:28.5}, name:'Disciples’ Ring', chinese:'门徒擂台'},
  'scene.ritual-circle': {pos:{x:11.5,z:24.5}, name:'Procession of Wax', chinese:'烛祭行廊'},
};

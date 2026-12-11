export type FixtureKind = 'slagValve' | 'choirBell' | 'herdBeacon' | 'streetLamp' | 'signalFire' |
  'intakeGate' | 'drainPump' | 'mooringWinch' | 'sunStone' | 'altarStone' | 'fountainLamp' |
  'signalLock' | 'switchLever' | 'echoDais' | 'focusRune' | 'earthSeal' | 'windSeal' | 'ritualCandle';
export interface FixtureSite {
  kind: FixtureKind;
  pos: {x:number;z:number};
  /** Radians about +Y. Local +Z is the accessible side of the mechanism. */
  yaw?: number;
}
const site=(kind:FixtureKind,x:number,z:number,yaw=0):FixtureSite=>({kind,pos:{x,z},yaw});

/** World coordinates shared by the encounter director, UI, and scene. Array order is operation order. */
import {bindTable} from '../objects/gameplayData';
const defaultSites: Readonly<Record<string,readonly FixtureSite[]>> = {
  'dg.emberfall':[site('slagValve',28,58.5,Math.PI)],
  'dg.reliquary':[site('choirBell',28,13,0),site('choirBell',46,13,0)],
  'dg.moonwake':[],
  'dg.steppe':[site('herdBeacon',50,68,Math.PI)],
  'dg.tallowgate':[site('streetLamp',96,46,Math.PI),site('streetLamp',108,62,-Math.PI/2)],
  'dg.crags':[],
  'gw.courtyard':[],
  // Source keep's south-wall brazier (-11,-14.3), and the mine cistern (14,-16) → blind pump (36,-20).
  'gw.outpost':[site('signalFire',44.5,38.5,-Math.PI/2)],
  'gw.sunken_bell_mine':[site('intakeGate',67.5,37.5,0),site('drainPump',88.5,32.5,Math.PI/2)],
  // Pier extends between source X -34.1..-31.9, Z 4.6..15.2. The ferry is moored at (-30.75,7.4).
  'gw.huangquan_ferry':[site('mooringWinch',20.5,67.5,-Math.PI/2)],
  'gw.yanluo_hall':[],
  // Foot of the Heel Stone and the walkable face of the inner altar.
  'scene.stonehenge-solstice':[site('sunStone',161.5,55.5,Math.PI),site('altarStone',102.5,114.5,Math.PI)],
  // Fountain at (-1,0) in the town's east/north survey; place the lamp along the facing court.
  'scene.lanterntown':[site('fountainLamp',37.5,23.5,-Math.PI/2)],
  'scene.golden-line':[site('signalLock',26.5,62.5,0),site('switchLever',32.5,70.5,Math.PI)],
  'scene.unsung-vale':[site('echoDais',13.5,14.5,0)],
  'scene.night-watch':[],
  'scene.rune-court':[site('focusRune',41,41,0)],
  'scene.bending-yard':[site('earthSeal',37,38,0),site('windSeal',46,33,Math.PI)],
  'scene.ritual-circle':[site('ritualCandle',35.9,33.2,0)],
};

export const fixtureSites=bindTable('fixture',defaultSites);

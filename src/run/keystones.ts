import {bindTable} from '../objects/gameplayData';
/** Each route teaches an action during trash and asks the party to answer a related boss cast. */
type Task = 'defend' | 'sequence' | 'breach' | 'priority';
type Move = 'ring' | 'charge' | 'shot' | 'mark' | 'pool' | 'drain' | 'hook' | 'sweep';
type Text = readonly [english: string, chinese: string];
export interface Keystone {
  task: Task;
  job: Text;
  lead: string;
  escort: string;
  swarm: string;
  elite: string;
  base: string;
  boss: Text;
  attack: Text;
  /** The founding routes add one positional cast to their native boss. Source guardians author full kits. */
  move?: Move;
  follow?: Move;
}
function route(task:Task, job:Text, roster:readonly [string,string,string,string], base:string,
  boss:Text, attack:Text, move:Move, follow:Move):Keystone {
  const [lead,escort,swarm,elite]=roster;
  return {task,job,lead,escort,swarm,elite,base,boss,attack,move,follow};
}
export const guardianId = (dungeon:string) => 'boss.keystone.' + dungeon.split('.')[1];
/** Source-map creatures wear a body the scene already dresses. ai/sourceRoster authors their names and kits. */
export const sourceBodies:Record<string,string> = {};
type Cast = readonly [lead:[name:string,body:string], escort:[string,string], swarm:[string,string], elite:[string,string]];
function sourceRoute(dungeon:string, task:Task, job:Text, cast:Cast, base:string, boss:Text, title:Text):Keystone {
  const [lead,escort,swarm,elite]=cast.map(([name,body])=>{
    const id=`mob.src.${dungeon.split('.')[1]}.${name}`;
    sourceBodies[id]=body;
    return id;
  });
  return {task,job,lead,escort,swarm,elite,base,boss,attack:title};
}
const routes = {
  'dg.emberfall':route('breach',['Open the slag relief valve before the fire crew falls.','开启泄渣阀，再清掉炉前火工。'],
    ['mob.ember.acolyte','mob.ember.thrall','mob.ember.bomber','mob.ember.crusher'],'boss.vharn',['Vharn the Unquenched','不熄者瓦恩'],['Slag Backwash','炉渣返涌'],'pool','ring'),
  'dg.reliquary':route('sequence',['Silence the two choir bells in order, then clear the nave.','依次封住两口唱诗钟，再清理中殿。'],
    ['mob.tide.chanter','mob.tide.spitter','mob.tide.leech','mob.tide.sentinel'],'boss.ysolde',['Ysolde of the Still Water','静水的伊索尔德'],['Drowning Refrain','沉水叠唱'],'drain','shot'),
  'dg.moonwake':route('priority',['Break the cantor before the remaining moon guard.','优先击败领唱者，再消灭月卫。'],
    ['mob.moon.cantor','mob.moon.vigilant','mob.moon.stalker','mob.moon.templar'],'boss.eclipsed',['Saint Ilvane the Eclipsed','蚀月圣徒伊尔凡'],['Eclipse Meridian','月蚀子午线'],'shot','mark'),
  'dg.steppe':route('defend',['Stand at the herd beacon to signal the outriders, then clear the grass.','站在牧道信标旁完成示警，再击退骑兵。'],
    ['mob.steppe.cindershod.bowrider','mob.steppe.ringbreaker.reaver','mob.steppe.herd.jackal','mob.steppe.cindershod.outrider'],'boss.unbridled',['Orrun the Unbridled','脱缰者奥伦'],['Stampede Lane','踏阵奔袭'],'charge','sweep'),
  'dg.tallowgate':route('sequence',['Ignite the two street lamps in order and drive off the snuffers.','按顺序点亮两盏街灯，肃清灭灯人。'],
    ['mob.town.wickless.snuffer','mob.town.wickless.footpad','mob.town.wickless.cutpurse','mob.town.wickless.bruiser'],'boss.burgrave',['Burgrave Anselm Vasse','关城伯爵'],['Black Lantern Writ','黑灯追缉令'],'mark','hook'),
  'dg.crags':route('priority',['Defeat the gustcaller first so the flock cannot screen its casting.','先击败唤风者，再清理替它掩护的山崖群怪。'],
    ['mob.crag.elemental.gustcaller','mob.crag.wildlife.ram','mob.crag.wildlife.shrike','mob.crag.scarpkin.roostguard'],'boss.halflit',['The Half-Lit','半明者'],['Scales of Dusk','暮色天平'],'ring','drain'),
  'gw.courtyard':sourceRoute('gw.courtyard','priority',['Defeat the drill captain before the shield line, then challenge the marshal.','先击倒演武队长，再破盾阵，到试剑台挑战教头。'],
    [['drillcaptain','mob.town.watch.linkboy'],['shieldpupil','mob.town.watch.liveryman'],['novice','mob.moon.stalker'],['weaponsmaster','mob.town.watch.bailiff']],
    'boss.burgrave',['Marshal Aster','试剑教头·砺锋'],['Hundred-Form Trial','百式试炼']),
  'gw.outpost':sourceRoute('gw.outpost','breach',['Disable the keep signal fire before the patrol dies. Clear the watch to open the south gate.','趁巡逻队尚在时破坏主楼烽火，再清掉守军开启南门。'],
    [['signalman','mob.steppe.ringbreaker.frontcaller'],['crossbowman','mob.town.watch.boltman'],['firebrand','mob.steppe.ringbreaker.torchrunner'],['warden','mob.town.watch.bailiff']],
    'boss.vharn',['Ashwatch Commander','灰哨指挥官'],['Signal Pyre','烽燧焚城']),
  'gw.sunken_bell_mine':sourceRoute('gw.sunken_bell_mine','sequence',['Open the intake, then start the drainage pump. Clear the miners before entering the flue.','先开进水闸，再启动排水泵。清掉井工后进入双炉烟道。'],
    [['foreman','mob.ember.acolyte'],['digger','mob.tide.husk'],['blastcap','mob.ember.bomber'],['bellhauler','mob.ember.crusher']],
    'boss.dross',['The Bellfounder','沉钟铸工'],['Drowned Peal','沉钟回响']),
  'gw.huangquan_ferry':sourceRoute('gw.huangquan_ferry','defend',['Guard the mooring winch while the crew tightens the ferry line. Defeat the ferrymen before crossing.','守住忘川渡口的系船绞盘，收紧渡舟缆绳，再击败拦路的渡卒。'],
    [['tollkeeper','mob.crag.bloodless.cupbearer'],['ferryman','mob.tide.husk'],['soullantern','mob.tide.wisp'],['bridgeguard','mob.crag.interred.penitent']],
    'boss.ysolde',['Keeper of the Last Crossing','黄泉摆渡使'],['Tide of Oblivion','忘川倒灌']),
  'gw.yanluo_hall':sourceRoute('gw.yanluo_hall','priority',['Defeat the court chanter first, then the bailiffs, to unseal the west gate.','先击败宣判祭司，再清理鬼差，解除西门封印。'],
    [['chanter','mob.moon.cantor'],['chainbailiff','mob.crag.umbral.lapse'],['ashimp','mob.moon.censer'],['oxhead','mob.crag.weighers.weigher']],
    'boss.eclipsed',['Magistrate of Ash','冥庭判官'],['Final Judgment','终审定罪']),
  'scene.stonehenge-solstice':sourceRoute('scene.stonehenge-solstice','sequence',['Align the sunrise stone, then the altar stone. Defeat their wardens.','先校准日出石，再校准祭坛石，击败守石者。'],
    [['sunseer','mob.crag.elemental.gustcaller'],['zephyr','mob.crag.elemental.gust'],['pebble','mob.crag.elemental.screeling'],['lintel','mob.crag.elemental.tor']],
    'boss.halflit',['Solstice Warden','至日守望者'],['High Noon','日正当空']),
  'scene.lanterntown':sourceRoute('scene.lanterntown','defend',['Hold the fountain lantern alight while the watch fights the snuffers.','站在喷泉灯座旁护住灯火，清掉灭灯帮众。'],
    [['wickcutter','mob.town.wickless.snuffer'],['oilthrower','mob.town.wickless.dartsman'],['pickpocket','mob.town.wickless.cutpurse'],['postbreaker','mob.town.wickless.bruiser']],
    'boss.wickless',['The Lamplighter in Black','黑衣司灯人'],['Lamplight Snuffed','万灯俱灭']),
  'scene.golden-line':sourceRoute('scene.golden-line','sequence',['Release the signal lock, then throw the track switch. Clear the escort before the terminus.','先解开信号锁，再扳动道岔；击退护路队后前往终点。'],
    [['dispatcher','mob.town.watch.boltman'],['trackganger','mob.steppe.ringbreaker.reaver'],['coalrunner','mob.steppe.ringbreaker.torchrunner'],['brakeforeman','mob.town.watch.bailiff']],
    'boss.unbridled',['The Iron Conductor','铁轨列车长'],['Last Train','末班列车']),
  'scene.unsung-vale':sourceRoute('scene.unsung-vale','defend',['Hold the echo dais in the arcade and clear the valley flight.','守住拱廊回声台，再清掉谷中翼群。'],
    [['echosinger','mob.crag.elemental.sprite'],['javelineer','mob.crag.scarpkin.talon'],['swift','mob.crag.wildlife.shrike'],['chorusguard','mob.crag.scarpkin.roostguard']],
    'boss.eclipsed',['Vale Echo','无名谷回声'],['Unsung Chorus','无名合唱']),
  'scene.night-watch':sourceRoute('scene.night-watch','priority',['Kill the patrol caller first, then clear the ambush on the leaf trail.','先击败巡夜传令手，再清掉落叶径上的伏兵。'],
    [['patrolcaller','mob.steppe.ringbreaker.frontcaller'],['tracker','mob.town.wickless.footpad'],['nightbat','mob.crag.vermin.rafterbat'],['moonlancer','mob.steppe.cindershod.outrider']],
    'boss.burgrave',['Captain Nightthorn','夜棘巡猎长'],['Moonless Hunt','无月狩猎']),
  'scene.rune-court':sourceRoute('scene.rune-court','breach',['Break the focus rune under fire and defeat the runesmiths.','在符匠发动攻击时击碎聚焦符，再清掉符阵守军。'],
    [['runesmith','mob.moon.cantor'],['sigilslinger','mob.ember.slinger'],['looseglyph','mob.tide.wisp'],['runeknight','mob.moon.templar']],
    'boss.bellwarden',['Keeper of the Seventh Rune','第七符印守卫'],['Seventh Seal','第七封印']),
  'scene.bending-yard':sourceRoute('scene.bending-yard','sequence',['Attune earth before wind, then defeat the elemental disciples.','依次调和地脉与风脉，再击败驭术门徒。'],
    [['winddisciple','mob.crag.elemental.gustcaller'],['boundgale','mob.crag.elemental.gust'],['pebbleimp','mob.ember.bomber'],['earthshaper','mob.crag.elemental.tor']],
    'boss.dross',['Master of Four Currents','四脉宗师'],['Four Currents Converge','四脉归一']),
  'scene.ritual-circle':sourceRoute('scene.ritual-circle','breach',['Snuff the ritual candle before the choir falls, then break the cult at the circle.','在烛祭使徒倒下前熄灭祭烛，再肃清圆阵。'],
    [['candleapostle','mob.tide.chanter'],['ashbearer','mob.crag.bloodless.cupbearer'],['taperacolyte','mob.moon.censer'],['flagellant','mob.crag.interred.penitent']],
    'boss.abbot',['The Last Candler','末烛主祭'],['Last Light','最后一烛']),
} satisfies Record<string,Keystone>;
export const keystones:Readonly<Record<string,Keystone>> = bindTable('keystone',routes);
type JobKey = `keystone.job.${keyof typeof routes}`;
export const trialMarkId = (boss:string) => boss + '.warrant';
export const isTrialMark = (id?:string) => !!id && id.startsWith('boss.keystone.') && id.endsWith('.warrant');
export const routeSkillId = (dungeon:string) => guardianId(dungeon) + '.signature';
export const isSourceDungeon = (id:string) => id.startsWith('gw.') || id.startsWith('scene.');
export const jobKey = (id:string) => `keystone.job.${id}` as JobKey;
/** The body a rebranded encounter identity wears: a source creature's scene body, or a guardian's base boss. */
export const routeEnemy = (id:string) => sourceBodies[id] ?? (id.startsWith('boss.keystone.')
  ? Object.entries(routes).find(([dungeon])=>guardianId(dungeon)===id)?.[1].base
  : undefined);
export const keystoneEnglish = Object.fromEntries(Object.entries(keystones).map(([id,r])=>[jobKey(id),r.job[0]])) as Record<JobKey,string>;
export const keystoneChinese = Object.fromEntries(Object.entries(keystones).map(([id,r])=>[jobKey(id),r.job[1]]));

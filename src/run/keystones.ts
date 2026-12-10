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
  move: Move;
  follow: Move;
}
function route(task:Task, job:Text, roster:readonly [string,string,string,string], base:string,
  boss:Text, attack:Text, move:Move, follow:Move):Keystone {
  const [lead,escort,swarm,elite]=roster;
  return {task,job,lead,escort,swarm,elite,base,boss,attack,move,follow};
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
  'gw.courtyard':route('priority',['Defeat the drill captain before the shield line, then challenge the marshal.','先击倒演武队长，再破盾阵，到试剑台挑战教头。'],
    ['mob.town.watch.linkboy','mob.town.watch.liveryman','mob.moon.stalker','mob.town.watch.bailiff'],'boss.burgrave',['Marshal Aster','试剑教头·砺锋'],['Reversing Sweep','回身横扫'],'sweep','charge'),
  'gw.outpost':route('breach',['Disable the keep signal fire before the patrol dies. Clear the watch to open the south gate.','趁巡逻队尚在时破坏主楼烽火，再清掉守军开启南门。'],
    ['mob.steppe.ringbreaker.frontcaller','mob.town.watch.boltman','mob.steppe.ringbreaker.torchrunner','mob.town.watch.bailiff'],'boss.vharn',['Ashwatch Commander','灰哨指挥官'],['Beacon Barrage','烽台点射'],'shot','mark'),
  'gw.sunken_bell_mine':route('sequence',['Open the intake, then start the drainage pump. Clear the miners before entering the flue.','先开进水闸，再启动排水泵。清掉井工后进入双炉烟道。'],
    ['mob.ember.acolyte','mob.tide.husk','mob.ember.bomber','mob.ember.crusher'],'boss.dross',['The Bellfounder','沉钟铸工'],['Boiler Rupture','锅炉爆裂'],'ring','pool'),
  'gw.huangquan_ferry':route('defend',['Guard the mooring winch while the crew tightens the ferry line. Defeat the ferrymen before crossing.','守住忘川渡口的系船绞盘，收紧渡舟缆绳，再击败拦路的渡卒。'],
    ['mob.crag.bloodless.cupbearer','mob.tide.husk','mob.tide.wisp','mob.crag.interred.penitent'],'boss.ysolde',['Keeper of the Last Crossing','黄泉摆渡使'],['Soul Toll','渡魂索命'],'drain','ring'),
  'gw.yanluo_hall':route('priority',['Defeat the court chanter first, then the bailiffs, to unseal the west gate.','先击败宣判祭司，再清理鬼差，解除西门封印。'],
    ['mob.moon.cantor','mob.crag.umbral.lapse','mob.moon.censer','mob.crag.weighers.weigher'],'boss.eclipsed',['Magistrate of Ash','冥庭判官'],['Sentence of Ash','落印判罪'],'mark','sweep'),
  'scene.stonehenge-solstice':route('sequence',['Align the sunrise stone, then the altar stone. Defeat their wardens.','先校准日出石，再校准祭坛石，击败守石者。'],
    ['mob.crag.elemental.gustcaller','mob.crag.elemental.gust','mob.crag.elemental.screeling','mob.crag.elemental.tor'],'boss.halflit',['Solstice Warden','至日守望者'],['Sunwheel','日轮扩散'],'ring','shot'),
  'scene.lanterntown':route('defend',['Hold the fountain lantern alight while the watch fights the snuffers.','站在喷泉灯座旁护住灯火，清掉灭灯帮众。'],
    ['mob.town.wickless.snuffer','mob.town.wickless.dartsman','mob.town.wickless.cutpurse','mob.town.wickless.bruiser'],'boss.wickless',['The Lamplighter in Black','黑衣司灯人'],['Pitch Spill','泼油引火'],'pool','hook'),
  'scene.golden-line':route('sequence',['Release the signal lock, then throw the track switch. Clear the escort before the terminus.','先解开信号锁，再扳动道岔；击退护路队后前往终点。'],
    ['mob.town.watch.boltman','mob.steppe.ringbreaker.reaver','mob.steppe.ringbreaker.torchrunner','mob.town.watch.bailiff'],'boss.unbridled',['The Iron Conductor','铁轨列车长'],['Express Run','贯轨冲锋'],'charge','shot'),
  'scene.unsung-vale':route('defend',['Hold the echo dais in the arcade and clear the valley flight.','守住拱廊回声台，再清掉谷中翼群。'],
    ['mob.crag.elemental.sprite','mob.crag.scarpkin.talon','mob.crag.wildlife.shrike','mob.crag.scarpkin.roostguard'],'boss.eclipsed',['Vale Echo','无名谷回声'],['Resonance Lance','共鸣穿刺'],'shot','ring'),
  'scene.night-watch':route('priority',['Kill the patrol caller first, then clear the ambush on the leaf trail.','先击败巡夜传令手，再清掉落叶径上的伏兵。'],
    ['mob.steppe.ringbreaker.frontcaller','mob.town.wickless.footpad','mob.crag.vermin.rafterbat','mob.steppe.cindershod.outrider'],'boss.burgrave',['Captain Nightthorn','夜棘巡猎长'],['Moonhook','月钩拖拽'],'hook','mark'),
  'scene.rune-court':route('breach',['Break the focus rune under fire and defeat the runesmiths.','在符匠发动攻击时击碎聚焦符，再清掉符阵守军。'],
    ['mob.moon.cantor','mob.ember.slinger','mob.tide.wisp','mob.moon.templar'],'boss.bellwarden',['Keeper of the Seventh Rune','第七符印守卫'],['Runic Reversal','符印逆流'],'drain','shot'),
  'scene.bending-yard':route('sequence',['Attune earth before wind, then defeat the elemental disciples.','依次调和地脉与风脉，再击败驭术门徒。'],
    ['mob.crag.elemental.gustcaller','mob.crag.elemental.gust','mob.ember.bomber','mob.crag.elemental.tor'],'boss.dross',['Master of Four Currents','四脉宗师'],['Fault Line','断层突进'],'charge','pool'),
  'scene.ritual-circle':route('breach',['Snuff the ritual candle before the choir falls, then break the cult at the circle.','在烛祭使徒倒下前熄灭祭烛，再肃清圆阵。'],
    ['mob.tide.chanter','mob.crag.bloodless.cupbearer','mob.moon.censer','mob.crag.interred.penitent'],'boss.abbot',['The Last Candler','末烛主祭'],['Wickfall','烛火点名'],'mark','drain'),
} satisfies Record<string,Keystone>;
export const keystones:Readonly<Record<string,Keystone>> = routes;
type JobKey = `keystone.job.${keyof typeof routes}`;
export const guardianId = (dungeon:string) => 'boss.keystone.' + dungeon.split('.')[1];
export const routeSkillId = (dungeon:string) => guardianId(dungeon) + '.signature';
export const isSourceDungeon = (id:string) => id.startsWith('gw.') || id.startsWith('scene.');
export const jobKey = (id:string) => `keystone.job.${id}` as JobKey;
export const routeEnemy = (bossId:string) => bossId.startsWith('boss.keystone.')
  ? Object.entries(routes).find(([id])=>guardianId(id)===bossId)?.[1].base
  : undefined;
export const keystoneEnglish = Object.fromEntries(Object.entries(keystones).map(([id,r])=>[jobKey(id),r.job[0]])) as Record<JobKey,string>;
export const keystoneChinese = Object.fromEntries(Object.entries(keystones).map(([id,r])=>[jobKey(id),r.job[1]]));

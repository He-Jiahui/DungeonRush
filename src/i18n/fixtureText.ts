import type { FixtureKind } from '../run/fixtureSites';

// Name on the waypoint, action in the tracker, then the result the team sees on completion.
type Words = readonly [name: string, action: string, done: string];
const words = {
  slagValve: [['Slag relief valve','Open the slag relief valve','Slag relief valve open'],['泄渣阀','转动泄渣阀手轮','泄渣阀已开启']],
  choirBell: [['Choir bell','Muffle the choir bell','Choir bell silenced'],['唱诗钟','止住唱诗钟的钟舌','唱诗钟已止鸣']],
  herdBeacon: [['Herd beacon','Stay at the herd beacon to signal the outriders','Signal raised at the herd beacon'],['牧道信标','守在牧道信标旁，向骑兵示警','牧道信号已升起']],
  streetLamp: [['Street lamp','Light the street lamp','Street lamp lit'],['街灯','点亮街灯','街灯已点亮']],
  signalFire: [['Watch beacon','Smother the watch fire','Watch beacon extinguished'],['烽火台','熄灭哨站烽火','哨站烽火已熄灭']],
  intakeGate: [['Intake gate','Open the intake gate','Intake gate open'],['进水闸','转动手轮，开启进水闸','进水闸已开启']],
  drainPump: [['Drainage pump','Start the drainage pump','Drainage pump running'],['排水泵','启动排水泵','排水泵已运转']],
  mooringWinch: [['Mooring winch','Guard the winch while it takes up the mooring line','Ferry secured to the landing'],['系船绞盘','守住绞盘，收紧系船缆绳','渡舟已系牢']],
  sunStone: [['Sunrise stone','Align the sunrise stone with the dawn sight','Sunrise stone aligned'],['日出石','校准日出石的日照标记','日出石已对准']],
  altarStone: [['Altar stone','Align the altar stone','Altar stone aligned'],['祭坛石','对准祭坛石的刻度','祭坛石已对准']],
  fountainLamp: [['Fountain lantern','Guard the fountain lantern until its flame holds','Fountain lantern burning steadily'],['喷泉灯座','守在喷泉灯座旁，护住灯火','喷泉灯火已稳住']],
  signalLock: [['Signal lock','Release the signal lock','Signal lock released'],['信号锁','解除信号锁','信号锁已解除']],
  switchLever: [['Siding switch','Throw the siding switch lever','Siding switch thrown'],['侧线道岔','扳动侧线道岔手柄','侧线道岔已扳动']],
  echoDais: [['Echo dais','Hold the dais until the resonators ring together','Resonators in tune'],['回声台','守住回声台，直至共鸣器合鸣','回声台已合鸣']],
  focusRune: [['Focus rune','Break the focus rune','Focus rune shattered'],['聚焦符','击碎聚焦符','聚焦符已碎裂']],
  earthSeal: [['Earth seal','Attune the earth seal','Earth seal attuned'],['地脉印','调和地脉印','地脉印已调和']],
  windSeal: [['Wind seal','Attune the wind seal','Wind seal attuned'],['风脉印','调和风脉印','风脉印已调和']],
  ritualCandle: [['Ritual candle','Snuff the ritual candle','Ritual candle extinguished'],['主祭烛','熄灭主祭烛','主祭烛已熄灭']],
} satisfies Record<FixtureKind, [Words, Words]>;

type FixtureKey = `fixture.${'name'|'action'|'done'}.${FixtureKind}`;
function catalog(locale: 0|1) {
  const entries = Object.entries(words).flatMap(([kind, pair]) => {
    const [name, action, done] = pair[locale];
    return [[`fixture.name.${kind}`, name], [`fixture.action.${kind}`, action], [`fixture.done.${kind}`, done]];
  });
  return Object.fromEntries(entries) as Record<FixtureKey, string>;
}

export const fixtureEnglish = catalog(0);
export const fixtureChinese = catalog(1);

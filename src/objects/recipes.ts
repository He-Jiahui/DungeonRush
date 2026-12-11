import type { EffectDef, School, Shape } from '../core/types';
import {volumeLayer} from '../core/hitVolume';
export const effectNames = {
  hitVolume:'命中判定体',status:'施加状态',
  lightningChain:'闪电链',mendingChain:'治疗链',mendingWave:'治疗波',lightWave:'光波',
  damage: '伤害',
  heal: '治疗',
  projectile: '发射物',
  scatter: '陨石雨 / 多点预警',
  zone: '持续区域 / 毒池',
  dash: '施法者位移',
  displace: '目标位移',
  interrupt: '打断',
  camera: '战斗镜头',
  summon: '召唤单位',
};
export const selectionNames = {
  target: '当前目标',
  self: '自身',
  ground: '指定地面',
  mouse: '鼠标落点',
  nearest: '最近敌人',
  casting: '正在施法的敌人',
};
export function shape(kind: string): Shape {
  return kind === 'cone'
    ? { kind, range: 3, arcDeg: 90 }
    : kind === 'line'
      ? { kind, length: 5, width: 1 }
      : kind === 'circle'
        ? { kind, radius: 2, at: 'aim' }
        : kind === 'ring'
          ? { kind, inner: 1, outer: 3, at: 'aim' }
          : { kind: 'target' };
}
export function recipe(k: string): EffectDef | undefined {
  const hit: EffectDef = { type: 'damage', shape: { kind: 'target' }, amount: { power: 1 }, school: 'fire' };
  const poison: EffectDef = {
    type: 'zone',
    at: 'aim',
    shape: shape('circle'),
    delay: 0,
    duration: 4,
    interval: 1,
    visual: 'poison',
    onTick: [{ ...hit, school: 'nature', amount: { power: 0.2 } }],
  };
  switch (k) {
    case 'lightningChain': case 'mendingChain':{const heals=k==='mendingChain';return {type:'chain',anchor:'previous',includeFirst:true,count:4,range:6,hopTime:heals?.18:.10,falloff:heals?.82:.9,candidates:heals?'allies':'enemies',style:heals?'mend':'lightning',effects:[heals?{type:'heal',shape:{kind:'target'},amount:{power:1}}:{type:'damage',school:'storm',shape:{kind:'target'},amount:{power:1}}]};}
    case 'mendingWave':case 'lightWave':{const heals=k==='mendingWave';return {type:'pulseWave',at:'self',radius:8,speed:12,affects:heals?'allies':'enemies',style:heals?'mend':'radiance',effects:[heals?{type:'heal',shape:{kind:'target'},amount:{power:.7}}:{type:'damage',school:'holy',shape:{kind:'target'},amount:{power:.7}}]};}
    case 'scatter':
      return {
        type: 'scatter',
        selectAt: { mode: 'mouse', range: 15, sample: 'start', center: 'point' },
        radius: 4,
        count: 5,
        perWave: 1,
        interval: 0.2,
        spacing: 1,
        afterCast: true,
        followWarning: false,
        lockBefore: 0.25,
        impactFx: 'burst',
        delay: 0.15,
        shape: { kind: 'circle', radius: 1.2 },
        visual: 'fire_pool',
        onHit: [hit],
      };
    case 'zone':
      return poison;
    case 'hitVolume':return {type:'hitVolume',duration:0,anchor:'caster',follow:true,splitDamage:false,affects:'enemies',layers:[volumeLayer()],onHit:[{type:'damage',shape:{kind:'target'},amount:{power:1}}]};
    case 'status':return {type:'status',shape:{kind:'target'},status:'st.sundered'};
    case 'summon':
      return {
        type: 'summon',
        enemyId: 'mob.ember.crusher',
        count: 1,
        at: 'aim',
        radius: 1,
        team: 'caster',
        lifetime: 8,
      };
    case 'dash':
      return { type: 'dash', direction: 'toTarget', distance: 3, duration: 0.2 };
    case 'displace':
      return { type: 'displace', shape: shape('target'), mode: 'push', distance: 2 };
    case 'interrupt':
      return {
        type: 'interrupt',
        shape: shape('target'),
        lockout: 1,
        selectAt: { mode: 'casting', sample: 'each', range: 12, center: 'point' },
      };
    case 'camera':
      return { type: 'camera', shake: 0.1, zoom: -4, offset: [0, 0.1, 0], focus: false, duration: 0.4 };
  }
}
export const schools: School[] = ['physical', 'fire', 'frost', 'storm', 'shadow', 'holy', 'nature', 'arcane'];

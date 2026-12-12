import { checkCurve, sampleCurve, type CurveKey } from '../objects/curve';
import type { AxisClip } from './axis';

export const channelNames = {
  gain: '强度', scale: '大小', yaw: '朝向', x: '偏移 X', y: '偏移 Y', z: '偏移 Z',
  red: '红色', green: '绿色', blue: '蓝色', opacity: '透明度', pitch: '俯仰', roll: '翻滚',
};
export type Channel = keyof typeof channelNames;
export type ClipCurves = Partial<Record<Channel,CurveKey[]>>;

export function channelDefault(c: AxisClip, key: Channel): number {
  if (key === 'x' || key === 'y' || key === 'z') return c.offset['xyz'.indexOf(key)];
  return c[key] ?? (key === 'pitch' || key === 'roll' ? 0 : 1);
}

export function sampleChannel(c: AxisClip, key: Channel, seconds: number) {
  const keys = c.curves?.[key];
  return keys ? sampleCurve(keys, seconds) : channelDefault(c,key);
}

/** A repeat restarts the same automation, measured in seconds relative to the instance. */
export function localTime(clip: AxisClip, elapsed: number) {
  const gap = clip.interval ?? clip.duration;
  const cycle = gap <= 0 ? 0 : Math.min((clip.count ?? 1)-1, Math.floor(Math.max(0,elapsed+1e-9)/gap));
  return Math.min(clip.duration, Math.max(0, elapsed - cycle * gap));
}
export function setKey(keys: CurveKey[], x: number, y: number) {
  const point = keys.find(k => Math.abs(x-k.x) < 1e-6);
  if (point) point.y = y;
  else {
    if (keys.length >= 512) throw Error('单条包络最多可编辑 512 个关键帧');
    keys.push({x,y,mode:'linear'});
    keys.sort((a,b) => a.x-b.x);
  }
}

export function recordKey(c: AxisClip, channel: Channel, time: number, value: number) {
  const keys = (c.curves ??= {})[channel] ??= [];
  if (!keys.length && time > 1e-6) setKey(keys,0,channelDefault(c,channel));
  setKey(keys,time,value);
}

export function checkAutomation(c: AxisClip) {
  for (const [key, keys] of Object.entries(c.curves ?? {})) {
    if (c.kind !== 'fx' || !Object.hasOwn(channelNames,key)) throw Error('未知包络参数 ' + key);
    checkCurve(keys);
    if (keys[0].x < 0) throw Error('关键帧时间不能为负');
  }
  for (const key of ['red','green','blue','opacity','pitch','roll'] as const)
    if (c[key] !== undefined && !Number.isFinite(c[key])) throw Error('无效参数 ' + key);
}

/** Stretch key times with a speed change. The slope is measured per second. */
export function retimeKeys(c:Pick<AxisClip,'curves'>,ratio:number){
  if(!c.curves||ratio===1)return;
  for(const keys of Object.values(c.curves))for(const p of keys){
    p.x*=ratio;
    if(p.slope!==undefined)p.slope/=ratio;
  }
}
/** Trimming the head must keep the remaining curve in sync with the sampled frames. */
export function trimKeys(c:Pick<AxisClip,'curves'>,shift:number){
  if(!c.curves||!shift)return;
  for(const keys of Object.values(c.curves)){
    const value=sampleCurve(keys,shift);
    const end=keys.findIndex(k=>k.x>shift);
    const segment=end===-1?keys.at(-1):keys[end-1];
    const next=keys[end];
    let slope=0;
    if(segment&&next&&segment.mode==='smooth'){
      const d=next.x-segment.x,t=(shift-segment.x)/d;
      slope=6*t*(1-t)*(next.y-segment.y)/d+(1-4*t+3*t*t)*(segment.slope??0)+(3*t*t-2*t)*(next.slope??0);
    }
    while(keys.length&&keys[0].x<shift-1e-8)keys.shift();
    for(const p of keys)p.x=Math.max(0,p.x-shift);
    if(segment&&keys[0]?.x!==0)
      keys.unshift({x:0,y:value,mode:segment.mode,...(segment.mode==='smooth'?{slope}:{})});
  }
}

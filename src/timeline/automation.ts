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

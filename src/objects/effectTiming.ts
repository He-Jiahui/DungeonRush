import { retimeKeys, trimKeys } from '../timeline/automation';
import { transformAt, type FxObject } from './catalog';

/** Source bounds are seconds on the current asset, before applying the new playback rate. */
export function retimeEffect(source: FxObject, start: number, end: number, rate: number): FxObject {
  if (![start,end,rate].every(Number.isFinite) || start < 0 || end <= start ||
      end > source.duration + 1e-8 || rate <= 0) throw Error('裁剪范围超出特效时长');
  const fx=structuredClone(source);
  fx.layers=fx.layers.flatMap(layer=>{
    const left=Math.max(start,layer.at),right=Math.min(end,layer.at+layer.duration);
    if(right<=left)return [];
    return [{
      ...layer, at:(left-start)/rate, duration:(right-left)/rate,
      trim:layer.trim+(left-layer.at)*layer.speed, speed:layer.speed*rate,
    }];
  });
  if(!fx.layers.length)throw Error('裁剪范围中没有可播放的特效层');
  fx.duration=(end-start)/rate;
  fx.tail/=rate;
  fx.frames=[
    {...transformAt(fx.frames,start),t:0},
    ...fx.frames.filter(f=>f.t>start&&f.t<end).map(f=>({...f,t:(f.t-start)/rate})),
    {...transformAt(fx.frames,end),t:fx.duration},
  ];
  // Only system envelopes use wall-clock seconds. Particle curves are normalized by lifetime.
  const system={curves:fx.envelopes};
  trimKeys(system,start);
  retimeKeys(system,1/rate);
  return fx;
}

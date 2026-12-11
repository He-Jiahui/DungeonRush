import type { Emitter } from './catalog';

export const emitterModules = {
  emission: { stage: 'spawn', label: '增加发射率', unit: '粒子/秒', initial: 12 },
  burst: { stage: 'spawn', label: '瞬时爆发', unit: '粒子', initial: 16 },
  lift: { stage: 'initialize', label: '初始上升速度', unit: 'm/s', initial: 2 },
  spread: { stage: 'initialize', label: '速度散布', unit: 'm/s', initial: 1 },
  gravity: { stage: 'update', label: '垂直加速度', unit: 'm/s²', initial: -1 },
  size: { stage: 'render', label: '尺寸倍率', unit: '倍', initial: 1.5 },
  opacity: { stage: 'render', label: '透明度倍率', unit: '倍', initial: 0.7 },
} as const;
export type EmitterOperator = { type: keyof typeof emitterModules; value: number; enabled: boolean };
export const stageNames = { spawn: '生成', initialize: '初始化', update: '更新', render: '渲染' };

/** Process a layer instance after parameter and graph bindings, leaving shared assets immutable. */
export function evaluateStack(input: Emitter): Emitter {
  if (!input.stack?.length) return input;
  const e = {
    ...input,
    velocity: [...input.velocity] as Emitter['velocity'],
    envelopes: { ...input.envelopes },
    curve: input.curve.map((k) => ({ ...k })),
  };
  for (const op of input.stack) {
    if (!op.enabled) continue;
    switch (op.type) {
      case 'emission':
        e.rate += op.value;
        break;
      case 'burst':
        e.burst += Math.round(op.value);
        break;
      case 'lift':
        e.velocity[1] += op.value;
        break;
      case 'spread':
        e.spread += op.value;
        break;
      case 'gravity':
        e.gravity += op.value;
        break;
      case 'size':
      case 'opacity': {
        const key = op.type === 'size' ? 'size' : 'alpha';
        const envelope = e.envelopes[key];
        if (envelope)
          e.envelopes[key] = envelope.map((k) => ({
            ...k,
            y: k.y * op.value,
            ...(k.slope !== undefined ? { slope: k.slope * op.value } : {}),
          }));
        else for (const k of e.curve) k[key] *= op.value;
        break;
      }
    }
  }
  return e;
}

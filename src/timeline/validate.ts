import { fxObject } from '../objects/catalog';
import schema from './axis-schema.json';
import { axes, maxFxCount, trackOf, type SkillAxis } from './axis';
import { motionAssets, parts, spells } from './assets';
import {activeProject,type ImportedModel} from '../objects/project';
import {checkCurve} from '../objects/curve';
import { checkAutomation } from './automation';
import {battles,type BattleAsset} from '../objects/battleAssets';
import {hasNativeMotion,type NativeMotionRecord} from './assets';
type Node =
  | string
  | {
      value?: unknown;
      union?: number[];
      all?: number[];
      items?: number;
      tuple?: number[];
      props?: Record<string, number>;
      required?: string[];
    };
const nodes = schema as Node[];
function matches(id: number, v: unknown): boolean {
  const n = nodes[id];
  if (typeof n === 'string') return typeof v === n && (n !== 'number' || Number.isFinite(v));
  if ('value' in n) return v === n.value;
  if (n.union) return n.union.some((i) => matches(i, v));
  if (n.all) return n.all.every((i) => matches(i, v));
  if (n.items !== undefined) return Array.isArray(v) && v.every((x) => matches(n.items!, x));
  if (n.tuple)
    return Array.isArray(v) && v.length === n.tuple.length && n.tuple.every((i, j) => matches(i, v[j]));
  if (!n.props || !v || typeof v !== 'object' || Array.isArray(v)) return false;
  const obj = v as Record<string, unknown>;
  return (
    n.required!.every((k) => Object.hasOwn(obj, k)) &&
    Object.entries(n.props).every(([k, i]) => obj[k] === undefined || matches(i, obj[k]))
  );
}
import { validateMontage } from '../montage/validate';
import {storedSkill,type SkillAsset} from '../montage/projection';
import {hasNativeMotion as nativeMotion} from './assets';

export function validateSkill(asset:SkillAsset,known?:Parameters<typeof validateAxis>[1]){
  const m=storedSkill(asset);
  if(m.version===1)return validateAxis(m,known);
  validateMontage(m,{...known,motion:id=>nativeMotion(id)||!!known?.nativeMotions?.get(id)||
    !!known?.motions?.some(s=>s.id===id)||!!known?.models?.some(model=>model.motions.some(s=>s.id===id))});
}
export function validateAxis(
  raw: unknown,
  others?: import('../montage/validate').MontageAssets & { ids: Set<string>; fx: Set<string>; models?:ImportedModel[]; motions?:import('../objects/motionData').BakedMotion[];battle?:ReadonlyMap<string,BattleAsset>;nativeMotions?:ReadonlyMap<string,NativeMotionRecord> },
): asserts raw is SkillAxis {
  const a = raw as SkillAxis;
  if (!a || (!axes.has(a.id) && !others?.ids.has(a.id)) || a.version !== 1)
    throw Error('技能 ID 或文件版本无效');
  if (!matches(0, a)) {
    const root = nodes[0] as { props: Record<string, number> };
    for (const [k, i] of Object.entries(root.props)) {
      const v = (a as unknown as Record<string, unknown>)[k];
      if (v === undefined || matches(i, v)) continue;
      if (Array.isArray(v)) {
        const arr = nodes[i] as { items?: number };
        if (arr.items !== undefined) {
          const idx = v.findIndex((x) => !matches(arr.items!, x));
          throw Error(`${k} 第 ${idx + 1} 项字段或类型错误`);
        }
      }
      throw Error(`${k} 字段或类型错误`);
    }
    throw Error('缺少必要字段');
  }
  for (const flow of a.flows ?? []) {
    if (
      !flow.name.trim() ||
      !flow.owner.trim() ||
      flow.steps[0] !== a.id ||
      flow.window <= 0 ||
      flow.window > 120 ||
      flow.steps.length > 32 ||
      (flow.phase !== undefined && (!Number.isInteger(flow.phase) || flow.phase < 1))
    )
      throw Error(`连招 ${flow.name} 的起手、阶段或窗口无效`);
    for (const id of flow.steps)
      if (!axes.has(id) && !others?.ids.has(id)) throw Error(`连招 ${flow.name} 找不到技能 ${id}`);
    for(const edge of flow.edges??[])if((edge.from!=='*'&&!flow.steps.includes(edge.from))||!flow.steps.includes(edge.to)||
      edge.start<0||edge.end<=edge.start||edge.end>120||edge.minResource<0||(edge.blend!==undefined&&(edge.blend<0||edge.blend>5)))throw Error(`连招 ${flow.name} 转移节点或窗口无效`);
  }
  if(a.powerEnvelope)checkCurve(a.powerEnvelope);
  if (a.rules && (a.rules.cooldown < 0 || (a.rules.cost ?? 0) < 0 || (a.rules.charges ?? 1) < 1))
    throw Error('技能冷却、消耗或充能无效');
  if (a.sourceGain !== undefined && (a.sourceGain < 0 || a.sourceGain > 1))
    throw Error('原作演出强度须在 0 到 1 之间');
  if (a.windup < 0 || a.recovery < 0 || (a.channel && (a.channel.interval <= 0 || a.channel.duration <= 0)))
    throw Error('前后摇或引导间隔无效');
  if (a.source && !spells.has(a.source.family + '/' + a.source.key)) throw Error('完整法术素材不存在');
  if (
    a.motion &&
    (a.motion.contact < 0 ||
      a.motion.contact >= 1 ||
      [a.motion.link, a.motion.dodge].some((v) => v < 0 || v > a.recovery * 60 + 1e-6) ||
      a.motion.buffer < 0)
  )
    throw Error('连击、闪避或动作接触点超出有效区间');
  const keys = new Set<string>();
  const lanes = new Set<string>();
  for (const t of a.tracks ?? []) {
    if (
      !t.id ||
      lanes.has(t.id) ||
      !t.name.trim() ||
      !['motion', 'fx', 'battle','presentation','timing'].includes(t.kind) ||
      (t.color !== undefined && !/^#[0-9a-f]{6}$/i.test(t.color))
    )
      throw Error(`轨道 ${t.name || t.id} 的标识、名称、类型或颜色无效`);
    lanes.add(t.id);
  }
  for(const w of a.windows??[]) if(w.duration<=0 || w.at+w.duration>a.windup+(a.channel?.duration??0)+a.recovery+1e-6)throw Error('时序窗口超出技能时长');
  for (const v of [...a.events, ...a.clips,...a.windows??[]]) {
    if (!v.key || keys.has(v.key) || v.at < 0) throw Error(`片段 ${v.key} 的标识或时间无效`);
    if (!trackOf(a, v)) throw Error(`片段 ${v.key} 所在轨道不存在或类型不符`);
    keys.add(v.key);
  }
  function effectRules(e: import('../core/types').EffectDef, key: string) {
    if (
      e.type === 'chain' &&
      (!Number.isInteger(e.count) ||
        e.count < 1 ||
        e.count > 64 ||
        e.range <= 0 ||
        (e.hopTime ?? 0) < 0 ||
        (e.falloff ?? 1) < 0 ||
        (e.falloff ?? 1) > 1)
    )
      throw Error(key + ' 连锁参数无效');
    if(e.type==='hitVolume'){
      if(!Number.isFinite(e.duration)||e.duration<0||!e.layers.some(l=>l.operation==='add')||!e.onHit.length)throw Error(key+' 判定体需要叠加层和命中效果');
      for(const l of e.layers)if(![l.x,l.y,l.z,l.yaw,l.radius,l.height,l.width,l.length,l.arc].every(Number.isFinite)||Math.min(l.radius,l.height,l.width,l.length)<=0||l.arc<=0||l.arc>360)throw Error(key+' 判定体尺寸无效');
      if(e.onHit.some(hit=>hit.shape?.kind!=='target'))throw Error(key+' 命中效果须作用于判定体命中的单位');
    }
    if (e.type === 'pulseWave' && (e.speed <= 0 || e.radius <= 0 || e.radius / e.speed > 60))
      throw Error(key + ' 波速或半径无效');
    if (e.selectAt && e.selectAt.range < 0) throw Error(key + ' 选点距离无效');
    if (e.type === 'scatter') {
      if (
        !Number.isInteger(e.count) ||
        e.count < 1 ||
        e.count > 512 ||
        !Number.isInteger(e.perWave) ||
        e.perWave < 1 ||
        Math.min(e.radius, e.delay, e.spacing, e.interval, e.lockBefore ?? 0) < 0
      )
        throw Error(key + ' 落点数量、间隔或范围无效');
      if (
        e.impactFx &&
        !(e.impactFx in parts || spells.has(e.impactFx) || fxObject(e.impactFx) || others?.fx.has(e.impactFx))
      )
        throw Error(key + ' 命中特效不存在');
    }
    if (
      e.type === 'summon' &&
      (!Number.isInteger(e.count) || e.count < 1 || e.count > 512 || (e.lifetime != null && e.lifetime <= 0))
    )
      throw Error(key + ' 召唤数量或寿命无效');
    if (e.type === 'camera' && (e.duration <= 0 || e.shake < 0)) throw Error(key + ' 镜头时长或震动强度无效');
    if (e.type === 'zone' && (e.duration < 0 || (e.interval ?? 1) <= 0 || (e.delay ?? 0) < 0))
      throw Error(key + ' 区域时长或间隔无效');
    if ('shape' in e && e.shape) {
      const s = e.shape;
      if (
        (s.kind === 'ring' && (s.inner < 0 || s.outer <= s.inner)) ||
        (s.kind === 'circle' && s.radius < 0) ||
        (s.kind === 'cone' && (s.arcDeg <= 0 || s.arcDeg > 360 || s.range < 0)) ||
        (s.kind === 'line' && (s.length < 0 || s.width <= 0))
      )
        throw Error(key + ' 判定形状尺寸无效');
    }
    for (const v of Object.values(e)) {
      if (Array.isArray(v))
        for (const child of v) {
          if (child && typeof child === 'object' && 'type' in child) effectRules(child, key);
        }
      else if (v && typeof v === 'object' && 'type' in v)
        effectRules(v as import('../core/types').EffectDef, key);
    }
  }
  if (a.range !== undefined && a.range < 0) throw Error('最大施法距离无效');
  for (const k of a.events) {
    const {holdMs, shake} = k.feedback ?? {};
    if (holdMs !== undefined && (holdMs < 0 || holdMs > 90)) throw Error(`${k.key} 命中停顿须在 0 至 90 毫秒之间`);
    if (shake !== undefined && (shake < 0 || shake > 1.25)) throw Error(`${k.key} 震动倍率须在 0 至 1.25 之间`);
    const source=k.eventAsset&&(others?.battle??battles).get(k.eventAsset.id);
    if(k.eventAsset&&!source)throw Error(`片段 ${k.key} 找不到战斗事件资产 ${k.eventAsset.id}`);
    effectRules(source?.effect??k.effect,k.key);
    const max =
      k.phase === 'windup'
        ? a.windup
        : k.phase === 'recovery'
          ? a.recovery
          : k.phase === 'channel'
            ? (a.channel?.duration ?? 0)
            : k.phase === 'pulse'
              ? 0
              : a.recovery + (a.channel?.duration ?? 0);
    if (k.at > max + 1e-8 || (['channel', 'pulse'].includes(k.phase) && !a.channel))
      throw Error(`${k.key} 超出对应阶段，请延长该阶段或移动关键帧`);
    const e = source?.effect??k.effect;
    if (e.type === 'projectile' && (e.speed <= 0 || e.range <= 0 || e.radius <= 0))
      throw Error(`${k.key} 的弹体速度、射程和半径须大于零`);
  }
  for (const c of a.clips) {
    try { checkAutomation(c); } catch (err) { throw Error(`${a.id} / ${c.track ?? c.kind} / ${c.key} · ${err}`); }
    if (
      c.kind === 'motion'
        ? !hasNativeMotion(c.asset,others?.nativeMotions) && !(others?.models??activeProject.models)?.some(m=>m.motions.some(v=>v.id===c.asset))&&!(others?.motions??activeProject.motions)?.some(m=>m.id===c.asset)
        : !(
            Object.hasOwn(parts, c.asset) ||
            spells.has(c.asset) ||
            fxObject(c.asset) ||
            others?.fx.has(c.asset)
          )
    )
      throw Error(`${c.key} 素材不存在`);
    if (c.duration <= 0 || c.speed <= 0 || c.scale <= 0 || c.trim < 0 || c.blend < 0)
      throw Error(`${c.key} 播放参数无效`);
    if (c.count !== undefined || c.interval !== undefined || c.yawStep !== undefined || c.gain !== undefined) {
      const count = c.count ?? 1;
      if (c.kind !== 'fx' || !Number.isInteger(count) || count < 1 || count > maxFxCount ||
          (c.interval ?? 0) < 0 || (c.gain ?? 1) < 0)
        throw Error(`${c.key} 特效数量须为 1–${maxFxCount} 的整数，间隔和强度不能为负`);
    }
    if (c.kind === 'motion' && !['start', 'release'].includes(c.trigger))
      throw Error(`${c.key} 动作需要绑定起手或释放`);
    if (c.event && !a.events.some((k) => k.key === c.event)) throw Error(`${c.key} 找不到来源事件 ${c.event}`);
  }
}

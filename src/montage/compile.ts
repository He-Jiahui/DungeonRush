import type { AbilityDef, ActionPhase, EffectDef } from '../core/types';
import { ordered, owner, sectionSpan, successor, type Notify, type Section, type SkillMontage } from './model';
import { payload, summarizeMontage } from './summary';
import { montageFromDef } from './upgrade';

export interface Cue extends Omit<Notify, 'payload'> {
  order: number;
  end: number;
  effects: EffectDef[];
  destination: number;
}
export interface Block extends Section {
  index: number;
  span: number;
  successor: number;
  phase?: ActionPhase;
  cues: Cue[];
  covering: Cue[];
  ends: Cue[];
}
export interface Program {
  entry: number;
  blocks: Block[];
  selections: EffectDef[];
  states: Cue[];
  curves: NonNullable<SkillMontage['curves']>;
  blendIn?: number;
  blendOut?: number;
}

function freeze<T>(value: T): T {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) freeze(child);
  }
  return value;
}

/** Snapshot first: the editor may mutate its draft while a cast is still delivering effects. */
export function compileMontage(asset: SkillMontage): Program {
  const m = structuredClone(asset);
  const indexOf = (id: unknown) => m.sections.findIndex(s => s.id === id);
  let phase: ActionPhase | undefined;
  const blocks: Block[] = m.sections.map((s, i) => {
    phase = s.tag ?? phase;
    return { ...s, index: i, span: sectionSpan(m, i), successor: successor(m, i), phase,
      cues: [], covering: [], ends: [] };
  });
  const states: Cue[] = [], selections: EffectDef[] = [];
  for (const [order, n] of ordered(m).entries()) {
    if (n.class === 'Fx') continue;
    const effects = payload(m, n).map(p => p.effect);
    const { payload: unused, ...fields } = n;
    const cue: Cue = { ...fields, order, effects, end: n.at + (n.duration ?? 0), destination: indexOf(n.params?.to) };
    blocks[owner(m, n)].cues.push(cue);
    if (n.duration !== undefined) states.push(cue);
    selections.push(...effects);
  }
  for (const b of blocks) {
    b.covering = states.filter(n => n.at < b.start && n.end > b.start);
    b.ends = states.filter(n => n.end > b.start && n.end <= b.start + b.span + 1e-9)
      .sort((a, b) => a.end - b.end || a.order - b.order);
  }
  return freeze({ blocks, states, selections, entry: m.entry ? indexOf(m.entry) : 0,
    curves: m.curves ?? [], blendIn: m.blendIn, blendOut: m.blendOut });
}

// Definitions are also used as the wire read model. A non-enumerable program keeps closures,
// resolved payloads and section tables out of snapshots, asset exports and structured clones.
const programs = new WeakMap<AbilityDef, Program>();
const sourceOf = new WeakMap<EffectDef[], AbilityDef>();
export function applyMontage(base: AbilityDef, m: SkillMontage): AbilityDef {
  const def = summarizeMontage(base, m);
  return attach(def, compileMontage(m));
}
function attach(def: AbilityDef, program: Program) {
  Object.defineProperty(def, 'montage', { value: program, configurable: true });
  programs.set(def, program);
  sourceOf.set(def.effects, def);
  return def;
}

/** Build resolution clones enumerable data, but the immutable executable can be shared. */
export function bindLoadout(def: AbilityDef, source: AbilityDef) {
  return attach(def, programFor(source));
}

/** Editor lookups keep the registry object's identity across saves and preview edits. */
export function replaceDefinition(target: AbilityDef, source: AbilityDef) {
  const program = programFor(source);
  for (const key of Object.keys(target)) if (!Object.hasOwn(source, key)) Reflect.deleteProperty(target, key);
  return attach(Object.assign(target, source), program);
}

/** A cost-only spread still owns the original program. Proc timing or effect edits need a new one. */
export function programFor(def: AbilityDef): Program {
  const found = programs.get(def);
  if (found) return found;
  const base = sourceOf.get(def.effects);
  const inherited = base && base.castTime === def.castTime && base.recovery === def.recovery &&
    base.channel === def.channel && base.channelEffects === def.channelEffects && base.timedEffects === def.timedEffects &&
    base.moveMult === def.moveMult && base.motion === def.motion && base.tracking === def.tracking &&
    base.interruptible === def.interruptible && base.telegraph === def.telegraph && base.timingWindows === def.timingWindows &&
    base.powerEnvelope === def.powerEnvelope && programs.get(base);
  const program = inherited || compileMontage(montageFromDef(def));
  programs.set(def, program);
  return program;
}

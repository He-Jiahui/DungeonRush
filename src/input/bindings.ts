import type { Settings, SlotKey } from '../core/types';

/** gameplay actions that are not ability slots */
export type UiAction = 'pause' | 'lockTarget' | 'interact' | 'jump';
export type MoveAction = 'forward' | 'back' | 'left' | 'right';
export type Action = SlotKey | UiAction | MoveAction;

/** KeyboardEvent.code → action (physical keys, so WASD stays WASD on AZERTY etc.) */
export const KEY_BINDINGS: Readonly<Record<string, Action>> = {
  KeyW: 'forward',
  KeyS: 'back',
  KeyA: 'left',
  KeyD: 'right',
  ArrowUp: 'forward',
  ArrowDown: 'back',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  KeyQ: 'a1',
  KeyE: 'a2',
  KeyR: 'a3',
  KeyF: 'ult',
  KeyX: 'a4', ShiftLeft:'dodge', Space:'jump', Mouse0:'basic', Mouse2:'heavy',
  Tab: 'lockTarget',
  Escape: 'pause',
  KeyG: 'interact',
  Enter: 'interact',
  NumpadEnter: 'interact',
};

/** MouseEvent.button → slot */
export const MOUSE_BINDINGS: Readonly<Record<number, SlotKey>> = { 0: 'basic', 2: 'heavy' };

/** codes whose browser default must be suppressed while gameplay input is live */
export const PREVENT_DEFAULT = new Set(['Tab', 'Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

/** standard-mapping gamepad button index → action */
export const PAD_BINDINGS: Readonly<Record<number, Action>> = {
  0: 'jump',
  1: 'dodge',
  2: 'a1',
  3: 'a2',
  4: 'a4',
  5: 'a3',
  6: 'heavy',
  7: 'basic',
  8: 'interact',
  9: 'pause',
  10: 'ult',
  11: 'lockTarget',
};
export const PAD_LABELS: Readonly<Record<SlotKey, string>> = { basic: 'RT', heavy: 'LT', a1: 'X', a2: 'Y', a3: 'RB', a4:'LB', ult: 'L3', dodge: 'B' };
export const TRIGGER_THRESHOLD = 0.35;
export const LEFT_DEADZONE = 0.2;
export const RIGHT_DEADZONE = 0.15;
export const RIGHT_CURVE = 1.6;
/** right-stick look speed at full deflection, in mouse-pixel equivalents per second */
export const PAD_LOOK_SPEED = 1100;
/** d-pad zoom speed in wheel notches per second */
export const PAD_ZOOM_RATE = 6;
/** reject single mouse deltas larger than this (some browsers emit a spurious jump when the lock engages) */
export const MAX_MOUSE_DELTA = 400;

/** first key code bound to a slot */
export function codeForSlot(slot: Action,map=KEY_BINDINGS): string | null {
  for (const code of Object.keys(map)) if (map[code] === slot) return code;
  return null;
}

/** readable fallback label for a KeyboardEvent.code */
export function codeLabel(code: string): string {
  if (code === 'ShiftLeft') return 'Shift';
  if (code === 'ShiftRight') return 'R Shift';
  if (/^Mouse[012]$/.test(code)) return ['LMB','MMB','RMB'][Number(code.slice(5))];
  if (code.startsWith('Key') && code.length === 4) return code.slice(3);
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code.startsWith('Numpad')) return 'Num' + code.slice(6);
  if (code.startsWith('Arrow')) return code.slice(5);
  if (code === 'Escape') return 'Esc';
  return code;
}

type BindSettings = Pick<Settings,'bindMode'|'customBinds'>;
export type BindMap = Readonly<Record<string,Action>>;
export type CustomBinds = Partial<Record<Action,string[]>>;
export const ACTIONS = [...new Set(Object.values(KEY_BINDINGS))];
export const MODES = ['classic','numbers','hybrid','custom'] as const;
const validCode = (code:string,action:Action) => /^(Key[A-Z]|Digit[0-9]|Numpad(?:[0-9]|Enter)|Arrow(?:Up|Down|Left|Right)|Shift(?:Left|Right)|Space|Tab|Enter|Backspace|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash|Minus|Equal|Backquote|Mouse1)$/.test(code) || (code==='Escape' && action==='pause') || (/^Mouse[02]$/.test(code) && (action==='basic'||action==='heavy'));
export function toCustom(map:BindMap):CustomBinds {
  const binds:CustomBinds={};for(const [code,action] of Object.entries(map))(binds[action]??=[]).push(code);return binds;
}
export function readBindSettings(raw:{bindMode?:unknown;customBinds?:unknown}):BindSettings {
  const mode=MODES.find(m=>m===raw.bindMode)??'classic';if(mode!=='custom')return {bindMode:mode};
  const data=raw.customBinds;
  if(!data||typeof data!=='object'||Array.isArray(data))return {bindMode:'classic'};
  const seen=new Set<string>(), binds:CustomBinds={};
  for(const act of ACTIONS){
    const codes=Reflect.get(data,act);if(!Array.isArray(codes)||!codes.length||codes.length>3)return {bindMode:'classic'};
    for(const code of codes){if(typeof code!=='string'||seen.has(code)||!validCode(code,act))return {bindMode:'classic'};seen.add(code);}
    binds[act]=[...codes];
  }
  return binds.pause?.includes('Escape')?{bindMode:'custom',customBinds:binds}:{bindMode:'classic'};
}
export function bindingsFor(settings:BindSettings):BindMap {
  const {bindMode,customBinds}=readBindSettings(settings);
  if(customBinds)return Object.fromEntries(Object.entries(customBinds).flatMap(([action,codes])=>codes.map(code=>[code,action as Action])));
  if(bindMode==='classic')return KEY_BINDINGS;
  const map={...KEY_BINDINGS};for(const code of ['KeyQ','KeyE','KeyR','KeyX','KeyF','ShiftLeft'])delete map[code];
  Object.assign(map,{Digit1:'a1',Digit2:'a2',Digit3:'a3'},bindMode==='numbers'?{Digit4:'a4',Digit5:'ult',ShiftLeft:'dodge',ShiftRight:'dodge'}:{KeyQ:'a4',KeyF:'ult',KeyE:'dodge'});return map;
}
/** Replace one key, swapping its previous owner back onto the displaced code. Escape remains permanent. */
export function rebind(binds:CustomBinds,action:Action,code:string,old=binds[action]?.[0]):CustomBinds|null {
  if(!validCode(code,action)||code==='Escape')return null;
  const next:CustomBinds=structuredClone(binds),owner=ACTIONS.find(a=>next[a]?.includes(code));
  if(owner===action)return next;
  const from=next[action]??=[];
  if(old==='Escape')old=undefined;
  const index=old?from.indexOf(old):-1;
  if(owner){if(!old||!validCode(old,owner))return null;next[owner]![next[owner]!.indexOf(code)]=old;}
  if(index<0){if(from.length===3)return null;from.push(code);}else from[index]=code;
  return next;
}

/**
 * Radial deadzone with response curve: inside `dead` the stick reads 0; outside, the magnitude is rescaled from
 * [dead, 1] to [0, 1] and raised to `curve`, keeping direction. Output length never exceeds 1.
 */
export function radialDeadzone(x: number, y: number, dead: number, curve = 1, out: { x: number; y: number } = { x: 0, y: 0 }): { x: number; y: number } {
  const fx = Number.isFinite(x) ? x : 0;
  const fy = Number.isFinite(y) ? y : 0;
  const mag = Math.hypot(fx, fy);
  if (mag <= dead || mag === 0) {
    out.x = 0;
    out.y = 0;
    return out;
  }
  const norm = Math.min(1, (mag - dead) / Math.max(1e-6, 1 - dead));
  const scaled = Math.pow(norm, Math.max(0.1, curve));
  out.x = (fx / mag) * scaled;
  out.y = (fy / mag) * scaled;
  return out;
}

/** wheel delta → notches (+ = away from the player / zoom out) */
export function wheelNotches(deltaY: number, deltaMode: number): number {
  if (!Number.isFinite(deltaY)) return 0;
  if (deltaMode === 1) return deltaY / 3;
  if (deltaMode === 2) return Math.sign(deltaY);
  return deltaY / 100;
}

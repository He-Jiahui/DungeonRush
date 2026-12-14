import type { Settings, SlotKey } from './types';

/** gameplay actions that are not ability slots */
export type UiAction = 'pause' | 'lockTarget' | 'interact' | 'jump' | 'tallyView' | 'tallyMode' | 'tallyPrevious' | 'tallySpan';
export type MoveAction = 'forward' | 'back' | 'left' | 'right' | 'strafeLeft' | 'strafeRight';
export type Action = SlotKey | UiAction | MoveAction;

const TALLY_DEFAULTS = { KeyM: 'tallyView', KeyN: 'tallyMode', KeyB: 'tallySpan', KeyV: 'tallyPrevious' } as const;
const STRAFE_DEFAULTS = { KeyZ: 'strafeLeft', KeyC: 'strafeRight' } as const;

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
  ...STRAFE_DEFAULTS,
  KeyQ: 'a1',
  KeyE: 'a2',
  KeyR: 'a3',
  KeyF: 'ult',
  KeyX: 'a4', ShiftLeft:'dodge', Space:'jump', Mouse0:'basic', Mouse2:'heavy',
  Tab: 'lockTarget',
  Escape: 'pause',
  KeyG: 'interact',
  ...TALLY_DEFAULTS,
  Enter: 'interact',
  NumpadEnter: 'interact',
};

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
  // Accept the two earlier layouts: before Tally, or before Previous got its own key.
  const added = Object.entries(TALLY_DEFAULTS);
  const missing: [string, Action][] = added.filter(([, action]) => !Object.hasOwn(data, action));
  if (missing.length !== added.length && missing.length && !(missing.length === 1 && missing[0][1] === 'tallyPrevious'))
    return {bindMode:'classic'};
  for (const entry of Object.entries(STRAFE_DEFAULTS)) {
    if (!Object.hasOwn(data, entry[1])) missing.push(entry);
  }
  for(const act of ACTIONS){
    if (missing.some(([, action]) => action === act)) continue;
    const codes=Reflect.get(data,act);if(!Array.isArray(codes)||!codes.length||codes.length>3)return {bindMode:'classic'};
    for(const code of codes){if(typeof code!=='string'||seen.has(code)||!validCode(code,act))return {bindMode:'classic'};seen.add(code);}
    binds[act]=[...codes];
  }
  if (!binds.pause?.includes('Escape')) return {bindMode:'classic'};
  if (missing.length) {
    // Claim free defaults first, so a fallback never displaces another Tally shortcut.
    for (const [code, action] of missing) if (!seen.has(code)) { binds[action] = [code]; seen.add(code); }
    const spare = [
      ...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ', c => 'Key' + c),
      ...Array.from('1234567890', c => 'Digit' + c),
      ...Array.from('1234567890', c => 'Numpad' + c),
      'BracketLeft','BracketRight','Backslash','Semicolon','Quote','Comma','Period','Slash','Minus','Equal','Backquote','Backspace',
    ].filter(code => !seen.has(code));
    for (const [, action] of missing) if (!binds[action]) binds[action] = [spare.shift()!];
  }
  return {bindMode:'custom',customBinds:binds};
}
export function bindingsFor(settings:BindSettings):BindMap {
  const {bindMode,customBinds}=readBindSettings(settings);
  if(customBinds)return Object.fromEntries(Object.entries(customBinds).flatMap(([action,codes])=>codes.map(code=>[code,action as Action])));
  if(bindMode==='classic')return KEY_BINDINGS;
  const map={...KEY_BINDINGS};for(const code of ['KeyQ','KeyE','KeyR','KeyX','KeyF','ShiftLeft'])delete map[code];
  if (bindMode === 'numbers') {
    delete map.KeyZ;
    delete map.KeyC;
    Object.assign(map,{KeyQ:'strafeLeft', KeyE:'strafeRight'});
  }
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


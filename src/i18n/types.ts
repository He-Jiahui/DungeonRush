import type { en } from './locales/en';
export type LocaleId = 'en' | 'en-XA' | 'zh-CN';
export type MsgKey = keyof typeof en;
export type ContentKind = 'gear'|'class'|'ability'|'talent'|'status'|'itemBase'|'rarity'|'perk'|'affix'|'dungeon'|'room'|'boss'|'enemy'|'companion'|'pattern'|'overlay';
export type Ref = {content:ContentKind; id:string; field?:string};
export type MsgArg = number | string | Ref | {label:LabelKey} | {labels:LabelKey[]};
export type Msg = {key:MsgKey; params?:Record<string, MsgArg>} | (Ref & {field:string});
export type Entry = string | ({other:string} & Partial<Record<Intl.LDMLPluralRule,string>>);
export interface Catalog { ui:Partial<Record<MsgKey, Entry>>; content:Record<string,string> }
type Names<S> = S extends `${string}{${infer N}}${infer R}` ? N | Names<R> : never;
type Params<K extends MsgKey> = Names<(typeof en)[K] extends {other:infer S} ? S : (typeof en)[K]>;
export type Args<K extends MsgKey, V = string|number> = [Params<K>] extends [never] ? [] : [params:{[N in Params<K>]:N extends 'n' ? number : V}];
/** Tables of simple labels must never acquire a key that needs interpolation. */
export type LabelKey = {[K in MsgKey]: Params<K> extends never ? K : never}[MsgKey];

export const MODES = ['damage', 'healing', 'taken', 'interrupts', 'combos', 'deaths', 'cleanses'] as const;
export type TallyMode = (typeof MODES)[number];
export type ActorId = number;
export type SourceKey = string;
export type PeerKey = string;
export interface TallyRow {
  total: number;
  count: number;
  crits: number;
  biggest: number;
  aux1: number;
  aux2: number;
}
export type SpanOutcome = 'defeated' | 'cleared' | 'ended' | 'reset' | 'wipe' | 'runEnd';
export interface Span {
  beat?:string;
  id: number;
  kind: 'run' | 'pack' | 'boss' | 'arena';
  roomId: string | null;
  bossDefId?: string;
  finalBoss?: boolean;
  attempt?: number;
  start: number;
  end: number | null;
  fightTime: number;
  outcome?: SpanOutcome;
  bossHpPctAtEnd?: number;
  detail: boolean;
}
export interface DeathRecapLine {
  secondsBefore: number;
  kind: 'hit' | 'heal';
  amount: number;
  absorbed: number;
  overkill: number;
  peer: PeerKey;
  source: SourceKey;
  hpAfter: number;
  hpMax: number;
  lethal?: true;
}
export interface DeathRecap {
  id: number;
  actor: ActorId;
  spanId: number;
  time: number;
  lines: DeathRecapLine[];
}
export interface TallyView {
  stale?(now: number): boolean;
  readonly revision: number;
  spans(): readonly Span[];
  currentSpanId(): number | null;
  totals(span: number, mode: TallyMode): ReadonlyMap<ActorId, TallyRow>;
  bySource(span: number, mode: TallyMode, actor: ActorId): ReadonlyMap<SourceKey, TallyRow>;
  byPeer(span: number, mode: TallyMode, actor: ActorId): ReadonlyMap<PeerKey, TallyRow>;
  kills(span: number): ReadonlyMap<ActorId, number>;
  revives(span: number): ReadonlyMap<ActorId, number>;
  recaps(): readonly DeathRecap[];
}

import type { Entity, IWorld, RunState, SimEvent, TallySignal } from '../core/types';
import { SpanData, TallyStore } from './store';
import type { DeathRecapLine, SpanOutcome, TallyMode } from './types';

type Incoming = Omit<DeathRecapLine, 'secondsBefore'> & { at: number; periodic: boolean };
const sourceKey = (ability?: string, status?: string) =>
  ability
    ? (ability.startsWith('affix.') || ability === 'solo.vigil' ? 'x:' : 'a:') + ability
    : status
      ? 's:' + status
      : 'x:other';

export class Ledger extends TallyStore {
  private readonly actors = new Set<number>();
  private readonly identities = new Map<number, string>();
  private readonly rings = new Map<number, Incoming[]>();
  private readonly attempts = new Map<string, number>();
  private readonly runSpan: SpanData;
  private open?: SpanData;
  private bossId?: number;
  private heldAt = 0;
  private closedTime = 0;
  private arenaHold = false;
  private settled?: SpanOutcome;
  private lockout = false;
  private frozen = false;
  private nextId = 1;
  constructor(
    private world: IWorld,
    private run: RunState,
  ) {
    super();
    this.runSpan = this.addSpan({
      id: 0,
      kind: 'run',
      roomId: null,
      start: world.time,
      end: null,
      fightTime: 0,
      detail: true,
    });
    for (const p of world.party(true))
      if (p.partySeat) {
        this.actors.add(p.id);
        this.rings.set(p.id, []);
      }
    for (const e of world.entities) this.remember(e);
    world.onTally((s) => {
      if (!this.frozen) this.signal(s);
    });
    world.onEvent((e) => {
      if (!this.frozen) this.event(e);
    });
  }
  private remember(e: Entity) {
    this.identities.set(
      e.id,
      this.actors.has(e.id) ? 'p:' + e.id : e.team === 'hostile' ? 'e:' + e.defId : 'x:environment',
    );
  }
  private peer(id: number | null) {
    return id === null ? 'x:environment' : (this.identities.get(id) ?? 'x:environment');
  }
  private begin() {
    if (this.lockout || this.open) return;
    this.heldAt = this.world.time;
    this.arenaHold = false;
    this.settled = undefined;
    this.bossId = undefined;
    this.open = this.addSpan({
      id: this.nextId++,
      kind: 'pack',
      ...(this.run.beat && !this.run.beat.grade ? {beat:this.run.beat.id}:{}),
      roomId: this.run.rooms[this.run.roomIndex]?.id ?? null,
      start: this.heldAt,
      end: null,
      fightTime: 0,
      detail: true,
    });
    this.revision++;
  }
  private encounter(kind: 'boss' | 'arena', key: string, id?: number) {
    if (this.lockout) return;
    if (this.open?.header.kind === kind && (kind === 'boss' ? this.bossId === id : this.open.header.roomId === key))
      return;
    if (this.open && (this.open.header.kind !== 'pack' || this.world.time - this.open.header.start >= 3))
      this.close('ended');
    this.begin();
    const h = this.open!.header;
    h.kind = kind;
    h.attempt = (this.attempts.get(kind + key) ?? 0) + 1;
    if (kind === 'arena') {
      h.roomId = key;
      this.arenaHold = true;
    } else {
      h.bossDefId = key;
      this.bossId = id;
      h.finalBoss = id !== undefined && this.world.getEntity(id)?.tier === 'boss';
    }
    this.revision++;
  }
  private close(outcome: SpanOutcome) {
    if (!this.open) return;
    const h = this.open.header;
    const noisy = ['damage', 'taken'].some((m) => this.open!.modes.get(m as TallyMode)?.totals.size);
    if (noisy) {
      h.end = this.world.time;
      h.outcome = outcome;
      h.fightTime = Math.max(0, (outcome === 'wipe' || outcome === 'runEnd' ? this.world.time : this.heldAt) - h.start);
      this.closedTime += h.fightTime;
      if (h.kind === 'boss' || h.kind === 'arena') this.attempts.set(h.kind + (h.bossDefId ?? h.roomId), h.attempt!);
      if (outcome === 'wipe' && this.bossId !== undefined) {
        const boss = this.world.getEntity(this.bossId);
        if (boss) h.bossHpPctAtEnd = (100 * boss.hp) / boss.stats.maxHp;
      }
      let bosses = 0;
      for (let i = this.headers.length - 1; i > 0; i--) {
        const old = this.headers[i];
        const keepBoss = old.kind === 'boss' && ++bosses <= 6;
        if (i >= this.headers.length - 8 || keepBoss || !old.detail) continue;
        old.detail = false;
        for (const m of this.data.get(old.id)!.modes.values()) {
          m.sources.clear();
          m.peers.clear();
        }
      }
    } else {
      this.data.delete(h.id);
      this.headers.pop();
    }
    this.runSpan.header.fightTime = this.closedTime;
    this.open = undefined;
    this.arenaHold = false;
    this.revision++;
  }
  tick() {
    if (this.frozen || !this.open) return;
    const now = this.world.time;
    if (this.arenaHold || this.world.entities.some((e) => e.team === 'hostile' && e.alive && e.inCombat)) {
      this.heldAt = now;
      this.open.header.fightTime = now - this.open.header.start;
      this.runSpan.header.fightTime = this.closedTime + this.open.header.fightTime;
      this.revision++;
    } else if (now - this.heldAt >= 2.5)
      this.close(this.settled ?? (this.open.header.kind === 'boss' ? 'reset' : 'ended'));
  }
  private credit(
    actor: number | null,
    mode: TallyMode,
    source: string,
    peer: string,
    total: number,
    crit = false,
    aux1 = 0,
    aux2 = 0,
  ) {
    if (actor === null || !this.actors.has(actor)) return;
    this.runSpan.credit(actor, mode, source, peer, total, crit, aux1, aux2);
    this.open?.credit(actor, mode, source, peer, total, crit, aux1, aux2);
    this.revision++;
  }
  private incoming(id: number, line: Incoming) {
    const ring = this.rings.get(id);
    if (!ring) return;
    ring.push(line);
    if (ring.length > 24) ring.shift();
  }
  private signal(s: TallySignal) {
    const target = this.world.getEntity(s.targetId);
    if (!target) return;
    if (s.type === 'interrupt' || s.type === 'cleanse') {
      this.credit(
        s.byId,
        s.type === 'interrupt' ? 'interrupts' : 'cleanses',
        s.type === 'interrupt' ? 'a:' + s.abilityId : 's:' + s.statusId,
        this.peer(s.targetId),
        1,
      );
      return;
    }
    const source = sourceKey(s.abilityId, s.statusId),
      who = this.peer(s.srcId),
      to = this.peer(s.targetId);
    if (s.type === 'damage') {
      if (
        !this.open &&
        ((s.srcId !== null && this.actors.has(s.srcId) && target.team === 'hostile') ||
          (this.actors.has(target.id) &&
            who.startsWith('e:') &&
            s.srcId !== null &&
            this.world.getEntity(s.srcId)?.alive))
      )
        this.begin();
      const amount = s.dealt + s.absorbed;
      this.credit(s.srcId, 'damage', source, to, amount, s.crit, s.overkill);
      this.credit(target.id, 'taken', source, who, amount, s.crit, s.absorbed);
      for (const part of s.absorbs ?? [])
        this.credit(part.srcId, 'healing', sourceKey(part.abilityId), to, part.amount, false, part.amount);
    } else this.credit(s.srcId, 'healing', source, to, s.healed, s.crit, 0, s.overheal);
    if (this.actors.has(target.id) && (s.type === 'damage' || s.healed > 0))
      this.incoming(target.id, {
        at: this.world.time,
        kind: s.type === 'damage' ? 'hit' : 'heal',
        amount: s.type === 'damage' ? s.dealt : s.healed,
        absorbed: s.type === 'damage' ? s.absorbed : 0,
        overkill: s.type === 'damage' ? s.overkill : 0,
        source,
        peer: who,
        hpAfter: Math.max(0, target.hp),
        hpMax: target.stats.maxHp,
        periodic: s.type === 'heal' ? !!s.hot : !!s.statusId,
        ...(s.type === 'damage' && s.killed ? { lethal: true as const } : {}),
      });
  }
  private count(actor: number | null, field: 'kills' | 'revives') {
    if (actor === null || !this.actors.has(actor)) return;
    for (const data of [this.runSpan, this.open]) if (data) data[field].set(actor, (data[field].get(actor) ?? 0) + 1);
    this.revision++;
  }
  private event(e: SimEvent) {
    switch (e.type) {
      case 'spawn': {
        const entity = this.world.getEntity(e.id);
        if (entity) this.remember(entity);
        break;
      }
      case 'aggro':
        this.begin();
        break;
      case 'beatStart':
        if(e.stream){this.encounter('arena',e.roomId);if(this.open)this.open.header.beat=e.id;}
        break;
      case 'waveStart':
        this.encounter('arena', e.roomId);
        break;
      case 'bossEngage':
        this.encounter('boss', e.defId, e.id);
        break;
      case 'bossDefeated':
        if (this.open?.header.kind === 'boss' && e.id === this.bossId) this.settled = 'defeated';
        break;
      case 'roomCleared':
        if (this.open?.header.kind === 'arena' && e.roomId === this.open.header.roomId) {
          this.arenaHold = false;
          this.settled = 'cleared';
        }
        break;
      case 'wipe':
        this.close('wipe');
        this.lockout = true;
        break;
      case 'revive':
        if (this.actors.has(e.id)) {
          this.lockout = false;
          this.rings.get(e.id)?.splice(0);
        }
        this.count(e.byId, 'revives');
        break;
      case 'combo':
        this.credit(e.srcId, 'combos', 's:' + e.primer, this.peer(e.targetId), 1);
        break;
      case 'death': {
        if (e.killerId !== e.id) this.count(e.killerId, 'kills');
        if (!this.actors.has(e.id)) break;
        const now = this.world.time,
          ring = this.rings.get(e.id)!;
        // Clip the raw ring first. Otherwise a continuous DoT can carry an entire fight into the last ten seconds.
        const grouped: Incoming[] = [];
        for (const original of ring) {
          if (now - original.at > 10) continue;
          const line = { ...original };
          const last = grouped.at(-1);
          if (
            line.periodic &&
            last?.periodic &&
            !last.lethal &&
            last.kind === line.kind &&
            last.peer === line.peer &&
            last.source === line.source &&
            line.at - last.at <= 1
          ) {
            line.amount += last.amount;
            line.absorbed += last.absorbed;
            line.overkill += last.overkill;
            grouped.pop();
          }
          grouped.push(line);
        }
        const lines = grouped
          .filter((l) => l.kind === 'hit' || l.amount >= 0.03 * l.hpMax)
          .slice(-12)
          .map(({ at, periodic, ...line }) => ({ ...line, secondsBefore: now - at }));
        this.deaths.push({
          id: this.deaths.length + 1,
          actor: e.id,
          spanId:
            this.open && (this.open.modes.has('damage') || this.open.modes.has('taken')) ? this.open.header.id : 0,
          time: now,
          lines,
        });
        this.credit(e.id, 'deaths', lines.at(-1)?.lethal ? lines.at(-1)!.source : 'x:other', this.peer(e.killerId), 1);
        break;
      }
      case 'runComplete':
        this.close(this.settled ?? 'runEnd');
        this.runSpan.header.end = this.world.time;
        this.frozen = true;
        this.revision++;
        break;
    }
  }
}

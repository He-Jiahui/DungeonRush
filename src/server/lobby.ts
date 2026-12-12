import { MAX_SEAL_DEPTH } from '../core/sealDepth';
import { lanGearPlan, planScore } from '../meta/gearPlan';
import type { GearPreview } from '../net/protocol';
import type { Item } from '../core/types';
import {specsFor,specOf} from '../core/specs';
import {getClass} from '../core/registry';
import { randomBytes, randomInt } from 'node:crypto';
import { listDungeons } from '../run';
import { PARTY_SEATS, seatRole, CLASS_ROLE, type SpecIndex,type PartySeat, type ClassKey, type CompanionPicks } from '../core/types';
import { companionOrdinalsFor, COMPANION_NAMES } from '../data';
import { resolveCompanion, SEAT_DEFAULTS } from '../core/party';
import type { RoleSummary, SimEvent } from '../core/types';
import type { ClientMessage, LobbyState, ServerMessage } from '../net/protocol';
import { PROTOCOL } from '../net/protocol';
import { catalogHash, contentHash } from '../net/contentHash';
import { validatedIntent } from '../net/validate';
import { Writer, wireLayout, type Snapshot } from '../net/replicate';
import type { Config } from './cli';
import { RunHost, type Recording } from './runHost';
interface Peer {
  id: number;
  name: string;
  token: string;
  send: ((m: ServerMessage) => void) | null;
  slow: () => boolean;
  seat: PartySeat | null;
  classKey: ClassKey | null;
  typed: string;
  connectedOrder: number;
  unreadySince: number;
  movable: boolean;
  complete?: Extract<ServerMessage, { type: 'complete' }>;
  receivedResult?: boolean;
  bag: Item[];
  summary: RoleSummary | null;
  ready: boolean;
  away: number;
  cover: boolean;
  left: boolean;
  ack: boolean;
  seq: number;
  applied: number;
  resync: boolean;
  pendingSnapshots?: number[];
  draining?: boolean;
  receiptWindow?: number;
  bufferedDelivery?: boolean;
  assist: boolean;
  important: SimEvent[];
}
const token = () => randomBytes(16).toString('hex');
export class Room {
  run: RunHost | null = null;
  private runId = '';
  private next = 1;
  private connectionOrder = 0;
  private peers = new Map<number, Peer>();
  private leader: number | null = null;
  private phase: LobbyState['phase'] = 'lobby';
  private dungeonId = listDungeons()[0].id;
  private depth = 1;
  private deadline = 0;
  private trade: { from: number; to: number; until: number; classKey: ClassKey; bag:Item[]; summary: RoleSummary } | null = null;
  private frozenGear: LobbyState['aiGear'];
  private aiPicks: CompanionPicks = { ...SEAT_DEFAULTS };
  private aiSpecs:Partial<Record<PartySeat,SpecIndex>>={};
  private prefilled = false;
  private leftNames = new Set<string>();
  private leftTokens = new Set<string>();
  private lastStatus = -Infinity;
  private aiNames = {} as Record<PartySeat, string>;
  private bots = false;
  private writer = new Writer();
  private events: SimEvent[] = [];
  constructor(
    readonly config: Config,
    private now = () => performance.now(),
    private record = false,
    private onRecord?: (r: Recording) => void,
    private buildId = 'development',
  ) {}
  private all() {
    return [...this.peers.values()];
  }
  get empty() {
    // Disconnected seats still count until poll() releases their reservations.
    return this.peers.size === 0;
  }
  listing() {
    const online = this.all().filter(p => p.send);
    if (!online.length) return null;
    return {
      code: this.config.code,
      leader: (online.find(p => p.id === this.leader) ?? online[0]).name,
      dungeonId: this.dungeonId,
      depth: this.depth,
      phase: this.phase,
      players: online.length,
      full: this.peers.size >= 8,
    };
  }
  private seated() {
    return this.all().filter((p) => p.seat && p.summary);
  }
  private cap() {
    const a = this.seated();
    return a.length ? Math.min(MAX_SEAL_DEPTH,...a.map((p) => p.summary!.sealDepth)) : 1;
  }
  private seatSpecs() {
    return this.seated().map(p => ({seat:p.seat!,classKey:p.classKey!,name:p.name,peerId:p.id,summary:p.summary!,bag:p.bag}));
  }
  private previewGear() {
    const plan = lanGearPlan(this.seatSpecs(),this.aiPicks,this.aiSpecs);
    const preview:Partial<Record<PartySeat,GearPreview>> = {};
    for (const seat of PARTY_SEATS) {
      const gear = plan[seat];
      if (gear) preview[seat] = { score:planScore(gear), pieces:Object.values(gear).map(({item,owner,source}) => ({
        slot:item.slot, name:item.name, baseId:item.baseId, grade:item.grade, ilvl:item.ilvl, owner, source:source === 'bag' ? 'bag' : 'standard',
      })) };
    }
    return preview;
  }
  state(): LobbyState {
    const seated = this.seated(),
      reserved = seated.filter((p) => !p.send).length;
    const ai = PARTY_SEATS.filter((seat) => !seated.some((p) => p.seat === seat));
    const ord = companionOrdinalsFor(ai, this.aiPicks);
    const fielded = Object.fromEntries(
      PARTY_SEATS.map((seat) => {
        const p = seated.find((p) => p.seat === seat);
        const e = this.run?.entity(seat);
        const cls = e?.classKey ?? p?.classKey ?? this.aiPicks[seat];
        return [
          seat,
          {
            classKey: cls, spec:specsFor(getClass(cls)).find(s=>s.id===e?.specId)?.index ?? p?.summary?.spec ?? this.aiSpecs[seat] ?? 0,
            human: !!p?.send,
            reserved: !!p && !p.send,
            name: e?.name ?? p?.name ?? COMPANION_NAMES[cls] + (ord[seat] ? ' ' + ord[seat] : ''),
          },
        ];
      }),
    ) as LobbyState['fielded'];
    return {
      aiPicks: { ...this.aiPicks },
      prefilled: this.prefilled,
      aiGear:this.run ? this.frozenGear : this.previewGear(),
      fielded,
      counts: {
        seated: seated.length - reserved,
        reserved,
        waiting: this.all().filter((p) => p.send && !p.seat).length,
        seats: 5,
        slots: 8,
      },
      phase: this.phase,
      leader: this.leader,
      dungeonId: this.dungeonId,
      depth: this.depth,
      cap: this.cap(),
      swap: this.trade ? { from: this.trade.from, to: this.trade.to } : null,
      people: this.all().map((p) => ({
        id: p.id,
        name: p.name,
        seat: p.seat,
        classKey: p.classKey, spec:p.seat?fielded[p.seat].spec:null,
        waiting: !p.seat,
        canMove: p.movable,
        ready: p.ready,
        online: !!p.send,
        seal: p.summary?.sealDepth ?? 1,
        cover: p.cover,
      })),
    };
  }
  private broadcast() {
    const msg = { type: 'lobby', state: this.state() } as const;
    for (const p of this.peers.values()) p.send?.(msg);
  }
  private changed() {
    for (const p of this.peers.values()) this.unready(p);
    this.phase = 'lobby';
    this.depth = Math.min(this.depth, this.cap());
    this.trade = null;
  }
  private unready(p: Peer, reset = false) {
    if (p.ready || reset) {
      p.unreadySince = this.now();
      p.movable = false;
    }
    p.ready = false;
  }
  private elect() {
    const current = this.peers.get(this.leader ?? -1);
    if (current?.send && current.seat) return;
    const online = this.all()
      .filter((p) => p.send)
      .sort((a, b) => a.connectedOrder - b.connectedOrder);
    this.leader = (online.find((p) => p.seat) ?? (this.phase === 'lobby' ? online[0] : undefined))?.id ?? null;
  }
  join(
    h: Extract<ClientMessage, { type: 'hello' }>,
    send: (m: ServerMessage) => void,
    slow = () => false,
  ): number | string {
    if (h.protocol !== PROTOCOL || h.contentHash !== contentHash() || h.catalogHash !== catalogHash()) return 'version';
    if (!this.config.noCode && h.code !== this.config.code) return 'code';
    this.poll();
    let p = this.all().find((p) => h.token === p.token);
    if (p?.send) return 'inUse';
    if (!p) {
      if (this.peers.size >= 8) return 'full';
      let name = h.name;
      for (let i = 2; this.all().some((p) => p.name.toLowerCase() === name.toLowerCase()); i++) name = h.name + ' ' + i;
      p = {
        id: this.next++,
        name,
        typed: h.name.toLowerCase(),
        connectedOrder: 0,
        classKey: null,
        unreadySince: this.now(),
        movable: false,
        token: token(),
        seat: null,
        bag: [], summary: null,
        ready: false,
        away: 0,
        cover: false,
        left: !!h.token && this.leftTokens.has(h.token),
        ack: false,
        seq: -1,
        applied: -1,
        resync: true,
        send,
        slow,
        assist: false,
        important: [],
      };
      this.peers.set(p.id, p);
    }
    if (!p.send && this.phase === 'lobby') p.token = token();
    p.connectedOrder = ++this.connectionOrder;
    p.send = send;
    p.slow = slow;
    p.pendingSnapshots = h.snapshotReceipts ? [] : undefined;
    p.receiptWindow = 4;
    p.bufferedDelivery=h.compactSnapshots===2;
    p.cover = false;
    p.seq = -1;
    p.applied = -1;
    this.elect();
    this.welcome(p);
    if (this.phase === 'results' && p.complete) send(p.complete);
    if (this.phase === 'running' && p.seat) {
      this.run!.drive(p.seat, this.bots ? 'bot' : 'player', p.name);
      this.seatChanged(p.seat);
      this.startMessage(p);
    }
    this.broadcast();
    return p.id;
  }
  private welcome(p: Peer) {
    p.send?.({
      type: 'welcome',
      id: p.id,
      token: p.token,
      protocol: PROTOCOL,
      contentHash: contentHash(),
      catalogHash: catalogHash(),
      buildId: this.buildId,
    });
  }
  private seatChanged(seat: PartySeat) {
    const e = this.run!.entity(seat);
    for (const p of this.all())
      p.send?.({ type: 'seatChanged', seat, entityId: e.id, human: e.kind === 'player', name: e.name });
  }
  swapRole(id: number) {
    const t = this.trade;
    return t && t.to === id ? (this.peers.get(t.from)?.seat ?? undefined) : undefined;
  }
  disconnect(id: number) {
    const p = this.peers.get(id);
    if (!p?.send) return;
    p.send = null;
    p.away = this.now();
    this.unready(p, true);
    this.trade = null;
    if (p.seat && (this.phase === 'starting' || this.phase === 'lobby')) this.changed();
    if (this.phase === 'running' && p.seat) this.run!.drive(p.seat, 'idle', p.name);
    if (!p.seat) this.peers.delete(id);
    this.elect();
    this.broadcast();
  }
  poll() {
    const now = this.now();
    let dirty = false;
    if (this.trade && now >= this.trade.until) {
      this.trade = null;
      dirty = true;
    }
    for (const p of this.all()) {
      if (p.send) {
        if (this.phase === 'lobby' && p.seat && !p.ready && !p.movable && now - p.unreadySince >= 120000) {
          p.movable = true;
          dirty = true;
        }
        continue;
      }
      const age = now - p.away;
      if (this.phase === 'running' && p.seat && !p.cover && age >= 3000) {
        p.cover = true;
        this.run!.drive(p.seat, 'companion', this.aiNames[p.seat]);
        this.seatChanged(p.seat);
        dirty = true;
      }
      if (age >= (this.phase === 'running' || this.phase === 'results' ? 90000 : 15000)) {
        this.peers.delete(p.id);
        if (this.phase === 'lobby' || this.phase === 'starting') this.changed();
        dirty = true;
      }
    }
    if (this.phase === 'starting' && now >= this.deadline) {
      this.start();
      return;
    }
    if (
      this.phase === 'results' &&
      !this.seated().some((p) => p.complete && (!p.send || (p.pendingSnapshots && !p.receivedResult && !p.ack))) &&
      (now >= this.deadline || this.seated().every((p) => p.ack))
    ) {
      this.run = null;
      this.bots = false;
      for (const p of this.all()) {
        p.left = false;
        p.ack = false;
        p.complete = undefined;
        p.receivedResult = false;
        this.unready(p, true);
        p.assist = false;
        p.cover = false;
        if (p.send) {
          p.token = token();
          this.welcome(p);
        } else if (!p.seat) this.peers.delete(p.id);
      }
      this.changed();
      dirty = true;
    }
    if (dirty) {
      this.elect();
      this.broadcast();
    }
  }
  act(id: number, m: ClientMessage) {
    const p = this.peers.get(id);
    if (!p?.send) return;
    const deny = (code: string) => p.send?.({ type: 'error', code });
    const lobby = this.phase === 'lobby' || this.phase === 'starting';
    if (
      ['leader', 'settings', 'abandon', 'start', 'moveWaiting', 'aiClass', 'aiPicks', 'bots'].includes(m.type) &&
      id !== this.leader
    )
      return deny('notLeader');
    switch (m.type) {
      case 'receivedResult':
        if (p.complete?.runId === m.runId) p.receivedResult = true;
        return;
      case 'seenSnapshot': {
        const sent = p.pendingSnapshots;
        const index = sent?.indexOf(m.tick) ?? -1;
        if (sent && index >= 0) {
          sent.splice(0, index + 1);
          // Budget roughly one acknowledged round trip plus two frames of jitter.
          // An unresponsive renderer still has a hard cap on queued snapshots.
          const age = (this.run?.session.world.tick ?? m.tick) - m.tick;
          p.receiptWindow = Math.max(4, Math.min(12, Math.ceil(age / 2) + 2));
        }
        return;
      }
      case 'stand':
      case 'moveWaiting': {
        if (!lobby) return deny('inProgress');
        const target = m.type === 'stand' ? p : this.peers.get(m.id);
        if (!target?.seat || !target.send) return;
        if (
          m.type === 'moveWaiting' &&
          (id !== this.leader || target.ready || this.now() - target.unreadySince < 120000)
        )
          return deny('notReady');
        target.seat = null;
        target.classKey = null;
        target.summary = null;
        this.changed();
        this.elect();
        break;
      }
      case 'aiPicks':
      case 'aiClass': {
        if (!lobby || id !== this.leader || !p.seat) return deny('notLeader');
        if (m.type === 'aiPicks') {
          if (this.prefilled || !m.prefill) return;
          for (const seat of PARTY_SEATS) {
            const key=resolveCompanion(seat,m.picks[seat]), eligible=specsFor(getClass(key)).filter(s=>s.role===seatRole(seat)&&s.ai==='ready');
            this.aiPicks[seat]=key;this.aiSpecs[seat]=(eligible.find(s=>s.index===m.specs[seat])??eligible[0]).index;
          }
        } else {
          if (resolveCompanion(m.seat, m.classKey) !== m.classKey) return deny('aiClass');
          if(!specsFor(getClass(m.classKey)).some(s=>s.index===m.spec&&s.role===seatRole(m.seat)&&s.ai==='ready'))return deny('seatSpec');
          this.aiPicks[m.seat] = m.classKey; this.aiSpecs[m.seat]=m.spec;
        }
        this.prefilled = true;
        this.changed();
        break;
      }
      case 'sit': {
        if (!lobby && this.phase !== 'running') return;
        const holder = this.all().find((x) => x.seat === m.seat && x !== p);
        if (holder) return deny('seatTaken');
        if (!lobby) {
          if (p.left || this.leftNames.has(p.typed) || this.leftTokens.has(p.token)) return deny('leftThisRun');
          if (p.seat) return deny('inProgress');
          if (this.run!.entity(m.seat).classKey !== m.classKey) return deny('seatClass');
          if (m.summary.sealDepth < this.depth) return deny('seal');
          p.seat = m.seat;
          p.classKey = m.classKey;
          p.bag = m.bag;
          p.summary = {...m.summary,spec:m.spec,loadout:m.loadout};
          p.seq = -1;
          p.applied = -1;
          this.run!.drive(m.seat, this.bots ? 'bot' : 'player', p.name);
          this.seatChanged(m.seat);
          this.startMessage(p);
        } else {
          if (p.seat === m.seat && p.classKey === m.classKey && JSON.stringify(p.summary) === JSON.stringify({...m.summary,spec:m.spec,loadout:m.loadout}) && JSON.stringify(p.bag) === JSON.stringify(m.bag))
            return;
          const same = p.seat === m.seat,
            cap = this.cap();
          p.seat = m.seat;
          p.classKey = m.classKey;
          p.bag = m.bag;
          p.summary = {...m.summary,spec:m.spec,loadout:m.loadout};
          if (same && cap === this.cap()) {
            this.unready(p);
            this.phase = 'lobby';
            this.trade = null;
          } else {
            this.unready(p, true);
            this.changed();
          }
        }
        break;
      }
      case 'swap': {
        if (!lobby) return deny('inProgress');
        if (!p.seat) return;
        const other = this.all().find((x) => x.seat === m.seat && x.send && x !== p);
        if (!other) return deny('seatTaken');
        if (this.trade) return deny('swapPending');
        this.trade = { classKey: m.classKey, from: id, to: other.id, bag:m.bag, summary: {...m.summary,spec:m.spec,loadout:m.loadout}, until: this.now() + 20000 };
        break;
      }
      case 'answer': {
        const t = this.trade;
        if (!lobby || !t || t.to !== id || this.now() >= t.until) return;
        this.trade = null;
        const a = this.peers.get(t.from);
        if (m.accept && a?.send) {
          [a.seat, p.seat] = [p.seat, a.seat];
          a.classKey = t.classKey;
          p.classKey = m.classKey;
          this.unready(a, true);
          this.unready(p, true);
          a.summary = t.summary;
          a.bag = t.bag;
          p.bag = m.bag;
          p.summary = {...m.summary,spec:m.spec,loadout:m.loadout};
          this.changed();
        }
        break;
      }
      case 'leader':
        if (id !== this.leader || !this.peers.get(m.id)?.send || !this.peers.get(m.id)?.seat) return;
        this.leader = m.id;
        break;
      case 'settings':
        if (!lobby || id !== this.leader || !listDungeons().some((d) => d.id === m.dungeonId)) return;
        this.dungeonId = m.dungeonId;
        this.depth = Math.min(this.cap(), m.depth);
        this.changed();
        break;
      case 'ready':
        if (!lobby || !p.seat) return;
        if (m.ready) {
          p.ready = true;
          p.movable = false;
        } else this.unready(p);
        if (!m.ready) this.phase = 'lobby';
        break;
      case 'start':
        if (this.phase !== 'lobby' || id !== this.leader || !p.seat || !this.seated().every((x) => x.ready && x.send))
          return deny('notReady');
        this.trade = null;
        this.phase = 'starting';
        this.deadline = this.now() + 3000;
        break;
      case 'bots':
        if (!lobby || id !== this.leader || !this.config.dev) return;
        this.bots = true;
        break;
      case 'assist':
        if (this.phase === 'running' && p.seat) p.assist = true;
        return;
      case 'autoplay':
        if (this.phase === 'running' && p.seat) p.assist = true;
        return;
      case 'idle':
        if (p.seat && this.phase === 'running' && m.seq > p.seq) {
          p.seq = m.seq;
          this.run!.idle(p.seat);
        }
        return;
      case 'input': {
        if (!p.seat || this.phase !== 'running' || m.seq <= p.seq) return;
        const run = this.run!;
        const intent = validatedIntent(m.intent, run.entity(p.seat), run.session.world);
        if (!intent) return;
        p.seq = m.seq;
        run.input(p.seat, intent);
        return;
      }
      case 'leave':
        if (this.phase === 'running' && p.seat) {
          this.run!.drive(p.seat, 'companion', this.aiNames[p.seat]);
          this.seatChanged(p.seat);
          p.left = true;
          this.leftNames.add(p.typed);
          this.leftTokens.add(p.token);
        }
        const wasSeated = !!p.seat;
        p.seat = null;
        p.classKey = null;
        p.summary = null;
        p.ready = false;
        if (lobby && wasSeated) this.changed();
        p.send({ type: 'left' });
        this.elect();
        break;
      case 'abandon':
        if (this.phase === 'running' && p.seat && id === this.leader) this.run!.abandon();
        return;
      case 'ack':
        if (this.phase !== 'results' || !p.complete) return;
        p.ack = true;
        this.poll();
        return;
      default:
        return;
    }
    this.elect();
    this.broadcast();
  }
  private start() {
    this.phase = 'running';
    const seats = this.seatSpecs();
    this.frozenGear = this.previewGear();
    this.run = new RunHost(
      {
        seat: this.peers.get(this.leader!)!.seat!,
        role: seatRole(this.peers.get(this.leader!)!.seat!),
        partyMode: 'party',companionSpecs:{...this.aiSpecs},
        depth: this.depth,
        dungeonId: this.dungeonId,
        seed: randomInt(0x100000000),
      },
      seats,
      this.record,
      this.aiPicks,
    );
    this.leftNames.clear();
    this.leftTokens.clear();
    for (const e of this.run.session.world.party(true))
      this.aiNames[e.partySeat!] = e.kind === 'player' ? COMPANION_NAMES[e.classKey!] : e.name;
    this.runId = token();
    this.writer = new Writer();
    this.events = [];
    for (const p of this.seated()) {
      p.seq = p.applied = -1;
      p.important = [];
      p.left = p.assist = false;
      if (this.bots) this.run.drive(p.seat!, 'bot', p.name);
    }
    this.broadcast();
    const initial = this.writer.snap(this.run.session, [], true);
    const layout = wireLayout(this.run.session.world.layout);
    for (const p of this.seated()) this.startMessage(p, initial, layout);
  }
  private startMessage(p: Peer, initial?: Snapshot, layout?: ReturnType<typeof wireLayout>) {
    // Only the shared opening frame is already aligned to the room writer's baseline.
    p.resync = !initial;
    p.draining = false;
    p.receiptWindow = 4;
    if (p.pendingSnapshots) p.pendingSnapshots.length = 0;
    const run = this.run!,
      s = run.session;
    const seats = Object.fromEntries(PARTY_SEATS.map((r) => [r, run.entity(r).id])) as Record<PartySeat, number>;
    p.send?.({
      type: 'runStart',
      runId: this.runId,
      seed: s.options.seed!,
      seat: p.seat!,
      humans: this.seated()
        .filter((p) => p.send)
        .map((p) => p.seat!),
      options: { ...s.options, role: seatRole(p.seat!), seat: p.seat!, classKey: p.classKey!,spec:this.state().fielded[p.seat!].spec,loadout:['a1','a2','a3','a4'].map(k=>this.run!.entity(p.seat!).loadout[k as 'a1']!) },
      playerId: seats[p.seat!],
      seats,
      layout: layout ?? wireLayout(s.world.layout),
      assisted: this.bots || !!this.config.tuning || p.assist,
    });
    p.send?.({ type: 'snap', snap: initial ?? new Writer(false).snap(s, [], true), ack: p.applied });
    if(!p.bufferedDelivery)p.pendingSnapshots?.push(s.world.tick);
  }
  tick() {
    if (this.phase !== 'running' || !this.run) return;
    const run = this.run,
      s = run.session;
    this.events.push(...run.step());
    if (this.now() - this.lastStatus >= 1000) {
      this.lastStatus = this.now();
      for (const p of this.all())
        if (!p.seat)
          p.send?.({
            type: 'status',
            phase: s.run.phase,
            elapsed: s.run.elapsed,
            deaths: s.run.deaths,
            deathLimit: s.run.deathLimit,
            bossName: s.run.bossId == null ? undefined : s.world.getEntity(s.run.bossId)?.name,
          });
    }
    if (s.run.result && run.record) {
      // A client may replay as soon as its first terminal packet arrives.
      try {
        this.onRecord?.(run.record);
      } catch (error) {
        console.error('Could not save the optional run recording:', error);
      }
    }
    for (const p of this.seated()) p.applied = p.seq;
    if (s.world.tick % 2 === 0 || s.run.result) {
      const snap = this.writer.snap(s, this.events);
      let currentFull: Snapshot | undefined;
      for (const p of this.seated()) {
        if (!p.send) continue;
        // A browser may accept socket bytes while its renderer is still constructing the world.
        // Keep a short ordered pipeline, then deliver a full current frame when the client catches up.
        const outstanding = p.pendingSnapshots?.length ?? 0;
        if (!p.bufferedDelivery && !s.run.result && (p.slow() || outstanding >= (p.receiptWindow ?? 4) || (p.draining && outstanding > 0))) {
          p.resync = true;
          p.draining = true;
          p.important.push(
            ...this.events.filter(
              (e) => e.type === 'runPhase' || e.type === 'bossPhase' || e.type === 'wipe' || e.type === 'runComplete',
            ),
          );
          continue;
        }
        let frame = snap;
        if (p.resync) {
          currentFull ??= { ...new Writer(false).snap(s, this.events, true), retired: snap.retired };
          frame = p.important.length ? { ...currentFull, events: [...p.important, ...this.events] } : currentFull;
        }
        p.send({ type: 'snap', snap: frame, ack: p.applied });
        p.draining = false;
        p.important = [];
        p.resync = false;
        if(!p.bufferedDelivery)p.pendingSnapshots?.push(s.world.tick);
      }
      this.events = [];
    }
    if (s.run.result) {
      this.phase = 'results';
      this.deadline = this.now() + 30000;
      for (const p of this.seated()) {
        if (!p.send && this.now() - p.away >= 90000) continue;
        p.complete = {
          type: 'complete',specId:run.entity(p.seat!).specId!,
          runId: this.runId,
          result: { ...s.run.result, lan: true },
          seat: p.seat!,
          role: seatRole(p.seat!),
          classKey: p.classKey!,
          playerId: run.entity(p.seat!).id,
          assisted: this.bots || !!this.config.tuning || p.assist,
        };
        p.send?.(p.complete);
      }
      this.broadcast();
    }
  }
}

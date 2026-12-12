import {InputUpdates} from '../net/inputUpdates';
import {commitFolio} from '../meta/folio';
import type { ClassPick, PartySeat, IApp, RewardSummary, RunResult, Intent } from '../core/types';
import { catalogHash, contentHash } from '../net/contentHash';
import { PROTOCOL } from '../net/protocol';
import { makeRng } from '../core/math';
import { PracticeInput } from '../net/practiceInput';
import { LanClient } from '../net/client';
import { NetSession } from '../net/netSession';
import { settle } from '../net/clientRules';
import type { ServerMessage, LobbyState } from '../net/protocol';
import { LanPanel } from '../ui/screens/lan';
export { LanPanel };
import { seatBuild } from '../meta/summary';
interface Shell {
  start: (s: NetSession, resumed: boolean) => void;
  suspend: () => void;
  reset: () => void;
  result: (r: RunResult, reward: RewardSummary) => void;
  assisted: () => boolean;
}
export class LanMode {
  readonly client: LanClient;
  readonly panel: LanPanel;
  session: NetSession | null = null;
  private practice: PracticeInput | null = null;
  private staged: NetSession | null = null;
  private retained: NetSession | null = null;
  private runId = '';
  private seq = 0;
  private readonly updates = new InputUpdates();
  private lastSend = -Infinity;
  private displayingResult = false;
  private editing = false;
  private recovering = false;
  private refreshSummary = false;
  private serverAssist = false;
  private id = 0;
  state: LobbyState | null = null;
  private verified = false;
  private mismatch = false;
  private prefillSent = false;
  private pendingPicks = new Map<PartySeat,ClassPick>();
  readonly hosted = !!document.querySelector('meta[name="dungeonrush-lan"][content="1"]');
  readonly invited = location.hash.startsWith('#join=');
  private code = new URLSearchParams(location.hash.slice(1)).get('join') ?? '';
  constructor(
    private app: IApp,
    private shell: Shell,
  ) {
    this.client = new LanClient(
      (m,at) => this.receive(m,at),
      (code, end) => {
        if (!end) {
          this.recovering ||= !!(this.session || this.staged) && !this.displayingResult;
          this.retained ??= this.displayingResult ? null : this.session;
          this.editing = this.displayingResult = false;
          this.session = this.staged = null;
          this.state = null;
          if (this.retained) this.shell.suspend();
          else this.shell.reset();
          this.form(code);
          return;
        }
        this.clear();
        this.form(code);
      },
    );
    this.panel = new LanPanel({
      sfx: name => app.audio.ui(name),
      profile: () => app.profile,
      send: (m) => {
        if (m.type === 'aiClass') this.pendingPicks.set(m.seat, {classKey:m.classKey,spec:m.spec});
        this.client.send(m);
      },
      join: (n, c) => {
        if (!this.verified) return;
        if (this.code !== c) this.client.forget();
        this.code = c;
        this.panel.roomCode = c;
        sessionStorage.setItem('dungeonrush.lan.code', c);
        this.panel.message('connecting');
        this.client.connect(n, c);
      },
      back: () => this.disconnect(),
      edit: () => {
        this.editing = true;
        this.panel.hide();
      },
    });
    document.querySelector('#ui .dr')!.append(this.panel.el);
  }
  boot() {
    const openRooms = location.hash === '#rooms';
    if (openRooms) history.replaceState(null, '', location.pathname + location.search);
    if (this.invited) {
      history.replaceState(null, '', location.pathname + location.search);
      if (this.code !== sessionStorage.getItem('dungeonrush.lan.code')) this.client.forget();
      if (this.hosted) sessionStorage.setItem('dungeonrush.lan.code', this.code);
    } else if (this.hosted) this.code = sessionStorage.getItem('dungeonrush.lan.code') ?? '';
    if (this.hosted)
      void fetch('/api/lan')
        .then((r) => (r.ok ? r.json() : null))
        .then((api) => {
          this.verified =
            api?.protocol === PROTOCOL && api.contentHash === contentHash() && api.catalogHash === catalogHash();
          if (!this.verified) {
            this.mismatch = true;
            this.form('version');
            return;
          }
          this.panel.multiRoom = api.multiRoom === true;
          this.panel.roomCode = this.code;
          if (!this.panel.el.hidden) this.form();
          if (this.client.tokenSaved && this.client.savedName) {
            this.form('connecting');
            this.client.connect(this.client.savedName, this.code);
          } else if (this.invited || openRooms) this.open();
        })
        .catch(() => this.form('lost'));
    else if (this.invited) this.open();
  }
  open() {
    this.editing = false;
    if (this.state) {
      this.panel.lobby(this.state);
      return;
    }
    this.form();
  }
  private form(reason = '') {
    this.panel.form(
      this.mismatch ? 'version' : this.verified ? 'hosted' : 'checking',
      this.code,
      this.client.savedName,
      reason,
    );
  }
  private clear() {
    this.session = this.staged = this.retained = null;
    this.state = null;
    this.editing = this.displayingResult = false;
    this.shell.reset();
  }
  private disconnect() {
    const returnToRooms = this.panel.multiRoom && !!this.state;
    this.client.send({ type: 'leave' });
    this.client.stop();
    this.prefillSent = false;
    this.pendingPicks.clear();
    this.client.forget();
    this.clear();
    if (returnToRooms) {
      this.code = '';
      sessionStorage.removeItem('dungeonrush.lan.code');
      this.form();
    } else this.panel.hide();
  }
  private receive(m: ServerMessage, at?:number) {
    switch (m.type) {
      case 'status':
        this.panel.status(m);
        break;
      case 'welcome':
        this.prefillSent = false;
        this.panel.resetNotice();
        // A fresh page may have saved the result before sending its next lobby build.
        this.refreshSummary = true;
        this.id = this.panel.id = m.id;
        break;
      case 'lobby':
        this.state = m.state;
        const me = m.state.people.find((p) => p.id === this.id);
        if (!this.leader) this.pendingPicks.clear();
        for (const [seat, pick] of this.pendingPicks) {
          const fielded = this.state.fielded[seat];
          if (this.state.aiPicks[seat] === pick.classKey && fielded.spec === pick.spec) {
            this.app.profile.companions[seat] = pick.classKey;
            (this.app.profile.companionSpecs ??= {})[seat] = pick.spec;
            this.app.meta.saveProfile(this.app.profile);
            this.pendingPicks.delete(seat);
          }
        }
        if (this.leader && me?.seat && this.state.phase === 'lobby' && !this.state.prefilled && !this.prefillSent) {
          this.prefillSent = true;
          this.client.send({ type: 'aiPicks', prefill: true, picks: this.app.profile.companions,specs:this.app.profile.companionSpecs??{} });
        }
        if (this.recovering) {
          this.recovering = false;
          if (this.retained) {
            this.retained = null;
            this.shell.reset();
          }
          this.panel.message('missed');
        }
        if (m.state.phase === 'results' && !this.session && !this.displayingResult) this.client.send({ type: 'ack' });
        if (this.refreshSummary && m.state.phase === 'lobby') {
          this.refreshSummary = false;
          if (me?.seat && me.classKey)
            this.client.send({
              type: 'sit',
              seat: me.seat,
              classKey: me.classKey,
              ...seatBuild(this.app.profile, me.classKey,me.spec??0),
            });
        }
        if (!this.editing && !this.session && !this.staged && !this.displayingResult) this.panel.lobby(m.state);
        break;
      case 'error':
        this.pendingPicks.clear();
        this.panel.message(m.code);
        break;
      case 'runStart':
        if (localStorage.getItem('dungeonrush.lan.abandoned') === m.runId) {
          this.client.send({ type: 'leave' });
          return;
        }
        this.practice = null;
        this.recovering = false;
        const previous = this.retained;
        const returning = previous && this.runId === m.runId && previous.playerId === m.playerId &&
          previous.options.dungeonId === m.options.dungeonId && previous.options.seed === m.options.seed;
        this.runId = m.runId;
        this.serverAssist = m.assisted;
        this.staged = returning ? previous : new NetSession(m.options, m.playerId, m.layout);
        if (returning) {
          previous.drain();
          Object.assign(previous.options, m.options);
        }
        this.seq = 0;
        this.updates.reset();
        this.lastSend = -Infinity;
        this.displayingResult = this.editing = false;
        break;
      case 'snap': {
        const s = this.staged ?? this.session;
        if (!s) return;
        s.apply(m.snap,at,m.ack);
        if (this.staged) {
          this.session = s;
          this.staged = null;
          this.panel.hide();
          const resumed = this.retained === s;
          this.retained = null;
          this.shell.start(s, resumed);
          if (this.shell.assisted()) this.client.send({ type: 'assist' });
          if (new URLSearchParams(location.search).get('autoplay') === '1') {
            this.serverAssist = true;
            this.practice = new PracticeInput(s);
            this.client.send({ type: 'autoplay' });
          }
        }
        break;
      }
      case 'complete': {
        if (this.displayingResult && this.runId === m.runId) {
          this.client.send({type:'receivedResult',runId:m.runId});
          return;
        }
        this.runId = m.runId;
        this.panel.hide();
        this.recovering = false;
        this.session ??= this.retained;
        this.retained = null;
        this.displayingResult = true;
        this.refreshSummary = true;
        const { result, reward, alreadyPaid } = settle(
          this.app.profile,
          { ...m.result, classKey: m.classKey,specId:m.specId, selfId: m.playerId },
          m.role,
          {
            assisted: m.assisted || this.serverAssist || this.shell.assisted(),
            connected: this.client.owns(),
            abandoned: localStorage.getItem('dungeonrush.lan.abandoned') === this.runId,
          },
          makeRng(Date.now() >>> 0),
          m.runId,
        );
        if (!alreadyPaid && !reward.unrewarded) {if(this.session)commitFolio(this.session,this.app.profile);this.app.meta.saveProfile(this.app.profile); }
        this.client.send({type:'receivedResult',runId:m.runId});
        if (alreadyPaid) {
          this.exit();
          return;
        }
        this.shell.result(result, reward);
        break;
      }
      case 'left':
        this.session = this.staged = this.retained = null;
        this.shell.reset();
        this.panel.message('left');
        break;
    }
  }
  exit() {
    if (this.displayingResult) {
      this.displayingResult = false;
      this.session = null;
      this.shell.reset();
      this.client.send({ type: 'ack' });
      if (this.state) this.panel.lobby(this.state);
    } else {
      localStorage.setItem('dungeonrush.lan.abandoned', this.runId);
      this.client.send({ type: 'leave' });
    }
  }
  abandon() {
    this.client.send({ type: 'abandon' });
  }
  get leader() {
    return this.state?.leader === this.id;
  }
  get ended() {
    return this.displayingResult;
  }
  profileChanged() {
    const me = this.state?.people.find((p) => p.id === this.id);
    if (this.displayingResult) this.refreshSummary = true;
    if ((this.editing || (this.displayingResult && this.state?.phase === 'lobby')) && me?.seat && me.classKey)
      this.client.send({
        type: 'sit',
        seat: me.seat,
        classKey: me.classKey,
        ...seatBuild(this.app.profile, me.classKey,me.spec??0),
      });
  }
  due(now: number) {
    return now - this.lastSend >= 1000 / 60;
  }
  input(intent: Intent, now = performance.now(), idle = false) {
    const actual = this.practice && !idle && !document.hidden && !this.app.paused ? this.practice.read(now) : intent;
    if(this.updates.shouldSend(actual,now)){
      const seq=this.seq++;
      if(!this.client.send({type:'input',seq,intent:actual}))this.updates.reset();
      else if(this.session&&!this.practice)this.session.world.prediction.input(seq,actual,this.session.player,now);
    }
    this.lastSend = now;
  }
  idle() {
    this.session?.world.prediction.reset();
    this.updates.reset();
    if (this.session && !this.ended) this.client.send({ type: 'idle', seq: this.seq++ });
  }
}

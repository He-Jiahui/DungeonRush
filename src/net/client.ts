import {itemRecord} from '../data/gear/record';
import { catalogHash, contentHash } from './contentHash';
import { PROTOCOL, type ClientMessage, type ServerMessage } from './protocol';
import { parse } from './replicate';
const PREFIX = 'dungeonrush.lan.',
  LOCK = PREFIX + 'profileLease';
export class LanClient {
  private worker: Worker | null = null;
  private connected = false;
  private name = '';
  private code = '';
  private active = false;
  private pulse = 0;
  private tag = Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  constructor(
    private receive: (m: ServerMessage) => void,
    private status: (code: string, terminal: boolean) => void,
  ) {
    window.addEventListener('storage', (e) => {
      if (this.active && e.key === LOCK && !this.owns()) {
        this.stop();
        this.status('locked', true);
      }
    });
    window.addEventListener('pagehide', () => this.stop());
  }
  private lease(): { tag: string; at: number } | null {
    try {
      return JSON.parse(localStorage.getItem(LOCK) ?? 'null');
    } catch {
      return null;
    }
  }
  owns() {
    return this.lease()?.tag === this.tag;
  }
  private renew() {
    localStorage.setItem(LOCK, JSON.stringify({ tag: this.tag, at: Date.now() }));
  }
  connect(name: string, code: string) {
    this.stop();
    try {
      const l = this.lease();
      if (l && l.tag !== this.tag && Date.now() - l.at < 15000) {
        this.status('locked', true);
        return;
      }
      this.renew();
      this.active = true;
      this.pulse = window.setInterval(() => {
        if (this.owns()) this.renew();
      }, 3000);
      this.name = name;
      this.code = code;
      sessionStorage.setItem(PREFIX + 'name', name);
      this.open();
    } catch {
      this.stop();
      this.status('storage', true);
    }
  }
  private open() {
    if (!this.active) return;
    const worker = this.worker = new Worker(new URL('build/lan-socket.js', document.baseURI), {name:'DungeonRush LAN'});
    worker.postMessage({
      address:(location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws',
      hello: {
        type: 'hello',
        protocol: PROTOCOL,
        contentHash: contentHash(),
        catalogHash: catalogHash(),
        name: this.name,
        code: this.code,
        token: sessionStorage.getItem(PREFIX + 'token') ?? undefined,
        snapshotReceipts: true,
        compactSnapshots: 1,
      },
    });
    worker.onerror = () => {
      if (worker !== this.worker) return;
      this.stop();
      this.status('lost',true);
    };
    worker.onmessage = ({data}) => {
      if (worker !== this.worker) return;
      if (data.status) {
        this.connected = false;
        if (data.terminal) this.stop();
        this.status(data.status,data.terminal);
        return;
      }
      const m = (data.snapshot ?? parse(data.packet)) as ServerMessage;
      if (m.type === 'welcome') {
        this.connected = true;
        sessionStorage.setItem(PREFIX + 'token', m.token);
      }
      if (m.type === 'error' && m.fatal) {
        this.stop();
        this.status(m.code, true);
        return;
      }
      if (m.type === 'serverClosing') {
        this.stop();
        this.status('serverClosing', true);
        return;
      }
      this.receive(m);
      if (m.type === 'snap') this.send({type:'seenSnapshot', tick:m.snap.tick});
    };
  }
  send(m: ClientMessage) {
    if (this.worker && this.connected) {
      this.worker.postMessage({packet:JSON.stringify(m,itemRecord)});
      return true;
    }
    return false;
  }
  stop() {
    this.active = false;
    this.connected = false;
    clearInterval(this.pulse);
    this.worker?.postMessage({stop:true});
    this.worker = null;
    try {
      if (this.owns()) localStorage.removeItem(LOCK);
    } catch {
      /* Storage is optional offline. */
    }
  }
  forget() {
    sessionStorage.removeItem(PREFIX + 'token');
  }
  get tokenSaved() {
    return !!sessionStorage.getItem(PREFIX + 'token');
  }
  get savedName() {
    return sessionStorage.getItem(PREFIX + 'name') ?? '';
  }
}

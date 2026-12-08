import {itemRecord} from '../data/gear/record';
import { catalogHash, contentHash } from './contentHash';
import { PROTOCOL, type ClientMessage, type ServerMessage } from './protocol';
import { parse } from './replicate';
const PREFIX = 'dungeonrush.lan.',
  LOCK = PREFIX + 'profileLease';
export class LanClient {
  private ws: WebSocket | null = null;
  private name = '';
  private code = '';
  private active = false;
  private retry = 0;
  private deadline = 0;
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
      this.deadline = 0;
      this.open();
    } catch {
      this.stop();
      this.status('storage', true);
    }
  }
  private open() {
    if (!this.active) return;
    const ws = (this.ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'));
    ws.onopen = () =>
      this.send({
        type: 'hello',
        protocol: PROTOCOL,
        contentHash: contentHash(),
        catalogHash: catalogHash(),
        name: this.name,
        code: this.code,
        token: sessionStorage.getItem(PREFIX + 'token') ?? undefined,
      });
    ws.onmessage = (event) => {
      if (ws !== this.ws) return;
      const m = parse(event.data) as ServerMessage;
      if (m.type === 'welcome') {
        this.deadline = 0;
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
    };
    ws.onclose = () => {
      if (!this.active || ws !== this.ws) return;
      this.ws = null;
      if (!this.deadline) this.deadline = Date.now() + 90000;
      if (Date.now() >= this.deadline) {
        this.stop();
        this.status('lost', true);
      } else {
        this.status('reconnecting', false);
        this.retry = window.setTimeout(() => this.open(), 750);
      }
    };
  }
  send(m: ClientMessage) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(m,itemRecord));
      return true;
    }
    return false;
  }
  stop() {
    this.active = false;
    clearTimeout(this.retry);
    clearInterval(this.pulse);
    const ws = this.ws;
    this.ws = null;
    if (ws) ws.close();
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

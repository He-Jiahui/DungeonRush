import { t as tr } from '../i18n';
import { strongestContact, reactionWeight } from '../game/feel';
import type { SimEvent } from '../core/types';
import { areaSkill } from '../core/groundCast';
import { EQUIPPED_SLOTS, type Settings } from '../core/types';
import { bindingsFor, type BindMap } from './bindings';
import type { ControlState, CursorPosition, IInput, InputAction, ReplicatedEntity, SlotKey } from '../core/types';
import {
  KEY_BINDINGS, LEFT_DEADZONE, MAX_MOUSE_DELTA, PAD_BINDINGS, PAD_LABELS, PAD_LOOK_SPEED,
  PAD_ZOOM_RATE, RIGHT_CURVE, RIGHT_DEADZONE, TRIGGER_THRESHOLD, codeForSlot, codeLabel, radialDeadzone, wheelNotches, type Action, type MoveAction,
} from './bindings';

export { radialDeadzone, wheelNotches, codeLabel } from './bindings';

type Listener = (ev: Event) => void;
interface Target {
  addEventListener(type: string, fn: Listener, opts?: AddEventListenerOptions | boolean): void;
  removeEventListener(type: string, fn: Listener, opts?: EventListenerOptions | boolean): void;
}
interface PadLike {
  vibrationActuator?: Pick<GamepadHapticActuator,'playEffect'|'reset'> | null;
  connected: boolean;
  mapping: string;
  axes: readonly number[];
  buttons: readonly { pressed: boolean; value: number }[];
}
/** the browser surface the input layer touches; injectable for tests */
export interface InputEnv {
  window: Target;
  document: Target & { readonly hidden?: boolean };
  now(): number;
  getGamepads(): readonly (PadLike | null)[];
  /** keyboard layout labels (KeyboardEvent.code → printed key), when the browser offers them */
  layoutMap?(): Promise<{ get(code: string): string | undefined }>;
}

const DRAG_THRESHOLD = 5; // CSS pixels of travel before a left click becomes camera movement
const SLOTS = EQUIPPED_SLOTS;
const PRESS_CUE_MS = 100;
const isSlot = (a: Action): a is SlotKey => (SLOTS as readonly string[]).includes(a);
const isMove = (a: Action): a is MoveAction => a === 'forward' || a === 'back' || a === 'left' || a === 'right';

function browserEnv(): InputEnv {
  const nav = navigator as Navigator & { keyboard?: { getLayoutMap?: () => Promise<{ get(code: string): string | undefined }> } };
  return {
    window,
    document,
    now: () => performance.now(),
    getGamepads: () => (typeof nav.getGamepads === 'function' ? (nav.getGamepads() as readonly (PadLike | null)[]) : []),
    layoutMap: nav.keyboard?.getLayoutMap ? () => (nav.keyboard as { getLayoutMap: () => Promise<{ get(code: string): string | undefined }> }).getLayoutMap() : undefined,
  };
}

export class Input implements IInput {
  private bindings: BindMap = KEY_BINDINGS;
  private jump=false;
  private rumble = false;
  private actuator?: PadLike['vibrationActuator'];
  private nextRumble = 0;
  private focused = true;
  private autoArea = true;
  private cameraMode: Settings['cameraMode'] = 'auto';
  applySettings(settings:Pick<Settings,'bindMode'|'customBinds'|'areaTargeting'|'cameraMode'|'controllerRumble'|'reduceMotion'>):void {
    this.rumble = !!settings.controllerRumble && !settings.reduceMotion;
    if (!this.rumble) this.stopRumble();
    this.cameraMode = settings.cameraMode ?? 'auto';
    const auto = settings.areaTargeting !== 'manual';
    if (auto !== this.autoArea) {
      this.autoArea = auto;
      this.left = this.targeting = undefined;
    }
    const before = this.bindings, next = bindingsFor(settings);
    this.bindings = next; // Keep the preferred label even if only the order of aliases changed.
    if (before === next || (Object.keys(before).length === Object.keys(next).length &&
        Object.entries(next).every(([code, action]) => before[code] === action))) return;
    this.resetHeld();
    this.clearEdges();
  }
  private stopRumble(): void {
    if (this.nextRumble) {
      try { this.actuator?.reset().catch(()=>{}); } catch { /* disconnected */ }
    }
    this.nextRumble = 0;
  }
  feedback(events: readonly SimEvent[], playerId: number): void {
    if (!this.rumble || !this.actuator || !this.padEngaged || this.lastDevice!=='pad' ||
        !this.focused || !this.env || this.env.document.hidden) return;
    const now = this.env.now();
    if (now < this.nextRumble) return;
    const hit = strongestContact(events,playerId);
    if (!hit) return;
    const weight = reactionWeight(hit,false);
    this.nextRumble = now + 130;
    try {
      this.actuator.playEffect('dual-rumble',{
        duration: Math.round(60*weight), weakMagnitude:.38*weight, strongMagnitude:.42*weight*weight,
      }).catch(()=>{});
    } catch { /* unsupported effect or device lost between poll and draw */ }
  }
  private env: InputEnv | null = null;
  private target: Target | null = null;
  private enabled = false;
  private cursor?: CursorPosition;
  private targeting?: SlotKey;
  private player?: ReplicatedEntity;
  private left?: { start: CursorPosition; dragging: boolean };
  /** move key → press order (larger = more recent); 0 = up */
  private readonly moveOrder: Record<MoveAction, number> = { forward: 0, back: 0, left: 0, right: 0 };
  private order = 0;
  private readonly keySlots = new Map<SlotKey, number>();
  private readonly mouseSlots = new Set<SlotKey>();
  private readonly padSlots = new Set<SlotKey>();
  private readonly pressed: SlotKey[] = [];
  private readonly slotEdges: NonNullable<ControlState['slotEdges']> = [];
  private lookX = 0;
  private lookY = 0;
  private zoom = 0;
  private pause = false;
  private lockTarget = false;
  private tallyAction: ControlState['tallyAction'];
  private interact = false;
  private padEngaged = false;
  private padPrev: boolean[] = [];
  private sampleMs = -1;
  private readonly pressUntil = new Map<SlotKey, number>();
  private lastDevice: 'kbm' | 'pad' = 'kbm';
  private layout: { get(code: string): string | undefined } | null = null;
  private readonly stick = { x: 0, y: 0 };
  private readonly listeners: [Target, string, Listener, AddEventListenerOptions | boolean | undefined][] = [];

  constructor(private readonly envFactory: () => InputEnv = browserEnv) {}

  get active(): boolean {
    return this.enabled || this.padEngaged;
  }

  get selectedSlot() { return this.targeting; }
  get usingMouse() { return this.active && this.lastDevice === 'kbm'; }

  private on(t: Target, type: string, fn: Listener, opts?: AddEventListenerOptions | boolean): void {
    t.addEventListener(type, fn, opts);
    this.listeners.push([t, type, fn, opts]);
  }

  attach(target: HTMLElement): void {
    this.detach();
    const env = this.envFactory();
    this.env = env;
    this.target = target;
    const w = env.window;
    const d = env.document;
    this.on(w, 'keydown', (e) => this.onKey(e as KeyboardEvent, true));
    this.on(w, 'keyup', (e) => this.onKey(e as KeyboardEvent, false));
    this.on(this.target, 'mousedown', (e) => this.onMouse(e as MouseEvent, true));
    this.on(w, 'mouseup', (e) => this.onMouse(e as MouseEvent, false));
    this.on(d, 'mousemove', (e) => this.onMove(e as MouseEvent));
    this.on(this.target, 'wheel', (e) => this.onWheel(e as WheelEvent), { passive: false });
    this.on(this.target, 'contextmenu', (e) => e.preventDefault());
    this.on(w, 'contextmenu', (e) => {
      if (this.active) e.preventDefault();
    });
    this.focused = true;
    this.on(w, 'focus', () => {this.focused=true;});
    this.on(w, 'blur', () => {this.focused=false;this.resetHeld();});
    this.on(d, 'visibilitychange', () => this.resetHeld());
    if (env.layoutMap) {
      env.layoutMap().then((m) => {
        if (this.env === env) this.layout = m;
      }, () => undefined);
    }
  }

  detach(): void {
    for (const [t, type, fn, opts] of this.listeners) t.removeEventListener(type, fn, opts as EventListenerOptions | boolean | undefined);
    this.listeners.length = 0;
    this.release();
    this.env = null;
    this.actuator = null;
    this.target = null;
    this.cursor = undefined;
  }

  capture(): void {
    if (!this.target) return;
    this.enabled = true;
    if (this.lastDevice === 'pad') this.padEngaged = true;
  }

  release(): void {
    this.enabled = this.padEngaged = false;
    this.player = undefined;
    this.resetHeld();
    this.clearEdges();
  }

  private needsClick(slot: SlotKey): boolean {
    if (this.autoArea) return false;
    const player = this.player;
    const def = player?.abilities.find(a => a.def.id === player.loadout[slot])?.def;
    return !!def && areaSkill(def, slot);
  }

  private onKey(e: KeyboardEvent, down: boolean): void {
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const action = this.bindings[e.code];
    if (!action) return;
    const live = this.active;
    if (action === 'pause') {
      if (!down || e.repeat) return;
      if (this.targeting) {
        e.preventDefault();
        this.targeting = this.left = undefined;
        return;
      }
      this.pause = true;
      return;
    }
    if (!live) {
      if (!down) this.release1(action);
      return;
    }
    e.preventDefault();
    this.lastDevice = 'kbm';
    if (!down) {
      this.release1(action);
      return;
    }
    if (e.repeat) return;
    if (isMove(action)) this.moveOrder[action] = ++this.order;
    else if (isSlot(action)) {
      if (this.needsClick(action)) {
        // Selection survives key-up. A later key replaces it without casting.
        this.targeting = action;
        this.left = undefined;
        return;
      }
      this.targeting = undefined;
      const held=this.slotHeld(action);
      this.keySlots.set(action, (this.keySlots.get(action) ?? 0) + 1);
      if (!held) this.press(action);
    } else if (action === 'jump') this.jump=true;
    else if (action === 'lockTarget') this.lockTarget = true;
    else if (action === 'tallyView') this.tallyAction = 'view';
    else if (action === 'tallyMode') this.tallyAction = 'next';
    else if (action === 'tallyPrevious') this.tallyAction = 'previous';
    else if (action === 'tallySpan') this.tallyAction = 'span';
    else if (action === 'interact') this.interact = true;
  }

  private release1(action: Action): void {
    if (isMove(action)) this.moveOrder[action] = 0;
    else if (isSlot(action)) {
      const held=this.keySlots.has(action);
      const n = (this.keySlots.get(action) ?? 0) - 1;
      if (n > 0) this.keySlots.set(action, n);
      else this.keySlots.delete(action);
      if (held && !this.slotHeld(action)) this.edge(action,false);
    }
  }

  private position(e: MouseEvent): CursorPosition {
    return {x: e.clientX, y: e.clientY};
  }

  private onMouse(e: MouseEvent, down: boolean): void {
    if (!this.active) return;
    this.lastDevice = 'kbm';
    this.cursor = this.position(e);
    const slot = this.bindings['Mouse' + e.button];
    if (e.button === 0) {
      if (down) {
        e.preventDefault();
        this.left = {start: this.cursor, dragging: false};
        return;
      }
      const left = this.left;
      this.left = undefined;
      if (!left || left.dragging || Math.hypot(this.cursor.x - left.start.x, this.cursor.y - left.start.y) >= DRAG_THRESHOLD) return;
      const cast = this.targeting;
      this.targeting = undefined;
      if (cast) this.press(cast, this.cursor);
      else if (slot && isSlot(slot)) {
        if (this.needsClick(slot)) this.targeting = slot;
        else this.press(slot, this.cursor);
      }
      return;
    }
    if (e.button === 2 && down && this.targeting) {
      e.preventDefault();
      this.targeting = this.left = undefined;
      return;
    }
    if (!slot) return;
    if (!isSlot(slot)) {
      this.onKey({code:'Mouse'+e.button,preventDefault:()=>e.preventDefault()} as KeyboardEvent,down);
      return;
    }
    if (!down) {
      if (this.mouseSlots.delete(slot) && !this.slotHeld(slot)) this.edge(slot,false);
      return;
    }
    e.preventDefault();
    if (this.needsClick(slot)) {
      this.targeting = slot;
      return;
    }
    if (!this.slotHeld(slot)) this.press(slot, this.cursor);
    this.mouseSlots.add(slot);
  }

  private onMove(e: MouseEvent): void {
    const previous = this.cursor;
    this.cursor = this.position(e);
    if (!this.active) return;
    this.lastDevice = 'kbm';
    const left = this.left;
    if (!left || !previous) return;
    if (!(e.buttons & 1)) {
      this.left = undefined;
      return;
    }
    const from = left.dragging ? previous : left.start;
    const dx = this.cursor.x - from.x, dy = this.cursor.y - from.y;
    if (!left.dragging && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
    left.dragging = true;
    if (!(Math.abs(dx) <= MAX_MOUSE_DELTA && Math.abs(dy) <= MAX_MOUSE_DELTA)) return;
    this.lookX += dx;
    this.lookY += dy;
  }

  private onWheel(e: WheelEvent): void {
    if (!this.active) return;
    e.preventDefault();
    this.zoom += wheelNotches(e.deltaY || e.deltaX, e.deltaMode);
  }

  private press(slot: SlotKey, click?: CursorPosition): void {
    this.edge(slot,true,click);
    if (!this.pressed.includes(slot)) this.pressed.push(slot);
  }

  private slotHeld(slot:SlotKey) {
    return this.keySlots.has(slot) || this.mouseSlots.has(slot) || this.padSlots.has(slot);
  }

  private edge(slot:SlotKey, down:boolean, click?:CursorPosition) {
    this.slotEdges.push({slot,down,dx:this.lookX,dy:this.lookY,...(click && {click})});
  }

  private resetHeld(): void {
    this.stopRumble();
    this.pressUntil.clear();
    this.left = this.targeting = undefined;
    this.lookX = this.lookY = 0;
    this.slotEdges.length = this.pressed.length = 0;
    this.moveOrder.forward = this.moveOrder.back = this.moveOrder.left = this.moveOrder.right = 0;
    this.keySlots.clear();
    this.mouseSlots.clear();
    this.padSlots.clear();
  }

  private clearEdges(): void {
    this.slotEdges.length = 0;
    this.pressed.length = 0;
    this.lookX = this.lookY = this.zoom = 0;
    this.jump=this.pause = this.lockTarget = this.interact = false;
    this.tallyAction = undefined;
  }

  /** polls the first connected standard gamepad; returns its move vector contribution */
  private pollPad(): { x: number; y: number } {
    const env = this.env;
    if (!env) return { x: 0, y: 0 };
    const now = env.now();
    const dt = this.sampleMs < 0 ? 0 : Math.min(0.1, Math.max(0, (now - this.sampleMs) / 1000));
    this.sampleMs = now;
    let pad: PadLike | null = null;
    for (const p of env.getGamepads()) {
      if (p && p.connected && p.mapping === 'standard') {
        pad = p;
        break;
      }
    }
    if (this.actuator !== pad?.vibrationActuator) {
      this.stopRumble();
      this.actuator = pad?.vibrationActuator;
    }
    if (!pad) {
      this.padSlots.clear();
      this.padPrev.length = 0;
      return { x: 0, y: 0 };
    }
    let any = false;
    const n = pad.buttons.length;
    for (let i = 0; i < n; i++) {
      const b = pad.buttons[i];
      const down = i === 6 || i === 7 ? b.value > TRIGGER_THRESHOLD : b.pressed;
      const was = this.padPrev[i] ?? false;
      this.padPrev[i] = down;
      if (down) any = true;
      const action = PAD_BINDINGS[i];
      if (!action) continue;
      if (action === 'pause') {
        if (down && !was) this.pause = true;
        continue;
      }
      if (!this.padEngaged && !(down && !was)) continue;
      if (isSlot(action)) {
        const held=this.slotHeld(action);
        if (down) this.padSlots.add(action);
        else this.padSlots.delete(action);
        if (down && !was && this.padEngaged && !held) this.press(action);
        if (!down && was && held && !this.slotHeld(action)) this.edge(action,false);
      } else if (down && !was && this.padEngaged) {
        if(action==='jump')this.jump=true;
        if (action === 'lockTarget') this.lockTarget = true;
        else if (action === 'tallyView') this.tallyAction = 'view';
        else if (action === 'tallyMode') this.tallyAction = 'next';
        else if (action === 'interact') this.interact = true;
      }
    }
    const L = radialDeadzone(pad.axes[0] ?? 0, pad.axes[1] ?? 0, LEFT_DEADZONE, 1, { x: 0, y: 0 });
    const Rs = radialDeadzone(pad.axes[2] ?? 0, pad.axes[3] ?? 0, RIGHT_DEADZONE, RIGHT_CURVE, this.stick);
    if (L.x !== 0 || L.y !== 0 || Rs.x !== 0 || Rs.y !== 0) any = true;
    if (any) {
      this.lastDevice = 'pad';
      this.targeting = this.left = undefined;
      if (!this.padEngaged && !this.pause) this.padEngaged = true;
    }
    if (!this.padEngaged) return { x: 0, y: 0 };
    this.lookX += Rs.x * PAD_LOOK_SPEED * dt;
    this.lookY += Rs.y * PAD_LOOK_SPEED * dt;
    // d-pad up/down: continuous zoom in/out (notches per second)
    if (pad.buttons[12]?.pressed) this.zoom -= PAD_ZOOM_RATE * dt;
    if (pad.buttons[13]?.pressed) this.zoom += PAD_ZOOM_RATE * dt;
    return { x: L.x, y: -L.y };
  }

  consume(player?: ReplicatedEntity): ControlState {
    if (player) this.player = player;
    if (player && (!player.alive || player.downed)) this.targeting = this.left = undefined;
    const pad = this.pollPad();
    const o = this.moveOrder;
    let mx = o.right > o.left ? 1 : o.left > o.right ? -1 : 0;
    let my = o.forward > o.back ? 1 : o.back > o.forward ? -1 : 0;
    if (!this.active) mx = my = 0;
    mx += pad.x;
    my += pad.y;
    const len = Math.hypot(mx, my);
    if (len > 1) {
      mx /= len;
      my /= len;
    }
    const held: Partial<Record<SlotKey, boolean>> = {};
    if (this.active) {
      for (const s of this.keySlots.keys()) held[s] = true;
      for (const s of this.mouseSlots) held[s] = true;
      for (const s of this.padSlots) held[s] = true;
    }
    const state: ControlState = {
      cameraMode: this.cameraMode,
      draggingCamera: !!this.left?.dragging,
      stickLook: this.lastDevice === 'pad',
      autoArea: this.autoArea,
      cursor: this.usingMouse ? this.cursor : undefined,
      targeting: this.targeting,
      tallyAction: this.tallyAction,
      moveX: mx,
      moveY: my,
      held,
      pressed: this.active ? this.pressed.slice() : [],
      slotEdges: this.active ? this.slotEdges.slice() : [],
      lookX: this.lookX,
      lookY: this.lookY,
      zoom: Math.max(-5, Math.min(5, this.zoom)),
      pause: this.pause,
      jump: this.active && this.jump,
      lockTarget: this.lockTarget,
      interact: this.interact,
    };
    // Start at consumption so even a complete tap between slow frames is visible once.
    for (const slot of state.pressed) this.pressUntil.set(slot, this.sampleMs + PRESS_CUE_MS);
    this.clearEdges();
    return state;
  }

  recentPress(slot: SlotKey): boolean {
    return this.sampleMs < (this.pressUntil.get(slot) ?? -1);
  }

  actionLabel(action: InputAction): string {
    const pad = this.lastDevice === 'pad';
    switch (action) {
      case 'move':
        if (pad) return 'L Stick';
        return ['forward', 'left', 'back', 'right'].map((a) => this.keyLabel(codeForSlot(a as Action,this.bindings) ?? '')).join(' ');
      case 'look':
        return pad ? 'R Stick' : tr('input.mouse');
      case 'zoom':
        return pad ? 'D-pad' : tr('input.wheel');
      case 'lockTarget':
        return pad ? 'R3' : this.keyLabel(codeForSlot(action,this.bindings) ?? '');
      case 'jump': return pad?'A':this.keyLabel(codeForSlot(action,this.bindings) ?? '');
      case 'interact': return pad?'Back':this.keyLabel(codeForSlot(action,this.bindings) ?? '');
      case 'pause':
        return pad ? 'Start' : this.keyLabel('Escape');
      case 'tallyView': if (pad) return 'D-pad ←'; break;
      case 'tallyMode': if (pad) return 'D-pad →'; break;
      case 'tallyPrevious': case 'tallySpan': break;
    }
    return this.keyLabel(codeForSlot(action, this.bindings) ?? '');
  }

  private keyLabel(code: string): string {
    if (!code) return '';
    if (code === 'Space' || code === 'Tab' || code === 'Escape' || code.startsWith('Arrow') || code.startsWith('Numpad') || code === 'Enter') return codeLabel(code);
    const printed = this.layout?.get(code);
    return printed && printed.trim() ? printed.toUpperCase() : codeLabel(code);
  }

  label(slot: SlotKey): string {
    if (this.lastDevice === 'pad') return PAD_LABELS[slot];
    const code = codeForSlot(slot,this.bindings);
    if (!code) return '';
    return this.keyLabel(code);
  }
}

export function createInput(env?: () => InputEnv): IInput {
  return new Input(env);
}

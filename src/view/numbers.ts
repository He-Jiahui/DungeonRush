import { FONT_STACK_CANVAS } from '../i18n/fonts';
import { NumberBudget, type NumberHit } from './numberBudget';
import type {Settings} from '../core/types';
import * as THREE from 'three';

export interface TextStyle {
  color: string;
  /** world height multiplier (1 ≈ 0.42 m) */
  size: number;
  stroke?: string;
}
export const TEXT_STYLES = {
  dealt: { color: '#fff4dc', size: 1 },
  bold: { color: '#fff9e8', size: 1 },
  quiet: { color: '#c5d5e2', size: .84 },
  dealtCrit: { color: '#ffd23a', size: 1.55, stroke: '#4a1800' },
  finisher: { color: '#ffdcaa', size: 1.15, stroke: '#621d11' },
  ally: { color: '#d9d2c4', size: 0.72 },
  dot: { color: '#ffb27a', size: 0.7 },
  hurt: { color: '#ff4a3a', size: 1.15, stroke: '#2a0000' },
  allyHurt: { color: '#ff9a8a', size: 0.75 },
  heal: { color: '#7dff9a', size: 0.95, stroke: '#00240c' },
  healCrit: { color: '#b6ffc8', size: 1.35, stroke: '#00240c' },
  absorb: { color: '#bfe4ff', size: 0.75 },
  callout: { color: '#9ff6ff', size: 0.85, stroke: '#00222a' },
  combo: { color: '#ffffff', size: 1.25, stroke: '#3a0050' },
  warn: { color: '#ff6a3a', size: 1.2, stroke: '#2a0000' },
} satisfies Record<string, TextStyle>;

const CW = 256;
const CH = 72;
const RISE = 1.8;
/** screen-space keep-out, in NDC: a small margin at every edge, plus the top-centre band where the target / boss frame sits */
const EDGE_MARGIN = 0.04;
const TOP_FRAME_HALF_W = 0.5;
const TOP_FRAME_DEPTH = 0.34;
/** the party frames (top-left) and objective tracker (top-right) occupy the outer columns down to about this depth */
const SIDE_PANEL_X = 0.62;
const SIDE_PANEL_DEPTH = 0.5;
/** anchors further off-screen than this are left to be culled instead of being pinned to the edge */
const OFFSCREEN_SLACK = 1.1;
const _ndc = new THREE.Vector3();

interface Floater {
  numberId: number;
  lane: number;
  count: number;
  actorWord: number;
  lastText: string;
  alpha: number;
  direction: number;
  sprite: THREE.Sprite;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  life: number;
  maxLife: number;
  vx: number;
  size: number;
  aspect: number;
  born: number;
  /** logical world anchor (rises and drifts); the sprite is drawn at this point clamped into the viewport */
  readonly anchor: THREE.Vector3;
}

/** pooled world-space numbers / callouts; at most `capacity` live, the oldest is recycled */
export class FloatingText {
  private readonly pool: Floater[] = [];
  private clock = 0;
  readonly budget = new NumberBudget();
  reduceMotion = false;
  shaderSamples() { return this.pool.map(slot => slot.sprite); }
  hit(h: NumberHit, mode: Settings['numberMode']) {
    this.budget.submit(h, mode);
  }
  constructor(parent: THREE.Object3D, capacity = 40) {
    for (let i = 0; i < capacity; i++) {
      const canvas = document.createElement('canvas');
      canvas.width = CW;
      canvas.height = CH;
      const ctx = canvas.getContext('2d') as CanvasRenderingContext2D;
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false, depthWrite: false });
      const sprite = new THREE.Sprite(mat);
      sprite.visible = false;
      sprite.renderOrder = 60;
      parent.add(sprite);
      this.pool.push({
        numberId: 0,
        lane: 0,
        count: 0,
        actorWord: -1,
        lastText: '',
        alpha: 1,
        direction: 1,
        sprite,
        ctx,
        tex,
        life: 0,
        maxLife: 1,
        vx: 0,
        size: 1,
        aspect: 1,
        born: 0,
        anchor: new THREE.Vector3(),
      });
    }
  }

  spawn(
    text: string,
    x: number,
    y: number,
    z: number,
    style: TextStyle,
    life: number,
    numberId = 0,
    alpha = 1,
    direction = 1,
    side = 0,
    actorWord = -1,
  ): Floater | undefined {
    if (!Number.isFinite(x + y + z) || this.pool.length === 0) return;
    let f = this.pool[0];
    for (const p of this.pool) {
      if (p.life <= 0) {
        f = p;
        break;
      }
      if (p.born < f.born) f = p;
    }
    if (actorWord >= 0) f = this.pool.find((p) => p.actorWord === actorWord && p.life > 0) ?? f;
    if (numberId) f = this.pool.find((p) => p.numberId === numberId) ?? f;
    f.actorWord = actorWord;
    const existing = numberId !== 0 && f.numberId === numberId;
    f.numberId = numberId;
    f.lane = 0;
    f.direction = direction;
    f.alpha = alpha;
    f.size = 0.42 * style.size;
    if (existing) {
      f.life = life;
      f.maxLife = Math.max(f.maxLife, life);
      if (text === f.lastText && f.ctx.fillStyle === style.color) return f;
    }
    f.lastText = text;
    const ctx = f.ctx;
    ctx.clearRect(0, 0, CW, CH);
    const px = 52;
    ctx.font = '900 ' + px + 'px ' + FONT_STACK_CANVAS;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9;
    ctx.strokeStyle = style.stroke ?? 'rgba(10,8,14,0.92)';
    ctx.strokeText(text, CW / 2, CH / 2 + 2, CW - 12);
    ctx.fillStyle = style.color;
    ctx.fillText(text, CW / 2, CH / 2 + 2, CW - 12);
    f.tex.needsUpdate = true;
    if (existing) return f;
    f.aspect = CW / CH;
    f.maxLife = f.life = Math.max(0.2, life);
    f.vx = side * 0.55;
    f.born = this.clock;
    f.anchor.set(x, y, z);
    f.sprite.position.copy(f.anchor);
    f.sprite.visible = true;
    return f;
  }

  /** text is scaled with camera distance (clamped) and kept inside the viewport, clear of the top-centre frame */
  update(realDt: number, camera: THREE.PerspectiveCamera): void {
    this.clock += realDt;
    this.budget.flush(this.clock);
    for (const f of this.pool)
      if (f.numberId && !this.budget.entries.some((e) => e.id === f.numberId)) {
        f.life = 0;
        f.numberId = 0;
        f.sprite.visible = false;
      }
    for (const h of this.budget.entries) {
      const style = h.killed && !h.crit && !h.received ? TEXT_STYLES.finisher : TEXT_STYLES[h.style as keyof typeof TEXT_STYLES];
      const size = (h.crit ? 1.2 : h.killed ? 1.1 : h.large ? 1 : h.style === 'quiet' ? .6 : .7) * h.alpha;
      const current = this.pool.find(f => f.numberId === h.id);
      if (current && current.count === h.n && current.size === .42 * size) {
        current.life = h.expires - this.clock;
        continue;
      }
      const text = (h.heal ? '+' : h.received ? '−' : '') + Math.round(h.amount) +
        (h.n >= (h.tick ? 2 : 3) ? ' ×' + h.n : '') + (h.killed ? '!' : '');
      const label = this.spawn(
        text,
        h.x,
        h.y,
        h.z,
        { ...style, size },
        h.expires - this.clock,
        h.id,
        h.alpha,
        h.received && !h.heal ? -1 : 1,
        h.heal || h.received ? -1 : 1,
      );
      if (label) {
        label.count = h.n;
        label.lane = h.lane;
      }
    }
    camera.updateMatrixWorld();
    const halfFovTan = Math.tan((camera.fov * Math.PI) / 360);
    for (const f of this.pool) {
      if (f.life <= 0) continue;
      // Number lifetimes are absolute budget expiries. Only free-standing callouts count down here.
      if (!f.numberId) f.life -= realDt;
      if (f.life <= 0) {
        f.sprite.visible = false;
        continue;
      }
      const frac = f.life / f.maxLife;
      const pop = this.reduceMotion ? 1 : 1 + Math.max(0, frac - 0.8) * 2.5;
      f.anchor.y += f.direction * RISE * realDt * (this.reduceMotion ? 0.4 : 1);
      f.anchor.addScaledVector(
        _ndc.setFromMatrixColumn(camera.matrixWorld, 0),
        f.vx * realDt * (this.reduceMotion ? 0.4 : 1),
      );
      const dist = Math.max(0.1, f.anchor.distanceTo(camera.position));
      const h = f.size * pop * Math.min(1.5, Math.max(0.4, dist / 10));
      f.sprite.scale.set(h * f.aspect, h, 1);
      this.clampToView(f, camera, dist, h, halfFovTan);
      (f.sprite.material as THREE.SpriteMaterial).opacity = f.alpha * Math.min(1, frac * 2.5);
    }
  }

  private clampToView(f: Floater, camera: THREE.PerspectiveCamera, dist: number, h: number, halfFovTan: number): void {
    _ndc.copy(f.anchor).project(camera);
    // behind the camera or degenerate: leave it at the anchor (depthTest is off, the frustum culls it)
    if (
      !Number.isFinite(_ndc.x + _ndc.y + _ndc.z) ||
      _ndc.z > 1 ||
      _ndc.z < -1 ||
      Math.abs(_ndc.x) > OFFSCREEN_SLACK ||
      _ndc.y < -OFFSCREEN_SLACK
    ) {
      f.sprite.position.copy(f.anchor);
      return;
    }
    const halfH = h / Math.max(1e-3, 2 * dist * halfFovTan);
    const halfW = (halfH * f.aspect) / Math.max(1e-3, camera.aspect);
    const xLim = Math.max(0, 1 - EDGE_MARGIN - halfW);
    let x = Math.min(xLim, Math.max(-xLim, _ndc.x));
    // Raising the anchor alone collapses simultaneous hits against the top HUD clamp.
    // Spread toward the free side, keeping the ground and the target's cast bar clear.
    if (f.lane) {
      const step = Math.min(xLim / 2, .42 / camera.aspect);
      const side = x + step > xLim ? -f.lane : x - step < -xLim ? f.lane : f.lane === 1 ? 1 : -1;
      x += side * step;
    }
    let yTop = 1 - EDGE_MARGIN - halfH;
    if (Math.abs(x) < TOP_FRAME_HALF_W + halfW) yTop = Math.min(yTop, 1 - TOP_FRAME_DEPTH - halfH);
    if (Math.abs(x) + halfW > SIDE_PANEL_X) yTop = Math.min(yTop, 1 - SIDE_PANEL_DEPTH - halfH);
    const y = Math.min(yTop, Math.max(-1 + EDGE_MARGIN + halfH, _ndc.y));
    if (x === _ndc.x && y === _ndc.y) {
      f.sprite.position.copy(f.anchor);
      return;
    }
    _ndc.x = x;
    _ndc.y = y;
    f.sprite.position.copy(_ndc.unproject(camera));
  }

  clear(): void {
    this.budget.clear();
    for (const f of this.pool) {
      f.numberId = 0;
      f.life = 0;
      f.sprite.visible = false;
    }
  }

  dispose(): void {
    for (const f of this.pool) {
      f.sprite.removeFromParent();
      f.tex.dispose();
      (f.sprite.material as THREE.SpriteMaterial).dispose();
    }
    this.pool.length = 0;
  }
}

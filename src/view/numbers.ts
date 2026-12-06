import * as THREE from 'three';

export interface TextStyle {
  color: string;
  /** world height multiplier (1 ≈ 0.42 m) */
  size: number;
  stroke?: string;
}
export const TEXT_STYLES = {
  dealt: { color: '#fff4dc', size: 1 },
  dealtCrit: { color: '#ffd23a', size: 1.55, stroke: '#4a1800' },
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

interface Floater {
  sprite: THREE.Sprite;
  ctx: CanvasRenderingContext2D;
  tex: THREE.CanvasTexture;
  life: number;
  maxLife: number;
  vx: number;
  size: number;
  aspect: number;
  born: number;
}

/** pooled world-space numbers / callouts; at most `capacity` live, the oldest is recycled */
export class FloatingText {
  private readonly pool: Floater[] = [];
  private clock = 0;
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
      this.pool.push({ sprite, ctx, tex, life: 0, maxLife: 1, vx: 0, size: 1, aspect: 1, born: 0 });
    }
  }

  spawn(text: string, x: number, y: number, z: number, style: TextStyle, life: number): void {
    if (!Number.isFinite(x + y + z) || this.pool.length === 0) return;
    let f = this.pool[0];
    for (const p of this.pool) {
      if (p.life <= 0) { f = p; break; }
      if (p.born < f.born) f = p;
    }
    const ctx = f.ctx;
    ctx.clearRect(0, 0, CW, CH);
    const px = 52;
    ctx.font = '900 ' + px + 'px system-ui, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 9;
    ctx.strokeStyle = style.stroke ?? 'rgba(10,8,14,0.92)';
    ctx.strokeText(text, CW / 2, CH / 2 + 2, CW - 12);
    ctx.fillStyle = style.color;
    ctx.fillText(text, CW / 2, CH / 2 + 2, CW - 12);
    f.tex.needsUpdate = true;
    f.aspect = CW / CH;
    f.size = 0.42 * style.size;
    f.maxLife = f.life = Math.max(0.2, life);
    f.vx = (Math.random() - 0.5) * 0.6;
    f.born = this.clock;
    f.sprite.position.set(x + (Math.random() - 0.5) * 0.6, y, z);
    f.sprite.visible = true;
  }

  /** camera position: text is scaled with distance (clamped) so close numbers never fill the screen */
  update(realDt: number, camera: THREE.Vector3): void {
    this.clock += realDt;
    for (const f of this.pool) {
      if (f.life <= 0) continue;
      f.life -= realDt;
      if (f.life <= 0) {
        f.sprite.visible = false;
        continue;
      }
      const frac = f.life / f.maxLife;
      const pop = 1 + Math.max(0, frac - 0.8) * 2.5;
      f.sprite.position.y += RISE * realDt;
      f.sprite.position.x += f.vx * realDt;
      const dist = f.sprite.position.distanceTo(camera);
      const h = f.size * pop * Math.min(1.5, Math.max(0.4, dist / 10));
      f.sprite.scale.set(h * f.aspect, h, 1);
      (f.sprite.material as THREE.SpriteMaterial).opacity = Math.min(1, frac * 2.5);
    }
  }

  clear(): void {
    for (const f of this.pool) {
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

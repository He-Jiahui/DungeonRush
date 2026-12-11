import type { DungeonLayout, Vec2 } from '../core/types';
import {greyWolfPhysics,type GreyWolfPhysics} from '../physics/greywolf';

const EPS = 1e-7;

/**
 * Grid queries over DungeonLayout.solid. Cells outside the grid count as solid, so nothing can leave the map.
 * All functions are allocation-light; positions are never mutated in place unless documented.
 */
export class Grid {
  source:GreyWolfPhysics|null;
  constructor(public layout: DungeonLayout) {this.source=greyWolfPhysics(layout);}
  replaceLayout(layout:DungeonLayout){this.layout=layout;this.source=greyWolfPhysics(layout);}

  private cellX(x: number): number {
    return Math.floor((x - this.layout.origin.x) / this.layout.cell);
  }
  private cellZ(z: number): number {
    return Math.floor((z - this.layout.origin.z) / this.layout.cell);
  }

  solidAt(c: number, r: number): boolean {
    const L = this.layout;
    if (c < 0 || r < 0 || c >= L.cols || r >= L.rows) return true;
    return L.solid[r * L.cols + c] !== 0;
  }

  /** circle (pos, radius) overlaps no solid cell; touching a cell edge is allowed */
  isWalkable(pos: Vec2, radius = 0): boolean {
    const x = pos.x;
    const z = pos.z;
    if (!Number.isFinite(x) || !Number.isFinite(z)) return false;
    if(this.source)return this.source.walkable(pos,radius);
    if (radius <= 0) return !this.solidAt(this.cellX(x), this.cellZ(z));
    const L = this.layout;
    const size = L.cell;
    const r2 = radius * radius - EPS;
    const c0 = this.cellX(x - radius);
    const c1 = this.cellX(x + radius);
    const r0 = this.cellZ(z - radius);
    const r1 = this.cellZ(z + radius);
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        if (!this.solidAt(c, r)) continue;
        const minX = L.origin.x + c * size;
        const minZ = L.origin.z + r * size;
        const dx = x < minX ? minX - x : x > minX + size ? x - minX - size : 0;
        const dz = z < minZ ? minZ - z : z > minZ + size ? z - minZ - size : 0;
        if (dx * dx + dz * dz < r2) return false;
      }
    }
    return true;
  }

  /**
   * Walks the cells crossed by the segment a→b (Amanatides–Woo DDA). Returns the distance along the segment
   * at which the first solid cell is entered, or -1 when the segment is clear.
   */
  private traverse(ax: number, az: number, bx: number, bz: number): number {
    const L = this.layout;
    const size = L.cell;
    const dx = bx - ax;
    const dz = bz - az;
    const len = Math.hypot(dx, dz);
    let c = this.cellX(ax);
    let r = this.cellZ(az);
    if (this.solidAt(c, r)) return 0;
    if (len < EPS) return -1;
    const endC = this.cellX(bx);
    const endR = this.cellZ(bz);
    const stepC = dx > 0 ? 1 : -1;
    const stepR = dz > 0 ? 1 : -1;
    const ux = dx / len;
    const uz = dz / len;
    const tDeltaX = ux !== 0 ? Math.abs(size / ux) : Infinity;
    const tDeltaZ = uz !== 0 ? Math.abs(size / uz) : Infinity;
    const nextX = L.origin.x + (stepC > 0 ? c + 1 : c) * size;
    const nextZ = L.origin.z + (stepR > 0 ? r + 1 : r) * size;
    let tMaxX = ux !== 0 ? (nextX - ax) / ux : Infinity;
    let tMaxZ = uz !== 0 ? (nextZ - az) / uz : Infinity;
    // bound the walk so a numerically odd segment can never loop forever
    let guard = Math.abs(endC - c) + Math.abs(endR - r) + 2;
    while (guard-- > 0 && (c !== endC || r !== endR)) {
      let t: number;
      if (tMaxX < tMaxZ) {
        t = tMaxX;
        c += stepC;
        tMaxX += tDeltaX;
      } else {
        t = tMaxZ;
        r += stepR;
        tMaxZ += tDeltaZ;
      }
      if (t > len) break;
      if (this.solidAt(c, r)) return Math.max(0, t);
    }
    return -1;
  }

  lineOfSight(a: Vec2, b: Vec2): boolean {
    if (!Number.isFinite(a.x + a.z + b.x + b.z)) return false;
    if(this.source)return this.source.sight(a,b);
    return this.traverse(a.x, a.z, b.x, b.z) < 0;
  }

  raycast(pos: Vec2, yaw: number, maxDist: number): number {
    if (!Number.isFinite(pos.x + pos.z + yaw) || !(maxDist > 0)) return 0;
    if(this.source)return this.source.ray(pos,yaw,maxDist);
    const bx = pos.x + Math.sin(yaw) * maxDist;
    const bz = pos.z + Math.cos(yaw) * maxDist;
    const hit = this.traverse(pos.x, pos.z, bx, bz);
    return hit < 0 ? maxDist : Math.min(hit, maxDist);
  }

  /** largest t in [0,1] such that pos + d·t is walkable (bisection; assumes pos itself is walkable) */
  furthest(px: number, pz: number, dx: number, dz: number, radius: number, out: Vec2): number {
    out.x = px + dx;
    out.z = pz + dz;
    if (this.isWalkable(out, radius)) return 1;
    let lo = 0;
    let hi = 1;
    for (let i = 0; i < 8; i++) {
      const mid = (lo + hi) / 2;
      out.x = px + dx * mid;
      out.z = pz + dz * mid;
      if (this.isWalkable(out, radius)) lo = mid;
      else hi = mid;
    }
    out.x = px + dx * lo;
    out.z = pz + dz * lo;
    return lo;
  }

  /**
   * Moves a circle by delta with wall sliding. Sub-steps keep every step shorter than half the body (and half a
   * cell), so even 60 m/s knockback cannot skip a one-cell wall. Mutates pos. Returns which axes were blocked.
   */
  moveCircle(pos: Vec2, dx: number, dz: number, radius: number, dt?:number): { blockedX: boolean; blockedZ: boolean } {
    const result = { blockedX: false, blockedZ: false };
    if (!Number.isFinite(dx) || !Number.isFinite(dz)) return result;
    if(this.source)return this.source.move(pos,dx,dz,radius,dt);
    const len = Math.hypot(dx, dz);
    if (len < 1e-9) return result;
    const maxStep = Math.max(0.05, Math.min(radius > 0 ? radius : 0.25, this.layout.cell) * 0.5);
    const n = Math.min(256, Math.ceil(len / maxStep));
    const sx = dx / n;
    const sz = dz / n;
    const probe: Vec2 = { x: 0, z: 0 };
    for (let i = 0; i < n; i++) {
      probe.x = pos.x + sx;
      probe.z = pos.z + sz;
      if (this.isWalkable(probe, radius)) {
        pos.x = probe.x;
        pos.z = probe.z;
        continue;
      }
      if (sx !== 0) {
        const tx = this.furthest(pos.x, pos.z, sx, 0, radius, probe);
        pos.x = probe.x;
        if (tx < 1) result.blockedX = true;
      }
      if (sz !== 0) {
        const tz = this.furthest(pos.x, pos.z, 0, sz, radius, probe);
        pos.z = probe.z;
        if (tz < 1) result.blockedZ = true;
      }
      if ((result.blockedX || sx === 0) && (result.blockedZ || sz === 0)) break;
    }
    return result;
  }

  /** closest walkable point for a circle of radius, searched outward ring by ring over cell centres */
  nearestWalkable(pos: Vec2, radius = 0): Vec2 {
    if(this.source && Number.isFinite(pos.x+pos.z)){
      const snapped=this.source.nearest(pos,radius);
      if(snapped)return snapped;
    }
    const L = this.layout;
    const px = Number.isFinite(pos.x) ? pos.x : L.spawn.x;
    const pz = Number.isFinite(pos.z) ? pos.z : L.spawn.z;
    const start = { x: px, z: pz };
    if (this.isWalkable(start, radius)) return start;
    const c0 = this.cellX(px);
    const r0 = this.cellZ(pz);
    const maxRing = Math.max(L.cols, L.rows);
    const cand: Vec2 = { x: 0, z: 0 };
    let best: Vec2 | null = null;
    let bestD = Infinity;
    let foundRing = -1;
    for (let ring = 0; ring <= maxRing; ring++) {
      if (foundRing >= 0 && ring > foundRing + 1) break;
      for (let r = r0 - ring; r <= r0 + ring; r++) {
        for (let c = c0 - ring; c <= c0 + ring; c++) {
          if (Math.max(Math.abs(c - c0), Math.abs(r - r0)) !== ring) continue;
          if (this.solidAt(c, r)) continue;
          cand.x = L.origin.x + (c + 0.5) * L.cell;
          cand.z = L.origin.z + (r + 0.5) * L.cell;
          if (!this.isWalkable(cand, radius)) continue;
          const d = (cand.x - px) ** 2 + (cand.z - pz) ** 2;
          if (d < bestD) {
            bestD = d;
            best = { x: cand.x, z: cand.z };
            if (foundRing < 0) foundRing = ring;
          }
        }
      }
    }
    if (!best) return start;
    // slide from the free cell centre back toward the requested point to land as close to it as possible
    this.moveCircle(best, px - best.x, pz - best.z, radius);
    return best;
  }
}

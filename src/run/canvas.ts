/**
 * A small raster canvas for hand-designed dungeon layouts. Rooms are carved as unions of primitive shapes in
 * cell coordinates (cell = 1 m, origin at world (0, 0)), then finish() derives the contract grids:
 * tiles (void / floor / wall), solid (walls, closed doors, blocking props) and room bounds.
 *
 * Solid props are only accepted where they cannot seal anything: the footprint keeps a walkable ring to the
 * walls and a wider ring to other solid props, and never lands on doors, entries, portals or pack anchors.
 */
import type { DoorDef, DungeonLayout, LightDef, PropDef, RoomDef, RoomKind, ThemeDef, Vec2 } from '../core/types';

/** free floor kept between a solid prop's footprint and the nearest wall */
const WALL_GAP = 1.5;
/** free floor kept between two solid props */
const PROP_GAP = 2.0;
/** cells in front of a doorway that stay free of solid props */
const DOOR_APRON = 3;

interface RoomDraft {
  id: string;
  kind: RoomKind;
  name: string;
  center: Vec2;
  entry: Vec2;
  portals: Vec2[];
}

export class LayoutCanvas {
  readonly cols: number;
  readonly rows: number;
  /** 1 = floor */
  readonly floor: Uint8Array;
  /** index of the room that carved the cell, -1 = doorway / none */
  readonly owner: Int16Array;
  readonly propSolid: Uint8Array;
  readonly doorCell: Uint8Array;
  readonly keepOut: Uint8Array;
  readonly doors: DoorDef[] = [];
  readonly props: PropDef[] = [];
  readonly lights: LightDef[] = [];
  private readonly drafts: RoomDraft[] = [];
  private current = -1;

  constructor(cols: number, rows: number) {
    this.cols = cols;
    this.rows = rows;
    const n = cols * rows;
    this.floor = new Uint8Array(n);
    this.owner = new Int16Array(n).fill(-1);
    this.propSolid = new Uint8Array(n);
    this.doorCell = new Uint8Array(n);
    this.keepOut = new Uint8Array(n);
  }

  // ───────────── rooms & carving ─────────────

  /** start carving a room; subsequent shape calls belong to it */
  room(id: string, kind: RoomKind, name: string, center: Vec2, entry: Vec2, portals: Vec2[] = []): void {
    this.drafts.push({ id, kind, name, center, entry, portals });
    this.current = this.drafts.length - 1;
    this.keepOutCircle(entry, 2.5);
    // boss rooms keep their centre clear for a large boss body
    this.keepOutCircle(center, kind === 'boss' || kind === 'miniboss' ? 6 : 2.5);
    for (const p of portals) this.keepOutCircle(p, 2.5);
  }

  /** carve cells [x0, x1) × [z0, z1) */
  rect(x0: number, z0: number, x1: number, z1: number): void {
    this.carveWhere(x0, z0, x1, z1, () => true);
  }

  /** rectangle with its four corners cut diagonally by ch cells (an angular octagon) */
  chamferRect(x0: number, z0: number, x1: number, z1: number, ch: number): void {
    this.carveWhere(x0, z0, x1, z1, (c, r) => {
      const dx = Math.min(c - x0, x1 - 1 - c);
      const dz = Math.min(r - z0, z1 - 1 - r);
      return dx + dz >= ch;
    });
  }

  /** rectangle with rounded corners of radius rad */
  roundedRect(x0: number, z0: number, x1: number, z1: number, rad: number): void {
    this.carveWhere(x0, z0, x1, z1, (c, r) => {
      const px = c + 0.5;
      const pz = r + 0.5;
      const qx = Math.max(x0 + rad - px, 0, px - (x1 - rad));
      const qz = Math.max(z0 + rad - pz, 0, pz - (z1 - rad));
      return qx * qx + qz * qz <= rad * rad;
    });
  }

  /** cells whose centres lie within r of (cx, cz) */
  circle(cx: number, cz: number, r: number): void {
    this.carveWhere(Math.floor(cx - r), Math.floor(cz - r), Math.ceil(cx + r), Math.ceil(cz + r), (c, rr) => {
      const dx = c + 0.5 - cx;
      const dz = rr + 0.5 - cz;
      return dx * dx + dz * dz < r * r;
    });
  }

  /** remove floor again (pools, chamfers inside a union) */
  cutCircle(cx: number, cz: number, r: number): void {
    for (let rr = Math.floor(cz - r); rr < Math.ceil(cz + r); rr++) {
      for (let c = Math.floor(cx - r); c < Math.ceil(cx + r); c++) {
        if (!this.inside(c, rr)) continue;
        const dx = c + 0.5 - cx;
        const dz = rr + 0.5 - cz;
        if (dx * dx + dz * dz < r * r) {
          const i = rr * this.cols + c;
          this.floor[i] = 0;
          this.owner[i] = -1;
        }
      }
    }
  }

  /**
   * A doorway joining two rooms: cells [x0, x1) × [z0, z1) become floor that is solid while the door is closed.
   * The longer side is the door's width; the party walks across the shorter side.
   */
  door(id: string, kind: DoorDef['kind'], x0: number, z0: number, x1: number, z1: number, open: boolean): void {
    const cells: number[] = [];
    for (let r = z0; r < z1; r++) {
      for (let c = x0; c < x1; c++) {
        if (!this.inside(c, r)) throw new Error('door ' + id + ' leaves the grid');
        const i = r * this.cols + c;
        this.floor[i] = 1;
        this.owner[i] = -1;
        this.doorCell[i] = 1;
        cells.push(i);
      }
    }
    const spanX = x1 - x0;
    const spanZ = z1 - z0;
    // walking direction is along the short side; yaw 0 faces +Z
    const yaw = spanX >= spanZ ? 0 : Math.PI / 2;
    this.doors.push({ id, cells, pos: { x: (x0 + x1) / 2, z: (z0 + z1) / 2 }, yaw, width: Math.max(spanX, spanZ), open, kind });
    for (let r = z0 - DOOR_APRON; r < z1 + DOOR_APRON; r++) {
      for (let c = x0 - DOOR_APRON; c < x1 + DOOR_APRON; c++) if (this.inside(c, r)) this.keepOut[r * this.cols + c] = 1;
    }
  }

  keepOutCircle(p: Vec2, r: number): void {
    for (let rr = Math.floor(p.z - r); rr < Math.ceil(p.z + r); rr++) {
      for (let c = Math.floor(p.x - r); c < Math.ceil(p.x + r); c++) {
        if (!this.inside(c, rr)) continue;
        const dx = c + 0.5 - p.x;
        const dz = rr + 0.5 - p.z;
        if (dx * dx + dz * dz < r * r) this.keepOut[rr * this.cols + c] = 1;
      }
    }
  }

  // ───────────── dressing ─────────────

  /**
   * Place a prop. With solidRadius > 0 it blocks movement and is only accepted where it keeps the clearance rules;
   * returns false (and places nothing) otherwise.
   */
  prop(kind: PropDef['kind'], pos: Vec2, yaw: number, scale: number, solidRadius = 0): boolean {
    if (!this.isFloor(pos)) return false;
    if (solidRadius <= 0) {
      this.props.push({ kind, pos: { x: pos.x, z: pos.z }, yaw, scale, solid: false });
      return true;
    }
    // indices of -1 are outside the grid and count as wall
    const foot = this.cellsWithin(pos, solidRadius + 0.25);
    for (const i of foot) {
      if (i < 0 || !this.floor[i] || this.doorCell[i] || this.keepOut[i] || this.propSolid[i]) return false;
    }
    for (const i of this.cellsWithin(pos, solidRadius + WALL_GAP)) if (i < 0 || !this.floor[i] || this.doorCell[i]) return false;
    for (const i of this.cellsWithin(pos, solidRadius + PROP_GAP)) if (i >= 0 && this.propSolid[i]) return false;
    for (const i of foot) this.propSolid[i] = 1;
    this.props.push({ kind, pos: { x: pos.x, z: pos.z }, yaw, scale, solid: true });
    return true;
  }

  light(pos: Vec2, height: number, color: number, intensity: number, radius: number, flicker = false): void {
    const l: LightDef = { pos: { x: pos.x, z: pos.z }, height, color, intensity, radius };
    if (flicker) l.flicker = true;
    this.lights.push(l);
  }

  isFloor(p: Vec2): boolean {
    const c = Math.floor(p.x);
    const r = Math.floor(p.z);
    return this.inside(c, r) && this.floor[r * this.cols + c] === 1;
  }

  // ───────────── output ─────────────

  finish(dungeonId: string, theme: ThemeDef, spawn: Vec2, spawnYaw: number): DungeonLayout {
    const { cols, rows } = this;
    const n = cols * rows;
    const tiles = new Uint8Array(n);
    const solid = new Uint8Array(n);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (this.floor[i]) {
          if (c === 0 || r === 0 || c === cols - 1 || r === rows - 1) throw new Error('floor touches the grid border');
          tiles[i] = 1;
          solid[i] = this.propSolid[i];
          continue;
        }
        solid[i] = 1;
        if (this.touchesFloor(c, r)) tiles[i] = 2;
      }
    }
    for (const d of this.doors) if (!d.open) for (const i of d.cells) solid[i] = 1;

    const rooms: RoomDef[] = this.drafts.map((d, idx) => {
      let minX = Infinity;
      let minZ = Infinity;
      let maxX = -Infinity;
      let maxZ = -Infinity;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (this.owner[r * cols + c] !== idx) continue;
          if (c < minX) minX = c;
          if (r < minZ) minZ = r;
          if (c + 1 > maxX) maxX = c + 1;
          if (r + 1 > maxZ) maxZ = r + 1;
        }
      }
      if (!Number.isFinite(minX)) throw new Error('room ' + d.id + ' carved no cells');
      return { id: d.id, kind: d.kind, name: d.name, minX, minZ, maxX, maxZ, center: d.center, entry: d.entry, portals: d.portals };
    });

    return {
      dungeonId,
      theme,
      cell: 1,
      cols,
      rows,
      origin: { x: 0, z: 0 },
      solid,
      tiles,
      rooms,
      doors: this.doors,
      props: this.props,
      lights: this.lights,
      spawn: { x: spawn.x, z: spawn.z },
      spawnYaw,
    };
  }

  // ───────────── internals ─────────────

  private inside(c: number, r: number): boolean {
    return c >= 0 && r >= 0 && c < this.cols && r < this.rows;
  }

  private carveWhere(x0: number, z0: number, x1: number, z1: number, test: (c: number, r: number) => boolean): void {
    if (this.current < 0) throw new Error('carve called before room()');
    for (let r = z0; r < z1; r++) {
      for (let c = x0; c < x1; c++) {
        if (!this.inside(c, r) || !test(c, r)) continue;
        const i = r * this.cols + c;
        if (this.floor[i]) continue; // first room to carve a cell keeps it
        this.floor[i] = 1;
        this.owner[i] = this.current;
      }
    }
  }

  private cellsWithin(p: Vec2, rad: number): number[] {
    const out: number[] = [];
    for (let r = Math.floor(p.z - rad); r <= Math.floor(p.z + rad); r++) {
      for (let c = Math.floor(p.x - rad); c <= Math.floor(p.x + rad); c++) {
        const dx = c + 0.5 - p.x;
        const dz = r + 0.5 - p.z;
        if (dx * dx + dz * dz >= rad * rad) continue;
        out.push(this.inside(c, r) ? r * this.cols + c : -1);
      }
    }
    return out;
  }

  private touchesFloor(c: number, r: number): boolean {
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const cc = c + dc;
        const rr = r + dr;
        if (this.inside(cc, rr) && this.floor[rr * this.cols + cc]) return true;
      }
    }
    return false;
  }
}

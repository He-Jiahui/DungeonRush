/**
 * A small raster canvas for hand-designed dungeon layouts. Rooms are carved as unions of primitive shapes in
 * cell coordinates (cell = 1 m, origin at world (0, 0)), then finish() derives the contract grids:
 * tiles (void / floor / wall / ledge), solid (walls, ledges, closed doors, blocking props), room bounds and, when the
 * blueprint uses it, the visual floor elevation.
 *
 * Solid props are only accepted where they cannot seal anything: the footprint keeps a walkable ring to the
 * walls and a wider ring to other solid props, and never lands on doors, entries, portals or pack anchors.
 *
 * Open-air features (all optional; a blueprint that never calls them produces exactly the layout it always did):
 * - ledges (tiles 3): parapets and the lips of drops. ledgeRect turns cells into ledges outright (a balustrade between
 *   two floors); openEdge makes the boundary cells of a rect ledges instead of walls (a terrace edge over the void).
 * - elevation: a room's base floor height (room meta `floor`), setElevation for rects, ramp for stairs. finish() gives
 *   walls and ledges the height of the highest floor they border and throws if two neighbouring walkable cells differ
 *   by more than MAX_FLOOR_STEP (bigger changes must be ramps or be split by a wall / ledge).
 */
import { MAX_FLOOR_STEP } from '../core/types';
import type { DoorDef, DungeonLayout, LightDef, PropDef, RoomDef, RoomKind, ThemeDef, Vec2 } from '../core/types';

/** free floor kept between a solid prop's footprint and the nearest wall */
const WALL_GAP = 1.5;
/** free floor kept between two solid props */
const PROP_GAP = 2.0;
/** cells in front of a doorway that stay free of solid props */
const DOOR_APRON = 3;

/**
 * Solid footprints of the big citadel props at scale 1 (metres): a radius for round props, half extents along the
 * prop's local X / Z for long ones (yaw rotates them). The view sizes its meshes to fit inside these.
 */
export const PROP_FOOTPRINTS = {
  column: { r: 0.9 },
  colossus: { r: 2.6 },
  fountain: { r: 2.6 },
  bell: { r: 2.2 },
  tree: { r: 1.1 },
  tomb: { hx: 0.7, hz: 1.3 },
  bookshelf: { hx: 2.0, hz: 0.55 },
  planter: { hx: 1.6, hz: 0.7 },
} as const satisfies Record<string, { r: number } | { hx: number; hz: number }>;
export type FootprintKind = keyof typeof PROP_FOOTPRINTS;

/** optional per-room metadata (RoomDef.zone / wallHeight / ceiling) and the room's base floor height */
export interface RoomMeta {
  zone?: string;
  wallHeight?: number;
  ceiling?: 'open' | 'hall';
  /** floor height (m) written into every cell this room carves; using it turns elevation output on */
  floor?: number;
}

interface RoomDraft {
  id: string;
  kind: RoomKind;
  name: string;
  center: Vec2;
  entry: Vec2;
  portals: Vec2[];
  meta?: RoomMeta;
}

/** signed distance from a cell centre to a footprint (negative inside) */
type Footprint = (x: number, z: number) => number;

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
  /** 1 = explicit ledge (ledgeRect) */
  readonly ledge: Uint8Array;
  /** 1 = a boundary cell here becomes a ledge instead of a wall (openEdge) */
  readonly edgeLedge: Uint8Array;
  /** floor height per cell (m); only emitted when usesElevation */
  readonly elev: Float32Array;
  private usesElevation = false;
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
    this.ledge = new Uint8Array(n);
    this.edgeLedge = new Uint8Array(n);
    this.elev = new Float32Array(n);
  }

  // ───────────── rooms & carving ─────────────

  /** start carving a room; subsequent shape calls belong to it */
  room(id: string, kind: RoomKind, name: string, center: Vec2, entry: Vec2, portals: Vec2[] = [], meta?: RoomMeta): void {
    this.drafts.push(meta ? { id, kind, name, center, entry, portals, meta } : { id, kind, name, center, entry, portals });
    if (meta?.floor !== undefined) this.usesElevation = true;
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
  door(id: string, kind: DoorDef['kind'], x0: number, z0: number, x1: number, z1: number, open: boolean, skin?: DoorDef['skin']): void {
    const cells: number[] = [];
    for (let r = z0; r < z1; r++) {
      for (let c = x0; c < x1; c++) {
        if (!this.inside(c, r)) throw new Error('door ' + id + ' leaves the grid');
        const i = r * this.cols + c;
        if (this.ledge[i]) throw new Error('door ' + id + ' crosses a ledge');
        this.floor[i] = 1;
        this.owner[i] = -1;
        this.doorCell[i] = 1;
        const h = this.currentFloor();
        if (h !== undefined) this.elev[i] = h;
        cells.push(i);
      }
    }
    const spanX = x1 - x0;
    const spanZ = z1 - z0;
    // walking direction is along the short side; yaw 0 faces +Z
    const yaw = spanX >= spanZ ? 0 : Math.PI / 2;
    this.doors.push({ id, cells, pos: { x: (x0 + x1) / 2, z: (z0 + z1) / 2 }, yaw, width: Math.max(spanX, spanZ), open, kind, ...(skin && { skin }) });
    for (let r = z0 - DOOR_APRON; r < z1 + DOOR_APRON; r++) {
      for (let c = x0 - DOOR_APRON; c < x1 + DOOR_APRON; c++) if (this.inside(c, r)) this.keepOut[r * this.cols + c] = 1;
    }
  }

  // ───────────── ledges & elevation ─────────────

  /** cells [x0, x1) × [z0, z1) become ledges (parapet / balustrade): never floor, solid in the sim, drawn waist-high */
  ledgeRect(x0: number, z0: number, x1: number, z1: number): void {
    for (let r = z0; r < z1; r++) {
      for (let c = x0; c < x1; c++) {
        if (!this.inside(c, r)) continue;
        const i = r * this.cols + c;
        if (this.doorCell[i]) throw new Error('ledge over door cell ' + c + ',' + r);
        this.floor[i] = 0;
        this.owner[i] = -1;
        this.ledge[i] = 1;
      }
    }
  }

  /** boundary cells inside [x0, x1) × [z0, z1) are ledges instead of walls: the floor there ends in a drop, not a wall */
  openEdge(x0: number, z0: number, x1: number, z1: number): void {
    for (let r = z0; r < z1; r++) for (let c = x0; c < x1; c++) if (this.inside(c, r)) this.edgeLedge[r * this.cols + c] = 1;
  }

  /** floor height h (m) for every cell of [x0, x1) × [z0, z1) */
  setElevation(x0: number, z0: number, x1: number, z1: number, h: number): void {
    this.usesElevation = true;
    for (let r = z0; r < z1; r++) for (let c = x0; c < x1; c++) if (this.inside(c, r)) this.elev[r * this.cols + c] = h;
  }

  /**
   * A stair / ramp over [x0, x1) × [z0, z1), rising linearly from fromH at the low end of `axis` to toH at the high end.
   * Cell k of n gets fromH + (toH - fromH) * (k + 0.5) / n, so the floors just outside the ramp at fromH and toH meet it
   * in half steps: with |toH - fromH| / n <= MAX_FLOOR_STEP the whole flight is walkable.
   */
  ramp(x0: number, z0: number, x1: number, z1: number, fromH: number, toH: number, axis: 'x' | 'z'): void {
    this.usesElevation = true;
    const n = axis === 'x' ? x1 - x0 : z1 - z0;
    if (n <= 0) throw new Error('empty ramp');
    for (let r = z0; r < z1; r++) {
      for (let c = x0; c < x1; c++) {
        if (!this.inside(c, r)) continue;
        const k = axis === 'x' ? c - x0 : r - z0;
        this.elev[r * this.cols + c] = fromH + ((toH - fromH) * (k + 0.5)) / n;
      }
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

  /** Fixed pieces can abut a ledge. Unlike scattered props, their exact positions are covered by route tests. */
  landmark(kind:PropDef['kind'],pos:Vec2,yaw:number,scale:number,radius:number) {
    const cells=this.cellsWithin(pos,radius+.25);
    if(cells.some(i=>i<0 || !this.floor[i] || this.doorCell[i] || this.propSolid[i])) throw Error(`Invalid ${kind} footprint at ${pos.x},${pos.z}`);
    for(const i of cells)this.propSolid[i]=1;
    this.props.push({kind,pos,yaw,scale,solid:true});
  }

  /**
   * Place a big citadel prop with its standard solid footprint (PROP_FOOTPRINTS × scale) under the same clearance
   * rules as prop(); returns false (and places nothing) where it does not fit.
   */
  place(kind: FootprintKind, pos: Vec2, yaw: number, scale = 1): boolean {
    if (!this.isFloor(pos)) return false;
    const f = PROP_FOOTPRINTS[kind];
    const fp: Footprint = 'r' in f ? circleFootprint(pos, f.r * scale) : boxFootprint(pos, yaw, f.hx * scale, f.hz * scale);
    const reach = 'r' in f ? f.r * scale : Math.hypot(f.hx, f.hz) * scale;
    if (!this.fits([{ fp, reach, pos }])) return false;
    this.rasterise(fp, pos, reach);
    this.props.push({ kind, pos: { x: pos.x, z: pos.z }, yaw, scale, solid: true });
    return true;
  }

  /**
   * A free-standing arch whose opening spans `span` metres across its local X axis. With pierRadius > 0 the two piers
   * (centred just outside the opening) are solid and both must pass the clearance rules; otherwise it is decoration.
   */
  arch(pos: Vec2, yaw: number, span: number, scale = 1, pierRadius = 0): boolean {
    if (!this.isFloor(pos)) return false;
    if (pierRadius > 0) {
      const off = span / 2 + pierRadius;
      const ax = Math.cos(yaw);
      const az = -Math.sin(yaw);
      const piers = [-1, 1].map((s) => ({ x: pos.x + ax * off * s, z: pos.z + az * off * s }));
      const parts = piers.map((p) => ({ fp: circleFootprint(p, pierRadius), reach: pierRadius, pos: p }));
      if (!piers.every((p) => this.isFloor(p)) || !this.fits(parts)) return false;
      for (const part of parts) this.rasterise(part.fp, part.pos, part.reach);
    }
    this.props.push({ kind: 'arch', pos: { x: pos.x, z: pos.z }, yaw, scale, solid: pierRadius > 0, span });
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
        if (this.ledge[i]) tiles[i] = 3;
        else if (this.touchesFloor(c, r)) tiles[i] = this.edgeLedge[i] ? 3 : 2;
      }
    }
    for (const d of this.doors) if (!d.open) for (const i of d.cells) solid[i] = 1;
    const elevation = this.usesElevation ? this.finishElevation(tiles) : undefined;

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
      const def: RoomDef = { id: d.id, kind: d.kind, name: d.name, minX, minZ, maxX, maxZ, center: d.center, entry: d.entry, portals: d.portals };
      if (d.meta?.zone !== undefined) def.zone = d.meta.zone;
      if (d.meta?.wallHeight !== undefined) def.wallHeight = d.meta.wallHeight;
      if (d.meta?.ceiling !== undefined) def.ceiling = d.meta.ceiling;
      return def;
    });

    const layout: DungeonLayout = {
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
    if (elevation) layout.elevation = elevation;
    return layout;
  }

  /**
   * Walls and ledges take the height of the highest floor they border; void cells sit at the lowest floor height
   * (the ground the drops fall to). Throws when two 4-neighbouring walkable cells differ by more than MAX_FLOOR_STEP.
   */
  private finishElevation(tiles: Uint8Array): Float32Array {
    const { cols, rows } = this;
    const out = new Float32Array(cols * rows);
    let lowest = Infinity;
    for (let i = 0; i < tiles.length; i++) if (tiles[i] === 1) lowest = Math.min(lowest, this.elev[i]);
    if (!Number.isFinite(lowest)) lowest = 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (tiles[i] === 1) {
          out[i] = this.elev[i];
          if (c + 1 < cols && tiles[i + 1] === 1) this.checkStep(i, i + 1);
          if (r + 1 < rows && tiles[i + cols] === 1) this.checkStep(i, i + cols);
          continue;
        }
        if (tiles[i] === 0) {
          out[i] = lowest;
          continue;
        }
        let top = -Infinity;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const cc = c + dc;
            const rr = r + dr;
            if (this.inside(cc, rr) && tiles[rr * cols + cc] === 1) top = Math.max(top, this.elev[rr * cols + cc]);
          }
        }
        out[i] = Number.isFinite(top) ? top : lowest;
      }
    }
    return out;
  }

  private checkStep(a: number, b: number): void {
    const d = Math.abs(this.elev[a] - this.elev[b]);
    if (d > MAX_FLOOR_STEP + 1e-4) {
      const at = (i: number): string => (i % this.cols) + ',' + Math.floor(i / this.cols);
      throw new Error('floor step of ' + d.toFixed(2) + ' m between cells ' + at(a) + ' and ' + at(b) + ' (max ' + MAX_FLOOR_STEP + ')');
    }
  }

  // ───────────── internals ─────────────

  private inside(c: number, r: number): boolean {
    return c >= 0 && r >= 0 && c < this.cols && r < this.rows;
  }

  private carveWhere(x0: number, z0: number, x1: number, z1: number, test: (c: number, r: number) => boolean): void {
    if (this.current < 0) throw new Error('carve called before room()');
    const h = this.currentFloor();
    for (let r = z0; r < z1; r++) {
      for (let c = x0; c < x1; c++) {
        if (!this.inside(c, r) || !test(c, r)) continue;
        const i = r * this.cols + c;
        if (this.floor[i] || this.ledge[i]) continue; // first room to carve a cell keeps it; ledges stay ledges
        this.floor[i] = 1;
        this.owner[i] = this.current;
        if (h !== undefined) this.elev[i] = h;
      }
    }
  }

  private currentFloor(): number | undefined {
    return this.current >= 0 ? this.drafts[this.current].meta?.floor : undefined;
  }

  /** the clearance rules of prop() for a footprint made of one or more parts (all must pass) */
  private fits(parts: { fp: Footprint; reach: number; pos: Vec2 }[]): boolean {
    for (const { fp, reach, pos } of parts) {
      for (const [i, d] of this.cellsNear(pos, reach + PROP_GAP + 1, fp)) {
        if (d < 0.25 && (i < 0 || !this.floor[i] || this.doorCell[i] || this.keepOut[i] || this.propSolid[i])) return false;
        if (d < WALL_GAP && (i < 0 || !this.floor[i] || this.doorCell[i])) return false;
        if (d < PROP_GAP && i >= 0 && this.propSolid[i]) return false;
      }
    }
    return true;
  }

  /** footprint cells (centre within 0.25 m of the shape, as prop() does for circles) become solid */
  private rasterise(fp: Footprint, pos: Vec2, reach: number): void {
    for (const [i, d] of this.cellsNear(pos, reach + 1, fp)) if (d < 0.25 && i >= 0) this.propSolid[i] = 1;
  }

  /** [cell index or -1 off the grid, footprint distance of the cell centre] for every cell within ext of pos */
  private cellsNear(pos: Vec2, ext: number, fp: Footprint): Array<[number, number]> {
    const out: Array<[number, number]> = [];
    for (let r = Math.floor(pos.z - ext); r <= Math.floor(pos.z + ext); r++) {
      for (let c = Math.floor(pos.x - ext); c <= Math.floor(pos.x + ext); c++) {
        out.push([this.inside(c, r) ? r * this.cols + c : -1, fp(c + 0.5, r + 0.5)]);
      }
    }
    return out;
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

function circleFootprint(p: Vec2, r: number): Footprint {
  return (x, z) => Math.hypot(x - p.x, z - p.z) - r;
}

/** a box of half extents (hx, hz) in the prop's local frame; yaw 0 faces +Z, so local X is (cos yaw, -sin yaw) */
function boxFootprint(p: Vec2, yaw: number, hx: number, hz: number): Footprint {
  const cos = Math.cos(yaw);
  const sin = Math.sin(yaw);
  return (x, z) => {
    const dx = x - p.x;
    const dz = z - p.z;
    const qx = Math.abs(dx * cos - dz * sin) - hx;
    const qz = Math.abs(dx * sin + dz * cos) - hz;
    return Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0);
  };
}

import { Matrix4, Vector3, type Bone, type Object3D } from 'three';

export interface ClothPanel {
  kind: 'cape' | 'skirt';
  anchor: number;
  columns: number;
  rows: number;
  bones: number[];
  rest: Vector3[];
  links: { a: number; b: number; length: number; stiffness: number }[];
}

export function clothLinks(rest: Vector3[], columns: number, rows: number, wrap: boolean): ClothPanel['links'] {
  const links: ClothPanel['links'] = [];
  const add = (a: number, b: number, stiffness: number) => links.push({ a, b, stiffness, length: rest[a].distanceTo(rest[b]) });
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const index = row * columns + column;
      const nextColumn = row * columns + (column + 1) % columns;
      if (column < columns - 1 || wrap) {
        add(index, nextColumn, 1);
        if (row + 1 < rows) {
          add(index, nextColumn + columns, .65);
          add(nextColumn, index + columns, .65);
        }
      }
      if (row + 1 < rows) add(index, index + columns, 1);
      if (row + 2 < rows) add(index, index + columns * 2, .26);
    }
  }
  return links;
}

const STEP = 1 / 60;
const toWorld = new Matrix4(), toLocal = new Matrix4();
const delta = new Vector3(), origin = new Vector3(), local = new Vector3(), drag = new Vector3();
const legStarts = [new Vector3(), new Vector3()];
const legEnds = [new Vector3(), new Vector3()];
const legAxis = new Vector3(), legPoint = new Vector3();
const restEdge = new Vector3(), posedEdge = new Vector3();

/** Small position-based cloth grids in world space. The first row follows the posed attachment. */
export class ClothMotion {
  private accumulator = 0;
  private initialized = false;
  private readonly lastOrigin = new Vector3();
  private lastYaw = 0;
  private readonly states;

  constructor(panels: readonly ClothPanel[]) {
    this.states = panels.map(panel => ({
      panel,
      points: panel.rest.map(() => new Vector3()),
      targets: panel.rest.map(() => new Vector3()),
      previous: panel.rest.map(() => new Vector3()),
      previousPin: panel.rest.map(() => new Vector3()),
    }));
  }

  reset(): void {
    this.initialized = false;
    this.accumulator = 0;
  }

  update(bones: Bone[], actor: Object3D, dt: number, ground: number, frozen: boolean): void {
    if (!this.states.length) return;
    const scale = actor.scale.x;
    origin.setFromMatrixPosition(actor.matrixWorld);
    const yaw = actor.rotation.y, cy = Math.cos(yaw), sy = Math.sin(yaw);
    const turn = Math.atan2(Math.sin(yaw - this.lastYaw), Math.cos(yaw - this.lastYaw));
    const reset = !this.initialized || origin.distanceToSquared(this.lastOrigin) > Math.max(1.2, scale) ** 2 || Math.abs(turn) > 1.7;
    if (!reset && (!dt || frozen)) return;
    drag.subVectors(this.lastOrigin, origin);
    drag.y = 0;
    drag.multiplyScalar(3.5 * STEP ** 2 / Math.max(dt, STEP / 4)).clampLength(0, .014 * scale);
    this.lastOrigin.copy(origin);
    this.lastYaw = yaw;
    this.initialized = true;
    const elapsed = Math.min(dt, STEP * 3);
    this.accumulator = reset ? 0 : this.accumulator + elapsed;
    const steps = Math.floor((this.accumulator + 1e-8) / STEP);
    this.accumulator -= steps * STEP;

    if (this.states.some(({ panel }) => panel.kind === 'skirt')) {
      for (const [side, thigh, knee] of [[0, 11, 12], [1, 13, 14]]) {
        legStarts[side].setFromMatrixPosition(bones[thigh].matrixWorld);
        legEnds[side].setFromMatrixPosition(bones[knee].matrixWorld).lerp(legStarts[side], -.65);
      }
    }
    for (const { panel, points, previous, previousPin, targets } of this.states) {
      const { anchor, rest, columns, links } = panel;
      toWorld.copy(bones[anchor].matrixWorld);
      toLocal.copy(toWorld).invert();
      const shoulderHeight = toWorld.elements[13], m=toWorld.elements;
      const upright=m[5]/Math.max(.001,Math.hypot(m[4],m[5],m[6]));
      const sag=panel.kind==='cape'?Math.max(0,Math.min(1,(.93-upright)/.55)):0;
      // Pins follow the animated shoulders. Lower rows tend toward world-down,
      // not toward the spine's local down: a crouching brute must not carry a horizontal cape.
      for (let i=0;i<rest.length;i++) {
        targets[i].copy(rest[i]).applyMatrix4(toWorld);
        if (!sag || i<columns) continue;
        const col=i%columns,row=Math.floor(i/columns)/(panel.rows-1);
        const dx=(rest[i].x-rest[col].x)*scale,dz=(rest[i].z-rest[col].z)*scale;
        local.copy(targets[col]); local.x+=dx*cy+dz*sy; local.z+=dz*cy-dx*sy;
        local.y+=(rest[i].y-rest[col].y)*scale;
        targets[i].lerp(local,.80*row*sag);
      }
      if (reset) {
        for (let i = 0; i < points.length; i++) {
          points[i].copy(targets[i]);
          previous[i].copy(points[i]);
          previousPin[i].copy(points[i]);
        }
      }

      for (let step = 0; step < steps; step++) {
        for (let i = 0; i < points.length; i++) {
          const point = points[i];
          if (i < columns) {
            local.copy(rest[i]).applyMatrix4(toWorld);
            point.copy(previousPin[i]).lerp(local, (step + 1) / steps);
            continue;
          }
          delta.subVectors(point, previous[i]).multiplyScalar(panel.kind === 'cape' ? .95 : .90);
          previous[i].copy(point);
          point.add(delta);
          if (panel.kind === 'cape') point.addScaledVector(drag, (i / points.length) ** 2);
          point.y -= 8.2 * scale * STEP ** 2;
          // Keep the tailored silhouette while allowing the hem to lag behind.
          point.lerp(targets[i], panel.kind === 'cape' ? .018 : .045);
        }
        for (let iteration = 0; iteration < 4; iteration++) {
          for (const { a, b, length, stiffness } of links) {
            if (b < columns && a < columns) continue;
            delta.subVectors(points[b], points[a]);
            const distance = delta.length();
            if (distance < 1e-6) continue;
            const freeA = a >= columns, freeB = b >= columns;
            delta.multiplyScalar((distance - length * scale) / distance * stiffness / (freeA && freeB ? 2 : 1));
            if (freeA) points[a].add(delta);
            if (freeB) points[b].sub(delta);
          }
          for (let i = columns; i < points.length; i++) {
            const point = points[i];
            if (panel.kind === 'cape') {
              local.copy(point).applyMatrix4(toLocal);
              // The back of the torso is an open plane, so the hem can also swing sideways.
              const limit = Math.min(-.025, rest[i].z + .10);
              const foldLimit = rest[i].y * .33;
              if (local.z > limit || local.y > foldLimit) {
                local.z = Math.min(local.z, limit);
                local.y = Math.min(local.y, foldLimit);
                point.copy(local).applyMatrix4(toWorld);
              }
            } else {
              for (let side = 0; side < 2; side++) {
                legAxis.subVectors(legEnds[side], legStarts[side]);
                const along = delta.subVectors(point, legStarts[side]).dot(legAxis) / Math.max(.0001, legAxis.lengthSq());
                legPoint.copy(legStarts[side]).addScaledVector(legAxis, Math.min(1, Math.max(0, along)));
                delta.subVectors(point, legPoint);
                const radius = .11 * scale, distance = delta.length();
                if (distance < radius) {
                  if (distance < .0001) delta.set(side === 0 ? -1 : 1, 0, 0);
                  point.copy(legPoint).addScaledVector(delta, radius / delta.length());
                }
              }
            }
            point.y = Math.max(point.y, ground + .025 * scale);
            if (panel.kind === 'cape') {
              const col=i%columns, drop=(rest[col].y-rest[i].y)*scale;
              const limit=shoulderHeight+.18*scale;
              point.y = Math.min(point.y,Math.max(ground+.025*scale,limit+sag*(Math.min(limit,points[col].y-.53*drop)-limit)));
            }
          }
        }
      }

      for (let i = 0; i < points.length; i++) {
        if (i < columns) {
          if (steps || reset) previousPin[i].copy(rest[i]).applyMatrix4(toWorld);
          bones[panel.bones[i]].position.copy(rest[i]);
        } else {
          bones[panel.bones[i]].position.copy(points[i]).applyMatrix4(toLocal);
        }
      }
      for (let i = 0; i < points.length; i++) {
        const bone = bones[panel.bones[i]];
        const neighbor = i + columns < points.length ? i + columns : i - columns;
        restEdge.subVectors(rest[neighbor], rest[i]);
        posedEdge.subVectors(bones[panel.bones[neighbor]].position, bone.position);
        if (restEdge.lengthSq() > 1e-6 && posedEdge.lengthSq() > 1e-6) {
          bone.quaternion.setFromUnitVectors(restEdge.normalize(), posedEdge.normalize());
        }
        bone.updateMatrixWorld();
      }
    }
  }
}

// adapted from StarKnightt/golden-line/src/structures/lineside.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from Leonxlnx/unsung-vale/src/world/arch/builder.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import * as T from 'three';
import { Writer } from './writer.js';
import { MeshBuilder, balustrade } from './vale-builder.js';
import { valeSurface } from './vale';
import type { Disposer } from '../util';

/** The sliding leaf follows the original door state. The mesh spans exactly the sim opening. */
export function gateLeaf(style: string | undefined, width: number, leaf: T.Group, d: Disposer) {
  if (style === 'town') {
    leaf.name = 'LanternTown iron gate';
    leaf.userData.span = width;
    return 3.4;
  }
  if (style === 'crag') {
    const b = new MeshBuilder();
    b.translate(-width / 2, 0, 0);
    balustrade(b, width, { height: 1.7, detail: 1 });
    const m = new T.Mesh(d.add(b.build()), valeSurface(d, 'architecture'));
    m.castShadow = true;
    leaf.add(m);
    return 2.1;
  }
  const w = new Writer(),
    count = Math.ceil(width / 2.7),
    step = width / count;
  for (let i = 0; i <= count; i++) {
    const x = -width / 2 + i * step;
    w.frustum(x, -0.45, 0, 0.14, 0.13, 0.12, 0.11, 1.56, { top: true, bottom: true });
    w.frustum(x, 1.11, 0, 0.12, 0.11, 0.045, 0.04, 0.075, {});
    if (i < count) for (const y of [0.52, 0.94]) w.cube(x + step / 2, y, 0.07, step + 0.04, 0.1, 0.034);
  }
  const m = new T.Mesh(d.add(w.geometry()), d.add(new T.MeshStandardMaterial({ color: 0x776a56, roughness: 0.94 })));
  m.castShadow = true;
  leaf.add(m);
  return 1.4;
}

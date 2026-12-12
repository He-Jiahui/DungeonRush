// adapted from Leonxlnx/unsung-vale/src/world/arch/sites.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import { terrace, arcade, bench, armillary, planter, trough, lantern } from './vale-kit.js';
import { balustrade, M } from './vale-builder.js';
// Metres in the terrace's local frame; the same footprint addresses the offline sky mask.
export const terraceSkyBounds={step:.32,minX:-24,minZ:-16,width:152,height:126};
export function dawnTerrace(q) {
  terrace(q, { w: 42, d: 26, depth: 36, rail: '', detail: 1 });
  // Railing along the valley edge, left open where the lookout joins.
  for (const sx of [-1, 1]) q.at(sx > 0 ? 7.2 : -21, 0, 12.75, 0, (g) => balustrade(g, 13.8, { detail: 1 }));
  // Round lookout bastion pushing out over the drop.
  q.at(0, 0, 13, 0, (g) => {
    g.mat_(M.ASHLAR).lathe(
      [
        [7.4, -36],
        [7.4, -0.75],
      ],
      24,
    );
    g.mat_(M.MARBLE).lathe(
      [
        [7.4, -0.75],
        [7.8, -0.6],
        [7.8, -0.3],
        [7.4, -0.3],
      ],
      24,
    );
    g.mat_(M.PAVING).lathe(
      [
        [7.4, -0.3],
        [7.4, 0],
        [0, 0],
      ],
      24,
    );
    g.mat_(M.GOLD).lathe(
      [
        [4.6, 0.012],
        [4.3, 0.014],
      ],
      32,
    );
    g.lathe(
      [
        [2.2, 0.012],
        [2.0, 0.014],
      ],
      24,
    );
    for (let k = 0; k < 7; k++) {
      if (k >= 2 && k <= 4) continue; // clear the central road exit
      const a0 = (k / 7) * Math.PI,
        a1 = ((k + 1) / 7) * Math.PI;
      const x0 = Math.cos(a0) * 7.05,
        z0 = Math.sin(a0) * 7.05,
        x1 = Math.cos(a1) * 7.05,
        z1 = Math.sin(a1) * 7.05;
      g.at(x0, 0, z0, Math.atan2(-(z1 - z0), x1 - x0), (r) =>
        balustrade(r, Math.hypot(x1 - x0, z1 - z0), { detail: 1 }),
      );
    }
  });
  for (const [dx, dz] of [
    [12.5, 20],
    [12.5, -20],
    [-12.5, 20],
    [-12.5, -20],
    [14.7, 6.3],
    [14.7, -6.3],
  ])
    q.at(-dz, 0, dx, 0, (g) => lantern(g));
  // Side arcades framing the view.
  for (const sx of [-1, 1])
    q.at(sx * 17.5, 0, -11, -Math.PI / 2, (g) =>
      arcade(g, 20, { bay: 5, colH: 5.2, detail: 1, colR: 0.36, grand: true }),
    );
  // Benches in the shade of the arcades, looking in across the terrace.
  for (const sx of [-1, 1])
    for (const bz of [-8.5, -3.5, 1.5, 6.5]) q.at(sx * 19.2, 0, bz, Math.PI / 2, (g) => bench(g, 2.4));
  // Armillary spheres either side of the way out to the lookout, and urns of flowers.
  for (const sx of [-1, 1]) q.at(sx * 12.6, 0, 7.4, sx * 0.5, (g) => armillary(g, 1.25));
  for (const [px, pz] of [
    [-20, 11.4],
    [20, 11.4],
    [-8.6, 11.4],
    [8.6, 11.4],
    [-7.2, -11.6],
    [7.2, -11.6],
    [-13.4, -2.5],
    [13.4, -2.5],
  ]) {
    let top = 0;
    q.at(px, 0, pz, 0, (g) => {
      top = planter(g, 0.72);
    });
  }
  // Flower beds in stone troughs along the balustrade, between the urns.
  for (const sx of [-1, 1]) {
    let top = 0;
    q.at(sx * 14.3, 0, 11.95, 0, (g) => {
      top = trough(g, 8.4);
    });
  }
}

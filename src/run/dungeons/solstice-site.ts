import type { LayoutCanvas } from '../canvas';
import {src_run_dungeons_solstice_survey as survey} from '../../objects/gameplayResources';

// The Avenue points back into the arena. The town and monument share metre units with the simulation.
export const solsticeSite = { x: 128, z: 31, scale: 0.68, yaw: (49.9 - 180) * Math.PI / 180 };

export function carveSolsticeSite(c: LayoutCanvas) {
  const { x, z, scale, yaw } = solsticeSite;
  c.circle(x, z, 17);
  c.rect(x - 4, z, x + 4, 52);
  const co = Math.cos(yaw), si = Math.sin(yaw);
  for (const [sx, sz, angle, halfWidth, halfDepth] of survey.feet) {
    const cx = x + scale * (co * sx + si * sz), cz = z + scale * (co * sz - si * sx);
    const a = yaw + angle, u = Math.cos(a), v = Math.sin(a);
    const radius = scale * Math.hypot(halfWidth, halfDepth) + .45;
    for (let j = Math.floor(cz - radius); j <= cz + radius; j++)
      for (let i = Math.floor(cx - radius); i <= cx + radius; i++) {
        const dx = i + .5 - cx, dz = j + .5 - cz, k = i + j * c.cols;
        if (c.floor[k] && Math.abs(dx*u-dz*v) < scale*halfWidth+.2 && Math.abs(dx*v+dz*u) < scale*halfDepth+.2)
          c.propSolid[k] = 1;
      }
  }
  // The altar and fallen Stone 55 enclose a sub-metre pocket inside the horseshoe.
  c.propSolid[(z * c.cols) + x + 1] = 1;
}

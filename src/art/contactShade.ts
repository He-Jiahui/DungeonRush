import type { BufferGeometry } from 'three';

// Directional depth stamps in bind space: nearby brows, layered lames and a collar
// can occlude diffuse bounce, but a sword across the room cannot darken the chest.
// Baked once into pigment on a shared template. No shadow maps or work per actor/frame.
const sky = [
  [0.76, 0.55, 0.37],
  [-0.76, 0.55, -0.37],
  [-0.37, 0.55, 0.76],
  [0.37, 0.55, -0.76],
];
export function bakeContactShade(geometry: BufferGeometry, height: number, low: boolean) {
  const pos = geometry.getAttribute('position'),
    normal = geometry.getAttribute('normal'),
    color = geometry.getAttribute('color'),
    idx = geometry.index;
  if (!idx || !color || !(height > 0)) return;
  const count = pos.count,
    edge = low ? 24 : 40,
    depth = new Float32Array(edge * edge),
    u = new Float32Array(count),
    v = new Float32Array(count),
    z = new Float32Array(count),
    blocked = new Float32Array(count);
  // Trim is not an occluder: a painted badge must never stamp a shadow onto its own cloth.
  const end = geometry.userData.contourRange?.indices ?? idx.count;
  const samples = low ? 2 : sky.length;
  for (let s = 0; s < samples; s++) {
    const [dx, dy, dz] = sky[s],
      hor = Math.hypot(dx, dz),
      rx = dz / hor,
      rz = -dx / hor,
      bx = dy * rz,
      by = hor,
      bz = -dy * rx;
    let left = Infinity,
      right = -Infinity,
      top = Infinity,
      bottom = -Infinity;
    for (let i = 0; i < count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        d = pos.getZ(i);
      u[i] = x * rx + d * rz;
      v[i] = x * bx + y * by + d * bz;
      z[i] = x * dx + y * dy + d * dz;
      left = Math.min(left, u[i]);
      right = Math.max(right, u[i]);
      top = Math.min(top, v[i]);
      bottom = Math.max(bottom, v[i]);
    }
    const scale = (edge - 2) / Math.max(right - left, bottom - top, 0.001);
    for (let i = 0; i < count; i++) {
      u[i] = (u[i] - left) * scale + 1;
      v[i] = (v[i] - top) * scale + 1;
    }
    depth.fill(-Infinity);
    for (let t = 0; t < end; t += 3) {
      const a = idx.getX(t),
        b = idx.getX(t + 1),
        c = idx.getX(t + 2),
        abx = u[b] - u[a],
        aby = v[b] - v[a],
        acx = u[c] - u[a],
        acy = v[c] - v[a],
        det = abx * acy - aby * acx;
      if (det < 0.012) continue;
      const x0 = Math.ceil(Math.min(u[a], u[b], u[c]) - 0.5),
        x1 = Math.floor(Math.max(u[a], u[b], u[c]) - 0.5);
      const y0 = Math.ceil(Math.min(v[a], v[b], v[c]) - 0.5),
        y1 = Math.floor(Math.max(v[a], v[b], v[c]) - 0.5);
      for (let y = y0; y <= y1; y++)
        for (let x = x0; x <= x1; x++) {
          const px = x + 0.5 - u[a],
            py = y + 0.5 - v[a],
            wb = (px * acy - py * acx) / det,
            wc = (abx * py - aby * px) / det;
          if (wb < 0 || wc < 0 || wb + wc > 1) continue;
          const at = y * edge + x,
            d = z[a] + wb * (z[b] - z[a]) + wc * (z[c] - z[a]);
          if (d > depth[at]) depth[at] = d;
        }
    }
    for (let i = 0; i < count; i++) {
      const facing = normal.getX(i) * dx + normal.getY(i) * dy + normal.getZ(i) * dz;
      if (facing <= 0) continue;
      const delta = (depth[Math.floor(v[i]) * edge + Math.floor(u[i])] - z[i]) / height;
      if (delta > 0.02 && delta < 0.22)
        blocked[i] += Math.min(1, (delta - 0.02) * 29, (0.22 - delta) * 8) * Math.sqrt(facing);
    }
  }
  for (let i = 0; i < count; i++) {
    const k = 1 - (0.46 * blocked[i]) / samples,
      up = Math.max(-1, Math.min(1, normal.getY(i))),
      bounce = 0.96 + 0.045 * up;
    // Cool the creases slightly without crushing the pigment or colouring hit emission.
    color.setXYZ(
      i,
      color.getX(i) * k * bounce,
      color.getY(i) * k * bounce,
      color.getZ(i) * (k + 0.1 * (1 - k)) * bounce,
    );
  }
}

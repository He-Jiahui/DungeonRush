import { withAtmosphere } from '../atmosphere';
import * as T from 'three';
import type { DungeonLayout, PropDef } from '../../core/types';
import type { Disposer } from '../util';
import { batch, picture, pose, prewarmOnEntry, track } from './assets';
import { campEdge, steppeHeight } from './steppe-land';

/** Only the solid wagon landmarks in the starting ring use the camp bake. */
export const isDroveWagon = (p: PropDef) => p.kind === 'crate' && p.solid && campEdge(p.pos.x, p.pos.z) < 0;

// Meshes come from the pinned LanternTown hand_cart and log_bowl generators, not a baked night frame.
// The packed corner normals, UVs and wear/AO-tinted pigment feed the same sun, IBL and shadow map as the field.
function readMesh(b: DataView, start: number) {
  const nv = b.getUint32(start, true),
    ni = b.getUint32(start + 4, true);
  let cursor = start + 8;
  const pos = new Float32Array(nv * 3),
    nrm = new Int8Array(nv * 3),
    tint = new Float32Array(nv * 3),
    uv = new Float32Array(nv * 2),
    surface = new Uint8Array(nv * 4),
    indices = new Uint16Array(ni);
  const color = new T.Color();
  for (let i = 0; i < nv; i++, cursor += 20) {
    color
      .setRGB(
        b.getUint8(cursor + 14) / 255,
        b.getUint8(cursor + 15) / 255,
        b.getUint8(cursor + 16) / 255,
        T.SRGBColorSpace,
      )
      .toArray(tint, i * 3);
    for (let j = 0; j < 3; j++) {
      pos[i * 3 + j] = b.getInt16(cursor + j * 2, true) * 0.001;
      nrm[i * 3 + j] = b.getInt8(cursor + 6 + j);
    }
    uv[i * 2] = T.DataUtils.fromHalfFloat(b.getUint16(cursor + 10, true));
    uv[i * 2 + 1] = T.DataUtils.fromHalfFloat(b.getUint16(cursor + 12, true));
    surface.set(
      [b.getUint8(cursor + 9), b.getUint8(cursor + 17), b.getUint8(cursor + 18), b.getUint8(cursor + 19)],
      i * 4,
    );
  }
  for (let i = 0; i < ni; i++, cursor += 2) indices[i] = b.getUint16(cursor, true);
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  g.setAttribute('normal', new T.BufferAttribute(nrm, 3, true));
  g.setAttribute('color', new T.BufferAttribute(tint, 3));
  g.setAttribute('uv', new T.BufferAttribute(uv, 2));
  g.setAttribute('campSurface', new T.BufferAttribute(surface, 4));
  g.setIndex(new T.BufferAttribute(indices, 1));
  g.computeBoundingBox();
  return { g, cursor };
}
export function droveCamp(l: DungeonLayout, root: T.Group, d: Disposer, time: T.IUniform) {
  if (typeof window === 'undefined') return;
  const abort = new AbortController();
  d.add({ dispose: () => abort.abort() });
  const map = picture(d, 'drove-materials');
  map.flipY = false;
  const material = d.add(new T.MeshStandardMaterial({ map, vertexColors: true, roughness: 1 }));
  material.onBeforeCompile = (s) => {
    withAtmosphere(s);
    s.uniforms.campTime = time;
    s.vertexShader =
      'attribute vec4 campSurface; varying vec4 vSurface;\n' +
      s.vertexShader.replace('#include <uv_vertex>', '#include <uv_vertex>\nvSurface=campSurface;');
    s.fragmentShader =
      'varying vec4 vSurface; uniform float campTime;\n' +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `vec2 cell=vec2(mod(vSurface.x,4.),floor(vSurface.x/4.));
          diffuseColor.rgb*=textureGrad(map,(cell+clamp(fract(vMapUv),.003,.997))*.25,dFdx(vMapUv)*.25,dFdy(vMapUv)*.25).rgb;`,
        )
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=max(.14,vSurface.y/255.);')
        .replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vSurface.z/255.;')
        .replace(
          '#include <emissivemap_fragment>',
          'totalEmissiveRadiance+=diffuseColor.rgb*(vSurface.w/16.)*(.94+.06*sin(campTime*4.2));',
        );
  };
  const height = steppeHeight(l);
  void track(
    (async () => {
      const r = await fetch('./hd/steppe/drove-camp.mesh.gz', { signal: abort.signal });
      if (!r.ok || !r.body) throw Error(`Camp mesh: HTTP ${r.status}`);
      const b = new DataView(
        await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(),
      );
      if (abort.signal.aborted) return;
      if (b.getUint32(0) !== 0x44524331) throw Error('Invalid camp mesh header');
      const cart = readMesh(b, 4);
      d.add(cart.g);
      const fire = readMesh(b, cart.cursor);
      d.add(fire.g);
      if (fire.cursor !== b.byteLength) throw Error('Invalid camp mesh length');
      const box = cart.g.boundingBox!,
        cx = (box.min.x + box.max.x) * 0.5,
        cz = (box.min.z + box.max.z) * 0.5;
      cart.g.translate(-cx, -box.min.y, -cz);
      const radius = 0.5 * Math.hypot(box.max.x - box.min.x, box.max.z - box.min.z);
      const wagons = l.props
        .filter(isDroveWagon)
        .map((p) =>
          pose(
            p.pos.x,
            height(p.pos.x, p.pos.z),
            p.pos.z,
            p.yaw - Math.atan2(p.pos.z - 24, p.pos.x - 44) - Math.PI / 2,
            p.scale / radius,
          ),
        );
      const m = batch(root, cart.g, material, wagons);
      if (m) {
        m.name = 'Drove wagons';
        prewarmOnEntry(m);
      }
      const f = batch(root, fire.g, material, [pose(44, height(44, 24) - 0.018, 24, 0.42, 1.15)]);
      if (f) {
        f.name = 'Wagon-ring fire';
        prewarmOnEntry(f);
      }
    })().catch((e) => {
      if (!abort.signal.aborted) throw e;
    }),
  ).catch((e) => console.error('Drove camp:', e));
}

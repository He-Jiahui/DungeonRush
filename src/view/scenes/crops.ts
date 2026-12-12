// WebGL port of the world-fixed rings and thin-blade lighting in StarKnightt/golden-line
// src/vegetation/{grass,shading,grass-geometry}.js, 279ad16b35cb5518c3bb581a433df336e0761625. See NOTICE §4.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { DungeonLayout } from '../../core/types';
import { hash2, smoothstep, valueNoise, type Disposer } from '../util';
import { picture } from './assets';
import { field } from './fields';
import { campEdge, cropCover, droveTrack, fordMoisture, steppeHeight } from './steppe-land';
import { withAtmosphere } from '../atmosphere';
import { floorCoverDepth } from './cover-depth';
import { wardWeight } from './solstice';
import { grassMid, wheatMid, wheatNear } from './wheat.js';

type Ring = { tile: number; divisions: number; inner: number; outer: number; overlap: number };
/** Share one draw object per ring and species. WebGPU builds instancing
 * bindings per object, so drawing recycled tiles separately stalls on first sight. */
export function cropBatch(root: T.Group, d: Disposer, geometry: T.BufferGeometry, material: T.Material,
  name: string, capacity: number, colored = true) {
  const mesh = d.add(new T.InstancedMesh(geometry, material, capacity));
  mesh.name = name;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  if (colored)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage);
  const matrix = new T.Matrix4(), frustum = new T.Frustum();
  const tiles: T.InstancedMesh[] = [], visible: T.InstancedMesh[] = [], previous: T.InstancedMesh[] = [];
  let dirty = true;
  mesh.count = 0;
  mesh.onBeforeRender = (_renderer, _scene, camera) => {
    matrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).multiply(mesh.matrixWorld);
    frustum.setFromProjectionMatrix(matrix, camera.coordinateSystem, camera.reversedDepth);
    visible.length = 0;
    for (const tile of tiles) if (tile.visible && frustum.intersectsSphere(tile.boundingSphere!)) visible.push(tile);
    if (!dirty && visible.length === previous.length && visible.every((tile, i) => tile === previous[i])) return;
    dirty = false;
    previous.length = 0;
    let count = 0;
    for (const tile of visible) {
      mesh.instanceMatrix.array.set(tile.instanceMatrix.array.subarray(0, tile.count * 16), count * 16);
      if (mesh.instanceColor)
        mesh.instanceColor.array.set(tile.instanceColor!.array.subarray(0, tile.count * 3), count * 3);
      count += tile.count;
      previous.push(tile);
    }
    mesh.count = count;
    if (count > 0) {
      mesh.instanceMatrix.clearUpdateRanges();
      mesh.instanceMatrix.addUpdateRange(0, count * 16);
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) {
        mesh.instanceColor.clearUpdateRanges();
        mesh.instanceColor.addUpdateRange(0, count * 3);
        mesh.instanceColor.needsUpdate = true;
      }
    }
  };
  root.add(mesh);
  return {
    tiles,
    invalidate() { dirty = true; },
  };
}

function cropMaterial(
  d: Disposer,
  atlas: T.Texture,
  time: T.IUniform,
  sun: T.Vector3,
  ring: Ring,
  wheat: boolean,
) {
  const m = d.add(
    new T.MeshStandardMaterial({ map: atlas, alphaTest: 0.5, side: T.DoubleSide, roughness: 0.92 }),
  );
  m.customProgramCacheKey = () => `drove:${wheat}:${ring.inner}:${ring.outer}`;
  m.userData.steppe = {kind:'crop', wheat, time, sun, range:new T.Vector3(ring.inner, ring.outer, ring.overlap)};
  const varying = 'varying vec4 stalk; varying vec3 soilColor; varying vec3 cropNormal;';
  m.onBeforeCompile = (s) => {
    withAtmosphere(s);
    Object.assign(s.uniforms, {
      windTime: time,
      fieldSun: { value: sun },
      ringRange: { value: new T.Vector3(ring.inner, ring.outer, ring.overlap) },
    });
    s.vertexShader =
      `${varying} attribute vec4 aBlade; attribute vec3 aTan; uniform float windTime; uniform vec3 fieldSun,ringRange;\n` +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        vec3 ctr=instanceMatrix[3].xyz; mat3 basis=mat3(instanceMatrix); float H=length(basis[1]);
        mat3 rot=mat3(normalize(basis[0]),vec3(0,1,0),normalize(basis[2])); vec3 eye=cameraPosition-ctr;
        float dist=max(length(eye),.01); vec3 viewDir=eye/dist; float rnd=fract(sin(dot(ctr.xz,vec2(.742,1.137)))*437.51);
        float t=max(aBlade.y,0.), part=aBlade.z; vec3 tangent=rot*aTan+vec3(0,.0001,0);
        vec3 side=cross(normalize(tangent),viewDir); side/=max(length(side),.05);
        float px=min(.031,dist*.00064);float width=part<.5?max(abs(aBlade.x)*.82,px):abs(aBlade.x)*.76*min(1.65,max(1.,px/.016));
        float wave=sin(dot(ctr.xz,vec2(.16,.095))-windTime*1.42+1.5*sin(ctr.z*.085-windTime*.63));
        float bend=(.085+.07*wave+.014*sin(windTime*4.4+aBlade.w*31.))*t*t*H;
        vec3 offset=side*sign(aBlade.x)*width+vec3(bend*.86,-bend*bend*.55/max(H,.12),bend*.51);
        transformed+=transpose(rot)*offset/vec3(length(basis[0]),H,length(basis[2]));
        float groundDist=length(eye.xz); float fadeIn=ringRange.x==0.?1.:smoothstep(ringRange.x,ringRange.x+ringRange.z,groundDist);
        float fadeOut=1.-smoothstep(ringRange.y-ringRange.z,ringRange.y,groundDist);
        if(rnd>fadeIn*fadeOut) transformed=vec3(0.);
        cropNormal=normalize(vec3(0,.9,0)+vec3(fieldSun.x,0.,fieldSun.z)*(.39+.30*t*wave)+vec3(viewDir.x,0.,viewDir.z)*.22+vec3(aBlade.w-.5,0.,rnd-.5)*.35);
        soilColor=instanceColor; stalk=vec4(t,part,rnd,.5+.5*wave);`,
      );
    s.fragmentShader =
      `${varying}\n` +
      s.fragmentShader
        .replace(
          '#include <map_fragment>',
          `vec4 sampleCrop=texture2D(map,vMapUv);
        diffuseColor.a*=clamp((sampleCrop.a-.4)/max(fwidth(sampleCrop.a),.03)+.5,0.,1.);
        float h=clamp(stalk.x,0.,1.), melt=smoothstep(34.,122.,length(vViewPosition));
        ${
          wheat
            ? `vec3 stalkColor=mix(vec3(.016,.01,.0025),vec3(.118,.069,.014),smoothstep(.04,.46,h));
        stalkColor=mix(stalkColor,vec3(.278,.161,.029),smoothstep(.46,.92,h));
        float ear=float(stalk.y>.5);
        stalkColor=mix(stalkColor,vec3(.47,.284,.051)*(.72+.3*h),ear);
        stalkColor*=mix(vec3(1.),vec3(.84,.76,.66),smoothstep(.86,.98,sampleCrop.g));`
            : `vec3 stalkColor=mix(vec3(.018,.029,.006),mix(vec3(.113,.163,.032),vec3(.28,.23,.067),stalk.z),smoothstep(.02,.9,h));`
        }
        stalkColor*= (.64+.44*stalk.z)*(.74+.37*stalk.w)*(.34+.95*sampleCrop.r);
        diffuseColor.rgb=mix(stalkColor,abs(soilColor)*(.64+.44*h),melt*.87);
        float awn=smoothstep(.62,.74,sampleCrop.g)*(1.-smoothstep(.86,.96,sampleCrop.g));
        float transport=h*h*(.13+.62*awn)*(1.-.86*melt);`,
        )
        .replace('#include <color_fragment>', '') // instanceColor is the underlying field pigment, not a tint multiplier.
        .replace('#include <normal_fragment_maps>', 'normal=normalize(mat3(viewMatrix)*cropNormal);')
        .replace(
          '#include <lights_fragment_begin>',
          T.ShaderChunk.lights_fragment_begin.replace(
            /(#if \( NUM_DIR_LIGHTS > 0 \)[\s\S]*?)(RE_Direct\( directLight,[^;]*;)/,
            `$1directLight.color*=mix(.2+.8*smoothstep(.28,.92,h),.88,melt);
        $2
        reflectedLight.directDiffuse+=directLight.color*diffuseColor.rgb*vec3(1.35,1.12,.5)*transport*(.24+pow(clamp(-dot(geometryViewDir,directLight.direction),0.,1.),3.));`,
          ),
        )
        .replace(
          '#include <aomap_fragment>',
          `#include <aomap_fragment>
        // Sky and warm ground bounce fill the shaded side of the thin crop (Golden Line, t=.24).
        vec3 skyFill=vec3(.42,.30,.16)*.68;
        reflectedLight.indirectDiffuse=(reflectedLight.indirectDiffuse+diffuseColor.rgb*skyFill)*mix(.40+.6*smoothstep(0.,.75,h),1.,melt);
        reflectedLight.directSpecular=vec3(0.); reflectedLight.indirectSpecular=vec3(0.);`,
        );
  };
  floorCoverDepth(m, 'soilColor.r >= 0.');
  return m;
}

/** Recycle world-anchored tiles only when the camera enters a new tile. Cells own their seed at every orbit/zoom. */
export function crops(
  l: DungeonLayout,
  root: T.Group,
  d: Disposer,
  time: T.IUniform,
  sun: T.Vector3,
  low: boolean,
  high: boolean,
  native = false,
) {
  const height = steppeHeight(l),
    atlas = picture(d, 'wheat', true);
  atlas.flipY = false;
  const mid = d.add(wheatMid(23, low ? 4 : 6)),
    far = d.add(wheatMid(31, 3, false)),
    turf = d.add(grassMid()),
    middleTurf = d.add(grassMid(47, 1));
  let near = low ? d.add(wheatMid(11, 6)) : undefined;
  if (!near) {
    const detail = wheatNear();
    near = d.add(mergeGeometries([detail.stems, detail.heads])!);
    detail.stems.dispose();
    detail.heads.dispose();
  }
  for (const g of [near, mid, far, turf, middleTurf]) {
    const normals = new Float32Array(g.getAttribute('position').count * 3);
    for (let i = 1; i < normals.length; i += 3) normals[i] = 1;
    g.setAttribute('normal', new T.BufferAttribute(normals, 3));
  }
  const rings: Ring[] = [
    { tile: 4, divisions: low ? 6 : high ? 13 : 12, inner: 0, outer: 11, overlap: 3 },
    { tile: 10, divisions: low ? 9 : 15, inner: 8, outer: 39, overlap: 3 },
    { tile: 20, divisions: 12, inner: 36, outer: 84, overlap: 3 },
  ];
  const mx = new T.Matrix4(),
    scale = new T.Vector3(),
    color = new T.Color();
  const updates = rings.map((ring, level) => {
    const { tile, divisions, outer } = ring,
      reach = Math.ceil(outer / tile),
      dim = reach * 2 + 1;
    const geometries = level === 0 ? [near, turf] : level === 1 ? [mid, middleTurf] : [far];
    const types = geometries.map((g, kind) => ({
      g,
      m: cropMaterial(d, atlas, time, sun, ring, kind === 0),
    }));
    const batches = native ? types.map(({g, m}, k) => cropBatch(root, d, g, m, k ? 'Drove turf' : 'Golden clumps',
      dim * dim * divisions * divisions)) : undefined;
    const slots = new Map<number, { x: number; z: number; meshes: T.InstancedMesh[] }>();
    let lastX = Infinity,
      lastZ = Infinity,
      viewX = Infinity,
      viewZ = Infinity;
    const showTiles = (eye: T.Vector3) => {
      // Reject boxes wholly inside/outside the annulus before submitting all their stalk triangles.
      for (const { x, z, meshes } of slots.values()) {
        const dx = Math.abs((x + 0.5) * tile - eye.x),
          dz = Math.abs((z + 0.5) * tile - eye.z),
          half = tile * 0.5;
        const active =
          Math.hypot(Math.max(0, dx - half), Math.max(0, dz - half)) <= ring.outer + 1 &&
          Math.hypot(dx + half, dz + half) >= ring.inner - 1;
        for (const m of meshes) m.visible = active && m.count > 0;
      }
    };
    return (eye: T.Vector3) => {
      const centerX = Math.floor(eye.x / tile),
        centerZ = Math.floor(eye.z / tile);
      const vx = Math.floor(eye.x),
        vz = Math.floor(eye.z);
      if (lastX === centerX && lastZ === centerZ) {
        if (vx !== viewX || vz !== viewZ) showTiles(eye);
        viewX = vx;
        viewZ = vz;
        return;
      }
      for (const batch of batches ?? []) batch.invalidate();
      lastX = centerX;
      lastZ = centerZ;
      viewX = vx;
      viewZ = vz;
      for (let iz = centerZ - reach; iz <= centerZ + reach; iz++)
        for (let ix = centerX - reach; ix <= centerX + reach; ix++) {
          const key = (((iz % dim) + dim) % dim) * dim + (((ix % dim) + dim) % dim);
          let slot = slots.get(key);
          if (slot?.x === ix && slot.z === iz) continue;
          if (!slot) {
            const meshes = types.map(({ g, m }, k) => {
              const mesh = new T.InstancedMesh(g, m, divisions * divisions);
              mesh.name = k ? 'Drove turf' : 'Golden clumps';
              mesh.receiveShadow = true;
              mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
              mesh.setColorAt(0, color);
              mesh.instanceColor!.setUsage(T.DynamicDrawUsage);
              if (batches) batches[k].tiles.push(mesh);
              else root.add(d.add(mesh));
              return mesh;
            });
            slot = { x: ix, z: iz, meshes };
            slots.set(key, slot);
          }
          slot.x = ix;
          slot.z = iz;
          const meshes = slot.meshes,
            counts = [0, 0];
          let minY = Infinity,
            maxY = -Infinity;
          for (let b = 0; b < divisions; b++)
            for (let a = 0; a < divisions; a++) {
              const cx = ix * divisions + a,
                cz = iz * divisions + b,
                step = tile / divisions;
              const x = (cx + 0.1 + 0.8 * hash2(cx, cz)) * step,
                z = (cz + 0.1 + 0.8 * hash2(cz + 13, cx)) * step;
              const i = Math.floor(z) * l.cols + Math.floor(x),
                on = x >= 0 && z >= 0 && x < l.cols && z < l.rows && l.tiles[i] === 1;
              if ((on && l.solid[i]) || wardWeight(x, z) > 0.3) continue;
              const track = droveTrack(x, z),
                edge = campEdge(x, z),
                y = height(x, z),
                damp = fordMoisture(x, z, y),
                cover = cropCover(x, z, track, edge) * (1 - damp),
                r = hash2(cx + 211, cz - 139);
              const wheel = Math.abs(track - 0.72),
                fire = Math.hypot(x - 44, z - 24);
              const grass =
                (1 - .93 * damp) * (.12 + .88 * smoothstep((track - .78) / 1.45)) *
                (0.20 + 0.74 * smoothstep((edge + 7) / 9)) *
                (0.55 + 0.60 * valueNoise(x * .22, z * .22)) *
                (0.08 + 0.92 * smoothstep((wheel - 0.14) / 0.65)) *
                smoothstep((fire - 1.15) / 0.9);
              const kind = r < cover ? 0 : 1;
              if (kind && (level === 2 || r > cover + (1 - cover) * grass)) continue;
              const v = hash2(cz, cx + 93);
              // Grain does not grow on the steep face of a gameplay terrace.
              if (!on && Math.hypot(height(x + 0.75, z) - y, height(x, z + 0.75) - y) > 0.42) continue;
              const H = kind
                ? (0.12 + 0.26 * smoothstep((edge + 4) / 9)) * (0.65 + 0.7 * v)
                : (0.74 + 0.19 * v) * (.79+.40*valueNoise(x*.078,z*.112)) * (on ? 0.79 : 1) * (level === 2 ? 0.8 : 1);
              const spread = kind ? 0.55 + 0.27 * v : 0.86 + 0.18 * v;
              mx.makeRotationY(v * 6.283)
                .scale(scale.set(spread, H, spread))
                .setPosition(x, y - 0.016, z);
              const mesh = meshes[kind];
              mesh.setMatrixAt(counts[kind], mx);
              color.setRGB(field(x, z, 1), field(x, z, 2), field(x, z, 3));
              // Encode the floor flag in the sign of the linear red pigment, leaving the instance stride unchanged.
              if (!on) color.r = -Math.max(0.00001, color.r);
              mesh.setColorAt(counts[kind]++, color);
              minY = Math.min(minY, y);
              maxY = Math.max(maxY, y);
            }
          for (const [k, mesh] of meshes.entries()) {
            mesh.visible = !!counts[k];
            mesh.count = counts[k];
            mesh.instanceMatrix.needsUpdate = true;
            mesh.instanceColor!.needsUpdate = true;
            if (counts[k]) {
              const sphere = (mesh.boundingSphere ??= new T.Sphere());
              sphere.center.set((ix + 0.5) * tile, (minY + maxY + 1) * 0.5, (iz + 0.5) * tile);
              sphere.radius = Math.hypot(tile * 0.7072, (maxY - minY) * 0.5) + 1.8;
            }
          }
        }
      showTiles(eye);
    };
  });
  const updateWindow = (eye: T.Vector3) => {
    for (const update of updates) update(eye);
  };
  // Build the initial window during scene setup so the normal renderer warm-up sees the crop materials.
  updateWindow(new T.Vector3(l.spawn.x, 0, l.spawn.z));
  return updateWindow;
}

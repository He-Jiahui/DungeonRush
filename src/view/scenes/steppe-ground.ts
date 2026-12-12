import { artMap } from '../astraTexture';
import { withAtmosphere } from '../atmosphere';
// Adapted from StarKnightt/golden-line/src/render/terrain-material.js at 279ad16b35cb5518c3bb581a433df336e0761625
// and MeltTheManual/stonehenge-solstice/index.html at fa8720e58d437c9aee07043b21b7658d536e669e. See NOTICE §4.
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import { valueNoise, type Disposer } from '../util';
import { field } from './fields';
import { bakeNoise } from './sarsen.js';
import { campEdge, cropCover, droveTrack, fordMoisture, steppeHeight } from './steppe-land';
import { steppeSurfaceGLSL } from './steppe-surface.js';
import { wardAtlas } from './ward-atlas';
import { addTerrainTiles } from './terrain-tiles';
import { steppeContact } from './steppe-groves';
import { wardTrailDistance } from './ward-turf';
import { wardWeight } from './solstice';

export function steppeGround(l: DungeonLayout, root: T.Group, d: Disposer, detailed = true) {
  const height = steppeHeight(l), contact=steppeContact(l),
    pigment: number[] = [],
    surface: number[] = [],
    habitat: number[] = [],
    p: number[] = [],
    idx: number[] = [];
  const axis = (extent: number) => [
    ...Array.from({ length: 45 }, (_, i) => -360 + i * 8),
    ...Array.from({ length: extent + 1 }, (_, i) => i),
    ...Array.from({ length: 50 }, (_, i) => extent + 8 + i * 8),
  ];
  const xs = axis(l.cols),
    zs = axis(l.rows);
  for (const [i, x] of xs.entries())
    for (const [j, z] of zs.entries()) {
      const y = height(x, z), moisture = fordMoisture(x, z, y);
      p.push(x, y - 0.025, z);
      pigment.push(field(x, z, 1), field(x, z, 2), field(x, z, 3));
      const track = droveTrack(x, z),
        edge = campEdge(x, z);
      const ward=wardWeight(x,z);
      surface.push(ward ? T.MathUtils.lerp(track,wardTrailDistance(x,z),ward) : track, edge,
        cropCover(x, z, track, edge) * (1 - moisture), contact(x,z));
      // Continuous metre-scale UV offsets travel with the tile edges. Four bytes per shared vertex.
      habitat.push(Math.round(255 * moisture), Math.round(255 * ward),
        Math.round(255 * valueNoise(x * .18, z * .18)), Math.round(255 * valueNoise(x * .13 + 34, z * .13)));
      const k = i * zs.length + j;
      if (i + 1 < xs.length && j + 1 < zs.length)
        idx.push(k, k + 1, k + zs.length, k + 1, k + zs.length + 1, k + zs.length);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(pigment, 3));
  g.setAttribute('fieldCover', new T.Float32BufferAttribute(surface, 4));
  g.setAttribute('fieldHabitat', new T.Uint8BufferAttribute(habitat, 4, true));
  g.setIndex(idx);
  g.computeVertexNormals();
  const [noise, relief] = bakeNoise();
  d.add(noise);
  d.add(relief);
  const m = d.add(new T.MeshStandardMaterial({ roughness: 0.96, vertexColors: true }));
  const road = artMap(d, 'overlay.road');
  const uniforms = { ...wardAtlas(d, detailed, noise, relief), soilNoise: { value: noise },
    soilRelief: { value: relief }, roadPigment: { value: road.texture }, roadReady: road.ready };
  m.userData.steppe = { kind:'earth', uniforms };
  m.onBeforeCompile = (s) => {
    withAtmosphere(s);
    Object.assign(s.uniforms, uniforms);
    s.vertexShader =
      'attribute vec4 fieldCover,fieldHabitat; varying vec4 cover,habitat; varying vec3 soilP,soilN,fieldTint;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nsoilP=position; soilN=normal; cover=fieldCover; habitat=fieldHabitat; fieldTint=color;',
      );
    s.fragmentShader = steppeSurfaceGLSL + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', 'vec4 earth=ashwindPaint(); diffuseColor.rgb=earth.rgb;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=earth.a;')
      .replace('#include <normal_fragment_maps>', 'vec4 grain=ashwindDetail(); normal=normalize(normal+mat3(viewMatrix)*grain.xyz);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=grain.a;');
  };
  addTerrainTiles(root,d,g,zs.length,m,'Drove terrain',false);
}

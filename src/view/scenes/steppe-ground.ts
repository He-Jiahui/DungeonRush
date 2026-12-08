import { artMap } from '../astraTexture';
import { field } from './fields';
// adapted from StarKnightt/golden-line/src/render/terrain-material.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from MeltTheManual/stonehenge-solstice/index.html at fa8720e58d437c9aee07043b21b7658d536e669e
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import type { Disposer } from '../util';
import { bakeNoise } from './sarsen.js';
import { terrainApron } from './apron';
export function steppeGround(l: DungeonLayout, root: T.Group, d: Disposer) {
  const height = terrainApron(l, (x, z) => field(x, z, 0), 12),
    pigment: number[] = [],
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
      p.push(x, height(x, z) - 0.025, z);
      pigment.push(field(x, z, 1), field(x, z, 2), field(x, z, 3));
      const k = i * zs.length + j;
      if (i + 1 < xs.length && j + 1 < zs.length)
        idx.push(k, k + 1, k + zs.length, k + 1, k + zs.length + 1, k + zs.length);
    }
  const g = d.add(new T.BufferGeometry());
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(pigment, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const [noise, relief] = bakeNoise();
  d.add(noise);
  d.add(relief);
  const m = d.add(new T.MeshStandardMaterial({ roughness: 0.95, vertexColors: true }));
  const road = artMap(d, 'overlay.road');
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { soilNoise: { value: noise }, soilRelief: { value: relief }, roadPigment: { value: road.texture }, roadReady: road.ready });
    s.vertexShader =
      'varying vec2 gp;\n' +
      s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ngp=position.xz;');
    s.fragmentShader =
      'varying vec2 gp;uniform sampler2D soilNoise,soilRelief,roadPigment;uniform float roadReady;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
    vec4 large=texture2D(soilNoise,gp*.013),mid=texture2D(soilNoise,gp*.11+.37),small=texture2D(soilNoise,gp*.83+.11),fine=texture2D(soilNoise,gp*3.9);
    float ward=1.-smoothstep(22.,34.,min(length(gp-vec2(128,74)),length(gp-vec2(44,162))));
    float row=abs(cos((gp.x*4.-gp.y)*.25*.19635)),drill=1.-smoothstep(.94,.99,row);
    vec3 soil=vec3(.135,.105,.068)*(.7+.6*fine.g);vec3 turf=mix(vec3(.045,.073,.013),vec3(.15,.196,.045),large.g)*(.74+.52*small.g)*(.8+.4*fine.r);
    float chalk=smoothstep(.65,.84,mid.r*.45+small.g*.35+fine.r*.2);turf=mix(turf,vec3(.275,.245,.195),chalk*.7);
    diffuseColor.rgb=mix(diffuseColor.rgb*mix(.73,1.14,drill)*(.75+.45*large.g)*(.85+.28*small.b),turf,ward);
    // Only the existing worn Drove Road, inside its authored length. Keep the source albedo and relief.
    float lane=1.-smoothstep(1.5,3.1,abs(gp.x-44.-1.2*sin(gp.y*.14)));
    lane*=smoothstep(12.,18.,gp.y)*(1.-smoothstep(64.,70.,gp.y))*(1.-ward);
    if(roadReady*lane>0.){
      float chalkDetail=dot(texture2D(roadPigment,gp*.23).rgb,vec3(.2126,.7152,.0722));
      diffuseColor.rgb*=1.+roadReady*lane*(clamp(chalkDetail*1.8,0.,1.)-.45)*.30;
    }`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          'normal=normalize(normal+mat3(viewMatrix)*vec3(texture2D(soilRelief,gp*.7).r-.5,0.,texture2D(soilRelief,gp*.7).g-.5)*.42);',
        );
  };
  const land = new T.Mesh(g, m);
  land.receiveShadow = true;
  root.add(land);
}

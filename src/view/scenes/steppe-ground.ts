import { artMap } from '../astraTexture';
import { withAtmosphere } from '../atmosphere';
// Adapted from StarKnightt/golden-line/src/render/terrain-material.js at 279ad16b35cb5518c3bb581a433df336e0761625
// and MeltTheManual/stonehenge-solstice/index.html at fa8720e58d437c9aee07043b21b7658d536e669e. See NOTICE §4.
import * as T from 'three';
import type { DungeonLayout } from '../../core/types';
import type { Disposer } from '../util';
import { field } from './fields';
import { bakeNoise } from './sarsen.js';
import { campEdge, cropCover, droveTrack, steppeHeight } from './steppe-land';
import { addTerrainTiles } from './terrain-tiles';
import { steppeContact } from './steppe-groves';
import { wardTrailDistance } from './ward-turf';
import { wardWeight } from './solstice';

export function steppeGround(l: DungeonLayout, root: T.Group, d: Disposer) {
  const height = steppeHeight(l), contact=steppeContact(l),
    pigment: number[] = [],
    surface: number[] = [],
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
      const track = droveTrack(x, z),
        edge = campEdge(x, z);
      const ward=wardWeight(x,z);
      surface.push(ward ? T.MathUtils.lerp(track,wardTrailDistance(x,z),ward) : track, edge, cropCover(x, z, track, edge), contact(x,z));
      const k = i * zs.length + j;
      if (i + 1 < xs.length && j + 1 < zs.length)
        idx.push(k, k + 1, k + zs.length, k + 1, k + zs.length + 1, k + zs.length);
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(pigment, 3));
  g.setAttribute('fieldCover', new T.Float32BufferAttribute(surface, 4));
  g.setIndex(idx);
  g.computeVertexNormals();
  const [noise, relief] = bakeNoise();
  d.add(noise);
  d.add(relief);
  const m = d.add(new T.MeshStandardMaterial({ roughness: 0.96, vertexColors: true }));
  const road = artMap(d, 'overlay.road');
  m.userData.steppe = { kind:'earth', noise, relief, road };
  m.onBeforeCompile = (s) => {
    withAtmosphere(s);
    Object.assign(s.uniforms, { soilNoise: { value: noise }, soilRelief: { value: relief }, roadPigment: { value: road.texture }, roadReady: road.ready });
    s.vertexShader =
      'attribute vec4 fieldCover; varying vec4 cover; varying vec2 gp; varying vec2 bank;\n' +
      s.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ngp=position.xz; cover=fieldCover; bank=vec2(position.y,normal.y);',
      );
    s.fragmentShader =
      'varying vec4 cover; varying vec2 gp; varying vec2 bank; uniform sampler2D soilNoise,soilRelief,roadPigment;uniform float roadReady;\n' +
      s.fragmentShader
        .replace(
          '#include <color_fragment>',
          `#include <color_fragment>
        vec4 n2=texture2D(soilNoise,gp/2.),n8=texture2D(soilNoise,gp/8.),n32=texture2D(soilNoise,gp/32.);
        float ward=1.-smoothstep(22.,34.,min(min(length(gp-vec2(128,74)),length(gp-vec2(44,162))),length(gp-vec2(128,31))));
        float row=gp.x-.25*gp.y+.22*(n8.g-.5)+.55*(n32.r-.5);
        float visible=1.-smoothstep(.16,.46,fwidth(row)); float straw=smoothstep(-.55,.7,cos(row*6.283)+1.5*(n2.a-.5));
        vec3 terrain=diffuseColor.rgb*(.76+.44*n32.g)*(.84+.29*n8.r)*mix(.84,1.14,straw*visible*cover.z);
        terrain*=1.-.26*smoothstep(.95,.99,abs(cos(row*.19635)))*cover.z;
        float nearSoil=(1.-smoothstep(34.,96.,length(vViewPosition)))*smoothstep(.45,.9,cover.z);
        terrain=mix(terrain,vec3(.055,.037,.013)*(.55+n2.b),nearSoil*.83);
        vec4 grain=texture2D(soilNoise,gp*1.4);
        vec3 turf=mix(vec3(.041,.050,.014),vec3(.148,.133,.048),n32.g)*(.82+.34*n8.g)*(.86+.30*grain.r);
        turf=mix(turf,vec3(.165,.126,.066),smoothstep(.58,.74,n8.r*.55+grain.a*.45)*.52);
        float tread=1.-smoothstep(1.1,2.65,cover.x+(n8.g-.5)*.48);
        float wheel=(1.-smoothstep(.09,.28,abs(cover.x-.72+(n2.g-.5)*.10)))*(.45+.55*n8.r);
        vec3 earth=mix(vec3(.092,.069,.043),vec3(.205,.155,.092),n8.g)*(.78+.46*n2.b);
        float camp=(1.-smoothstep(-1.3,2.6,cover.y+(n8.r-.5)*1.2));
        terrain=mix(terrain,turf*(.77+.33*n2.g),camp);
        float grit=smoothstep(.62,.77,.52*grain.r+.48*grain.b);
        earth=earth*(.78+.36*grain.g)+vec3(.038,.033,.025)*grit;
        terrain=mix(terrain,earth*(1.-.38*wheel),tread*(1.-ward));
        // Chalk exposed on the steep escarpment uses its face plane, so soil detail cannot stretch vertically.
        vec4 face=texture2D(soilNoise,vec2((gp.x+gp.y*.4)*.14,bank.x*.37));
        vec3 bluff=mix(vec3(.105,.105,.066),vec3(.31,.275,.19),smoothstep(.29,.72,face.g+face.a*.17));
        terrain=mix(terrain,bluff*(.82+.3*n32.r),(1.-smoothstep(.39,.85,bank.y))*.91);
        float ash=(1.-smoothstep(.67,1.65,length(gp-vec2(44.,24.))+(n2.r-.5)*.5));
        terrain=mix(terrain,vec3(.038,.033,.028)*(.6+n2.b),ash);
        float chalk=smoothstep(.67,.84,n8.r*.48+n2.g*.52);vec3 mown=mix(turf,vec3(.275,.245,.195),chalk*.7);
        vec3 scuff=mix(vec3(.10,.081,.049),vec3(.24,.201,.14),n8.r)*(.79+.4*grain.g);
        diffuseColor.rgb=mix(terrain,mix(mown,scuff,tread*.78),ward);
        // Only the existing worn Drove Road, inside its authored length. Keep the source albedo and relief.
        float lane=1.-smoothstep(1.5,3.1,abs(gp.x-44.-1.2*sin(gp.y*.14)));
        lane*=smoothstep(12.,18.,gp.y)*(1.-smoothstep(64.,70.,gp.y))*(1.-ward);
        if(roadReady*lane>0.){
          float chalkDetail=dot(texture2D(roadPigment,gp*.23).rgb,vec3(.2126,.7152,.0722));
          diffuseColor.rgb*=1.+roadReady*lane*(clamp(chalkDetail*1.8,0.,1.)-.45)*.30;
        }
        diffuseColor.rgb*=mix(vec3(1.),vec3(.57,.61,.66),cover.w);`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `vec2 bump=texture2D(soilRelief,gp/8.).rg-.5;
        // Standing crop catches the low sun on its sides. Bare wheelings have a much flatter response.
        normal=normalize(normal+mat3(viewMatrix)*vec3(bump.x*.21+.20*cover.z,0.,bump.y*.21+.25*cover.z));`,
        );
  };
  addTerrainTiles(root,d,g,zs.length,m,'Drove terrain',false);
}

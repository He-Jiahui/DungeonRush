// Offline only. Execute with paths to the two pinned checkouts. No screenshot is used as a game texture.
// adapted from StarKnightt/golden-line/src/render/atmosphere.js at 279ad16b35cb5518c3bb581a433df336e0761625
// adapted from Leonxlnx/unsung-vale/src/engine/pipeline.js at 9f61b0d80b18c6cf661f72372545b3f9214fb455
import * as T from 'three';
import { Sky, SKY_SAMPLE } from '@vale/src/engine/sky.js';
import { COMMON, SKYMAP } from '@vale/src/engine/glsl.js';
import { FullscreenPass } from '@vale/src/engine/fullscreen.js';
import { FORGE_LIB } from '@vale/src/engine/forge.js';
import { TERRAIN_MATERIALS } from '@vale/src/world/terrainMaterials.js';
import { ARCH_MATERIALS } from '@vale/src/world/arch/archMaterial.js';
const save = (name, canvas) => window.savePic(name, canvas.toDataURL('image/webp', 0.94).split(',')[1]);
window.bake = async () => {
  const r = new T.WebGLRenderer({ preserveDrawingBuffer: true, alpha: true, premultipliedAlpha: false });
  r.setSize(256, 256);
  new FullscreenPass({ fragment: VALE_WAVE_BAKE }).render(r);
  await save('vale-waves', r.domElement);
  for (const [kind, name] of [
    [0, 'ember'],
    [1, 'blossom'],
    [5, 'lupin'],
    [7, 'poppy'],
  ]) {
    const pass = new FullscreenPass({
      uniforms: { uKind: { value: kind }, uOut: { value: 0 } },
      fragment: VALE_LEAF_BAKE,
    });
    pass.render(r);
    await save('vale-' + name, r.domElement);
  }
  const atlas = document.createElement('canvas');
  atlas.width = 1024;
  atlas.height = 768;
  const ctx = atlas.getContext('2d'),
    relief = atlas.cloneNode(),
    rx = relief.getContext('2d');
  for (const [i, v] of [
    ...ARCH_MATERIALS,
    ...['rock', 'soil', 'grass', 'moss'].map((n) => TERRAIN_MATERIALS.find((t) => t.name === n)),
  ].entries()) {
    const p = new FullscreenPass({
      fragment:
        FORGE_LIB +
        v.code +
        'void main(){float h,r;vec3 c;material(vUv,h,c,r);outColor=vec4(pow(max(c,0.),vec3(1./2.2)),1.);}',
    });
    p.render(r);
    ctx.drawImage(r.domElement, (i % 4) * 256, Math.floor(i / 4) * 256);
    let pass = new FullscreenPass({
      fragment:
        FORGE_LIB +
        v.code +
        'float H(vec2 p){float h,r;vec3 c;material(p,h,c,r);return h;} void main(){float h,r;vec3 c;material(vUv,h,c,r);vec2 e=vec2(1./256.,0.);vec3 n=normalize(vec3(vec2(H(vUv-e)-H(vUv+e),H(vUv-e.yx)-H(vUv+e.yx))*' +
        v.bump.toFixed(1) +
        ',1.));outColor=vec4(n.xy*.5+.5,r,1.);}',
    });
    pass.render(r);
    rx.drawImage(r.domElement, (i % 4) * 256, Math.floor(i / 4) * 256);
  }
  const rock = TERRAIN_MATERIALS.find((v) => v.name === 'rockFar');
  new FullscreenPass({
    fragment:
      FORGE_LIB +
      rock.code +
      'void main(){float h,r;vec3 c;material(vUv,h,c,r);outColor=vec4(pow(max(c,0.),vec3(1./2.2)),h);}',
  }).render(r);
  await save('vale-cliff', r.domElement);
  await save('vale-relief', relief);
  await save('vale-materials', atlas);
  const sky = new Sky(r, { azimuthDeg: 33, elevationDeg: 12 }); // WORLD.sun from world/layout.js
  sky.bakeFull();
  r.setSize(2048, 1024);
  new FullscreenPass({
    uniforms: { ...sky.uniforms, uSunDir: { value: sky.sunDir }, uSunColor: { value: sky.sunColor } },
    fragment:
      COMMON +
      SKYMAP +
      SKY_SAMPLE +
      ('uniform vec3 uSunDir,uSunColor;void main(){float a=(vUv.x-.5)*6.2831853,e=(vUv.y-.5)*3.14159265;vec3 rd=vec3(cos(a)*cos(e),sin(e),sin(a)*cos(e));' +
        VALE_SOLAR_DISC +
        'outColor=vec4(pow(clamp(col/8.,0.,1.),vec3(1./2.2)),1.);}'),
  }).render(r);
  await save('vale-sky', r.domElement);
  console.log('Vale sun', sky.sunDir.toArray(), sky.sunColor.toArray());
};

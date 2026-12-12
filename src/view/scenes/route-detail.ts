import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Disposer } from '../util';
import { loadHdPack } from '../hdPacks';
import { track } from './assets';
import { solsticeSite } from '../../run/dungeons/solstice-site';
import {src_run_dungeons_solstice_survey as survey} from '../../objects/gameplayResources';

export function routeDetail(id: string, d: Disposer, enabled: boolean, apply: (files: ReadonlyMap<string, Uint8Array>, active: () => boolean) => void | Promise<void>) {
  if (!enabled || typeof window === 'undefined') return;
  let live = true;
  d.add({ dispose: () => { live = false; } });
  void track(loadHdPack(id).then(files => {
    if (live && files.size) return apply(files, () => live);
  })).catch(error => console.warn('Scene detail', id, error));
}

export function payload<T>(pack: ReadonlyMap<string, Uint8Array>, key: string): T {
  const bytes = pack.get(key);
  if (!bytes) throw Error(`Missing ${key}`);
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function buildSurvey(root: T.Group, d: Disposer, mat: T.Material) {
  const boxes = survey.pieces.map(([x, y, z, yaw, w, h, depth]) =>
    new T.BoxGeometry(w, h, depth).rotateY(yaw).translate(x,y+h/2,z));
  const low = d.add(mergeGeometries(boxes));
  low.setAttribute('color', new T.BufferAttribute(new Float32Array(low.getAttribute('position').count*3).fill(1),3));
  for (const box of boxes) box.dispose();
  const monument = new T.Mesh(low, mat);
  monument.name = 'Solstice survey';
  monument.castShadow = monument.receiveShadow = true;
  monument.scale.setScalar(solsticeSite.scale);
  monument.rotation.y = solsticeSite.yaw;
  monument.position.set(solsticeSite.x, 0, solsticeSite.z);
  root.add(monument);
  return async (pack: ReadonlyMap<string, Uint8Array>, active: () => boolean) => {
    const bytes = pack.get('monument.gz');
    if (!bytes) return;
    const stream = new Blob([new Uint8Array(bytes)]).stream().pipeThrough(new DecompressionStream('gzip'));
    const raw = await new Response(stream).arrayBuffer();
    if (!active()) return;
    const dv = new DataView(raw), vertices = dv.getUint32(0,true), count = dv.getUint32(4,true);
    if (raw.byteLength !== 8 + vertices*9 + count*4) throw Error('Invalid survey mesh');
    const pos = new Float32Array(vertices*3), ix = new Uint32Array(count);
    for (let i=0; i<pos.length; i++) pos[i] = dv.getInt16(8+i*2,true)/256;
    for (let i=0; i<count; i++) ix[i] = dv.getUint32(8+vertices*9+i*4,true);
    const geo = d.add(new T.BufferGeometry());
    geo.setIndex(new T.BufferAttribute(ix,1));
    geo.setAttribute('position',new T.BufferAttribute(pos,3));
    geo.setAttribute('color',new T.BufferAttribute(new Uint8Array(raw,8+vertices*6,vertices*3),3,true));
    geo.computeVertexNormals();
    // The relief maps belong to this scene. Cloning userData would serialize both DataTextures.
    const colored = d.add(new T.MeshStandardMaterial({roughness:1}));
    colored.userData.steppe = mat.userData.steppe;
    // This surveyed mesh carries the upstream object's normals, tint and metre coordinates.
    // Its source sunrise is at 0.8 degrees. The shadow-casting direction is raised to
    // 9.5 degrees in the original. Applying the Steppe sun to the unrotated surface
    // normals lights the inside of the horseshoe from the opposite direction.
    colored.onBeforeCompile = (shader, renderer) => {
      mat.onBeforeCompile(shader, renderer);
      shader.uniforms.uSunDir = {value: new T.Vector3(.77,.014,-.638).normalize()};
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        vec3 face = normalize(sN2);
        float skyWeight = face.y * 0.5 + 0.5;
        // ZEN, HORA, HEMI and SUNC interpolated at the original sunrise.
        // The Steppe's ACES output pass differs from the source's single-pass renderer.
        // Calibrate only this stone's diffuse fill using the common centre camera.
        vec3 bounce = mix(vec3(.124, .114, .090), vec3(.305, .326, .456), skyWeight) * .70;
        float facing = max(dot(face, normalize(vec3(.762, .165, -.626))), 0.);
        vec3 sunrise = vec3(1., .476, .198) * 1.5552 * facing;
        outgoingLight = diffuseColor.rgb * (bounce + sunrise) * .843;
        #include <opaque_fragment>
      `);
    };
    colored.customProgramCacheKey = () => 'solstice-survey-sunrise';
    colored.vertexColors = true;
    monument.material = colored;
    monument.geometry = geo;
  };
}

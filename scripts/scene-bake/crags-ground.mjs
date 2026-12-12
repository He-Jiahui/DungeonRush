import {writeFile} from 'node:fs/promises';
import {materialStage} from '../reference-fx/material-stage.mjs';
import {cragsSurfaceGLSL} from '../../src/view/scenes/crags-ground-glsl.js';

const stages=Object.fromEntries(Object.entries({paint:'cragPaint()',detail:'cragDetail()'}).map(([key,expression])=>
  [key,materialStage('gorge'+key,'frag',`${cragsSurfaceGLSL}\nvoid main(){gl_FragColor=${expression};}`,{},true)]));
await writeFile('src/view/webgpu/generated/crags-ground.json',JSON.stringify(stages)+'\n');

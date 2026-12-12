import {writeFile} from 'node:fs/promises';
import {materialStage} from '../reference-fx/material-stage.mjs';
import {steppeSurfaceGLSL,wardStoneGLSL} from '../../src/view/scenes/steppe-surface.js';

const stages = {};
for (const name of ['Paint','Detail']) {
  stages[name] = materialStage('steppe'+name, 'frag',
    `${steppeSurfaceGLSL}\nvoid main(){gl_FragColor=ashwind${name}();}`, {}, true);
  stages['Stone'+name] = materialStage('stone'+name, 'frag',
    `${wardStoneGLSL}\nvoid main(){gl_FragColor=stone${name}();}`, {}, true);
}
await writeFile('src/view/webgpu/generated/steppe-ground.json', JSON.stringify(stages)+'\n');

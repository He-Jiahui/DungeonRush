import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(process.argv[2] ?? 'references/index.html');
const digest = createHash('sha256').update(source).digest('hex');
assert.equal(digest, '3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207');
const modules = new Map(source.toString('utf8').split(/^\/\/ \u2500+ src\//m).slice(1).map(section => {
  const newline = section.indexOf('\n');
  return [section.slice(0, newline).trim(), section.slice(newline + 1).trimEnd()];
}));
assert.equal(modules.size, 434);
const directory = resolve('assets/greywolf');
const header = `// Extracted from Grey Wolf Contract ${digest} by scripts/scene-bake/greywolf-systems.mjs.\n`;
const css = source.toString('utf8').match(/<style>([\s\S]*?)<\/style>/i)?.[1];
assert.ok(css?.includes('.gw-hud'));
writeFileSync(resolve(directory, 'ui-styles.js'), header + `export default ${JSON.stringify(css)};\n`);
const dom = modules.get('hud.js');
const actionBar = modules.get('hud_action_bar.js');
function functionBody(source, name, indent) {
  const match = source.match(new RegExp(`^${indent}function ${name}\\([\\s\\S]*?^${indent}\\}`, 'm'));
  assert.ok(match, `Missing source HUD function ${name}`);
  return match[0];
}
const helpers = ['uiEl','uiCls','uiText'].map(name => functionBody(dom, name, '')).join('\n\n');
const factory = functionBody(actionBar,'slot','  ');
const cooldown = functionBody(actionBar,'cooldown','  ');
writeFileSync(resolve(directory,'action-slot.js'), header + `${helpers}
const el = uiEl, cls = uiCls, text = uiText;
${factory}
${cooldown}
export { slot as createActionSlot, cooldown as updateCooldown };
`);
const audio = modules.get('audio.js');
assert.ok(audio?.endsWith('return { createAudio, synthSound };\n})();'));
// Expose the original bow, drums and music bus to the map sequencer without duplicating the mixer.
const withScore = audio.replace('      list: listSounds', `      createScoreLayer: function () {
        var L = newLayer('score', 0.09);
        return {
          output: L.g.perc,
          bow: function (inst, midi, t, dur, vel, opts) { bow(L, inst, midi, t, dur, vel, opts); },
          hit: function (name, t, gain, rate) { hit(L, name, t, gain, rate); },
          fade: function (seconds) { dropLayer(L, seconds); }
        };
      },
      list: listSounds`);
assert.notEqual(withScore, audio);
writeFileSync(resolve(directory, 'audio.js'), header + withScore + '\nexport const {createAudio, synthSound} = __m176_audio_js;\n');

const main = modules.get('main.js');
const loop = main?.match(/^  function loop\(\) \{[\s\S]*?^  \}/m)?.[0];
assert.ok(loop?.includes('if (++errors >= 3) stopped = true;'));
writeFileSync(resolve(directory, 'frame.js'), header + `export function startFrameLoop({ game, lan, autoQuality, fatal, stackOf }) {
  let stopped = false, errors = 0, last = performance.now();
${loop}
  requestAnimationFrame(loop);
  return () => { stopped = true; };
}
`);

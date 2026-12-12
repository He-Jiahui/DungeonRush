// Run after build:pages. Observe actual GPU draws and source-engine PCM on a project mount.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';
import { createAudio, synthSound } from '../assets/greywolf/audio.js';

const server = spawn(process.execPath, ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], {
  env: { ...process.env, BASE: '/DungeonRush/', PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const [line] = await once(createInterface({ input: server.stdout }), 'line', { signal: AbortSignal.timeout(10000) });
  const url = /http:\/\/localhost:\d+\/DungeonRush\//.exec(line)[0];
  browser = await chromium.launch({ channel: process.env.DR_BROWSER || 'chrome', args: ['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 760, height: 480 } });
  page.setDefaultTimeout(90000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const names=new Set(['ui_start','swing1','swing2','longsword_bass','hit_flesh','frost_hit','heal_start','spark']);
  const voices=[];
  for(const sound of createAudio().list().filter(s=>names.has(s.name)))for(const rate of [44100,48000]){
    for(let variant=0;variant<sound.variants;variant++){
      const sample=synthSound(sound.name,variant,rate);
      if(!sample)throw Error('Missing source voice '+sound.name);
      const pcm=sample.ch[0], probes=Array.from({length:24},(_,i)=>pcm[Math.floor((i+.5)*pcm.length/24)]);
      voices.push({name:sound.name,rate:sample.sr,length:pcm.length,probes});
    }
  }
  await page.addInitScript(voices => {
    const stats = window.fxSmoke = { draws: {}, starts: {}, measuring: false };
    const gl = WebGL2RenderingContext.prototype;
    const attach = gl.attachShader, use = gl.useProgram;
    const tags = new WeakMap();
    let current;
    gl.attachShader = function(program, shader) {
      const source = this.getShaderSource(shader);
      for (const name of ['Beam charge orb', 'BladeImpact burst', 'Reference contact frames']) {
        if (source.includes('#define SHADER_NAME ' + name)) tags.set(program, name);
      }
      return attach.call(this, program, shader);
    };
    gl.useProgram = function(program) { current = tags.get(program); return use.call(this, program); };
    for (const method of ['drawArrays', 'drawElements', 'drawElementsInstanced']) {
      const draw = gl[method];
      gl[method] = function(...args) {
        if (stats.measuring && current && (method!=='drawElementsInstanced' || args[4]>0))
          stats.draws[current] = (stats.draws[current] || 0) + 1;
        return draw.apply(this, args);
      };
    }
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(...args) {
      const buffer=this.buffer;
      if(buffer && this.context.state==='running'){
        const pcm=buffer.getChannelData(0);
        const voice=voices.find(v=>v.length===pcm.length && v.rate===buffer.sampleRate &&
          v.probes.every((p,i)=>Math.abs(p-pcm[Math.floor((i+.5)*pcm.length/v.probes.length)])<.0001));
        if(voice && (stats.measuring || voice.name==='ui_start'))stats.starts[voice.name]=(stats.starts[voice.name]||0)+1;
      }
      return start.apply(this, args);
    };
  },voices);
  // The assertions below identify GLSL programs via WebGL2RenderingContext.
  await page.goto(`${url}?backend=webgl2`);
  await page.waitForFunction(() => !!window.__omGame);
  assert.deepEqual(await page.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.endsWith('.ogg')).map(r => r.name)), []);
  await page.keyboard.press('Shift'); // gesture unlocks sound in the hub
  await page.locator('[data-k=start]').click();
  await page.evaluate(() => window.__omGame.sendAction('hub'));
  await page.evaluate(() => {
    if (!window.__omGame.sendAction('startRun', { classKey: 'mage', partyMode: 'party', autoplay: true, seed: 7 })) throw Error('startRun refused');
    window.fxSmoke.measuring = true; // exclude the initial shader warm-up draw
    window.__omGame.sendAction('speed', { mult: 3 });
  });
  try {
    await page.waitForFunction(() => {
      const { draws, starts } = window.fxSmoke;
      return draws['Beam charge orb'] && draws['BladeImpact burst'] && draws['Reference contact frames'] &&
        Object.keys(starts).some(name => name!=='ui_start');
    }, null, { timeout: 90000 });
  } finally {
    console.log(JSON.stringify(await page.evaluate(() => window.fxSmoke)));
    assert.deepEqual(errors, []);
  }
} finally { try { await browser?.close(); } finally { server.kill(); } }

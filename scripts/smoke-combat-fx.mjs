// Run after build:pages. Observe the live GPU draw and decoded-buffer paths on a project mount.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { chromium } from 'playwright-core';

const server = spawn(process.execPath, ['scripts/serve.mjs', process.env.DR_DIST || 'dist'], {
  env: { ...process.env, BASE: '/DungeonRush/', PORT: '0' }, stdio: ['ignore', 'pipe', 'inherit'],
});
let browser;
try {
  const [line] = await once(createInterface({ input: server.stdout }), 'line', { signal: AbortSignal.timeout(10000) });
  const url = /http:\/\/localhost:\d+\/DungeonRush\//.exec(line)[0];
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'] });
  const page = await browser.newPage({ viewport: { width: 760, height: 480 } });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => {
    const stats = window.fxSmoke = { draws: {}, starts: {}, decoded: [], measuring: false };
    const gl = WebGL2RenderingContext.prototype;
    const attach = gl.attachShader, use = gl.useProgram;
    const tags = new WeakMap();
    let current;
    gl.attachShader = function(program, shader) {
      const source = this.getShaderSource(shader);
      for (const name of ['Beam charge orb', 'BladeImpact burst']) {
        if (source.includes('#define SHADER_NAME ' + name)) tags.set(program, name);
      }
      return attach.call(this, program, shader);
    };
    gl.useProgram = function(program) { current = tags.get(program); return use.call(this, program); };
    for (const method of ['drawArrays', 'drawElements']) {
      const draw = gl[method];
      gl[method] = function(...args) {
        if (stats.measuring && current) stats.draws[current] = (stats.draws[current] || 0) + 1;
        return draw.apply(this, args);
      };
    }
    const files = new WeakMap();
    const read = Response.prototype.arrayBuffer, decode = BaseAudioContext.prototype.decodeAudioData;
    Response.prototype.arrayBuffer = async function() {
      const data = await read.call(this);
      if (this.url.endsWith('.ogg')) files.set(data, new URL(this.url).pathname);
      return data;
    };
    BaseAudioContext.prototype.decodeAudioData = async function(data, ...rest) {
      const buffer = await decode.call(this, data, ...rest);
      if (files.has(data)) {
        files.set(buffer, files.get(data));
        stats.decoded.push(files.get(data));
      }
      return buffer;
    };
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function(...args) {
      const name = files.get(this.buffer);
      if (name && this.context.state === 'running') stats.starts[name] = (stats.starts[name] || 0) + 1;
      return start.apply(this, args);
    };
  });
  await page.goto(url);
  await page.waitForFunction(() => !!window.__omGame);
  assert.deepEqual(await page.evaluate(() => performance.getEntriesByType('resource').filter(r => r.name.endsWith('.ogg')).map(r => r.name)), []);
  await page.keyboard.press('Shift'); // gesture unlocks sound in the hub
  await page.waitForFunction(() => window.fxSmoke.decoded.includes('/DungeonRush/sfx/confirm.ogg'));
  await page.locator('[data-k=start]').click();
  await page.waitForFunction(() => window.fxSmoke.starts['/DungeonRush/sfx/confirm.ogg'] > 0);
  await page.evaluate(() => window.__omGame.sendAction('hub'));
  await page.evaluate(() => {
    if (!window.__omGame.sendAction('startRun', { classKey: 'mage', partyMode: 'party', autoplay: true, seed: 7 })) throw Error('startRun refused');
    window.fxSmoke.measuring = true; // exclude the initial shader warm-up draw
    window.__omGame.sendAction('speed', { mult: 3 });
  });
  try {
    await page.waitForFunction(() => {
      const { draws, starts } = window.fxSmoke;
      return draws['Beam charge orb'] && draws['BladeImpact burst'] && Object.keys(starts).some(path => !path.endsWith('/confirm.ogg'));
    }, null, { timeout: 90000 });
  } finally {
    console.log(JSON.stringify(await page.evaluate(() => window.fxSmoke)));
    assert.deepEqual(errors, []);
  }
} finally { try { await browser?.close(); } finally { server.kill(); } }

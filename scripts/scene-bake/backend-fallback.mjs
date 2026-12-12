import assert from 'node:assert/strict';

export async function checkFallback(browser, origin) {
  for (const mode of ['absent', 'no-adapter', 'no-device', 'after-claim', 'webgl', 'webgl2']) {
    const page = await browser.newPage({viewport:{width:768,height:480}});
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(mode => {
      localStorage.setItem('dungeonrush.profile.v1', JSON.stringify({version:2,settings:{quality:'low'}}));
      const p = window.probe = { adapters:0, destroyed:0 };
      document.addEventListener('DOMContentLoaded', () => { p.original ??= document.querySelector('#game'); });
      const context = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function(type,...args) {
        if (this.id === 'game') p.original ??= this;
        return context.call(this,type,...args);
      };
      if (mode === 'absent') Object.defineProperty(navigator,'gpu',{value:undefined});
      else {
        const request = GPU.prototype.requestAdapter;
        GPU.prototype.requestAdapter = function(...args) {
          p.adapters++;
          return mode === 'no-adapter' ? Promise.resolve(null) : request.apply(this,args);
        };
        if (mode === 'no-device') GPUAdapter.prototype.requestDevice = async () => { throw Error(mode); };
        const destroy = GPUDevice.prototype.destroy;
        GPUDevice.prototype.destroy = function() { p.destroyed++; return destroy.call(this); };
      }
    }, mode);
    if (mode === 'after-claim') {
      await page.route('**/hd/fx-native/frame.mjs', async route => {
        const response = await route.fetch();
        const source = await response.text();
        await route.fulfill({response, body:source + `
          import {NativeFrame as TestFrame} from './frame.mjs';
          TestFrame.prototype.prepareSpellPasses = async () => { throw Error('after-claim'); };`});
      });
    }
    const query = new URLSearchParams({autostart:'mage',mode:'solo',dungeon:'dg.emberfall',seed:'241'});
    if (mode.startsWith('webgl')) query.set('backend',mode);
    await page.goto(`${origin}/?${query}`,{waitUntil:'domcontentloaded'});
    await page.locator('.dr-enter').first().click({timeout:180000});
    await page.waitForFunction(() => window.__omGame?.getStats().tick > 5 && window.__omGame.getStats().drawCalls > 0);
    const result = await page.evaluate(() => {
      const canvas = document.querySelector('#game');
      return {backend:canvas.dataset.renderer, original:canvas === window.probe.original,
        active:window.__omGame.getState().inputActive && !document.pointerLockElement, destroyed:window.probe.destroyed,
        adapters:window.probe.adapters, objective:window.__omGame.getState().run.objective};
    });
    assert.equal(result.backend,'webgl2',mode);
    assert.equal(result.original,mode !== 'after-claim',mode);
    assert.equal(result.destroyed,Number(mode === 'after-claim'),mode);
    assert.equal(result.adapters,Number(['no-adapter','no-device','after-claim'].includes(mode)),mode);
    assert.ok(result.active && result.objective,`${mode}: ${JSON.stringify(result)}`);
    assert.deepEqual(errors,[]);
    console.log(mode,result);
    await page.close();
  }
}

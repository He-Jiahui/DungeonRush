import assert from 'node:assert/strict';

/** A base illustration must not hide differences between two instances of the same weapon. */
export async function checkGearInspection(browser, url) {
  const context = await browser.newContext({deviceScaleFactor:1,locale:'en-US'});
  try {
    const page = await context.newPage();
    await page.addInitScript(() => {
      const ids = ['sp.offense.last-syllable','sp.offense.spent-coin','sp.offense.narrow-margin'];
      const inventory = [2,3].map(n => ({uid:'gold-'+n,baseId:'wpn.wardmaul',slot:'weapon',grade:'gold',dropIlvl:96,upgrade:0,
        lines:['physAtk','brawn','resolve'].map(attr=>({attr,q:1})), specials:ids.slice(0,n).map(id=>({id,roll:.5}))}));
      localStorage.setItem('dungeonrush.profile.v1',JSON.stringify({version:2,inventory}));
    });
    await page.goto(url);
    await page.getByRole('tab',{name:'Gear',exact:true}).click();
    const cells=page.locator('.dr-inv-grid .dr-item.dr-r-gold'), detail=page.locator('.dr-inspector .dr-item-detail');
    assert.equal(await cells.count(),2);
    const marks=new Map();
    for (let i=0;i<2;i++) {
      const cell=cells.nth(i); await cell.click();
      await detail.locator('.dr-item-glyph.big [data-icon="gear.wpn.wardmaul"][data-loaded]').waitFor({state:'visible'});
      const image=c=>c.toDataURL();
      const tile=detail.locator('.dr-item-glyph.big canvas');
      assert.equal(await tile.evaluate(image),await cell.locator('canvas').evaluate(image));
      const stars=await tile.evaluate(c=>Array.from(c.getContext('2d').getImageData(0,0,c.width,Math.ceil(c.height/4)).data).join(','));
      marks.set(await detail.locator('[data-special]').count(), stars);
    }
    assert.ok(marks.has(2)&&marks.has(3)); assert.notEqual(marks.get(2),marks.get(3));
    assert.ok(await page.locator('.dr-gear .dr-points .dr-shard canvas').isVisible());
    const action = key => page.locator('.dr-gear [data-k="'+key+'"]');
    const worn = page.locator('.dr-inspector .dr-eq-note');
    await action('sw-tank').click();
    await action('auto-equip').click();
    await action('eq-weapon').click();
    const uid = await cells.and(page.locator('.is-selected')).getAttribute('data-uid');
    const first = await page.locator('.dr-role-switch .is-on .dr-switch-name').textContent();
    await action('sw-paladin').click();
    const second = await page.locator('.dr-role-switch .is-on .dr-switch-name').textContent();
    await action('equip').click();
    assert.equal(await page.locator('.dr-inv-grid [data-uid="'+uid+'"]').count(), 1);
    assert.ok((await worn.innerText()).includes(first) && (await worn.innerText()).includes(second));
    await action('unequip').click();
    assert.ok((await worn.innerText()).includes(first) && !(await worn.innerText()).includes(second));
    assert.equal(await action('salvage').count(), 0);
    await page.route('**/atlas_ui.webp',r=>r.abort()); await page.reload();
    const chip=page.locator('[data-icon="res.shards"] canvas'); await chip.waitFor({state:'visible'});
    assert.ok(await chip.evaluate(c=>{const bytes=c.getContext('2d').getImageData(0,0,c.width,c.height).data;const colors=new Set();for(let i=0;i<bytes.length;i+=4)if(bytes[i+3]===255)colors.add(bytes.slice(i,i+3).join(','));return colors.size>=3;}));
    console.log('PASS: loaded base illustration preserves two- and three-star inspector portraits; shard balance retains its faceted fallback after atlas loss.');
  } finally { await context.close(); }
}

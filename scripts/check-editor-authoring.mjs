// Exercise authoring against an isolated project snapshot. Start the development server first.
import { chromium } from 'playwright-core';
import { createServer, request } from 'node:http';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { projectApi, apiPath } from '../scripts/editor-project-api.mjs';
import assert from 'node:assert/strict';
const dir = await mkdtemp(join(tmpdir(), 'dr-studio-')),
  file = join(dir, 'project.json');
await writeFile(file, JSON.stringify({ version: 1, objects: null, axes: [] }));
const api = projectApi({ file, modelRoot: dir, token: '' });
const server = createServer((req, res) => {
  const path = req.url.split('?')[0];
  if (path === apiPath) return void api(req, res);
  if (/^\/assets\/models\/[a-f0-9]{64}\.glb$/.test(path))
    return void readFile(join(dir, path.split('/').pop())).then((bytes) => res.end(bytes));
  const upstream = request(
    new URL(req.url, process.env.DR_EDITOR_URL ?? 'http://127.0.0.1:5173').href,
    (r) => {
      res.writeHead(r.statusCode, r.headers);
      r.pipe(res);
    },
  );
  upstream.on('error', () => res.end());
  req.pipe(upstream);
});
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const browser = await chromium.launch({
  channel: process.env.DR_BROWSER || 'msedge',
  args: ['--enable-unsafe-webgpu', '--enable-unsafe-swiftshader'],
});
try {
  const p = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  p.setDefaultTimeout(90000);
  const waitForProjectSaved=async (selector='#status')=>{
    await p.waitForFunction(sel=>{
      const output=document.querySelector(sel);
      return output?.textContent.includes('已保存')||output?.classList.contains('error');
    },selector,{timeout:120000});
    assert.match(await p.locator(selector).textContent(),/已保存/);
  };
  const errors = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('response',async r=>{if(r.url().endsWith(apiPath)&&!r.ok())console.error(r.status(),await r.text());});
  const url = `http://127.0.0.1:${server.address().port}/skill-timeline.html?backend=webgl`;
  await p.goto(url, { waitUntil: 'domcontentloaded' });
  await p.locator('#outlineRows summary').first().waitFor();
  assert.equal(await p.locator('#editorMenus summary').count(),7);
  for(const title of ['对象','蒙太奇','触发器','特效','连招图','导入管理器','对象管理器','Buff','场景','关卡','装备','模型','JSON']){
    assert.equal(await p.locator('#editorToolbar nav').getByRole('button',{name:title,exact:true}).count(),1,title);
  }
  await p.locator('#contentTree [data-ref="skill/tank.slam"]').dblclick();
  for(const [key,title] of [['$InputBuffer','输入缓冲窗口'],['$CancelWindow','连段取消窗口'],['$CancelWindow_','闪避取消窗口']]){
    const marker=p.locator('.block[data-key="'+key+'"]');
    await marker.click();
    await p.getByRole('button',{name:'删除'+title,exact:true}).click();
    assert.equal(await marker.count(),0);
    await p.getByRole('button',{name:'恢复'+title,exact:true}).click();
    assert.equal(await marker.count(),1);
    await p.locator('#undo').click();
    assert.equal(await marker.count(),0);
    await p.locator('#undo').click();
    assert.equal(await marker.count(),1);
  }
  await p.keyboard.press('Control+d');
  assert.ok(await p.locator('body.raw-fields').count());
  await p.keyboard.press('Control+d');
  async function cooldown(seconds) {
    const skillSettings=p.locator('#fields').getByRole('button',{name:'技能属性',exact:true});
    if(await skillSettings.isVisible())await skillSettings.click();
    const row=p.locator('#fields .field-row[data-field-key=cooldown]').first();
    if(!await row.isVisible())await row.locator('..').locator('summary').first().click();
    await row.dblclick();
    await p.locator('.field-dialog input').fill(String(seconds));
    await p.locator('.field-dialog').getByRole('button',{name:'确定'}).click();
  }
  await cooldown(7.25);
  const sibling=p.locator('#contentTree [data-ref="skill/mage.bolt1"]');
  const find=p.getByLabel('搜索资产树');
  await find.fill('mage.bolt1');await sibling.dblclick();await cooldown(6.25);
  await p.locator('#assetTabs [data-tab="skill/tank.slam"]').click();
  await p.locator('#save').click();
  await p.waitForFunction(()=>document.querySelector('#status').textContent.includes('已保存')||document.querySelector('#status.error'));
  assert.match(await p.locator('#status').textContent(),/已保存/);
  const single=JSON.parse(await readFile(file));
  assert.equal(single.axes.find(a=>a.id==='tank.slam').defaults.cooldown,7.25);
  assert.equal(single.axes.some(a=>a.id==='mage.bolt1'),false);
  assert.match(await p.locator('#assetTabs [data-tab="skill/mage.bolt1"]').getAttribute('title'),/未保存/);
  await p.locator('#backEdit').click();
  await p.locator('#assetTabs [data-tab="skill/mage.bolt1"]').click();await p.locator('#backEdit').click();
  await p.locator('#assetTabs [data-tab="skill/tank.slam"]').click();
  await p.locator('#drawerToggle').click();
  await p.waitForSelector('#contentDrawer .drawer-grid button');
  console.log('boot');
  const filter = p.getByLabel('资产类型', { exact: true }),
    search = p.getByLabel('搜索项目资产');
  const open = async (k, id) => {
    await filter.selectOption(k);
    await search.fill(id);
    await p.locator(`.drawer-grid [data-asset="${k}/${id}"]`).dblclick();
  };
  const hit = p.locator('.drawer-grid [data-asset="skill/tank.slam"]');
  await filter.selectOption('skill');
  await search.fill('tank.slam');
  await hit.click({ button: 'right' });
  await p.locator('#objectMenu').getByRole('button', { name: '克隆', exact: true }).click();
  assert.equal(await p.locator('.objPrompt input').count(), 1);
  await p.locator('.objPrompt').getByLabel('名称', { exact: true }).fill('试放·二段盾击');
  await p.locator('.objPrompt form button').click();
  const id = await p.locator('#skillId').textContent();
  assert.ok(id.startsWith('custom.skill.'));
  console.log('cloned', id);
  const spell = p.locator('.block[data-key="source"]');
  const parameter = name => p.locator('#fields').getByLabel(name, {exact:true});
  await spell.click();
  assert.equal(await parameter('冷却 / 秒').count(), 0);
  for (const [name,value] of [['时长 / 秒','0.65'], ['播放数量','3'], ['起始间隔 / 秒','0.2']]) {
    await parameter(name).fill(value);
    await parameter(name).press('Enter');
  }
  const seekFrame=async n=>{
    await p.locator('#scrub').evaluate((el,v)=>{el.value=String(v);el.dispatchEvent(new Event('input'));},n);
    await p.waitForFunction(v=>document.querySelector('#time').textContent.startsWith(v+' F'),n);
  };
  const scaleKey=parameter('关键帧 · 大小');
  await seekFrame(12);await scaleKey.click();
  await seekFrame(20);await parameter('大小').fill('3');await parameter('大小').press('Enter');
  await scaleKey.click();assert.ok(await parameter('大小').isDisabled());
  await seekFrame(16);assert.equal(Number(await parameter('大小').inputValue()),2);
  assert.ok(await p.locator('.curve-lane:not([hidden]) .automation-plot').isVisible());
  await seekFrame(0);
  console.log('Recorded scale, interpolated at the playhead and locked the animated value after recording');
  await spell.click({ button:'right' });
  await p.locator('#objectMenu').getByText('删除所选片段').click();
  assert.equal(await spell.count(), 0);
  await p.locator('#undo').click();
  assert.equal(await spell.count(), 1);
  const recovery = p.locator('.block[data-key="recovery-span"]');
  await recovery.click();
  p.once('dialog', d => d.accept());
  await p.keyboard.press('Delete');
  assert.equal(await recovery.count(), 0);
  await p.locator('#undo').click();
  await filter.selectOption('motion');
  await search.fill('idle');
  const motion = p.locator('.drawer-grid [data-asset="motion/idle"]');
  const motionLane = p.locator('.lane[data-kind=motion] .track').first();
  await motion.dragTo(motionLane, { targetPosition: { x: 18, y: 8 } });
  const mkey = await p.locator('.block.sel').getAttribute('data-key');
  assert.ok(mkey);
  await filter.selectOption('fx');
  await search.fill('ring');
  const fxLane = p.locator('.lane[data-kind=fx] .track').first();
  await p
    .locator('.drawer-grid [data-asset="fx/ring"]')
    .dragTo(fxLane, { targetPosition: { x: 110, y: 12 } });
  const k = await p.locator('.block.sel').getAttribute('data-key');
  await p.locator('#scrub').fill('12');
  await p.locator('.asset-reference .reference-actions button').last().click();
  await p.getByRole('button', { name: '＋ 发射器', exact: true }).click();
  await p.locator('[data-stage=render] summary').click();
  await p
    .locator('[data-stage=render] canvas')
    .first()
    .dblclick({ position: { x: 55, y: 45 } });
  await p.locator('#assetTabs button').filter({ hasText: '试放·二段盾击' }).click();
  assert.equal(await p.locator('.block.sel').getAttribute('data-key'), k);
  assert.equal(await p.locator('#scrub').inputValue(), '12');
  const lane = p.locator('.lane[data-kind=battle] .track').first();
  await lane.click({ button: 'right', position: { x: 35, y: 10 } });
  await p.locator('#objectMenu').getByRole('button', { name: '在此帧添加战斗事件…' }).click();
  await p
    .locator('.studio-choices button')
    .filter({ hasText: /伤害 · damage/ })
    .first()
    .click();
  await p.locator('#addTrack').click();
  await p.getByLabel('轨道类型').selectOption('timing');
  await p.locator('.track-dialog .primary').click();
  const timing = p.locator('.lane[data-kind=timing]').last();
  await timing.locator('span button').click();
  await p.locator('.studio-choices button').filter({ hasText: 'CancelWindow' }).click();
  await p.locator('.cue-form .primary').click();
  const windowKey = await p.locator('.block.sel').getAttribute('data-key');
  await p.locator('#axisZoom').fill('2');
  const windowBlock = p.locator(`.block[data-key="${windowKey}"]`);
  const fieldValue = async (name) =>
    Number(await p.locator('#fields').getByLabel(name, { exact: true }).inputValue());
  async function dragBlock(block, edge, frames, destination) {
    await block.scrollIntoViewIfNeeded();
    const bounds = await block.boundingBox();
    assert.ok(bounds);
    const x =
      edge === 'right'
        ? bounds.x + bounds.width - 2
        : edge === 'left'
          ? bounds.x + 2
          : bounds.x + bounds.width / 2;
    const y = bounds.y + bounds.height / 2;
    const pixelsPerFrame = await block.evaluate(
      (b) => b.parentElement.clientWidth / Number(document.querySelector('#scrub').max),
    );
    const target = destination && (await destination.boundingBox());
    const element=await p.evaluate(([x,y])=>document.elementFromPoint(x,y)?.closest('[data-key]')?.dataset.key,[x,y]);
    assert.equal(element,windowKey,`trim ${edge} ${JSON.stringify({x,y,pixelsPerFrame,bounds})}`);
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + frames * pixelsPerFrame, target ? target.y + target.height / 2 : y, { steps: 6 });
    await p.mouse.up();
  }
  const originalStart = await fieldValue('开始帧'),
    originalLength = await fieldValue('持续帧');
  await dragBlock(windowBlock, 'right', 4);
  assert.equal(await fieldValue('持续帧'), originalLength + 4);
  await dragBlock(windowBlock, 'left', 2);
  assert.equal(await fieldValue('开始帧'), originalStart + 2);
  assert.equal(await fieldValue('持续帧'), originalLength + 2);
  await p.locator('#undo').click();
  assert.equal(await fieldValue('开始帧'), originalStart);
  await p.locator('#redo').click();
  assert.equal(await fieldValue('开始帧'), originalStart + 2);
  await p.locator('#addTrack').click();
  await p.getByLabel('轨道类型').selectOption('timing');
  await p.getByLabel('轨道名称').fill('远端取消窗口');
  await p.locator('.track-dialog .primary').click();
  const destination = p.locator('.lane[data-kind=timing]').last();
  const destinationId = await destination.getAttribute('data-row');
  await destination.scrollIntoViewIfNeeded();
  await dragBlock(windowBlock, 'body', 0, destination);
  assert.equal(await windowBlock.evaluate((b) => b.closest('.lane').dataset.row), destinationId);
  await p.locator('#saveAll').click();
  await waitForProjectSaved();
  const data = JSON.parse(await readFile(file));
  const a = data.objects.find((o) => o.id === id).axis;
  assert.equal(a.version,2);
  assert.ok(a.slots.flatMap(s=>s.segments).find((c) => c.key === mkey));
  assert.ok(a.notifies.find((c) => c.key === k && c.fx.asset === 'ring'));
  const savedWindow = a.notifies.find((w) => w.key === windowKey);
  assert.equal(savedWindow.class,'CancelWindow');
  assert.equal(savedWindow.track, destinationId);
  assert.equal(Math.round(savedWindow.at * 60), originalStart + 2);
  assert.equal(Math.round(savedWindow.duration * 60), originalLength + 2);
  console.log(
    'Native pointer gestures trimmed both ends of a timing window and moved it across tracks with undo/redo',
  );
  assert.ok(
    data.objects.find((o) => o.id === 'ring').layers.some((l) => l.emitter?.envelopes?.alpha?.length >= 3),
  );
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('#outlineRows summary').first().waitFor();
  await p.locator('#drawerToggle').click();
  await open('skill', id);
  await spell.click();
  assert.equal(await parameter('时长 / 秒').inputValue(), '0.65');
  assert.equal(await parameter('播放数量').inputValue(), '3');
  assert.equal(await parameter('起始间隔 / 秒').inputValue(), '0.2');
  await p.locator('#scrub').fill('48');
  await p.waitForFunction(() => document.querySelector('#log').textContent.includes('damage'));
  console.log(
    'round trip preserved graph, curves, references, frame and damage',
    await p.locator('#log').textContent(),
  );
  // Deleting a project effect must rewrite its sole reference and be recoverable after a reload.
  await open('fx', 'ring');
  await p.locator('.drawer-grid [data-asset="fx/ring"]').click({ button: 'right' });
  await p.locator('#objectMenu').getByRole('button', { name: '克隆', exact: true }).click();
  await p.locator('.objPrompt form button').click();
  const fxId = await p.locator('#objId').textContent();
  assert.ok(fxId.startsWith('custom.fx.'));
  await open('skill', id);
  await p.locator(`.block[data-key="${k}"]`).click();
  await filter.selectOption('fx');
  await search.fill(fxId);
  const createdFx = p.locator(`.drawer-grid [data-asset="fx/${fxId}"]`);
  await createdFx.dragTo(p.locator('.asset-reference[data-field="片段资产"]'));
  assert.equal(await p.locator('.asset-reference[data-field="片段资产"] code').textContent(), fxId);
  await createdFx.click({ button: 'right' });
  await p.locator('#objectMenu').getByRole('button', { name: '删除', exact: true }).click();
  const deletion = p.locator('dialog[open]').last();
  assert.ok((await deletion.textContent()).includes(id));
  await deletion.getByRole('button', { name: '替换全部引用并删除…' }).click();
  await p.locator('dialog[open]').last().getByRole('searchbox').fill('ring');
  await p
    .locator('dialog[open]')
    .last()
    .locator('.studio-choices button')
    .filter({ hasText: /ring$/ })
    .first()
    .click();
  await p.waitForFunction(
    () =>
      !!document.querySelector('#contentDrawer footer button:last-child')?.textContent.includes('撤销删除'),
  );
  await p.locator('#drawerToggle').click();
  await open('skill', id);
  await p.locator(`.block[data-key="${k}"]`).click();
  assert.equal(await p.locator('.asset-reference[data-field="片段资产"] code').textContent(), 'ring');
  await p.getByRole('button', { name: '撤销删除', exact: true }).click();
  await p.waitForFunction(
    () =>
      document.querySelector('#outlineRows summary') &&
      !document.querySelector('#contentDrawer footer')?.textContent.includes('撤销删除'),
  );
  await p.locator('#drawerToggle').click();
  await open('skill', id);
  await p.locator(`.block[data-key="${k}"]`).click();
  assert.equal(await p.locator('.asset-reference[data-field="片段资产"] code').textContent(), fxId);
  console.log('Replacing references, deletion and undo restored the exact clip and its asset');
  await open('battle', 'damage');
  await p.waitForSelector('body[data-page=battle] .battle-properties');
  const builtIn = p.locator('.drawer-grid [data-asset="battle/damage"]');
  await builtIn.click({ button: 'right' });
  await p.locator('#objectMenu').getByRole('button', { name: '克隆', exact: true }).click();
  const eventId = (await p.locator('#assetTabs [aria-current=true]').getAttribute('data-tab')).slice(
    'battle/'.length,
  );
  assert.ok(eventId.startsWith('event.'));
  await p.getByLabel('战斗事件名称', { exact: true }).fill('试验重击');
  await p.getByLabel('战斗事件名称', { exact: true }).press('Tab');
  const coefficient = p.locator('.battle-properties').getByLabel('威力系数', { exact: true });
  await coefficient.fill('2.5');
  await coefficient.press('Tab');
  await p.getByRole('button', { name: '插入当前技能', exact: true }).click();
  const eventKey = await p.locator('.block.sel').getAttribute('data-key');
  const eventRef = p.locator('.asset-reference[data-field="战斗事件引用"]');
  assert.equal(await eventRef.locator('code').textContent(), eventId);
  const [savedEvent] = await Promise.all([
    p.waitForResponse((r) => r.url().endsWith(apiPath) && r.request().method() === 'PUT'),
    p.locator('#saveAll').click(),
  ]);
  if (savedEvent.status() !== 200)
    assert.fail(`保存事件返回 HTTP ${savedEvent.status()} · ${await savedEvent.text()}`);
  await waitForProjectSaved();
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('#outlineRows summary').first().waitFor();
  await p.locator('#drawerToggle').click();
  await open('skill', id);
  await p.locator(`.block[data-key="${eventKey}"]`).click();
  assert.equal(await eventRef.locator('code').textContent(), eventId);
  assert.equal(await p.locator('#fields').getByLabel('威力系数', { exact: true }).inputValue(), '2.5');
  await filter.selectOption('battle');
  await search.fill(eventId);
  await p.locator(`.drawer-grid [data-asset="battle/${eventId}"]`).click({ button: 'right' });
  await p.locator('#objectMenu').getByRole('button', { name: '删除', exact: true }).click();
  assert.ok((await p.locator('dialog[open]').last().textContent()).includes(id));
  await p.getByRole('button', { name: '替换全部引用并删除…' }).click();
  await p.locator('dialog[open]').last().getByRole('searchbox').fill('heal');
  await p
    .locator('dialog[open]')
    .last()
    .locator('.studio-choices button')
    .filter({ hasText: /heal$/ })
    .first()
    .click();
  await p.waitForFunction(() =>
    document.querySelector('#contentDrawer footer')?.textContent.includes('撤销删除'),
  );
  await p.locator('#drawerToggle').click();
  await open('skill', id);
  await p.locator(`.block[data-key="${eventKey}"]`).click();
  assert.equal(await eventRef.locator('code').textContent(), 'heal');
  console.log('Battle event open, clone, edit, linked insertion, persistence and replacement passed');
  {
    const card = (kind, id) => p.locator(`.drawer-grid [data-asset="${kind}/${id}"]`);
    const menuAction = async (kind, id, label) => {
      await filter.selectOption(kind);
      await search.fill(id);
      await card(kind, id).click({ button: 'right' });
      await p.locator('#objectMenu').getByRole('button', { name: label, exact: true }).click();
    };
    await menuAction('model', 'mage', '克隆');
    const model = (await p.locator('#assetTabs [aria-current=true]').getAttribute('data-tab')).slice(6);
    assert.ok(model.startsWith('model.'));
    assert.equal(
      await p.locator('#assetPageHost .asset-reference[data-field="源模型"] code').textContent(),
      'mage',
    );
    await menuAction('model', model, '重命名');
    await p.locator('.objPrompt input').fill('试装骨架');
    await p.locator('.objPrompt form button').click();
    await open('unit', 'mage');
    await filter.selectOption('model');
    await search.fill(model);
    await card('model', model).dragTo(p.locator('#objectProperties .asset-reference[data-drop-kind=model]'));
    const comparison = p.locator('dialog.model-replacement[open]');
    await comparison.getByRole('button', {name:'应用模型替换'}).waitFor();
    await comparison.getByLabel('试播目标动作').selectOption('idle');
    await comparison.getByRole('button', {name:'播放',exact:true}).click();
    await p.waitForFunction(()=>Number(document.querySelector('.replacement-transport input')?.value)>0);
    await comparison.getByRole('button', {name:'关闭',exact:true}).click();
    assert.equal(await p.locator('#objectProperties .asset-reference[data-drop-kind=model] code').textContent(),'mage');
    await card('model', model).dragTo(p.locator('#objectProperties .asset-reference[data-drop-kind=model]'));
    await comparison.getByRole('button', {name:'应用模型替换'}).click();
    assert.equal(
      await p.locator('#objectProperties .asset-reference[data-drop-kind=model] code').textContent(),
      model,
    );
    await menuAction('motion', 'idle', '克隆');
    const motion = (await p.locator('#assetTabs [aria-current=true]').getAttribute('data-tab')).slice(7);
    assert.ok(motion.startsWith('motion.'));
    await open('unit', 'mage');
    await filter.selectOption('motion');
    await search.fill(motion);
    await card('motion', motion).dragTo(p.locator('#objectProperties .asset-reference[data-field=idle]'));
    assert.equal(
      await p.locator('#objectProperties .asset-reference[data-field=idle] code').textContent(),
      motion,
    );
    const [saved] = await Promise.all([
      p.waitForResponse((r) => r.url().endsWith(apiPath) && r.request().method() === 'PUT'),
      p.locator('#saveAll').click(),
    ]);
    if (!saved.ok()) assert.fail(await saved.text());
    await waitForProjectSaved();
    await p.reload({ waitUntil: 'domcontentloaded' });
    await p.locator('#outlineRows summary').first().waitFor();
    await p.locator('#drawerToggle').click();
    await open('model', model);
    await p.waitForSelector('.bone-tree button');
    assert.ok((await p.locator('.motion-list button').count()) > 0);
    assert.equal(await p.locator('.model-view h2').textContent(), '试装骨架');
    const snapshot = JSON.parse(await readFile(file));
    assert.equal(snapshot.modelAssets.find((m) => m.id === model).source.id, 'mage');
    assert.equal(snapshot.objects.find((o) => o.id === 'mage').motions.idle, motion);
    console.log('Independent native model and motion clones survived binding and reload', model, motion);
  }
  await open('gear', 'wpn.wardmaul');
  const gearIcon = p.getByRole('button', { name: '更换装备图标', exact: true });
  const displayedIcon = () => gearIcon.locator('[data-icon]').getAttribute('data-icon');
  assert.equal(await displayedIcon(), 'gear.wpn.wardmaul');
  await p.getByRole('button', { name: '克隆装备', exact: true }).click();
  await p.locator('.objPrompt form button').click();
  const gearCopy = (await p.locator('#assetTabs [aria-current=true]').getAttribute('data-tab')).slice(5);
  assert.equal(await displayedIcon(), 'gear.wpn.wardmaul');
  await gearIcon.click();
  await p
    .locator('.icon-choices')
    .getByRole('button', { name: 'gear.arm.bulwarkplate', exact: true })
    .click();
  assert.equal(await displayedIcon(), 'gear.arm.bulwarkplate');
  await p.locator('#gearUndo').click();
  assert.equal(await displayedIcon(), 'gear.wpn.wardmaul');
  await p.locator('#gearRedo').click();
  assert.equal(await displayedIcon(), 'gear.arm.bulwarkplate');
  await p.locator('#saveAll').click();
  await waitForProjectSaved();
  await p.reload({ waitUntil: 'domcontentloaded' });
  await p.locator('#outlineRows summary').first().waitFor();
  await p.locator('#drawerToggle').click();
  await open('gear', gearCopy);
  assert.equal(await displayedIcon(), 'gear.arm.bulwarkplate');
  assert.equal(
    await p.locator(`.drawer-grid [data-asset="gear/${gearCopy}"] [data-icon]`).getAttribute('data-icon'),
    'gear.arm.bulwarkplate',
  );
  console.log('Gear clone, art selection, undo/redo and persisted drawer thumbnail passed');
  const initialWeapon='wpn.wardmaul';
  async function gearMenu(id, action){
    await filter.selectOption('gear');await search.fill(id);
    await p.locator(`.drawer-grid [data-asset="gear/${id}"]`).click({button:'right'});
    await p.locator('#objectMenu').getByRole('button',{name:action,exact:true}).click();
  }
  await gearMenu(initialWeapon,'查看引用');
  await p.locator('dialog[open]').getByRole('button',{name:'初始装备 · weapon · tank',exact:true}).click();
  const starterSlot=p.locator('.fitting-slots [data-slot=weapon] code');
  assert.equal(await starterSlot.textContent(),initialWeapon);
  await gearMenu(initialWeapon,'删除');
  assert.match(await p.locator('dialog[open]').textContent(),/tank.*初始装备/);
  await p.getByRole('button',{name:'替换全部引用并删除…'}).click();
  const picker=p.locator('dialog[open]').last();
  await picker.getByRole('searchbox').fill('arm.bulwarkplate');
  assert.equal(await picker.locator('.studio-choices button').count(),0);
  await picker.getByRole('searchbox').fill(gearCopy);
  await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),picker.locator('.studio-choices button').click()]);
  await p.locator('#outlineRows summary').first().waitFor();await p.locator('#drawerToggle').click();
  await gearMenu(gearCopy,'查看引用');
  await p.locator('dialog[open]').getByRole('button',{name:'初始装备 · weapon · tank',exact:true}).click();
  assert.equal(await starterSlot.textContent(),gearCopy);
  await p.locator('#saveAll').click();await waitForProjectSaved();
  const retired=JSON.parse(await readFile(file)).equipmentReplacements;
  assert.equal(retired.find(r=>r.previous.id===initialWeapon).to.id,gearCopy);
  console.log('Native gear deletion redirected the real starter slot and persisted its legacy roll definition');
  for(const [kind,oldId,nextId] of [['skill','tank.slam',id],['unit','mage','dps'],['fx','slash','ring']]){
    await filter.selectOption(kind);await search.fill(oldId);
    await p.locator(`.drawer-grid [data-asset="${kind}/${oldId}"]`).click({button:'right'});
    await p.locator('#objectMenu').getByRole('button',{name:'删除',exact:true}).click();
    await p.getByRole('button',{name:'替换全部引用并删除…'}).click();
    const choices=p.locator('dialog[open]').last();
    await choices.getByRole('searchbox').fill(nextId);
    const candidate=choices.locator('.studio-choices button').filter({hasText:new RegExp(nextId.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).first();
    await Promise.all([p.waitForNavigation({waitUntil:'domcontentloaded'}),candidate.click()]);
    await p.locator('#outlineRows summary').first().waitFor();
    await p.locator('#drawerToggle').click();
    await filter.selectOption(kind);await search.fill(oldId);
    assert.equal(await p.locator(`.drawer-grid [data-asset="${kind}/${oldId}"]`).count(),0);
    await p.locator('#saveAll').click();
    await waitForProjectSaved();
    const record=JSON.parse(await readFile(file)).replacements.find(r=>r.from.kind===kind&&r.from.id===oldId);
    assert.deepEqual(record.to,{kind,id:nextId});
    console.log('Saved native asset replacement',kind,oldId,nextId);
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
  server.closeAllConnections();
  await new Promise((ok) => server.close(ok));
}

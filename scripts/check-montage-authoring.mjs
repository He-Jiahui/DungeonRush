// Use the real project service and a private overlay. Never PUT to the developer's project.
import assert from 'node:assert/strict';
import {createServer,request} from 'node:http';
import {mkdtemp,readFile,writeFile,mkdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {chromium} from 'playwright-core';
import {projectApi,apiPath} from './editor-project-api.mjs';

const upstream=new URL(process.env.DR_EDITOR_URL??'http://127.0.0.1:5173/');
assert.equal(upstream.hostname,'127.0.0.1');
const root=await mkdtemp(join(tmpdir(),'dr-montage-')),file=join(root,'overlay.json');
await writeFile(file,JSON.stringify({version:1,axes:[],objects:null}));
const api=projectApi({file,modelRoot:root,token:''});
const server=createServer((req,res)=>{
  if(req.url.split('?')[0]===apiPath)return void api(req,res);
  const proxy=request(upstream.origin+req.url,r=>{res.writeHead(r.statusCode,r.headers);r.pipe(res);});
  proxy.on('error',()=>res.end());req.pipe(proxy);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({channel:process.env.DR_BROWSER||'chrome',args:['--enable-unsafe-webgpu','--enable-unsafe-swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:960}});
page.setDefaultTimeout(15000);
const errors=[];page.on('pageerror',e=>{console.error(e);errors.push(e.message);});
const button=(host,name)=>host.getByRole('button',{name,exact:true});
const form=page.locator('dialog.cue-form[open]');
const field=name=>form.getByLabel(name,{exact:true});
const accept=()=>button(form,'确定').click();
const out='.cache/montage/authoring';await mkdir(out,{recursive:true});
try{
  await page.goto(`http://127.0.0.1:${server.address().port}/skill-timeline.html`,{waitUntil:'domcontentloaded',timeout:90000});
  await page.waitForSelector('.lane[data-row=sections]',{timeout:60000});
  await page.locator('#createAsset').click();await button(page,'空白蒙太奇').click();
  await page.locator('.objPrompt input').fill('三连击');await page.locator('.objPrompt form button').click();
  const id=await page.locator('#skillId').textContent();assert.ok(id.startsWith('custom.skill.'));
  await page.locator('#addSection').click();await field('片段名').fill('终结');await field('起始帧').fill('48');await accept();
  await button(page.locator('.section-chain'),'清除').click();
  async function notify(cls,key,f,kind){
    await page.locator(cls==='Branch'?'#addNotify':'#addState').click();
    await page.locator('.studio-choices button').filter({hasText:new RegExp(' · '+cls+'$')}).click();
    await field('通知标识').fill(key);await field('开始帧').fill(String(f));
    if(kind)await field('形状').selectOption(kind);
    if(cls==='Branch'){
      await field('命中通知').selectOption('hit2');await field('跳转片段').selectOption({label:'终结'});
    }
    await accept();
    await page.locator(`.block[data-key="${key}"]`).waitFor();
  }
  for(const [i,kind] of ['cylinder','box','sector'].entries()){
    await notify('HitWindow','hit'+(i+1),6+i*24,kind);
    await notify('CancelWindow','cancel'+(i+1),12+i*24);
  }
  await notify('Branch','confirm',42);
  const [response]=await Promise.all([page.waitForResponse(r=>r.url().endsWith(apiPath)&&r.request().method()==='PUT',{timeout:60000}),page.locator('#save').click()]);
  if(response.status()!==200)assert.fail(`HTTP ${response.status()}: ${await response.text()}`);
  await page.waitForFunction(()=>document.querySelector('#status').textContent.includes('已保存'));
  const saved=JSON.parse(await readFile(file,'utf8')).objects.find(o=>o.id===id).axis;
  assert.equal(saved.version,2);assert.equal(saved.sections[0].next,null);
  const of=cls=>saved.notifies.filter(n=>n.class===cls);
  assert.deepEqual(of('HitWindow').map(n=>n.volume.layers[0].kind),['cylinder','box','sector']);
  assert.deepEqual(of('CancelWindow').map(n=>n.at),[.2,.6,1]);
  assert.deepEqual(of('Branch')[0].branches,[{when:[{fn:'hit',args:['hit2']}],to:saved.sections[1].id}]);
  await page.reload({waitUntil:'domcontentloaded',timeout:90000});await page.waitForSelector('#contentTree [role=treeitem]',{state:'attached',timeout:60000});
  await page.getByLabel('搜索资产树').fill(id);await page.locator(`[data-ref="skill/${id}"]`).dblclick();
  await page.locator('#scrub').fill('70');
  await page.waitForFunction(()=>document.querySelector('#log').textContent.includes('hit3'));
  const log=await page.locator('#log').textContent();assert.match(log,/hit1.*hit2.*hit3/);
  await page.screenshot({path:out+'/string.png'});
  await page.locator('#scenario').selectOption('miss');
  await page.waitForFunction(()=>!document.querySelector('#log').textContent.includes('hit3'));
  assert.deepEqual(errors,[]);console.log('Showcase A: UI author, PUT, reload, contact and miss passed',log);
  await page.locator('#triggerHome').click();
  const editor=page.locator('.trigger-dialog[open]');
  await button(editor,'新建触发器').click();
  await editor.getByLabel('名称',{exact:true}).fill('试放事件');
  await button(editor,'添加事件').click();await page.locator('[data-op="commit"]').click();
  await button(editor,'添加条件').click();await page.locator('[data-op="lt"]').click();
  await editor.locator('.logic-hole').last().click();await button(page.locator('.logic-dialog[open]').last(),'1').click();
  await button(editor,'添加动作').click();await page.locator('[data-op="resource"]').click();
  await page.keyboard.press('Control+b');await button(page,'添加变量').click();
  await button(page.locator('.logic-dialog[open]').last(),'关闭').click();
  await page.screenshot({path:out+'/triggers.png'});
  await button(editor,'应用到草稿').click();await editor.waitFor({state:'detached'});
  await page.locator('#createAsset').click();await button(page.locator('.studio-dialog[open]'),'通知类').click();
  await editor.getByLabel('名称',{exact:true}).fill('周期补给');await editor.locator('select').selectOption('state');
  await button(editor,'添加每帧').click();await page.locator('[data-op="resource"]').click();
  await button(editor,'应用到草稿').click();await editor.waitFor({state:'detached'});
  const heading=page.locator('.notify-properties h2');
  await button(page,'编辑触发动作').click();
  await editor.getByLabel('名称',{exact:true}).fill('持续补给');
  await button(editor,'应用到草稿').click();await editor.waitFor({state:'detached'});
  await page.locator('#backEdit').click();assert.equal(await heading.textContent(),'周期补给');
  await page.locator('#forwardEdit').click();assert.equal(await heading.textContent(),'持续补给');
  const [all]=await Promise.all([page.waitForResponse(r=>r.url().endsWith(apiPath)&&r.request().method()==='PUT',{timeout:60000}),page.locator('#saveAll').click()]);
  if(all.status()!==200)assert.fail(`HTTP ${all.status()}: ${await all.text()}`);
  const data=JSON.parse(await readFile(file,'utf8')),doc=data.objects.find(o=>o.id===id).axis;
  assert.deepEqual(doc.triggers[0].conditions,[{fn:'lt',args:[0,1]}]);assert.equal(doc.variables.length,1);
  assert.equal(data.notifyClasses[0].name,'持续补给');
  assert.equal(data.notifyClasses[0].onTick[0].action,'resource');assert.deepEqual(errors,[]);
  console.log('Logic: authored trigger, parameter, variable and notify state; Save All passed');
  for(const [title,scenario,frame,expected] of [['示例 B · 蓄力重击','release',60,/30F abilityRelease.*30F damage/],['示例 C · 加速引导','hit',95,/31F damage.*61F damage.*76F damage.*91F damage/]]){
    await page.locator('#createAsset').click();await button(page,title).click();
    await page.locator('.objPrompt input').fill(title);await page.locator('.objPrompt form button').click();
    await page.locator('#scenario').selectOption(scenario);await page.locator('#scrub').fill(String(frame));
    await page.waitForFunction(()=>document.querySelector('#log').textContent.includes('abilityEnd'));
    const log=await page.locator('#log').textContent();console.log(title,log);assert.match(log,expected);
  }
  assert.deepEqual(errors,[]);
}catch(e){console.error(await page.locator('#status').textContent(),await page.locator('#log').textContent(),await page.locator('dialog[open]').allTextContents());await page.screenshot({path:out+'/error.png'});throw e;}
finally{await browser.close();server.closeAllConnections();server.close();}

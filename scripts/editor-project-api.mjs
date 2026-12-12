import { createServer as createLock } from 'node:net';
import { tmpdir } from 'node:os';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { readFile, writeFile, rename, unlink, mkdir,stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { resolve, join } from 'node:path';
import { build } from 'esbuild';

export const apiPath = '/api/editor/project';
const limit = 16 * 1024 * 1024;
const tag = (text) => '"' + createHash('sha256').update(text).digest('hex') + '"';
const error = (status, message) => Object.assign(new Error(message), { status });
const jsonFile = async (p) => JSON.parse((await readFile(p, 'utf8')).replace(/^\uFEFF/, ''));
function parse(text) {
  return JSON.parse(text, (k, v) => {
    if (['__proto__', 'prototype', 'constructor'].includes(k)) throw Error('配置包含无效字段');
    return v;
  });
}
async function readBody(req) {
  const chunks = [];
  let bytes = 0;
  for await (const b of req) {
    bytes += b.length;
    if (bytes > limit) throw error(413, '配置文件过大');
    chunks.push(b);
  }
  try {
    return parse(Buffer.concat(chunks).toString());
  } catch {
    throw error(400, '配置 JSON 无效');
  }
}
async function baseline(root) {
  const dir = join(root, 'src/data/skill-axes');
  const index = await readFile(join(dir, 'index.ts'), 'utf8');
  const files = [...index.matchAll(/from ['"]\.\/([\w.-]+\.json)['"]/g)].map((m) => m[1]);
  const axes = [];
  for (let i = 0; i < files.length; i += 64)
    axes.push(...(await Promise.all(files.slice(i, i + 64).map((f) => jsonFile(join(dir, f))))));
  const lib = await build({
    entryPoints: [join(root, 'src/objects/library.ts')],
    bundle: true,
    write: false,
    format: 'esm',
    logLevel: 'silent',
  });
  const { default: objects } = await import(
    'data:text/javascript;base64,' + Buffer.from(lib.outputFiles[0].contents).toString('base64')
  );
  return { version: 1, axes, objects };
}
function validate(data) {
  return new Promise((ok, fail) => {
    const worker = spawn(process.execPath, ['--import', 'tsx', resolve('scripts/editor-project-worker.mjs')], {
      stdio: ['pipe', 'ignore', 'pipe'],
      windowsHide: true,
    });
    let msg = '';
    worker.stderr.on('data', (b) => {
      if (msg.length < 3000) msg += b;
    });
    worker.once('error', fail);
    worker.stdin.on('error', () => {});
    // A cold validator loads the entire catalogue, including imported animations.
    // Keep its time budget separate from content errors so the author can retry.
    let timedOut=false;
    const timeout = setTimeout(() => {timedOut=true;worker.kill();}, 90000);
    worker.once('close', (code) => {
      clearTimeout(timeout);
      if(timedOut)return fail(error(503,'项目校验超时，草稿已保留，请稍后重试'));
      code === 0 ? ok() : fail(error(422, msg.slice(0, 700) || '项目校验失败'));
    });
    worker.stdin.end(JSON.stringify(data));
  });
}
// The OS releases the local socket lock when the writer exits, including abnormal exits on Windows/Linux.
async function exclusive(file, fn) {
  const name = 'dr-editor-' + createHash('sha256').update(resolve(file)).digest('hex').slice(0, 24);
  const path =
    process.platform === 'win32'
      ? '\\\\.\\pipe\\' + name
      : process.platform === 'linux'
        ? '\0' + name
        : join(tmpdir(), name + '.sock');
  const lock = createLock((socket) => socket.destroy());
  await new Promise((ok, fail) => {
    lock.once('error', (e) => fail(e.code === 'EADDRINUSE' ? error(409, '另一份配置正在保存，请稍后重试') : e));
    lock.listen(path, ok);
  });
  try {
    return await fn();
  } finally {
    await new Promise((done) => lock.close(done));
  }
}
export function projectApi({
  root = process.cwd(),
  modelRoot = join(root,'public/assets/models'),
  file = resolve(root, 'src/objects/server-project.json'),
  token = process.env.DR_EDITOR_TOKEN,
  origins = process.env.DR_EDITOR_ORIGINS ?? '',
} = {}) {
  let writing = false;
  async function state() {
    const base = await baseline(root);
    const stored = await jsonFile(file);
    const overrides = new Map(stored.axes.map((a) => [a.id, a]));
    const project = {
      version: 1,
      axes: base.axes.map((a) => {const o=overrides.get(a.id);return !o?a:o.version===2?o:{...o,rules:o.rules??a.rules??a.defaults,flows:o.flows??a.flows??a.defaults?.flows};}),
      objects: stored.objects ?? base.objects,
      ...(stored.gameplay ? {gameplay:stored.gameplay} : {}),
      ...(stored.worldContent ? {worldContent:stored.worldContent} : {}),
      ...(stored.statuses?.length ? {statuses:stored.statuses} : {}),
      ...(stored.replacements?.length ? {replacements:stored.replacements} : {}),
      ...(stored.equipment?.length ? {equipment:stored.equipment} : {}),
      ...(stored.equipmentReplacements?.length ? {equipmentReplacements:stored.equipmentReplacements} : {}),
      ...(stored.models?.length ? {models:stored.models} : {}),
      ...(stored.gearPowers ? {gearPowers:stored.gearPowers} : {}),
      ...(stored.motions?.length ? {motions:stored.motions} : {}),
      ...(stored.battleAssets ? {battleAssets:stored.battleAssets} : {}),
      ...(stored.notifyClasses ? {notifyClasses:stored.notifyClasses} : {}),
      ...(stored.modelAssets?.length ? {modelAssets:stored.modelAssets} : {}),
      ...(stored.motionAssets?.length ? {motionAssets:stored.motionAssets} : {}),
    };
    const body = JSON.stringify(project);
    return { base, body, revision: tag(body) };
  }
  return async function handle(req, res) {
    function send(status, data, headers = {}) {
      res.writeHead(status, {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'no-store',
        ...headers,
      });
      res.end(typeof data === 'string' ? data : JSON.stringify(data));
    }
    try {
      const origin = req.headers.origin;
      if (origin) {
        const url = new URL(origin);
        const same = url.host === req.headers.host;
        const allowed = origins.split(',').map((s) => s.trim());
        if (!same && !allowed.includes(origin)) throw error(403, '此网页来源未获服务器允许');
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Expose-Headers', 'ETag');
      }
      if (req.method === 'OPTIONS') {
        res.writeHead(204, {
          'Access-Control-Allow-Methods': 'GET, PUT, OPTIONS',
          'Access-Control-Allow-Headers': 'Authorization, Content-Type, If-Match',
        });
        res.end();
        return;
      }
      if (!['GET', 'PUT'].includes(req.method)) throw error(405, '不支持此操作');
      if (token) {
        const given = Buffer.from(req.headers.authorization ?? ''),
          expected = Buffer.from('Bearer ' + token);
        if (given.length !== expected.length || !timingSafeEqual(given, expected))
          throw error(401, '请输入服务器访问密钥');
      } else if (req.method === 'PUT') {
        const host = new URL('http://' + req.headers.host).hostname.toLowerCase();
        if (
          !['127.0.0.1', '::1', '::ffff:127.0.0.1'].includes(req.socket.remoteAddress) ||
          !['localhost', '127.0.0.1', '[::1]'].includes(host)
        )
          throw error(403, '通过网络保存请在服务端设置 DR_EDITOR_TOKEN');
      }
      const assetHash=new URL(req.url,'http://localhost').searchParams.get('model');
      if(assetHash!==null){
        if(req.method!=='PUT'||!/^[a-f0-9]{64}$/.test(assetHash))throw error(400,'模型摘要或方法无效');
        const chunks=[];let bytes=0;
        for await(const chunk of req){bytes+=chunk.length;if(bytes>128*1024*1024)throw error(413,'GLB 超过 128 MiB');chunks.push(chunk);}
        const data=Buffer.concat(chunks);
        if(data.length<20||data.toString('ascii',0,4)!=='glTF'||data.readUInt32LE(4)!==2||data.readUInt32LE(8)!==bytes||createHash('sha256').update(data).digest('hex')!==assetHash)throw error(422,'GLB 格式或内容摘要不符');
        const dir=modelRoot;await mkdir(dir,{recursive:true});
        const dst=join(dir,assetHash+'.glb'),tmp=dst+'.'+randomUUID()+'.tmp';
        try {await writeFile(tmp,data,{flag:'wx'});await rename(tmp,dst);}
        finally{await unlink(tmp).catch(()=>{});}
        return send(200,{hash:assetHash});
      }
      if (req.method === 'GET') {
        const s = await state();
        return send(200, s.body, { ETag: s.revision });
      }
      if (!req.headers['content-type']?.startsWith('application/json')) throw error(415, '请发送 JSON 配置');
      if (!req.headers['if-match']) throw error(428, '请先加载服务器配置');
      const candidate = await readBody(req);
      if (writing) throw error(409, '另一份配置正在保存，请稍后重试');
      writing = true;
      try {
        const s = await state();
        if (req.headers['if-match'] !== s.revision)
          throw error(412, '服务器配置已更新，当前草稿已保留。请先导出草稿，再加载最新版本。');
        await validate(candidate);
        for(const m of candidate.models??[])if(!await stat(join(modelRoot,m.hash+'.glb')).catch(()=>null))throw error(422,'模型文件缺失 '+m.name);
        await exclusive(file, async () => {
          const latest = await state();
          if (latest.revision !== s.revision) throw error(412, '服务器配置已更新，请重新加载');
          const byId = new Map(candidate.axes.map((a) => [a.id, a]));
          if (byId.size !== s.base.axes.length || s.base.axes.some((a) => !byId.has(a.id)))
            throw error(422, '基础技能列表与服务器不匹配');
          const axes = s.base.axes.map((a) => byId.get(a.id)),
            objects = candidate.objects;
          const overlay = {
            version: 1,
            axes: axes.filter((a, i) => JSON.stringify(a) !== JSON.stringify(s.base.axes[i])),
            objects: JSON.stringify(objects) === JSON.stringify(s.base.objects) ? null : objects,
            ...(candidate.gameplay ? {gameplay:candidate.gameplay} : {}),
            ...(candidate.worldContent ? {worldContent:candidate.worldContent} : {}),
            ...(candidate.statuses?.length ? {statuses:candidate.statuses} : {}),
            ...(candidate.replacements?.length ? {replacements:candidate.replacements} : {}),
            ...(candidate.equipment?.length ? {equipment:candidate.equipment} : {}),
            ...(candidate.equipmentReplacements?.length ? {equipmentReplacements:candidate.equipmentReplacements} : {}),
            ...(candidate.models?.length ? {models:candidate.models} : {}),
            ...(candidate.gearPowers ? {gearPowers:candidate.gearPowers} : {}),
            ...(candidate.motions?.length ? {motions:candidate.motions} : {}),
            ...(candidate.battleAssets ? {battleAssets:candidate.battleAssets} : {}),
            ...(candidate.notifyClasses ? {notifyClasses:candidate.notifyClasses} : {}),
            ...(candidate.modelAssets?.length ? {modelAssets:candidate.modelAssets} : {}),
            ...(candidate.motionAssets?.length ? {motionAssets:candidate.motionAssets} : {}),
          };
          const tmp = file + '.' + randomUUID() + '.tmp';
          try {
            await writeFile(tmp, JSON.stringify(overlay, null, 2) + '\n', { flag: 'wx', flush: true });
            await rename(tmp, file);
          } finally {
            await unlink(tmp).catch(() => {});
          }
          send(200, { saved: true }, { ETag: tag(JSON.stringify({ ...overlay, axes,objects })) });
        });
      } finally {
        writing = false;
      }
    } catch (e) {
      send(e.status ?? 500, { error: e.status ? e.message : '服务器无法读取或保存项目配置' });
      if (!e.status) console.error(e);
    }
  };
}

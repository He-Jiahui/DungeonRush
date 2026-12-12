// Export into a temporary directory; publish only after a second process has restored and checked the snapshot.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtemp, mkdir, readFile, writeFile, rename, unlink } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { parseArgs } from 'node:util';
const { values } = parseArgs({
  options: {
    source: { type: 'string' },
    output: { type: 'string' },
    runtime:{type:'boolean'},
    probe: { type: 'string' },
    snapshot: { type: 'string' },
  },
});
const source = resolve(values.source ?? 'src/objects/server-project.json');
const json = async (path) => JSON.parse((await readFile(path, 'utf8')).replace(/^\uFEFF/, ''));
if (values.probe) {
  const overlay = await json(source);
  const { selectProject } = await import('../src/objects/project.ts');
  selectProject(overlay);
  const { installContent } = await import('../src/content.ts');
  installContent();
  const { axes, liveClips, liveEvents } = await import('../src/timeline/axis.ts');
  const { montages } = await import('../src/montage/catalog.ts');
  const { storedProject } = await import('../src/editor/projectFormat.ts');
  const { default: rows } = await import('../src/data/skill-axes/index.ts');
  const { default: objects } = await import('../src/objects/library.ts');
  const { fullGameplay } = await import('../src/objects/gameplayData.ts');
  const project = storedProject({
    ...overlay,
    axes: rows.map((row) => montages.get(row.id) ?? row),
    objects: overlay.objects ?? objects,
    gameplay: fullGameplay(),
  });
  const { validateProject } = await import('../src/objects/projectValidation.ts');
  validateProject(project);
  if (values.snapshot) await writeFile(values.snapshot, JSON.stringify(project) + '\n');
  const registry = await import('../src/core/registry.ts');
  const { roomCasts } = await import('../src/run/beats/casts.ts');
  const { battles } = await import('../src/objects/battleAssets.ts');
  const { mechanicDecks } = await import('../src/mechanics/bindings.ts');
  const { listDungeons } = await import('../src/run/index.ts');
  const { createSession } = await import('../src/game/session.ts');
  const { newProfile } = await import('../src/meta/profile.ts');
  const digest = (v) =>
    createHash('sha256')
      .update(JSON.stringify(v, (_, x) => (typeof x === 'number' && !Number.isFinite(x) ? String(x) : x)))
      .digest('hex');
  const signatures = (rows) => Object.fromEntries(rows.map((v) => [v.id ?? v.key, digest(v)]));
  const runs = {};
  for (const dungeon of listDungeons()) {
    const session = createSession(
      {
        dungeonId: dungeon.id,
        depth: 3,
        role: 'tank',
        classKey: 'tank',
        partyMode: 'solo',
        autoplay: true,
        seed: 242,
      },
      newProfile(),
      false,
    );
    const events = [];
    session.director.begin();
    for (let frame = 0; frame < 360; frame++) events.push(...session.step());
    const { tiles, solid, rooms, doors } = session.world.layout;
    runs[dungeon.id] = digest([
      Array.from(tiles),
      Array.from(solid),
      rooms,
      doors,
      events,
      session.run,
      session.world.entities.map((e) => [e.defId, e.hp, e.pos, e.statuses, e.abilities.map((a) => a.def.id)]),
    ]);
  }
  const { combatProbe } = await import('./gameplay-combat-probe.mjs');
  const { casts, statusTicks, attempts } = combatProbe(digest);
  assert.deepEqual(Object.keys(fullGameplay().records).sort(),Object.keys(project.gameplay.records).sort(),'A gameplay asset was registered after the snapshot');
  const fingerprint = {
    casts,
    statusTicks,
    abilities: signatures([...registry.allAbilities(), ...roomCasts]),
    classes: signatures(registry.allClasses()),
    enemies: signatures(registry.allEnemies()),
    statuses: signatures(registry.allStatuses()),
    affixes: signatures(registry.allAffixes()),
    events: signatures([...battles.values()]),
    bosses: signatures(mechanicDecks),
    axes: Object.fromEntries([...axes].map(([id, a]) => [id, digest([a, liveEvents(a), liveClips(a)])])),
    runs,
    assets: Object.fromEntries(Object.entries(project.gameplay.records).map(([k, v]) => [k, digest(v)])),
  };
  console.log('Simulated skill activations', attempts);
  await writeFile(values.probe, JSON.stringify(fingerprint));
} else {
  const output = resolve(values.output ?? 'exports/DungeonRush-project.json');
  if (source === output) throw Error('输出路径必须与源项目分开');
  const work = await mkdtemp(join(tmpdir(), 'dr-gameplay-export-')),
    snapshot = join(work, 'project.json'),
    before = join(work, 'before.json'),
    after = join(work, 'after.json');
  function run(args) {
    const result = spawnSync(process.execPath, ['--import', 'tsx', fileURLToPath(import.meta.url), ...args], {
      stdio: 'inherit',
      windowsHide: true,
    });
    if (result.error) throw result.error;
    if (result.status !== 0) throw Error('玩法项目核验失败');
  }
  run(['--source', source, '--probe', before, '--snapshot', snapshot]);
  run(['--source', snapshot, '--probe', after]);
  const a = await json(before),
    b = await json(after);
  for (const key of Object.keys(a)) assert.deepEqual(b[key], a[key], key + ' differs after JSON restore');
  const data = await json(snapshot);
  let contents = await readFile(snapshot),
    destination = output;
  if (data.models?.length) {
    const { zipSync } = await import('fflate');
    const files = { 'project.json': contents };
    for (const model of data.models) {
      const bytes = await readFile(resolve('public/assets/models', model.hash + '.glb'));
      if (createHash('sha256').update(bytes).digest('hex') !== model.hash)
        throw Error('模型内容校验失败 ' + model.id);
      files[model.hash + '.glb'] = bytes;
    }
    contents = zipSync(files, { level: 0 });
    destination = output.replace(/\.json$/i, '') + '.zip';
  }
  await mkdir(dirname(destination), { recursive: true });
  const tmp = destination + '.' + process.pid + '.tmp';
  try {
    await writeFile(tmp, contents, { flag: 'wx' });
    await rename(tmp, destination);
  } finally {
    await unlink(tmp).catch(() => {});
  }
  if(values.runtime){const {packRuntime}=await import('./gameplay-runtime-pack.mjs');await packRuntime(snapshot,output.replace(/\.json$/i,'')+'-runtime.zip');}
  await Promise.all([snapshot, before, after].map((f) => unlink(f)));
  const { rmdir } = await import('node:fs/promises');
  await rmdir(work);
  console.log(
    JSON.stringify(
      {
        destination,
        bytes: contents.length,
        verified: Object.fromEntries(Object.entries(a).map(([k, v]) => [k, Object.keys(v).length])),
      },
      null,
      2,
    ),
  );
}

import { availableParallelism } from 'node:os';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { build } from 'esbuild';

const option = (name, fallback) => process.argv.find(a => a.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const seeds = [242, 265, 311, 500, 729];
const depths = [1, 2, 3, 5, 6, 9, 10, 12];
const maps = ['emberfall', 'reliquary', 'moonwake', 'steppe', 'tallowgate', 'crags'];
const median = values => {
  const sorted = values.slice().sort((a, b) => a - b);
  return sorted.length ? (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2 : null;
};
const round = value => Math.round(value * 100) / 100;

function measure(api, opts) {
  const { role, depth, strategy } = opts;
  const profile = depth === 1 ? api.starterProfile() : api.progressedProfile(role, depth);
  const game = api.createSession({ ...opts, autoplay: false }, profile, false);
  const { world, run, player } = game;
  player.brain = api.createAutoplayBrain(role, () => run);
  const seats = world.party(true);
  const eliteStart = new Map(), eliteDelay = [], groups = new Set(), waves = new Set(), reinforcements = new Set();
  const pressure = { mark: [0, 0], party: [0, 0] };
  const pressureHits = { mark: 0, party: 0 };
  function engaged(actor) {
    if (actor?.team !== 'hostile' || actor.packId == null) return;
    groups.add(actor.packId);
    if (actor.tags.includes('run:wave')) waves.add(actor.packId);
    if (actor.tags.includes('run:reinforcement')) reinforcements.add(actor.packId);
  }
  const phaseTime = [0, 0, 0], phaseHits = [0, 0, 0];
  let boss, playerStops = 0, companionStops = 0, low = 1, healing = 0;
  let playerKicks = 0, companionKicks = 0;
  world.onTally(e => {
    if (e.type !== 'interrupt') return;
    if (e.byId === player.id) playerKicks++;
    else if (world.getEntity(e.byId)?.kind === 'companion') companionKicks++;
  });
  if (strategy !== 'normal') {
    // Only the controlled seat changes behaviour. Keep navigation, attacks and objective interaction live.
    const use = world.tryUseAbility.bind(world);
    world.tryUseAbility = (caster, id, ...args) => {
      if (caster === player) {
        const def = api.getAbility(id);
        const kick = def.tags?.includes('interrupt');
        const defending = def.effects.some(e => ['shield', 'heal', 'dispel'].includes(e.type)) || def.tags?.includes('defensive');
        if (kick || (strategy === 'floor-only' && defending)) return false;
      }
      return use(caster, id, ...args);
    };
  }
  const hp = new Map(seats.map(p => [p.id, p]));
  for (let tick = 0; tick < 21 * 60 / api.SIM_DT && !['complete', 'failed'].includes(run.phase); tick++) {
    for (const event of game.step()) {
      const actor = event.id == null ? null : world.getEntity(event.id);
      if (event.type === 'bossEngage' && actor?.tier === 'boss') boss = actor;
      if (event.type === 'aggro' && actor?.team === 'hostile') {
        engaged(actor);
        if (actor.tier === 'elite' && !eliteStart.has(actor.id)) eliteStart.set(actor.id, world.time);
      }
      if (actor?.team === 'hostile' && (event.type === 'abilityStart' || event.type === 'abilityRelease')) {
        engaged(actor);
        const def = actor.abilities.find(state => state.def.id === event.abilityId)?.def;
        if (!def) continue;
        if (event.type === 'abilityStart' && eliteStart.has(actor.id) && !def.tags?.includes('basic')) {
          eliteDelay.push(world.time - eliteStart.get(actor.id));
          eliteStart.delete(actor.id);
        }
        if (!['boss', 'miniboss'].includes(actor.tier)) {
          const lane = [...def.effects, ...(def.channelEffects ?? [])].find(e => e.unavoidable)?.unavoidable;
          if (lane) pressure[lane === 'party' ? 'party' : 'mark'][Number(event.type === 'abilityRelease')]++;
        }
      }
      if (event.type === 'interrupted' && actor?.team === 'hostile') {
        if (event.byId === player.id) playerStops++;
        else if (world.getEntity(event.byId)?.kind === 'companion') companionStops++;
      }
      if (event.type === 'heal' && hp.has(event.targetId)) healing += event.amount;
      if (event.type === 'damage' && hp.has(event.targetId)) {
        const source = world.getEntity(event.srcId);
        engaged(source);
        if (source?.team === 'hostile' && source.tier !== 'boss' && source.tier !== 'miniboss') {
          const def = source.abilities.find(s => s.def.id === event.abilityId)?.def;
          const lane = def && [...def.effects, ...(def.channelEffects ?? [])].find(e => e.unavoidable)?.unavoidable;
          if (lane) pressureHits[lane === 'party' ? 'party' : 'mark']++;
        }
        const target = hp.get(event.targetId);
        low = Math.min(low, target.hp / target.stats.maxHp);
        if (boss?.inCombat && world.getEntity(event.srcId)?.team === 'hostile') {
          phaseHits[boss.custom.phase - 1] += (event.amount + event.absorbed) / (target.stats.maxHp * seats.length);
        }
      }
      if (event.type === 'damage' && hp.has(event.srcId)) engaged(world.getEntity(event.targetId));
    }
    if (boss?.alive && boss.inCombat) phaseTime[boss.custom.phase - 1] += api.SIM_DT;
  }
  return { ...opts, complete: run.phase === 'complete', seconds: round(run.elapsed + run.penalty), deaths: run.deaths,
    outcome: run.phase, room: run.rooms[run.roomIndex]?.id, timeLimit: run.timeLimit,
    groups: groups.size, waves: waves.size, reinforcements: reinforcements.size, eliteFirstSeconds: median(eliteDelay.map(round)), pressure, pressureHits,
    playerStops, companionStops, playerKicks, companionKicks, lowestHpPct: round(100 * low), effectiveHealing: Math.round(healing),
    phasePctPer10s: phaseHits.map((d, i) => phaseTime[i] ? round(1000 * d / phaseTime[i]) : null) };
}

if (!isMainThread) {
  const api = await import(pathToFileURL(workerData.bundle));
  api.installContent();
  parentPort.on('message', job => parentPort.postMessage(measure(api, job)));
} else {
  const bundle = resolve(option('bundle', '.cache/balance/current.mjs'));
  const input = option('input');
  if (!input && !option('bundle')) await build({ stdin: { resolveDir: process.cwd(), contents: `
    export {createSession} from './src/game/session'; export {installContent} from './src/content';
    export {progressedProfile,starterProfile} from './tests/integration/progress';
    export {SIM_DT} from './src/core/types'; export {getAbility} from './src/core/registry';
    export {createAutoplayBrain} from './src/ai';` },
    bundle: true, format: 'esm', packages: 'external', platform: 'node', outfile: bundle });
  const jobs = [];
  for (const map of option('maps', maps.join(',')).split(','))
    for (const depth of option('depths', depths.join(',')).split(',').map(Number))
      for (const seed of option('seeds', seeds.join(',')).split(',').map(Number))
        for (const role of option('roles', 'dps').split(','))
          for (const strategy of option('strategies', 'normal').split(','))
            jobs.push({ dungeonId: 'dg.' + map, depth, seed, role, strategy, partyMode: option('mode', 'party') });
  const rows = input ? JSON.parse(readFileSync(input, 'utf8')).rows : [], count = jobs.length;
  const path = resolve(option('out', '.cache/balance/report.json'));
  const workers = input ? 0 : Math.min(count, Number(option('workers', Math.min(6, availableParallelism()))));
  await Promise.all(Array.from({ length: workers }, () => new Promise((done, reject) => {
    const worker = new Worker(new URL(import.meta.url), { workerData: { bundle } });
    worker.once('error', reject);
    function next() {
      const job = jobs.shift();
      if (job) worker.postMessage(job);
      else worker.terminate().then(done, reject);
    }
    worker.on('message', row => { rows.push(row); if (rows.length % 20 === 0) console.log(`${rows.length}/${count}`); next(); });
    next();
  })));
  const previous = option('compare') ? JSON.parse(readFileSync(option('compare'), 'utf8')).rows : [];
  const key = r => [r.dungeonId, r.depth, r.role, r.partyMode, r.strategy].join('/');
  rows.sort((a, b) => key(a).localeCompare(key(b)) || a.seed - b.seed);
  const summary = [...new Set(rows.map(key))].map(group => {
    const runs = rows.filter(r => key(r) === group), completed = runs.filter(r => r.complete);
    const before = previous.filter(r => key(r) === group && r.complete && completed.some(c => c.seed === r.seed));
    const paired = completed.filter(r => before.some(b => b.seed === r.seed));
    const deltaPct = before.length ? round(100 * (median(paired.map(r => r.seconds)) / median(before.map(r => r.seconds)) - 1)) : null;
    return { group, completed: `${completed.length}/${runs.length}`, seconds: median(completed.map(r => r.seconds)), paired: paired.length, deltaPct };
  });
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify({ summary, rows }, null, 2));
  console.table(summary);
  console.log(path);
}

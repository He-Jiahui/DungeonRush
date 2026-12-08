import { createHash } from 'node:crypto';
import crypto from 'node:crypto';
import { syncBuiltinESMExports } from 'node:module';
import { mock } from 'node:test';
import assert from 'node:assert/strict';
import { createSession } from '../../src/game/session';
import { newProfile } from '../../src/meta/profile';
import { seatBuild, summaryFromProfile } from '../../src/meta/summary';
import { stringify } from '../../src/net/replicate';
import { catalogHash, contentHash } from '../../src/net/contentHash';
import { PROTOCOL } from '../../src/net/protocol';
import { Room } from '../../src/server/lobby';
import { parseCli } from '../../src/server/cli';
import type { PartyMode } from '../../src/core/types';

// Round only sub-micrometre floating-point noise before hashing. Preserve every field and event order.
function canonical(v:unknown,omitTally=false){return JSON.stringify(v,(k,x)=>omitTally&&k==='tally'?undefined:typeof x==='number'&&Number.isFinite(x)?Math.round(x*1e6)/1e6:x)}
export function combatBaseline(partyMode: PartyMode, observe = true) {
  const session = createSession(
    { role: 'dps', partyMode, dungeonId: 'dg.emberfall', depth: 1, seed: 422, autoplay: true },
    newProfile(),
    observe,
  );
  const events = createHash('sha256');
  let count = 0;
  session.world.onEvent((event) => {
    events.update(canonical(event,true) + '\n');
    count++;
  });
  // Spawn events queued during construction precede all subscribed events.
  for (const event of session.world.drainEvents()) {
    events.update(canonical(event) + '\n');
    count++;
  }
  while (!session.run.result && session.world.tick < 65000) session.step();
  assert.ok(session.run.result?.success);
  return {
    result: JSON.parse(JSON.stringify(session.run.result, (k, v) => (k === 'tally' ? undefined : v))),
    meters: session.world.party(true).map((e) => ({ seat: e.partySeat, meters: e.meters })),
    events: events.digest('hex'),
    count,
  };
}

// Drive the actual lobby so initial full frames, shared deltas and both envelopes are covered.
export function wireBaseline() {
  const random = mock.method(crypto, 'randomInt', () => 422);
  syncBuiltinESMExports();
  try {
    let now = 0,
      frames = 0,
      started = 0,
      completed = 0;
    const hash = createHash('sha256');
    const room = new Room(parseCli(['--host', '127.0.0.1', '--code', 'K7QP2M', '--dev']), () => now, true);
    const peer = room.join(
      {
        type: 'hello',
        name: 'One',
        code: 'K7QP2M',
        protocol: PROTOCOL,
        catalogHash: catalogHash(),
        contentHash: contentHash(),
      },
      (m) => {
        if (m.type !== 'snap' && m.type !== 'runStart' && m.type !== 'complete') return;
        if (m.type === 'snap') frames++;
        else if (m.type === 'runStart') started++;
        else completed++;
        hash.update(canonical(JSON.parse(stringify(m.type === 'snap' ? m : {...m,runId:'fixture'})))+'\n');
      },
    );
    assert.equal(typeof peer, 'number');
    const id = Number(peer);
    room.act(id, { type: 'sit', seat: 'dps', classKey: 'dps', ...seatBuild(newProfile(), 'dps') });
    room.act(id, { type: 'ready', ready: true });
    room.act(id, { type: 'bots' });
    room.act(id, { type: 'start' });
    now = 3001;
    room.poll();
    assert.ok(room.run);
    for (let tick = 0; tick < 720; tick++) room.tick();
    room.act(id, { type: 'abandon' });
    room.tick();
    assert.ok(frames > 350 && started === 1 && completed === 1);
    return { protocol: PROTOCOL, frames, started, completed, hash: hash.digest('hex') };
  } finally {
    random.mock.restore();
    syncBuiltinESMExports();
  }
}

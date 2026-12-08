import { SIM_DT } from '../src/core/types';
import { createSession } from '../src/game/session';
import { newProfile } from '../src/meta/profile';

for (const role of ['tank', 'healer', 'dps'] as const) {
  for (const seed of [101, 303]) {
    const run = createSession(
      { dungeonId: 'dg.emberfall', depth: 6, partyMode: 'party', role, seed, autoplay: true },
      newProfile(),
    );
    for (let tick = 0; tick < (22 * 60) / SIM_DT && !run.run.result; tick++) run.step();
    const { phase, elapsed, deaths, result } = run.run;
    console.log(JSON.stringify({ role, seed, phase, elapsed, deaths, timed: result?.timed ?? false }));
  }
}

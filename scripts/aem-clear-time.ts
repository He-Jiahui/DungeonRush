import { installContent } from '../src/content';
import { createSession } from '../src/game/session';
import { listDungeons } from '../src/run';
import { progressedProfile } from '../tests/integration/progress';
installContent();
const seed = Number(process.env.AEM_SEED ?? 242);
for (const depth of [1, 4, 8, 12])
  for (const { id: dungeonId } of listDungeons()) {
    if (
      (process.env.AEM_DUNGEON && dungeonId !== process.env.AEM_DUNGEON) ||
      (process.env.AEM_DEPTH && depth !== Number(process.env.AEM_DEPTH))
    )
      continue;
    const session = createSession(
      { role: 'dps', partyMode: 'party', depth, dungeonId, seed, autoplay: true },
      progressedProfile('dps', depth, seed),
    );
    for (let i = 0; i < 40 * 60 * 30 && !session.run.result; i++) session.step();
    console.log(
      JSON.stringify({
        seed,
        dungeonId,
        depth,
        success: !!session.run.result?.success,
        finalTime: session.run.result?.finalTime ?? null,
        deaths: session.run.deaths,
        room: session.run.roomIndex,
      }),
    );
  }

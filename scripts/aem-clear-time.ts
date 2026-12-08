import { installContent } from '../src/content';
import { createSession } from '../src/game/session';
import { listDungeons } from '../src/run';
import { progressedProfile } from '../tests/integration/progress';
installContent();
for (const depth of [1, 4, 8, 12])
  for (const { id: dungeonId } of listDungeons()) {
    const session = createSession(
      { role: 'dps', partyMode: 'party', depth, dungeonId, seed: 242, autoplay: true },
      progressedProfile('dps', depth, 242),
    );
    for (let i = 0; i < 40 * 60 * 30 && !session.run.result; i++) session.step();
    console.log(
      JSON.stringify({
        dungeonId,
        depth,
        success: !!session.run.result?.success,
        finalTime: session.run.result?.finalTime ?? null,
        deaths: session.run.deaths,
        room: session.run.roomIndex,
      }),
    );
  }

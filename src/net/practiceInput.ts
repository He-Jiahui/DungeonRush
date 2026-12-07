import { GridNav } from '../ai/nav';
import type { Intent, ISessionView, Vec2 } from '../core/types';
import { idleIntent } from './netSession';
/** Practice input is computed on the browser from the same public replica a player sees. */
export class PracticeInput {
  private nav: GridNav;
  private next = 0;
  private waypoint: Vec2 | null = null;
  constructor(private s: ISessionView) {
    this.nav = new GridNav(s.world.layout);
  }
  read(now: number): Intent {
    const { world, player: p, run } = this.s;
    const intent = idleIntent();
    if (!p.alive) return intent;
    const dist = (v: Vec2) => Math.hypot(p.pos.x - v.x, p.pos.z - v.z);
    const enemy = world
      .hostiles()
      .filter((e) => dist(e.pos) < 18 && world.lineOfSight(p.pos, e.pos))
      .sort((a, b) => dist(a.pos) - dist(b.pos))[0];
    const goal = enemy?.pos ?? run.objectivePos;
    if (goal && (!enemy || dist(goal) > 2.3)) {
      if (now >= this.next) {
        this.waypoint = this.nav.findPath(p.pos, goal)?.[0] ?? null;
        this.next = now + 180;
      }
      if (this.waypoint && dist(this.waypoint) > 0.15) {
        const len = dist(this.waypoint);
        intent.move = { x: (this.waypoint.x - p.pos.x) / len, z: (this.waypoint.z - p.pos.z) / len };
      }
    }
    if (goal) {
      intent.aimPoint = goal;
      intent.aimYaw = Math.atan2(goal.x - p.pos.x, goal.z - p.pos.z);
    }
    if (enemy) {
      intent.targetId = enemy.id;
      intent.use = ['a1', 'a2', 'a3','a4', 'heavy', 'basic'].flatMap((slot) => {
        const id = p.loadout[slot as keyof typeof p.loadout];
        return id ? [id] : [];
      });
    }
    return intent;
  }
}

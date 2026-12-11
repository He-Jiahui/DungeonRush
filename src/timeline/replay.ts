import {
  replicatedKeys, type Entity, type IGameSession, type ISessionView, type ReplicatedEntity,
  type SimEvent, type WorldView, type RestoredCast, type DungeonLayout,
} from '../core/types';
import { Grid } from '../sim/geometry';
import { castHistory } from '../core/castHistory';

// Only copy state consumed by the view. In particular, share immutable ability definitions
// instead of copying a character's entire skill library sixty times per second.
function actorFrame(e: Entity): ReplicatedEntity {
  const state = Object.fromEntries(replicatedKeys.map(k => [k, e[k]])) as unknown as ReplicatedEntity;
  const { abilities, visual, ...changing } = state;
  return { ...structuredClone(changing), visual, abilities: abilities.map(slot => ({...slot})) };
}
type GraphFrame=ReturnType<typeof import('./flows').inspectFlow>;
function capture(s: IGameSession, events: SimEvent[], flow: string, target: number, logLength: number, graph?:GraphFrame) {
  const w = s.world;
  return {
    tick: w.tick, time: w.time, entities: w.entities.map(actorFrame),
    projectiles: structuredClone(w.projectiles), zones: structuredClone(w.zones),
    doors: w.layout.doors.map(d => d.open),
    run: structuredClone(s.run), intent: structuredClone(s.player.intent),
    events: structuredClone(events), flow, target, logLength,graph,
  };
}
type RecordedFrame = ReturnType<typeof capture>;

class ReplayWorld extends Grid implements WorldView {
  restoredCasts?: RestoredCast[];
  state!: RecordedFrame;
  get entities() { return this.state.entities; }
  get time() { return this.state.time; }
  get tick() { return this.state.tick; }
  get projectiles() { return this.state.projectiles; }
  get zones() { return this.state.zones; }
  getEntity(id: number) { return this.entities.find(e => e.id === id); }
  party(downed = false) { return this.entities.filter(e => e.team === 'party' && e.kind !== 'enemy' && (e.alive || (downed && e.downed))); }
  hostiles() { return this.entities.filter(e => e.team === 'hostile' && e.alive); }
  show(state: RecordedFrame) {
    this.state = state;
    this.layout.doors.forEach((door, i) => {
      if (door.open === state.doors[i]) return;
      door.open = state.doors[i];
      for (const cell of door.cells) this.layout.solid[cell] = door.open ? 0 : 1;
    });
  }
}
export class PreviewReplay implements ISessionView {
  readonly world: ReplayWorld;
  readonly frames: RecordedFrame[] = [];
  private checkpoints: RestoredCast[][] = [];
  private history: ReturnType<typeof castHistory>;
  get run() { return this.world.state.run; }
  get options() { return this.source.options; }
  get playerId() { return this.source.playerId; }
  get player() { return Object.assign(this.world.getEntity(this.playerId)!, { intent: this.world.state.intent }); }
  constructor(private source: IGameSession, existingLayout?: DungeonLayout) {
    this.history = castHistory(source.world);
    // Door collisions on screen must follow the playhead independently of the simulation frontier.
    const layout = source.world.layout;
    this.world = new ReplayWorld(existingLayout ?? {...layout, solid:layout.solid.slice(), doors:structuredClone(layout.doors)});
  }
  record(events: SimEvent[], flow: string, target: number, logLength: number, graph?:GraphFrame) {
    if (this.frames.length % 30 === 0) this.checkpoints.push(this.history.at(this.source.world.time));
    this.frames.push(capture(this.source, events, flow, target, logLength,graph));
  }
  /** Keep recent contact, reaction and projectile events around the cursor, including
   * a short lead-in for their animation. Recover longer casts at their recorded age. */
  restoreBefore(frame: number) {
    const checkpoint = Math.max(0, Math.floor((frame - 30) / 30));
    const start = checkpoint * 30;
    this.show(start);
    this.world.restoredCasts = start ? this.checkpoints[checkpoint] : undefined;
    return start;
  }
  show(index: number) { this.world.show(this.frames[index]); }
}

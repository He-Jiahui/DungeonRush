import { Mesh, type Group } from 'three';
import type { RunState } from '../../core/types';
import { fixtureSites } from '../../run/fixtureSites';
import type { GroundFn } from '../ground';
import type { Disposer } from '../util';
import { industrialFixture } from './industrial';
import { shrineFixture } from './shrines';
import { travelReliquary } from './reliquary';
import { isSourceDungeon } from '../../run/keystones';
import type { FixtureModel } from './types';

export function installFixtures(dungeon: string, root: Group, ground: GroundFn, disposer: Disposer) {
  const resources = new Set<{dispose(): void}>();
  function attach(model: FixtureModel) {
    model.root.traverse(node => {
      if (!(node instanceof Mesh)) return;
      resources.add(node.geometry);
      for (const material of Array.isArray(node.material) ? node.material : [node.material]) resources.add(material);
    });
    model.update(0, 0);
    root.add(model.root);
  }
  const fixtures = (fixtureSites[dungeon] ?? []).map(site => {
    const model = industrialFixture(site.kind) ?? shrineFixture(site.kind);
    if (!model) throw new Error(`Missing dungeon fixture ${site.kind}`);
    const {x,z} = site.pos;
    model.root.position.set(x, ground(x,z), z);
    model.root.rotation.y = site.yaw ?? 0;
    attach(model);
    return {model, shown: 0};
  });
  const socket = isSourceDungeon(dungeon) ? travelReliquary() : undefined;
  const signal=isSourceDungeon(dungeon)?industrialFixture('herdBeacon'):undefined;
  if(signal){attach(signal);signal.root.visible=false;}
  if (socket) {
    attach(socket);
    socket.root.visible = false;
  }
  for (const resource of resources) disposer.add(resource);
  let previousTime: number | undefined;
  return (run: RunState) => {
    if(signal){
      const actor=run.beat?.type==='counterattack'?run.beat.actors[0]:undefined;
      signal.root.visible=!!actor;
      if(actor){signal.root.position.set(actor.x,actor.y??ground(actor.x,actor.z),actor.z);signal.update(Number(actor.used),run.elapsed);}
    }
    if (socket) {
      const actor = run.beat?.type === 'boss' ? run.beat.actors[0] : undefined;
      socket.root.visible = !!actor;
      if (actor) {
        socket.root.position.set(actor.x, actor.y ?? ground(actor.x,actor.z), actor.z);
        socket.update(Number(actor.done),run.elapsed);
      }
    }
    if (!fixtures.length) return;
    const beat = run.beat?.keystone ? run.beat : undefined;
    // The ledger survives room changes and is also present in a fresh LAN snapshot.
    const complete = !beat && run.beats.some(result => result.type === 'recover');
    const elapsed = run.elapsed;
    const dt = previousTime === undefined ? Infinity : elapsed - previousTime;
    previousTime = elapsed;
    fixtures.forEach((fixture, index) => {
      const actor = beat?.actors[index];
      const target = actor?.done || complete ? 1 : actor?.progress ?? 0;
      const delta = target - fixture.shown;
      // Animate a turn of the handle locally. On a jump in shared time, restore the pose immediately.
      fixture.shown += dt < 0 || dt > 0.5 ? delta : Math.sign(delta) * Math.min(Math.abs(delta), dt * 2.5);
      fixture.model.update(fixture.shown, elapsed);
    });
  };
}

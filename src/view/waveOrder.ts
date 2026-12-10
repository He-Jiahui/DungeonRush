import type { Zone, ResolvedShape } from '../core/types';
/** The same absolute arm time is one wave (e.g. all simultaneous bell ropes). A moving
 * frontier ranks the next three waves without consulting the simulation's private scheduler. */
export class WaveOrder {
  private previous = new Map<number, { shape: ResolvedShape; arm: number; confirmedByEvent:boolean }>();
  private spent: { shape: ResolvedShape; until: number }[] = [];
  update(now: number, zones: readonly Zone[]) {
    const next:typeof this.previous = new Map(),
      order = new Map<number, number>(),
      waiting = new Set<number>();
    const groups = new Map<string, Zone[]>();
    for (const z of zones) {
      if (
        !z.abilityId ||
        ![
          'boss.vharn.turn',
          'boss.eclipsed.wax',
          'boss.eclipsed.procession',
          'boss.bellwarden.toll',
          'boss.bellwarden.ropes',
          'boss.ysolde.ripple',
        ].includes(z.abilityId) ||
        z.team !== 'hostile'
      )
        continue;
      const arm = this.previous.get(z.id)?.arm ?? now + z.delayLeft;
      next.set(z.id, { arm, shape: z.shape, confirmedByEvent:z.def?.fieldCue==='wave' });
      const key = z.ownerId + ':' + z.abilityId;
      const list = groups.get(key) ?? [];
      list.push(z);
      groups.set(key, list);
    }
    for (const group of groups.values()) {
      const times = [...new Set(group.map((z) => Math.round(next.get(z.id)!.arm * 60)))].sort((a, b) => a - b);
      for (const z of group) {
        const rank = 1 + times.indexOf(Math.round(next.get(z.id)!.arm * 60));
        order.set(z.id, z.def?.presentationWave ?? Math.min(3, rank));
        if (rank > 1) waiting.add(z.id);
      }
    }
    this.spent = this.spent.filter((h) => h.until > now);
    for (const [id, v] of this.previous)
      if (!v.confirmedByEvent && !next.has(id) && Math.abs(now - v.arm) < 0.12) this.settled(v.shape,now);
    this.previous = next;
    return { order, waiting, spent: this.spent };
  }
  settled(shape:ResolvedShape,time:number){
    this.spent.push({shape,until:time+.6});
  }
  clear() {
    this.previous.clear();
    this.spent = [];
  }
}

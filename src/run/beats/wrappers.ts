import { call } from './casts';
import { Parts, near, task } from './parts';
import { vdist, yawTo, pointInShape } from '../../core/math';
import type { SimEvent, Vec2 } from '../../core/types';
import { getBlueprint } from '../dungeons';
export class BossRoom extends Parts {
  private fullPealAt = -Infinity;
  private taperSaved = false;
  private outLamps = new Set<number>();
  private guestHelper?: number;
  private guest: number | undefined;
  private silted = false;
  private usedMotes = new Set<number>();
  private phase = 0;
  private charges = 0;
  private rings: number[] = [];
  protected area(at: Vec2, radius: number, warn: number, damage: number, duration = 0) {
    return this.w.spawnZone({
      pos: { x: at.x, z: at.z },
      ownerId: 0,
      team: 'hostile',
      abilityId: 'beat.flare',
      def: {
        type: 'zone',
        at: 'self',
        shape: { kind: 'circle', radius },
        delay: warn,
        duration,
        interval: 1,
        neutralDamage: damage,
        visual: 'fire_pool',
        onTick: [],
      },
    });
  }
  protected initBoss() {
    const { a, w, s } = this;
    const b = this.h.boss();
    if (!b) return;
    if (['throne', 'sanctum', 'nave', 'counting'].includes(this.room))
      a.sort((x, y) => vdist(x, this.h.entry) - vdist(y, this.h.entry));
    const n = s.threadTokens;
    this.charges = n;
    const room = this.room;
    if (this.spec.type === 'boss') {
      b.custom.threadTokens = n;
      b.custom.pledge = s.pledge;
      if (room === 'greatring') {
        for (const p of w.layout.props.filter((p) => p.kind === 'stalagmite' && near(p.pos, this.h.centre, 27)))
          a.push({ ...p.pos, kind: 'works', progress: 0, meter: 1, done: false, cooldown: 0, used: false });
      } else if (room === 'scalegate') {
        s.lauds = n + Number(s.pockets.includes('tally-of-names'));
        a.length = 0;
      } else a.splice(Math.min(4, n + Number(room === 'counting' && s.pledge === 1)));
      if (room === 'throne') b.custom.darkMouths = a.map(({ x, z }) => ({ x, z }));
      if (room === 'sanctum') a.forEach((x) => (x.usable = true));
      if (s.info.thread?.id === 'relic') a.forEach((x) => (x.usable = true));
    }
    if (room === 'cistern') a[0].usable = true;
    if (room === 'branding') {
      a.push({ ...b.pos, kind: 'mover', done: false, progress: 0, meter: 1, used: false, cooldown: 0, usable: false });
      if (s.pockets.includes('herd-caller'))
        a.push({
          ...this.h.entry,
          kind: 'captive',
          done: false,
          progress: 0,
          meter: 1,
          used: false,
          cooldown: 0,
          usable: true,
        });
    }
    if (room === 'greatring' && s.pledge === 0)
      a.push({
        ...this.h.entry,
        kind: 'station',
        done: false,
        progress: 0,
        meter: 1,
        used: false,
        cooldown: 0,
        usable: true,
      });
  }
  protected tickBoss() {
    const { s, w, a } = this;
    const b = this.h.boss();
    if (!b?.alive) return;
    const phase = Number(b.custom.phase ?? 1),
      change = phase !== this.phase;
    this.phase = phase;
    if (s.info.thread?.id === 'relic') {
      for (const [i] of this.presses) {
        if (a[i].done || s.threadTokens <= 0) continue;
        s.threadTokens--;
        a[i].done = s.threadTokens === 0;
        a[i].cooldown = 4;
        this.live.tokens = s.threadTokens;
        w.interrupt(b, { force: true });
        w.applyStatus(b, 'st.staggered', { duration: 3 });
        w.announce({ key: 'fixture.spent' }, 'success');
      }
      return;
    }
    switch (this.room) {
      case 'kiln':
        if (change && phase === 2 && s.pledge !== 0)
          for (const x of a.filter((x) => x.done).slice(0, 2)) x.done = false;
        for (let i = 0; i < a.length; i++) if (this.stand(i, 3, this.humans, true)) a[i].done = true;
        if (a.every((x) => x.done)) {
          b.custom.beatGuard = 1.2;
          b.custom.clinkered = true;
        } else if (phase === 2 && this.due('draw', this.solo ? 20 : 15)) {
          const x = a.filter((x) => !x.done).sort((x, y) => vdist(b.pos, x) - vdist(b.pos, y))[0];
          if (x) {
            w.emit({ type: 'gatherTell', pos: b.pos, end: x, radius: 0.2, duration: 2.5 });
            w.schedule(2.5, () => {
              if (b.alive && b.inCombat && !x.done && !b.custom.clinkered)
                b.custom.stoked = Math.min(4, Number(b.custom.stoked ?? 0) + 1);
            });
          }
        }
        break;
      case 'cistern':
        if (this.presses.has(0)) {
          for (const e of w.hostiles()) if (near(e.pos, this.h.centre, 17)) w.interrupt(e);
          for (const z of w.zones.slice())
            if (near(z.shape.pos, this.h.centre, 17) && z.team === 'hostile') w.removeZone(z.id);
          a[0].cooldown = this.solo ? 18 : 25;
          a[0].used = true;
          if (phase >= 2) this.clock = 3;
        }
        if (this.clock > 0) {
          this.clock -= this.dt;
          if (this.clock <= 0 && !call(w, b, 'beat.siltBell')) this.clock = 0.25;
        }
        if (phase >= 2 && this.silted && a[0].used) {
          const helper = this.helpers.find((p) => p.role === 'healer') ?? this.helpers.find((p) => p.role === 'dps');
          if (helper) helper.custom.beatGoal = a[0];
          if (!this.humans.concat(helper ? [helper] : []).some((p) => !p.stunned && near(p.pos, a[0]))) {
            a[0].progress = Math.max(0, a[0].progress - this.dt / 6);
            break;
          }
          a[0].progress += this.dt / 3;
          if (a[0].progress >= 1) {
            a[0].cooldown = Math.min(a[0].cooldown, this.solo ? 18 : 25);
            this.silted = false;
            a[0].used = false;
            a[0].progress = 0;
          }
        }
        break;
      case 'belfry':
        if (phase >= 2)
          for (const e of w.hostiles().filter((e) => e.defId.includes('sexton')))
            if (task(w, e, 'sabotage', a[0])) {
              a[0].progress += this.dt / 6;
              if (a[0].progress >= 1) {
                a[0].cooldown = Math.max(a[0].cooldown, 15);
                a[0].progress = 0;
              }
            }
        break;
      case 'branding':
        if (this.presses.has(4)) {
          a[4].done = true;
          this.hazard('herd', { x: 230, z: 140 }, 32, 8, -Math.PI / 2, 4, 150);
        }
        for (let i = 0; i < 3; i++) {
          const x = a[i];
          if (!x.lit && this.stand(i, 2)) {
            x.lit = true;
            x.meter = 20;
          }
          if (x.lit && (x.meter -= this.dt) <= 0) x.lit = false;
        }
        if (w.hasStatus(b, 'st.e.winded')) {
          let x = a[3];
          if (!x)
            a.push(
              (x = {
                ...b.pos,
                kind: 'mover',
                progress: 0,
                done: false,
                meter: 1,
                cooldown: 0,
                used: false,
                usable: true,
              }),
            );
          Object.assign(x, b.pos);
          x.usable = true;
          if (this.presses.has(3)) {
            this.counter++;
            x.cooldown = 3;
            if (this.counter >= 3) b.custom.hobbled = true;
          }
        } else if (a[3]) a[3].usable = false;
        break;
      case 'dousing':
        if (phase >= 2) {
          const patches = getBlueprint(s.info.id).overlays!;
          for (const e of [b, ...w.party()]) e.custom.beatSlow = a.some((x) => !x.done && near(x, e.pos, 6)) ? 0.7 : 1;
          for (const [i, x] of a.entries()) {
            const idx = patches.findIndex((p) => p.room === 'dousing' && near(p.at, x, 2));
            if (idx < 0 || !s.floorActive) continue;
            if (x.lit && !x.done && (x.meter -= this.dt) <= 0) x.done = true;
            if (x.done) {
              s.floorActive[idx] = false;
              if (!(s.protectedLamps ??= []).includes(idx)) s.protectedLamps.push(idx);
            } else if (!x.lit && !s.floorActive[idx] && (x.progress += this.dt / 3) >= 1) {
              this.area(x, 6, 0, 45, 6);
              x.lit = true;
              x.meter = 6;
            }
          }
        }
        break;
      case 'guesthall':
        if (phase >= 2) {
          const indices = getBlueprint(s.info.id).overlays!.flatMap((p, i) => (p.room === 'guesthall' ? [i] : []));
          for (const [i, x] of a.entries()) {
            const human = this.humans.some((p) => !p.stunned && near(p.pos, x));
            let held = false;
            if (!human && x.used && !x.cooldown && (this.guestHelper === undefined || this.guestHelper === i)) {
              const helper =
                this.helpers.find((p) => p.role === 'healer') ?? this.helpers.find((p) => p.role === 'dps');
              if (helper) {
                this.guestHelper = i;
                helper.custom.beatGoal = x;
                held = !helper.stunned && near(helper.pos, x);
              }
            }
            if (human && this.guestHelper === i) this.guestHelper = undefined;
            if ((s.pilgrim && i === 0) || held || (human && !x.cooldown && (x.used || this.stand(i, 3)))) {
              if (s.floorActive) s.floorActive[indices[i]] = true;
              if (
                !(s.pilgrim && i === 0) &&
                this.due('pour', 12) &&
                call(w, b, 'beat.pourGuest')
              )
                this.guest = i;
            }
          }
        }
        break;
      case 'sanctum':
        if (change) {
          a.forEach((x) => (x.done = false));
          this.rings = [];
          this.fullPealAt = -Infinity;
        }
        if (this.time - this.fullPealAt < 5) {
          for (const helper of this.helpers) {
            const i = a.findIndex((x) => !x.done && near(helper.pos, x));
            if (i >= 0) this.presses.set(i, helper);
          }
        }
        for (const [i] of this.presses) {
          const x = a[i];
          x.done = true;
          const targets = w.hostiles().filter((e) => near(e.pos, x, 12));
          if (s.pledge === 0) {
            for (const z of w.zones.slice()) if (near(z.shape.pos, x, 12)) w.removeZone(z.id);
            for (const e of targets.filter((e) => e.defId.includes('thrall')))
              w.teleport(
                e,
                w.nearestWalkable(
                  { x: x.x + Math.sin(yawTo(x, e.pos)) * 12, z: x.z + Math.cos(yawTo(x, e.pos)) * 12 },
                  e.radius,
                ),
              );
          } else if (s.pledge === 1) {
            for (const e of targets) w.interrupt(e);
            const r = targets.find((e) => e.defId.includes('reflection'));
            if (r) w.kill(r);
          } else for (const e of targets) if (e !== b) w.applyStatus(e, 'st.staggered', { duration: 1.5 });
          this.rings = this.rings.filter((t) => this.time - t <= 5);
          this.rings.push(this.time);
          if (this.rings.length === 2 && phase === 3) {
            this.fullPealAt = this.time;
            w.announce({ key: 'beat.fullPeal' }, 'info', 5);
          }
          if (phase === 3 && this.rings.length === 4) w.applyStatus(b, 'st.staggered', { duration: 3 });
        }
        break;
      case 'greatring':
        for (const [i] of this.presses)
          if (a[i].usable) {
            a[i].done = true;
            this.hazard('herd', { x: 44, z: 139 }, 46, 10, 0, 4, 150);
          }
        for (const [i, x] of a.entries())
          if (!x.usable && this.charges > 0 && this.stand(i, 2)) {
            const idx = w.layout.props.findIndex((p) => p.pos.x === x.anchor?.x && p.pos.z === x.anchor?.z);
            if (!s.fallenPiers?.includes(idx)) {
              (s.braced ??= []).push(idx);
              this.charges--;
              x.done = true;
            }
          }
        break;
      case 'nave':
        if (phase === 3) {
          a.forEach((x, i) => {
            const mote = w.hostiles().find((e) => e.defId === 'boss.eclipsed.add.mote' && near(e.pos, x, 2.2));
            if (mote && !this.usedMotes.has(mote.id)) {
              this.usedMotes.add(mote.id);
              if ((s.tapers ?? 0) >= 3 && !this.taperSaved) this.taperSaved = true;
              else this.outLamps.add(i);
            }
            x.lit = !this.outLamps.has(i);
            x.radius = 3.5;
            x.kind = 'zone';
          });
        }
        for (const p of w.party()) p.custom.moonCover = phase === 3 && a.some((x) => x.lit && near(x, p.pos, 3.5));
        break;
      case 'counting':
        if (phase >= 2 && s.floorActive) {
          const indices = getBlueprint(s.info.id).overlays!.flatMap((p, i) => (p.room === 'counting' ? [i] : []));
          for (const x of a) {
            const idx = indices
              .slice()
              .sort(
                (i, j) =>
                  vdist(getBlueprint(s.info.id).overlays![i].at, x) - vdist(getBlueprint(s.info.id).overlays![j].at, x),
              )[0];
            s.floorActive[idx] = false;
            if (!(s.protectedLamps ??= []).includes(idx)) s.protectedLamps.push(idx);
          }
          if (phase === 3 && s.looseSeal && s.pockets.includes('delvers') && this.counter < 2) {
            s.looseSeal = null;
            this.counter++;
          }
        }
        break;
      case 'throne':
        if (change && phase === 3 && s.threadTokens === 4) this.clock = 6;
        b.custom.beatGuard = this.clock > 0 ? 1.15 : 1;
        this.clock -= this.dt;
        break;
    }
    this.count(
      this.spec.type === 'boss' ? s.threadTokens : a.filter((x) => x.done).length,
      this.spec.type === 'boss' ? 4 : a.length,
    );
  }
  protected bossEvent(ev: SimEvent) {
    if (ev.type === 'dash' && this.room === 'branding') {
      const b = this.h.boss();
      if (!b || ev.id !== b.id) return;
      const dx = ev.to.x - ev.from.x,
        dz = ev.to.z - ev.from.z;
      for (const x of this.a.slice(0, 3)) {
        const t = Math.min(
          1,
          Math.max(0, ((x.x - ev.from.x) * dx + (x.z - ev.from.z) * dz) / (dx * dx + dz * dz || 1)),
        );
        if (x.lit && near(x, { x: ev.from.x + dx * t, z: ev.from.z + dz * t }, 2)) {
          x.lit = false;
          this.w.schedule(t * ev.duration, () => {
            if (b.alive && b.inCombat) this.w.applyStatus(b, 'st.e.winded', { duration: 3 });
          });
          break;
        }
      }
    }
    if (ev.type === 'zoneArmed' && this.room === 'nave' && this.s.bossPhase === 3) {
      const z = this.w.zones.find((v) => v.id === ev.id);
      if (z?.abilityId === 'boss.eclipsed.wax')
        for (const [i, x] of this.a.entries())
          if (!this.outLamps.has(i) && pointInShape(z.shape, x)) {
            if ((this.s.tapers ?? 0) >= 3 && !this.taperSaved) this.taperSaved = true;
            else this.outLamps.add(i);
          }
    }
    if (ev.type !== 'abilityRelease') return;
    const { a, w } = this;
    const b = this.h.boss();
    if (!b || b.id !== ev.id) return;
    if (this.room === 'cistern' && ev.abilityId === 'beat.siltBell') {
      a[0].cooldown *= 2;
      this.silted = true;
    }
    if (this.room === 'guesthall' && ev.abilityId === 'beat.pourGuest' && this.guest !== undefined) {
      const x = a[this.guest];
      x.used = false;
      x.progress = 0;
      x.cooldown = 3;
    }
    if (this.room === 'kiln' && ev.abilityId === 'boss.dross.anvil')
      for (const x of a) if (near(x, ev.aimPoint, 2.2)) x.done = true;
    if (
      this.room === 'belfry' &&
      !a[0].cooldown &&
      ev.abilityId === 'boss.bellwarden.clapper' &&
      near(b.pos, a[0], 7) &&
      Math.cos(yawTo(b.pos, a[0]) - ev.yaw) >= Math.cos((55 * Math.PI) / 180)
    ) {
      w.applyStatus(b, 'st.staggered', { duration: 3 });
      for (const z of w.zones.slice()) if (z.abilityId === 'boss.bellwarden.toll') w.removeZone(z.id);
      a[0].cooldown = 20;
    }
    if (this.room === 'branding' && ev.abilityId.endsWith('.1'))
      for (const x of a)
        if (x.lit && near(x, ev.aimPoint, 4)) {
          w.applyStatus(b, 'st.e.winded', { duration: 3 });
          x.lit = false;
        }
  }
}

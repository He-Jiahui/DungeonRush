import { changePier } from '../standingStones';
import { keystones } from '../keystones';
import { pledgeLabel } from './interact';
import { itemLabel } from './guidance';
import { getNav } from '../../ai/nav';
import { fixtureSites } from '../fixtureSites';
import { atFixture } from './interact';
import { call } from './casts';
import { vdist, vlerp, yawTo } from '../../core/math';
import { getBlueprint } from '../dungeons';
import { chalkAt, onPatch } from '../roadFloors';
import { Parts, near, task, travel } from './parts';
import { BossRoom } from './wrappers';
import type { Entity, SimEvent } from '../../core/types';
import type { MsgKey } from '../../i18n/types';
export class BeatRoom extends BossRoom {
  private jobs = new Map<number, number>();
  private lastInterrupt = -Infinity;
  private archQueue: number[] = [];
  private seq: number[] = [];
  private prevNote = -1;
  private autoResolved = false;
  private line = 0;
  private lights = 0;
  private cleanPacks = new Set<number>();
  private hits = new Set<number>();
  private kills = 0;
  private litKills = 0;
  private steps = 0;
  private stageLive = false;
  private judged = false;
  private escrow = new Map<number, number>();
  initialize() {
    const { type, room } = this.spec;
    const a = this.a;
    const use = (...ids: number[]) => ids.forEach((i) => (a[i].usable = true));
    const items = (n: number) =>
      a.slice(0, n).forEach((x) => {
        x.kind = 'item';
        x.usable = true;
      });
    switch (type) {
      case 'pledge':
      case 'toll':
      case 'hunt':
        a.forEach((x) => (x.usable = true));
        break;
      case 'carry':
        items(1);
        if (room === 'ossuary') use(1);
        break;
      case 'chase':
      case 'escort':
        a.forEach((x) => (x.kind = 'mover'));
        break;
      case 'rescue':
        a.forEach((x) => (x.kind = 'captive'));
        break;
      case 'hold':
        use(0);
        a[0].radius = 5;
        break;
      case 'recover':
        if (this.spec.keystone) {
          const mode = this.spec.keystone;
          const sites=fixtureSites[this.s.info.id];
          for(const [i,site] of sites.entries()){
            const actor=a[i];
            actor.fixtureKind=site.kind;
            actor.yaw=site.yaw??0;
            actor.usable=i===0 && (mode==='sequence'||mode==='breach');
          }
          if (mode === 'defend') a[0].radius = 2.2;
          if (mode === 'priority') {
            const captain=this.h.enemies().find(e=>e.defId===keystones[this.s.info.id].lead);
            if(captain)a.push({...captain.pos,targetId:captain.id,kind:'watch',progress:0,done:false,used:false,cooldown:0,meter:100});
          }
          this.live.meter.label = 'key.step';
        } else use(0);
        break;
      case 'defend':
        a.forEach((x) => (x.kind = 'works'));
        if (this.s.pockets.includes('prop-timber')) a[0].meter = 150;
        break;
      case 'feed':
        a[4].kind = 'zone';
        a[4].radius = this.banded(8, 7, 7, 6) + Number(this.solo);
        if (this.s.pockets.includes('ewer')) this.score = this.needFeed() / 4;
        break;
      case 'surge':
        if (this.solo) a.splice(2, 1);
        items(a.length - 1);
        use(a.length - 1);
        break;
      case 'weigh':
        if (room === 'assay') {
          items(6);
          use(6);
        }
        break;
      case 'slip':
        items(1);
        if (this.hard) a.push({ ...a[2] });
        a.slice(2).forEach((x) => {
          x.kind = 'watch';
          x.radius = 12;
        });
        break;
      case 'seize': {
        const bell = this.w.layout.props.find((p) => p.kind === 'bell' && near(p.pos, this.h.centre, 45));
        Object.assign(a[2], bell?.pos ?? this.h.centre);
        break;
      }
      case 'kindle':
        if (this.solo && room === 'rampart') a.pop();
        break;
      case 'lesson':
        if (room === 'narthex') use(0);
        break;
      case 'miniboss':
      case 'boss':
        this.initBoss();
        break;
    }
    if (type === 'toll') {
      const rng = this.w.rng.fork(this.spec.id);
      for (let i = 0; i < Math.max(3, this.banded(3, 4, 4, 5) - Number(this.solo)); i++) this.seq.push(rng.int(0, 3));
      if (!this.hard) this.live.notes = [];
    }
    for (const x of a) {
      x.anchor = { x: x.x, z: x.z };
      if(x.fixtureKind){
        // Keep the render and use positions identical. Only resolve the height of this floor.
        x.y=this.w.nearestWalkable(x,.1).y;
        continue;
      }
      if (x.kind !== 'zone' && x.kind !== 'watch' && this.room !== 'belfry') {
        const clearance = 0.65;
        let point = this.w.nearestWalkable(x, clearance);
        if (type === 'pledge' && (point.x !== x.x || point.z !== x.z)) {
          // A wagon or shrine can cover the authored point. Put its station on the walk-in side
          // at the same clearance, so approaching the prop does not leave the prompt behind it.
          const toEntry = vdist(x, this.h.entry);
          if (toEntry > 0) {
            const nearFace = vlerp(x, this.h.entry, Math.min(1, vdist(x, point) / toEntry));
            point = this.w.nearestWalkable(nearFace, clearance);
          }
        }
        Object.assign(x, point);
      }
    }
    if (this.room === 'cloisters' && this.s.pockets.includes('way-mark'))
      this.live.path = [
        { x: 184, z: 118 },
        { x: 184, z: 146 },
        { x: 184, z: 160 },
        { x: 152, z: 160 },
      ];
    if (this.spec.type === 'chase') this.live.path = [{ x: 97, z: 74 }];
    this.s.beat = this.live;
    this.w.emit({
      type: 'beatStart',
      id: this.spec.id,
      roomId: this.room,
      stream: this.spec.slot === 'arena3' || this.spec.slot === 'arena6',
    });
    this.w.announce(
      { key: 'beat.banner', params: { title: { label: this.spec.title }, job: { label: this.spec.instruction } } },
      'info',
      4,
    );
  }
  private needFeed() {
    return Math.ceil(this.h.quota() * (this.banded(0.55, 0.6, 0.65, 0.7) - (this.solo ? 0.1 : 0)));
  }
  private tickKeystone() {
    const {a,h,spec}=this;
    const fighting=h.remaining();
    if(spec.keystone==='priority'){
      const enemyId=keystones[this.s.info.id].lead;
      const captain=h.enemies().find(e=>a[0]?.targetId!==undefined?e.id===a[0].targetId:e.defId===enemyId);
      if(captain){
        if(!a.length)a.push({...captain.pos,targetId:captain.id,kind:'watch',progress:0,done:false,used:false,cooldown:0,meter:100});
        Object.assign(a[0],captain.pos,{targetId:captain.id});
        for(const actor of this.w.party()) if(actor.brain) actor.custom.objFocus=captain.id;
        if(this.room==='bailey' && this.hard && captain.inCombat && !captain.custom.calledWatch && call(this.w,captain,'beat.patrolCall'))
          captain.custom.calledWatch=true;
      }
      // A reinforcement may still be queued. Only a witnessed captain death earns an early kill.
      if(!fighting&&a[0]&&!a[0].done){
        a[0].done=true;
        a[0].used=false;
      }
    }else if(spec.keystone==='defend'){
      const station=a[0], seconds=this.solo?3:6;
      if(!station.done){
        const present=this.w.party().some(p=>p.alive&&!p.downed&&!p.stunned&&atFixture(station,p.pos,this.w));
        station.work=seconds;
        station.progress=Math.max(0,Math.min(1,station.progress+(present?1:-.5)*this.dt/seconds));
        if(present && fighting)station.contested=true;
        if(station.progress===0)station.contested=false;
        if(station.progress>=1-1e-8)this.completeFixture(0,!!station.contested);
      }
    }else{
      const i=a.findIndex(x=>!x.done);
      if(i>=0 && this.presses.has(i)){
        this.completeFixture(i,fighting);
        if(a[i+1])a[i+1].usable=true;
      }
    }
    this.count(a.filter(x=>x.done).length+Number(!fighting),a.length+1);
    if(!fighting && a.every(x=>x.done))this.grade(a.length>0&&a.every(x=>x.used));
  }
  private completeFixture(i:number,underPressure:boolean){
    const actor=this.a[i];
    if(!actor.fixtureKind||actor.done)return;
    Object.assign(actor,{done:true,usable:false,used:underPressure,progress:1});
    this.w.announce({key:`fixture.done.${actor.fixtureKind}`},'success');
  }
  private idsAt(i: number) {
    return this.h.enemies(i);
  }
  private timedFull(times: number[]) {
    this.grade(!this.autoResolved && this.time - (this.first < 0 ? 0 : this.first) <= times[this.band]);
  }
  tick(dt: number) {
    if (this.finished) return;
    this.beginTick(dt);
    this.items();
    this.support();
    const { a, h, w, s } = this;
    const type = this.spec.type;
    const foes = h.enemies();
    const solo = this.solo;
    if (type === 'boss' || type === 'miniboss') {
      this.tickBoss();
      return;
    }
    if (type === 'reckoning') return;
    if (type === 'pledge') {
      for (const [i, p] of this.presses) {
        if (s.pledge !== undefined) break;
        s.pledge = i;
        // Pledges finish the choice without grading a room or awarding a thread token.
        this.count(1, 1);
        this.finished = true;
        a.forEach((x) => (x.done = true));
        w.emit({ type: 'pledgeChosen', id: this.spec.id, choice: i, hero: p.id });
        w.announce(
          {
            key: 'beat.choose',
            params: {
              name: p.name,
              choice: { label: pledgeLabel(s.info.thread!.id, i) },
            },
          },
          'success',
          3,
        );
      }
      return;
    }
    if (type === 'lesson') {
      if(this.spec.instruction==='key.entry')return;
      if (!a[0].done && (this.room === 'narthex' ? this.presses.has(0) : this.stand(0, 2))) {
        a[0].done = true;
        w.announce({ key: 'beat.feedback.practiced', params: { title: { label: this.spec.title } } }, 'success');
      }
      return;
    }
    if (this.lapsing) {
      if (!h.remaining()) this.finish('lapsed');
      return;
    }
    switch (type) {
      case 'counterattack': {
        const signal=a[0];
        const next=Array.from({length:h.groups},(_,i)=>i).find(i=>!h.spawned(i)) ?? h.groups;
        const cleared=Array.from({length:next},(_,i)=>i).filter(i=>!h.remaining(i)).length;
        this.count(cleared,h.groups);
        if(cleared===h.groups){this.grade(signal.used);return;}
        signal.usable=next>0 && next<h.groups && cleared<next && !signal.used;
        if(signal.usable && this.presses.has(0)){signal.used=true;signal.usable=false;this.stage=next;}
        if(next<h.groups && (cleared===next || (signal.used && this.stage===next))) h.stream(next,this.h.centre);
        return;
      }
      case 'recover': {
        if(this.spec.keystone){this.tickKeystone();return;}
        const seal = a[0];
        if (this.presses.has(0) && !seal.done) {
          seal.done = true;
          seal.used = h.remaining();
        }
        this.count(Number(seal.done) + Number(!h.remaining()), 2);
        if (seal.done && !h.remaining()) this.grade(seal.used);
        return;
      }
      case 'gauntlet': {
        const cycle = 4.1 + [4, 3.5, 3, 2.6][Math.max(0, this.band - Number(solo))];
        for (const [i, z] of [20, 36, 52].entries())
          if (this.due('pour' + i, cycle, (i * cycle) / 3))
            this.hazard('slag', { x: 28, z }, i === 1 ? 6 : 5, 8, 0, 1.6, 45, 2.5);
        if (this.first < 0 && this.humans.some((p) => p.pos.z >= 20)) this.first = this.time;
        if (this.stand(0, this.banded(3, 3, 4, 4), this.humans, true)) this.timedFull([34, 30, 27, 24]);
        this.count(a[0].progress, 1);
        if (this.hard && !a[0].used && a[0].progress > 0 && this.steps++ === 0) {
          this.hazard('slag', { x: 28, z: 52 }, 5, 8, 0, 1.6, 45, 2.5);
        }
        break;
      }
      case 'sabotage':
      case 'cleanse': {
        const jam = type === 'sabotage';
        for (const [i, x] of a.entries()) {
          if (x.done) continue;
          if (this.stand(i, this.banded(4, 4, 5, 5), this.humans, true)) {
            x.done = true;
            h.cancel(i);
            continue;
          }
          if (!h.spawned(i) && (jam || this.time >= 15 * i)) h.stream(i, x, jam ? 'mob.ember.acolyte' : undefined, jam);
          if (h.spawned(i) && !this.idsAt(i).length) {
            x.meter -= dt;
            if (x.meter <= 100 - (jam ? 6 : 20)) {
              x.done = true;
              this.autoResolved = true;
            }
          }
          if (!jam && h.spawned(i) && foes.length && this.due('relief' + i, 15, 15 * (i + 1))) h.pressure(3, x);
        }
        if (jam) {
          if (s.pockets.includes('tally-slate'))
            this.live.scout = a
              .filter((x, i) => !x.done && this.idsAt(i).some((e) => e.defId.endsWith('.bomber')))
              .map(({ x, z }) => ({ x, z }));
          if (this.hard)
            for (const e of foes.filter((e) => e.defId.endsWith('.acolyte'))) {
              const i = a.findIndex((x) => x.done && near(e.pos, x, 8));
              if (i >= 0 && call(w, e, 'beat.stoke')) this.jobs.set(e.id, i);
            }
          if (!a[0].done && this.due('flare', 12)) for (const x of a) this.area(x, 4, 1.6, 40 + this.band * 8);
          for (const e of foes) e.custom.beatHaste = a[1].done ? 1 : 1.15;
          if (!a[2].done && this.due('relief', 25) && h.remaining()) h.pressure(4, h.entry);
        } else {
          if (!a[0].done && this.due('gust', 10)) this.hazard('gust', { x: 118, z: 110 }, 28, 6, Math.PI / 2, 2, 1);
          if (!a[1].done && this.due('rock', 7)) this.area({ x: 148, z: 120 }, 3, 1.6, 60);
          for (const e of [...foes, ...w.party()]) e.custom.beatSlow = !a[2].done && near(e.pos, a[2], 8) ? 0.75 : 1;
        }
        this.count(a.filter((x) => x.done).length, 3);
        if (a.every((x) => x.done)) this.timedFull(jam ? [60, 55, 50, 46] : [60, 56, 52, 48]);
        break;
      }
      case 'hunt': {
        const head = this.idsAt(2).find((e) => e.defId.endsWith('.crusher'));
        if (!head) {
          this.grade(this.counter <= 1);
          break;
        }
        if (
          this.time >= (this.elapsedBy.get('whistle') ?? this.banded(26, 22, 19, 16)) &&
          call(w, head, 'beat.shiftWhistle')
        )
          this.elapsedBy.set('whistle', this.time + this.banded(26, 22, 19, 16));
        for (const [i] of this.presses) {
          const gang = [0, 1]
            .map((j) => this.idsAt(j))
            .filter((g) => g.length && g.every((e) => !e.inCombat))
            .sort((g, k) => vdist(g[0].pos, a[i]) - vdist(k[0].pos, a[i]))[0];
          if (gang) {
            for (const e of gang) {
              e.custom.objGoal = a[i];
              e.custom.objUntil = w.time + 14;
            }
            a[i].done = ++a[i].progress >= this.banded(2, 2, 1, 1);
          }
        }
        this.count(head.alive ? 0 : 1, 1);
        break;
      }
      case 'toll': {
        const replay = this.hard ? 14 : 10;
        const t = this.time - (this.elapsedBy.get('call') ?? 0);
        const note = Math.floor((Math.max(0, t) % replay) / 0.9);
        this.live.cue = t >= 0 && note < this.seq.length ? this.seq[note] : undefined;
        if (note !== this.prevNote && this.live.cue !== undefined)
          this.w.emit({ type: 'beatCue', pos: a[this.live.cue], note: this.live.cue });
        this.prevNote = note;
        if (s.pockets.includes('mural') && this.time < replay) this.live.cue = this.seq[this.stage];
        if (!this.hard) this.live.notes = this.seq.slice(0, t >= 0 ? note + 1 : 0);
        if (!this.hard) {
          const hint = a[this.seq[this.stage]],
            helper = this.helpers
              .filter((p) => p.role !== 'tank')
              .sort((l, r) => vdist(l.pos, hint) - vdist(r.pos, hint))[0];
          if (helper && !helper.inCombat) helper.custom.beatGoal = hint;
        }
        for (const [i] of this.presses) {
          if (t < 0) break;
          if (i === this.seq[this.stage]) this.stage++;
          else {
            this.stage = 0;
            this.errors++;
            const rng = w.rng.fork(this.spec.id + ':' + this.errors);
            this.seq = this.seq.map(() => rng.int(0, 3));
            this.elapsedBy.set('call', this.time + 4);
            if (this.errors < 3) w.announce({ key: 'beat.feedback.wrongBell' });
            for (const e of w.hostiles().filter((e) => e.custom.room === this.room)) w.alertPack(e, this.humans[0].id);
          }
          if (this.errors >= 3) {
            this.lapsing = true;
            break;
          }
          if (this.stage === this.seq.length) {
            this.grade(this.errors <= 1);
            break;
          }
        }
        // During the replay delay no strike is accepted; retire the prompt until the call returns.
        for (const bell of a) bell.usable = !this.lapsing && this.time >= (this.elapsedBy.get('call') ?? 0);
        this.count(this.stage, this.seq.length);
        break;
      }
      case 'hold': {
        if (!this.stageLive && (this.presses.has(0) || this.time - this.clock >= 25 || this.judged)) {
          this.judged = true;
          if (h.stream(this.stage)) {
            this.stageLive = true;
            w.announce({ key: 'beat.feedback.font', params: { stage: this.stage + 1 } });
            this.judged = false;
            if (this.first < 0) this.first = this.time;
          }
        }
        if (this.stage > 0) {
          for (const e of [...foes, ...w.party()]) {
            const r = vdist(e.pos, a[0]);
            if (r >= (this.stage === 1 ? 9 : 5) && r <= 13) {
              const dx = ((e.pos.z - a[0].z) * dt * 1.5) / r,
                dz = ((a[0].x - e.pos.x) * dt * 1.5) / r;
              const q = { x: e.pos.x + dx, z: e.pos.z + dz };
              if (w.isWalkable(q, e.radius)) Object.assign(e.pos, q);
            }
          }
          for (const z of w.zones.slice())
            if (
              z.school === 'frost' &&
              near(z.shape.pos, a[0], 13) &&
              !near(z.shape.pos, a[0], this.stage === 1 ? 9 : 5)
            )
              w.removeZone(z.id);
        }
        if (this.stageLive)
          for (const p of this.helpers.filter((p) => p.role === 'healer' || p.role === 'tank'))
            if (!near(p.pos, a[0], 4)) p.custom.beatGoal = a[0];
        if (
          this.stageLive &&
          w.party().some((p) => near(p.pos, a[0], 5)) &&
          !foes.some((e) => (!e.stunned || (this.hard && e.shield > 0)) && near(e.pos, a[0], 5))
        )
          this.score += dt;
        const length = this.banded(16, 18, 20, 22) * (solo ? 0.6 : 1);
        this.count(this.stage + this.score / length, 3);
        if (this.score >= length) {
          this.stage++;
          this.score = 0;
          this.clock = this.time;
          this.stageLive = false;
          if (this.stage === 3) this.timedFull([75, 70, 66, 62]);
        }
        a[0].usable = !this.stageLive;
        break;
      }
      case 'carry': {
        const p = w.getEntity(a[0].carrier ?? -1);
        if (this.room === 'ossuary') {
          if (p) {
            if (this.due('ring', 3))
              for (const e of foes)
                if (
                  !(this.hard && w.hasStatus(e, 'st.e.braced')) &&
                  near(p.pos, e.pos, s.pockets.includes('clapper') ? 11 : 8)
                )
                  w.interrupt(e);
            if (this.due('burden', this.banded(8, 6, 5, 4) * (solo ? 2 : 1)))
              h.pressure(3, p.pos, Array(solo ? 2 : 3).fill('mob.tide.leech'));
            if (this.presses.get(1) === p) this.grade(this.errors <= 2);
          }
        } else {
          for (let i = 1; i < 4; i++) {
            if (a[i].done) continue;
            const group = this.idsAt(i - 1);
            if (!group.length) a[i].done = true;
            else if (p && this.stand(i, group.some((e) => e.inCombat) ? 4 : 2, [p])) {
              a[i].done = true;
              if (!this.cleanPacks.has(i - 1)) {
                this.counter++;
                this.jobs.set(i - 1, 1);
              }
              h.rout(i - 1);
            }
          }
          this.count(this.counter, 3);
          if (a.slice(1).every((x) => x.done))
            this.finish(this.counter >= 2 ? 'full' : this.counter ? 'partial' : 'lapsed');
        }
        break;
      }
      case 'quell': {
        const n = solo ? 3 : 4;
        if (this.judged && !h.spawned(6)) h.stream(6);
        for (let i = 0; i < 6; i++) {
          if (solo && i === 3) {
            h.cancel(i);
            continue;
          }
          if (!h.spawned(i))
            h.stream(i, i < 4 ? a[i] : h.centre, undefined, true, i < 4 ? ['mob.tide.chanter'] : undefined);
        }
        const voices = Array.from({ length: n }, (_, i) => this.idsAt(i)[0]);
        if (voices.every((e, i) => !e && h.spawned(i))) {
          this.grade(this.counter <= 1);
          break;
        }
        const dur = this.banded(5, 4.5, 4, 3.5) + Number(solo);
        if (this.due('line', dur, 0)) {
          for (let j = 0; j < (this.hard ? 2 : 1); j++) {
            const i = this.line++ % n,
              e = voices[i];
            if (e && !(Number(e.custom.chokedUntil) > w.time)) {
              this.live.cue = i;
              call(w, e, 'beat.choirLine', dur);
            }
          }
        }
        for (const e of voices) if (e) e.custom.beatGuard = Number(e.custom.chokedUntil) > w.time ? 1.5 : 1;
        this.count(voices.filter((v) => !v).length, n);
        break;
      }
      case 'pull': {
        if (this.hard) {
          const cantor = this.idsAt(0).find((e) => e.defId.endsWith('.cantor') && e.inCombat);
          if (cantor && !cantor.custom.calledWatch && call(w, cantor, 'beat.patrolCall'))
            cantor.custom.calledWatch = true;
        }

        if (
          this.idsAt(0).length &&
          this.idsAt(1)
            .concat(this.idsAt(2))
            .some((e) => e.inCombat)
        )
          this.errors = 1;
        this.count(Array.from({ length: h.groups }, (_, i) => !h.remaining(i)).filter(Boolean).length, h.groups);
        if (!h.remaining()) this.grade(!this.errors);
        break;
      }
      case 'feed': {
        const zone = a[4];
        zone.x = 102 + 44 - Math.abs(44 - ((this.time * 1.2) % 88));
        for (let i = 0; i < 4; i++)
          if (this.stand(i, 2)) {
            a[i].done = true;
            zone.radius!++;
            this.archQueue.push(i);
          }
        const next = Array.from({ length: h.groups }, (_, i) => i).find((i) => !h.spawned(i));
        if (this.archQueue.length && next !== undefined) {
          if (h.stream(next, a[this.archQueue[0]])) this.archQueue.shift();
        } else this.streamTimed(18);
        for (const e of foes) e.custom.beatGuard = this.inBeam(e.pos) ? 1 : 0.65;
        const tank = this.helpers.find((p) => p.role === 'tank');
        if (tank && !near(tank.pos, zone, 2)) tank.custom.beatGoal = zone;
        this.count(this.score, this.needFeed());
        if (this.score >= this.needFeed()) this.grade(this.litKills >= this.kills * 0.75);
        break;
      }
      case 'rescue': {
        for (const [i, x] of a.entries()) {
          if (x.done) continue;
          const cantor = this.idsAt(i).find((e) => e.defId.endsWith('.cantor'));
          if (cantor) {
            if (!(Number(cantor.custom.chokedUntil) > w.time))
              x.meter -= (100 * dt * (solo ? 0.6 : 1)) / this.banded(70, 60, 50, 42);
            if (x.meter <= 0) x.done = true;
          } else if (this.stand(i, 2)) {
            x.done = true;
            this.counter++;
            s.tapers = (s.tapers ?? 0) + 1;
            h.rout(i);
          }
        }
        this.count(this.counter, 3);
        if (a.every((x) => x.done) && !h.remaining())
          this.finish(this.counter >= 2 ? 'full' : this.counter ? 'partial' : 'lapsed');
        break;
      }
      case 'kindle': {
        const moon = this.room === 'rampart';
        const patches = getBlueprint(s.info.id).overlays ?? [];
        for (const [i, x] of a.entries()) {
          const idx = patches.findIndex(
            (p) => p.room === this.room && p.at.x === x.anchor?.x && p.at.z === x.anchor?.z,
          );
          if (!moon && !x.lit && this.touched.has(i) && this.s.pockets.includes('link')) x.work = 0.5;
          if (!moon && idx >= 0) {
            x.lit = !s.floorActive?.[idx];
            if (x.lit) x.used = true;
          }
          if (!x.lit && this.stand(i, moon ? 3 : s.pockets.includes('link') ? 0.5 : 2, this.humans, !moon && x.used)) {
            if (this.first < 0) this.first = this.time;
            x.lit = true;
            x.meter = this.banded(30, 26, 22, 20) * (solo ? 2 : 1);
            if (!moon && idx >= 0 && s.floorActive) s.floorActive[idx] = false;
          }
          if (moon && x.lit && this.helpers.some((p) => near(p.pos, x) && p.role === 'healer'))
            x.meter = this.banded(30, 26, 22, 20);
          if (moon && x.used && !h.spawned(i)) h.stream(i, x);
          if (moon && x.lit) {
            if (this.humans.some((p) => near(p.pos, x))) x.meter = this.banded(30, 26, 22, 20) * (solo ? 2 : 1);
            if (i >= (s.tapers ?? 0) && this.errors < 4 && (x.meter -= dt) <= 0) {
              x.lit = false;
              this.errors++;
            }
          }
        }
        if (moon && solo && a[2].used && !h.spawned(3)) h.stream(3, a[2]);
        if (moon)
          for (const e of foes) {
            const light = a.filter((x) => x.lit).sort((l, r) => vdist(e.pos, l) - vdist(e.pos, r))[0];
            e.custom.beatGuard = light && near(e.pos, light, 8) ? 1 : 0.65;
            if (
              light &&
              a.indexOf(light) >= (s.tapers ?? 0) &&
              this.errors < 4 &&
              e.defId.endsWith('.censer') &&
              task(w, e, 'sabotage', light)
            ) {
              e.custom.dousing = Number(e.custom.dousing ?? 0) + dt;
              if (Number(e.custom.dousing) >= 3) {
                light.lit = false;
                this.errors++;
                e.custom.dousing = 0;
              }
            }
          }
        this.lights = a.filter((x) => x.lit).length;
        this.count(this.lights, solo ? 3 : 4);
        if (!moon && !h.remaining()) this.finish('lapsed');
        else if (this.lights >= (solo ? 3 : 4)) this.timedFull(moon ? [85, 80, 75, 70] : [60, 56, 52, 48]);
        break;
      }
      default:
        this.outdoors(type, foes);
        break;
    }
    if (
      this.finished ||
      this.lapsing ||
      h.hasDebt() ||
      (this.room === 'weighing' && this.judged && w.getEntity(this.steps)?.alive)
    )
      return;
    this.empty = h.remaining() ? 0 : this.empty + dt;
    if (this.empty >= 8 || this.time >= 3 * h.expected) this.finish('partial');
  }
  private outdoors(type: string, foes: Entity[]) {
    const { a, h, w, s, dt, solo } = this;
    switch (type) {
      case 'chase': {
        for (const [i, x] of a.entries()) {
          if (x.done) continue;
          const group = this.idsAt(i),
            driver = group.find((e) => e.defId.endsWith('.torchrunner'));
          if (!driver || this.stand(i, 2, this.humans, true)) {
            x.done = true;
            this.counter++;
            h.rout(i);
            continue;
          }
          const engaged = group.some((e) => e.inCombat);
          if (!engaged) for (const e of group) task(w, e, 'reach', x);
          if (this.hard && this.due('trail' + i, 7)) this.area(x, 2, 1.2, 18, 6);
          if (
            travel(x, { x: 97, z: 74 }, dt * this.banded(0.8, 0.9, 1, 1.1) * (solo ? 0.7 : 1) * (engaged ? 0.5 : 1))
          ) {
            x.done = true;
            h.moveCrew(i);
          }
        }
        this.count(this.counter, 3);
        if (a.every((x) => x.done)) this.finish(this.counter >= 2 ? 'full' : this.counter ? 'partial' : 'lapsed');
        break;
      }
      case 'defend': {
        this.streamTimed(22);
        for (let i = 0; i < h.groups; i++)
          this.idsAt(i)
            .slice(0, solo ? 1 : this.jobs.has(i) ? 99 : this.banded(2, 2, 3, 3))
            .forEach((e, j) => {
              const x = a[(i * 2 + j) % 6];
              if (!x.done && task(w, e, 'sabotage', x)) {
                x.meter = Math.max(0, x.meter - dt * this.banded(5, 6, 7, 8) * (solo ? 0.6 : 1));
                if (!x.meter && this.errors < 3) {
                  x.done = true;
                  this.errors++;
                  const anchor = x.anchor ?? x,
                    idx = w.layout.props.findIndex((p) => p.kind === 'stalagmite' && near(p.pos, anchor, 0.1));
                  if (idx >= 0)
                    w.schedule(1.6, () => {
                      if (s.beat !== this.live || !w.party().length) return;
                      (s.fallenWorks ??= []).push(idx);
                      changePier(w.layout, idx, true);
                      getNav(w).invalidate();
                    });
                  this.hazard('topple', x, 8, 2.8, yawTo(x, h.centre), 1.6, 140);
                }
              }
            });
        a.forEach((x, i) => {
          if (x.meter < 100 && this.stand(i, 3, this.humans, true)) x.meter = Math.min(100, x.meter + 40);
        });
        this.count(a.filter((x) => !x.done).length, 6);
        h.debt();
        if (!h.hasDebt() && (this.time >= (solo ? 60 : 75) || !h.remaining())) this.grade(this.errors <= 1);
        break;
      }
      case 'lure': {
        const foundry = this.room === 'crucible';
        if (foundry) {
          this.streamTimed(12);
          if (this.hard)
            for (const e of foes) if (e.defId.endsWith('.crusher')) e.custom.beatGuard = this.hits.has(e.id) ? 1 : 0.6;
        } else
          for (const e of foes)
            if (e.defId.includes('cindershod')) {
              e.custom.beatGuard = this.hits.has(e.id) ? 1 : solo ? 0.8 : 0.7;
              e.custom.hardHerd = this.hard && e.defId.endsWith('.outrider');
            }
        for (const [i, x] of a.entries()) {
          if (!this.stand(i, foundry ? (s.pockets.includes('pour-hook') ? 1 : 2) : i < 6 ? 3 : s.pledge === 0 ? 1 : 2))
            continue;
          if (foundry) {
            this.hazard('pour', x, 13, 7, [1.5 * Math.PI, 0.5 * Math.PI, 0][i], 1.6, 99999, 3);
            this.counter++;
            x.cooldown = this.banded(12, 14, 16, 18);
          } else if (i < 6) {
            a[i % 3].done = a[3 + (i % 3)].done = true;
            this.counter++;
          } else {
            this.herd();
            x.cooldown = this.banded(12, 14, 16, 18);
          }
        }
        if (!foundry && this.due('herd', 38)) {
          this.herd();
          if (++this.steps >= 4) {
            const i = a.slice(0, 3).findIndex((x) => !x.done);
            if (i >= 0) {
              a[i].done = a[i + 3].done = true;
              this.counter++;
            }
          }
        }
        this.count(this.counter, foundry ? (solo ? 4 : 6) : 3);
        if (this.counter >= this.live.meter.max)
          this.grade(foundry ? this.kills >= (solo ? 4 : 8) : this.hits.size >= (solo ? 2 : 4));
        break;
      }
      case 'surge': {
        this.streamTimed(this.banded(26, 24, 22, 20) + (solo ? 4 : 0));
        const goal = a.length - 1,
          p = this.presses.get(goal),
          item = p && a.find((x) => x.carrier === p.id);
        if (p && item) {
          this.drop(item, p);
          item.done = true;
          this.counter++;
          s.cairn = this.counter;
          w.announce({ key: 'beat.feedback.delivered', params: { item: { label: itemLabel(this.room) } } });
          if (!h.spawned(3) && this.counter === goal) this.judged = true;
        }
        this.count(this.counter, goal);
        if (!h.remaining()) this.grade(this.judged);
        break;
      }
      case 'slip': {
        for (const [i, x] of a.slice(2).entries()) {
          if (i === 2) {
            x.x = 123 + 5 * Math.sin(this.time / 4);
            const bailiff = this.idsAt(2).find((e) => e.defId.endsWith('.bailiff'));
            if (bailiff && !bailiff.inCombat) {
              task(w, bailiff, 'watch', { x: x.x, z: 64 });
              Object.assign(x, bailiff.pos);
            }
          }
          x.yaw =
            -Math.PI / 2 +
            (Math.PI / 3) *
              Math.sin((this.time * 2 * Math.PI) / [7, 6, 5.5, 5][Math.max(0, this.band - Number(solo))] + i * Math.PI);
          x.rays = Array.from({ length: 9 }, (_, k) => w.raycast(x, x.yaw! + ((k - 4) * Math.PI) / 24, 12));
          for (const p of this.humans) {
            const shade =
              (Number(s.lanternUntil) > w.time &&
                w.party().some((q) => q.id === s.lanternBearer && near(q.pos, p.pos, 4))) ||
              (getBlueprint(s.info.id).overlays ?? []).some(
                (o, j) => o.kind === 'unlit' && s.floorActive?.[j] && onPatch(o, p.pos),
              );
            if (
              !shade &&
              near(x, p.pos, 12) &&
              Math.cos(yawTo(x, p.pos) - x.yaw) > Math.cos(Math.PI / 6) &&
              w.lineOfSight(x, p.pos)
            )
              this.hits.add(p.id);
          }
        }
        for (const p of this.humans) {
          const n = Math.max(
            0,
            (this.escrow.get(p.id) ?? 0) + dt * (this.hits.has(p.id) ? (a[0].carrier === p.id ? 2 : 1) : -1 / 3),
          );
          this.escrow.set(p.id, n);
          if (n >= this.banded(1.8, 1.5, 1.2, 1)) this.lapsing = true;
        }
        this.hits.clear();
        if (
          this.idsAt(1)
            .concat(this.idsAt(2))
            .some((e) => e.inCombat)
        )
          this.lapsing = true;
        if (this.lapsing) {
          for (const e of foes) {
            delete e.custom.watching;
            w.alertPack(e, this.humans[0]?.id ?? w.party()[0]?.id);
          }
          break;
        }
        if (this.humans.length && this.humans.every((p) => p.pos.x >= 148 && p.pos.x <= 162 && p.pos.z >= 70)) {
          if (a[0].carrier !== undefined) s.pockets.push('link');
          this.grade(a[0].carrier !== undefined);
        }
        this.count(Math.max(0, ...this.escrow.values()), this.banded(1.8, 1.5, 1.2, 1));
        break;
      }
      case 'weigh': {
        if (this.room === 'weighing') {
          this.streamTimed(24);
          if (this.hard)
            for (let i = 0; i < h.groups - 1; i++)
              if (h.spawned(i) && !this.idsAt(i).length && !this.jobs.has(i)) {
                this.jobs.set(i, 1);
                if (Math.abs(this.score - this.counted) > this.banded(5, 4, 4, 3) + (solo ? 2 : 0))
                  s.scaleAdvance = (s.scaleAdvance ?? 0) + 5;
              }
          const total = this.score + this.counted;
          this.count(this.score, total);
          this.live.meter.centre = total / 2;
          this.live.meter.tolerance = (this.banded(5, 4, 4, 3) + (solo ? 2 : 0)) / 2;
          if (!h.remaining()) {
            if (Math.abs(this.score - this.counted) <= this.banded(5, 4, 4, 3) + (solo ? 2 : 0)) this.grade(true);
            else if (!this.judged) {
              const elite = h.pressure(0, { x: 38, z: 152 }, ['mob.crag.weighers.weigher']);
              if (elite.length) {
                this.judged = true;
                this.steps = elite[0].id;
              }
            } else if (!w.getEntity(this.steps)?.alive) this.grade(false);
          }
          break;
        }
        this.streamTimed(20);
        this.live.hideMeter =
          this.hard &&
          !!s.floorActive?.[getBlueprint(s.info.id).overlays!.findIndex((p) => p.room === 'assay' && p.at.z === 108)];
        const p = this.presses.get(6),
          item = p && a.find((x) => x.carrier === p.id);
        if (item && p) {
          this.drop(item, p);
          Object.assign(item, { x: a[6].x, z: a[6].z });
          item.used = true;
          w.announce({ key: 'beat.feedback.delivered', params: { item: { label: itemLabel(this.room) } } });
        }
        const weight = a.slice(0, 6).filter((x) => x.carrier === undefined && near(x, a[6])).length * 2 + this.score;
        const target = solo ? 4 : 6;
        this.count(weight, 2 * target);
        this.live.meter.centre = target;
        this.live.meter.tolerance = this.banded(1, 0, 0, 0);
        this.clock = Math.abs(weight - target) <= this.banded(1, 0, 0, 0) ? this.clock + dt : 0;
        if (this.clock >= 3) this.timedFull([45, 42, 40, 38]);
        for (const e of foes
          .filter((e) => e.defId.endsWith('.cutpurse'))
          .slice(0, solo ? 1 : this.banded(1, 2, 2, 3))) {
          const carrying = a.find((x) => x.carrier === e.id);
          const crate =
            !carrying &&
            a
              .slice(0, 6)
              .filter((x) => !x.cooldown && x.carrier === undefined)
              .sort((l, r) => vdist(l, e.pos) - vdist(r, e.pos))[0];
          if (crate && task(w, e, 'steal', crate)) {
            crate.carrier = e.id;
            e.custom.beatCarry = true;
          }
          const stolen = a.find((x) => x.carrier === e.id);
          if (stolen && task(w, e, 'steal', w.layout.rooms.find((r) => r.id === this.room)!.portals.at(-1)!)) {
            this.drop(stolen, e);
            Object.assign(stolen, this.spec.params.points[a.indexOf(stolen)]);
            stolen.cooldown = 10;
          }
        }
        break;
      }
      case 'escort': {
        const x = a[0],
          path = [
            { x: 184, z: 118 },
            { x: 184, z: 146 },
            { x: 184, z: 160 },
            { x: 152, z: 160 },
          ];
        if (!this.judged) {
          this.judged = true;
          x.meter = solo ? 5 : this.banded(4, 3, 3, 2);
        }
        const accompanied = w.party().some(p => near(p.pos, x, 10));
        const blocked = foes.some(e => near(e.pos, x, 4));
        this.live.instruction = blocked ? 'beat.guide.pilgrimBlocked' : accompanied ? 'beat.guide.pilgrimWalking' : 'beat.guide.pilgrimWaiting';
        if (accompanied && !blocked && travel(x, path[this.stage], 1.8 * dt)) {
          this.stage++;
          if (this.stage === path.length) {
            s.pilgrim = true;
            this.grade(x.meter >= 2);
            break;
          }
        }
        for (const e of foes) {
          if (near(e.pos, { x: x.x + (this.hard && x.z >= 118 && x.z <= 134 ? 2 : 0), z: x.z }, 4)) {
            e.custom.roadGuard = 1;
            e.faded = false;
          }
        }
        if (this.due('take', 10)) {
          const limit = this.banded(1, 2, 2, 3);
          const takers = solo
            ? this.idsAt(1).concat(this.idsAt(2)).slice(0, 1)
            : [...this.idsAt(1).slice(0, limit), ...this.idsAt(2).slice(0, limit)];
          for (const e of takers) e.custom.taker = true;
        }
        for (const e of foes.filter((e) => e.custom.taker)) {
          const t = task(w, e, 'reach', x) ? (this.escrow.get(e.id) ?? 0) + dt : 0;
          this.escrow.set(e.id, t);
          if (t >= 2) {
            s.forces += e.forces;
            e.forces = 0;
            w.despawn(e.id);
            if (--x.meter <= 0) {
              this.lapsing = true;
              break;
            }
          }
        }
        // Remaining resolve lives on the pilgrim; the route meter measures metres actually walked.
        let total = 0, walked = 0;
        for (const [i, end] of path.entries()) {
          const start = i ? path[i - 1] : x.anchor!;
          const leg = vdist(start, end);
          total += leg;
          walked += i < this.stage ? leg : i === this.stage ? Math.max(0, leg - vdist(x, end)) : 0;
        }
        this.count(walked, total);
        break;
      }
      case 'seize': {
        this.streamTimed(20);
        if (this.stand(2, 3)) a[2].done = true;
        const length = this.banded(10, 12, 14, 16);
        const able = (p: Entity) => !p.stunned && !(this.hard && w.hasStatus(p, 'st.road.arrears'));
        const hIdx = a.slice(0, 2).findIndex((x) => this.humans.some((p) => near(x, p.pos) && able(p)));
        this.clock = hIdx < 0 ? 0 : this.clock + dt;
        if (!solo && hIdx >= 0 && this.clock >= 0.5) {
          const other = a[1 - hIdx];
          const helper = this.helpers.filter(able).sort((p, q) => vdist(p.pos, other) - vdist(q.pos, other))[0];
          if (helper) helper.custom.beatGoal = a[1 - hIdx];
        }
        if (solo) {
          if (hIdx >= 0 && (this.score < 0.5 ? hIdx === 0 : hIdx === 1)) this.score += dt / (length * 0.5);
        } else if (a.slice(0, 2).every((x) => w.party().some((p) => able(p) && near(p.pos, x))))
          this.score += dt / length;
        else this.score = Math.max(Math.floor(this.score * 4) / 4, this.score - (dt / length) * 0.5);
        this.count(this.score, 1);
        if (this.score >= 1) this.timedFull([75, 72, 70, 68]);
        else if (this.time >= 60 && !h.remaining(0) && !h.remaining(1)) {
          // Holding both plates wins the bonus. Beating two patrols and surviving a minute
          // also opens the route, without the thread token for a successful capture.
          this.finish('partial');
        }
        break;
      }
      default:
        throw Error('No execution rule for ' + type);
    }
  }
  /** Completed subgoals are checkpoints. A retry must never pay a rescued keeper or a cart twice. */
  preserveGroup(i: number) {
    switch (this.spec.type) {
      case 'counterattack': return this.h.spawned(i) && !this.h.remaining(i);
      case 'hold':
        return i < this.stage;
      case 'cleanse':
      case 'sabotage':
        return !!this.a[i]?.done;
      case 'surge':
        return this.h.spawned(i) && !this.idsAt(i).length;
      default:
        return false;
    }
  }
  restore(old: BeatRoom) {
    if(this.spec.type==='counterattack'){this.a[0].used=old.a[0].used;this.stage=old.stage;}
    if (this.spec.type === 'recover') {
      for (const [i, actor] of this.a.entries()) {
        const previous=old.a[i];
        if(!previous)continue;
        actor.done=previous.done;
        actor.used=previous.used;
        actor.usable=previous.usable;
        actor.progress=previous.progress;
        actor.contested=previous.contested;
      }
    }
    const keep = ['rescue', 'chase', 'sabotage', 'cleanse', 'lure', 'carry', 'seize', 'surge'];
    if (keep.includes(this.spec.type)) {
      for (const [i, x] of old.a.entries())
        if (x.done && this.a[i]) {
          this.a[i].done = true;
          this.a[i].used = x.used;
        }
      this.counter = old.counter;
      this.errors = old.errors;
      this.autoResolved = old.autoResolved;
      this.cleanPacks = new Set(old.cleanPacks);
      this.jobs = new Map(old.jobs);
      this.kills = old.kills;
      this.hits = new Set(old.hits);
    }
    if (this.spec.type === 'hold') this.stage = old.stage;
    if (this.spec.type === 'seize') this.score = Math.floor(old.score * 4) / 4;
    if (this.spec.type === 'surge') this.judged = old.judged;
    this.lapsing = old.lapsing;
  }
  override guide() {
    const { a, h } = this;
    const p = this.humans[0] ?? this.w.party()[0];
    if (!p) return;
    const nearest = (xs: typeof a) =>
      xs.filter((x) => !x.done && !x.cooldown).sort((x, y) => vdist(p.pos, x) - vdist(p.pos, y))[0];
    if (this.lapsing) return h.enemies().sort((x, y) => vdist(p.pos, x.pos) - vdist(p.pos, y.pos))[0]?.pos;
    switch (this.spec.type) {
      case 'recover':
        return a.find(x=>!x.done) ?? h.enemies()[0]?.pos;
      case 'hunt':
        return this.idsAt(2).find(e => e.defId.endsWith('.crusher'))?.pos;
      case 'quell': {
        // Only Voices sing. Later streams contain ordinary guards and can be closer to the party.
        const voices = Array.from({ length: this.solo ? 3 : 4 }, (_, i) => this.idsAt(i)[0]).filter(Boolean);
        return voices.sort((x, y) => vdist(p.pos, x.pos) - vdist(p.pos, y.pos))[0]?.pos;
      }
      case 'cleanse': {
        // Clear a station already calling relief before travelling to an inactive crew.
        const calling = this.solo ? a.filter((x,i)=>!x.done && h.spawned(i) && this.idsAt(i).length) : [];
        return nearest(calling) ?? nearest(a);
      }
      case 'kindle':
        return nearest(a.filter((x) => !x.lit));
      case 'carry':
        return a[0].carrier === undefined ? a[0] : nearest(a.slice(1));
      case 'seize':
        return this.solo ? a[this.score < 0.5 ? 0 : 1] : nearest(a.slice(0, 2));
      case 'toll':
        return this.band < 2 ? a[this.seq[this.stage]] : nearest(a);
      case 'feed':
        return a[4];
      case 'slip':
        return a[0].carrier === undefined ? a[0] : a[1];
      case 'weigh':
        if (this.room === 'assay')
          return a.some((x) => x.carrier === p.id) ? a[6] : nearest(a.slice(0, 6).filter((x) => !near(x, a[6])));
        break;
      case 'rescue': {
        const i = a.findIndex((x, i) => !x.done && !this.idsAt(i).some((e) => e.defId.endsWith('.cantor')));
        if (i >= 0) return a[i];
        return h.enemies().find((e) => e.defId.endsWith('.cantor'))?.pos ?? h.enemies()[0]?.pos;
      }
      case 'escort':
        return a[0];
      case 'surge':
        return a.some((x) => x.carrier === p.id) ? a.at(-1) : nearest(a.slice(0, -1));
      case 'lure':
        return nearest(this.room === 'ford' ? a.slice(0, 6) : a);
    }
    return super.guide();
  }
  private jobsAnchor(i: number) {
    return getBlueprint(this.s.info.id).packs.filter((p) => p.room === this.room && !p.optional)[i].at;
  }
  private inBeam(p: import('../../core/types').Vec2) {
    const x = this.a[4];
    return (
      near(p, x, x.radius) &&
      !(this.hard && this.w.zones.some((z) => z.abilityId === 'e.censer.smolder' && near(p, z.shape.pos, 3)))
    );
  }
  private herd() {
    const end = this.a.slice(0, 3).find((x) => !x.done)?.z ?? 104;
    this.hazard('herd', { x: 189, z: 44 }, end - 44, 16, 0, 4, 150, 1);
  }
  event(ev: SimEvent, group: number | undefined) {
    if (this.finished) return;
    if (this.spec.keystone === 'priority' && ev.type === 'death' && group !== undefined &&
        this.w.getEntity(ev.id)?.defId === keystones[this.s.info.id].lead && this.a[0]?.targetId===ev.id && !this.a[0].done) {
      this.a[0].done = true;
      this.a[0].used = this.h.remaining();
    }
    if (ev.type === 'interrupted' && this.w.getEntity(ev.byId ?? -1)?.kind === 'player')
      for (const p of this.helpers) p.custom.chainUntil = this.w.time + 8;
    this.bossEvent(ev);
    const { a, w, h } = this;
    if (ev.type === 'abilityStart') {
      const p = w.getEntity(ev.id);
      const item = a.find((x) => x.carrier === ev.id);
      if (
        p &&
        item &&
        (ev.abilityId === p.loadout.dodge ||
          p.abilities.find((k) => k.def.id === ev.abilityId)?.def.tags?.includes('dodge'))
      )
        this.drop(item, p, true);
    }
    if (ev.type === 'damage') {
      const e = w.getEntity(ev.targetId);
      if (e && ev.abilityId === 'beat.gust') {
        const worked = a.filter((x) => x.progress > 0 && near(x, e.pos));
        for (let j = 0; j < 8; j++) {
          const q = { x: e.pos.x + 0.5, z: e.pos.z };
          if (!w.isWalkable(q, e.radius)) break;
          Object.assign(e.pos, q);
        }
        if (this.hard && e.kind === 'player')
          for (const x of worked)
            if (!near(e.pos, x) && !this.humans.some((p) => p !== e && near(x, p.pos))) x.progress = 0;
      }
      if (
        this.hard &&
        this.room === 'scriptorium' &&
        e?.alive &&
        e.defId.endsWith('.cantor') &&
        e.hp < e.stats.maxHp / 2 &&
        !e.stunned &&
        !this.jobs.has(e.id)
      ) {
        const j = a.findIndex((x, i) => !x.done && this.idsAt(i).some((k) => k !== e && k.defId.endsWith('.cantor')));
        if (j >= 0) {
          a[j].meter -= 800 / this.banded(70, 60, 50, 42);
          this.jobs.set(e.id, j);
        }
      }
      if (e && ev.srcId !== null && w.getEntity(ev.srcId)?.team === 'party') {
        e.custom.beatHeldUntil = w.time + 3;
        e.custom.beatHitBy = ev.srcId;
      }
      if (ev.abilityId === 'beat.herd' && e?.team === 'hostile') {
        this.hits.add(e.id);
        w.applyStatus(e, 'st.staggered', { duration: 2 });
        e.custom.beatGuard = 1;
      }
      if (ev.abilityId === 'beat.pour' && e?.team === 'hostile') this.hits.add(e.id);
      if (ev.abilityId === 'beat.pour' && ev.killed && e?.team === 'hostile') this.kills++;
      if (this.spec.type === 'carry' && this.room === 'meadows' && a[0].carrier === ev.targetId) {
        const showing = a.slice(1).some((x) => x.progress > 0 && e && near(e.pos, x));
        for (const x of a.slice(1)) x.progress = 0;
        // A solo carrier who cannot show the bowl while being attacked can fight that particular crew instead.
        const attacker = w.getEntity(ev.srcId ?? -1);
        if (
          this.solo &&
          e &&
          attacker?.custom.room === this.room &&
          !attacker.custom.optional &&
          (showing || (!a.slice(1).some((x) => x.done) && this.time > this.h.expected))
        )
          e.custom.offeringFight = attacker.packId;
      }
    }
    if (ev.type === 'interrupted' || ev.type === 'staggered') {
      const e = w.getEntity(ev.id);
      if (e) {
        e.custom.chokedUntil = w.time + (this.room === 'choir' ? 8 : 6);
        if (this.room === 'choir' && group !== undefined && group < 4) {
          this.score = Math.max(0, this.score - 1);
          e.custom.beatGuard = 1.5;
        }
        if (ev.type === 'interrupted' && w.getEntity(ev.byId ?? -1)?.kind === 'player') this.lastInterrupt = w.time;
      }
    }
    if (ev.type === 'death' && group !== undefined) {
      const e = w.getEntity(ev.id);
      this.cleanPacks.add(group);
      if (this.hard && this.spec.type === 'carry' && this.room === 'meadows') {
        for (const [i, x] of a.slice(1).entries())
          if (x.done && this.jobs.has(i) && near(ev.pos, this.jobsAnchor(i), 20) && i !== group) {
            h.recall(i);
            x.done = false;
            this.jobs.delete(i);
            this.counter = Math.max(0, this.counter - 1);
          }
      }
      if (this.room === 'garth') {
        this.kills++;
        if (this.inBeam(ev.pos)) {
          this.litKills++;
          this.score += e?.forces ?? 0;
        }
      }
      if (this.room === 'assay' && near(ev.pos, a[6]) && w.getEntity(ev.killerId ?? -1)?.kind === 'player')
        this.score++;
      if (this.room === 'weighing') {
        const patch = getBlueprint(this.s.info.id).overlays!.find((p) => p.room === this.room)!;
        if (chalkAt(patch, ev.pos, this.s.scaleAngle ?? 0)) this.score += e?.forces ?? 0;
        else this.counted += e?.forces ?? 0;
      }
    }
    if (ev.type === 'abilityRelease') {
      if (ev.abilityId === 'beat.patrolCall') {
        for (const i of [1, 2]) {
          const e = this.idsAt(i)[0];
          if (e) w.alertPack(e, this.humans[0]?.id ?? w.party()[0]?.id);
        }
      }
      if (this.hard && this.room === 'leaning' && ev.abilityId === 'e.frontcaller.callthefront' && group !== undefined)
        this.jobs.set(group, 1);
      if (ev.abilityId === 'beat.shiftWhistle') {
        this.counter++;
        if (w.hostiles().filter((e) => e.tags.includes('run:pressure')).length < (this.solo ? 3 : 8))
          h.pressure(5, h.entry, this.solo ? Array(3).fill('mob.ember.thrall') : undefined);
        if (this.hard) for (const e of h.enemies()) delete e.custom.objGoal;
      }
      if (ev.abilityId === 'beat.choirLine' && ++this.score >= 4) {
        this.score = 0;
        this.counter++;
        if (!h.spawned(6)) this.judged = true;
        else h.pressure(10, h.entry);
        for (const p of w.party())
          w.dealDamage(null, p, p.stats.maxHp * 0.075, { abilityId: 'beat.verse', canCrit: false });
      }
      if (ev.abilityId === 'beat.stoke') {
        const i = this.jobs.get(ev.id);
        if (i !== undefined) a[i].done = false;
        this.jobs.delete(ev.id);
      }
      if (this.room === 'bellows' && ['e.bomber.fuse', 'e.crusher.slam', 'e.crusher.quake'].includes(ev.abilityId))
        for (const x of a) if (near(x, ev.aimPoint, 3)) x.done = true;
      if (this.room === 'watchgate' && !a[2].done && ev.abilityId === 'e.linkboy.raisethelink' && this.due('linkCrew', 20))
        h.pressure(0, h.entry, Array(2).fill('mob.town.watch.liveryman'));
      if (
        this.hard &&
        this.room === 'rise' &&
        ev.abilityId === 'e.outrider.doubledpass' &&
        near(ev.aimPoint, a[a.length - 1], 3)
      ) {
        this.counter = Math.max(0, this.counter - 1);
        this.s.cairn = this.counter;
      }
      if (this.hard && this.room === 'rampart' && ev.abilityId === 'e.bowman.volley')
        for (const x of a) if (near(x, ev.aimPoint, 3)) x.meter -= 8;
    }
  }
}

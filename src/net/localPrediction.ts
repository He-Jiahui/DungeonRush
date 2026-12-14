import { TUNING } from '../core/tuning';
import { yawTo } from '../core/math';
import type { ReplicatedEntity, Intent, ActionState, Vec2, SimEvent } from '../core/types';
import type { Grid } from '../sim/geometry';
import { SNAPSHOT_WINDOW_MS } from './snapshotWindow';
import { montages } from '../montage/catalog';
import { sectionSpan } from '../montage/model';

interface Motion {
  seq: number;
  at: number;
  move: Vec2;
  facingYaw?: number;
}
interface Pose extends Vec2 {
  yaw: number;
}
const zero = () => ({ x: 0, z: 0 });
const maxLead = 350;
/** Visual prediction only. The authoritative entity remains usable for combat, targeting, HUD and replication. */
export class LocalPrediction {
  private commands: Motion[] = [];
  private held?: Motion;
  private rtt = 0;
  private ack = -1;
  private at = 0;
  private sampleAt = 0;
  private correction = zero();
  private pending?: { seq: number; at: number; action: ActionState };
  constructor(private grid: Grid) {}
  reset() {
    this.commands = [];
    this.held = undefined;
    this.pending = undefined;
    this.correction = zero();
    this.rtt = 0;
    this.ack = -1;
  }
  input(seq: number, intent: Intent, e: ReplicatedEntity, now: number) {
    this.commands.push({ seq, at: now, move: { ...intent.move }, facingYaw: intent.facingYaw });
    while (this.commands.length > 128 || this.commands[0].at < now - SNAPSHOT_WINDOW_MS) this.commands.shift();
    if (!e.alive || e.stunned || e.downed || this.pending) return;
    for (const requested of intent.use) {
      const id = requested === e.loadout.basic && e.comboNext && e.comboTimer > 0 ? e.comboNext : requested;
      const slot = e.abilities.find((s) => s.def.id === id);
      if (!slot || slot.charges <= 0 || slot.lockout > 0 || e.resource < (slot.def.cost ?? 0)) continue;
      if (e.silenced && requested !== e.loadout.basic) continue;
      if (e.action && !(e.action.phase === 'recovery' ? slot.def.cancelsRecovery : slot.def.cancelsWindup))
        continue;
      const placement = intent.placements?.find(p => p.abilityId === requested)?.point;
      const m = montages.get(id);
      const section = m?.entry ? m.sections.findIndex(s => s.id === m.entry) : 0;
      const block = m?.sections[section];
      const span = m && block ? sectionSpan(m, section) / (block.rate ?? 1) : slot.def.castTime;
      const duration = Math.max(1 / 15, block?.minSeconds ?? 0, span / (block && (!block.timeScale || block.timeScale === 'fixed') ? 1 : Math.max(.25, 1 + e.stats.haste)));
      this.pending = {
        seq,
        at: now,
        action: {
          abilityId: id,
          section, phase: block?.tag ?? 'windup',
          t: 0,
          duration,
          yaw: placement ? yawTo(e.pos, placement) : intent.aimYaw,
          aimPoint: { ...(placement ?? intent.aimPoint ?? e.pos) },
          targetId: intent.targetId,
          tickLeft: 0,
          telegraph: null,
        },
      };
      break;
    }
  }
  action(e: ReplicatedEntity, now: number) {
    const p = this.pending;
    if (!p || !e.alive || e.downed || e.stunned || now - p.at > maxLead + Math.min(500, this.rtt))
      return undefined;
    return { ...p.action, t: Math.min(p.action.duration, (now - p.at) / 1000) };
  }
  pose(e: ReplicatedEntity, now: number): Pose | undefined {
    if (!this.commands.length && !this.held) return;
    if (e.dashing || !e.alive || e.downed || e.stunned || e.rooted) return { ...e.pos, yaw: e.yaw };
    const position = { ...e.pos },
      velocity = { ...e.vel };
    let move = this.held;
    let cursor = this.sampleAt;
    const recovery = e.action?.phase === 'recovery';
    const speed =
      e.stats.moveSpeed *
      (e.action
        ? recovery
          ? 0.6
          : (e.abilities.find((a) => a.def.id === e.action!.abilityId)?.def.moveMult ?? 1)
        : 1);
    const end = Math.min(now, this.at + maxLead);
    const integrate = (until: number) => {
      while (until > cursor + 0.001) {
        const dt = Math.min(1 / 60, (until - cursor) / 1000);
        cursor += dt * 1000;
        const mx = move?.move.x ?? 0,
          mz = move?.move.z ?? 0,
          n = Math.max(1, Math.hypot(mx, mz));
        const dx = (mx / n) * speed - velocity.x,
          dz = (mz / n) * speed - velocity.z;
        const factor = Math.min(1, (TUNING.player.accel * dt) / (Math.hypot(dx, dz) || 1));
        velocity.x += dx * factor;
        velocity.z += dz * factor;
        const hit = this.grid.moveCircle(position, velocity.x * dt, velocity.z * dt, e.radius, dt);
        if (hit.blockedX) velocity.x = 0;
        if (hit.blockedZ) velocity.z = 0;
      }
    };
    for (const command of this.commands) {
      if (command.at > end) break;
      integrate(command.at);
      move = command;
    }
    integrate(end);
    const decay = Math.exp(-Math.max(0, now - this.at) / 55);
    if (decay > 0.001 && (this.correction.x || this.correction.z))
      this.grid.moveCircle(position, this.correction.x * decay, this.correction.z * decay, e.radius);
    const moving = move && Math.hypot(move.move.x, move.move.z) > 0.05;
    const yaw = this.pending?.action.yaw ?? e.action?.yaw ?? move?.facingYaw ??
      (moving ? Math.atan2(move!.move.x, move!.move.z) : e.yaw);
    return { ...position, yaw };
  }
  reconcile(
    e: ReplicatedEntity,
    ack: number,
    at: number,
    full: boolean,
    previous: Pose | undefined,
    events: SimEvent[],
  ) {
    if (full) {
      this.reset();
      previous = undefined;
    }
    if (ack > this.ack) {
      const latest = this.commands.find((c) => c.seq === ack);
      if (latest) {
        const observed = Math.max(0, Math.min(SNAPSHOT_WINDOW_MS, at - latest.at));
        this.rtt = this.rtt ? this.rtt * 0.8 + observed * 0.2 : observed;
      }
      while (this.commands.length && this.commands[0].seq <= ack) this.held = this.commands.shift();
      this.ack = ack;
    }
    this.at = at;
    this.sampleAt = Math.max(at - maxLead, Math.min(at - this.rtt, this.commands[0]?.at ?? at));
    this.correction = zero();
    if (this.pending) {
      const p = this.pending;
      if (
        ack >= p.seq ||
        !e.alive ||
        e.stunned ||
        events.some(
          (ev) => 'id' in ev && ev.id === e.id && ['abilityStart', 'interrupted', 'death'].includes(ev.type),
        )
      )
        this.pending = undefined;
    }
    const hard =
      events.some(
        (ev) => 'id' in ev && ev.id === e.id && ['dash', 'repositioned', 'death', 'revive'].includes(ev.type),
      ) || events.some((ev) => ev.type === 'wipe');
    if (hard || !e.alive || e.dashing) {
      this.correction = zero();
      this.held = undefined;
      this.commands = [];
      this.pending = undefined;
      return;
    }
    if (previous) {
      const revised = this.pose(e, at);
      if (revised) {
        const x = previous.x - revised.x,
          z = previous.z - revised.z;
        if (Math.hypot(x, z) < 1.5) this.correction = { x, z };
      }
    }
  }
}

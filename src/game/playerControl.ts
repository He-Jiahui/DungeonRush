/**
 * Turns raw ControlState + camera aim into the player's sim Intent.
 * Presses are queued until a sim tick actually consumes them, so nothing is lost on frames with zero ticks
 * (hit-stop, high refresh rates) and nothing double-fires on frames with two ticks.
 */
import { angleDiff, vclampLen, vdist, yawTo } from '../core/math';
import { CameraFollow } from '../core/cameraControl';
import type { AbilityDef, AimState, ControlState, ReplicatedEntity, ISessionView, SlotKey, Vec2, ResolvedShape, IView } from '../core/types';
import { areaSkill, groundFootprint, groundPoint } from '../core/groundCast';

import { EQUIPPED_SLOTS } from '../core/types';

const LOCK_RANGE = 32;

function placementPoint(session: ISessionView, def: AbilityDef, aim: AimState) {
  const player = session.player, origin = player.pos, cursor = aim.cursorPoint ?? aim.point;
  if (def.targeting === 'ground') return groundPoint(session.world, origin, def.range, cursor);
  const delta = vclampLen({x:cursor.x-origin.x, z:cursor.z-origin.z}, def.range || LOCK_RANGE);
  return {x:origin.x+delta.x, z:origin.z+delta.z};
}

export class PlayerControl {
  private readonly camera = new CameraFollow();
  private followTime = 0;
  private interact=false;
  private jump=false;
  private pending: string[] = [];
  private lockId: number | null = null;
  private padAim: SlotKey | null = null;
  private points = new Map<string,Vec2>();
  preview: ResolvedShape | null = null;

  reset(): void {
    this.idle();
    this.lockId = null;
  }

  /** call on frames where the player is not in control: drops queued presses (the target lock is kept) */
  idle(): void {
    this.camera.reset();
    this.followTime = 0;
    this.padAim = null;
    this.preview = null;
    this.points.clear();
    this.interact=false;
    this.jump=false;
    this.pending.length = 0;
  }

  /** call once per rendered frame */
  readFrame(session:ISessionView, ctl:ControlState, view:Pick<IView,'look'|'getAim'|'setGroundPreview'|'followYaw'>, dt=0):void {
    let dx=0,dy=0;
    const snapshots = ctl.slotEdges?.map(edge=>{
      view.look(edge.dx-dx,edge.dy-dy,0,ctl.stickLook);
      dx=edge.dx;dy=edge.dy;
      return view.getAim(edge.click);
    });
    view.look(ctl.lookX-dx,ctl.lookY-dy,ctl.zoom,ctl.stickLook);
    const aim = view.getAim(ctl.cursor);
    this.frame(session,ctl,aim,snapshots,dt);
    view.setGroundPreview?.(this.preview);
    const p = session.player, id = p.intent.targetId ?? p.targetId;
    const target = id === null ? undefined : session.world.getEntity(id);
    const heading = this.camera.heading(ctl, p, target, dt, aim.yaw);
    if (heading === undefined || this.preview || dt <= 0) {
      this.followTime = 0;
      return;
    }
    // Ease in after free look, while deliberate keyboard turns respond immediately.
    const turning = !!ctl.turnX && ctl.cameraMode !== 'target';
    this.followTime = turning ? .25 : Math.min(.25, this.followTime + Math.min(.06, dt));
    const t = this.followTime / .25;
    view.followYaw?.(heading, dt * t * t * (3 - 2 * t), turning);
  }

  frame(session: ISessionView, ctl: ControlState, aim: AimState, snapshots?:AimState[], dt = 0): void {
    this.interact ||= ctl.interact;
    this.jump ||= !!ctl.jump;
    const p = session.player;
    const it = p.intent;
    it.move = this.camera.movement(ctl, aim.yaw, p, dt);
    const point = aim.cursorPoint ?? aim.point;
    it.aimYaw = aim.cursorPoint && vdist(p.pos, point) > .05 ? yawTo(p.pos, point) : it.facingYaw ?? aim.yaw;
    it.aimPoint = it.cursorPoint = point;
    const held = EQUIPPED_SLOTS.reduce((mask, slot, i) => ctl.held[slot] ? mask | (1 << i) : mask, 0);
    if (held) it.held = held;
    else delete it.held;

    if (ctl.lockTarget) this.lockId = this.pickLock(session, it.aimYaw, this.lockId);
    const locked = this.lockId !== null ? session.world.getEntity(this.lockId) : undefined;
    if (!locked || !locked.alive || vdist(locked.pos, p.pos) > LOCK_RANGE * 1.25) this.lockId = null;
    it.targetId = this.lockId;
    if (this.lockId !== null && locked) {
      if (!session.networked) p.targetId = this.lockId;
      // hard lock: attacks go at the locked target regardless of where the camera points
      it.aimYaw = yawTo(p.pos, locked.pos);
    }

    this.preview=null;
    if (!p.alive || p.downed) {this.idle();return;}
    const edges=ctl.slotEdges ?? ctl.pressed.map(slot=>({slot,down:true,click:undefined}));
    for (const [index,edge] of edges.entries()) {
      const id=p.loadout[edge.slot], def=p.abilities.find(a=>a.def.id===id)?.def;
      const atClick = snapshots?.[index] ?? aim;
      if (edge.click && def) {
        const point = placementPoint(session, def, atClick);
        if (!ctl.autoArea && areaSkill(def, edge.slot)) {
          this.points.set(def.id, point);
        } else if (this.lockId === null && vdist(p.pos, point) > .05) {
          it.aimYaw = yawTo(p.pos, point);
          it.aimPoint = point;
        }
        this.queue(p,edge.slot);
      } else if (def && !ctl.autoArea && areaSkill(def, edge.slot)) {
        if (edge.down) this.padAim=edge.slot;
        else if (this.padAim===edge.slot) {
          this.points.set(def.id,placementPoint(session,def,{yaw:atClick.yaw,point:atClick.point}));
          this.queue(p,edge.slot);
          this.padAim=null;
        }
      } else if (edge.down) this.queue(p,edge.slot);
    }
    if (this.padAim && !ctl.held[this.padAim]) this.padAim = null;
    const selected = ctl.targeting ?? this.padAim;
    if (selected) {
      const def = p.abilities.find(a => a.def.id === p.loadout[selected])?.def;
      if (def && areaSkill(def, selected)) {
        const point = placementPoint(session, def, ctl.targeting ? aim : {yaw:aim.yaw, point:aim.point});
        this.preview = groundFootprint(def, p.pos, point);
      }
    }
    // holding the basic button keeps the chain going
    if (ctl.held.basic && !ctl.pressed.includes('basic') && p.abilities.find(a=>a.def.id===p.loadout.basic)?.def.targeting!=='ground') this.queue(p, 'basic');
  }

  /** call immediately before each sim tick */
  beforeTick(session: ISessionView): void {
    const it = session.player.intent;
    it.use = this.pending;
    if (this.points.size) it.placements=Array.from(this.points,([abilityId,point])=>({abilityId,point}));
    else delete it.placements;
    this.points.clear();
    it.interact=this.interact;this.interact=false;
    it.jump=this.jump;this.jump=false;
    this.pending = [];
  }
  /** call after each sim tick */
  afterTick(session: ISessionView): void {
    session.player.intent.use = [];
    delete session.player.intent.placements;
    session.player.intent.interact=false;
    session.player.intent.jump=false;
  }

  private queue(p: ReplicatedEntity, slot: SlotKey): void {
    const id = p.loadout[slot];
    if (id && !this.pending.includes(id)) this.pending.push(id);
  }

  /** Tab: lock the hostile nearest to the aim direction; pressing again cycles to the next best, then clears */
  private pickLock(session: ISessionView, yaw: number, current: number | null): number | null {
    const p = session.player;
    const scored = session.world
      .hostiles()
      .filter((h) => vdist(h.pos, p.pos) <= LOCK_RANGE && session.world.lineOfSight(p.pos, h.pos))
      .map((h) => ({ id: h.id, score: Math.abs(angleDiff(yaw, yawTo(p.pos, h.pos))) * 12 + vdist(h.pos, p.pos) }))
      .sort((a, b) => a.score - b.score);
    if (scored.length === 0) return null;
    if (current === null) return scored[0].id;
    const idx = scored.findIndex((s) => s.id === current);
    if (idx < 0) return scored[0].id;
    return idx + 1 < scored.length ? scored[idx + 1].id : null;
  }
}

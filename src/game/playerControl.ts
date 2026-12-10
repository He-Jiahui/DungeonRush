/**
 * Turns raw ControlState + camera aim into the player's sim Intent.
 * Presses are queued until a sim tick actually consumes them, so nothing is lost on frames with zero ticks
 * (hit-stop, high refresh rates) and nothing double-fires on frames with two ticks.
 */
import { angleDiff, vclampLen, vdist, yawDir, yawTo } from '../core/math';
import type { AimState, ControlState, ReplicatedEntity, ISessionView, SlotKey, Vec2, ResolvedShape, IView } from '../core/types';
import {groundFootprint,groundPoint} from '../core/groundCast';

const LOCK_RANGE = 32;

export class PlayerControl {
  private interact=false;
  private jump=false;
  private pending: string[] = [];
  private lockId: number | null = null;
  private aiming: SlotKey | null = null;
  private points = new Map<string,Vec2>();
  preview: ResolvedShape | null = null;

  reset(): void {
    this.idle();
    this.lockId = null;
  }

  /** call on frames where the player is not in control: drops queued presses (the target lock is kept) */
  idle(): void {
    this.aiming = null;
    this.preview = null;
    this.points.clear();
    this.interact=false;
    this.jump=false;
    this.pending.length = 0;
  }

  /** call once per rendered frame */
  readFrame(session:ISessionView, ctl:ControlState, view:IView):void {
    let dx=0,dy=0;
    const snapshots = ctl.slotEdges?.map(edge=>{
      view.look(edge.dx-dx,edge.dy-dy,0);
      dx=edge.dx;dy=edge.dy;
      return view.getAim();
    });
    view.look(ctl.lookX-dx,ctl.lookY-dy,ctl.zoom);
    this.frame(session,ctl,view.getAim(),snapshots);
    view.setGroundPreview?.(this.preview);
  }

  frame(session: ISessionView, ctl: ControlState, aim: AimState, snapshots?:AimState[]): void {
    this.interact ||= ctl.interact;
    this.jump ||= !!ctl.jump;
    const p = session.player;
    const it = p.intent;
    const fwd = yawDir(aim.yaw);
    // camera-right on the ground plane for a Y-up right-handed world: forward × up
    const right = { x: -fwd.z, z: fwd.x };
    it.move = vclampLen({ x: fwd.x * ctl.moveY + right.x * ctl.moveX, z: fwd.z * ctl.moveY + right.z * ctl.moveX }, 1);
    it.aimYaw = aim.yaw;
    it.aimPoint = aim.point;it.cursorPoint=aim.cursorPoint??aim.point;

    if (ctl.lockTarget) this.lockId = this.pickLock(session, aim, this.lockId);
    const locked = this.lockId !== null ? session.world.getEntity(this.lockId) : undefined;
    if (!locked || !locked.alive || vdist(locked.pos, p.pos) > LOCK_RANGE * 1.25) this.lockId = null;
    it.targetId = this.lockId;
    if (this.lockId !== null && locked) {
      if (!session.networked) p.targetId = this.lockId;
      // hard lock: attacks go at the locked target regardless of where the camera points
      it.aimYaw = yawTo(p.pos, locked.pos);
    }

    this.preview=null;
    if (!p.alive) {this.idle();return;}
    const edges=ctl.slotEdges ?? ctl.pressed.map(slot=>({slot,down:true}));
    for (const [index,edge] of edges.entries()) {
      const id=p.loadout[edge.slot], def=p.abilities.find(a=>a.def.id===id)?.def;
      if (def?.targeting==='ground') {
        if (edge.down) this.aiming=edge.slot;
        else if (this.aiming===edge.slot) {
          this.points.set(def.id,groundPoint(session.world,p.pos,def.range,(snapshots?.[index]??aim).point));
          this.queue(p,edge.slot);
          this.aiming=null;
        }
      } else if (edge.down) this.queue(p,edge.slot);
    }
    if(this.aiming && !ctl.held[this.aiming]) this.aiming=null;
    if(this.aiming) {
      const def=p.abilities.find(a=>a.def.id===p.loadout[this.aiming!])?.def;
      if(def?.targeting==='ground')this.preview=groundFootprint(def,p.pos,groundPoint(session.world,p.pos,def.range,aim.point));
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
  private pickLock(session: ISessionView, aim: AimState, current: number | null): number | null {
    const p = session.player;
    const scored = session.world
      .hostiles()
      .filter((h) => vdist(h.pos, p.pos) <= LOCK_RANGE && session.world.lineOfSight(p.pos, h.pos))
      .map((h) => ({ id: h.id, score: Math.abs(angleDiff(aim.yaw, yawTo(p.pos, h.pos))) * 12 + vdist(h.pos, p.pos) }))
      .sort((a, b) => a.score - b.score);
    if (scored.length === 0) return null;
    if (current === null) return scored[0].id;
    const idx = scored.findIndex((s) => s.id === current);
    if (idx < 0) return scored[0].id;
    return idx + 1 < scored.length ? scored[idx + 1].id : null;
  }
}

import type {EffectCtx,HitVolumeEffect} from '../core/types';
import {SIM_DT} from '../core/types';
import {TUNING} from '../core/tuning';
import {volumeContact} from '../core/hitVolume';
import {affectsOk} from './effects';
import type {World} from './world';
import type {Entity, Vec2} from '../core/types';

export function contacts(w: World, caster: Entity, volume: Pick<HitVolumeEffect, 'affects' | 'layers'>, origin: Vec2, yaw: number) {
  return w.entities.filter(e => {
    if (!e.alive || !affectsOk(caster, e, volume.affects ?? 'enemies')) return false;
    const phase = e.air ? e.air / TUNING.player.jump.airtime : 0;
    const height = 4 * phase * (1 - phase) * TUNING.player.jump.apex;
    return volumeContact(volume.layers, origin, yaw, e.pos, height);
  });
}

export function activateHitVolume(w:World,volume:HitVolumeEffect,ctx:EffectCtx){
  const seen=new Set<number>(),end=w.time+volume.duration,caster=ctx.caster;
  const at=volume.anchor==='caster'?caster.pos:volume.anchor==='target'?ctx.target?.pos:ctx.aimPoint;
  if(!at)return;
  const fixed={...at},yaw=ctx.yaw;
  function sample(){
    if(!caster.alive||w.getEntity(caster.id)!==caster)return;
    const follows=volume.follow&&volume.anchor!=='aim';
    const origin=follows?(volume.anchor==='caster'?caster.pos:ctx.target?.pos):fixed;
    if(!origin)return;
    const targets=contacts(w,caster,volume,origin,follows&&volume.anchor==='caster'?caster.yaw:yaw).filter(e=>!seen.has(e.id));
    for(const target of targets){
      seen.add(target.id);
      for(const effect of volume.onHit){
        const mult=(ctx.amountMult??1)/(volume.splitDamage&&effect.type==='damage'?targets.length:1);
        w.applyEffects(caster,[{...effect,affects:'all'}],{...ctx,origin:{...origin},target,aimPoint:{...target.pos},amountMult:mult});
      }
    }
    if(w.time+SIM_DT<end-1e-8)w.schedule(SIM_DT,sample);
  }
  sample();
}

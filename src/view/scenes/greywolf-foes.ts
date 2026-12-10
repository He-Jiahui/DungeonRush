import type {Vector3} from 'three';
import type { ReplicatedEntity } from '../../core/types';
import type { Costume, SourceGfx, SourceLibrary, SourceRig } from '../../../assets/greywolf/library';
import type { ActorView } from '../actors';

type CaveAsset='gob_warrior'|'gob_archer'|'gob_mage'|'gob_bolas'|'gob_axeman'|'skel_guardsman'|'skel_archer'|'skel_mage'|'skel_champion'|'cave_troll'|'cyclops';
type Role='guard'|'archer'|'chief'|'dummy';
export const dungeonEnvironments: Readonly<Record<string,readonly [Costume,string]>> = {
  'dg.steppe':['classic','outpost'], 'dg.tallowgate':['classic','courtyard'], 'dg.emberfall':['classic','sunken_bell_mine'],
  'dg.crags':['youming','huangquan'], 'dg.reliquary':['youming','huangquan'], 'dg.moonwake':['youming','yanluo'],
};
export type FoePresentation={asset:CaveAsset}|{role:Role;form?:'niutou'|'mamian';costume:Costume;look?:'mine_skeleton'};
const guards:Record<string,Role>={
  'mob.ember.thrall':'guard','mob.ember.slinger':'archer','mob.moon.vigilant':'guard','mob.moon.bowman':'archer',
  'mob.moon.templar':'chief','mob.town.watch.boltman':'archer','mob.town.watch.liveryman':'guard','mob.range.quintain':'dummy',
};
const cave:Record<string,CaveAsset>={
  'mob.ember.thrall':'gob_warrior','mob.ember.slinger':'gob_archer','mob.ember.acolyte':'gob_mage','mob.ember.bomber':'gob_bolas',
  'mob.ember.crusher':'gob_axeman','boss.vharn.add.oathsworn':'gob_warrior',
};
/** Profiles use the actual encounter ID. Only source scenes with matching anatomy replace a visible body. */
export function foePresentation(dungeon:string,costume:Costume,id:string,caveBoss:CaveAsset='cave_troll'):FoePresentation|null {
  if(dungeon.startsWith('gw.goblin_caves')){
    if(id==='boss.vharn')return {asset:caveBoss};
    if(cave[id])return {asset:cave[id]};
  }
  if(dungeon==='gw.sunken_bell_mine'){
    if(id==='mob.ember.crusher')return {asset:'skel_guardsman'};
    if(id==='mob.ember.acolyte')return {asset:'skel_mage'};
    if(id==='boss.vharn')return {asset:'skel_champion'};
    const role=guards[id];if(role==='archer'||role==='guard')return {role,look:'mine_skeleton',costume:'classic'};
  }
  if(dungeon.startsWith('gw.') && id==='boss.vharn')return {role:'chief',costume};
  if(dungeon.startsWith('gw.') && id==='boss.eclipsed')return {role:'chief',form:dungeon==='gw.yanluo_hall'?'niutou':'mamian',costume:'youming'};
  if(dungeon.startsWith('gw.') && id==='mob.ember.crusher')return {role:'chief',costume};
  return guards[id]?{role:guards[id],costume}:null;
}
export function sourceFoe(lib:SourceLibrary,gfx:SourceGfx,profile:FoePresentation,seed:number):SourceRig {
  if('asset' in profile)return lib.makeCaveEnemyRig(gfx,{asset:profile.asset},seed);
  const rig=lib.createGoblin(gfx,{...profile,seed});
  rig.setLoadout({melee:profile.role==='guard'||profile.role==='chief',shield:profile.role==='guard',bow:profile.role==='archer'},{inferFromPose:false});
  return rig;
}
export function sourceFocus(rig:SourceRig,ranged:boolean):(out:Vector3)=>Vector3|null {
  return out=>{
    const muzzle=ranged?rig.getMuzzle?.():null;
    if(muzzle)return out.copy(muzzle.pos);
    if(rig.getStaffTip?.(out))return out;
    const blade=rig.getBlade?.();
    return blade?out.copy(blade.tip):null;
  };
}
export function poseSourceFoe(rig:SourceRig,actor:ActorView,e:ReplicatedEntity,dt:number):void {
  const a=e.action;
  const ranged=actor.weapon==='bow'||rig.role==='archer';
  const name=ranged?'shoot':actor.weapon==='hammer'||actor.weapon==='greatsword'?'slash2':'slash1';
  const progress=a?Math.min(1,a.t/Math.max(a.duration,.001)):0;
  const swing=actor.swingClip;
  const action=!e.alive?{name:'death',phase:'active',p:Math.min(1,actor.deathT/.7)}
    :a?.phase==='windup'?{name,phase:'windup',p:progress}
    :swing&&actor.swingT<=swing.swing?{name,phase:'active',p:Math.min(1,actor.swingT/Math.max(.001,swing.swing))}
    :a?{name,phase:a.phase==='channel'?'active':'recover',p:progress}:undefined;
  rig.pose(dt,{speed:actor.speed,moveX:actor.side,moveZ:actor.fwd,weapon:ranged?'bow':'sword',action,draw:actor.charge,
    flinch:actor.flinch,dead:!e.alive,deathT:actor.deathT});

}

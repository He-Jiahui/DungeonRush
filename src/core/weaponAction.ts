import {src_core_study_windows as windows} from '../objects/gameplayResources';
import type { AbilityDef } from './types';

type SourceStrike = keyof typeof windows;
type NativeStrike = 'bow'|'raise'|'cast'|'kick'|'toss'|'bash'|'dashF'|'guard';
export type StrikeClip = SourceStrike | NativeStrike;
export interface WeaponAction {
  clip: StrikeClip;
  /** Normalized source pose at the release tick. Timing below is in simulation frames at 60 Hz. */
  contact: number;
  windup: number;
  recover: number;
  link: number;
  dodge: number;
  buffer: number;
  /** Deleted default windows retain their original frame for restoration. Explicit timeline windows take priority. */
  disabledWindows?: ('link' | 'dodge' | 'buffer')[];
}

const weaponFamilies = {
  daggers:'shuangdao', shortswords:'shuangdao', claws:'shoujia', halberd:'qiang',
  shield_mace:'jian', shield_hammer:'jian', censer:'shan', carved_staff:'qiang',
  staff:'umbrella', tome:'shan', bow:'bow',
} as const;
const nativeContact: Record<NativeStrike,number> = {bow:.45,raise:.60,cast:.54,kick:.52,toss:.56,bash:.48,dashF:0,guard:.3};

function strikeFor(a:AbilityDef,weapon:string,step:number):StrikeClip {
  const {release,anim}=a.vfx??{}, tags=a.tags??[];
  if(tags.includes('dodge'))return a.effects.every(e=>e.type==='status'||e.type==='shield')?'guard':'dashF';
  if(a.targeting==='ally' && a.effects.some(e=>e.type==='shield'))return 'guard';
  if(/(?:kick|heel)$/.test(a.id))return 'kick';
  if(release==='trap_toss'||release==='hammer_throw')return 'toss';
  if(release==='arrow_loose'||anim==='shoot')return weapon==='bow'?'bow':'toss';
  if(anim==='shield_bash')return 'bash';
  if(release==='slam'||anim==='overhead')return 'two_atk_xuli';
  if(release==='buff_aura'&&tags.includes('defensive'))return 'guard';
  const family=weaponFamilies[weapon as keyof typeof weaponFamilies];
  if(family==='bow')return release==='totem_plant'||a.targeting==='ground'?'toss':'bow';
  if(a.channel||a.targeting==='ally'||tags.includes('heal'))return anim==='cast_up'||a.targeting==='ground'?'raise':'cast';
  if(!family)return 'cast';
  const ranged=tags.includes('ranged')||a.effects.some(effect=>effect.type==='projectile');
  if(ranged&&(family==='jian'||family==='shuangdao'||family==='shoujia'))return 'toss';
  if(weapon==='carved_staff'&&ranged)return 'cast';
  if(family==='jian'&&step===1&&a.vfx?.anim==='swing_r')return 'TaBuZfromSWO';
  const suffix=tags.includes('basic')?`l${step}`:a.feel==='large'?'h1':'martial';
  const key=`${family}_${suffix}` as SourceStrike;
  return key in windows?key:`${family}_h1`;
}

export function weaponActions(defs:readonly AbilityDef[],weapon:string):AbilityDef[] {
  const steps=new Map<string,number>();
  const nextIds=new Set(defs.map(a=>a.comboNext));
  const byId=new Map(defs.map(a=>[a.id,a]));
  for(const first of defs){
    if(nextIds.has(first.id))continue;
    let current:AbilityDef|undefined=first, step=1;
    while(current&&!steps.has(current.id)){
      steps.set(current.id,Math.min(3,step++));
      current=current.comboNext?byId.get(current.comboNext):undefined;
    }
  }
  return defs.map(a=>{
    const clip=strikeFor(a,weapon,steps.get(a.id)??1);
    const source=windows[clip as SourceStrike];
    const contact=source?.contact??nativeContact[clip as NativeStrike];
    const heavy=a.feel==='large'||clip==='two_atk_xuli';
    const fast=clip.startsWith('shuangdao')||clip.startsWith('shoujia');
    // Fit the reference accent to this skill's attack budget. Keep instant utility instantaneous.
    const total=Math.round(60*(a.castTime+a.recovery));
    // Channeled preparation and long charges advertise their duration in skill text.
    const authoredCharge=a.castTime>=.35 || a.tags?.includes('charged');
    const onset=authoredCharge ? a.castTime*60 : 60*a.castTime*.72+total*contact*.28;
    const windup=a.castTime===0?0:Math.max(1,Math.round(onset));
    const recover=a.recovery===0?0:Math.max(9,Math.min(27,total-windup+(heavy?2:fast?-1:0)));
    const fraction=(point:number)=>Math.min(1,Math.max(0,(point-contact)/(1-contact)));
    const linkFraction=source ? .30+.43*fraction(source.chain) : .50;
    // Returning a shield hammer to guard takes longer than the paired-blade handoff.
    const link=Math.round(recover*(weapon==='shield_hammer'?Math.max(2/3,linkFraction):linkFraction));
    const dodge=weapon.startsWith('shield_')?0:Math.round(recover*(source ? .10+.40*fraction(source.dodge) : .12));
    const motion:WeaponAction={clip,contact,windup,recover,link,dodge,buffer:heavy?16:fast?10:13};
    return {...a,castTime:windup/60,recovery:recover/60,motion};
  });
}

import type {ClassDef, ClassPerk} from '../core/types';
import {defaultStats} from '../core/stats';
import * as variants from './specs/hawkreeve';
import {addNewClass,talentTree} from './specs/newClass';
const talents=talentTree('hawk',[
  ["bond", "Well-Manned", "The hawk’s rakes deal more damage per rank [×].", 5, [{kind:'ability',abilityId:'hawk.sl.dart3',field:'damage',mul:1.04},{kind:'flag',flag:'hawk.bond'}]],
  ["stoop", "Steeper Dive", "Stoop deals more damage per rank [×].", 3, [{kind:'ability',abilityId:'hawk.sl.stoop',field:'damage',mul:1.1}]],
  ["harry", "Relentless", "Harry lasts longer and recharges sooner.", 1, [{kind:'ability',abilityId:'hawk.sl.harry',field:'cooldown',add:-3},{kind:'ability',abilityId:'hawk.sl.harry',field:'duration',add:1}]],
  ["mews", "Open Mews", "Mews Unbarred recharges sooner and calls stronger hawks.", 1, [{kind:'ability',abilityId:'hawk.sl.ult',field:'cooldown',add:-15},{kind:'addEffect',abilityId:'hawk.sl.ult',effect:{type:'status',status:'st.hawk.mewsPower',affects:'self'}}]],
  ["arm", "Throwing Arm", "Increase power per rank.", 5, [{kind:'stat',mod:{stat:'power',add:3}}]],
  ["spear", "Heavier Spear", "Skyfall Spear deals more damage [×].", 3, [{kind:'ability',abilityId:'hawk.lc.skyfall',field:'damage',mul:1.1}]],
  ["stake", "Deep Stake", "Stake roots longer and recharges faster.", 2, [{kind:'ability',abilityId:'hawk.lc.stake',field:'duration',add:.5},{kind:'ability',abilityId:'hawk.lc.stake',field:'cooldown',add:-1}]],
  ["cliff", "Cliff's Edge", "Cliffbreaker casts and recharges faster.", 1, [{kind:'ability',abilityId:'hawk.lc.ult',field:'castTime',add:-.3},{kind:'ability',abilityId:'hawk.lc.ult',field:'cooldown',add:-15}]],
  ["sinew", "Loose Sinew", "Increase haste per rank.", 5, [{kind:'stat',mod:{stat:'haste',add:.025}}]],
  ["stride", "Long Stride", "Strengthen Opening and Closing.", 3, [{kind:'flag',flag:'hawk.longStride'}]],
  ["weave", "Light Feet", "Weave gains a charge.", 1, [{kind:'ability',abilityId:'hawk.ts.weave',field:'charges',add:1}]],
  ["dive", "One Shadow", "Stoop and Strike recharges sooner and stuns longer.", 1, [{kind:'ability',abilityId:'hawk.ts.ult',field:'cooldown',add:-15},{kind:'ability',abilityId:'hawk.ts.ult',field:'duration',add:.5}]],
]);
const perks:ClassPerk[]=[
  {id:"perk.hawkreeve.jess",name:"Belled Jess",description:"Whistled Strike commands an extra rake.",mods:[{kind:'addEffect',abilityId:'hawk.sl.dart3',effect:{type:'damage',shape:{kind:'target'},amount:{power:.3}}}]},
  {id:"perk.hawkreeve.shaft",name:"Split Shaft",description:"Splitting Cast pierces an extra enemy.",mods:[{kind:'ability',abilityId:'hawk.lc.cast3',field:'pierce',add:1}]},
  {id:"perk.hawkreeve.cut",name:"Low Cut",description:"Heel Cut recharges sooner.",mods:[{kind:'ability',abilityId:'hawk.ts.heel',field:'cooldown',add:-2}]},
  {id:"perk.hawkreeve.glove",name:"Padded Glove",description:"Wingcover gains a charge.",mods:[{kind:'ability',abilityId:'hawk.sl.cover',field:'charges',add:1}]},
];
const definition:ClassDef={
  key:'hawkreeve',id:'class.hawkreeve',name:'Hawkreeve',role:'dps',tagline:"Mark your quarry and release the hawk.",description:"A cliff warden fights alongside a hunting hawk with javelin and hatchet.",
  color:0x6f8fb8,resourceName:'Keen',resourceColor:0xf0d890,branchNames:["Skyleash", "Longcast", "Talonstep"],talents,
  baseStats:defaultStats({power:90,maxResource:100,critBonus:0,maxHp:820,armor:.06,poise:90,moveSpeed:5.8,resourceRegen:5}),
  loadout:{"basic": "hawk.sl.dart1", "heavy": "hawk.sl.stoop", "a1": "hawk.sl.harry", "a2": "hawk.sl.circle", "a3": "hawk.sl.talon", "ult": "hawk.sl.ult", "dodge": "hawk.sl.cover"},
  visual:{archetype:'humanoid',build:'slim',scale:1,primary:0x6f8fb8,secondary:0x333943,glow:0xf0d890,weapon:'halberd',headgear:'hood',extras:['hawk']},
};
export const HAWKREEVE_KIT=addNewClass(definition,variants,perks);

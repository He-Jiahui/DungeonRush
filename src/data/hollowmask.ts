import type {ClassDef, ClassPerk} from '../core/types';
import {defaultStats} from '../core/stats';
import * as variants from './specs/hollowmask';
import {addNewClass,talentTree} from './specs/newClass';
const talents=talentTree('mask',[
  ["grain", "Dense Grain", "Increase maximum health per rank.", 5, [{kind:'stat',mod:{stat:'maxHp',mul:1.03}}]],
  ["mire", "Deep Mire", "Mire Stomp reaches farther and recharges faster.", 3, [{kind:'ability',abilityId:'mask.sh.mire',field:'radius',mul:1.08},{kind:'ability',abilityId:'mask.sh.mire',field:'cooldown',add:-1.5}]],
  ["rind", "Second Skin", "Set Hard grows an additional layer of Rind.", 1, [{kind:'flag',flag:'mask.secondSkin'}]],
  ["elder", "Elder Wood", "Old Growth lasts longer and heals nearby allies.", 1, [{kind:'ability',abilityId:'mask.sh.ult',field:'duration',add:3},{kind:'addEffect',abilityId:'mask.sh.ult',effect:{type:'heal',shape:{kind:'circle',radius:10},amount:{targetMaxHpPct:.1}}}]],
  ["tend", "Green Thumb", "Increase healing per rank.", 5, [{kind:'stat',mod:{stat:'healPower',mul:1.03}}]],
  ["graft", "Clean Cut", "Graft costs less and heals more.", 3, [{kind:'ability',abilityId:'mask.rm.graft',field:'cost',add:-2},{kind:'ability',abilityId:'mask.rm.graft',field:'healing',mul:1.08}]],
  ["season", "Long Season", "Fen Garden lasts longer.", 2, [{kind:'ability',abilityId:'mask.rm.garden',field:'duration',mul:1.2}]],
  ["spring", "Early Spring", "Spring Returns recharges faster and leaves Blooms.", 1, [{kind:'ability',abilityId:'mask.rm.ult',field:'cooldown',add:-25},{kind:'flag',flag:'mask.earlySpring'}]],
  ["claws", "Long Claws", "Increase power per rank.", 5, [{kind:'stat',mod:{stat:'power',add:3}}]],
  ["thorns", "Deep Thorns", "Briar Rend and Gullet Snap hit harder [×].", 3, [{kind:'ability',abilityId:'mask.tf.rend',field:'damage',mul:1.1},{kind:'flag',flag:'mask.deepThorns'}]],
  ["coil", "Coiled", "Fen Leap gains a charge.", 1, [{kind:'ability',abilityId:'mask.tf.leap',field:'charges',add:1}]],
  ["night", "Long Night", "Red Moon Hunt lasts longer and recharges sooner.", 1, [{kind:'ability',abilityId:'mask.tf.ult',field:'duration',add:2},{kind:'ability',abilityId:'mask.tf.ult',field:'cooldown',add:-15}]],
]);
const perks:ClassPerk[]=[
  {id:"perk.hollowmask.coat",name:"Resin Coat",description:"Set Hard also shields you.",mods:[{kind:'addEffect',abilityId:'mask.sh.sethard',effect:{type:'shield',shape:{kind:'target'},affects:'self',duration:3,amount:{casterMaxHpPct:.05}}}]},
  {id:"perk.hollowmask.seeds",name:"Twin Seeds",description:"Bloomseed reaches a second wounded ally.",mods:[{kind:'addEffect',abilityId:'mask.rm.seed3',effect:{type:'custom',id:'mask.secondSeed'}}]},
  {id:"perk.hollowmask.thorns",name:"Hooked Thorns",description:"Thorn Drag leaves a stronger bleed.",mods:[{kind:'addEffect',abilityId:'mask.tf.claw3',effect:{type:'status',status:'st.mask.hookbleed'}}]},
  {id:"perk.hollowmask.stare",name:"Hard Stare",description:"Mask Stare recharges faster.",mods:[{kind:'ability',abilityId:'mask.sh.stare',field:'cooldown',add:-2}]},
];
const definition:ClassDef={
  key:'hollowmask',id:'class.hollowmask',name:'Hollowmask',role:'tank',tagline:"Wear the mask that your party needs.",description:"Carved masks shape a fen dancer into a defender, a healer or a claw fighter.",
  color:0x7fae6a,resourceName:'Resin',resourceColor:0xe0a84a,branchNames:["Stonehide", "Rainmother", "Thornfang"],talents,
  baseStats:defaultStats({power:90,maxResource:100,critBonus:0,maxHp:1550,armor:.27,poise:220,threatMult:4,moveSpeed:6,resourceRegen:1.5}),
  loadout:{"basic": "mask.sh.fist1", "heavy": "mask.sh.buck", "a1": "mask.sh.mire", "a2": "mask.sh.stare", "a3": "mask.sh.thicket", "ult": "mask.sh.ult", "dodge": "mask.sh.sethard"},
  visual:{archetype:'humanoid',build:'heavy',scale:1,primary:0x7fae6a,secondary:0x333943,glow:0xe0a84a,weapon:'claws',headgear:'mask',extras:['fetishes']},
};
export const HOLLOWMASK_KIT=addNewClass(definition,variants,perks);

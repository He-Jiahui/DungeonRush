import type { AbilityDef } from '../core/types';
import { getEnemy, registerAbilities, registerEnemies } from '../core/registry';
import { roadAttack } from '../ai/roadRoster';
import { guardianId, isSourceDungeon, keystones, routeSkillId } from '../run/keystones';
import { registerBossBrain, type BossScript, type DeckCard, type PhaseScript } from './brain';
import { BOSS_INFO } from './info';

const counters = {
  ring:['Step into the centre or outside the ring.','贴近圆心或退到环外。'],
  charge:['Leave the charge lane before the cast ends.','读条结束前横移出冲锋路径。'],
  shot:['Sidestep the projectile or use cover.','横移避开直射弹道，或利用掩体。'],
  mark:['Interrupt the cast or leave the marked ground.','打断读条，或离开点名地面。'],
  pool:['Move the fight out of the burning ground.','将战斗位置移出燃烧地面。'],
  drain:['Interrupt the siphon before it heals the enemy.','打断汲取，阻止敌人回血。'],
  hook:['Leave the frontal arc to avoid the slowing hook.','绕出正面，避开减速钩击。'],
  sweep:['Face the sweep away from allies and leave its arc.','把横扫背对队友，离开扇形。'],
} as const;
const nextNames = {
  ring:['Closing Ring','合围震环'], charge:['Rushing Assault','破阵冲锋'], shot:['Piercing Volley','贯穿齐射'],
  mark:['Ground Verdict','落地裁决'], pool:['Scorched Ground','焦土'], drain:['Siphon','虹吸'],
  hook:['Dragging Hook','牵引钩'], sweep:['Wide Cleave','大回旋'],
} as const;
const phaseNames = [['First challenge','试探'],['Escalation','变招'],['Last stand','决战']] as const;
const scripts:BossScript[] = [];
export const guardianChinese:Record<string,string> = {};

function action(id:string, name:readonly [string,string], move:keyof typeof counters, signature:boolean):AbilityDef {
  const a=roadAttack(id,name[0],move,signature?1.55:1.05,true);
  a.description=counters[move][0];
  a.castTime=signature?2.3:1.2;
  a.cooldown=signature?14:5;
  if(signature) a.tags=[...(a.tags??[]),'signature'];
  guardianChinese[`ability:${id}.name`]=name[1];
  guardianChinese[`ability:${id}.description`]=counters[move][1];
  return a;
}

// Build the catalog before the i18n manifest is read. Registry writes occur only at game boot.
const skills=new Map<string,AbilityDef[]>();
for(const [dungeon,r] of Object.entries(keystones)){
  const signature=action(routeSkillId(dungeon),r.attack,r.move,true);
  skills.set(dungeon,[signature]);
  if(!isSourceDungeon(dungeon))continue;
  const id=guardianId(dungeon);
  const second=action(id+'.follow',nextNames[r.follow],r.follow,false);
  const strike=action(id+'.strike',nextNames.sweep,'sweep',false);
  skills.get(dungeon)!.push(second,strike);
  const sig:DeckCard={ability:signature.id,kind:'signature',reach:signature.range,weight:2,aim:r.move==='shot'||r.move==='mark'?'far':'threat'};
  const follow:DeckCard={ability:second.id,kind:r.follow==='shot'?'ranged':'area',reach:second.range,weight:3,aim:'threat'};
  const cleave:DeckCard={ability:strike.id,kind:'melee',reach:7,weight:2,aim:'threat'};
  const info={name:r.boss[0],title:r.attack[0],intro:counters[r.move][0],phases:3};
  BOSS_INFO[id]=info;
  guardianChinese[`enemy:${id}.name`]=guardianChinese[`boss:${id}.name`]=r.boss[1];
  guardianChinese[`boss:${id}.title`]=r.attack[1];
  guardianChinese[`boss:${id}.intro`]=counters[r.move][1];
  guardianChinese[`boss:${id}.enrage`]='首领的攻击正在增强。';
  const phases=phaseNames.map(([name,zh],i):PhaseScript=>{
    guardianChinese[`boss:${id}.phase.${i+1}.name`]=zh;
    if(i) guardianChinese[`boss:${id}.phase.${i+1}.announce`]=zh;
    const transition = i===1 && (r.task==='priority'||r.task==='defend');
    return {name,at:[1,.68,.34][i],deck:i===0?[cleave,sig]:[follow,sig,cleave],
      ...(i?{announce:name}:{}),
      ...(transition?{adds:[{id:r.task==='priority'?r.lead:r.swarm,count:r.task==='priority'?1:3}]}:{}),
      ...(i===2 || (i===1 && r.task==='breach')?{quicken:true}:{}),
      ...(i===1 && r.task==='sequence'?{passive:{first:8,every:18,run(world,boss){
        const target=world.topThreat(boss);
        if(!target)return;
        world.spawnZone({pos:{...target.pos},ownerId:boss.id,team:'hostile',abilityId:signature.id,
          def:{type:'zone',at:'self',shape:{kind:'ring',inner:2,outer:5},delay:1.6,duration:0,
            visual:'shockwave',onTick:[{type:'damage',shape:{kind:'target'},amount:{power:.75}}]}});
      }}}:{}),
    };
  });
  scripts.push({id,gap:.95,enrageAt:225,enrageText:'The guardian grows stronger.',seekSight:true,phases});
}
export const keystoneBossScripts=scripts;
export function registerKeystoneGuardians(originals:BossScript[]) {
  for(const [dungeon,r] of Object.entries(keystones)){
    const abilities=skills.get(dungeon)!;
    registerAbilities(abilities);
    if(!isSourceDungeon(dungeon)){
      const boss=getEnemy(r.base), script=originals.find(s=>s.id===r.base)!;
      boss.abilities.push(abilities[0].id);
      // Give the native boss a new positional opener after each transition.
      for(const phase of script.phases.slice(1)) {
        if(!phase.deck.some(card=>card.ability===abilities[0].id))
          phase.deck.unshift({ability:abilities[0].id,kind:'area',reach:abilities[0].range,weight:3,aim:'threat'});
      }
      continue;
    }
    const base=getEnemy(r.base), id=guardianId(dungeon);
    registerEnemies([{...base,id,name:r.boss[0],description:undefined,tier:'boss',brain:id,
      forces:0,stats:{...base.stats,maxHp:26000,power:82},abilities:abilities.map(a=>a.id)}]);
    registerBossBrain(scripts.find(s=>s.id===id)!);
  }
}

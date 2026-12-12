import { trialChinese, trialKit } from './sourceTrials';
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
const phaseNames = [['First challenge','试探'],['Escalation','变招'],['Last stand','决战']] as const;
const scripts:BossScript[] = [];
export const guardianChinese:Record<string,string> = {};

function action(id:string, name:readonly [string,string], move:keyof typeof counters, signature:boolean):AbilityDef {
  const a=roadAttack(id,name[0],move,signature?1.55:1.05,true);
  a.description=counters[move][0];
  a.castTime=signature?2.5:1.2;
  if(signature)a.interruptible=true;
  a.cooldown=signature?14:5;
  if(signature) a.tags=[...(a.tags??[]),'signature'];
  guardianChinese[`ability:${id}.name`]=name[1];
  guardianChinese[`ability:${id}.description`]=counters[move][1];
  return a;
}

// Build the catalog before the i18n manifest is read. Registry writes occur only at game boot.
const skills=new Map<string,AbilityDef[]>();
for(const [dungeon,r] of Object.entries(keystones)){
  if (!isSourceDungeon(dungeon)) {
    skills.set(dungeon,[action(routeSkillId(dungeon),r.attack,r.move!,true)]);
    continue;
  }
  const kit=trialKit(dungeon);
  skills.set(dungeon,kit);
  const [signature, mark, tank, ground]=kit;
  const id=guardianId(dungeon);
  const sig:DeckCard={ability:signature.id,kind:'signature',reach:signature.range,weight:2,aim:'far'};
  const cleave:DeckCard={ability:tank.id,kind:'melee',reach:tank.range,weight:3,aim:'threat'};
  const floor:DeckCard={ability:ground.id,kind:'area',reach:ground.range,weight:2,aim:'threat'};
  const info={name:r.boss[0],title:r.attack[0],intro:signature.description,phases:3};
  BOSS_INFO[id]=info;
  guardianChinese[`enemy:${id}.name`]=guardianChinese[`boss:${id}.name`]=r.boss[1];
  guardianChinese[`boss:${id}.title`]=r.attack[1];
  guardianChinese[`boss:${id}.intro`] = trialChinese[`ability:${signature.id}.description`];
  guardianChinese[`boss:${id}.enrage`]='首领的攻击正在增强。';
  const phases=phaseNames.map(([name,zh],i):PhaseScript=>{
    guardianChinese[`boss:${id}.phase.${i+1}.name`]=zh;
    if(i) guardianChinese[`boss:${id}.phase.${i+1}.announce`]=zh;
    const transition = i===1 && (r.task==='priority'||r.task==='defend');
    return {name,at:[1,.68,.34][i],deck:i===0?[cleave,sig,floor]:[floor,sig,cleave],
      ...(i?{announce:name}:{}),
      ...(transition?{adds:[{id:r.task==='priority'?r.lead:r.swarm,count:r.task==='priority'?1:2}]}:{}),
      ...(i>=1?{passive:{first:6,every:i===1?16:12,run(world,boss){
        // A phase pulse persists alongside the deck. Aim one warned footprint at the threat
        // holder so interrupting the next signature still buys breathing room for other seats.
        const target=world.topThreat(boss), effect=ground.effects[0];
        if(target && effect.type==='partyZones')world.spawnZone({ownerId:boss.id,team:boss.team,
          abilityId:ground.id,pos:{...target.pos},yaw:boss.yaw,def:effect.zone});
      }}}:{}),
      ...(i===2?{quicken:true}:{}),
    };
  });
  scripts.push({id,mark:mark.id,gap:.65,enrageAt:225,enrageText:'The guardian grows stronger.',seekSight:true,phases});
}
Object.assign(guardianChinese,trialChinese);
export const keystoneBossScripts=scripts;
export function registerKeystoneGuardians(originals:BossScript[]) {
  for(const [dungeon,r] of Object.entries(keystones)){
    const abilities=skills.get(dungeon)!;
    registerAbilities(abilities);
    if(!isSourceDungeon(dungeon)){
      const boss=getEnemy(r.base), script=originals.find(s=>s.id===r.base)!;
      if (!boss.abilities.includes(abilities[0].id)) boss.abilities.push(abilities[0].id);
      // Give the native boss a new positional opener after each transition.
      for(const phase of script.phases.slice(1)) {
        if(!phase.deck.some(card=>card.ability===abilities[0].id))
          phase.deck.unshift({ability:abilities[0].id,kind:'area',reach:abilities[0].range,weight:3,aim:'threat'});
      }
      continue;
    }
    const base=getEnemy(r.base), id=guardianId(dungeon);
    registerEnemies([{...base,id,name:r.boss[0],description:undefined,tier:'boss',brain:id,
      forces:0,stats:{...base.stats,maxHp:30000,power:95},abilities:abilities.map(a=>a.id)}]);
    registerBossBrain(scripts.find(s=>s.id===id)!);
  }
}

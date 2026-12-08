import { registerAbilities, registerEnemies } from '../core/registry';
import type { AbilityDef, EnemyDef, VisualDef, Shape, EffectDef } from '../core/types';
import { dmg } from '../bosses/kit';

type Move = 'hook' | 'shot' | 'charge' | 'mark' | 'pounce' | 'pool' | 'sweep' | 'call' | 'ring' | 'drain';
interface Fighter { id:string; name:string; move:Move; attack:string; forces:number; visual:VisualDef['archetype']; faction:string; }
export const fighters: Fighter[] = [
  {id:'mob.steppe.reaver',name:'Ringbreaker Reaver',move:'hook',attack:'Hamstring Hook',forces:2,visual:'humanoid',faction:'ringbreaker'},
  {id:'mob.steppe.bowrider',name:'Cindershod Bowrider',move:'shot',attack:'Parting Shot',forces:2,visual:'beast',faction:'cindershod'},
  {id:'mob.steppe.frontcaller',name:'Ringbreaker Frontcaller',move:'mark',attack:'Call the Front',forces:3,visual:'humanoid',faction:'ringbreaker'},
  {id:'mob.steppe.jackal',name:'Ash Jackal',move:'pounce',attack:'Jackal Pounce',forces:1,visual:'beast',faction:'herd'},
  {id:'mob.steppe.torchrunner',name:'Ringbreaker Torchrunner',move:'pool',attack:'Scatter Embers',forces:1,visual:'humanoid',faction:'ringbreaker'},
  {id:'mob.steppe.outrider',name:'Cindershod Outrider',move:'charge',attack:'Doubled Pass',forces:6,visual:'beast',faction:'cindershod'},
  {"id": "mob.town.footpad", "name": "Wickless Footpad", "move": "pounce", "attack": "Smoke Step", "forces": 2, "visual": "humanoid", "faction": "wickless"},
  {"id": "mob.town.snuffer", "name": "Wickless Snuffer", "move": "mark", "attack": "Douse", "forces": 3, "visual": "humanoid", "faction": "wickless"},
  {"id": "mob.town.cutpurse", "name": "Cutpurse", "move": "pounce", "attack": "Snatch", "forces": 1, "visual": "humanoid", "faction": "wickless"},
  {"id": "mob.town.bruiser", "name": "Vat-Yard Bruiser", "move": "pool", "attack": "Hot Tallow", "forces": 6, "visual": "humanoid", "faction": "wickless"},
  {"id": "mob.town.liveryman", "name": "Gilt Liveryman", "move": "sweep", "attack": "Shield Line", "forces": 2, "visual": "humanoid", "faction": "watch"},
  {"id": "mob.town.boltman", "name": "Gilt Boltman", "move": "shot", "attack": "Marked Bolt", "forces": 2, "visual": "humanoid", "faction": "watch"},
  {"id": "mob.town.linkboy", "name": "Link-Boy", "move": "call", "attack": "Raise the Link", "forces": 3, "visual": "humanoid", "faction": "watch"},
  {"id": "mob.town.bailiff", "name": "Gate-Bailiff", "move": "charge", "attack": "Toll-Bar Sweep", "forces": 6, "visual": "humanoid", "faction": "watch"},
  {"id": "mob.crag.ram", "name": "Scree Ram", "move": "charge", "attack": "Scree Rush", "forces": 2, "visual": "beast", "faction": "wildlife"},
  {"id": "mob.crag.talon", "name": "Scarpkin Talon", "move": "shot", "attack": "Perch Javelin", "forces": 2, "visual": "humanoid", "faction": "scarpkin"},
  {"id": "mob.crag.shrike", "name": "Cliff Shrike", "move": "pounce", "attack": "Cliff Stoop", "forces": 1, "visual": "floater", "faction": "wildlife"},
  {"id": "mob.crag.roostguard", "name": "Scarpkin Roost-Guard", "move": "sweep", "attack": "Wing Buffet", "forces": 6, "visual": "humanoid", "faction": "scarpkin"},
  {"id": "mob.crag.gust", "name": "Gorge Gust", "move": "hook", "attack": "Gorge Pull", "forces": 2, "visual": "floater", "faction": "elemental"},
  {"id": "mob.crag.screeling", "name": "Screeling", "move": "charge", "attack": "Stone Roll", "forces": 1, "visual": "golem", "faction": "elemental"},
  {"id": "mob.crag.tor", "name": "Tor Elemental", "move": "ring", "attack": "Shelf Slam", "forces": 6, "visual": "golem", "faction": "elemental"},
  {"id": "mob.crag.wayworn", "name": "Wayworn Pilgrim", "move": "hook", "attack": "Pilgrim Grasp", "forces": 2, "visual": "humanoid", "faction": "lingerers"},
  {"id": "mob.crag.cupbearer", "name": "Pale Cupbearer", "move": "drain", "attack": "The Poured Cup", "forces": 3, "visual": "humanoid", "faction": "bloodless"},
  {"id": "mob.crag.penitent", "name": "Hollow Penitent", "move": "sweep", "attack": "Scourge", "forces": 6, "visual": "humanoid", "faction": "interred"},
  {"id": "mob.crag.laud", "name": "Laud", "move": "charge", "attack": "Pale Thrust", "forces": 2, "visual": "humanoid", "faction": "host"},
  {"id": "mob.crag.lapse", "name": "Lapse", "move": "pool", "attack": "Ink Brand", "forces": 2, "visual": "humanoid", "faction": "umbral"},
  {"id": "mob.crag.weigher", "name": "Lesser Weigher", "move": "ring", "attack": "The Turning Face", "forces": 6, "visual": "golem", "faction": "weighers"},
];

const descriptions:Record<Move,string>={hook:'Hooks enemies in a short slowing arc.',shot:'Shoots a bolt that stops at cover.',charge:'Charges down the marked lane.',mark:'Calls a strike on marked ground. Interrupt the cast or leave the circle.',pounce:'Springs along the marked lane.',pool:'Spills burning ground underfoot.',sweep:'Sweeps enemies away in a broad cone.',call:'Interrupt the call before it reaches the watch.',ring:'A ring expands around the caster. Stand close or move away.',drain:'Drains a marked target and restores nearby allies.'};
export function roadAttack(id:string,name:string,move:Move,power:number,boss=false):AbilityDef {
  const ranged=['mark','call','drain','shot'].includes(move);
  const shape:Shape=move==='mark'||move==='drain'?{kind:'circle',at:'aim',radius:3}:move==='ring'?{kind:'ring',inner:3,outer:9}:move==='charge'||move==='shot'||move==='pounce'?{kind:'line',length:move==='shot'?22:12,width:move==='shot'?1.4:3}:{kind:'cone',range:boss?7:4,arcDeg:move==='sweep'?115:75};
  const hit=dmg(shape,power,'physical',move==='sweep'?{knockback:2}:{});
  let effects:EffectDef[]=[hit];
  if(move==='shot') effects=[{type:'projectile',range:22,radius:.45,speed:19,onHit:[dmg({kind:'target'},power,'physical')]}];
  if(move==='charge'||move==='pounce') effects.push({type:'dash',direction:'aim',distance:move==='charge'?12:5,duration:.45,through:true});
  if(move==='hook') effects.push({type:'status',shape,status:'st.e.winded',duration:1.5});
  if(move==='pool') effects.push({type:'zone',at:'self',shape:{kind:'circle',radius:2.4},delay:1,duration:6,interval:1,visual:'fire_pool',onTick:[dmg({kind:'target'},.24,'fire')]});
  if(move==='drain') effects.push({type:'heal',shape:{kind:'circle',radius:7},affects:'allies',amount:{power:1.1}});
  if(move==='call') effects=[];
  return {id,name,description:descriptions[move],feel:boss?'large':'medium',vfx:{release:move==='shot'?'none':'slam'},cooldown:ranged?4:2.8,castTime:['mark','call','drain'].includes(move)?2.5:boss?1.3:.85,recovery:.65,range:ranged?22:shape.kind==='line'?shape.length:7,targeting:move==='mark'||move==='drain'?'ground':'direction',telegraph:'auto',tracking:false,interruptible:['call','drain','mark'].includes(move),moveMult:move==='shot'?.5:0,tags:[ranged?'ranged':'melee'],effects};
}
export function registerRoadFighters() {
  const abilities:AbilityDef[]=[];
  const enemies=fighters.map((f):EnemyDef=>{
    const id=f.id.replace('mob.','e.')+'.main';
    const ranged=['shot','mark','call','drain'].includes(f.move);
    abilities.push(roadAttack(id,f.attack,f.move,f.forces===6?1.4:1));
    const tier=f.forces===6?'elite':f.forces===1?'minion':'normal';
    return {id:f.id,name:f.name,description:descriptions[f.move],tier,forces:f.forces,radius:tier==='elite'?.78:.48,aggroRadius:f.move==='pounce'?9:12,
      stats:{maxHp:tier==='elite'?900:tier==='minion'?110:300,power:tier==='elite'?48:26,moveSpeed:f.move==='pounce'?6:4.2,poise:tier==='elite'?180:40},
      abilities:[id],brain:ranged?'ai.ranged':f.move==='pounce'?'ai.flanker':'ai.melee',brainParams:{minRange:12,maxRange:17},tags:[f.faction,ranged?'ranged':'melee'],
      visual:{archetype:f.visual,build:tier==='elite'?'heavy':'medium',primary:f.faction==='cindershod'?0x4b3932:0x6e6552,secondary:0x86775b,weapon:ranged?'bow':'axe',extras:f.faction==='cindershod'?['embers']:[]}};
  });
  registerAbilities(abilities); registerEnemies(enemies);
}

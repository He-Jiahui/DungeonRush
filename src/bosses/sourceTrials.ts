import type { AbilityDef, EffectDef, School, Shape, ZoneEffect } from '../core/types';
import { guardianId, keystones, routeSkillId, trialMarkId } from '../run/keystones';
import { dmg } from './kit';

type Text = readonly [string,string];
const disk = (radius:number):Shape => ({kind:'circle',radius});
const rim = (inner:number,outer:number):Shape => ({kind:'ring',inner,outer});
const lane = (length:number,width:number):Shape => ({kind:'line',length,width});
const arc = (range:number,arcDeg:number):Shape => ({kind:'cone',range,arcDeg});
type Footprint = [at:'self'|'aim', shape:Shape, delay:number, duration?:number];
interface Trial {
  school:School; visual:string; tip:Text; mark:Text; tank:Text; floor:Text;
  attack:Footprint[]; markFloor:Shape; tankArc:Shape; floorShape:Shape;
}
// Delays run from release. The waves are pinned to the cast position and aim so a player can cross
// from a late footprint into the space vacated by an early one. Every footprint shows its own decal.
const trials:Record<string,Trial> = {
  'gw.courtyard': { school:'physical',visual:'shockwave',tip:['Bait the thrust, then cross behind the wide return cut.','引出直刺，绕到回斩背后。'],mark:['Challenge Token','决斗令'],tank:['Shield Splitter','破盾式'],floor:['Blade Measure','量剑圈'],attack:[['self',lane(16,2.4),.8],['self',arc(8,215),1.9],['aim',disk(2.2),2.8]],markFloor:rim(2,5),tankArc:lane(7,2.6),floorShape:rim(3,7) },
  'gw.outpost': { school:'fire',visual:'fire_pool',tip:['Leave the flare lane and carry the bombardment away from the firing line.','让开信号火线，把炮击引离队友。'],mark:['Rangefinder Flare','测距焰标'],tank:['Breach Ram','破门槌'],floor:['Incendiary Salvo','燃烧弹幕'],attack:[['self',lane(19,3),.7,2],['aim',rim(2.5,6),1.4],['aim',disk(2.5),2.7,2]],markFloor:disk(3.4),tankArc:arc(7,65),floorShape:disk(2.4) },
  'gw.sunken_bell_mine': { school:'physical',visual:'quake',tip:['Wait inside the bell lip, then leave before the clapper falls.','贴近钟沿躲过外震，再撤离落锤。'],mark:['Cracked Resonator','裂钟余音'],tank:['Clapper Drop','钟舌坠落'],floor:['Boiling Seams','沸水裂隙'],attack:[['self',rim(3,9),.8],['self',disk(3.4),1.9],['aim',rim(2,5.5),2.6]],markFloor:rim(1.5,5),tankArc:disk(3),floorShape:rim(1.6,4.5) },
  'gw.huangquan_ferry': { school:'frost',visual:'frost_field',tip:['Cross the wake as it breaks, then escape the backwash on the landing.','越过船尾浪，避开渡口回流。'],mark:['Coin of Passage','渡资索魂'],tank:['Anchor Drop','沉锚'],floor:['Ferry Wake','摆渡尾流'],attack:[['aim',disk(2.5),.8],['aim',rim(3,7),1.8,2],['self',lane(16,3),2.6]],markFloor:rim(2.6,6),tankArc:arc(6,95),floorShape:lane(8,2) },
  'gw.yanluo_hall': { school:'shadow',visual:'void_pool',tip:['Leave the verdict seal, then step inside its outer stamp.','先离开判印，再走进外印的空心。'],mark:['Death Warrant','勾魂牒'],tank:['Execution Block','斩首台'],floor:['Seal of Exile','流放印'],attack:[['aim',disk(3.4),.7],['self',arc(9,120),1.3],['aim',rim(3.5,7.5),2.1]],markFloor:disk(3),tankArc:lane(6,3.3),floorShape:disk(2.7) },
  'scene.stonehenge-solstice': { school:'holy',visual:'holy_ground',tip:['Shelter inside the halo, then move across the sundial beam.','先站进光环，再横穿日晷射线。'],mark:['Noon Shadow','午影'],tank:['Lintel Fall','楣石塌落'],floor:['Sundog','幻日'],attack:[['self',rim(3,10),.9,1.5],['self',lane(20,2),1.7],['aim',disk(2),2.5]],markFloor:lane(8,2),tankArc:arc(6.5,90),floorShape:rim(2.3,4.5) },
  'scene.lanterntown': { school:'fire',visual:'fire_pool',tip:['Bait the oil spill outside the group. The lamp trail lights next.','把油引到人群外，随后让开灯火蔓延的路线。'],mark:['Soot Wick','煤烟灯芯'],tank:['Lantern Hammer','灯笼重锤'],floor:['Gutter Fire','沟渠流火'],attack:[['aim',disk(2.8),.7,4],['self',lane(15,3),1.8,2],['self',rim(3,6),2.9]],markFloor:disk(2.7),tankArc:arc(5.5,105),floorShape:lane(6,2.2) },
  'scene.golden-line': { school:'physical',visual:'quake',tip:['Cross the rail before the engine passes. Leave the brake blast clear.','横穿轨道避开车头，再躲开制动冲击。'],mark:['Punched Ticket','剪票印记'],tank:['Buffer Impact','车钩冲撞'],floor:['Switch Sparks','道岔火花'],attack:[['self',lane(23,3),.65],['aim',arc(9,75),1.55],['aim',disk(3),2.5]],markFloor:lane(10,2.2),tankArc:lane(8,3),floorShape:disk(2.1) },
  'scene.unsung-vale': { school:'storm',visual:'storm',tip:['Move the first note out, then cross its returning echo.','把首音引开，再穿过折返的回声。'],mark:['Soloist','独唱点名'],tank:['Bass Clef','低音震击'],floor:['Echo Chambers','谷底回音室'],attack:[['aim',rim(2,6),.9],['self',arc(12,85),1.6],['aim',disk(2.3),2.4],['self',arc(12,85),3.1]],markFloor:rim(2,4.5),tankArc:arc(7,80),floorShape:rim(1.8,4.2) },
  'scene.night-watch': { school:'shadow',visual:'void_pool',tip:['Sidestep the hunters’ lane, then leave the trap at your old position.','让开猎道，再绕开留在原地的猎夹。'],mark:['Blood Scent','血踪'],tank:['Antler Skewer','鹿角贯刺'],floor:['Briar Blind','荆棘伏网'],attack:[['self',lane(18,2),.7],['aim',disk(2.8),1.3,3],['self',arc(7,160),2.4]],markFloor:disk(2.8),tankArc:lane(7,2.1),floorShape:disk(2.3) },
  'scene.rune-court': { school:'arcane',visual:'rune',tip:['Step out of the glyph, then back through its empty centre.','走出内符，再穿过外符留下的空心。'],mark:['Binding Script','缚灵符'],tank:['Sealbreaker','碎印掌'],floor:['Miswritten Glyph','错位符文'],attack:[['aim',disk(2.8),.8],['aim',rim(3,6.6),1.8],['self',rim(4,9),2.7]],markFloor:arc(7,95),tankArc:disk(2.8),floorShape:lane(7,2) },
  'scene.bending-yard': { school:'nature',visual:'quake',tip:['Step over the fault line and change sides as the stone rings close.','跨过地裂，趁石圈收拢时切到另一侧。'],mark:['Fault Seed','地脉种子'],tank:['Bedrock Palm','岩床掌'],floor:['Upheaval','地脉隆起'],attack:[['self',lane(17,2.6),.7],['aim',rim(3,8),1.5],['aim',rim(1.5,3),2.3],['aim',disk(1.6),3.1]],markFloor:rim(1.7,5),tankArc:arc(6,115),floorShape:disk(2.5) },
  'scene.ritual-circle': { school:'fire',visual:'fire_pool',tip:['Leave the offering outside. Return to the altar after the wax sets.','将祭火留在外围，蜡池凝固后回到祭台。'],mark:['Votive Debt','还愿债'],tank:['Censer Lash','香炉鞭'],floor:['Wax Offering','熔蜡祭品'],attack:[['self',disk(5),.9],['aim',disk(2.2),1.7,3],['self',rim(5,10),2.7]],markFloor:disk(2.5),tankArc:arc(7,110),floorShape:rim(1.5,4) },
};
export const trialChinese:Record<string,string>={};
export function trialKit(dungeon:string):AbilityDef[] {
  const t=trials[dungeon], id=guardianId(dungeon), r=keystones[dungeon];
  const impact=(shape:Shape,power:number)=>dmg(shape,power,t.school);
  function field([at,shape,delay,duration=0]:Footprint,power:number):ZoneEffect {
    return {type:'zone',at,shape,delay,duration,interval:1,visual:t.visual,onTick:[impact({kind:'target'},power)]};
  }
  function ability(key:string,name:Text,desc:Text,def:Partial<AbilityDef>&{effects:EffectDef[]}):AbilityDef {
    trialChinese[`ability:${key}.name`]=name[1];trialChinese[`ability:${key}.description`]=desc[1];
    return {id:key,name:name[0],description:desc[0],school:t.school,feel:'large',tracking:false,
      vfx:{cast:'ground_rune',release:'shockwave',anim:'cast_up'},castTime:1.5,cooldown:8,recovery:.55,
      range:28,targeting:'ground',telegraph:'auto',...def};
  }
  return [
    ability(routeSkillId(dungeon),r.attack,t.tip,{castTime:2.5,cooldown:12,interruptible:true,tags:['signature','aoe'],
      effects:t.attack.map(p=>field(p,p[3]?0.95:1.85))}),
    ability(trialMarkId(id),t.mark,['Shield the marked ally, then leave the second impact.','护住被点名队员，随后躲开落在原处的余波。'],{
      targeting:'enemy',telegraph:{kind:'target'},cooldown:9,range:45,castTime:2.1,tags:['ranged'],
      effects:[{...impact({kind:'target'},1.8),unavoidable:'marked'},field(['aim',t.markFloor,1.8],1.65)]}),
    ability(id+'.breaker',t.tank,['Heavy blow on the threat holder. Face it away and use mitigation.','重击当前仇恨目标。背对队友，提前开减伤。'],{
      targeting:'enemy',range:7,tracking:true,castTime:1.35,cooldown:5.2,tags:['melee','tankbuster'],
      effects:[impact(t.tankArc.kind==='circle'?{...t.tankArc,at:'aim'}:t.tankArc,3.1)],vfx:{cast:'weapon_glow',release:'slam',anim:'overhead'}}),
    ability(id+'.ground',t.floor,['Bait the floor warnings apart, then leave them clear.','分散引出地板预警，离开危险区域。'],{
      cooldown:10,tags:['aoe','ranged'],telegraph:'none',effects:[{type:'partyZones',scatter:0,zone:field(['aim',t.floorShape,1.5,3],.72)}]}),
  ];
}

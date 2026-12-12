import {volumeLayer,type VolumePrimitive} from '../core/hitVolume';
import type {Notify,SkillMontage} from './model';

export function emptyMontage(id:string,name:string):SkillMontage {
  return {version:2,id,length:1.2,defaults:{name,display:{name},description:'',range:5,targeting:'direction',cooldown:1},
    sections:[{id:'start',name:'起手',start:0,tag:'windup'}],slots:[{id:'body',name:'全身',slot:'full',segments:[]}],
    tracks:[{id:'battle',name:'战斗效果'},{id:'fx',name:'特效'}],notifies:[{class:'Commit',key:'commit',at:0,track:'battle'}]};
}
export function hitWindow(key:string,at:number,kind:VolumePrimitive):Notify {
  return {key,track:'battle',at,duration:.1,class:'HitWindow',
    volume:{anchor:'caster',follow:true,splitDamage:false,affects:'enemies',layers:[{...volumeLayer(kind),length:6}]},
    payload:[{key,effect:{type:'damage',amount:{base:10},canCrit:false,shape:{kind:'target'}}}]};
}
export function showcaseA(){
  const m=emptyMontage('showcase.string','三连击');
  m.sections[0].next=null;
  m.sections.push({id:'finish',name:'终结',start:.8,tag:'recovery'});
  for(const [i,kind] of (['cylinder','box','sector'] as const).entries()){
    m.notifies.push(hitWindow('hit'+(i+1),[.1,.5,.9][i],kind),
      {key:'cancel'+(i+1),class:'CancelWindow',track:'battle',params:{by:'link'},at:[.2,.6,1][i],duration:.1});
  }
  m.notifies.push({class:'Branch',key:'confirm',track:'battle',at:.7,
    branches:[{when:[{fn:'hit',args:['hit2']}],to:'finish'}]});
  return m;
}

export function showcaseB(){
  const m=emptyMontage('showcase.charge','蓄力重击');
  m.defaults.targeting='enemy';m.length=.6;
  m.sections=[{id:'charge',name:'蓄力',start:0,tag:'windup',loops:3,next:'charge'},
    {id:'strike',name:'重击',start:.4,tag:'recovery'}];
  m.variables=[{name:'passes',type:'number',initial:0}];
  m.notifies=[{...m.notifies[0],at:.4},
    {key:'walk',class:'MoveScale',at:0,duration:.2,track:'battle',params:{scale:.65}},
    {key:'slow',class:'MoveScale',at:.2,duration:.2,track:'battle',params:{scale:.25}}];
  m.triggers=[{id:'count',name:'累计蓄力',events:[{event:'entered',key:'charge'}],conditions:[],
    actions:[{action:'set',args:['passes',{fn:'add',args:[{var:'passes'},1]}]}]},
    {id:'release',name:'松开出招',events:[{event:'released',key:m.id}],conditions:[{fn:'sameText',args:[{fn:'section',args:[]},'charge']}],
      actions:[{action:'jump',args:['strike']}]},
    {id:'damage',name:'蓄力伤害',events:[{event:'commit'}],conditions:[],
      actions:[{action:'effects',args:[{fn:'target',args:[]},{var:'passes'}],effects:[{type:'damage',shape:{kind:'target'},amount:{base:10},canCrit:false}]}]}];
  return m;
}

export function showcaseC(){
  const m=emptyMontage('showcase.channel','加速引导');
  m.defaults.targeting='enemy';m.defaults.cooldown=8;m.length=2;
  m.sections=[{id:'open',name:'引导',start:0,tag:'channel'},{id:'fast',name:'加速',start:1,tag:'channel'}];
  m.notifies.push({key:'wave',class:'Pulse',track:'battle',at:0,duration:2,params:{interval:.5},
    payload:[{key:'tick',effect:{type:'damage',shape:{kind:'target'},amount:{base:8},canCrit:false}}]},
    {key:'interrupt',class:'Interruptible',track:'battle',at:0,duration:2});
  m.triggers=[{id:'speed',name:'脉冲加速',events:[{event:'entered',key:'fast'}],conditions:[],actions:[{action:'rate',args:['fast',2]}]},
    {id:'refund',name:'被打断退还冷却',events:[{event:'interrupted'}],conditions:[{fn:'lt',args:[{fn:'pulses',args:[]},3]}],
      actions:[{action:'refund',args:['',m.defaults.cooldown/2]}]}];
  return m;
}

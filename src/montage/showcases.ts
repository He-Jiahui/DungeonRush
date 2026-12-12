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

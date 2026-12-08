import type {GearEffect} from './effects';
import {dist} from './effects';
import {getStatus} from '../../core/registry';
import type {StatKey,StatMod} from '../../core/types';
import type {SpecialDef} from '../../data/gear/powers';
import {grants} from '../../data/gear/build';
const buff=(c:GearEffect,sec:number,mods:StatMod[])=>!!c.stat(c.e,sec,mods);
export function triggerSpecial(c:GearEffect,d:SpecialDef):boolean{
 const {w,e,t,r,event:v,f}=c,slug=d.id.split('.')[2],val=d.magnitude.base*f;
 const timed=d.effects.map(s=>({line:grants(s,f),sec:/, ([\d.]+) s\)/.exec(s)}));
 if(timed.every(x=>x.line.length&&x.sec)&&slug!=='raised-voices'){return buff(c,+timed[0].sec![1],timed.flatMap(x=>x.line));}
 switch(slug){
 case 'last-syllable':c.stat(e,4);break;
 case 'spent-coin':case 'on-the-house':case 'topped-glass':case 'open-door':c.stat(e,Infinity);break;
 case 'unfinished-business':c.stat(e,10);break;
 case 'low-water-mark':c.stat(e,5,[{stat:'damageTakenMult',mul:1-.20*f}]);break;
 case 'once-bitten':c.stat(e,4,[{stat:'damageTakenMult',mul:1-.15*f}]);break;
 case 'hourglass-pane':case 'thick-skull':c.stat(e,Infinity);break;
 case 'where-you-were':c.shield(e,e.stats.maxHp*.05*f,4);break;
 case 'spill-the-cup':if(!t||!v.overheal)return false;c.shield(t,Math.min(v.overheal*.35*f,t.stats.maxHp*.08),8);break;
 case 'glass-teeth':for(const t of c.around(4)){c.hit(t,c.power()*.45*f);c.cc(t,'slow',2);}break;
 case 'opening-courtesy':for(const a of c.near(10))c.shield(a,(a===e?.10:.03)*e.stats.maxHp*f,8);break;
 case 'final-bow':c.shield(e,e.stats.maxHp*.1*f,6);c.shield(c.low(20,e.pos,true),e.stats.maxHp*.1*f,6);break;
 case 'crowded-shield':c.shield(e,e.stats.maxHp*Math.min(.12,(d.magnitude.base/100)*(v.stacks??1))*f,5);break;
 case 'sugar-glass':c.heal(e,(v.amount??0)*.5*f);break;
 case 'closed-ranks':for(const a of c.near(8))c.dr(a,4,.05*f);break;
 case 'held-tongue':c.stat(t,5,[{stat:'damageTakenMult',mul:1+.08*f}]);break;
 case 'up-you-get':c.stat(t,6,[{stat:'damageTakenMult',mul:1-.15*f},{stat:'moveSpeed',mul:1+.3*f}]);break;
 case 'raised-voices':for(const a of c.near(12))c.stat(a,8,[{stat:'brisk',add:.06*f},{stat:'cadence',add:.06*f}]);break;
 case 'spare-coat':c.shield(t,.08*e.stats.maxHp*f,5);break;
 case 'door-left-ajar':c.zone(r.origin,3,3,[{type:'status',shape:{kind:'target'},status:d.id,duration:.6}],true,.5);break;
 case 'open-table':{const a=c.near(8).filter(a=>a!==e).sort((a,b)=>dist(a.pos,e.pos)-dist(b.pos,e.pos))[0];if(!a)return false;c.resource((v.amount??0)*.5*f,a);break;}
 case 'share-and-share':for(const a of c.near(12))c.resource(.05*a.stats.maxResource,a);break;
 case 'thread-through':case 'warm-bread':{const a=c.near(slug==='warm-bread'?10:20).filter(a=>a!==(slug==='warm-bread'?e:t)).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp||a.id-b.id)[0];c.heal(a,(v.amount??0)*val/100);break;}
 case 'fresh-linen':if(!t)return false;for(const a of c.near(5,t.pos))c.heal(a,.35*c.power('heal')*f);break;
 case 'clean-hands':c.heal(t,.45*(v.stacks??1)*c.power('heal')*f);break;
 case 'between-waves':for(const a of c.allies)c.hp(a,.06);break;
 case 'taken-breath':c.hp(e,d.magnitude.base/100);break;
 case 'kind-echo':case 'kept-warm':c.timed(t,slug==='kind-echo'?5:6,a=>c.heal(a,c.power('heal')*val/100*(1+(e.stats.bloom??0)),true));break;
 case 'steeping':{const s=t?.statuses.find(s=>s.id===v.status&&s.srcId===e.id);if(!s)return false;s.timeLeft+=1;break;}
 case 'last-spoonful':c.heal(t,(v.amount??0)*1.5*f,true);break;
 case 'second-flowering':c.hit(t,v.amount??0);break;
 case 'ember-kept':{if(!t)return false;const s=t.statuses.filter(s=>s.srcId===e.id&&getStatus(s.id).dot).sort((a,b)=>b.timeLeft-a.timeLeft)[0];const next=c.around(6,t.pos).filter(a=>a!==t).sort((a,b)=>dist(a.pos,t.pos)-dist(b.pos,t.pos))[0];if(!s||!next)return false;w.applyStatus(next,s.id,{srcId:e.id,duration:s.timeLeft*.6,stacks:s.stacks});break;}
 case 'paid-in-kind':c.timed(t,4,a=>c.hit(a,c.power()*.09*f,'physical',true));break;
 case 'running-tap':c.resource(3);break;case 'found-money':c.resource(18);break;
 case 'slow-clap':c.refund(e.loadout.ult!, .015*f);break;
 case 'good-habits':{const a=e.abilities.filter(a=>[e.loadout.a1,e.loadout.a2,e.loadout.a3,e.loadout.a4].includes(a.def.id)).sort((a,b)=>b.cooldownLeft-a.cooldownLeft)[0];if(a)c.refund(a.def.id,.04*f);break;}
 case 'following-wind':case 'skipping-rope':if(slug==='skipping-rope')c.refund(e.loadout.dodge!,.15*f);c.stat(e,slug==='following-wind'?2.5:2,[{stat:'moveSpeed',mul:1+val/100}]);break;
 case 'heel-dust':c.slowZone(r.origin);break;
 case 'next-door':for(const a of c.allies)c.stat(a,10,[{stat:'moveSpeed',mul:1+.2*f}]);break;
 case 'back-foot':{let id=e.loadout.basic;for(let i=0;i<5;i++){const next=e.abilities.find(a=>a.def.id===id)?.def.comboNext;if(!next)break;id=next;}if(id){e.comboNext=id;e.comboTimer=3;w.rt(e).chainRoot=e.loadout.basic??null;}break;}
 case 'first-name-basis':{if(!t)return false;const s=t.statuses.find(s=>getStatus(s.id).taunt&&s.srcId===e.id);if(s){s.timeLeft+=1;c.stat(t,s.timeLeft);}break;}
 case 'step-in':if(!t)return false;for(const a of c.around(6,t.pos))w.applyStatus(a,'st.taunted',{srcId:e.id,duration:3});break;
 case 'rude-word':if(t)w.applyStatus(t,'st.taunted',{srcId:e.id,duration:2});break;
 case 'quiet-exit':for(const a of c.enemies)if(a.threat[e.id])a.threat[e.id]*=1-.25*f;break;
 case 'change-of-scene':c.cleanse(e);c.stat(e,4,[{stat:'moveSpeed',mul:1+.3*f}]);break;
 case 'slipknot':case 'clean-heels':c.cleanse(e,99,s=>!!getStatus(s.id).slow||(slug==='slipknot'&&!!getStatus(s.id).root));if(slug==='clean-heels')c.stat(e,1);break;
 case 'dry-tinder':{const s=t?.statuses.find(s=>s.id===v.status&&s.srcId===e.id);if(s)s.timeLeft+=3;else return false;break;}
 case 'report':if(!t)return false;for(const a of c.around(3,t.pos))c.hit(a,c.power()*.30*f);break;
 case 'passed-flame':c.primer(t,v.primer??'');break;
 case 'carried-spark':{if(!t)return false;const s=t.statuses.find(s=>getStatus(s.id).primer);if(!s)return false;for(const a of c.around(5,t.pos).filter(a=>a!==t).slice(0,2))w.applyStatus(a,s.id,{srcId:e.id,duration:s.timeLeft});break;}
 case 'swallowed-word':if(!t||t.tier==='boss'||t.tier==='miniboss')return false;c.cc(t,'silence',t.tier==='elite'?.75:1.5);break;
 case 'wide-open':c.stat(t,4);break;
 default:return false;
 }return true;
}

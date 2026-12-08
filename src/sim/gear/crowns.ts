import type {EffectDef,Entity} from '../../core/types';
import {getStatus} from '../../core/registry';
import {GearEffect,dist} from './effects';
const target={kind:'target'} as const;
const dmg=(power:number,school:'fire'|'storm'|'physical'):EffectDef=>({type:'damage',shape:target,amount:{power},school,canCrit:false});
const heal=(power:number):EffectDef=>({type:'heal',shape:target,amount:{power},affects:'allies'});
const st=(status:string,duration?:number):EffectDef=>({type:'status',shape:target,status,duration});
export function crown(c:GearEffect):boolean{
 const {e,t,w,r,event:v,f}=c, heavy=v.ability===e.loadout.heavy, fin=v.kind==='onFinisher';
 switch(c.id){
 case 'tank.bulwark.set':if(!heavy||!t)return false;for(const a of c.near(8))c.dr(a,4,(e.custom.gearInterrupted===e.custom.gearCastSeq? 0.192:0.096)*f);break;
 case 'tank.breaker.set':if(!heavy)return false;c.stat(e,15,[{stat:'brisk',add:0.035*f}]);break;
 case 'tank.warcaller.set':for(const a of c.near(10))c.shield(a,e.stats.maxHp*0.01*f,5);c.resource(5);break;
 case 'paladin.bastion.set':{const s=w.getStatus(e,'st.pal.guard');if(!fin||!s||s.stacks<3)return false;for(const a of c.near(8))c.dr(a,4,0.2*f);s.timeLeft=s.duration;break;}
 case 'paladin.gavel.set':if(!heavy)return false;c.stat(e,15);break;
 case 'paladin.sanctum.set':if(!fin||!t||t.team!==e.team)return false;c.timed(t,5,a=>c.heal(a,c.power('heal')*0.144*f,true));break;
 case 'dps.gloamedge.set':if(!heavy)return false;c.stat(e,15,[{stat:'crit',add:0.075*f},{stat:'critBonus',add:0.075*f}]);break;
 case 'dps.stormtread.set':if(!heavy||r.gauge<4)return false;c.zone(e.pos,5,4,[dmg(0.09*f,'storm'),st('st.shocked')],false,.5);break;
 case 'dps.knifecaster.set':{const enemies=c.enemies.sort((a,b)=>dist(a.pos,e.pos)-dist(b.pos,e.pos)||a.id-b.id);if(!enemies.length)return false;for(let i=0;i<3;i++){const a=enemies[i%enemies.length];c.hit(a,c.power()*0.435*f);c.primer(a,'mark');}break;}
 case 'rogue.cutthroat.set':if(!heavy||v.amount!==100)return false;c.stat(e,5,[{stat:'brisk',add:0.4*f}]);c.refund(e.loadout.dodge!,.5);break;
 case 'rogue.venomcraft.set':{const s=t?.statuses.find(s=>s.id==='st.rog.venom'&&s.srcId===e.id);if(!t||!s)return false;const snap=w.rt(t).snaps.get(s.id)??0;for(const a of c.around(4,t.pos).filter(a=>a!==t)){c.hit(a,snap*s.stacks*Math.floor(s.timeLeft/(getStatus(s.id).dot?.interval??1))*0.45*f);w.applyStatus(a,s.id,{srcId:e.id,stacks:2});}break;}
 case 'rogue.smokehand.set':if(!t||!v.status||!(getStatus(v.status).stun||getStatus(v.status).silence))return false;c.stat(t,3);c.resource(10);break;
 case 'mage.starscribe.set':if(!heavy)return false;c.stat(e,10);break;
 case 'mage.emberquill.set':if(!heavy||r.gauge<5||!t)return false;c.timed(t,4,a=>c.hit(a,c.power('fire')*0.44*f,'fire',true));c.resource(10);break;
 case 'mage.hoarfrost.set':for(const a of c.around(4)){c.primer(a,'chill');c.cc(a,'root',1.5);}break;
 case 'healer.dawnmender.set':{const end=w.rt(e).dash?.to??e.pos;c.zone(end,3,4,[heal(0.261*f)],true);break;}
 case 'healer.sunlancer.set':
   if(v.ability!=='heal.sl.zenith'||!t)return false;
   c.stat(e,10);r.zenithFirstTarget=t.id;e.custom.gearZenithTargets=1;break;
 case 'healer.prismward.set':if(!t)return false;c.dr(t,6,.05*f);break;
 case 'priest.vigilkeeper.set':if(!fin||!t||t.team!==e.team)return false;c.heal(t,c.power('heal')*0.075*f);{const old=w.getStatus(t,'st.priest.tended');if(old)old.timeLeft+=2;else w.applyStatus(t,'st.priest.tended',{srcId:e.id,duration:3});}break;
 case 'priest.votary.set':{if(!heavy)return false;const a=c.allies.filter(a=>a.statuses.some(s=>s.id==='st.priest.vow'&&s.srcId===e.id)).sort((a,b)=>a.hp/a.stats.maxHp-b.hp/b.stats.maxHp)[0];if(!a)return false;c.shield(a,c.power('heal')*1.6*f,6);const vow=w.getStatus(a,'st.priest.vow')!;vow.timeLeft=Math.min(15,vow.timeLeft+4);break;}
 case 'priest.dirgecaller.set':if(!heavy||r.gauge<3)return false;c.stat(e,6,[{stat:'fester',add:0.28*f}]);w.applyStatus(e,'st.priest.verses',{srcId:e.id,stacks:1});break;
 case 'ashbinder.fiendleash.set':case 'galecarver.thunderhead.set':{if(!heavy||!t)return false;const fiend=c.id.startsWith('ash');const zones=w.zones.filter(z=>z.ownerId===e.id&&z.abilityId&&(fiend?/ash\.(gnawling|ult|fl\.(hound|swarm|warden))/:/gale\.(post|ult|th\.overcharge)/).test(z.abilityId));if(!zones.length){if(fiend)c.hit(t,c.power('fire')*1.4*f,'fire');else for(const victim of c.around(3,t.pos))c.hit(victim,c.power('storm')*2.1*f,'storm');}for(const z of zones){const victim=c.around(z.shape.radius??3,z.shape.pos)[0];if(victim)w.applyEffects(e,z.def.onTick,{target:victim,abilityId:c.id,origin:z.shape.pos,amountMult:f*(fiend?4:1)});if(fiend){const key='gearExt:'+z.id,n=Number(e.custom[key]??0);if(n<4){e.custom[key]=n+1;z.timeLeft++;}}}break;}
 case 'ashbinder.slowburn.set':{if(!heavy||!t||(w.getStatus(t,'st.ash.smoulder')?.stacks??0)<5)return false;c.hp(e,Math.min(.06,0.03*c.around(10).filter(a=>w.hasStatus(a,'st.ash.smoulder')).length));for(const a of c.around(5,t.pos))w.applyStatus(a,'st.ash.smoulder',{srcId:e.id});break;}
 case 'ashbinder.kilnburst.set':if(!heavy||!t)return false;c.zone(t.pos,3,4,[dmg(0.31*f,'fire'),st('st.ignited')],false,.5);c.resource(15);break;
 case 'snarewright.gripline.set':c.zone(r.origin,2,10,[dmg(1.12*f,'physical'),st('st.gear.root',1.5),st('st.marked')],false,.5,true);break;
 case 'snarewright.farshot.set':{if(!heavy||r.gauge<3||!t)return false;const dx=t.pos.x-e.pos.x,dz=t.pos.z-e.pos.z,len=Math.hypot(dx,dz)||1;
 const other=c.enemies.filter(a=>a!==t&&(a.pos.x-t.pos.x)*dx+(a.pos.z-t.pos.z)*dz>0&&Math.abs((a.pos.x-t.pos.x)*dz-(a.pos.z-t.pos.z)*dx)/len<=a.radius+1).sort((a,b)=>dist(a.pos,t.pos)-dist(b.pos,t.pos))[0];c.hit(other,(v.amount??0)*1.19*f);c.resource(12);break;}
 case 'snarewright.wayfarer.set':if(!heavy)return false;c.refund(e.loadout.dodge!,.5);c.stat(e,2,[{stat:'moveSpeed',mul:1+.20*f}]);break;
 case 'galecarver.rainpost.set':c.zone(e.pos,4,3,[heal(0.2175*f),st(c.id,.6)],true);break;
 case 'galecarver.groundwire.set':if(!heavy)return false;for(const a of c.near(8))c.stat(a,4,[{stat:'brisk',add:.04*f}]);break;
 default:return false;
 }return true;
}

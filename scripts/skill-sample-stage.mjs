export const samples = [
  ['combo','tank',2.3,3], ['heavy','tank',2.3,2], ['miss','tank',10,2],
  ['projectile','mage',6,2], ['support','healer',4,3], ['channel','tank',4,5.7],
  ['interrupt','tank',4,5.7], ['floor','tank',5,6],
];

export async function stageSample(h,sample,quality) {
  const [kind,cls,distance]=sample;
  const enemy=kind==='floor'?'boss.vharn':'mob.ember.crusher';
  const ids=h.gallery({classes:kind==='support'?[cls,'tank']:[cls],enemies:[enemy],enemyDist:distance,
    dungeonId:'dg.emberfall',seed:242,quality,depth:1});
  const w=h.session.world, p=h.session.player, mob=w.getEntity(ids[enemy]);
  for(const unit of w.hostiles()) if(unit.id!==mob.id) w.despawn(unit.id);
  const bossCast=['floor','channel','interrupt'].includes(kind);
  if(kind==='channel'||kind==='interrupt'){
    const donor=w.spawnEnemy(enemy,mob.pos,{abilities:['mech.006']});
    mob.abilities.push(donor.abilities.find(a=>a.def.id==='mech.006'));
    w.despawn(donor.id);
  }
  const target=bossCast?p:kind==='support'?w.getEntity(ids.tank):mob;
  if(kind==='support')target.hp*=.45;
  await h.sceneryReady();
  h.camera(p.yaw,.39,7);
  const actions = kind==='combo'?[[.1,'tank.bash1'],[.58,'tank.bash1'],[1.1,'tank.bash1']]
    :kind==='support'?[[.1,'heal.mend'],[1.2,'heal.ward']]
    :[[.1,kind==='projectile'?'mage.bolt1':kind==='floor'?'boss.vharn.slagfall':bossCast?'mech.006':'tank.slam']];
  function fire(id) {
    const used=h.fire(bossCast?mob.id:p.id,id,{targetId:target.id,seconds:0});
    h.frozen=false;
    return used;
  }
  return {w,p,mob,target,actions,fire};
}

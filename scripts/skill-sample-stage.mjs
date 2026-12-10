export const samples = [
  ['combo','tank',2.3,3], ['heavy','tank',2.3,2], ['miss','tank',10,2],
  ['projectile','mage',6,2], ['support','healer',4,3], ['channel','tank',4,5.7],
  ['interrupt','tank',4,5.7], ['floor','tank',5,6],
];

/** Use identical dungeon-space framing for recordings from either camera controller. */
export function fixSampleCamera(h,player) {
  const view=h.view,rig=view.rig,source=view.referenceScene;
  const yaw=player.yaw,sin=Math.sin(yaw),cos=Math.cos(yaw);
  const floor=view.dungeon.ground(player.pos.x,player.pos.z);
  const eye=rig.camera.position.clone().set(player.pos.x-4.5*sin-.45*cos,floor+3.35,player.pos.z-4.5*cos+.45*sin);
  const target=eye.clone().set(player.pos.x+1.8*sin,floor+1.05,player.pos.z+1.8*cos);
  const zero=eye.clone().set(0,0,0);
  function place(camera,offset){
    camera.position.copy(eye).add(offset);
    camera.up.set(0,1,0);
    camera.lookAt(target.x+offset.x,target.y+offset.y,target.z+offset.z);
    camera.fov=62;camera.zoom=1;camera.filmOffset=0;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld(true);
  }
  function placeWorld(){
    place(rig.camera,zero);
    rig.finalPos.copy(eye);
    if(source)place(source.gfx.camera,source.offset);
  }
  // Keep input, movement and contact settlement on the normal simulation path.
  // Limit the fixed lens to this recording page, including fullscreen post passes.
  const draw=view.draw.bind(view);
  view.draw=(...args)=>{placeWorld();return draw(...args);};
  if(source)source.camera.applyImpact=()=>{};
  placeWorld();
  return {eye:eye.toArray(),target:target.toArray(),fov:62};
}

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
  await Promise.all([h.sceneryReady(),h.view.entryReady?.()]);
  h.camera(p.yaw,.39,7);
  if(kind==='floor'){
    // Character and roster setup consume a different number of rolls across builds.
    // Start the boss's authored scatter from the same state in both sample arenas.
    const {makeRng}=await import('/game.js');
    Object.assign(w.rng,makeRng(242));
  }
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

/** Drive the recording and interactive demo from the same simulation clock. */
export function samplePlayback(stage, sample, start = stage.w.time) {
  let nextAction = 0;
  let interrupted = false;
  return () => {
    const elapsed = stage.w.time - start;
    if (elapsed >= sample[3]) return true;
    const action = stage.actions[nextAction];
    if (action && elapsed >= action[0]) {
      if (!stage.fire(action[1])) throw new Error(`无法施放 ${action[1]}`);
      nextAction++;
    }
    if (sample[0] === 'interrupt' && !interrupted && stage.w.time - start >= 3.2) {
      if (!stage.w.interrupt(stage.mob, {byId:stage.p.id})) throw new Error('引导打断失败');
      interrupted = true;
    }
    return false;
  };
}

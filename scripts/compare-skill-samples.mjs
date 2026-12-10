import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';
import { samples } from './skill-sample-stage.mjs';

const args=process.argv.slice(2);
const root=args.find(a=>!a.startsWith('--')) || '.cache/quality/timeline-samples';
const review=args.includes('--review');
const names={combo:'普攻三连',heavy:'重击命中',miss:'重击打空',projectile:'投射物',support:'有效治疗加盾',
  channel:'完整引导',interrupt:'一跳后打断',floor:'Boss 落地与灼烧'};
const report=['# 技能演出前后对照','','种子 242，960 × 540，30 fps。两版共用练习场、镜位和输入时刻。录像含游戏音效。','',
  '| 场景 | 画质 | 帧数（基线 / 当前） | 基线 | 当前 | 结算记录 |','|---|---|---:|---|---|---|'];
const outcomes=[];
function gameplay(events){
  return events.filter(e=>!['shieldChange','cleansed','abilityPulse'].includes(e.type)).map(e=>{
    const {castId,simTick,simTime,pulseIndex,incomingYaw,primary,contact,field,reason,videoFrame,zoneShape,...original}=e;
    // The updated collision event locates first tangency rather than the end of the flight substep.
    if(e.type==='projectileHit'||e.type==='projectileSpawn')delete original.pos;
    return original;
  });
}
function settlement(kind,data){
  const events=data.events;
  const hits=events.filter(e=>e.type==='damage' && (e.amount>0 || e.absorbed>0));
  for(const e of events)assert.ok(Number.isInteger(e.videoFrame) && e.videoFrame>=0 && e.videoFrame<data.frames);
  switch(kind){
    case 'combo':
      assert.deepEqual(hits.map(e=>e.abilityId),['tank.bash1','tank.bash2','tank.bash3']);
      break;
    case 'heavy': assert.deepEqual(hits.map(e=>e.abilityId),['tank.slam']);break;
    case 'miss':
      assert.ok(events.some(e=>e.type==='abilityRelease' && e.abilityId==='tank.slam'));
      assert.equal(hits.length,0);
      return '打空';
    case 'projectile': {
      const contact=events.find(e=>e.type==='projectileHit' && e.targetId!=null);
      assert.ok(contact && hits.some(e=>e.targetId===contact.targetId && e.videoFrame===contact.videoFrame));
      break;
    }
    case 'support': {
      const heal=events.find(e=>e.type==='heal' && e.abilityId==='heal.mend' && e.amount>0);
      const ward=events.find(e=>e.type==='abilityRelease' && e.abilityId==='heal.ward');
      assert.ok(heal && ward && ward.videoFrame>heal.videoFrame);
      if(data.referenceDraws)assert.ok(events.some(e=>e.type==='shieldChange' && e.phase==='gain' && e.abilityId==='heal.ward' && e.amount>0));
      return `回血 ${heal.amount}（帧 ${heal.videoFrame}），施盾（帧 ${ward.videoFrame}）`;
    }
    case 'channel':case 'interrupt': {
      assert.deepEqual(hits.map(e=>e.abilityId),Array(kind==='channel'?3:1).fill('mech.006'));
      if(kind==='interrupt')assert.ok(events.some(e=>e.type==='interrupted' && e.videoFrame>hits[0].videoFrame));
      break;
    }
    case 'floor':
      assert.ok(events.some(e=>e.type==='zoneArmed') && hits.length>=2 && hits.at(-1).videoFrame>hits[0].videoFrame);
      return `落地 ${hits[0].amount}（帧 ${hits[0].videoFrame}），共 ${hits.length} 次伤害结算`;
  }
  return hits.map(e=>`${e.amount}（帧 ${e.videoFrame}）`).join('、');
}
for(const [kind] of samples)for(const q of ['high','low']){
  const name=`${kind}-${q}`;
  async function load(side) {
    const file=join(root,side,name);
    const data=JSON.parse(await readFile(file+'.json','utf8'));
    assert.deepEqual(data.errors,[]);
    assert.ok(data.frames>30 && data.fps===30 && data.peak>.001,name+' missing decoded frame or audio proof');
    const video=await readFile(file+'.webm');
    assert.ok(video.length>1000 && video.includes(Buffer.from('V_VP8')) && video.includes(Buffer.from('A_OPUS')));
    return data;
  }
  const [before,after]=await Promise.all([load('before'),load('current')]);
  assert.deepEqual(before.camera,after.camera);
  assert.equal(before.adapter,after.adapter);
  if(review){
    assert.ok(before.captureView && after.captureView,name+' missing fixed lens');
    assert.deepEqual(before.captureView,after.captureView,name+' different lens');
    assert.equal(before.seed,after.seed);
    if(kind==='floor'){
      const shapes=d=>d.events.filter(e=>e.type==='zoneSpawn').map(e=>e.zoneShape);
      assert.ok(shapes(before).length && shapes(before).every(Boolean),name+' missing scatter');
      assert.deepEqual(shapes(before),shapes(after),name+' different floor placement');
    }
    outcomes.push(`| ${names[kind]} | ${q} | ${settlement(kind,before)} | ${settlement(kind,after)} | ${isDeepStrictEqual(gameplay(before.events),gameplay(after.events))?'一致':'有差异'} |`);
  }else{
    assert.equal(before.frames,after.frames);
    assert.deepEqual(gameplay(before.events),gameplay(after.events),name);
  }
  if(kind==='channel'||kind==='interrupt'){
    const ticks=after.events.filter(e=>e.type==='abilityPulse');
    const damage=after.events.filter(e=>e.type==='damage' && e.abilityId==='mech.006');
    assert.equal(ticks.length,kind==='channel'?3:1);
    assert.deepEqual(ticks.map(e=>[e.t,e.castId]),damage.map(e=>[e.t,e.castId]));
  }
  report.push(`| ${names[kind]} | ${q} | ${before.frames} / ${after.frames} | [播放](before/${name}.webm) | [播放](current/${name}.webm) | [基线](before/${name}.json) · [当前](current/${name}.json) |`);
}
if(review)report.push('','## 结算帧','','帧号从 0 起算。最后一列比较去除演出元数据后的事件，保留模拟时刻、实体编号和数值。','',
  '| 场景 | 画质 | 基线 | 当前 | 事件比较 |','|---|---|---|---|---|',...outcomes);
await writeFile(join(root,'README.md'),report.join('\n')+'\n');
console.log(review?'16 fixed-camera pairs with both settlement traces':'16 matching pairs of decoded recordings');

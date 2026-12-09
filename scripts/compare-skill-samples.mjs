import assert from 'node:assert/strict';
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { samples } from './skill-sample-stage.mjs';

const root=process.argv[2] || '.cache/quality/timeline-samples';
const names={combo:'普攻三连',heavy:'重击命中',miss:'重击打空',projectile:'投射物',support:'有效治疗加盾',
  channel:'完整引导',interrupt:'一跳后打断',floor:'Boss 落地与灼烧'};
const report=['# 技能演出前后对照','','种子 242，960 × 540，30 fps。两版共用练习场、镜位和输入时刻。录像含游戏音效。','',
  '| 场景 | 画质 | 帧数 | 基线 | 改造后 | 结算记录 |','|---|---|---:|---|---|---|'];
function gameplay(events){
  return events.filter(e=>!['shieldChange','cleansed','abilityPulse'].includes(e.type)).map(e=>{
    const {castId,simTick,simTime,pulseIndex,incomingYaw,primary,contact,field,reason,...original}=e;
    // The updated collision event locates first tangency rather than the end of the flight substep.
    if(e.type==='projectileHit'||e.type==='projectileSpawn')delete original.pos;
    return original;
  });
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
  assert.equal(before.frames,after.frames);
  assert.deepEqual(gameplay(before.events),gameplay(after.events),name);
  if(kind==='channel'||kind==='interrupt'){
    const ticks=after.events.filter(e=>e.type==='abilityPulse');
    const damage=after.events.filter(e=>e.type==='damage' && e.abilityId==='mech.006');
    assert.equal(ticks.length,kind==='channel'?3:1);
    assert.deepEqual(ticks.map(e=>[e.t,e.castId]),damage.map(e=>[e.t,e.castId]));
  }
  report.push(`| ${names[kind]} | ${q} | ${after.frames} | [播放](before/${name}.webm) | [播放](current/${name}.webm) | [事件](current/${name}.json) |`);
}
await writeFile(join(root,'README.md'),report.join('\n')+'\n');
console.log('16 matching pairs of decoded recordings');

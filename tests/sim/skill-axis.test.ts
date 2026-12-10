import test from 'node:test';
import assert from 'node:assert/strict';
import {axes,applyAxis,type SkillAxis} from '../../src/timeline/axis';
import {arena,member,dummy,run,resetContent,ability,ofType} from '../sim/helpers';

test('every shipped axis preserves resolved timings and payload order before authoring',async()=>{
  const original=new Map(axes);axes.clear();
  const {installContent}=await import('../../src/content');installContent();
  const {allAbilities}=await import('../../src/core/registry');
  const {roomCasts}=await import('../../src/run/beats/casts');
  const defs=[...allAbilities(),...roomCasts];assert.equal(defs.length,original.size);
  for(const d of defs){const axis=original.get(d.id)!;assert.ok(axis,d.id);
    const compiled=applyAxis(d,axis);
    for(const k of ['castTime','recovery','channel','motion','effects','channelEffects'] as const){
      assert.deepEqual(JSON.parse(JSON.stringify(compiled[k]??null)),JSON.parse(JSON.stringify(d[k]??null)),`${d.id} ${k}`);
    }
  }
  for(const [id,a] of original)axes.set(id,a);
});

test('a second strike only lands once and cancels with its cast',()=>{
  resetContent();
  const root=ability('test.axis',{castTime:.1,recovery:.5,targeting:'direction',range:3,effects:[]});
  const hit={type:'damage',amount:{base:5},shape:{kind:'cone',range:3,arcDeg:90},canCrit:false} as const;
  const axis:SkillAxis={version:1,id:root.id,windup:.1,recovery:.5,visual:{},source:null,clips:[],events:[
    {key:'one',at:0,phase:'release',effect:hit},{key:'two',at:.2,phase:'release',effect:{...hit}}]};
  for(const mode of ['hit','miss','cancel']){
    const {world,events}=arena();const a=member(world,'tank',[applyAxis(root,axis)],8,8);
    a.abilities[0].def=applyAxis(root,axis);
    dummy(world,8,mode==='miss'?16:10);
    assert.ok(world.tryUseAbility(a,root.id,{yaw:0}));run(world,.15);
    if(mode==='cancel')world.endAction(a);run(world,.65);
    assert.deepEqual(ofType(events,'damage').filter(e=>e.abilityId===root.id).map(e=>e.timelineKey),mode==='hit'?['one','two']:mode==='cancel'?['one']:[]);
  }
});

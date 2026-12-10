import test from 'node:test';
import assert from 'node:assert/strict';
import { renderMsg } from '../../src/i18n/messages';
import { BLUEPRINTS } from '../../src/run/dungeons';
import { installContent } from '../../src/content';
import { setLocale } from '../../src/i18n';
test('wire descriptors render the original English independently of the client language', () => {
  installContent(); setLocale('en'); const dg = BLUEPRINTS[0], room = dg.rooms[1];
  const ref = {content:'room' as const,id:dg.info.id+'/'+room.id};
  for (const n of [1,2]) assert.equal(renderMsg({key:'objective.clearPacks',params:{room:ref,n}}),`Clear ${room.name} (${n} ${n===1?'pack':'packs'} left)`);
  assert.equal(renderMsg({key:'announce.wayOpen',params:{room:ref}}),`The way into ${room.name} is open`);
  assert.equal(renderMsg({key:'announce.lastLight'}),'Last Light!'); setLocale('en-XA');
  const msg = {key:'objective.defeat',params:{boss:{content:'boss',id:'boss.dross'}}} as const;
  assert.equal(renderMsg(msg,'en'),'Defeat Kiln-Warden Dross'); assert.match(renderMsg(msg),/⟦/); setLocale('en');
});

test('every director objective, warning and allocation reason preserves the original sentence',()=>{
  const room={content:'room',id:BLUEPRINTS[0].info.id+'/'+BLUEPRINTS[0].rooms[1].id} as const;
  const name=BLUEPRINTS[0].rooms[1].name;
  const cases:[import('../../src/i18n/types').Msg,string][]=[
    [{key:'objective.regroup'},'Regroup at the checkpoint'],[{key:'objective.cleared'},'The dungeon is cleared'],
    [{key:'objective.abandoned'},'Run abandoned'],[{key:'objective.broken'},'The seal has broken'],
    [{key:'objective.enter',params:{room}},`Enter ${name}`],[{key:'objective.hold',params:{room,wave:2,of:3}},`Hold ${name} (wave 2/3)`],
    [{key:'objective.advance',params:{room}},`Advance to ${name}`],
    [{key:'objective.thin',params:{have:5,required:8}},'Thin the stragglers: forces 5/8'],
    [{key:'objective.slay',params:{have:5,required:8}},'Slay more foes: forces 5/8'],
    [{key:'announce.depthsOpen'},'The way into the depths is open'],[{key:'announce.hold',params:{room}},`The doors grind shut. Hold ${name}!`],
    [{key:'announce.sealHolds',params:{need:3,have:5,required:8}},'The seal holds: 3 more enemy forces needed (5/8)'],
    [{key:'announce.finalWave'},'Final wave!'],[{key:'announce.wave',params:{wave:2,of:3}},'Wave 2 of 3'],
    [{key:'talents.reason.unknown'},'Unknown talent.'],[{key:'talents.reason.max',params:{talent:'Guard'}},'Guard is already at max rank.'],
    [{key:'talents.reason.noPoints'},'No talent points left. You earn one per level.'],
    [{key:'talents.reason.requires',params:{talent:'Guard'}},'Requires Guard.'],
    [{key:'talents.reason.needBranch',params:{n:1,branch:'Endure'}},'Spend 1 more point in Endure to unlock.'],
    [{key:'talents.reason.needBranch',params:{n:2,branch:'Endure'}},'Spend 2 more points in Endure to unlock.'],
  ];
  for(const [msg,expected] of cases) assert.equal(renderMsg(msg,'en'),expected);
});

import assert from 'node:assert/strict';
import test from 'node:test';
import { getAbility } from '../../src/core/registry';
import { ContactHold } from '../../src/game/feel';
import { rulesFingerprint } from '../../src/net/contentHash';
import { applyAxis, axes, feedbackFor, type HitFeedback } from '../../src/timeline/axis';
import { validateAxis } from '../../src/timeline/validate';

const mix: HitFeedback = { holdMs: 45, shake: .5, sound: 'metal', number: 'bold' };
const hit = {abilityId:'tank.slam',timelineKey:'release-2'};

test('a contact mix follows the event key across editor drafts and never replaces the rules hash', () => {
  const saved = axes.get(hit.abilityId)!;
  const hash = rulesFingerprint();
  const draft = structuredClone(saved);
  const key = draft.events.find(k=>k.key===hit.timelineKey)!;
  key.feedback = mix;
  try {
    axes.set(draft.id, draft);
    validateAxis(JSON.parse(JSON.stringify(draft)));
    assert.deepEqual(feedbackFor(hit), mix);
    assert.equal(feedbackFor({...hit,timelineKey:'other'}), undefined);
    assert.equal(feedbackFor({abilityId:draft.id}), undefined);
    assert.equal(rulesFingerprint(),hash);
    key.at = .1;
    assert.notEqual(rulesFingerprint(),hash);
    const timed = applyAxis(getAbility(draft.id),draft).timedEffects!.find(k=>k.key===key.key)!;
    assert.equal(timed.at,.1);
    assert.equal(timed.effect,key.effect);
    assert.ok(!('feedback' in timed));
    assert.deepEqual(key.feedback,mix);
    const reset = structuredClone(draft);
    delete reset.events.find(k=>k.key===key.key)!.feedback;
    axes.set(draft.id,reset);
    assert.equal(feedbackFor(hit),undefined);
    axes.set(draft.id,draft);
    assert.deepEqual(feedbackFor(hit),mix);
  } finally {
    axes.set(saved.id,saved);
  }
});

test('feedback mix rejects invalid numbers and unsupported styles and materials', () => {
  const axis = structuredClone(axes.get(hit.abilityId)!);
  const key = axis.events.find(k=>k.key===hit.timelineKey)!;
  for (const feedback of [{shake:-.1},{shake:1.26},{holdMs:91},{holdMs:NaN},{number:'huge'},{sound:'bad'}]) {
    key.feedback = feedback as HitFeedback;
    assert.throws(()=>validateAxis(axis));
  }
  key.feedback = {shake:0, holdMs:0, sound:'off', number:'quiet'};
  validateAxis(axis);
});

test('authored duration cannot restart the hold on a field, secondary victim or suppressed contact', () => {
  const hold = new ContactHold();
  const direct = {srcId:1,targetId:2,crit:false,killed:false,feel:'medium',amount:10} as const;
  hold.hit(direct,1,true,0);
  for (const patch of [{pulseIndex:0},{dot:true},{primary:false},{amount:0}])
    hold.hit({...direct,...patch},1,true,80);
  assert.equal(hold.remaining,0);
  hold.hit(direct,1,true,mix.holdMs);
  hold.hit(direct,1,true,90);
  assert.equal(hold.remaining,.045);
  hold.clear();
  hold.hit(direct,1,false,500);
  assert.equal(hold.remaining,.09);
});

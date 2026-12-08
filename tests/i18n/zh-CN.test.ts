import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, resolveLocale } from '../../src/i18n/detect';
import { missing, renderMsg, renderTemplate } from '../../src/i18n';

test('Automatic selects the shipped Simplified Chinese preview but not Traditional Chinese', () => {
  assert.equal(LOCALES.find(l=>l.id==='zh-CN')?.status, 'preview');
  for (const tag of ['zh','zh-CN','zh-SG','zh-Hans','zh-Hans-CN','zh-Hans-MY','ZH-hans-sg-u-nu-latn']) {
    assert.equal(resolveLocale(null,[tag,'en-US']), 'zh-CN', tag);
  }
  for (const tag of ['zh-TW','zh-HK','zh-MO','zh-Hant','zh-Hant-CN','zh-Hans-TW','zh-Latn']) {
    assert.equal(resolveLocale(null,[tag,'en-US']), 'en', tag);
  }
});

test('Chinese count phrases render exactly and descriptors use translated content', () => {
  for (const n of [0,1,2]) {
    assert.equal(renderTemplate('fmt.charges',{n},'zh-CN'), `${n}次充能`);
    assert.equal(renderTemplate('objective.clearPacks',{n,room:'冷却场'},'zh-CN'), `肃清冷却场（剩余${n}群敌人）`);
  }
  assert.equal(renderMsg({key:'hud.hasFallen',params:{name:{content:'companion',id:'tank'}}},'zh-CN'), '奥林倒下了');
  assert.equal(missing.size,0);
});

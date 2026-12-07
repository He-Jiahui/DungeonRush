import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, resolveLocale } from '../../src/i18n/detect';
import { missing, renderMsg, renderTemplate } from '../../src/i18n';

test('the shipped preview requires explicit selection regardless of browser script or region', () => {
  assert.equal(LOCALES.find(l=>l.id==='zh-CN')?.status, 'preview');
  for (const tag of ['zh','zh-CN','zh-SG','zh-Hans','zh-Hans-CN','zh-TW','zh-HK','zh-MO','zh-Hant-TW']) {
    assert.equal(resolveLocale(null,[tag,'en-US']), 'en', tag);
    assert.equal(resolveLocale('zh-CN',[tag]), 'zh-CN', tag);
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

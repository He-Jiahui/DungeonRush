import test from 'node:test';
import assert from 'node:assert/strict';
import { en } from '../../src/i18n/locales/en';
import { catalogs, t, setLocale, getLocale, setStrict, missing, renderTemplate } from '../../src/i18n';
import { resolveLocale, LOCALE_KEY } from '../../src/i18n/detect';
import { createMemoryStore, setStore } from '../../src/meta/storage';
import { plural, pseudo } from '../../src/i18n/pseudo';

test('catalog placeholders, plural branches, and pseudo text preserve the format contract', () => {
  setLocale('en');
  for (const [key,value] of Object.entries(en)) {
    const params: Record<string,string|number> = {n:2};
    const template=typeof value==='string'?value:value.other;
    for(const match of template.matchAll(/\{(\w+)\}/g)) if(match[1]!=='n') params[match[1]]='17';
    const rendered=renderTemplate(key as keyof typeof en,params,'en-XA');
    assert.match(rendered,/^⟦.*⟧$/su); assert.doesNotMatch(rendered,/undefined|[{}]/);
    const branches = typeof value === 'string' ? [value] : Object.values(value);
    for (const text of branches) {
      const names = (s: string) => s.match(/\{[a-z][a-zA-Z0-9]*\}/g)?.sort() ?? [];
      assert.doesNotMatch(text.replace(/\{[a-z][a-zA-Z0-9]*\}/g, ''), /[{}]/);
      assert.deepEqual(names(text), names(branches[0]));
      assert.deepEqual(names(pseudo(text)), names(text));
      assert.match(pseudo(text), /^⟦.*⟧$/su);
      assert.deepEqual(pseudo(text).match(/\d+/g), text.match(/\d+/g));
    }
    if (typeof value !== 'string') assert.ok('other' in value && branches.every(s => s.includes('{n}')));
  }
  assert.deepEqual([0,1,2].map(n => plural('en', n)), ['other','one','other']);
  assert.deepEqual([0,1,2].map(n => plural('zh-CN', n)), ['other','other','other']);
  assert.equal(t('fmt.charges', {n: 2}), '2 charges');
});
test('locale resolution honors stored choices, browser order and available catalogs', () => {
  assert.equal(resolveLocale('en', ['zh-CN']), 'en');
  assert.equal(resolveLocale('zh-CN', ['zh-TW']), 'zh-CN');
  assert.equal(resolveLocale('removed', ['bad_tag','fr','zh-SG']), 'zh-CN');
  assert.equal(resolveLocale(null, ['en-US','zh-Hans']), 'en');
  assert.equal(resolveLocale(null, ['zh-Hant','zh-CN']), 'en');
  assert.equal(resolveLocale(null, ['zh-CN'], [{id:'en',status:'complete'}]), 'en');
  assert.equal(resolveLocale(null, []), 'en');
  const store = createMemoryStore(); setStore(store); setLocale('en-XA');
  assert.equal(store.get(LOCALE_KEY), getLocale()); assert.equal(resolveLocale(store.get(LOCALE_KEY), []), 'en-XA');
  setLocale('auto'); assert.equal(store.get(LOCALE_KEY), null);
});
test('fallback is visible to diagnostics; unknown keys throw in strict mode', () => {
  setStrict(true); assert.throws(() => t('bad.key' as never)); setStrict(false);
  const shipped = catalogs['zh-CN'];
  try {
    // Simulate a partial preview without making a shipped translation artificially pending.
    catalogs['zh-CN'] = {ui:{}, content:{}};
    assert.equal(renderTemplate('fmt.charges', {n:1}, 'zh-CN'), '1 charge');
    assert.ok(missing.has('fmt.charges'));
  } finally { catalogs['zh-CN']=shipped; setLocale('en'); }
});

// These are compile-time assertions; typecheck reports an unused directive if the API ever accepts them.
function checkTypedPlaceholders() {
  // @ts-expect-error A count is required.
  t('fmt.charges');
  // @ts-expect-error The count must be numeric.
  t('fmt.charges',{n:'two'});
  // @ts-expect-error Unknown placeholder name.
  t('fmt.unit.seconds',{seconds:3});
}

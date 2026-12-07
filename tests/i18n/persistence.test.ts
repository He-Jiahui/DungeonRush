import test from 'node:test';
import assert from 'node:assert/strict';
import { getLocale, initLocale, setLocale } from '../../src/i18n';
import { createMemoryStore, setStore } from '../../src/meta/storage';
import { resetProfile } from '../../src/meta/profile';
import { LOCALE_KEY } from '../../src/i18n/detect';
test('language survives progress reset; diagnostic URL override does not replace the stored choice',()=>{
  const store=createMemoryStore();setStore(store);setLocale('en-XA');resetProfile();assert.equal(store.get(LOCALE_KEY),'en-XA');
  setLocale('en');initLocale('?locale=en-XA');assert.equal(getLocale(),'en-XA');assert.equal(store.get(LOCALE_KEY),'en');
  initLocale('');assert.equal(getLocale(),'en');setLocale('auto');assert.equal(store.get(LOCALE_KEY),null);
});

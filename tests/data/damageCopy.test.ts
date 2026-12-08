import test from 'node:test';
import assert from 'node:assert/strict';
import { installContent } from '../../src/content';
import { tc } from '../../src/i18n';
import { renderRef } from '../../src/i18n/messages';
installContent();
test('tooltips that quote a status damage multiplier retain its tag in both locales', () => {
  const abilities = ['dps.ult','rog.smoke','e.cantor.canticle','boss.dross.heart','boss.vharn.pyre','boss.bellwarden.knell','boss.eclipsed.litany'];
  for (const id of [...abilities, 'dps.t.veil']) {
    const kind = id === 'dps.t.veil' ? 'talent' : 'ability';
    assert.match(tc(kind,id,'description'), /\[×\]/, id);
    assert.match(renderRef({content:kind,id,field:'description'},'zh-CN'), /\[×\]/, id);
  }
});

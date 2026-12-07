import assert from 'node:assert/strict';
import test from 'node:test';
import { readdirSync, readFileSync } from 'node:fs';
import ts from 'typescript';

test('the tally core has no rendering, network, server or DOM dependency', () => {
  for (const file of readdirSync('src/tally').filter((f) => f.endsWith('.ts'))) {
    const ast = ts.createSourceFile(file, readFileSync('src/tally/' + file, 'utf8'), ts.ScriptTarget.Latest, true);
    function visit(n: ts.Node) {
      if (ts.isImportDeclaration(n) && ts.isStringLiteral(n.moduleSpecifier)) {
        assert.doesNotMatch(n.moduleSpecifier.text, /(?:^|\/)(?:three|ui|view|net|server|i18n)(?:\/|$)/, file);
      }
      if (ts.isIdentifier(n))
        assert.ok(!['document', 'window', 'HTMLElement', 'WebSocket'].includes(n.text), `${file}: ${n.text}`);
      ts.forEachChild(n, visit);
    }
    visit(ast);
  }
});

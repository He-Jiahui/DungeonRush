import { en } from '../../src/i18n/locales/en';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import ts from 'typescript';
const allow = new Set(['Dungeon','Rush','I','II','III','IV']); // Latin brand and tier numerals
// Follow copy through branches and interpolations, without mistaking an internal id passed to a lookup for copy.
test('UI positions use catalog messages; sim emits descriptors and never imports a renderer', () => {
  const problems:string[]=[];
  for (const file of [...['src/ui','src/tally'].flatMap(dir=>fs.readdirSync(dir,{recursive:true}).map(String).filter(f=>f.endsWith('.ts')).map(f=>dir+'/'+f)), 'src/view/fx.ts','src/run/director.ts','src/run/solo.ts','src/bosses/brain.ts','src/meta/progression.ts']) {
    const ast = ts.createSourceFile(file,fs.readFileSync(file,'utf8'),ts.ScriptTarget.Latest,true);
    const report=(n:ts.Node)=>problems.push(`${file}:${ast.getLineAndCharacterOfPosition(n.getStart()).line+1}: ${n.getText().slice(0,80)}`);
    function copy(n:ts.Node):void {
      if (ts.isStringLiteralLike(n) && /[a-z]/i.test(n.text) && !allow.has(n.text)) report(n);
      if(ts.isParenthesizedExpression(n)) copy(n.expression);
      if(ts.isConditionalExpression(n)){copy(n.whenTrue);copy(n.whenFalse);}
      if(ts.isBinaryExpression(n)&&[ts.SyntaxKind.PlusToken,ts.SyntaxKind.QuestionQuestionToken].includes(n.operatorToken.kind)){copy(n.left);copy(n.right);}
    }
    function visit(n:ts.Node, deferred:boolean):void {
      if(ts.isCallExpression(n)) {
        const fn=n.expression.getText();
        if (fn==='this.text' && file==='src/view/fx.ts') copy(n.arguments[0]);
        if (fn==='h') n.arguments.slice(2).forEach(copy);
        if (/\.(?:toast|showCard|callout|announce)$/.test(fn)&&n.arguments[0]) copy(n.arguments[0]);
        if (!deferred && /^(?:t|tr|tn|renderMsg)$/.test(fn)) report(n);
      }
      if(ts.isBinaryExpression(n)&&n.operatorToken.kind===ts.SyntaxKind.EqualsToken&&/\.(?:textContent|title|objective)$/.test(n.left.getText())) copy(n.right);
      if(ts.isPropertyAssignment(n)&&['aria-label','title','body','confirm'].includes(n.name.getText().replace(/['"]/g,'')) && (deferred || !ts.isStringLiteral(n.initializer) || !Object.hasOwn(en,n.initializer.text)))copy(n.initializer);
      if(!file.startsWith('src/ui') && !file.startsWith('src/view') && ts.isImportDeclaration(n) && /i18n\/(?!types)/.test(n.moduleSpecifier.getText())) report(n);
      ts.forEachChild(n,c=>visit(c,deferred||ts.isFunctionLike(n)||ts.isPropertyDeclaration(n)&&!n.modifiers?.some(m=>m.kind===ts.SyntaxKind.StaticKeyword)));
    }
    visit(ast,false);
  }
  assert.deepEqual(problems,[]);
});

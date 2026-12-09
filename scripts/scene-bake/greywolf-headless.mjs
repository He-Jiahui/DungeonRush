// Import only the lexical dependencies of the source physics/height functions. The browser
// gallery and headless server share these exact functions, including terrain noise and river bends.
import ts from 'typescript';
import {readFileSync,writeFileSync} from 'node:fs';
const text=readFileSync('assets/greywolf/library.js','utf8');
const header=text.slice(0,text.indexOf('\n'));
const modules=new Map([...text.matchAll(/^const (__m\d+_\w+_js) = \(function\(\)\{([\s\S]*?)^\}\)\(\);/gm)]
  .map(([,id,body])=>[id,{body,used:new Set(),exports:new Set()}]));
const roots={
  __m49_physics_js:['createPhysics'],__m325_world_outpost_js:['outpostHeight'],
  __m326_world_courtyard_js:['yardHeight'],__m241_world_huangquan_js:['huangquanHeight'],
  __m323_world_yanluo_js:['yanluoHeight'],
};

function parse(module){
  if(module.file)return;
  const file=module.file=ts.createSourceFile('donor.js',module.body,ts.ScriptTarget.Latest,true,ts.ScriptKind.JS);
  const declarations=module.declarations=new Map();
  for(const node of file.statements){
    if(ts.isFunctionDeclaration(node))declarations.set(node.name.text,{node});
    if(ts.isVariableStatement(node))for(const decl of node.declarationList.declarations){
      const keyword=node.declarationList.flags&ts.NodeFlags.Const?'const':'let';
      if(ts.isIdentifier(decl.name))declarations.set(decl.name.text,{node:decl,keyword});
      else if(ts.isObjectBindingPattern(decl.name))for(const binding of decl.name.elements){
        declarations.set(binding.name.text,{from:decl.initializer.getText(file),name:binding.propertyName?.text??binding.name.text});
      }
    }
  }
}
function use(id,key,isExport=false){
  const m=modules.get(id);
  parse(m);
  if(isExport)m.exports.add(key);
  if(m.used.has(key))return;
  m.used.add(key);
  const d=m.declarations.get(key);
  if(!d)throw Error(`Missing ${id}.${key}`);
  if(d.from){use(d.from,d.name,true);return;}
  function walk(n){
    if(ts.isIdentifier(n)&&m.declarations.has(n.text)&&
      !(ts.isPropertyAccessExpression(n.parent)&&n.parent.name===n)&&
      !(ts.isPropertyAssignment(n.parent)&&n.parent.name===n))use(id,n.text);
    ts.forEachChild(n,walk);
  }
  walk(d.node);
}
for(const [id,keys] of Object.entries(roots))for(const key of keys)use(id,key,true);
const output=[header,`import {Vector3} from 'three/src/math/Vector3.js';`,`const THREE={Vector3};`];
for(const [id,m] of modules){
  if(!m.used.size)continue;
  output.push(`const ${id} = (() => {`);
  for(const [key,d] of m.declarations){
    if(!m.used.has(key))continue;
    output.push(d.from?`const ${key} = ${d.from}.${d.name};`:d.keyword?`${d.keyword} ${d.node.getText(m.file)};`:d.node.getText(m.file));
  }
  output.push(`return {${[...m.exports].join(', ')}};\n})();`);
}
for(const [id,keys] of Object.entries(roots))for(const key of keys)output.push(`export const ${key} = ${id}.${key};`);
const source=output.join('\n\n')+'\n';
for(const [_,name] of source.matchAll(/THREE\.(\w+)/g))if(name!=='Vector3')throw Error(`Headless source requests THREE.${name}`);
writeFileSync('assets/greywolf/physics.js',source);

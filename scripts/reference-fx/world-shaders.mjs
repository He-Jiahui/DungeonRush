import { readFileSync } from 'node:fs';
import ts from 'typescript';

// These scene builders embed literal GLSL. Read the same strings the release bundle uses
// without constructing a dungeon, decoding its textures or opening a graphics context.
export function worldShaders() {
  const entries={};
  for(const file of ['dungeon','scenes/vale-water','scenes/bore','scenes/vale']){
    const path=`src/view/${file}.ts`;
    const ast=ts.createSourceFile(path,readFileSync(path,'utf8'),ts.ScriptTarget.Latest,true);
    let index=0;
    const visit=node=>{
      if(ts.isObjectLiteralExpression(node)){
        const stages={};
        for(const prop of node.properties){
          const key=prop.name?.getText(ast);
          if(['vertexShader','fragmentShader'].includes(key) && ts.isStringLiteralLike(prop.initializer))
            stages[key]=prop.initializer.text;
        }
        if(stages.vertexShader && stages.fragmentShader)
          entries[file.split('/').pop().replaceAll('-','')+index++]=stages;
      }
      ts.forEachChild(node,visit);
    };
    visit(ast);
    if(!index)throw Error(`No world shaders in ${path}`);
  }
  const donor=readFileSync('assets/greywolf/library.js','utf8').replaceAll('\r\n','\n');
  const literal=(name,from=0)=>{
    const start=`const ${name} = \``;
    const offset=donor.indexOf(start,from);
    if(offset<0)throw Error(`Missing GreyWolf shader ${name}`);
    const body=donor.slice(offset+start.length,donor.indexOf('`;',offset+start.length));
    return body.replace(/\$\{(\w+)\}/g,(_,include)=>literal(include));
  };
  for(const family of ['FLAME','EMBER','RAIN','SPLASH','MIST','LAN','GLOW']){
    entries['gw'+family]={vertexShader:literal(family+'_VERT'),fragmentShader:literal(family+'_FRAG')};
  }
  const air=donor.indexOf('const AIR_VERT =');
  for(const family of ['PETAL','EMBER'])
    entries['air'+family]={vertexShader:literal('AIR_VERT'),fragmentShader:literal(family+'_FRAG',air)};
  const foe=donor.indexOf('const VERT = `\nattribute vec2 aCorner; attribute vec4 aGhost');
  if(foe<0)throw Error('Missing foe glow shader');
  entries.foeGlow={vertexShader:literal('VERT',foe),fragmentShader:literal('FRAG',foe)};
  return entries;
}

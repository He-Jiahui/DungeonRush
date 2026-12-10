// Rebuild the original application packages and derive matching headless room navigation.
import './combat-apps.mjs';
import { build } from 'esbuild';
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { deflateSync } from 'node:zlib';

const stages=[
  ['night-watch','SoldierThirdPersonThreeJS',['月下营地','落叶巡径','月影岗哨']],
  ['rune-court','HandCastAbilityThreeJS',['石庭入口','符文靶列','封印祭台']],
  ['bending-yard','AvatarCastingAbilitiesThreeJS',['试炼起点','元素训练场','驭术终试']],
  ['ritual-circle','VFXPlayground2Gen2ThreeJS',['烛道入口','符阵圆心','祭仪之门']],
];
const three=resolve(process.argv[2]||'.cache/stage-r185/node_modules','three');
const nav={};
for (const [id,project,names] of stages) {
  const src=resolve('references',project,'src'), soldier=id==='night-watch';
  let heightAt=()=>0;
  if(soldier){
    const code=(await build({entryPoints:[`${src}/world/Terrain.js`],alias:{three},bundle:true,format:'esm',write:false})).outputFiles[0].contents;
    const {Terrain}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
    const field=new Terrain();field.update();heightAt=(x,z)=>field.heightAt(x,z);
  }
  const cols=82,rows=82, floor=new Int16Array(cols*rows).fill(-32768);
  for(let r=1;r<rows-1;r++)for(let c=1;c<cols-1;c++)floor[r*cols+c]=Math.round(100*heightAt(c-40.5,r-40.5));
  nav[id]={cols,rows,origin:[-41,-41],spawn:{x:41.5,z:64.5},goal:{x:43.5,z:38.5},exit:{x:30.5,z:17.5},env:id,names,yaw:Math.PI,floor:deflateSync(new Uint8Array(floor.buffer)).toString('base64')};
}
await writeFile('assets/combat-stages/navigation.json',JSON.stringify(nav)+'\n');

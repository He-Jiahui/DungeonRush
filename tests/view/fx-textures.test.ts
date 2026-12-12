import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';
import { CanvasTexture } from 'three';
import { SourceSpell } from '../../src/view/vfx/sourceSpellRuntime';

test('shipped effects images stay within budget and the native catalog identifies the compressed bytes',()=>{
  for(const dir of readdirSync('public/hd').filter(name=>name.startsWith('fx-'))){
    for(const name of readdirSync(`public/hd/${dir}`)){
      if(!/\.(png|jpe?g|webp)$/i.test(name))continue;
      const path=`public/hd/${dir}/${name}`, bytes=statSync(path).size;
      assert.ok(bytes>0 && bytes<256_000,`${path}: ${bytes} bytes; rerun the FX texture bake`);
    }
  }
  const catalog=JSON.parse(readFileSync('public/hd/fx-native/sources.json','utf8'));
  for(const role of ['color','normal','roughness','ao']){
    const asset=catalog.families.extended.assets[`public/textures/cathedral/${role}.jpg`];
    assert.equal(asset.file,`stone-${role}.jpg`);
    const data=readFileSync(`public/hd/fx-native/${asset.file}`);
    assert.equal(asset.sha256,createHash('sha256').update(data).digest('hex'));
  }
});

test('cryo fits the shared masks once, before drawing, without replacing the material textures',()=>{
  const draws:number[][]=[];
  const doc={createElement:()=>({ownerDocument:doc,getContext:()=>({
    drawImage:(_:unknown,x:number,y:number,w:number,h:number)=>draws.push([x,y,w,h]),
  })})};
  const mask=(width:number,height:number)=>new CanvasTexture({width,height,ownerDocument:doc} as unknown as HTMLCanvasElement);
  const textures={dendriteMap:mask(2048,2048),domeFernMap:mask(2048,1024),dendriteHaloMap:mask(512,512)};
  const stage=Object.assign(Object.create(SourceSpell.prototype),{
    source:{},family:'shots',key:'cryo',manager:{cast:()=>({_textures:textures})},
  });
  const floor=textures.dendriteMap, version=floor.version, halo=textures.dendriteHaloMap.image;
  stage.spawn(0);stage.spawn(0);
  assert.deepEqual(draws,[[0,0,1024,1024],[0,0,1024,512]]);
  assert.equal(textures.dendriteMap,floor);assert.equal(floor.version,version+1);
  assert.equal(textures.dendriteHaloMap.image,halo);
});

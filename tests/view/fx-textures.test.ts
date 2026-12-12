import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import test from 'node:test';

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

import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import apps from '../../assets/combat-stages/apps.json';
import files from '../../assets/combat-stages/app-files.json';

test('arena texture URLs agree across standalone apps, the native renderer and the shipped file list',()=>{
  const images=new Set(files.filter(path=>/\.(webp|png|jpe?g)$/i.test(path)));
  const modules=JSON.parse(readFileSync('public/hd/fx-native/sources.json','utf8')).modules;
  const watch=readFileSync('public/hd/fx-native/nightwatch.mjs','utf8');
  const native=Array.from(watch.matchAll(/from"\.\/(shared-[\w-]+\.mjs)"/g),m=>m[1])
    .map(name=>readFileSync('public/hd/fx-native/'+name,'utf8')).find(text=>text.includes(apps['night-watch'].main));
  assert.ok(native && Object.values(modules).includes(createHash('sha256').update(native).digest('hex')));
  for(const [id,app] of Object.entries(apps)){
    const resolver=readFileSync(`public/scenes/combat-apps/${id}/resolve.mjs`,'utf8');
    const urls=JSON.parse(resolver.slice('const assetPaths='.length,resolver.indexOf(';\n')));
    for(const [name,sha] of Object.entries(app.assets)){
      if(!/\.(webp|png|jpe?g)$/i.test(name))continue;
      const file=`${sha.slice(0,20)}.${name.split('.').at(-1)!.toLowerCase()}`;
      const path='scenes/combat-apps/data/'+file;
      assert.equal(urls[name],'../data/'+file);
      assert.ok(native.includes(sha) && files.includes(path),name);
      if(!images.delete(path))continue;
      const data=readFileSync('public/'+path);
      assert.ok(data.length<256000,name);
      assert.equal(createHash('sha256').update(data).digest('hex'),sha,name);
    }
  }
  assert.equal(images.size,0);
});

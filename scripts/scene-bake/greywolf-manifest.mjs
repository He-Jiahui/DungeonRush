import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {maps} from '../../assets/greywolf/maps.js';

const hash=value=>createHash('sha256').update(value).digest('hex');
const raw=readFileSync('references/index.html');
const digest='3cdc62b300d0e6f6571bbb155a6bdbfff4230f8d21798474b111baa16fff1207';
assert.equal(hash(raw),digest);
const input=raw.toString('utf8').replaceAll('\r\n','\n');
const sources=new Map([...input.matchAll(/^\/\/ \u2500+ (src\/[\w/.-]+)\n(const (__m\d+_\w+_js) = \(function\(\)\{[\s\S]*?^\}\)\(\);)/gm)]
  .map(([,path,body,id])=>[id,{path,sourceSha256:hash(body)}]));
assert.equal(sources.size,434);
const outputs={};
const list=['library.js','physics.js','audio.js','frame.js','action-slot.js','ui-styles.js','maps.js','navigation.json','collision.json'];
const fragmentOrigins = {
  'action-slot.js':['__m177_hud_js','__m198_hud_action_bar_js'],
  'frame.js':['__m0_main_js'],
};
for(const filename of list){
  const content=readFileSync('assets/greywolf/'+filename,'utf8').replaceAll('\r\n','\n');
  const modules=[...content.matchAll(/^const (__m\d+_\w+_js) = \(function\(\)\{[\s\S]*?^\}\)\(\);/gm)]
    .map(([body,id])=>({...sources.get(id),outputSha256:hash(body)}));
  const origins=fragmentOrigins[filename]?.map(id=>{
    assert.ok(sources.has(id),`Missing original source for ${filename}: ${id}`);
    return sources.get(id);
  });
  outputs[filename]={sha256LF:hash(content),...(modules.length&&{modules}),...(origins&&{fragmentOrigins:origins})};
}
const text=JSON.stringify({input:'references/index.html',sha256:digest,three:'0.180.0',upstreamModules:sources.size,
  normalization:'Generated text SHA-256 uses LF line endings.',maps,outputs},null,2)+'\n';
const destination='assets/greywolf/source-manifest.json';
if(process.argv.includes('--check'))assert.equal(readFileSync(destination,'utf8').replaceAll('\r\n','\n'),text);
else writeFileSync(destination,text);

// Preserve the original WebP bitstreams and their alpha channels in the optional UI packs.
import {execFileSync} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';

const revision='e112e0c0d931ec0a48483b62903f87efbc6b054f';
const partSize=240000;
for (const kind of ['skills','status']) {
  const path=`assets/icons/atlas_${kind}.webp`;
  const original=execFileSync('git',['show',`${revision}:${path}`],{maxBuffer:2_000_000});
  const folder=`public/hd/ui-${kind}`;
  await mkdir(folder,{recursive:true});
  for(let offset=0;offset<original.length;offset+=partSize) {
    const part=String(offset/partSize).padStart(2,'0');
    await writeFile(`${folder}/part-${part}.bin`,original.subarray(offset,offset+partSize));
  }
}

import * as THREE from 'three';
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { mulberry32 } from '../../references/unsung-vale/src/util/noise.js';

// Preserve the original formation vertices and shard axes from Unsung Vale.
const source=readFileSync('references/unsung-vale/src/game/enemies.js','utf8');
const body=source.slice(source.indexOf('function shardGeometry()'),source.indexOf('function derive('));
const shapes=runInNewContext(body+'\n;({THRALL,COLOSSUS,HOUND,CHORISTER,WARDEN,SEEKER,shard:shardGeometry()})',{THREE,mulberry32});
const {shard,...formations}=shapes;
const rows=Object.fromEntries(Object.entries(formations).map(([key,slots])=>[key,slots.map(s=>[
  ...s.p.toArray(), ...s.d.toArray(), s.len,s.th
].map(v=>Math.round(v*10000)/10000))]));
writeFileSync('src/art/vale-creatures.json', JSON.stringify({shard:Array.from(shard.getAttribute('position').array,v=>Math.round(v*4096)),formations:rows})+'\n');

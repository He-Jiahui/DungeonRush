// Bake the supplied Lampbearer character generators in bind pose. Only geometry and
// material swatches enter the game; animation clocks and collision belong to DungeonRush.
import { writeFileSync } from 'node:fs';
import { referenceModules } from './reference-modules.mjs';
import { deflateSync } from 'node:zlib';
import * as THREE from 'three';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';

const entries = ['__m132_char_youming_js', '__m136_char_youming_foe_js', '__m74_skeleton_def_js', '__m52_char_parts_js', '__m15_util_js'];
const [heroes, foes, skeletons, parts, util] = referenceModules(entries);
await MeshoptSimplifier.ready;
const bindings = {root:0,hips:1,spine:2,chest:3,head:4,armR:5,forearmR:6,handR:7,armL:8,forearmL:9,handL:10,thighR:11,shinR:12,thighL:13,shinL:14};
const baseColors = {cloth_dark:0x444653,cloth_grey:0x98929a,cloth_red:0xa75346,leather_dark:0x574033,skin_pale:0xe2c5a9,iron_dark:0x737a81,hair_silver:0xd4c5b0,straw:0xdbbb75,wood_dark:0x846246,parchment:0xf0d08b,brass:0xc29c59};
const output = {};
for (const form of ['warrior','ranger','mage','guard','archer','niutou','mamian','panguan','baiwuchang','heiwuchang']) {
  const monster = ['guard','archer','niutou','mamian'].includes(form);
  const skel = skeletons.buildSkeleton(monster ? 'goblin' : 'witcher', 1);
  const rest = Object.fromEntries(Object.entries(skel.rest).map(([k,v])=>[k,v.toArray()]));
  const body = parts.createParts(), gear = parts.createParts(), rng = util.makeRng(242);
  const materials = new Map();
  const palette = { define(name, spec) { if (!materials.has(name)) materials.set(name, spec); return name; } };
  if (monster) foes.buildYoumingFoeBody(body,gear,rest,rng,palette,{form,role:form==='archer'?'archer':form==='guard'?'guard':'chief'});
  else if (['warrior','ranger','mage'].includes(form)) heroes.buildYoumingBody(body,gear,rest,rng,palette,form);
  else foes.buildYoumingCourtBody(body,rest,rng,palette,form);
  const groups = [];
  for (const [key,g] of body.map) {
    const [joint, material] = key.split('|');
    if (!g.nt || joint==='fpChest') continue;
    let anchor = joint==='wristL'?'handL':joint;
    if (!rest[anchor]) throw new Error('Unknown body joint ' + key);
    const origin = rest[anchor];
    while (!(anchor in bindings)) anchor = skel.parentOf[anchor];
    const bind = rest[anchor], spec = materials.get(material);
    const color = new THREE.Color(baseColors[spec?.base ?? material] ?? 0x9b958b);
    if (spec?.tint) color.multiply(new THREE.Color(...spec.tint));
    const vertices = Float32Array.from(g.p);
    const target = Math.max(12, Math.floor(g.ix.length * .34 / 3) * 3);
    const [indices] = MeshoptSimplifier.simplify(Uint32Array.from(g.ix), vertices, 3, Math.min(target,g.ix.length), .009);
    const used = new Map(), positions = [], faces = [];
    for (const i of indices) {
      if (!used.has(i)) {
        used.set(i,used.size);
        for (let j=0;j<3;j++) positions.push(Math.round((vertices[i*3+j]+origin[j]-bind[j])*(j===1?1:-1)*4096));
      }
      faces.push(used.get(i));
    }
    if (faces.length) groups.push({bone:bindings[anchor], color:color.getHex(), cloth:/robe|coat|cloak|sash|trim/.test(material), p:positions, i:faces});
  }
  const anchors = Object.keys(bindings).map(j => [-rest[j][0], rest[j][1], -rest[j][2]]);
  output[form] = {anchors, packed:deflateSync(JSON.stringify(groups),{level:9}).toString('base64')};
  console.log(form, groups.reduce((n,g)=>n+g.i.length/3,0),'triangles');
}
writeFileSync('src/art/youming-bodies.json', JSON.stringify(output)+'\n');

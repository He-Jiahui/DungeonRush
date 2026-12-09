import * as THREE from 'three';
import { unzlibSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import catalogue from './actor-meshes.json';
import type { ClassKey } from '../core/types';

// Each outfit lists the source file and five interchangeable, anatomically complete pieces.
const outfits = {
  bulwark: 'hero head_short plate_cuirass plate_gauntlets plate_greaves plate_boots plate_helm',
  paladin: 'heroine head_long plate_cuirass chain_gloves mage_skirt plate_boots',
  duelist: 'heroine head_long leather_chest leather_gloves cloth_pants leather_boots',
  rogue: 'hero head_short leather_chest leather_gloves leather_pants leather_boots leather_hood',
  scholar: 'hero head_bald mage_vest mage_sleeves mage_skirt mage_boots mage_hood',
  binder: 'heroine head_long chain_cuirass mage_sleeves mage_skirt chain_boots mage_hood',
  ranger: 'heroine head_long leather_chest chain_gloves leather_pants chain_boots leather_hood',
  tempest: 'hero head_short mage_vest chain_gloves leather_pants mage_boots',
  weaver: 'heroine head_long mage_vest mage_sleeves mage_skirt mage_boots',
  priest: 'hero head_bald cloth_shirt cloth_gloves mage_skirt cloth_sandals mage_hood',
  masked: 'heroine head_long chain_cuirass leather_gloves leather_pants leather_boots chain_coif',
  falconer: 'heroine head_long leather_chest plate_gauntlets chain_greaves plate_boots',
  levy: 'hero head_short cloth_shirt cloth_gloves cloth_pants leather_boots',
  watch: 'hero head_short chain_cuirass chain_gloves chain_greaves chain_boots chain_coif',
  bandit: 'hero head_bald leather_chest cloth_gloves leather_pants leather_boots',
  court: 'hero head_short plate_cuirass chain_gloves chain_greaves plate_boots',
  sexton: 'hero head_bald cloth_shirt chain_gloves mage_skirt leather_boots',
};
export const classOutfits: Record<ClassKey,keyof typeof outfits> = {tank:'bulwark',paladin:'paladin',dps:'duelist',rogue:'rogue',mage:'scholar',ashbinder:'binder',snarewright:'ranger',galecarver:'tempest',healer:'weaver',priest:'priest',hollowmask:'masked',hawkreeve:'falconer'};
export type ActorLook = keyof typeof outfits | 'minotaur' | 'skeleton' | 'bull' | 'mounted' | 'wolf' | 'ram' | 'mite' | 'bat' | 'leech' | 'shrike' | 'serpent' | 'iceQueen' | 'dross' | 'abbot' | 'stone' | 'wisp' | 'dummy';
const roster: Partial<Record<ActorLook,string>> = {
  bull:'boss.cinderhorn', mounted:'boss.unbridled mob.steppe.cindershod.bowrider mob.steppe.cindershod.outrider',
  wolf:'mob.ember.hound mob.steppe.herd.jackal boss.vharn.add.cinder', ram:'mob.crag.wildlife.ram', mite:'boss.dross.add.mite',
  bat:'mob.crag.vermin.rafterbat', leech:'mob.tide.leech', shrike:'mob.crag.wildlife.shrike', serpent:'mob.tide.spitter', iceQueen:'boss.ysolde boss.ysolde.add.reflection',
  dross:'boss.dross', abbot:'boss.abbot', minotaur:'boss.vharn', court:'boss.burgrave mob.town.watch.bailiff',
  binder:'boss.wickless', priest:'boss.hosteller mob.moon.cantor', weaver:'boss.halflit', paladin:'boss.eclipsed',bulwark:'boss.bellwarden mob.moon.templar',
  skeleton:'mob.tide.husk mob.crag.interred.penitent mob.crag.umbral.lapse boss.ysolde.add.thrall',
  dummy:'mob.range.quintain',stone:'mob.ember.crusher mob.tide.sentinel mob.crag.elemental.screeling mob.crag.elemental.tor mob.crag.weighers.weigher',
  wisp:'mob.tide.wisp mob.crag.elemental.gust mob.crag.elemental.sprite boss.eclipsed.add.mote',
  ranger:'mob.ember.slinger mob.moon.bowman mob.town.watch.boltman mob.crag.scarpkin.talon',
  scholar:'mob.ember.acolyte mob.crag.elemental.gustcaller',tempest:'mob.steppe.ringbreaker.frontcaller mob.crag.host.laud',
  rogue:'mob.town.wickless.footpad mob.town.wickless.cutpurse mob.town.wickless.dartsman mob.moon.stalker',
  bandit:'mob.steppe.ringbreaker.reaver mob.town.wickless.bruiser mob.ember.bomber',
  levy:'mob.ember.thrall mob.crag.lingerers.wayworn mob.steppe.ringbreaker.torchrunner mob.town.watch.linkboy',
  masked:'mob.town.wickless.snuffer mob.crag.bloodless.cupbearer mob.town.tallymen.tallyman',
  watch:'mob.town.watch.liveryman mob.moon.vigilant mob.crag.scarpkin.roostguard boss.vharn.add.oathsworn boss.eclipsed.add.squire',
  sexton:'mob.tide.chanter mob.moon.censer boss.abbot.add.chorister boss.bellwarden.add.sexton',
};
export const enemyLooks = new Map(Object.entries(roster).flatMap(([look,ids]) => ids.split(' ').map(id=>[id,look as ActorLook] as const)));
export function outfitParts(look:ActorLook):string[] {
  if (look==='minotaur') return ['minotaur/Minotaur'];
  if (look==='skeleton') return ['skeleton/Skeleton'];
  const outfit=outfits[look as keyof typeof outfits];
  if (!outfit) return [];
  const [file,...parts]=outfit.split(' '); return parts.map(p=>file+'/'+p);
}
interface SourceMesh {p:number[]; uv:number[]; c:number[]; j:number[]; w:number[]; i:number[]}
const decoded = new Map<string,SourceMesh>();
export function actorMesh(name:string, dye:number, remap?:(bone:number)=>number, low=false):THREE.BufferGeometry {
  if(low && Object.hasOwn(catalogue,name+'-low'))name+='-low';
  let s=decoded.get(name);
  if (!s) {
    const data=(catalogue as Record<string,string>)[name];
    if (!data) throw new Error('Missing actor mesh '+name);
    s=JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0))))) as SourceMesh;
    decoded.set(name,s);
  }
  const count=s.p.length/3, color=new THREE.Color(), uniform=new THREE.Color(dye);
  const colors=new Float32Array(count*3),uv=new Float32Array(count*2),weights=new Float32Array(count*4);
  for(let i=0;i<count;i++) {
    color.setHex(s.c[i*2]); if(s.c[i*2+1]) color.lerp(uniform,.62); color.toArray(colors,i*3);
    const tile=s.uv[i*3+2];
    uv[2*i]=(tile%4+(2+252*s.uv[i*3]/4095)/256)/4;
    uv[2*i+1]=(3-Math.floor(tile/4)+(2+252*s.uv[i*3+1]/4095)/256)/4;
    const k=i*4,sum=s.w[k]+s.w[k+1]+s.w[k+2]+s.w[k+3]||1;
    for(let j=0;j<4;j++) weights[k+j]=s.w[k+j]/sum;
  }
  const g=new THREE.BufferGeometry();g.setIndex(s.i);g.setAttribute('position',new THREE.Float32BufferAttribute(s.p.map(p=>p/4096),3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(colors,3));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(remap?s.j.map(remap):s.j,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));g.computeVertexNormals();return g;
}

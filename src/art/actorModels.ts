import * as THREE from 'three';
import { unzlibSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import {src_art_actor_meshes as catalogue} from '../objects/gameplayResources';
import {src_art_dungeon_humanoids as dungeonHumanoids} from '../objects/gameplayResources';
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
const dungeonBodies = {
  oathguard:'od/Defender', shadowblade:'od/DarkElf', trailwarden:'od/Adventurer', friar:'od/Monk',
  ritualist:'od/Cultist', arcanist:'od/Wizard', swordmaster:'0ad/Duelist', stormcaller:'0ad/Stormcaller',
  lightweaver:'0ad/Lightweaver', trapper:'0ad/Trapper',
} as const;
export const classOutfits: Record<ClassKey,keyof typeof outfits | keyof typeof dungeonBodies> = {tank:'bulwark',paladin:'oathguard',dps:'swordmaster',rogue:'shadowblade',mage:'arcanist',ashbinder:'ritualist',snarewright:'trapper',galecarver:'stormcaller',healer:'lightweaver',priest:'friar',hollowmask:'masked',hawkreeve:'trailwarden'};
export type ActorLook = keyof typeof outfits | keyof typeof dungeonBodies | 'minotaur' | 'skeleton' | 'bull' | 'mounted' | 'wolf' | 'ram' | 'mite' | 'bat' | 'leech' | 'shrike' | 'serpent' | 'iceQueen' | 'dross' | 'abbot' | 'stone' | 'wisp' | 'dummy';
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
export const hasDungeonBody = (look:ActorLook) => Object.hasOwn(dungeonBodies,look);
export function dungeonAnchors(look:ActorLook) {
  const key = dungeonBodies[look as keyof typeof dungeonBodies];
  return dungeonHumanoids[key]?.anchors;
}
export function outfitParts(look:ActorLook):string[] {
  if (hasDungeonBody(look)) return [dungeonBodies[look as keyof typeof dungeonBodies]];
  if (look==='minotaur') return ['minotaur/Minotaur'];
  if (look==='skeleton') return ['skeleton/Skeleton'];
  const outfit=outfits[look as keyof typeof outfits];
  if (!outfit) return [];
  const [file,...parts]=outfit.split(' '); return parts.map(p=>file+'/'+p);
}
interface SourceMesh {p:number[]; uv:number[]; c:number[]; j:number[]; w:number[]; i:number[]}
const bladeGuard: Record<string,number> = {'gear/dagger':.065,'gear/shortsword':.085,'gear/longsword':.095,'gear/greatsword':.12};
/** Several baked prop material names fell through to the black-shirt cell. Keep the
 * authored blade and grip geometry, but split shared vertices at the material boundary:
 * a face interpolating between the leather and metal atlas cells samples both neighbours. */
function bladeMaterials(mesh:SourceMesh,guard:number) {
  const out:SourceMesh={p:[],uv:[],c:[],j:[],w:[],i:[]}, remap=new Map<number,number>();
  for(let f=0;f<mesh.i.length;f+=3){
    const tri=mesh.i.slice(f,f+3),z=tri.map(i=>mesh.p[3*i+2]/4096),mid=(z[0]+z[1]+z[2])/3;
    const metal=Math.max(...z)>guard+.11||mid>guard+.035, wrap=!metal&&mid>-.079&&mid<guard-.03;
    const tile=wrap?10:9, pigment=metal?0xb6c4ca:wrap?0x60483c:0xcfaa73,part=metal?0:wrap?1:2;
    for(const i of tri){const key=i*3+part;let k=remap.get(key);
      if(k===undefined){k=out.p.length/3;remap.set(key,k);out.p.push(...mesh.p.slice(i*3,i*3+3));out.uv.push(mesh.uv[3*i],mesh.uv[3*i+1],tile);
        out.c.push(pigment,0);out.j.push(...mesh.j.slice(i*4,i*4+4));out.w.push(...mesh.w.slice(i*4,i*4+4));}out.i.push(k);
    }
  }
  return out;
}
function unpackDungeonMesh(bytes:Uint8Array):SourceMesh {
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const vertices=view.getUint32(0,true), indices=view.getUint32(4,true);
  let pos=8;
  function field(count:number,width:number,size:1|2,signed=false) {
    const result=new Array<number>(count*width);
    for(let component=0;component<width;component++) {
      let value=0;
      for(let i=0;i<count;i++) {
        const delta=size===1?view.getUint8(pos):view.getUint16(pos,true);
        pos+=size;
        value=(value+delta)&(size===1?255:65535);
        result[i*width+component]=signed && value>=32768 ? value-65536 : value;
      }
    }
    return result;
  }
  const mesh={p:field(vertices,3,2,true),uv:field(vertices,3,2),c:[],j:field(vertices,4,1),
    w:field(vertices,4,1),i:field(indices,1,2)};
  if(pos!==view.byteLength)throw Error('Invalid dungeon humanoid vertex stream');
  return mesh;
}
const decoded = new Map<string,SourceMesh>();
export function actorMesh(name:string, dye:number, remap?:(bone:number)=>number, low=false):THREE.BufferGeometry {
  if(low && Object.hasOwn(catalogue,name+'-low'))name+='-low';
  let s=decoded.get(name);
  if (!s) {
    const humanoid=dungeonHumanoids[name as keyof typeof dungeonHumanoids];
    const data=humanoid?.packed ?? (catalogue as Record<string,string>)[name];
    if (!data) throw new Error('Missing actor mesh '+name);
    const bytes=unzlibSync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)));
    s=humanoid?unpackDungeonMesh(bytes):JSON.parse(strFromU8(bytes)) as SourceMesh;
    if(Object.hasOwn(bladeGuard,name))s=bladeMaterials(s,bladeGuard[name]);
    decoded.set(name,s);
  }
  const count=s.p.length/3, color=new THREE.Color(), uniform=new THREE.Color(dye);
  const colors=new Float32Array(count*3),uv=new Float32Array(count*2),weights=new Float32Array(count*4);
  const blade=Object.hasOwn(bladeGuard,name), hide=name.startsWith('minotaur/Minotaur');
  for(let i=0;i<count;i++) {
    color.setHex(s.c[i*2]??0xffffff); if(s.c[i*2+1]) color.lerp(uniform,.62);
    let tile=s.uv[i*3+2];
    // The minotaur's exposed hide was exported from an untextured flesh slot.
    // Its original UV unwrap is intact. Keep the ivory, eyes and hooves untouched.
    if(hide && tile===0 && s.c[i*2]===0xc99877) {
      tile=10;
      const h=s.p[3*i+1]/4096;
      color.setHex(0xaa8067).multiplyScalar(2.25 + .32*Math.max(0,Math.min(1,h-1)));
    } else if(blade) color.multiplyScalar(tile===9?2.9:2.1);
    color.toArray(colors,i*3);
    uv[2*i]=(tile%4+(2+252*s.uv[i*3]/4095)/256)/4;
    uv[2*i+1]=(7-Math.floor(tile/4)+(2+252*s.uv[i*3+1]/4095)/256)/8;
    const k=i*4,sum=s.w[k]+s.w[k+1]+s.w[k+2]+s.w[k+3]||1;
    for(let j=0;j<4;j++) weights[k+j]=s.w[k+j]/sum;
  }
  const g=new THREE.BufferGeometry();g.setIndex(s.i);g.setAttribute('position',new THREE.Float32BufferAttribute(s.p.map(p=>p/4096),3));
  g.setAttribute('uv',new THREE.BufferAttribute(uv,2));g.setAttribute('color',new THREE.BufferAttribute(colors,3));
  g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(remap?s.j.map(remap):s.j,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(weights,4));g.computeVertexNormals();return g;
}

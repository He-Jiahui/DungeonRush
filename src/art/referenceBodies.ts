import { Color, BufferGeometry, Float32BufferAttribute } from 'three';
import { unzlibSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import {src_art_youming_bodies as youming} from '../objects/gameplayResources';
import {src_art_adventurer_bodies as adventurers} from '../objects/gameplayResources';
import type { ClassKey, VisualDef } from '../core/types';

const catalogue = /* @__PURE__ */ Object.assign({}, youming, adventurers);
type Form = keyof typeof catalogue;
type Piece = {bone:number; color:number; cloth:boolean; p:number[]; i:number[]};
const decoded = new Map<Form, Piece[]>();
const classes: Record<ClassKey, Form> = {
  tank:'warrior', paladin:'kayKnight', dps:'ranger', rogue:'kayRogue', mage:'kayMage',
  healer:'baiwuchang', priest:'panguan', ashbinder:'heiwuchang', snarewright:'archer',
  galecarver:'mage', hollowmask:'guard', hawkreeve:'kayBarbarian',
};
const bosses: Record<string, Form> = {
  'boss.vharn':'niutou','boss.bellwarden':'mamian','boss.eclipsed':'baiwuchang',
  'boss.wickless':'heiwuchang','boss.burgrave':'panguan','boss.hosteller':'guard','boss.halflit':'baiwuchang',
};
export function referenceForm(v: VisualDef, defId: string, classKey?: ClassKey): Form {
  if (classKey) return classes[classKey];
  if (bosses[defId]) return bosses[defId];
  switch (v.weapon) {
    case 'bow': return 'archer';
    case 'tome': case 'staff': return 'panguan';
    case 'censer': return 'heiwuchang';
    case 'shortswords': case 'daggers': return 'ranger';
    default: return v.build==='huge'?'niutou':v.build==='heavy'?'warrior':'guard';
  }
}

export function referenceAnchors(form: Form) { return catalogue[form].anchors; }
export function referenceHeight(form: Form) {
  const entry = catalogue[form];
  return 'height' in entry ? entry.height : undefined;
}

/** Meshes stay joint-local. Texture-free vertex colours retain the existing status and hit shader. */
export function addReferenceBody(form: Form, width: number, height: number, uniform: number,
  add:(geometry:BufferGeometry,bone:number,color:number)=>void) {
  let pieces = decoded.get(form);
  if (!pieces) {
    const bytes = Uint8Array.from(atob(catalogue[form].packed), byte=>byte.charCodeAt(0));
    pieces = JSON.parse(strFromU8(unzlibSync(bytes))) as Piece[];
    decoded.set(form,pieces);
  }
  const dye = new Color(uniform);
  for (const piece of pieces) {
    const p = Float32Array.from(piece.p,(v,i)=>v/4096*(i%3===1?height:width));
    const g = new BufferGeometry();
    g.setAttribute('position',new Float32BufferAttribute(p,3));
    g.setIndex(piece.i);
    g.computeVertexNormals();
    const color = new Color(piece.color);
    if (piece.cloth) color.lerp(dye,.32);
    add(g,piece.bone,color.getHex());
  }
}

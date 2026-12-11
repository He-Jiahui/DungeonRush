import * as T from 'three';
import { unzlibSync, strFromU8 } from 'three/addons/libs/fflate.module.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import {src_art_shrine_props as models} from '../../objects/gameplayResources';
import type { DungeonLayout } from '../../core/types';
import type { GroundFn } from '../ground';
import type { Disposer } from '../util';

type Model = keyof typeof models;
type Piece = {mat:string; p:number[]; n:number[]};
const swatches: Record<string,number> = {bronze_patina:0x88795b,brass:0xb79556,stone_trim:0x8d8980,stone_dark:0x514d4b,
  stone:0x7d7d82,wood_dark:0x624e3d,cloth_red:0xb34d3c,bone:0xc7b680};

/** Fit the donor fittings to existing decorative sites, using one instanced draw per shape. */
export function shrineFittings(layout:DungeonLayout,root:T.Group,d:Disposer,ground:GroundFn) {
  if (layout.dungeonId!=='dg.reliquary' && layout.dungeonId!=='dg.moonwake') return;
  const sites = new Map<Model, T.Matrix4[]>();
  const place = (id:Model,x:number,z:number,yaw:number,scale:number) => {
    const m = new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(scale,scale,scale));
    m.setPosition(x,ground(x,z),z);
    const list=sites.get(id) ?? [];
    list.push(m); sites.set(id,list);
  };
  for (const prop of layout.props) {
    const {x,z}=prop.pos;
    if (layout.dungeonId==='dg.reliquary' && prop.kind==='lamp') place('lantern',x,z,prop.yaw,1);
    if (prop.kind==='altar') place('censer',x,z,prop.yaw,1.15);
    if (layout.dungeonId==='dg.moonwake' && prop.kind==='statue') place('stele',x,z,prop.yaw,1.45);
  }
  for (const [name,instances] of sites) {
    const data:Piece[]=JSON.parse(strFromU8(unzlibSync(Uint8Array.from(atob(models[name]),c=>c.charCodeAt(0)))));
    const parts=data.map(piece=>{
      const geo=new T.BufferGeometry(), color=new T.Color(swatches[piece.mat] ?? 0x847e72);
      geo.setAttribute('position',new T.Float32BufferAttribute(piece.p.map(x=>x/4096),3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(piece.n.map(x=>x/127),3));
      const colors=new Float32Array(piece.p.length);
      for(let i=0;i<colors.length;i+=3) color.toArray(colors,i);
      geo.setAttribute('color',new T.BufferAttribute(colors,3));return geo;
    });
    const geometry=d.add(mergeGeometries(parts));parts.forEach(p=>p.dispose());
    const material=d.add(new T.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:name==='censer'?.55:.12}));
    const mesh=new T.InstancedMesh(geometry,material,instances.length);
    instances.forEach((m,i)=>mesh.setMatrixAt(i,m));
    mesh.name='shrine-'+name; mesh.castShadow=mesh.receiveShadow=true;
    d.add(mesh); root.add(mesh);
  }
}

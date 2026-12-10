import {Box3, BufferGeometry, Mesh, Sphere, Vector3, type Group, type Material} from 'three';
import type {Disposer} from '../util';

/** Partition an X-major indexed heightfield after calculating its continuous vertex normals. */
export function addTerrainTiles(
  root:Group, d:Disposer, grid:BufferGeometry, zVertices:number, material:Material, name:string, castsShadow:boolean,
):void {
  const position=grid.getAttribute('position');
  const index=grid.getIndex()!;
  const xCells=position.count/zVertices-1, zCells=zVertices-1;
  const tileSize=48;
  const vertex=new Vector3();
  for(let x0=0;x0<xCells;x0+=tileSize){
    const x1=Math.min(xCells,x0+tileSize);
    for(let z0=0;z0<zCells;z0+=tileSize){
      const z1=Math.min(zCells,z0+tileSize);
      const bounds=new Box3();
      const indices:number[]=[];
      for(let x=x0;x<=x1;x++){
        for(let z=z0;z<=z1;z++)bounds.expandByPoint(vertex.fromBufferAttribute(position,x*zVertices+z));
        if(x===x1)break;
        const end=(x*zCells+z1)*6;
        for(let i=(x*zCells+z0)*6;i<end;i++)indices.push(index.getX(i));
      }
      const tile=d.add(new BufferGeometry());
      for(const [key,attribute] of Object.entries(grid.attributes))tile.setAttribute(key,attribute);
      tile.setIndex(indices);
      tile.boundingBox=bounds;
      tile.boundingSphere=bounds.getBoundingSphere(new Sphere());
      const mesh=new Mesh(tile,material);
      mesh.name=name;
      mesh.receiveShadow=true;
      mesh.castShadow=castsShadow;
      root.add(mesh);
    }
  }
}

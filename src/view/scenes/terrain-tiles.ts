import {Box3, BufferGeometry, Float32BufferAttribute, Mesh, Sphere, Vector3, type Group, type Material} from 'three';
import type {Disposer} from '../util';

// Insert one barycentric sample per triangle. Boundary vertices and edges are
// identical at both levels, including the irregular apron outside the field.
function refine(tile:BufferGeometry){
  const index=tile.getIndex()!, fine=new BufferGeometry();
  const local=new Map<number,number>(), corners:number[]=[], triangles:number[]=[];
  for(let i=0;i<index.count;i++){
    const id=index.getX(i);
    if(!local.has(id))local.set(id,local.size);
    corners.push(local.get(id)!);
  }
  const size=local.size+index.count/3;
  const amplitude=new Float32Array(size);
  for(let i=0;i<index.count;i+=3){
    const a=corners[i],b=corners[i+1],c=corners[i+2],center=local.size+i/3;
    triangles.push(a,b,center,b,c,center,c,a,center);
    amplitude[center]=1;
  }
  for(const [name,field] of Object.entries(tile.attributes)){
    if(name==='earthRelief')continue;
    const count=field.itemSize, values=new Float32Array(size*count);
    for(const [id,j] of local)for(let k=0;k<count;k++)values[j*count+k]=field.getComponent(id,k);
    for(let i=0;i<index.count;i+=3)for(let k=0;k<count;k++){
      const sample=(j:number)=>values[corners[i+j]*count+k];
      values[(local.size+i/3)*count+k]=(sample(0)+sample(1)+sample(2))/3;
    }
    fine.setAttribute(name,new Float32BufferAttribute(values,count));
  }
  fine.setAttribute('earthRelief',new Float32BufferAttribute(amplitude,1));
  fine.setIndex(triangles);
  fine.boundingBox=tile.boundingBox!.clone().expandByScalar(.022);
  fine.boundingSphere=fine.boundingBox.getBoundingSphere(new Sphere());
  return fine;
}

/** Partition an X-major indexed heightfield after calculating its continuous vertex normals. */
export function addTerrainTiles(
  root:Group, d:Disposer, grid:BufferGeometry, zVertices:number, material:Material, name:string, castsShadow:boolean,
):void {
  const position=grid.getAttribute('position');
  const index=grid.getIndex()!;
  const xCells=position.count/zVertices-1, zCells=zVertices-1;
  const tileSize=48;
  const vertex=new Vector3();
  let flat:Float32BufferAttribute|undefined;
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
      let fine:BufferGeometry|undefined;
      mesh.userData.earthTile=(eye?:Vector3)=>{
        if(!tile.attributes.earthRelief)tile.setAttribute('earthRelief',flat??=new Float32BufferAttribute(new Float32Array(position.count),1));
        if(!eye || bounds.distanceToPoint(mesh.worldToLocal(vertex.copy(eye)))>24)return tile;
        return fine??=d.add(refine(tile));
      };
      mesh.name=name;
      mesh.receiveShadow=true;
      mesh.castShadow=castsShadow;
      root.add(mesh);
    }
  }
}

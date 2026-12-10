import { Float32BufferAttribute, InstancedBufferAttribute, InstancedBufferGeometry, Mesh } from 'three/webgpu';

// A WebGPU point primitive has a fixed one-pixel raster size. Each GL point
// becomes one camera-facing quad; the translated vertex program supplies its pixel diameter.
const entries=new WeakMap();
export function pointSpriteMesh(points,material) {
  const source=points.geometry;
  let entry=entries.get(points);
  if(entry && entry.source!==source){entry.release();entry=undefined;}
  if(!entry){
    const geometry=new InstancedBufferGeometry();
    geometry.setIndex([0,1,2,0,2,3]);
    const corners=new Float32BufferAttribute([-.5,-.5,0,.5,-.5,0,.5,.5,0,-.5,.5,0],3);
    geometry.setAttribute('position',corners);
    geometry.setAttribute('drPointCorner',new Float32BufferAttribute([-.5,-.5,.5,-.5,.5,.5,-.5,.5],2));
    const capacity=source.index?.count??source.attributes.position.count;
    const fields=Object.entries(source.attributes).map(([name,attribute])=>{
      const native=new InstancedBufferAttribute(new attribute.array.constructor(capacity*attribute.itemSize),attribute.itemSize,attribute.normalized);
      geometry.setAttribute(name==='position'?'drPointPosition':name,native);
      return {name,native,version:-1};
    });
    const mesh=new Mesh(geometry,material);
    mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;
    const release=()=>{
      entries.delete(points);geometry.dispose();source.removeEventListener('dispose',release);
    };
    entry={source,mesh,fields,release};
    entries.set(points,entry);
    source.addEventListener('dispose',release);
  }
  const {mesh,fields}=entry;
  const start=source.drawRange.start;
  const available=source.index?.count??source.attributes.position.count;
  const count=Math.max(0,Math.min(available-start,source.drawRange.count));
  const rangeChanged=start!==entry.start || count!==entry.count || source.index?.version!==entry.indexVersion;
  for(const field of fields){
    const attribute=source.attributes[field.name],native=field.native;
    if(!rangeChanged && field.version===attribute.version)continue;
    if(!source.index){
      native.array.set(attribute.array.subarray(start*attribute.itemSize,(start+count)*attribute.itemSize));
    }else{
      for(let i=0;i<count;i++){
        const row=source.index.getX(start+i)*attribute.itemSize;
        for(let c=0;c<attribute.itemSize;c++)native.array[i*attribute.itemSize+c]=attribute.array[row+c];
      }
    }
    native.needsUpdate=true;
    field.version=attribute.version;
  }
  entry.start=start;entry.count=count;entry.indexVersion=source.index?.version;
  mesh.geometry.instanceCount=count;
  mesh.material=material;
  mesh.layers.mask=points.layers.mask;
  mesh.renderOrder=points.renderOrder;
  mesh.matrixWorld.copy(points.matrixWorld);
  return mesh;
}

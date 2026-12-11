import { StreamDrawUsage, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute } from 'three/webgpu';

// The source particle engines keep a typed array per spawn parameter. Bind the parameters as
// one instanced vertex buffer on WebGPU, including devices with the standard eight-buffer limit.
const entries=new WeakMap();
// WebGPU issues one queue write per range. Each changed lane touches whole
// interleaved rows, so combine overlapping and adjacent spans before upload.
function mergeUploadRanges(ranges) {
  if(ranges.length<2)return;
  ranges.sort((a,b)=>a.start-b.start);
  let used=1;
  for(let i=1;i<ranges.length;i++){
    const previous=ranges[used-1], next=ranges[i];
    if(next.start<=previous.start+previous.count){
      previous.count=Math.max(previous.count,next.start+next.count-previous.start);
    }else{
      ranges[used++]=next;
    }
  }
  ranges.length=used;
}

export function particleGeometry(source) {
  if(!source.isInstancedBufferGeometry)return source;
  let entry=entries.get(source);
  if(entry===undefined){
    const attributes=Object.entries(source.attributes);
    const lanes=attributes.filter(([,a])=>a.isInstancedBufferAttribute && a.array instanceof Float32Array && a.meshPerAttribute===1);
    if(attributes.length<=8 || lanes.length<2 || !lanes.every(([,a])=>a.count===lanes[0][1].count)){
      entries.set(source,null);
      return source;
    }
    const stride=lanes.reduce((sum,[,a])=>sum+a.itemSize,0);
    const buffer=new InstancedInterleavedBuffer(new Float32Array(lanes[0][1].count*stride),stride);
    // Only the merged dirty ranges below need uploading when a donor lane changes.
    buffer.setUsage(StreamDrawUsage);
    const geometry=new InstancedBufferGeometry();
    geometry.index=source.index;
    geometry.attributes={...source.attributes};
    geometry.groups=source.groups;
    geometry.drawRange=source.drawRange;
    geometry.morphAttributes=source.morphAttributes;
    let offset=0;
    const fields=lanes.map(([name,attribute])=>{
      const field={attribute,offset,version:-1};
      geometry.setAttribute(name,new InterleavedBufferAttribute(buffer,attribute.itemSize,offset,attribute.normalized));
      offset+=attribute.itemSize;
      return field;
    });
    entry={fields,geometry,buffer};
    entries.set(source,entry);
    const release=()=>{
      entries.delete(source);
      geometry.dispose();
      source.removeEventListener('dispose',release);
    };
    source.addEventListener('dispose',release);
  }
  if(!entry)return source;
  const {buffer,fields,geometry}=entry;
  let dirty=false;
  for(const field of fields){
    const a=field.attribute;
    if(field.version===a.version)continue;
    // Donor flushes replace their dirty ranges. A hidden stage may have
    // advanced several versions since we last copied this lane.
    const full=field.version<0 || a.version!==field.version+1 || !a.updateRanges.length;
    const ranges=full ? [{start:0,count:a.array.length}] : a.updateRanges;
    for(const range of ranges){
      const first=Math.floor(range.start/a.itemSize),end=Math.ceil((range.start+range.count)/a.itemSize);
      for(let i=first;i<end;i++)for(let c=0;c<a.itemSize;c++)buffer.array[i*buffer.stride+field.offset+c]=a.array[i*a.itemSize+c];
      buffer.addUpdateRange(first*buffer.stride,(end-first)*buffer.stride);
    }
    a.clearUpdateRanges();
    field.version=a.version;dirty=true;
  }
  if(dirty){
    mergeUploadRanges(buffer.updateRanges);
    buffer.needsUpdate=true;
  }
  geometry.instanceCount=source.instanceCount;
  geometry.boundingSphere=source.boundingSphere;
  geometry.boundingBox=source.boundingBox;
  return geometry;
}

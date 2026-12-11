import {gunzipSync} from 'fflate';
import {assets_stonehenge_surfaces as manifest} from '../../objects/gameplayResources';

export async function loadSolsticeSurfaces(signal:AbortSignal){
  const url=new URL(`scenes/${manifest.file}`,document.baseURI);
  const response=await fetch(url,{signal});
  if(!response.ok)throw Error(`Stonehenge material pack: HTTP ${response.status}`);
  const wire=new Uint8Array(await response.arrayBuffer());
  let bytes=wire;
  if(wire[0]===31 && wire[1]===139){
    bytes=typeof DecompressionStream==='function'
      ?new Uint8Array(await new Response(new Blob([wire]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
      :new Uint8Array(gunzipSync(wire));
  }
  signal.throwIfAborted();
  if(bytes.length!==manifest.bytes)throw Error('Incomplete Stonehenge material pack');
  const part=(name:keyof typeof manifest.maps)=>{
    const {offset,length}=manifest.maps[name];
    return bytes.subarray(offset,offset+length);
  };
  const h=part('height');
  return {noise:part('noise'),normal:part('normal'),splat:part('splat'),height:new Uint16Array(h.buffer,h.byteOffset,h.byteLength/2)};
}

import { CompressedTexture, LinearFilter, LinearMipmapLinearFilter, RED_GREEN_RGTC2_Format, RepeatWrapping } from 'three';
import { loadHdPack } from '../hdPacks';

// Accept only the fixed, non-supercompressed 2D BC5 profile produced by
// scripts/stone-grain.mjs. The native device uploads these blocks directly.
export function stoneGrain(bytes:Uint8Array){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength);
  const word=(at:number)=>view.getUint32(at,true);
  if(bytes.length<296 || word(0)!==0x58544bab || word(4)!==0xbb303220 || word(8)!==0x0a1a0a0d ||
    word(12)!==141 || word(16)!==1 || word(20)!==256 || word(24)!==256 || word(28) || word(32) ||
    word(36)!==1 || word(40)!==9 || word(44))return;
  const mipmaps=[];
  let limit=bytes.length;
  for(let i=0;i<9;i++){
    const at=80+i*24, width=256>>i, length=Math.ceil(width/4)**2*16, start=word(at);
    if(word(at+4) || word(at+8)!==length || word(at+12) || word(at+16)!==length || word(at+20) ||
       start<296 || start%16 || start+length>limit)return;
    mipmaps.push({width,height:width,data:bytes.subarray(start,start+length)});
    limit=start;
  }
  const texture=new CompressedTexture(mipmaps,256,256,RED_GREEN_RGTC2_Format);
  texture.name='Split stone BC5';texture.wrapS=texture.wrapT=RepeatWrapping;
  texture.minFilter=LinearMipmapLinearFilter;texture.magFilter=LinearFilter;texture.anisotropy=4;
  texture.needsUpdate=true;
  return texture;
}

export async function loadStoneGrain(){
  const file=(await loadHdPack('fx-grain')).get('stone.ktx2');
  return file && stoneGrain(file);
}

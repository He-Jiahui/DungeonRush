// Periodic split-stone height, differentiated before mip filtering. No input assets.
import {mkdir,writeFile} from 'node:fs/promises';
import {createDefaultContainer,write,read,KHR_DF_TRANSFER_LINEAR,VK_FORMAT_BC5_UNORM_BLOCK} from 'three/addons/libs/ktx-parse.module.js';

const width=256;
let seed=376;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const heights=new Float32Array(width*width);
const mix=(a,b,t)=>a+(b-a)*t*t*(3-2*t);
for(let n=4;n<=128;n*=2){
  const values=Float32Array.from({length:n*n},rand);
  const at=(x,y)=>values[(x%n)+n*(y%n)];
  for(let i=0;i<heights.length;i++){
    const x=i%width*n/width,y=Math.floor(i/width)*n/width,u=Math.floor(x),v=Math.floor(y);
    const a=mix(at(u,v),at(u+1,v),x-u),b=mix(at(u,v+1),at(u+1,v+1),x-u);
    heights[i]+=(mix(a,b,y-v)-.5)*Math.pow(32/n,.63);
  }
}
const h=(x,y)=>heights[(x+width)%width+width*((y+width)%width)];
let slopes=Float32Array.from({length:2*width*width},(_,i)=>{
  const x=(i>>1)%width,y=Math.floor(i/2/width);
  return (i%2?h(x,y-1)-h(x,y+1):h(x-1,y)-h(x+1,y))*1.35;
});

// Each BC5 block consists of two independent endpoint palettes and two
// sets of 16 three-bit indices. Replicate border texels in the last two mips.
function compress(src,n){
  const out=new Uint8Array(Math.ceil(n/4)**2*16);
  let offset=0;
  for(let y=0;y<n;y+=4)for(let x=0;x<n;x+=4)for(let c=0;c<2;c++){
    const samples=Array.from({length:16},(_,i)=>{
      const id=Math.min(y+(i>>2),n-1)*n+Math.min(x+(i&3),n-1);
      return Math.min(255,Math.max(0,Math.round(127.5*(1+src[id*2+c]))));
    });
    const hi=Math.max(...samples),lo=Math.min(...samples);
    out[offset]=hi;out[offset+1]=lo;
    samples.forEach((value,i)=>{
      const step=Math.round(7*(hi-value)/Math.max(1,hi-lo));
      const index=step===0?0:step===7?1:step+1;
      const bit=i*3,at=offset+2+(bit>>3);
      out[at]|=index<<(bit&7);
      if((bit&7)>5)out[at+1]|=index>>(8-(bit&7));
    });
    offset+=8;
  }
  return out;
}
const file=createDefaultContainer();
Object.assign(file,{pixelWidth:width,pixelHeight:width,vkFormat:VK_FORMAT_BC5_UNORM_BLOCK,levelCount:9});
Object.assign(file.dataFormatDescriptor[0],{colorModel:132,colorPrimaries:0,transferFunction:KHR_DF_TRANSFER_LINEAR,
  texelBlockDimension:[3,3,0,0],bytesPlane:[16,0,0,0,0,0,0,0],
  samples:[0,1].map(channelType=>({channelType,bitOffset:channelType*64,bitLength:63,samplePosition:[0,0,0,0],sampleLower:0,sampleUpper:0xffffffff}))});
for(let n=width;n>=1;n/=2){
  const levelData=compress(slopes,n);
  file.levels.push({levelData,uncompressedByteLength:levelData.length});
  if(n===1)break;
  slopes=Float32Array.from({length:n*n/2},(_,i)=>{
    const at=Math.floor(i/n)*4*n+(i%n&~1)*2+(i&1);
    return (slopes[at]+slopes[at+2]+slopes[at+2*n]+slopes[at+2*n+2])*.25;
  });
}
const bytes=write(file);
if(read(bytes).levels.length!==9)throw Error('Invalid KTX2 mip chain');
await mkdir('public/hd/fx-grain',{recursive:true});
await writeFile('public/hd/fx-grain/stone.ktx2',bytes);

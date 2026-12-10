/** Restore one lossless RGBA array in a worker. Each plane starts with an absolute row. */
self.onmessage=async({data:{url,size,width=size,height=size,count,slot}})=>{
  try{
    const response=await fetch(url);
    if(!response.ok)throw Error(`${response.status} ${url}`);
    const wire=await response.arrayBuffer(),header=new Uint8Array(wire,0,2);
    const payload=header[0]===31 && header[1]===139
      ?await new Response(new Blob([wire]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
      :wire;
    const plane=width*height;
    if(payload.byteLength!==plane*count*4)throw Error('Unexpected Vale material byte count');
    const bytes=new Uint8Array(payload),rgba=new Uint8Array(bytes.length);
    for(let layer=0;layer<bytes.length;layer+=4*plane){
      for(let channel=0;channel<4;channel++){
        const start=layer+channel*plane;
        for(let i=0;i<width;i++)rgba[layer+4*i+channel]=bytes[start+i];
        for(let i=width;i<plane;i++){
          const at=layer+4*i+channel;
          rgba[at]=bytes[start+i]+rgba[at-4*width];
        }
      }
    }
    self.postMessage({slot,rgba},[rgba.buffer]);
  }catch(error){self.postMessage({slot,error:String(error)});}
};

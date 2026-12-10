import manifest from '../../../public/scenes/vale-materials/index.json';

// Source and native Three versions construct their own texture objects from the same texels.
export async function loadValeMaterials(three,anisotropy,signal){
  signal?.throwIfAborted();
  const base=new URL('scenes/vale-materials/',document.baseURI);
  const jobs=Object.entries(manifest).flatMap(([name,set])=>['a','b'].map(kind=>({name,set,kind})));
  const sets={},workers=[];
  let next=0;
  function dispose(){
    for(const set of Object.values(sets)){set.a?.dispose();set.b?.dispose();}
  }
  try{
    await new Promise((done,fail)=>{
      let remaining=jobs.length;
      const abort=()=>fail(signal.reason);
      signal?.addEventListener('abort',abort,{once:true});
      const cleanup=()=>signal?.removeEventListener('abort',abort);
      const dispatch=worker=>{
        if(next===jobs.length)return;
        const slot=next++,{set,kind}=jobs[slot];
        worker.postMessage({slot,url:new URL(set[kind].file,base).href,width:set.width??set.size,height:set.height??set.size,count:set.count});
      };
      try{
        for(let i=0;i<Math.min(2,navigator.hardwareConcurrency||1);i++){
          const worker=new Worker(new URL('../vale-material-worker.js?layout=2',base),{type:'module'});
          workers.push(worker);
          worker.onerror=event=>{cleanup();fail(Error(event.message));};
          worker.onmessage=({data})=>{
            try{
              if(data.error)throw Error(data.error);
              const {name,set,kind}=jobs[data.slot];
              const pair=sets[name]??={index:Object.fromEntries((set.names??[]).map((n,i)=>[n,i]))};
              const t=name==='impostors'?new three.DataTexture(data.rgba,set.width,set.height):new three.DataArrayTexture(data.rgba,set.size,set.size,set.count);
              t.colorSpace=kind==='a'?three.SRGBColorSpace:three.NoColorSpace;
              t.wrapS=t.wrapT=['foliage','impostors'].includes(name)?three.ClampToEdgeWrapping:three.RepeatWrapping;
              t.minFilter=three.LinearMipmapLinearFilter;t.magFilter=three.LinearFilter;
              t.generateMipmaps=true;
              t.anisotropy=name==='impostors'?1:name==='foliage'?4:Math.min(8,anisotropy);
              t.needsUpdate=true;
              pair[kind]=t;
              if(--remaining===0){cleanup();done();}else dispatch(worker);
            }catch(error){cleanup();fail(error);}
          };
          dispatch(worker);
        }
      }catch(error){cleanup();fail(error);}
    });
    return {sets,dispose};
  }catch(error){dispose();throw error;}
  finally{for(const worker of workers)worker.terminate();}
}

import {Vector3} from 'three';

export async function checkValeFoliage(frame){
  const {openNativeVale}=await import('/hd/fx-native/unsungvale.mjs');
  const renderer=frame.renderer;
  renderer.setClearColor(0,1);
  let read;
  const vale=await openNativeVale(renderer,'low',new AbortController().signal,target=>{
    read=renderer.readRenderTargetPixelsAsync(target,0,0,target.width,target.height);
  });
  const previous=renderer.getRenderObjectFunction();
  try{
    const materials={WOOD:new Set(),LEAF:new Set()};
    let family='',distance='';
    renderer.setRenderObjectFunction((o,scene,camera,geometry,material,...rest)=>{
      materials[material.name.slice(8)]?.add(material.id);
      if(material.name!=='Dungeon '+family)return;
      const fade=(o.valeFoliageUniforms??material.uniforms).uFade?.value;
      if(distance==='near' && (!fade||fade.x!==0||fade.y===0))return;
      if(distance==='mid' && (!fade||fade.x===0))return;
      renderer.renderObject(o,scene,camera,geometry,material,...rest);
    });
    const tree=new Vector3(-531,210,-93);
    const capture=async(name,level,offset,dt=0,focus=tree)=>{
      family=name;distance=level;
      vale.camera.position.copy(focus).add(offset);
      vale.camera.lookAt(focus);vale.camera.aspect=1.6;vale.render(dt);
      return read;
    };
    const count=img=>{let n=0;for(let i=0;i<img.length;i+=4)if(img[i]||img[i+1]||img[i+2])n++;return n;};
    const near=new Vector3(-15,7,18);
    const still=await capture('LEAF','near',near),wind=await capture('LEAF','near',near,.4);
    let moving=0;
    for(let i=0;i<wind.length;i+=4)if(wind[i]!==still[i]||wind[i+1]!==still[i+1]||wind[i+2]!==still[i+2])moving++;
    const grass=await capture('GRASS','',new Vector3(0,3,6),0,new Vector3(-542,208,-92));
    const sha=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
    return {near:count(still),wind:moving,wood:count(await capture('WOOD','near',near)),
      mid:count(await capture('LEAF','mid',new Vector3(78,24,22))),
      far:count(await capture('IMP','',new Vector3(28,60,235))),grass:count(grass),leafHash:await sha(still),
      woodMaterials:materials.WOOD.size,leafMaterials:materials.LEAF.size};
  }finally{renderer.setRenderObjectFunction(previous);vale.dispose();}
}

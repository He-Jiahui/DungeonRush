import {HalfFloatType,WebGLRenderTarget} from 'three';

// Keep camera, matrices and material identical between readbacks. Changing only
// the receiver uniforms distinguishes cast shadows from the baked terrain lighting.
export async function checkValeShadows(frame){
  const {openNativeVale}=await import('/hd/fx-native/unsungvale.mjs');
  const r=frame.renderer;
  r.setSize(320,200);
  let scene,uniforms,sourceCamera;
  const graphics={shadows:true};
  const vale=await openNativeVale(r,'high',new AbortController().signal,undefined,undefined,graphics);
  const previous=r.getRenderObjectFunction(),render=r.render;
  const receiver=new WebGLRenderTarget(256,160,{type:HalfFloatType});
  const maps=new Map();
  let phase=0,filter=false;
  try{
    r.render=function(object,camera){
      if(object.isScene && object.children.some(o=>o.material?.name?.endsWith('_DEPTH'))){
        const target=r.getRenderTarget();
        if(!maps.has(target))maps.set(target,[0,0,0,0]);
        maps.get(target)[phase]++;
      }
      return render.call(this,object,camera);
    };
    r.setRenderObjectFunction((object,world,camera,geometry,material,...rest)=>{
      if(material.name==='Dungeon ARCH' && world.isScene){scene=world;uniforms=material.uniforms;sourceCamera=camera;}
      if(filter && material.name!=='Dungeon ARCH')return;
      r.renderObject(object,world,camera,geometry,material,...rest);
    });
    vale.camera.position.set(-519,213.4,-72);vale.camera.lookAt(-499,210.4,-69);
    vale.camera.aspect=1.6;vale.render(0);
    phase=1;vale.render(0);
    const csm=uniforms.uShadowCsm.value.renderTarget,stat=uniforms.uShadowStatic.value.renderTarget;
    // The depth attachment and the raw blocker texture are produced by the same draw.
    const atlas=await r.readRenderTargetPixelsAsync(csm,0,0,csm.width,csm.height);
    const coverage=[0,0];
    for(let y=0;y<csm.height;y++)for(let x=0;x<csm.width;x++){
      const d=atlas[y*csm.width+x];
      if(d>0 && d<1)coverage[Number(x>=csm.width/2)]++;
    }
    graphics.shadows=false;phase=2;vale.render(0);
    const disabled=uniforms.uShadowInfo.value.w===0 && csm.height===1;
    graphics.shadows=true;phase=3;vale.render(0);
    const oldTarget=r.getRenderTarget(),oldClear=r.autoClear;
    try{
      filter=true;r.autoClear=true;r.setRenderTarget(receiver);
      const sample=async (enable,soft)=>{
        uniforms.uShadowInfo.value.w=enable;uniforms.uSoft.value.x=soft;
        r.render(scene,sourceCamera);
        return r.readRenderTargetPixelsAsync(receiver,0,0,receiver.width,receiver.height);
      };
      const lit=await sample(0,0),hard=await sample(1,0),soft=await sample(1,1);
      const changed=(a,b)=>{let n=0;for(let i=0;i<a.length;i+=4)if(a[i]!==b[i]||a[i+1]!==b[i+1]||a[i+2]!==b[i+2])n++;return n;};
      return {disabled,staticDraws:maps.get(stat),cascadeDraws:maps.get(csm),coverage,shadowed:changed(lit,hard),penumbra:changed(hard,soft)};
    }finally{
      uniforms.uShadowInfo.value.w=1;uniforms.uSoft.value.x=1;
      r.setRenderTarget(oldTarget);r.autoClear=oldClear;
    }
  }finally{r.render=render;r.setRenderObjectFunction(previous);receiver.dispose();vale.dispose();}
}

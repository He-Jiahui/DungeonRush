import * as T from 'three';
import { SourceSpell, loadSourceSpell } from '../../src/view/vfx/sourceSpellRuntime.js';

// Isolate the donor draws so a nearby emitter cannot make a missing mesh pass the readback.
export async function checkHandDetails(frame) {
  await frame.loadSourcePrograms('hand');
  const width=256,height=160,scene=new T.Scene(),blank=new T.Scene();
  blank.background=new T.Color(0);
  const camera=new T.PerspectiveCamera(45,width/height,.1,160);
  camera.layers.enable(1);
  const hidden=new T.MeshBasicMaterial({visible:false});
  async function read(stage,include){
    const restore=[];
    stage.root.traverse(object=>{
      if(!object.material || include(object))return;
      restore.push([object,object.material]);object.material=hidden;
    });
    try {
      stage.view(camera,width,height);
      frame.draw(blank,camera,()=>frame.spell(()=>frame.drawSource(scene,camera)));
      const data=await frame.renderer.readRenderTargetPixelsAsync(frame.world,0,0,width,height);
      const image=new Uint8Array(width*height);
      for(let i=0;i<image.length;i++){
        const brightness=Math.max(...[0,1,2].map(c=>T.DataUtils.fromHalfFloat(data[4*i+c])));
        image[i]=Math.min(255,Math.round(brightness*255));
      }
      return image;
    } finally {for(const [o,m] of restore)o.material=m;}
  }
  function compare(a,b){
    let before=0,after=0,changed=0;
    for(let i=0;i<a.length;i++){
      if(a[i]>2)before++;
      if(b[i]>2)after++;
      if(Math.abs(a[i]-b[i])>3)changed++;
    }
    return {before,after,changed};
  }
  function lookAt(center,distance) {
    camera.position.copy(center).addScaledVector(new T.Vector3(.4,.26,1).normalize(),distance);
    camera.lookAt(center);camera.updateMatrixWorld();
  }
  const report={};
  for(const key of ['phoenix','drone']){
    const lib=await loadSourceSpell('hand',key);
    const stage=new SourceSpell(lib,new T.Group(),17);
    scene.add(stage.root);
    try {
      lookAt(new T.Vector3(0,2,0),17);
      stage.view(camera,width,height);stage.start(key==='phoenix'?10:0);
      let tick=0;
      if(key==='phoenix'){
        // The original seed occupies the first history row during travel.
        // A zero-distance ground placement goes straight to impact and skips it.
        for(;tick<12;tick++)stage.advance(1/60,tick/60);
        const hull=stage.root.getObjectsByProperty('isMesh',true).find(o=>o.material.uniforms?.uHistory);
        if(!hull)throw Error('Missing the source fireball hull');
        const history=hull.material.uniforms.uHistory.value;
        const state=hull.geometry.getAttribute('aData');
        if(state.getZ(0)<0)throw Error('The phoenix did not emit its travelling seed');
        const texels=history.image.data, center=new T.Vector3().fromArray(texels);
        lookAt(center,Math.max(2,state.getX(0)*8));
        const fire=o=>o===hull;
        const original=await read(stage,fire);
        for(let i=0;i<texels.length;i+=4)texels[i]+=Math.max(.6,state.getX(0)*2);
        history.needsUpdate=true;
        report.history=compare(original,await read(stage,fire));
      }
      for(;tick<120;tick++)stage.advance(1/60,tick/60);
      stage.root.updateMatrixWorld(true);
      if(key==='drone'){
        const lamp=stage.root.getObjectsByProperty('isPoints',true).find(o=>o.material.uniforms?.uStrobeRate);
        if(!lamp)throw Error('The live drone did not create its navigation lights');
        const center=lamp.getWorldPosition(new T.Vector3());
        lookAt(center,6);
        const size=lamp.material.uniforms.uSize;
        size.value=.12;
        const small=await read(stage,o=>o===lamp);
        size.value=.36;
        report.lamps=compare(small,await read(stage,o=>o===lamp));
      }else{
        const bodies=stage.root.getObjectsByProperty('isSkinnedMesh',true).filter(o=>o.material.uniforms?.uPaintShow);
        if(!bodies.length)throw Error('The live phoenix did not create its painted skinned body');
        const box=new T.Box3();
        for(const body of bodies){
          body.skeleton.update();body.computeBoundingBox();
          box.union(body.boundingBox.clone().applyMatrix4(body.matrixWorld));
        }
        const span=box.getSize(new T.Vector3()).length();
        lookAt(box.getCenter(new T.Vector3()),Math.max(2,span*1.4));
        const feathers=o=>bodies.includes(o);
        const posed=await read(stage,feathers);
        const bone=bodies[0].skeleton.bones.find(bone=>/wing/i.test(bone.name));
        if(!bone)throw Error('Phoenix skeleton missing a wing');
        bone.rotation.x+=.8;
        stage.root.updateMatrixWorld(true);
        await new Promise(done=>requestAnimationFrame(done));
        report.wing={bone:bone.name,...compare(posed,await read(stage,feathers))};
      }
    } finally {stage.root.removeFromParent();stage.dispose();}
  }
  hidden.dispose();
  return report;
}

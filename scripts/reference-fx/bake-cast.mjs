// Browser-side, offline only. Run the source simulation at a fixed timestep and render
// into a black isolated stage. Black is keyed out when compositing in the game.
export async function bakeCast(lib, key, placement) {
  const {THREE:T,frame,config,gpu}=lib;
  const size=192, cols=4, rows=4;
  const sheet=document.createElement('canvas'); sheet.width=cols*size;sheet.height=rows*size;
  const ctx=sheet.getContext('2d',{willReadFrequently:true});
  const canvas=document.createElement('canvas');
  const renderer=gpu ? new lib.WebGPURenderer({canvas,antialias:true,forceWebGL:true}):
    new T.WebGLRenderer({canvas, antialias:true,preserveDrawingBuffer:true});
  if(gpu) await renderer.init();
  renderer.setSize(size,size,false);
  renderer.setClearColor(0x000000,1);
  renderer.toneMapping=T.ACESFilmicToneMapping;
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-10,10,10,-10,.1,180);
  camera.layers.enable(1);
  camera.position.set(12,10,20);
  const line=placement==='line';
  camera.lookAt(0,line?1:2,0); camera.updateMatrixWorld();
  scene.add(new T.HemisphereLight(0xefefff,0x635978,1.4));
  const sun=new T.DirectionalLight(0xffeacf,2);
  sun.position.set(7,12,5); scene.add(sun);
  const worldDepth=new T.DataTexture(new Uint8Array([255,255,255,255]),1,1);
  worldDepth.needsUpdate=true;
  if(frame.uSceneDepth && !gpu) frame.uSceneDepth.value=worldDepth;
  if(frame.uResolution) frame.uResolution.value.set(size,size);
  if(frame.uCameraNear) frame.uCameraNear.value=camera.near;
  if(frame.uCameraFar) frame.uCameraFar.value=camera.far;
  const noop=()=>{};
  const env={registerShadowCaster:mat=>mat,registerShadowCasterWithPatch:(mat,patch)=>{
    mat.onBeforeCompile=patch;mat.customProgramCacheKey=()=>patch.toString();
    return mat;
  }};
  const parts=new lib.ParticleEngine(scene), lights=new lib.LightPool(scene), decals=new lib.DecalSystem(scene);
  const bursts=new lib.BurstSystem(scene), fissures=lib.FissureSystem?new lib.FissureSystem(scene):null;
  const host={scene,camera,environment:env,particles:parts,lights,decals,bursts,fissures,models:{},
    shake:{add:noop,rumble:noop},flash:{trigger:noop},isShowcase:()=>true};
  if(key==='cyber' && lib.buildSerpentGeometry) {
    // The original GLB has separate terms. Feed the source cyber material and deformation
    // pipeline a procedural serpentine mesh in the same coordinate system.
    const spine=new T.CatmullRomCurve3(Array.from({length:20},(_,i)=>new T.Vector3(
      Math.sin(i*.5)*.21,.11+Math.pow(i/19,4)*.32,i/19*2-1)));
    const model=new T.Group();model.add(new T.Mesh(new T.TubeGeometry(spine,42,.12,8,false)));
    host.models.serpent=lib.buildSerpentGeometry(model,{ghosts:8});
  }
  const manager=new lib.AbilityManager(host);
  const origin=new T.Vector3(line?-4.5:0,0,0), dir=new T.Vector3(1,0,0);
  const curve=new T.CatmullRomCurve3([origin,new T.Vector3(-1,0,-.65),new T.Vector3(2,0,.45),new T.Vector3(4.5,0,0)]);
  const effect=lib.avatar?manager.cast(curve,key):manager.cast(origin,dir,line?9:0,key);
  if(!effect)throw new Error('Source ability refused cast');
  const cfg=config.settings[key];
  const length=Math.min(8,Math.max(1.4,effect.duration??((cfg?.lifetime??1.2)+(cfg?.charge??0)+1.1)));
  let time=0;
  for(let i=0;i<cols*rows;i++){
    const to=length*(.035+.92*i/(cols*rows-1));
    while(time+1e-7<to){
      const dt=Math.min(1/30,to-time);time+=dt;
      frame.uTime.value=time; if(frame.uDelta)frame.uDelta.value=dt;
      manager.update(dt);parts.flush();decals.update(dt);fissures?.update(dt);bursts.update(dt);lights.update(dt);
    }
    renderer.render(scene,camera);
    ctx.drawImage(canvas,i%cols*size,Math.floor(i/cols)*size,size,size);
  }
  const {data}=ctx.getImageData(0,0,sheet.width,sheet.height);
  let pixels=0;
  for(let i=0;i<data.length;i+=4)if(Math.max(data[i],data[i+1],data[i+2])>20)pixels++;
  if(pixels<80)throw new Error('No visible source effect in rendered frames: '+pixels);
  return {pixels,image:sheet.toDataURL('image/webp',.9).split(',')[1]};
}

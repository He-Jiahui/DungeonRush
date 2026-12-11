import {ACESFilmicToneMapping,Color,LinearFilter,MeshStandardNodeMaterial,PerspectiveCamera,RenderPipeline,SRGBColorSpace,TextureLoader,UnsignedByteType} from 'three/webgpu';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
import {bloom} from 'three/addons/tsl/display/BloomNode.js';
import {convertToTexture,pass,positionWorld,renderOutput,texture,uniform,vec4,wgslFn} from 'three/tsl';
import {gradeNode} from '../../../references/VFXPlayground2Gen2ThreeJS/src/postprocessing/gradeNode.js';
import {Ground as BendingGround} from 'casting-source/bending/world/Ground.js';
import {Environment as BendingEnvironment} from 'casting-source/bending/world/Environment.js';
import {DustMotes as BendingDust} from 'casting-source/bending/world/DustMotes.js';
import {settings as bendingSettings} from 'casting-source/bending/config/settings.js';
import {Ground as RuneGround} from 'casting-source/rune/world/Ground.js';
import {Environment as RuneEnvironment} from 'casting-source/rune/world/Environment.js';
import {DustMotes as RuneDust} from 'casting-source/rune/world/DustMotes.js';
import {settings as runeSettings} from 'casting-source/rune/config/settings.js';
import {authoredMaterial,syncPipelineState} from './combat-materials';
import {pointSpriteMesh} from './point-sprites';
import programs from './generated/court-materials.json';
import manifest from '../../../assets/combat-stages/apps.json';

const courts={
  'bending-yard':{Ground:BendingGround,Environment:BendingEnvironment,Dust:BendingDust,settings:bendingSettings,programs:programs.courts.bending},
  'rune-court':{Ground:RuneGround,Environment:RuneEnvironment,Dust:RuneDust,settings:runeSettings,programs:programs.courts.rune},
};
const stageFunctions=new WeakMap();
function createFloor(ground,indices){
  const source=ground.material;
  const material=new MeshStandardNodeMaterial();
  material.metalness=source.metalness;
  material.normalMap=source.normalMap;material.normalScale.copy(source.normalScale);
  material.aoMap=source.aoMap;
  const color=uniform(source.color,'color');
  const roughness=uniform(source.roughness);
  const stage=programs.stages[source.map?indices.mappedFloor:indices.floor];
  const args={in_vGroundWorld:positionWorld,arg_drFloorColor:source.map?texture(source.map).rgb.mul(color):color,
    arg_drRoughness:source.roughnessMap?texture(source.roughnessMap).g.mul(roughness):roughness};
  for(const u of stage.uniforms){
    if(args['arg_'+u.name])continue;
    const box=ground.uniforms[u.name];
    args['arg_'+u.name]=uniform(box.value,box.value?.isColor?'color':u.type).onRenderUpdate(()=>box.value);
  }
  if(!stageFunctions.has(stage))stageFunctions.set(stage,wgslFn(stage.wgsl));
  const surface=stageFunctions.get(stage)(args).toVar('courtStone');
  material.colorNode=surface.rgb;material.roughnessNode=surface.a;
  material.name='Court stone';
  ground.mesh.material=material;
  return material;
}

import {sceneOutput} from './scene-output';

export async function openCastingCourt(renderer,signal,overlay,id,graphics={}){
  signal.throwIfAborted();
  const spec=courts[id],settings=spec.settings;
  const host={gl:renderer},camera=new PerspectiveCamera(62,1,.1,400);
  camera.coordinateSystem=renderer.coordinateSystem;camera.layers.enable(1);
  const env=new spec.Environment(host,camera),scene=env.scene;
  const ground=new spec.Ground(env),dust=new spec.Dust();
  const asset=url=>{
    const name=url.replace(/^\.\//,''),hash=manifest[id].assets[name];
    if(!hash)throw Error(`Missing ${id} asset ${name}`);
    return new URL(`scenes/combat-apps/data/${hash.slice(0,20)}.${name.split('.').pop()}`,document.baseURI).href;
  };
  const indices=spec.programs;
  const motes=authoredMaterial({name:'Court dust',vertex:programs.stages[indices.dustVertex],fragment:programs.stages[indices.dustFragment]},dust.material);
  syncPipelineState(motes,dust.material);
  const sprites=pointSpriteMesh(dust.points,motes);
  scene.add(ground.mesh,sprites);
  const scenePass=pass(scene,camera,{samples:0}),color=scenePass.getTextureNode('output');
  const drawScene=scenePass.updateBefore.bind(scenePass);
  scenePass.updateBefore=nodeFrame=>{drawScene(nodeFrame);overlay(scenePass.renderTarget,camera);};
  const post=settings.post,glow=bloom(color,post.enabled?3*post.bloomStrength:0,post.bloomRadius,post.bloomThreshold);
  const display=convertToTexture(renderOutput(vec4(color.rgb.add(glow.rgb),1),ACESFilmicToneMapping,SRGBColorSpace),null,null,
    {type:UnsignedByteType,depthBuffer:false,minFilter:LinearFilter,magFilter:LinearFilter});
  const grade={uTime:uniform(0),uAberration:uniform(post.chromaticAberration),uVignette:uniform(post.vignette),
    uContrast:uniform(post.contrast),uSaturation:uniform(post.saturation),uTemperature:uniform(post.temperature),
    uLift:uniform(post.lift),uGain:uniform(post.gain),uGrain:uniform(post.grain),uFlashStrength:uniform(0),uFlashColor:uniform(new Color(1,1,1))};
  const pipeline=new RenderPipeline(renderer,gradeNode(display,grade));
  pipeline.outputColorTransform=false;
  const outputSettings=sceneOutput(pipeline,color,graphics);
  let floorMaterial;
  function dispose(){
    outputSettings.dispose();
    pipeline.dispose();glow.dispose();display.renderTarget?.dispose();display.dispose();scenePass.dispose();
    floorMaterial?.dispose();dust.dispose();motes.dispose();ground.dispose();env.dispose();scene.clear();
  }
  try{
    const textureLoader=new TextureLoader();
    const jobs=await Promise.allSettled([new HDRLoader().loadAsync(asset('hdri/spruit_sunrise.hdr')).then(async hdr=>{
      if(signal.aborted){hdr.dispose();return;}
      await env.loadEnvironment(hdr);
    }),ground.loadTextures?.({loadTexture:url=>textureLoader.loadAsync(asset(url))})]);
    for(const job of jobs)if(job.status==='rejected')throw job.reason;
    signal.throwIfAborted();
    floorMaterial=createFloor(ground,indices);
    env.update();
    const previous=renderer.getRenderTarget();
    try{
      renderer.setRenderTarget(scenePass.renderTarget);
      await renderer.compileAsync(scene,camera);
    }finally{renderer.setRenderTarget(previous);}
    signal.throwIfAborted();
    return {camera,env,target:scenePass.renderTarget,dispose,render(dt,t,player){
      const exposure=renderer.toneMappingExposure;
      try{
        renderer.toneMappingExposure=post.exposure;grade.uTime.value=t;
        env.setFocus(player.x,player.z);env.update();ground.update(t);
        dust.setPixelRatio(renderer.getPixelRatio());dust.update(t,player);
        sprites.visible=dust.points.visible;sprites.position.copy(dust.points.position);sprites.updateMatrix();
        outputSettings.update();pipeline.render();
      }finally{renderer.toneMappingExposure=exposure;}
    }};
  }catch(error){dispose();throw error;}
}

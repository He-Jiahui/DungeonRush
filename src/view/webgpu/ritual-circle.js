import {Color,PerspectiveCamera,Vector2,Vector3} from 'three/webgpu';
import {Environment} from 'ritual-source/world/Environment.js';
import {RuneCircle} from 'ritual-source/world/RuneCircle.js';
import {Ground} from 'ritual-source/world/Ground.js';
import {PlanarReflection} from 'ritual-source/world/PlanarReflection.js';
import {Candles} from 'ritual-source/world/Candles.js';
import {NpcField} from 'ritual-source/combat/DummyField.js';
import {DustMotes} from 'ritual-source/world/DustMotes.js';
import {PostProcessing} from 'ritual-source/postprocessing/PostProcessing.js';
import {AssetLoader} from 'ritual-source/loaders/AssetLoader.js';
import {settings} from 'ritual-source/config/settings.js';
import {frame} from 'ritual-source/core/FrameUniforms.js';
import manifest from '../../../assets/combat-stages/apps.json';
import {sceneOutput} from './scene-output';

export async function openRitualCircle(renderer,signal,overlay,_id,graphics={}){
  signal.throwIfAborted();
  const host={gl:renderer,getMaxAnisotropy:()=>renderer.getMaxAnisotropy()};
  const camera=new PerspectiveCamera(62,1,.1,400),size=new Vector2(),anchor=new Vector3();
  camera.coordinateSystem=renderer.coordinateSystem;
  camera.layers.enable(1);
  const env=new Environment(host,camera),scene=env.scene,assets=new AssetLoader();
  function assetURL(url){
    const name=url.replace(/^\.\//,''),hash=manifest['ritual-circle'].assets[name];
    if(!hash)throw Error('Missing ritual arena asset '+name);
    return new URL(`scenes/combat-apps/data/${hash.slice(0,20)}.${name.split('.').pop().toLowerCase()}`,document.baseURI).href;
  }
  const runes=new RuneCircle(host.getMaxAnisotropy()),reflection=new PlanarReflection(host);
  const ground=new Ground(env,runes,reflection),candles=new Candles(),npcs=new NpcField(env),dust=new DustMotes();
  scene.add(ground.group,candles.group,npcs.group,dust.points);
  runes.glowScale=settings.character.runeGlow??.3;
  npcs.group.visible=settings.npcs.enabled;
  const post=new PostProcessing(host,scene,camera),pass=post.scenePass;
  pass.options.samples=4;pass.renderTarget.samples=4;
  const outputSettings=sceneOutput(post.pipeline,pass.getTextureNode('output'),graphics);
  const renderWorld=pass.updateBefore.bind(pass);
  pass.updateBefore=nodeFrame=>{renderWorld(nodeFrame);overlay(pass.renderTarget,camera);};
  const flash={strength:0,color:new Color(1,1,1)};
  function dispose(){
    outputSettings.dispose();
    for(const resource of [post,dust,npcs,candles,ground,reflection,runes,env])resource.dispose();
    scene.clear();
  }
  try{
    // Finish all pending loads before disposing a failed or superseded entry.
    const results=await Promise.allSettled([
      assets.loadHDR(assetURL('./hdri/spruit_sunrise.hdr')).then(async hdr=>{
        if(signal.aborted){hdr.dispose();return;}
        await env.loadEnvironment(hdr);frame.uEnvMap.value=env.equirect;
      }),ground.loadTextures({loadTexture:url=>assets.loadTexture(assetURL(url))}),
      npcs.load({loadFBX:url=>assets.loadFBX(assetURL(url)),settled:()=>assets.settled()})
    ]);
    for(const result of results)if(result.status==='rejected')throw result.reason;
    signal.throwIfAborted();
    const shadows=renderer.shadowMap.enabled;
    try{renderer.shadowMap.enabled=graphics.shadows??true;await post.compileAsync();}
    finally{renderer.shadowMap.enabled=shadows;}
    signal.throwIfAborted();
    return {camera,target:pass.renderTarget,env,dispose,render(dt,t,player){
      const exposure=renderer.toneMappingExposure,shadow=renderer.shadowMap.enabled,previous=renderer.getRenderTarget();
      try{
        renderer.shadowMap.enabled=graphics.shadows??true;renderer.toneMappingExposure=settings.post.exposure;
        renderer.getSize(size);
        const ratio=renderer.getPixelRatio();
        post.setSize(size.x,size.y,ratio);reflection.setSize(size.x,size.y,ratio);dust.setPixelRatio(ratio);
        anchor.set(player.x,player.y??0,player.z);
        frame.uTime.value=t;frame.uDelta.value=dt;frame.uCameraNear.value=camera.near;frame.uCameraFar.value=camera.far;
        frame.uShaderIntensity.value=settings.global.shaderIntensity;frame.uGlobalGlow.value=settings.global.glow;
        env.setFocus(anchor.x,anchor.z);env.update();env.updateSky(t);
        runes.update(t);candles.update(t);ground.update(t);dust.update(t,anchor);npcs.update(dt,anchor);
        env.sun.castShadow=renderer.shadowMap.enabled;
        env.sun.shadow.needsUpdate=env.sun.castShadow;
        reflection.render(scene,camera,[ground.mesh]);
        post.sync(t,flash);outputSettings.update();post.render();
      }finally{
        renderer.shadowMap.enabled=shadow;renderer.toneMappingExposure=exposure;renderer.setRenderTarget(previous);
      }
    }};
  }catch(error){dispose();throw error;}
}

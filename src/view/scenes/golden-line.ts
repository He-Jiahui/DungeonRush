import * as THREE from 'three';
import {assets_golden_line_navigation as site} from '../../objects/gameplayResources';
import type { NativeFrame } from '../webgpu/frame';
import { launchBackend } from '../renderCanvas';
import type { DungeonLayout } from '../../core/types';
import type { StandaloneGraphics, StandaloneScene } from './standalone';
import { CanvasFxaa } from './canvas-fxaa';
import { TerrainReceiver } from '../terrainReceiver';

interface NativeRide {
  renderer: { domElement: HTMLCanvasElement };
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  cameraman: { frame: (ctx: unknown, dt: number, originZ: number) => boolean; truePosition: THREE.Vector3 };
  world: {track:{sOfZ(z:number):number}};
  streamer: {setFocus(...z:number[]):void};
  lighting: {sun:THREE.DirectionalLight; hemi:THREE.HemisphereLight; cameraChanged():void};
  tod: {set(time:number):void;update(seconds:number):void};
  dungeon: {stop():void; resetShot():void; step(dt:number):void; render():void; state:{sFront:number;time:number;speed:number;jumped:boolean;snapExposure:boolean;envDirty:boolean}};
}

// The ride allocates its house batches at entry but fills them much later.
// Link against the live lighting layout without submitting any instances.
export function drawWithEmptyHouses(scene:THREE.Scene, draw:()=>void) {
  const batches=scene.children.filter(object=>{
    const mesh=object as THREE.InstancedMesh;
    return mesh.isInstancedMesh && mesh.count===0 && mesh.frustumCulled && mesh.name.startsWith('houses-');
  });
  for(const mesh of batches)mesh.frustumCulled=false;
  try { draw(); }
  finally { for(const mesh of batches)mesh.frustumCulled=true; }
}

function driveRide(ride:NativeRide,key:THREE.DirectionalLight,sky:THREE.HemisphereLight,primeHouses=false){
  let camera:THREE.PerspectiveCamera|undefined, lastClock:number|undefined, elapsed=0;
  const originalFocus=ride.streamer.setFocus.bind(ride.streamer);
  ride.streamer.setFocus=(trainZ)=>{
    const eyeZ=(camera?.position.z??site.spawn.z)+site.origin[1];
    // The original train focus already covers the player in the same 200 m terrain chunk.
    if(Math.floor(eyeZ/200)===Math.floor(trainZ/200)) originalFocus(trainZ);
    else originalFocus(eyeZ,trainZ);
  };
  ride.cameraman.frame=(_ctx,_dt,originZ)=>{
    if(!camera)return false;
    const lens=ride.camera;
    ride.cameraman.truePosition.set(camera.position.x+site.origin[0], camera.position.y,camera.position.z+site.origin[1]);
    lens.position.copy(ride.cameraman.truePosition);
    lens.position.z-=originZ;
    lens.quaternion.copy(camera.quaternion);
    const changed=lens.fov!==camera.fov || lens.aspect!==camera.aspect || lens.near!==camera.near;
    lens.fov=camera.fov; lens.aspect=camera.aspect; lens.near=camera.near;
    if(changed)lens.updateProjectionMatrix();
    return changed;
  };
  return (next:THREE.PerspectiveCamera,dt:number,worldTime?:number)=>{
    camera=next;
    elapsed=worldTime??elapsed+dt;
    const state=ride.dungeon.state;
    let advance=lastClock===undefined?0:elapsed-lastClock;
    const seek=lastClock===undefined || advance<0 || advance>1;
    if(seek) {
      // Late joiners start at the same source daylight as the host. The upstream
      // clock uses piecewise rates; cross their boundaries in short steps on seeks.
      ride.tod.set(.1);
      for(let t=0;t<Math.min(elapsed,3600);t++) ride.tod.update(Math.min(1,elapsed-t));
      advance=0;
    }
    lastClock=elapsed;
    state.speed=18;
    if(seek) {
      state.time=elapsed;
      state.sFront=ride.world.track.sOfZ(1675)+18*elapsed;
      // Upstream compose invalidates the temporal sky probe, primes steam history
      // and snaps the cut-dependent plume direction at the new time and camera.
      ride.dungeon.resetShot();
      state.jumped=state.envDirty=state.snapExposure=true;
    }
    // The smoke emitter subdivides at 240 Hz using ceil(dt / substep).
    // Reconstruct exact host ticks so round-off in two timestamps cannot add a fifth smoke step.
    const frames=advance*60, wholeFrames=Math.round(frames);
    if(Math.abs(frames-wholeFrames)<1e-7)advance=wholeFrames/60;
    const steps=Math.max(1,Math.ceil(advance*60-1e-7));
    for(let tick=0;tick<steps;tick++)ride.dungeon.step(advance/steps);
    const {sun,hemi}=ride.lighting;
    key.position.copy(sun.position).sub(sun.target.position);
    key.color.copy(sun.color);key.intensity=sun.intensity;
    sky.color.copy(hemi.color);sky.groundColor.copy(hemi.groundColor);sky.intensity=hemi.intensity;
    if(primeHouses){
      primeHouses=false;
      drawWithEmptyHouses(ride.scene,()=>ride.dungeon.render());
    } else ride.dungeon.render();
  };
}

// The ride shares materials between ballast and entire buildings. Select the
// actual draw batches, never a material, a whole vegetation group or all props.
function isMeadowDetail(name:string) {
  return name.startsWith('veg-grass-') || name==='veg-reeds' || name==='portal-grass' ||
    name==='ballast-stones' || name==='ballast-grit-far' || name==='ballast-toe-far';
}

/** Render small cover against the fully drawn opaque scene, without replacing
 * the ground depth needed by the projected cues. Works with MSAA too. */
export function meadowDepth(scene:THREE.Scene, camera:THREE.Camera) {
  const installed=new Map<THREE.Object3D,()=>void>();
  function install(object:THREE.Object3D) {
    if (!isMeadowDetail(object.name) || installed.has(object)) return;
    // Keep the ride's node graphs intact. Only change depth state during this
    // batch, since the next mesh may share the same material.
    const {onBeforeRender:before,onAfterRender:after,renderOrder}=object;
    let write=true;
    object.onBeforeRender=function(...args) {
      before.apply(this,args);
      if (args[2]!==camera) return;
      const material=args[4];
      write=material.depthWrite;
      material.depthWrite=false;
    };
    object.onAfterRender=function(...args) {
      if (args[2]===camera) args[4].depthWrite=write;
      after.apply(this,args);
    };
    object.renderOrder=1000-renderOrder;
    installed.set(object,()=>{
      object.onBeforeRender=before;
      object.onAfterRender=after;
      object.renderOrder=renderOrder;
    });
  }
  scene.children.forEach(install);
  const added=({child}:{child:THREE.Object3D})=>install(child);
  const removed=({child}:{child:THREE.Object3D})=>{
    installed.get(child)?.();
    installed.delete(child);
  };
  scene.addEventListener('childadded',added);
  scene.addEventListener('childremoved',removed);
  return ()=>{
    scene.removeEventListener('childadded',added);
    scene.removeEventListener('childremoved',removed);
    for (const reset of installed.values()) reset();
    installed.clear();
  };
}

/** Only the separate WebGL preview canvas needs a stand-in for native terrain. */
export function goldenLineFloor(layout:DungeonLayout) {
  const positions:number[]=[];
  const indices:number[]=[];
  for(let z=0;z<layout.rows;z++) for(let x=0;x<layout.cols;x++) {
    const i=z*layout.cols+x;
    positions.push(x+.5,layout.elevation?.[i]??0,z+.5);
    if(x+1<layout.cols && z+1<layout.rows && [i,i+1,i+layout.cols,i+layout.cols+1].every(j=>!layout.solid[j]))
      indices.push(i,i+layout.cols,i+1,i+1,i+layout.cols,i+layout.cols+1);
  }
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mat=new THREE.MeshStandardMaterial({color:0x857746,polygonOffset:true,polygonOffsetFactor:2,polygonOffsetUnits:2});
  const ground=new THREE.Mesh(geometry,mat);
  ground.renderOrder=-1000;
  return ground;
}

export function nativeGoldenLine(layout:DungeonLayout,content:THREE.Scene,frame:NativeFrame,effects:(camera:THREE.PerspectiveCamera)=>void):StandaloneScene{
  const abort=new AbortController(), lens=new THREE.PerspectiveCamera();
  const sun=new THREE.DirectionalLight(),sky=new THREE.HemisphereLight();
  content.add(sun,sun.target,sky);
  const receiver=new TerrainReceiver(layout);
  let restoreDetails:(()=>void)|undefined, ride:NativeRide|undefined;
  let entryTarget:THREE.RenderTarget|undefined;
  let draw:ReturnType<typeof driveRide>|undefined,close:(()=>void)|undefined;
  const overlay=(target:THREE.RenderTarget,source:THREE.PerspectiveCamera)=>{
    lens.near=source.near;
    lens.far=source.far;
    lens.coordinateSystem=source.coordinateSystem;
    lens.projectionMatrix.copy(source.projectionMatrix);
    lens.projectionMatrixInverse.copy(source.projectionMatrixInverse);
    frame.drawOverlay(target,null,content,lens,()=>effects(lens));
    // Read the completed frame's visible LODs and floating origin for the next frame.
    if (ride) receiver.update(ride.scene,site.origin[0],Math.round(source.position.z-lens.position.z));
  };
  const ready=import(new URL('hd/fx-native/goldenline.mjs',document.baseURI).href)
    .then(mod=>frame.enqueueWarm(async()=>{
      if(abort.signal.aborted)return;
      const result=await mod.openGoldenLine(frame.renderer,abort.signal,overlay,frame.graphics);
      if(abort.signal.aborted){result.dispose();return;}
      close=result.dispose;
      await frame.prepareSpellPasses(result.target);
      if(abort.signal.aborted)return;
      entryTarget=result.target;
      ride=result.ride;
      restoreDetails=meadowDepth(result.ride.scene,result.ride.camera);
      const drive=driveRide(result.ride,sun,sky,!!frame.surfaceTextures);
      draw=(camera,dt,t)=>{result.updateOutput();drive(camera,dt,t);};
    })).catch(error=>{if(!abort.signal.aborted)throw error;});
  void ready.catch(()=>{});
  return {
    ready,
    get entryTarget(){return entryTarget;},
    draw(camera,dt,t){
      lens.position.copy(camera.position);
      lens.quaternion.copy(camera.quaternion);
      lens.aspect=camera.aspect;lens.fov=camera.fov;
      draw?.(camera,dt,t);
    },
    resize(){/* driveRide updates the source lens and cascades as the game camera changes. */},
    dispose(){
      abort.abort();restoreDetails?.();receiver.dispose();close?.();content.remove(sun,sun.target,sky);
      sun.dispose();sky.dispose();
    }
  };
}

/** Both APIs render into their own native canvas. The WebGPU layer receives the player's world camera;
 * WebGL draws party, enemies and tells against the source heightfield in its own depth buffer. */
export function createGoldenLineScene(layout:DungeonLayout, content:THREE.Scene, renderer:THREE.WebGLRenderer): StandaloneScene {
  const canvas=renderer.domElement;
  // The release LAN server sends frame-ancestors 'none' for every response, including scene HTML.
  const hosted = !!document.querySelector('meta[name="dungeonrush-lan"]');
  const frame=hosted ? document.createElement('div') : document.createElement('iframe');
  frame.title='Golden Line';
  frame.setAttribute('aria-hidden','true');
  frame.tabIndex=-1;
  if(frame instanceof HTMLIFrameElement) frame.allow='webgpu';
  frame.dataset.goldenLine='';
  frame.style.cssText='position:fixed;inset:0;width:100%;height:100%;border:0;pointer-events:none';
  canvas.before(frame);
  const abort=new AbortController();
  type Backdrop = NativeRide & {setGraphics(options:StandaloneGraphics,pixelRatio:number):void};
  let native: Backdrop | undefined, drawRide:ReturnType<typeof driveRide>|undefined;
  let graphics:StandaloneGraphics|undefined;
  let fxaa:CanvasFxaa|undefined;
  const ground = goldenLineFloor(layout);
  const {geometry, material:mat} = ground;
  const key=new THREE.DirectionalLight(0xffe5ba,2.2), sky=new THREE.HemisphereLight(0xdde4ef,0xb9a578,1.3);
  key.position.set(40,30,65);
  content.add(ground,key,sky,key.target);
  frame.dataset.status='loading';
  function fail(reason:unknown) {
    if(abort.signal.aborted)return;
    native=undefined;
    mat.colorWrite=true;
    frame.dataset.status='fallback';
    frame.title=`Golden Line: ${String(reason)}`;
    frame.style.visibility='hidden';
  }
  async function open() {
    if(!navigator.gpu || launchBackend(location.search,'tool')==='webgl2')throw Error('WebGPU unavailable or disabled');
    const root=new URL('hd/golden-line/',document.baseURI);
    let ride: Backdrop;
    if (frame instanceof HTMLIFrameElement) {
      ride=await new Promise<Backdrop>((resolve,reject)=>{
        frame.addEventListener('load',()=>{
          const ready=(frame.contentWindow as (Window & {goldenReady?:Promise<Backdrop>}) | null)?.goldenReady;
          if(ready)ready.then(resolve,reject);
          else reject(Error('Golden Line frame did not start'));
        },{once:true,signal:abort.signal});
        abort.signal.addEventListener('abort',()=>reject(abort.signal.reason),{once:true});
        frame.src=new URL('index.html',root).href;
      });
    } else {
      const player=await import(new URL('player.mjs',root).href);
      if(abort.signal.aborted)return;
      ride=await player.mountGoldenLine(frame,abort.signal);
    }
    if(abort.signal.aborted)return;
    ride.dungeon.stop();
    if(graphics)ride.setGraphics(graphics,renderer.getPixelRatio());
    drawRide=driveRide(ride,key,sky);
    native=ride;mat.colorWrite=false;
    frame.dataset.status='webgpu';
  }
  const ready = open().catch(fail);
  const previousColor=new THREE.Color();
  return {
    ready,
    setGraphics(options) {
      graphics=options;
      native?.setGraphics(options,renderer.getPixelRatio());
      if (options.edgeAA==='fxaa') fxaa??=new CanvasFxaa();
      else { fxaa?.dispose();fxaa=undefined; }
    },
    draw(next:THREE.PerspectiveCamera,dt:number,worldTime?:number) {
      if(native) {
        try {
          drawRide!(next,dt,worldTime);
        } catch(err) {fail(err);}
      }
      const bg=content.background,alpha=renderer.getClearAlpha();
      renderer.getClearColor(previousColor);
      content.background=null;
      renderer.setClearColor(native?0:0x9bb2c7,native?0:1);
      try {renderer.render(content,next);fxaa?.draw(renderer);} finally {content.background=bg;renderer.setClearColor(previousColor,alpha);}
    },
    resize(width,height) {
      frame.style.width=width+'px';frame.style.height=height+'px';
      if(graphics)native?.setGraphics(graphics,renderer.getPixelRatio());
    },
    dispose() {
      abort.abort();
      frame.remove();
      fxaa?.dispose();
      native=undefined;
      content.remove(ground,key,sky,key.target);
      mat.dispose();geometry.dispose();key.dispose();sky.dispose();
    },
  } as StandaloneScene;
}

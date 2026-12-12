import * as THREE from 'three';
import type { StandaloneGraphics, StandaloneScene } from './standalone';
import { launchBackend } from '../renderCanvas';
import {assets_combat_stages_navigation as stages} from '../../objects/gameplayResources';

interface SourceApp {
  camera: THREE.PerspectiveCamera;
  renderer: {gl: THREE.WebGLRenderer; backend?:string; targetPixelRatio():number; handleResize():void};
  dungeonOutput:{setGraphics(options:StandaloneGraphics):void;dispose():void};
  scene: THREE.Scene;
  rig:{update:()=>void};
  time:{tick:()=>number};
  elapsed:number;
  frame():void;
  stop():void;
  hud?:{update:(...args:unknown[])=>void};
  clearEffects?():void;
  setShowcase?(enabled:boolean,options:object):void;
  character?:{root:THREE.Object3D;position:THREE.Vector3};
  enemies?:{group:THREE.Object3D};
  aim?:{object3D:THREE.Object3D};
  npcs?:{group:THREE.Object3D};
  dummies?:{group:THREE.Object3D};
  ground:{group?:THREE.Group;mesh:THREE.Mesh};
  candles?:{group:THREE.Group};
  environment:{sun?:THREE.DirectionalLight;hemi?:THREE.HemisphereLight};
}
type StageWindow = Window & {__stageReady?:boolean;__stageError?:string;app?:SourceApp};

export function combatStage(id:string,content:THREE.Scene,renderer:THREE.WebGLRenderer):StandaloneScene|null {
  if(!Object.hasOwn(stages,id))return null;
  const {origin}=stages[id as keyof typeof stages];
  const html=new URL(`scenes/combat-apps/${id}/stage.html`,document.baseURI);
  const frame=document.createElement('iframe');
  frame.dataset.dungeonStage=id;
  frame.title=id;frame.tabIndex=-1;frame.allow='webgpu';frame.setAttribute('aria-hidden','true');
  frame.style.cssText='position:absolute;inset:0;border:0;width:100%;height:100%;pointer-events:none';
  renderer.domElement.before(frame);
  const abort=new AbortController(), savedColor=new THREE.Color();
  const foreground=new THREE.Scene(),depthMaterial=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,colorWrite:false});
  const sky=new THREE.HemisphereLight(),sun=new THREE.DirectionalLight();
  const props=new THREE.Group();
  props.position.set(-origin[0],0,-origin[1]);
  foreground.add(props);
  let actorLayerReady=false, app:SourceApp|undefined, elapsed=0, dt=0;
  let graphics:StandaloneGraphics|undefined;
  let template='', backend:'auto'|'webgl2'='auto';
  const dualBackend=id==='ritual-circle';
  let finishBoot!: () => void, failBoot!: (reason: unknown) => void;
  const ready = new Promise<void>((resolve,reject) => { finishBoot = resolve; failBoot = reject; });
  void ready.catch(() => {}); // Live LAN sessions do not await the local entry dialog.
  const sceneStyle='body > :not(canvas),body::after,body::before{display:none!important}canvas{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;visibility:visible!important}';

  function prepare(native:SourceApp){
    app=native;
    native.stop();
    native.renderer.targetPixelRatio=()=>renderer.getPixelRatio();
    native.renderer.handleResize();
    if(graphics)native.dungeonOutput.setGraphics(graphics);
    if(native.hud)native.hud.update=()=>{};
    native.setShowcase?.(false,{silent:true,skipLazyLoad:true});native.clearEffects?.();
    native.rig.update=()=>{};native.time.tick=()=>dt;
    for(const o of [native.character?.root,native.enemies?.group,native.aim?.object3D,...(id==='ritual-circle'?[]:[native.npcs?.group,native.dummies?.group])]){
      if(o)o.visible=false;
    }
    const doc=frame.contentDocument!,canvas=native.renderer.gl.domElement;
    doc.body.append(canvas);
    for(const obj of [native.ground.group??native.ground.mesh,native.candles?.group]){
      if(!obj)continue;
      obj.updateWorldMatrix(true,true);
      obj.traverse(child=>{
        const mesh=child as THREE.Mesh;
        if(!mesh.isMesh||!mesh.visible||(mesh as THREE.InstancedMesh).isInstancedMesh)return;
        const mats=Array.isArray(mesh.material)?mesh.material:[mesh.material];
        if(mats.every(m=>m.transparent||!m.depthWrite))return;
        const positions=mesh.geometry.getAttribute('position');
        if(!positions)return;
        const vertices=new Float32Array(positions.count*3);
        for(let i=0;i<positions.count;i++){
          vertices[i*3]=positions.getX(i);vertices[i*3+1]=positions.getY(i);vertices[i*3+2]=positions.getZ(i);
        }
        // The renderers live in different browser realms. Recreate the position/index
        // buffers locally so WebGL's typed-array checks see this renderer's constructors.
        const geometry=new THREE.BufferGeometry();
        geometry.setAttribute('position',new THREE.BufferAttribute(vertices,3));
        const index=mesh.geometry.getIndex();if(index)geometry.setIndex(Array.from(index.array));
        const proxy=new THREE.Mesh(geometry,depthMaterial);
        proxy.matrix.copy(mesh.matrixWorld);proxy.matrixAutoUpdate=false;proxy.renderOrder=-10000;props.add(proxy);
      });
    }
    const sourceSun=native.environment.sun,sourceSky=native.environment.hemi;
    if(sourceSun){sun.color.copy(sourceSun.color);sun.intensity=sourceSun.intensity;sun.position.copy(sourceSun.position).sub(sourceSun.target.position);}
    if(sourceSky){sky.color.copy(sourceSky.color);sky.groundColor.copy(sourceSky.groundColor);sky.intensity=sourceSky.intensity;}
    foreground.add(content,sun,sky);actorLayerReady=true;
    frame.dataset.backend=native.renderer.backend || 'webgl2';
    finishBoot();
  }
  function clearSource() {
    app?.stop();app?.dungeonOutput.dispose();app=undefined;actorLayerReady=false;
    props.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});
    props.clear();
    delete frame.dataset.rendered;
  }
  function fail(reason:unknown) {
    if(abort.signal.aborted)return;
    clearSource();
    if(dualBackend && backend==='auto' && template) {
      backend='webgl2';boot();
      return;
    }
    frame.dataset.backend='unavailable';
    failBoot(reason);
    console.error('Combat arena failed to initialize',id,reason);
  }
  function boot() {
    const launcher=new URL('resolve.mjs',html);
    frame.addEventListener('load',()=>{
      const loaded=frame.contentDocument;
      const check=()=>{
        if(abort.signal.aborted || loaded!==frame.contentDocument)return;
        const w=frame.contentWindow as StageWindow|null;
        if(w?.__stageError){fail(w.__stageError);return;}
        if(w?.__stageReady&&w.app){try{prepare(w.app);}catch(e){fail(e);}return;}
        requestAnimationFrame(check);
      };
      check();
    },{once:true,signal:abort.signal});
    frame.srcdoc=template.replace(/<html\b/i,`<html data-backend="${backend}"`).replace('</head>',`<style>${sceneStyle}</style></head>`)
      .replace('</body>',`<script type="module" src="${launcher.href}"></script></body>`);
  }
  fetch(html,{signal:abort.signal}).then(async r=>{
    if(!r.ok)throw Error(`${r.status} ${html.pathname}`);
    template=await r.text();
    if(abort.signal.aborted)return;
    if(!navigator.gpu || launchBackend(location.search,'tool')==='webgl2')backend='webgl2';
    boot();
  }).catch(fail);
  return {
    ready, foreground,
    setGraphics(options){graphics=options;app?.dungeonOutput.setGraphics(options);},
    draw(camera,delta,worldTime,player){
      if(!app||!actorLayerReady)return;
      dt=delta;elapsed=worldTime??elapsed+delta;
      const lens=app.camera;
      lens.position.copy(camera.position);lens.position.x+=origin[0];lens.position.z+=origin[1];
      lens.quaternion.copy(camera.quaternion);lens.fov=camera.fov;lens.aspect=camera.aspect;lens.updateProjectionMatrix();
      if(player&&app.character?.position)app.character.position.set(player.x+origin[0],player.y??0,player.z+origin[1]);
      app.elapsed=elapsed-dt;
      app.renderer.gl.shadowMap.enabled=renderer.shadowMap.enabled;
      try{app.frame();}catch(error){fail(error);return;}
      if(!frame.dataset.rendered)frame.dataset.rendered='true';
      const bg=content.background,alpha=renderer.getClearAlpha();renderer.getClearColor(savedColor);content.background=null;
      renderer.setClearColor(0,0);
      try{renderer.render(foreground,camera);}
      finally{renderer.setClearColor(savedColor,alpha);content.background=bg;}
    },
    resize(width,height){
      frame.style.width=`${width}px`;frame.style.height=`${height}px`;
      if(app && app.renderer.gl.getPixelRatio()!==renderer.getPixelRatio())app.renderer.handleResize();
    },
    dispose(){
      abort.abort();finishBoot();clearSource();frame.remove();foreground.remove(content);
      depthMaterial.dispose();sun.dispose();sky.dispose();
    },
  };
}

import * as THREE from 'three';
import type { StandaloneScene } from './standalone';
import stages from '../../../assets/combat-stages/navigation.json';

interface SourceApp {
  camera: THREE.PerspectiveCamera;
  renderer: {gl: THREE.WebGLRenderer};
  scene: THREE.Scene;
  rig:{update:()=>void};
  time:{tick:()=>number};
  elapsed:number;
  frame():void;
  stop():void;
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
  const props=new THREE.Group();
  props.position.set(-origin[0],0,-origin[1]);
  foreground.add(props);
  let actorLayerReady=false, app:SourceApp|undefined, failure:unknown, elapsed=0, dt=0;

  function prepare(native:SourceApp){
    app=native;
    native.stop();
    native.setShowcase?.(false,{silent:true,skipLazyLoad:true});native.clearEffects?.();
    native.rig.update=()=>{};native.time.tick=()=>dt;
    for(const o of [native.character?.root,native.enemies?.group,native.aim?.object3D,...(id==='ritual-circle'?[]:[native.npcs?.group,native.dummies?.group])]){
      if(o)o.visible=false;
    }
    const doc=frame.contentDocument!,canvas=native.renderer.gl.domElement;
    doc.body.append(canvas);
    const style=doc.createElement('style');
    style.textContent='body > :not(canvas),body::after,body::before{display:none!important}canvas{position:fixed!important;inset:0!important;width:100%!important;height:100%!important;visibility:visible!important}';
    doc.head.append(style);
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
    const sky=new THREE.HemisphereLight(),sun=new THREE.DirectionalLight();
    const sourceSun=native.environment.sun,sourceSky=native.environment.hemi;
    if(sourceSun){sun.color.copy(sourceSun.color);sun.intensity=sourceSun.intensity;sun.position.copy(sourceSun.position).sub(sourceSun.target.position);}
    if(sourceSky){sky.color.copy(sourceSky.color);sky.groundColor.copy(sourceSky.groundColor);sky.intensity=sourceSky.intensity;}
    foreground.add(content,sun,sky);actorLayerReady=true;
  }
  fetch(html,{signal:abort.signal}).then(async r=>{
    if(!r.ok)throw Error(`${r.status} ${html.pathname}`);
    const text=await r.text();
    if(abort.signal.aborted)return;
    const launcher=new URL('resolve.mjs',html);
    frame.srcdoc=text.replace('</body>',`<script type="module" src="${launcher.href}"></script></body>`);
    const check=()=>{
      if(abort.signal.aborted)return;
      const w=frame.contentWindow as StageWindow|null;
      if(w?.__stageError){failure=Error(w.__stageError);return;}
      if(w?.__stageReady&&w.app){try{prepare(w.app);}catch(e){failure=e;}return;}
      requestAnimationFrame(check);
    };
    check();
  }).catch(e=>{if(!abort.signal.aborted)failure=e;});
  return {
    draw(camera,delta,worldTime,player){
      if(failure)throw failure;
      if(!app||!actorLayerReady)return;
      dt=delta;elapsed=worldTime??elapsed+delta;
      const lens=app.camera;
      lens.position.copy(camera.position);lens.position.x+=origin[0];lens.position.z+=origin[1];
      lens.quaternion.copy(camera.quaternion);lens.fov=camera.fov;lens.aspect=camera.aspect;lens.updateProjectionMatrix();
      if(player&&app.character?.position)app.character.position.set(player.x+origin[0],player.y??0,player.z+origin[1]);
      app.elapsed=elapsed-dt;app.frame();
      if(!frame.dataset.rendered)frame.dataset.rendered='true';
      const bg=content.background,alpha=renderer.getClearAlpha();renderer.getClearColor(savedColor);content.background=null;
      renderer.setClearColor(0,0);
      try{renderer.render(foreground,camera);}
      finally{renderer.setClearColor(savedColor,alpha);content.background=bg;}
    },
    resize(width,height){frame.style.width=`${width}px`;frame.style.height=`${height}px`;},
    dispose(){
      abort.abort();app?.stop();app=undefined;frame.remove();foreground.remove(content);
      props.traverse(o=>{if(o instanceof THREE.Mesh)o.geometry.dispose();});depthMaterial.dispose();
    },
  };
}

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { viewportControls } from '../timeline/viewportControls';
import { surfaceUniforms } from '../view/surfaces';
import type { NativeFrame } from '../view/webgpu/frame';
import { openWebGPUFrame } from '../view/renderCanvas';
import type { ClassKey } from '../core/types';
import { previewMotion } from '../view/characterMotion';
import { RigLibrary, type RigTemplate } from '../view/rig';
import type { UnitObject } from './catalog';
import {bakedMotions} from './motionData';
import {sourceModel} from './modelCatalog';
import {poseBaked} from './retargetMotion';
import {importedModels,instantiateModel} from './importedModel';

type Model = Pick<UnitObject, 'model' | 'player' | 'visual'>;
const rigs = new RigLibrary();
let paint: Promise<THREE.Texture> | undefined;
function paintMap() {
  return paint ??= new THREE.TextureLoader().loadAsync('./actors/character-paint.webp').then((map) => {
    map.colorSpace = THREE.SRGBColorSpace;
    return map;
  });
}

/** The inspector and motion thumbnails share the same meshes, material and camera framing. */
export class ModelStage {
  readonly canvas = document.createElement('canvas');
  private native?: NativeFrame;
  private opening?: Promise<void>;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(34, 1, 0.01, 300);
  private controls: OrbitControls;
  private actor = new THREE.Group();
  private material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, metalness: .025 });
  private glow = new THREE.MeshBasicMaterial({ vertexColors: true });
  private skeleton?: THREE.Skeleton;
  private rig?: RigTemplate;
  private helper?: THREE.SkeletonHelper;
  private imported?: Awaited<ReturnType<typeof instantiateModel>>;
  private generation=0;
  rootMotion=true;
  cameraPose(){return {position:this.camera.position.clone(),target:this.controls.target.clone()};}
  restoreCamera(pose:ReturnType<ModelStage['cameraPose']>){this.camera.position.copy(pose.position);this.controls.target.copy(pose.target);this.controls.update();this.render();}
  materials(){
    const values=new Set<string>();
    this.actor.traverse(o=>{if(o instanceof THREE.Mesh)for(const m of Array.isArray(o.material)?o.material:[o.material])values.add(m.name||m.type);});
    return [...values];
  }
  private marker = new THREE.Mesh(new THREE.SphereGeometry(.045,10,8), new THREE.MeshBasicMaterial({color:0xffce6d,depthTest:false}));
  bones() { return this.imported?.bones.map(b=>({name:b.name,parent:this.imported!.bones.indexOf(b.parent as THREE.Bone)}))??this.rig?.bones ?? []; }
  highlight(index: number) {
    this.marker.removeFromParent();
    (this.imported?.bones??this.skeleton?.bones)?.[index]?.add(this.marker); this.render();
  }
  showSkeleton(visible: boolean) { if (this.helper) this.helper.visible=visible; this.render(); }
  private radius = 1;
  private center = new THREE.Vector3();

  constructor(interactive = true) {
    this.controls = interactive ? viewportControls(this.camera, this.canvas, () => this.render()) : new OrbitControls(this.camera, this.canvas);
    this.controls.enabled = interactive;
    this.controls.enablePan = false;
    this.scene.background = new THREE.Color(0x20292b);
    this.scene.fog = new THREE.FogExp2(0x20292b, .032);
    this.scene.add(new THREE.GridHelper(60, 120, 0x65716a, 0x3a4646), this.actor);
    this.scene.add(new THREE.HemisphereLight(0xfff3df, 0x889ba9, 1.8));
    const light = new THREE.DirectionalLight(0xffe6cc, 2.5);
    light.position.set(-3, 5, 4);
    this.scene.add(light);
    const {uSurface, uGround} = surfaceUniforms();
    this.material.userData.paintedActor = {
      surface:uSurface.value, ground:uGround.value, rim:new THREE.Color(0), bodyCeiling:{value:100},
    };
    this.material.userData.contour = {value:0};
    this.canvas.setAttribute('aria-label', '角色模型预览');
  }
  private async open() {
    const frame = await openWebGPUFrame(this.canvas);
    frame.graphics.postEffects = false;
    frame.renderer.setSize(this.canvas.width, this.canvas.height, false);
    frame.bind(0);
    this.native = frame;
  }
  async show(model: Model) {
    const generation=++this.generation;
    this.opening ??= this.open().catch(error=>{this.opening=undefined;throw error;});
    const [texture] = await Promise.all([paintMap(), this.opening]);
    if(generation!==this.generation)return;
    this.actor.clear();
    this.imported?.dispose();this.imported=undefined;
    if (this.helper) { this.helper.removeFromParent(); this.helper.dispose(); }
    this.skeleton?.dispose();
    this.skeleton=undefined;
    const source=sourceModel(model.model),asset=importedModels.get(source);
    if(asset){
      const imported=await instantiateModel(asset);if(generation!==this.generation){imported.dispose();return;}
      this.imported=imported;this.actor.scale.setScalar(1);this.actor.add(imported.root);
      const box=new THREE.Box3().setFromObject(imported.root);box.getCenter(this.center);this.radius=Math.max(.12,box.getSize(new THREE.Vector3()).length()/2);
      this.helper=new THREE.SkeletonHelper(imported.root);this.helper.visible=false;this.scene.add(this.helper);this.frame();return;
    }
    const rig = this.rig = rigs.get(model.visual, model.player ? '' : model.model,
      model.player ? source as ClassKey : undefined,false,source);
    const bones = rig.bones.map((b) => {
      const bone = new THREE.Bone();
      bone.name=b.name;
      bone.position.copy(b.local);
      return bone;
    });
    rig.bones.forEach((b, i) => (b.parent < 0 ? this.actor : bones[b.parent]).add(bones[i]));
    const skeleton = this.skeleton = new THREE.Skeleton(bones, rig.inverses);
    if (this.controls.enabled) {
      this.helper = new THREE.SkeletonHelper(this.actor); this.helper.visible=false;
      this.scene.add(this.helper);
    }
    const map = rig.look ? texture : null;
    if (this.material.map !== map) {
      // The native actor material captures the atlas when the source is first mapped.
      this.material.dispose();
      this.material.map = map;
      this.material.needsUpdate = true;
    }
    for (const [geometry, material] of [[rig.body, this.material], [rig.glow, this.glow]] as const) {
      if (!geometry) continue;
      const mesh = new THREE.SkinnedMesh(geometry, material);
      mesh.bind(skeleton, new THREE.Matrix4());
      mesh.frustumCulled = false;
      this.actor.add(mesh);
    }
    const scale = model.visual.scale ?? 1;
    this.actor.scale.setScalar(scale);
    rig.body.computeBoundingSphere();
    const sphere = rig.body.boundingSphere!;
    this.radius = Math.max(.12, sphere.radius * scale);
    this.center.copy(sphere.center).multiplyScalar(scale);
    this.frame();
  }
  resize(width: number, height: number) {
    if (width < 1 || height < 1) return;
    if (this.native) this.native.renderer.setSize(width, height, false);
    else { this.canvas.width = width; this.canvas.height = height; }
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.render();
  }
  frame() {
    this.controls.target.copy(this.center);
    const distance = this.radius * 3.6 / Math.min(1, this.camera.aspect);
    this.camera.position.set(.45, .22, 1).normalize().multiplyScalar(distance).add(this.controls.target);
    this.controls.minDistance = this.radius * 1.2;
    this.controls.maxDistance = distance * 3;
    this.controls.update();
    this.render();
  }
  pose(asset: string, phase: number) {
    const baked=bakedMotions.get(asset),bones=this.imported?.bones??this.skeleton?.bones;
    if(baked&&bones){poseBaked(baked,bones,phase,this.rootMotion);this.render();return;}
    if(this.imported){const a=this.imported.action(asset);if(a){a.setEffectiveWeight(1);a.stopFading();a.time=Math.min(.999999,phase)*a.getClip().duration;this.imported.mixer.update(0);
      if(!this.rootMotion)for(const [i,b] of this.imported.roots.entries())b.position.copy(this.imported.rest[i]);}this.render();return;}
    if (this.skeleton && this.rig) previewMotion(this.skeleton.bones, this.rig, asset, phase);
    this.render();
  }
  private render() { this.native?.draw(this.scene, this.camera, () => {}); }
}

let capture: ModelStage | undefined;
const pictures = new Map<string, Promise<string>>();
export function motionThumb(model: Model, asset: string, refresh = false) {
  const key = JSON.stringify([model.model, model.player, model.visual, asset]);
  const existing = pictures.get(key);
  if (existing && !refresh) return existing;
  // Each request paints and reads its own pose before another job changes the shared stage.
  const job = captureQueue.then(async () => {
    capture ??= new ModelStage(false);
    capture.resize(160, 124);
    await capture.show(model);
    capture.pose(asset, .52);
    return capture.canvas.toDataURL('image/webp', .82);
  });
  pictures.set(key, job);
  captureQueue = job.then(() => {}, () => { pictures.delete(key); });
  return job;
}
let captureQueue = Promise.resolve();

import {unitObject} from '../../objects/catalog';
import {sourceModel} from '../../objects/modelCatalog';
import { sourceLivery } from '../../art/sourceLivery';
import {dungeonEnvironments, foePresentation, poseSourceFoe, sourceFoe, sourceFocus} from './greywolf-foes';
import * as THREE from 'three';
import { sharedLibrary, type Costume, type SourceGfx, type SourceLevel, type SourceRig } from '../../../assets/greywolf/library';
import { maps, buildMap } from '../../../assets/greywolf/maps.js';
import type { DungeonLayout, ReplicatedEntity, RunState, Settings } from '../../core/types';
import type { ActorManager, ActorView } from '../actors';
import { GreyWolfMaterials } from './greywolf-materials';
import {groundOf} from '../ground';
import { CITADEL_LAMP_Y } from './lantern';
import {dungeonCameraPhysics,GreyWolfCamera} from './greywolf-camera';
import {linkNativeBatch, warmShaderPasses, type PostShaderCache} from '../shaderWarmup';
import type {NativeFrame} from '../webgpu/frame';

/** The donor draws its world in its own coordinate system. Replicas arrive in dungeon coordinates. */
export class GreyWolfScene {
  readonly gfx:SourceGfx;
  private readonly materials: GreyWolfMaterials;
  setTextureDetail(detail:Settings['textureDetail'], quality:Settings['quality']) {
    this.materials.setDetail(detail,quality);
  }
  private generation = 0;
  private shadowInterval = 0;
  private nextShadow = 0;
  private trackShadowMotion = false;
  private readonly shadowActors: ActorView[] = [];
  private readonly lastShadowPosition = new WeakMap<ActorView, THREE.Vector2>();
  private prepared = true;
  private pendingSettings?: () => void;
  private ready: Promise<void> = Promise.resolve();
  onLinked?: (count: number) => void;

  // A live settings change can drop the depth and surface attachments still
  // used by compileAsync. Only the most recent request needs to run afterwards.
  deferSettings(apply: () => void) {
    if (!this.native || this.prepared) return false;
    this.pendingSettings = apply;
    return true;
  }

  prepare(loadoutReady?:Promise<unknown>, shareEditorQueue = false) {
    const generation = ++this.generation;
    this.prepared = false;
    this.nextShadow = 0;
    const gfx = this.gfx;
    const textures=this.materials.ready();
    const native = this.native;
    // Queue the world as soon as its textures arrive. r185 shares attachment
    // state between targets of the same format even after setRenderTarget()
    // is restored. Never let a spell dispose its scratch depth during a link.
    const prepareWorld = async () => {
      if (!native) {
        await Promise.all([this.prepareGL(gfx,generation), textures]);
        return;
      }
      const compile = async () => {
        if (generation !== this.generation) return;
        const submit = () => native.prepare(gfx.scene, gfx.camera, this.effectSamples);
        if (shareEditorQueue) await submit();
        else await linkNativeBatch(native.renderer, submit, this.onLinked);
      };
      const resources = shareEditorQueue ? Promise.all([textures, loadoutReady]) : textures;
      const world = resources.then(() => {
        if (generation === this.generation) return native.enqueueWarm(compile);
      });
      await Promise.all([world, loadoutReady]);
    };
    this.ready = prepareWorld().finally(() => {
      if (generation !== this.generation) return;
      this.prepared = true;
      const apply = this.pendingSettings;
      this.pendingSettings = undefined;
      apply?.();
    });
    // Entry awaits the original promise. A live quality change can keep drawing if it fails.
    void this.ready.catch(() => {});
    return this.ready;
  }
  private prepareGL(gfx:SourceGfx,generation:number) {
    const passes=gfx.shaderPasses(this.postShaders.keep);
    passes[0].detached=[...this.effectSamples, this.postShaders.world];
    return warmShaderPasses(gfx.renderer as THREE.WebGLRenderer,passes,()=>generation!==this.generation);
  }
  entryReady() { return this.ready; }
  private setShadowPeriod(quality: Settings['quality']) {
    this.trackShadowMotion = !!this.native && this.dungeonId === 'dg.crags' && quality === 'high';
    this.shadowInterval = this.trackShadowMotion ? 50 : SHADOW_INTERVAL[quality];
  }
  setQuality(quality: Settings['quality']) {
    this.gfx.setQuality(quality);
    this.setShadowPeriod(quality);
  }
  readonly camera:GreyWolfCamera;
  private readonly syncDoors?:()=>void;
  private readonly library;
  private readonly dungeonId:string;
  private readonly costume:Costume;
  private readonly model=new Map<ActorView,SourceRig>();
  private readonly insignia=new WeakMap<SourceRig,THREE.Mesh|null>();
  private readonly liveryFrustum=new THREE.Frustum();
  private readonly liveryMatrix=new THREE.Matrix4();
  private readonly liverySphere=new THREE.Sphere();
  private releaseRig(rig:SourceRig) {
    const trim=this.insignia.get(rig);
    if(trim){trim.removeFromParent();trim.geometry.dispose();} // actor owns the borrowed material
    this.insignia.delete(rig); rig.dispose();
  }
  private readonly authoredBloom:number;
  private readonly cameraFill?:THREE.DirectionalLight;
  private readonly fillFloor:number;
  private readonly level?:SourceLevel;
  private readonly fittings?:THREE.Group;
  private readonly offset=new THREE.Vector3();
  private readonly signalFlame?: (progress:number)=>void;
  constructor(private readonly content:THREE.Scene,renderer:SourceGfx['renderer'],layout:DungeonLayout,quality:Settings['quality'],
    private readonly postShaders:PostShaderCache, private readonly effectSamples:THREE.Object3D[],
    private readonly native?:NativeFrame, effects?:(camera:THREE.PerspectiveCamera)=>void, textureDetail?:Settings['textureDetail']) {
    this.materials=new GreyWolfMaterials(textureDetail,quality);
    const map=maps.find(m=>'gw.'+m.id===layout.dungeonId);
    const [theme,env]=dungeonEnvironments[layout.dungeonId] ?? [map?.theme==='youming'?'youming':'classic','outpost'];
    this.dungeonId=layout.dungeonId;this.costume=theme;
    this.library=sharedLibrary(theme);
    const fireFixtures = layout.lights.filter(light => light.flicker);
    const gfx=this.gfx=this.library.createGfx({canvas:renderer.domElement,renderer,quality,loadMaterialSet:this.materials.load,
      native:native && {
        maxTextureSize:native.maxTextureSize,
        fireLightCount:map ? undefined : fireFixtures.length,
        draw:(scene,camera)=>native.draw(scene,camera,()=>effects?.(camera)),
        drawHeight:(scene,camera,target)=>native.drawHeight(scene,camera,target),
        environment:(scene,size)=>native.environment(scene,size),
      }});
    this.setShadowPeriod(quality);
    this.fillFloor=layout.theme.style==='crag' ? .92 : .76;
    if(map) {
      const level:SourceLevel=buildMap(this.library,gfx,map);
      this.level=level;
      this.offset.set(Math.floor(level.bounds.min[0])-1,0,Math.floor(level.bounds.min[2])-1);
      const physics=this.library.createPhysics({heightAt:level.heightAt,colliders:level.colliders,bounds:level.bounds});
      this.camera=new GreyWolfCamera(this.library,gfx,physics,this.offset);
      gfx.setEnvironment(level.env);
      // Preserve the map's fire and fog colours while keeping thin silhouettes readable.
      gfx.look.bloom *= .8;
      gfx.look.ca *= .35;
      gfx.look.grain *= .5;
      gfx.look.vignette *= .75;
      gfx.look.aoIntensity *= .8;
      gfx.scene.add(level.group);
      level.setLanRender?.();
      gfx.setFireLights(level.fires);
      if(map.id==='outpost') {
        // The source keep contains a second brazier 5 m away. Bind only the signal basket.
        const atSignal=(x:number,z:number)=>Math.abs(x+11)<.01 && Math.abs(z+14.3)<.01;
        const fire=level.fires.find(entry=>{
          const point=entry as {x:number;z:number};return atSignal(point.x,point.z);
        }) as {intensity:number}|undefined;
        const flame=level.group.getObjectsByProperty('name','flame').find(o=>atSignal(o.position.x,o.position.z));
        if(fire && flame) {
          const intensity=fire.intensity;
          let previous=0;
          this.signalFlame=progress=>{
            if(progress===previous)return;
            previous=progress;
            fire.intensity=intensity*(1-progress);
            flame.userData.flame.setIntensity(fire.intensity);
            flame.visible=progress<1;
            gfx.setFireLights(level.fires);
          };
        }
      }
      gfx.setShadowBounds(new THREE.Vector3().fromArray(level.bounds.min),new THREE.Vector3().fromArray(level.bounds.max));
    } else {
      const {physics,sync}=dungeonCameraPhysics(this.library,layout);
      this.camera=new GreyWolfCamera(this.library,gfx,physics,this.offset);
      this.syncDoors=sync;
      gfx.setEnvironment(env);
      // These imported dungeon materials carry baked paint and lit windows. Keep their
      // scene-linear colours intact until the native compositor applies its final grade.
      Object.assign(gfx.look,{
        bloom:.038, bloomMix:.48, dirt:.008, streak:.012, ca:.00025,
        vignette:.16, grain:.006, sharpen:.17, sCurve:.12,
        aoRadius:.65, aoIntensity:1.25,
      });
      gfx.setShadowBounds(new THREE.Vector3(0,-6,0),new THREE.Vector3(layout.cols,38,layout.rows));
      const ground=groundOf(layout);
      const kit=this.library.createKit(gfx,{heightAt:ground,seed:20261111});
      this.library.installProps(kit);
      const fittings=this.fittings=new THREE.Group();
      kit.dyn=fittings;
      const lanternPosts=new Map<string,number>();
      for(const prop of layout.props){
        const {x,z}=prop.pos, y=ground(x,z);
        if(layout.dungeonId==='dg.moonwake' && prop.kind==='lamp'){
          lanternPosts.set(`${x},${z}`,y+prop.scale*CITADEL_LAMP_Y);
          continue;
        }
        if(theme==='youming' && prop.kind==='lamp')this.library.ymStoneLantern(kit.b,x,y,z,2.2,{});
        if(theme==='youming' && prop.kind==='statue')this.library.ymStele(kit.b,x,y,z,1.2,2.8,.35,{});
        if(theme==='classic' && prop.kind==='crate')kit.crate(x,z,1,{y});
      }
      for(const light of fireFixtures){
        const {x,z}=light.pos;
        const burnerY=lanternPosts.get(`${x},${z}`);
        if(burnerY!==undefined){
          // The LanternTown mesh supplies the two mantles. The native pass supplies their local illumination.
          kit.fires.push({x,y:burnerY,z,color:light.color,intensity:light.intensity,radius:light.radius,quiet:true});
        }else kit.brazier(x,z,{size:.85,intensity:light.intensity,radius:light.radius});
      }
      fittings.add(kit.finish());
      gfx.scene.add(fittings);
      gfx.setFireLights(kit.fires);
    }
    const fill=gfx.scene.getObjectByName('camFill');
    if(fill instanceof THREE.DirectionalLight)this.cameraFill=fill;
    this.authoredBloom=gfx.look.bloom;
    gfx.scene.add(content);
    if('autoUpdate' in renderer.shadowMap)renderer.shadowMap.autoUpdate=true;
  }
  updateActors(actors:ActorManager,entities:Iterable<ReplicatedEntity>,dt:number) {
    this.syncDoors?.();
    this.shadowActors.length = 0;
    let detailSlots=actors.guardLiveryBudget;
    const camera=this.gfx.camera;
    if(detailSlots)this.liveryFrustum.setFromProjectionMatrix(this.liveryMatrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem);
    for(const e of entities) {
      const actor=actors.views.get(e.id);
      if(!actor)continue;
      if (this.trackShadowMotion && (e.team === 'party' || e.inCombat)) {
        this.shadowActors.push(actor);
        const last = this.lastShadowPosition.get(actor);
        // Dashes and teleports should not leave a shadow at the previous position.
        if (!last || (actor.x - last.x) ** 2 + (actor.z - last.y) ** 2 > .5 ** 2) this.nextShadow = 0;
      }
      let model=this.model.get(actor);
      if(!model) {
        if(e.classKey)continue;
        const profile=foePresentation(this.dungeonId,this.costume,sourceModel(unitObject(e.defId)?.model??e.defId));
        if(!profile)continue;
        model=sourceFoe(this.library,this.gfx,profile,e.id);
        model.root.name='source-foe:'+('asset' in profile?profile.asset:(profile.form??profile.look??profile.role));
        model.root.rotation.y=Math.PI;
        model.root.scale.multiplyScalar(actor.tpl.height/model.height);
        actor.tilt.add(model.root);
        actor.outline.setSource(model.root);
        actor.bindNativeSockets(model.joints,model.root.scale.x,sourceFocus(model,actor.weapon==='bow'||model.role==='archer'));
        this.model.set(actor,model);
      }
      actor.body.visible=false;
      if(actor.glow)actor.glow.visible=false;
      this.liverySphere.center.set(actor.x+this.offset.x,actor.chestY(),actor.z+this.offset.z);
      this.liverySphere.radius=actor.topH()*.65;
      const near=!actors.low && detailSlots>0 && this.liverySphere.center.distanceToSquared(camera.position)<18**2 && this.liveryFrustum.intersectsSphere(this.liverySphere);
      if(near && !this.insignia.has(model))this.insignia.set(model,sourceLivery(model.joints.chest,actor.mat,
        e.defId.includes('ember')?'forge':'guard',e.visual.secondary));
      const trim=this.insignia.get(model);
      if(trim){trim.visible=near && actor.group.visible;if(trim.visible)detailSlots--;}
      poseSourceFoe(model,actor,e,dt);
    }
    for(const [actor,model] of this.model)if(actors.views.get(actor.id)!==actor){actor.clearNativeMotion();this.releaseRig(model);this.model.delete(actor);}
  }
  setReducedFlash(reduced:boolean) {
    this.gfx.look.bloom = this.authoredBloom * (reduced ? .45 : 1);
    this.native?.setBloom(this.gfx.look.bloom);
  }
  draw(_camera:THREE.PerspectiveCamera,dt:number,run?:RunState) {
    if (!this.prepared) return;
    if(this.signalFlame && run) {
      const actor=run.beat?.actors.find(a=>a.fixtureKind==='signalFire');
      const finished=actor?.done || run.beats.some(result=>result.type==='recover');
      this.signalFlame(finished?1:actor?.progress??0);
    }
    this.gfx.update(dt);
    if(this.cameraFill) {
      // gfx.update restores the environment's current light, including lightning, every frame.
      this.cameraFill.intensity=Math.max(this.fillFloor,this.cameraFill.intensity+.20);
      this.cameraFill.color.lerp(NEUTRAL_FILL,.38);
    }
    this.level?.update(dt,this.gfx.time,this.gfx);
    const shifted=this.offset.x!==0 || this.offset.z!==0;
    if(shifted)this.content.position.copy(this.offset);
    this.camera.applyImpact();
    const now = performance.now();
    const refreshShadow = now >= this.nextShadow;
    if (refreshShadow) {
      this.nextShadow = now + this.shadowInterval;
      for (const actor of this.shadowActors) {
        const last = this.lastShadowPosition.get(actor);
        if (last) last.set(actor.x, actor.z);
        else this.lastShadowPosition.set(actor, new THREE.Vector2(actor.x, actor.z));
      }
    }
    try {this.gfx.render(refreshShadow);}
    finally {
      this.camera.restoreImpact();
      if(shifted){
        this.content.position.set(0,0,0);
        this.content.updateMatrixWorld(true);
      }
    }
  }
  dispose() {
    if (!this.native && this.prepared)
      this.postShaders.rememberWorld(this.gfx.renderer as THREE.WebGLRenderer);
    this.generation++;
    this.pendingSettings = undefined;
    this.content.removeFromParent();
    this.content.position.set(0,0,0);
    for(const [actor,rig] of this.model){actor.clearNativeMotion();this.releaseRig(rig);actor.body.visible=true;if(actor.glow)actor.glow.visible=true;}
    this.model.clear();
    this.level?.dispose();
    if(this.fittings)this.library.disposeTree(this.fittings);
    this.gfx.dispose();
    this.materials.dispose();
  }
}
const NEUTRAL_FILL=new THREE.Color(0xe0d8ce);
const SHADOW_INTERVAL = {low: 100, medium: 50, high: 1000 / 30};

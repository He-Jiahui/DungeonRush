import * as THREE from 'three';
import { sharedLibrary, type Costume, type SourceGfx, type SourceLevel, type SourceRig } from '../../../assets/greywolf/library';
import { maps, buildMap } from '../../../assets/greywolf/maps.js';
import type { DungeonLayout, ReplicatedEntity, Settings } from '../../core/types';
import type { ActorManager, ActorView } from '../actors';
import {groundOf} from '../ground';
import {GreyWolfCamera} from './greywolf-camera';

const existing:Record<string,[Costume,string]>={
  'dg.steppe':['classic','outpost'], 'dg.tallowgate':['classic','courtyard'], 'dg.emberfall':['classic','sunken_bell_mine'],
  'dg.crags':['youming','huangquan'], 'dg.reliquary':['youming','huangquan'], 'dg.moonwake':['youming','yanluo'],
};
const enemies:Record<string,string>={'mob.range.quintain':'dummy','mob.moon.bowman':'archer','mob.town.watch.boltman':'archer','mob.town.watch.liveryman':'guard'};
function character(e:ReplicatedEntity) {
  const weapon=e.visual.weapon;
  if(e.classKey==='tank' && weapon==='shield_sword')return 'warrior';
  if((e.classKey==='hawkreeve'||e.classKey==='snarewright') && weapon==='bow')return 'ranger';
  if(e.classKey==='mage' && weapon==='staff')return 'mage';
  return enemies[e.defId];
}

/** The donor draws its world in its own coordinate system. Replicas arrive in dungeon coordinates. */
export class GreyWolfScene {
  readonly gfx:SourceGfx;
  readonly camera?:GreyWolfCamera;
  private readonly library;
  private readonly model=new Map<ActorView,SourceRig>();
  private readonly level?:SourceLevel;
  private readonly fittings?:THREE.Group;
  private readonly offset=new THREE.Vector3();
  constructor(private readonly content:THREE.Scene,renderer:THREE.WebGLRenderer,layout:DungeonLayout,quality:Settings['quality']) {
    const map=maps.find(m=>'gw.'+m.id===layout.dungeonId);
    const [theme,env]=existing[layout.dungeonId] ?? [map?.theme==='youming'?'youming':'classic','outpost'];
    this.library=sharedLibrary(theme);
    const gfx=this.gfx=this.library.createGfx({canvas:renderer.domElement,renderer,quality});
    if(map) {
      const level:SourceLevel=buildMap(this.library,gfx,map);
      this.level=level;
      this.offset.set(Math.floor(level.bounds.min[0])-1,0,Math.floor(level.bounds.min[2])-1);
      const physics=this.library.createPhysics({heightAt:level.heightAt,colliders:level.colliders,bounds:level.bounds});
      this.camera=new GreyWolfCamera(this.library,gfx,physics,this.offset);
      gfx.setEnvironment(level.env);
      gfx.scene.add(level.group);
      level.setLanRender?.();
      gfx.setFireLights(level.fires);
      gfx.setShadowBounds(new THREE.Vector3().fromArray(level.bounds.min),new THREE.Vector3().fromArray(level.bounds.max));
    } else {
      gfx.setEnvironment(env);
      gfx.setShadowBounds(new THREE.Vector3(0,-6,0),new THREE.Vector3(layout.cols,38,layout.rows));
      const ground=groundOf(layout);
      const kit=this.library.createKit(gfx,{heightAt:ground,seed:20261111});
      this.library.installProps(kit);
      const fittings=this.fittings=new THREE.Group();
      kit.dyn=fittings;
      for(const prop of layout.props){
        const {x,z}=prop.pos, y=ground(x,z);
        if(theme==='youming' && prop.kind==='lamp')this.library.ymStoneLantern(kit.b,x,y,z,2.2,{});
        if(theme==='youming' && prop.kind==='statue')this.library.ymStele(kit.b,x,y,z,1.2,2.8,.35,{});
        if(theme==='classic' && prop.kind==='crate')kit.crate(x,z,1,{y});
      }
      for(const light of layout.lights.filter(l=>l.flicker))kit.brazier(light.pos.x,light.pos.z,{size:.85,intensity:light.intensity,radius:light.radius});
      fittings.add(kit.finish());
      gfx.scene.add(fittings);
      gfx.setFireLights(kit.fires);
    }
    gfx.scene.add(content);
    renderer.shadowMap.autoUpdate=true;
  }
  updateActors(actors:ActorManager,entities:Iterable<ReplicatedEntity>,dt:number) {
    for(const e of entities) {
      const actor=actors.views.get(e.id);
      if(!actor)continue;
      let model=this.model.get(actor);
      if(!model) {
        const look=character(e);
        if(!look)continue;
        model=e.classKey ? this.library.createWitcher(this.gfx,{look,seed:e.id}) : this.library.createGoblin(this.gfx,{role:look,seed:e.id});
        model.root.rotation.y=Math.PI;
        model.root.scale.setScalar(actor.tpl.height/model.height);
        actor.tilt.add(model.root);
        model.setLoadout({melee:look==='warrior'||look==='guard',bow:look==='ranger'||look==='archer',shield:look==='warrior'||look==='guard'});
        this.model.set(actor,model);
      }
      actor.body.visible=false;
      if(actor.glow)actor.glow.visible=false;
      model.pose(dt,{speed:actor.speed,moveX:actor.side,moveZ:actor.fwd,weapon:actor.weapon==='bow'?'bow':actor.weapon==='staff'?'staff':'sword',draw:actor.charge,flinch:actor.flinch});
      actor.applyNativeMotion(model.joints,model.root.scale.x);
    }
    for(const [actor,model] of this.model)if(actors.views.get(actor.id)!==actor){actor.clearNativeMotion();model.dispose();this.model.delete(actor);}
  }
  draw(camera:THREE.PerspectiveCamera,dt:number) {
    const target=this.gfx.camera;
    if(!this.camera){
      target.position.copy(camera.position).add(this.offset);
      target.quaternion.copy(camera.quaternion);
      target.projectionMatrix.copy(camera.projectionMatrix);
      target.projectionMatrixInverse.copy(camera.projectionMatrixInverse);
      target.near=camera.near;target.far=camera.far;
      target.updateMatrixWorld();
    }
    this.gfx.update(dt);
    this.level?.update(dt,this.gfx.time,this.gfx);
    this.content.position.copy(this.offset);
    this.camera?.applyImpact();
    try {this.gfx.render();}
    finally {
      this.camera?.restoreImpact();
      this.content.position.set(0,0,0);
      this.content.updateMatrixWorld(true);
    }
  }
  dispose() {
    this.content.removeFromParent();
    this.content.position.set(0,0,0);
    for(const [actor,rig] of this.model){actor.clearNativeMotion();rig.dispose();actor.body.visible=true;if(actor.glow)actor.glow.visible=true;}
    this.model.clear();
    this.level?.dispose();
    if(this.fittings)this.library.disposeTree(this.fittings);
    this.gfx.dispose();
  }
}

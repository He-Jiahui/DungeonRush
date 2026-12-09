import {MathUtils, Vector3} from 'three';
import type {AimState, Settings, Vec2} from '../../core/types';
import {TUNING} from '../../core/tuning';
import type {SourceCamera, SourceGfx, SourceLibrary, SourcePhysics} from '../../../assets/greywolf/library';
import type {CameraRig} from '../camera';

/** Source camera and collision queries use the original level's metre coordinates.
 * The UI and combat consume the same camera translated back to DungeonRush coordinates. */
export class GreyWolfCamera {
  private readonly source:SourceCamera;
  private readonly cfg:SourceLibrary['CFG'];
  private readonly input={lookX:0,lookY:0};
  private readonly player={pos:new Vector3(),speed:0,stepPhase:0,alive:true,grounded:true};
  private readonly settings={fov:0};
  private first=true;

  constructor(lib:SourceLibrary, private readonly gfx:SourceGfx, private readonly phys:SourcePhysics,
    private readonly origin:Vector3) {
    this.cfg={...lib.CFG,camera:{...lib.CFG.camera}};
    this.source=lib.createCameraRig({cfg:this.cfg,gfx,phys,input:this.input,player:this.player,settings:this.settings});
  }

  look(dx:number,dy:number,wheel:number,settings:Settings,rig:CameraRig) {
    const scale=this.cfg.camera.sensitivity*settings.mouseSensitivity;
    this.input.lookX=dx*scale;
    this.input.lookY=dy*scale*(settings.invertY?1:-1);
    this.source.look(0);
    this.input.lookX=this.input.lookY=0;
    if(wheel)this.cfg.camera.dist=MathUtils.clamp(this.cfg.camera.dist*(1+wheel*.12),.6,TUNING.camera.maxDistance);
    rig.yaw=Math.atan2(-Math.sin(this.source.yaw),-Math.cos(this.source.yaw));
  }

  setPose(yaw:number,pitch:number,distance:number) {
    this.source.yaw=yaw+Math.PI;
    this.source.pitch=MathUtils.clamp(-pitch,this.cfg.camera.pitchMin,this.cfg.camera.pitchMax);
    this.cfg.camera.dist=distance;
  }

  update(dt:number,position:Vec2,y:number,speed:number,stepPhase:number,rig:CameraRig,settings:Settings) {
    this.player.pos.set(position.x,y,position.z).add(this.origin);
    this.player.speed=speed;
    this.player.stepPhase=stepPhase;
    this.settings.fov=settings.fov===TUNING.camera.fov?0:settings.fov;
    this.source.yaw=rig.yaw+Math.PI;
    if(this.first){this.source.snap();this.first=false;}
    this.source.update(dt);
    const camera=this.gfx.camera;
    rig.camera.copy(camera,false);
    rig.camera.position.sub(this.origin);
    rig.camera.updateMatrixWorld();
    rig.finalPos.copy(rig.camera.position);
    rig.basePos.copy(rig.finalPos);
  }

  aim(player:Vec2):AimState {
    const {aimOrigin,aimDir}=this.source;
    const yaw=Math.atan2(aimDir.x,aimDir.z);
    const hit=this.phys.raycast(aimOrigin,aimDir,45);
    if(!hit)return {yaw,point:{x:player.x+20*Math.sin(yaw),z:player.z+20*Math.cos(yaw)}};
    const dx=hit.point.x-this.origin.x-player.x,dz=hit.point.z-this.origin.z-player.z;
    const scale=Math.min(1,40/(Math.hypot(dx,dz)||1));
    return {yaw,point:{x:player.x+dx*scale,z:player.z+dz*scale}};
  }

  get bodyHidden(){return this.source.bodyHidden;}
  applyImpact(){this.source.applyImpactView();}
  restoreImpact(){this.source.restoreImpactView();}
  shake(strength:number){this.source.shake(strength);}
}

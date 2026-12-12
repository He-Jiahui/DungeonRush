import {MathUtils, Vector3, type PerspectiveCamera} from 'three';
import type {AimState, DungeonLayout, Settings, Vec2} from '../../core/types';
import {TUNING} from '../../core/tuning';
import {dragRadiansPerPixel} from '../../core/cameraControl';
import type {SourceCamera, SourceGfx, SourceLibrary, SourcePhysics} from '../../../assets/greywolf/library';
import type {CameraRig} from '../camera';
import {groundOf} from '../ground';

/** Existing authored dungeons supply their solid rows and doors to the same shoulder sweeps. */
export function dungeonCameraPhysics(lib:SourceLibrary,layout:DungeonLayout){
  const {cols,rows,cell,origin}=layout;
  const heightAt=groundOf(layout);
  const doorCells=new Set(layout.doors.flatMap(d=>d.cells));
  function box(col:number,row:number,width:number,bottom:number,height:number){
    return {c:[origin.x+(col+width/2)*cell,bottom+height/2,origin.z+(row+.5)*cell],h:[width*cell/2,height/2,cell/2]};
  }
  const boxes:object[]=[];
  for(let row=0;row<rows;row++)for(let col=0;col<cols;){
    const i=row*cols+col,tile=layout.tiles[i],bottom=layout.elevation?.[i]??0;
    if(!layout.solid[i] || tile===0 || doorCells.has(i)){col++;continue;}
    const start=col++;
    while(col<cols){
      const j=row*cols+col;
      if(!layout.solid[j] || layout.tiles[j]!==tile || (layout.elevation?.[j]??0)!==bottom || doorCells.has(j))break;
      col++;
    }
    boxes.push(box(start,row,col-start,bottom,tile===3?layout.theme.ledgeHeight??1.1:layout.theme.wallHeight));
  }
  const physics=lib.createPhysics({colliders:boxes,heightAt,
    bounds:{min:[origin.x,-200,origin.z],max:[origin.x+cols*cell,200,origin.z+rows*cell]}});
  const gates=layout.doors.map(door=>({door,open:true,boxes:door.cells.map(i=>box(i%cols,Math.floor(i/cols),1,layout.elevation?.[i]??0,layout.theme.wallHeight))}));
  function sync(){
    for(const gate of gates)if(gate.open!==gate.door.open){
      gate.open=gate.door.open;
      for(const collider of gate.boxes)if(gate.open)physics.removeCollider(collider);else physics.addCollider(collider);
    }
  }
  sync();
  return {physics,sync};
}

/** Source camera and collision queries use the original level's metre coordinates.
 * The UI and combat consume the same camera translated back to DungeonRush coordinates. */
export class GreyWolfCamera {
  private readonly source:SourceCamera;
  private readonly cfg:SourceLibrary['CFG'];
  private readonly input={lookX:0,lookY:0};
  private readonly player={pos:new Vector3(),speed:0,stepPhase:0,alive:true,grounded:true};
  private readonly settings={fov:0};
  private first=true;
  private preferredDistance:number;
  private editorPose = false;
  useEditorPose(camera: PerspectiveCamera) {
    this.editorPose = true;
    this.gfx.camera.position.copy(camera.position).add(this.origin);
    this.gfx.camera.quaternion.copy(camera.quaternion);
    this.gfx.camera.updateMatrixWorld();
  }

  constructor(lib:SourceLibrary, private readonly gfx:SourceGfx, private readonly phys:SourcePhysics,
    private readonly origin:Vector3) {
    this.cfg={...lib.CFG,camera:{...lib.CFG.camera}};
    this.preferredDistance=this.cfg.camera.dist;
    this.source=lib.createCameraRig({cfg:this.cfg,gfx,phys,input:this.input,player:this.player,settings:this.settings});
  }

  look(dx:number,dy:number,wheel:number,settings:Settings,rig:CameraRig,stick=false) {
    this.source.yaw = rig.yaw + Math.PI;
    const scale=stick ? this.cfg.camera.sensitivity : dragRadiansPerPixel(settings.mouseSensitivity);
    this.input.lookX=dx*scale;
    this.input.lookY=dy*scale*(settings.invertY?1:-1);
    this.source.look(0);
    this.input.lookX=this.input.lookY=0;
    if(wheel)this.preferredDistance=MathUtils.clamp(this.preferredDistance*(1+wheel*.12),.6,TUNING.camera.maxDistance);
    rig.yaw=Math.atan2(-Math.sin(this.source.yaw),-Math.cos(this.source.yaw));
  }

  setPose(yaw:number,pitch:number,distance:number) {
    this.source.yaw=yaw+Math.PI;
    this.source.pitch=MathUtils.clamp(-pitch,this.cfg.camera.pitchMin,this.cfg.camera.pitchMax);
    this.preferredDistance=distance;
  }

  update(dt:number,position:Vec2,y:number,speed:number,stepPhase:number,rig:CameraRig,settings:Settings,opponent?:Vec2 & {topY():number}) {
    this.player.pos.set(position.x,y,position.z).add(this.origin);
    this.player.speed=speed;
    this.player.stepPhase=stepPhase;
    this.settings.fov=settings.fov===TUNING.camera.fov?0:settings.fov;
    this.source.yaw=rig.yaw+Math.PI;
    const cameraConfig=this.cfg.camera;
    cameraConfig.dist=rig.frameOpponent(dt,this.preferredDistance,position,y+cameraConfig.height,
      -this.source.pitch,this.settings.fov||cameraConfig.fov,opponent);
    if(this.first){this.source.snap();this.first=false;}
    rig.applySourceImpact(this.source,dt);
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
  applyImpact(){if (!this.editorPose) this.source.applyImpactView();}
  restoreImpact(){if (!this.editorPose) this.source.restoreImpactView();}
}

import {Vector3, type PerspectiveCamera} from 'three';
import type {AimState, DungeonLayout, Settings, Vec2} from '../../core/types';
import {TUNING} from '../../core/tuning';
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
  private readonly player={pos:new Vector3(),alive:true,grounded:true};
  private readonly settings={fov:0};
  private first=true;
  private editorPose = false;
  useEditorPose(camera: PerspectiveCamera) {
    this.editorPose = true;
    this.gfx.camera.position.copy(camera.position).add(this.origin);
    this.gfx.camera.quaternion.copy(camera.quaternion);
    this.gfx.camera.updateMatrixWorld();
  }

  constructor(lib:SourceLibrary, private readonly gfx:SourceGfx, private readonly phys:SourcePhysics,
    private readonly origin:Vector3) {
    this.cfg={...lib.CFG,camera:{...lib.CFG.camera,side:TUNING.camera.shoulder,height:TUNING.camera.height}};
    this.source=lib.createCameraRig({cfg:this.cfg,gfx,phys,player:this.player,settings:this.settings});
  }

  update(dt:number,position:Vec2,y:number,rig:CameraRig,settings:Settings,opponent?:Vec2 & {topY():number}) {
    this.player.pos.set(position.x,y,position.z).add(this.origin);
    this.settings.fov=settings.fov || TUNING.camera.fov;
    this.source.yaw=rig.yaw+Math.PI;
    this.source.pitch=-rig.pitch;
    const cameraConfig=this.cfg.camera;
    cameraConfig.dist=rig.frameOpponent(dt,rig.smoothDistance(dt),position,y+cameraConfig.height,
      rig.pitch,this.settings.fov,opponent);
    if(this.first){this.source.snap();this.first=false;}
    rig.applySourceImpact(this.source,dt);
    this.source.update(dt);
    const camera=this.gfx.camera;
    // Keep the source collision sweeps and spring, with a level horizon and no breathing drift.
    camera.rotation.set(-rig.pitch, this.source.yaw, 0, 'YXZ');
    camera.updateMatrixWorld();
    this.source.refreshAim();
    rig.camera.copy(camera,false);
    rig.camera.position.sub(this.origin);
    rig.camera.updateMatrixWorld();
    rig.finalPos.copy(rig.camera.position);
    rig.basePos.copy(rig.finalPos);
  }

  aim(player:Vec2,rig:CameraRig):AimState {
    const {aimOrigin,aimDir}=this.source;
    const yaw=rig.yaw;
    const cp=Math.cos(rig.pitch);
    aimDir.set(Math.sin(yaw)*cp,-Math.sin(rig.pitch),Math.cos(yaw)*cp);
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

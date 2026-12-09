import type {Group,Material,Mesh,PerspectiveCamera,Scene,Vector3,WebGLRenderer} from 'three';
export type Costume = 'classic'|'youming';
export interface SourceLevel {
  group: Group;
  env: string;
  heightAt(x:number,z:number):number;
  colliders:object[];
  bounds: {min:number[];max:number[]};
  fires: object[];
  setLanRender?():void;
  update(dt:number,time:number,gfx:SourceGfx):void;
  dispose():void;
}
export interface SourceGfx {
  scene:Scene;
  camera:PerspectiveCamera;
  renderer:WebGLRenderer;
  time:number;
  post:{flash:number};
  mats:{get(name:string):Material};
  setEnvironment(name:string):void;
  setShadowBounds(min:Vector3,max:Vector3):void;
  setFireLights(fires:object[]):void;
  resize():void;
  update(dt:number):void;
  render():void;
  dispose():void;
}
export interface SourceRig {
  root:Group;
  height:number;
  joints: Record<string,Group>;
  body:{gear:Record<string,Mesh>};
  setLoadout(equipment:{melee:boolean;bow:boolean;shield:boolean}):void;
  pose(dt:number,state:object):void;
  dispose():void;
}
export interface SourceLibrary {
  createHud(uiRoot:HTMLElement):import('../../src/ui/hud/greywolf').SourceHud;
  CFG:{camera:{dist:number;pitchInitial:number;sensitivity:number;pitchMin:number;pitchMax:number}};
  createCameraRig(context:object):SourceCamera;
  createPhysics(options:{heightAt:(x:number,z:number)=>number;bounds:SourceLevel['bounds'];colliders:object[]}):SourcePhysics;
  createKit(gfx:SourceGfx,env:{heightAt:(x:number,z:number)=>number;seed:number}):SourceKit;
  installProps(kit:SourceKit):void;
  ymStoneLantern(builder:object,x:number,y:number,z:number,height:number,opts:object):void;
  ymStele(builder:object,x:number,y:number,z:number,width:number,height:number,thickness:number,opts:object):void;
  disposeTree(group:Group):void;
  createGfx(options:{canvas:HTMLCanvasElement;renderer?:WebGLRenderer;quality:string}):SourceGfx;
  createWitcher(gfx:SourceGfx,options:object):SourceRig;
  createGoblin(gfx:SourceGfx,options:object):SourceRig;
  buildCourtyard(gfx:SourceGfx,options:object):SourceLevel;
  buildOutpost(gfx:SourceGfx,options:object):SourceLevel;
  buildHuangquan(gfx:SourceGfx,options:object):SourceLevel;
  buildYanluo(gfx:SourceGfx,options:object):SourceLevel;
  buildMine(gfx:SourceGfx,options:object):SourceLevel;
  buildGoblinCaves(gfx:SourceGfx,size:number):SourceLevel;
}
export interface SourcePhysics {
  raycast(origin:Vector3,dir:Vector3,maxDist:number):{point:Vector3}|null;
}
export interface SourceCamera {
  yaw:number;
  pitch:number;
  aimOrigin:Vector3;
  aimDir:Vector3;
  bodyHidden:boolean;
  look(dt:number):void;
  update(dt:number):void;
  snap():void;
  shake(strength:number):void;
  applyImpactView():void;
  restoreImpactView():void;
}
interface SourceKit {
  b:object;
  dyn:Group|null;
  fires:object[];
  brazier(x:number,z:number,opts:object):void;
  crate(x:number,z:number,size:number,opts:object):void;
  finish():Group;
}
export function createLibrary(theme:Costume):SourceLibrary;
export function sharedLibrary(theme:Costume):SourceLibrary;

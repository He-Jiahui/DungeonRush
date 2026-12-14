import type {Object3D,Group,Material,Mesh,PerspectiveCamera,Scene,Vector3,WebGLRenderer} from 'three';
export type Costume = 'classic'|'youming';
export interface SourceLevel {
  group: Group;
  env: string;
  heightAt(x:number,z:number):number;
  pickPosts?(rng:()=>number,cap:number,safe?:undefined,priority?:Set<string>):{post:{asset:string}}[];
  colliders:object[];
  bounds: {min:number[];max:number[]};
  fires: object[];
  setLanRender?():void;
  update(dt:number,time:number,gfx:SourceGfx):void;
  dispose():void;
}
export interface SourceGfx {
  scene:Scene;
  readonly sceneTarget: import("three").WebGLRenderTarget;
  shaderPasses(keep: import('../../src/view/shaderWarmup').PostShaderCache['keep']): import('../../src/view/shaderWarmup').ShaderPass[];
  refreshHeightMap():void;
  look:{bloom:number;bloomMix:number;dirt:number;streak:number;ca:number;vignette:number;grain:number;sharpen:number;agxMix:number;sCurve:number;aoRadius:number;aoIntensity:number};
  camera:PerspectiveCamera;
  renderer:WebGLRenderer | import('../../src/view/webgpu/frame').NativeFrame['renderer'];
  time:number;
  post:{flash:number};
  mats:{get(name:string):Material};
  setEnvironment(name:string):void;
  setQuality(name:string):void;
  setShadows(enabled:boolean):void;
  setPostEffects(enabled:boolean,fxaa:boolean):void;
  setShadowBounds(min:Vector3,max:Vector3):void;
  setFireLights(fires:object[]):void;
  resize(renderScale?:number):void;
  update(dt:number):void;
  render(refreshShadow?:boolean):void;
  dispose():void;
}
export interface SourceRig {
  role?:string;
  getMuzzle?():{pos:Vector3;dir:Vector3};
  getBlade?():{tip:Vector3}|null;
  getStaffTip?(out:Vector3):Vector3|null;
  root:Group;
  height:number;
  joints: Record<string,Group>;
  body:{gear:Record<string,Mesh>};
  setLoadout(equipment:{melee:boolean;bow:boolean;shield:boolean},opts?:{inferFromPose:boolean}):void;
  pose(dt:number,state:object):void;
  dispose():void;
}
export interface SourceSkeleton {root:Object3D; joints:Record<string,Object3D>}
export interface SourceLibrary {
  buildSkeleton(kind:'witcher'|'goblin',scale:number):SourceSkeleton;
  makeCaveEnemyRig(gfx:SourceGfx,post:{asset:string},seed:number):SourceRig;
  outpostHeight(x:number,z:number):number;
  yardHeight(x:number,z:number):number;
  huangquanHeight(x:number,z:number):number;
  yanluoHeight(x:number,z:number):number;
  createHud(uiRoot:HTMLElement):import('../../src/ui/hud/greywolf').SourceHud;
  CFG:{camera:{dist:number;height:number;side:number;fov:number;pitchInitial:number;sensitivity:number;pitchMin:number;pitchMax:number}};
  createCameraRig(context:object):SourceCamera;
  createPhysics(options:{heightAt:(x:number,z:number)=>number;bounds:SourceLevel['bounds'];colliders:object[]}):SourcePhysics;
  createKit(gfx:SourceGfx,env:{heightAt:(x:number,z:number)=>number;seed:number}):SourceKit;
  installProps(kit:SourceKit):void;
  ymStoneLantern(builder:object,x:number,y:number,z:number,height:number,opts:object):void;
  ymStele(builder:object,x:number,y:number,z:number,width:number,height:number,thickness:number,opts:object):void;
  disposeTree(group:Group):void;
  createGfx(options:{canvas:HTMLCanvasElement;renderer?:SourceGfx['renderer'];native?:{
    maxTextureSize:number;
    fireLightCount?:number;
    draw(scene:Scene,camera:PerspectiveCamera):void;
    drawHeight(scene:Scene,camera:import('three').Camera,target:import('three').RenderTarget):void;
    environment(scene:Scene,size:number):import('three').RenderTarget;
  };quality:string;loadMaterialSet?:(name:string,size:number,anisotropy:number)=>{t0:import("three").DataTexture;t1:import("three").DataTexture;size:number}}):SourceGfx;
  createWitcher(gfx:SourceGfx,options:object):SourceRig;
  createGoblin(gfx:SourceGfx,options:object):SourceRig;
  buildCourtyard(gfx:SourceGfx,options:object):SourceLevel;
  buildOutpost(gfx:SourceGfx,options:object):SourceLevel;
  buildHuangquan(gfx:SourceGfx,options:object):SourceLevel;
  buildYanluo(gfx:SourceGfx,options:object):SourceLevel;
  buildMine(gfx:SourceGfx,options:object):SourceLevel;
}
export interface SourcePhysics {
  addCollider(box:object):void;
  removeCollider(box:object):void;
  raycast(origin:Vector3,dir:Vector3,maxDist:number):{point:Vector3;t:number}|null;
  groundAt(x:number,z:number,ceiling:number):{y:number};
  lineClear(a:Vector3,b:Vector3,sight:boolean):boolean;
  capsuleFree(feet:Vector3,radius:number,height:number,stepHeight:number):boolean;
  moveCapsule(feet:Vector3,velocity:Vector3,dt:number,options:{radius:number;height:number;stepHeight:number}):{grounded:boolean;hitWall:boolean};
  buildNav(options:object):SourceNav;
}
export interface SourceNav {
  nearest(point:Vector3,out?:Vector3):Vector3|null;
  findPath(a:Vector3,b:Vector3):Vector3[]|null;
  componentOf(point:Vector3):number;
}
export interface SourceCamera {
  yaw:number;
  pitch:number;
  aimOrigin:Vector3;
  aimDir:Vector3;
  refreshAim():void;
  bodyHidden:boolean;
  look(dt:number):void;
  update(dt:number):void;
  snap():void;
  shake(strength:number):void;
  kick(pitch:number,yaw:number,rateMul?:number):void;
  fovPunch(degrees:number,duration?:number):void;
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

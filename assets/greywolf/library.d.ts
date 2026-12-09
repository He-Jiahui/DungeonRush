import type {Group,Material,Mesh,PerspectiveCamera,Scene,Vector3,WebGLRenderer} from 'three';
export type Costume = 'classic'|'youming';
export interface SourceLevel {
  group: Group;
  env: string;
  bounds: {min:number[];max:number[]};
  fires: object[];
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
export function createLibrary(theme:Costume):SourceLibrary;

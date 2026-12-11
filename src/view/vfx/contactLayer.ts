import * as THREE from 'three';
import { BillboardLayer } from '../billboards';
import {src_view_vfx_contactSources as sources} from '../../objects/gameplayResources';

export type ContactCue=keyof typeof sources;
export function contactCue(key:string):ContactCue|undefined {
  return Object.hasOwn(sources,key)?key as ContactCue:undefined;
}

interface Accent {x:number;y:number;z:number;size:number;row:number;age:number;life:number;gain:number;priority:number}
const rows=Object.keys(sources).length;

/** A single instanced draw for short source-animation excerpts on confirmed outcomes. */
export class ContactLayer extends BillboardLayer {
  private readonly slots:Accent[];
  private texture?:THREE.Texture;
  private disposed=false;

  constructor(parent:THREE.Object3D){
    super(48,[['atSize',4],['frameRowGain',3]],new THREE.ShaderMaterial({
      name:'Reference contact frames',uniforms:{atlas:{value:null}},
      transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,
      vertexShader:`
        attribute vec4 atSize;
        attribute vec3 frameRowGain;
        varying vec2 cellUV;
        varying float gain;
        void main(){
          vec4 eye=viewMatrix*vec4(atSize.xyz,1.);
          eye.xy+=position.xy*atSize.w;
          gl_Position=projectionMatrix*eye;
          cellUV=(position.xy+.5+vec2(frameRowGain.x,${rows-1}.-frameRowGain.y))/vec2(8.,${rows}.);
          gain=frameRowGain.z;
        }`,
      fragmentShader:`
        uniform sampler2D atlas;
        varying vec2 cellUV;
        varying float gain;
        void main(){
          vec3 c=texture2D(atlas,cellUV).rgb;
          float peak=max(c.r,max(c.g,c.b));
          c *= 1.35+.48/(.18+sqrt(peak));
          gl_FragColor=vec4(c,gain);
          #include <colorspace_fragment>
        }`,
    }));
    this.mesh.name='Reference contact frames';
    this.mesh.renderOrder=5;
    this.slots=Array.from({length:this.cap},()=>({x:0,y:0,z:0,size:0,row:0,age:0,life:0,gain:0,priority:0}));
    parent.add(this.mesh);
  }
  preload(){
    if(this.texture)return;
    const tex=new THREE.TextureLoader().load('./scenes/contact-accents.webp',()=>{
      if(this.disposed)return;
      this.mesh.material.uniforms.atlas.value=tex;
    },undefined,()=>{tex.dispose();this.texture=undefined;});
    tex.colorSpace=THREE.SRGBColorSpace;
    tex.minFilter=THREE.LinearFilter;
    tex.generateMipmaps=false;
    this.texture=tex;
  }
  spawn(cue:ContactCue,x:number,y:number,z:number,size:number,life:number,gain:number,priority:number,delay=0){
    let candidate:Accent|undefined;
    for(const slot of this.slots){
      if(slot.age>=slot.life){candidate=slot;break;}
      if(slot.priority<priority && (!candidate || slot.priority<candidate.priority))candidate=slot;
    }
    if(candidate)Object.assign(candidate,{x,y,z,size:size*.54,row:sources[cue].row,age:-delay*.3,
      life:Math.min(.14,life*.38),gain:gain*.48,priority});
  }
  update(dt:number){
    this.begin();
    for(const s of this.slots){
      if(s.age>=s.life)continue;
      const u=s.age/s.life;
      s.age+=dt;
      if(u<0||!this.mesh.material.uniforms.atlas.value)continue;
      this.attrs[0].setXYZW(this.count,s.x,s.y,s.z,s.size*(.7+.36*Math.sin(Math.min(1,u*3)*1.57)));
      this.attrs[1].setXYZ(this.count++,Math.min(7,Math.floor(u*8)),s.row,s.gain*Math.min(1,(1-u)*4));
    }
    this.end();
  }
  reset(){for(const s of this.slots)s.life=0;this.begin();this.end();}
  override dispose(){this.disposed=true;this.texture?.dispose();super.dispose();}
}

import * as T from 'three';
import { textureUrl } from '../hdPacks';

type Kind='stone'|'crystal';
const roles=['color','normal','surface'] as const;

/** Geometric relief only while a chip occupies enough pixels. Both levels use the
 * same UV parameterisation and the same deformation at their common vertices. */
export function fractureGeometry(kind:Kind,detailed:boolean) {
  const stone=kind==='stone';
  const g=new T.IcosahedronGeometry(1,detailed?(stone?2:1):0), p=g.getAttribute('position');
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const chipped=1-.14*Math.max(0,Math.sin(x*6.7+y*4.8-z*5.3));
    if(stone)p.setXYZ(i,(x+.23*y)*chipped,(.70*y+.12*z)*chipped,z*(.88+.18*x)*chipped);
    else p.setXYZ(i,x*(.86+.14*y),y*(.95+.08*z),z*(.70+.18*x));
  }
  g.computeVertexNormals();g.computeBoundingSphere();
  return g;
}

export function fractureLOD(pixels:number,wasDetailed:boolean,count:number) {
  return count>0 && count<=48 && pixels>(wasDetailed?6.5:10);
}

/** Optional, session-owned PBR maps. Keep the plain finish until decode completes;
 * a settings change or teardown can retire this set while the request is in flight. */
export class FractureMaps {
  readonly ready: Promise<void>;
  private disposed=false;
  constructor(private stone:T.MeshStandardMaterial,private crystal:T.MeshStandardMaterial) {
    this.ready=Promise.all([this.load('stone',stone),this.load('crystal',crystal)]).then(()=>{});
  }
  private async load(kind:Kind,m:T.MeshStandardMaterial) {
    const images=await Promise.all(roles.map(async role=>{
      try {
        const src=await textureUrl('fx-fractures',`${kind}-${role}`);
        if(this.disposed)return null;
        const image=new Image();image.src=src;
        await image.decode();
        return image;
      } catch { return null; }
    }));
    if(this.disposed)return;
    const [color,normal,surface]=images.map((image,i)=>{
      if(!image)return null;
      const texture=new T.Texture(image);
      texture.name=`${kind} fracture ${roles[i]}`;
      texture.wrapS=texture.wrapT=T.RepeatWrapping;
      texture.colorSpace=roles[i]==='color'?T.SRGBColorSpace:T.NoColorSpace;
      texture.anisotropy=2;texture.needsUpdate=true;
      return texture;
    });
    m.map=color;m.normalMap=normal;m.roughnessMap=m.aoMap=surface;
    if(surface)m.roughness=kind==='stone'?.96:.85;
    m.normalScale.setScalar(kind==='stone'?.72:.66);m.aoMapIntensity=kind==='stone'?.62:.38;
    m.needsUpdate=true;
  }
  dispose(){
    this.disposed=true;
    for(const m of [this.stone,this.crystal]){
      m.map?.dispose();m.normalMap?.dispose();m.roughnessMap?.dispose();
      m.map=m.normalMap=m.roughnessMap=m.aoMap=null;
      m.roughness=m===this.stone?.91:.32;
      m.needsUpdate=true;
    }
  }
}

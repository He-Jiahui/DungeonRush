import * as T from 'three';
import { valueNoise, type Disposer } from '../util';
import { M } from './vale-builder.js';
import { terraceSkyBounds } from './dawn.js';
import { picture } from './assets';

const {step,minX,minZ,width,height}=terraceSkyBounds;
export function terraceContact(g:T.BufferGeometry,d:Disposer){
  const p=g.getAttribute('position'),n=g.getAttribute('normal');
  const uv=new Float32Array(p.count*2),tint=new Float32Array(p.count*3),layers=g.getAttribute('aMat');
  for(let i=0;i<p.count;i++){
    // Upper architecture must not sample the floor under its own footprint. Its
    // separate faces share the white border texel instead.
    const y=p.getY(i),x=p.getX(i),z=p.getZ(i),ny=n.getY(i),layer=layers.getX(i);
    const floor=Math.abs(y)<.048 && ny>.78;
    const grain=valueNoise(x*.31+y*.08,z*.27),low=Math.max(0,1-Math.abs(y)/1.7);
    let r=1,green=1,b=1;
    if(layer===M.ASHLAR||layer===M.MARBLE||layer===M.PAVING||layer===M.FRIEZE){
      // Dusty limestone tops stay warm. Mineral staining collects at damp vertical feet
      // and the back of mouldings rather than darkening every face of a block equally.
      const deposit=low*(1-Math.max(0,ny))*(.31+.29*grain),v=.84+.15*grain;
      r=v*(.94-deposit*.43);green=v*(.86-deposit*.29);b=v*(.72-deposit*.23);
    }else if(layer===M.GOLD){
      const oxide=(.19+.61*grain)*(.49+.45*(1-Math.max(0,ny)));
      r=.93-.48*oxide;green=.84-.21*oxide;b=.65-.18*oxide;
    }
    tint[3*i]=r;tint[3*i+1]=green;tint[3*i+2]=b;
    uv[i*2]=floor?(p.getX(i)-minX)/(width*step):.5/width;
    uv[i*2+1]=floor?(p.getZ(i)-minZ)/(height*step):.5/height;
  }
  g.setAttribute('uv1',new T.BufferAttribute(uv,2));g.setAttribute('color',new T.BufferAttribute(tint,3));
  const t=picture(d,'dawn-sky-visibility',true);t.name='Dawn Terrace sky visibility';t.channel=1;t.flipY=false;return t;
}

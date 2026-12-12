import * as THREE from 'three';
import type { School } from '../../core/types';

// Each row is a continuous strip: the outer edge carries light, the inside breaks into
// filaments or grains. Close the pattern around a ring without a join at u=0.
const schools: School[] = ['physical','fire','frost','storm','arcane','holy','nature','shadow'];
const rows = schools.length+2, width=256, height=32;
const tau=2*Math.PI;
const ridge=(v:number,center:number,sharp:number)=>{const d=(v-center)*sharp;return Math.exp(-d*d);};
const smooth=THREE.MathUtils.smoothstep;
const byte=(v:number)=>Math.round(255*THREE.MathUtils.clamp(v,0,1));

export const beadRow=schools.length, fleckRow=beadRow+1;
export function filmRow(school:School) { return schools.indexOf(school); }
export function filmV(row:number,v:number) { return (row*height+.5+v*(height-1))/(rows*height); }

/** Original linear RGB/coverage; all clips can sample one mipmapped texture in either renderer. */
export function castFilm() {
  const pixels=new Uint8Array(width*height*rows*4);
  for(let row=0;row<rows;row++)for(let x=0;x<width;x++){
    const u=(x+.5)/width, a=tau*u;
    const school=schools[row], roll=Math.sin(3*a+.55*Math.sin(5*a)), ripple=Math.sin(8*a+.7*Math.sin(4*a));
    const tooth=1-Math.abs((u*12%1)*2-1);
    for(let y=0;y<height;y++) {
      const v=(y+.5)/height;
      let alpha, value;
      if(row===beadRow){
        const dx=2*u-1,dy=2*v-1,r=Math.hypot(dx,dy);
        const pin=Math.exp(-8*(Math.abs(dx)*1.15+Math.abs(dy)*.82));
        const corona=.46*Math.exp(-4.6*r*r)+.27*Math.exp(-11*r*r);
        alpha=(1-smooth(r,.68,1))*(corona+pin);
        value=.43+.57*Math.exp(-5*r*r);
      }else if(row===fleckRow){
        const dx=2*u-1,dy=2*v-1, split=dy+.22*dx;
        alpha=1-smooth(Math.abs(dx)*.92+Math.abs(split)*1.10,.67,.99);
        value=.40+.60*smooth(split,-.18,.08);
      }else{
        const edge=.76+.055*roll+.025*ripple;
        const lip=ridge(v,edge,16), mist=ridge(v,edge-.10,4.7);
        let ribbon:number;
        if(school==='frost'||school==='arcane'){
          // Slender facets with slanted fractures, instead of filling a flat disc.
          const plane=ridge(v,.25+.37*tooth,10);
          ribbon=plane*(.30+.40*tooth)+.36*ridge(v,.25+.24*(1-tooth),17);
        }else if(school==='physical'){
          const grit=.5+.5*Math.sin(19*a+2.3*ripple+7*v);
          ribbon=ridge(v,.40+.13*roll,8)*(.21+.56*grit)+.38*ridge(v,.15+.13*ripple,15)*grit;
        }else if(school==='storm'){
          ribbon=.75*ridge(v,.33+.22*tooth+.12*ripple,14)+.30*ridge(v,.27-.12*ripple,19);
        }else if(school==='holy'){
          ribbon=.57*ridge(v,.40+.16*roll,12)+.44*ridge(v,.39-.14*roll,14);
        }else if(school==='nature'){
          ribbon=.55*ridge(v,.38+.23*Math.abs(roll),11)+.44*ridge(v,.36-.18*Math.abs(roll),14);
        }else if(school==='shadow'){
          ribbon=ridge(v,.48+.16*roll,4.1)*(.48+.20*ripple)*(1-.83*ridge(v,.48+.16*roll,14));
        }else{
          const lobe=.5+.5*Math.sin(5*a+1.8*roll);
          ribbon=ridge(v,.38+.17*roll+.08*ripple,8)*(.24+.54*lobe)+.36*ridge(v,.20-.12*roll,14);
        }
        const grain=.5+.5*Math.sin(27*a+1.8*Math.sin(6*a)+12*v);
        const feather=smooth(v,0,.14)*(1-smooth(v,.86,1));
        alpha=feather*(.80*lip+.42*mist*(.68+.32*grain)+.85*ribbon);
        value=.43+.49*lip+.23*mist+.43*ribbon;
      }
      const i=4*((row*height+y)*width+x);
      pixels[i]=pixels[i+1]=pixels[i+2]=byte(value);pixels[i+3]=byte(alpha);
    }
  }
  const texture=new THREE.DataTexture(pixels,width,rows*height);
  texture.name='Cast foil and light';texture.minFilter=THREE.LinearMipmapLinearFilter;
  texture.magFilter=THREE.LinearFilter;texture.generateMipmaps=true;texture.needsUpdate=true;
  return texture;
}

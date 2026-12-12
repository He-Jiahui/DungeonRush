import * as THREE from 'three';

// Authored emitter textures can also name one of these small, linear coverage masks.
// Colour still comes from the artist's curve; the mask supplies the material's silhouette and relief.
export const particleMasks = ['cinder', 'splinter', 'rime', 'glint', 'wisp', 'pollen', 'pearl'] as const;
export type ParticleMask = typeof particleMasks[number];
type Mask = ParticleMask | 'crest' | 'wash' | 'echo' | 'filament' | 'sheath';
const tau = Math.PI * 2;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smooth = (a: number, b: number, n: number) => { const t = clamp((n-a)/(b-a)); return t*t*(3-2*t); };
const gaussian = (x: number) => Math.exp(-x*x);

export function particleMask(path: string): ParticleMask | undefined {
  if (!path.startsWith('builtin:')) return;
  return particleMasks.find(k => path === 'builtin:' + k);
}
export function isPigment(mask: ParticleMask) {
  return mask === 'splinter' || mask === 'wisp' || mask === 'pollen' || mask === 'rime';
}

function particle(kind: ParticleMask, u: number, v: number) {
  // A diagonal grain catches the light even on flakes that cover only a few pixels.
  const x = (2*u-1)*.91 + (2*v-1)*.41, y = (2*v-1)*.91 - (2*u-1)*.41;
  const r = Math.hypot(x,y), edge = 1-smooth(.77,.98,r);
  let light = 1, alpha: number;
  switch (kind) {
    case 'rime': case 'splinter': {
      const width = kind === 'rime' ? .52 : .32;
      const cut = Math.abs(x+.12*y)/width + Math.abs(y)*(y>0?1.24:.98);
      alpha = (1-smooth(.70,1,cut))*.94 + .14*gaussian(r*2.5);
      light = .39 + .52*smooth(-.10,.04,x-.13*y) + .09*gaussian((x-.10*y)*15);
      break;
    }
    case 'cinder': {
      const core = gaussian((x+.12*y)*4.1)*gaussian((y-.15)*2.2);
      alpha = .31*gaussian(r*1.95) + .88*core;
      light = .54+.46*core;
      break;
    }
    case 'wisp': case 'pollen': {
      const fold = .15*Math.sin(y*4.5), flank = (x-fold)*(kind==='wisp'?1.3:1.85);
      const body = 1-smooth(.15,.94,Math.hypot(flank, y*1.16));
      const curl = .5 + .5*Math.cos(x*8+y*4+1.3*Math.sin(y*4));
      alpha = body*(.38+.56*curl);
      light = .52+.45*curl;
      break;
    }
    case 'glint': case 'pearl': {
      const core = gaussian(r*(kind==='glint'?4.3:3.2));
      const rays = gaussian(x*13)*gaussian(y*2.5) + gaussian(y*12)*gaussian(x*3.1);
      alpha = .31*gaussian(r*1.8) + .65*core + (kind==='glint'?.40:.12)*rays;
      light = .67+.33*core;
      break;
    }
  }
  return [light, clamp(alpha)*edge];
}

function ribbon(kind: 'crest'|'wash'|'echo'|'filament'|'sheath', u: number, v: number) {
  const a = tau*u;
  if (kind === 'filament' || kind === 'sheath') {
    const cross = 2*v-1, drift = .13*Math.sin(1.5*a+.4);
    const tip = smooth(0,.15,u)*(1-smooth(.90,1,u));
    const spine = gaussian((cross-drift)*3.8);
    const glancing = gaussian((cross+.41*Math.sin(1.5*a))*9);
    return [kind==='filament'?.84+.16*spine:.48+.45*spine,
      (1-smooth(.67,1,Math.abs(cross)))*tip*(kind==='filament'?.39+.58*spine:.16+.43*spine+.26*glancing)];
  }
  // Periodic in the circumferential coordinate: the ring has no texture seam.
  const swell = .50*Math.sin(5*a+.6)+.31*Math.sin(9*a-.8)+.19*Math.sin(19*a);
  const grain = .5+.5*Math.sin(23*a+2.4*Math.sin(7*a)+5*v);
  const lace = .5+.5*Math.cos(11*a+2.1*Math.sin(3*a)+10*v);
  const d = 1-v; // distance behind the actual outer edge
  const feather = smooth(0,.085,d)*(1-smooth(.70,1,d));
  if (kind==='wash') {
    const bank = .27+.12*swell;
    const ridge = gaussian((d-bank)*4.1);
    const fibre = gaussian((d-.54-.17*swell)*11)*smooth(.25,.80,lace);
    return [.44+.42*ridge+.14*fibre,feather*(.09+.70*ridge*(.34+.66*grain)+.41*fibre)];
  }
  const ridge = gaussian((d-(kind==='crest'?.29:.44)-.12*swell)*(kind==='crest'?4.8:5.7));
  return [.72+.28*ridge,feather*ridge*(kind==='crest'?.64+.36*grain:.12+.88*smooth(.25,.8,lace))];
}

/** Owned by the effect layer. All live and pooled casts share these mipmapped masks. */
export class EffectMasks {
  private readonly maps = new Map<Mask, THREE.DataTexture>();
  get(kind: Mask) {
    const cached = this.maps.get(kind);
    if (cached) return cached;
    const strip = kind==='crest'||kind==='wash'||kind==='echo'||kind==='filament'||kind==='sheath';
    const w=strip?256:48, h=strip?32:48, data=new Uint8Array(w*h*4);
    for(let y=0;y<h;y++) for(let x=0;x<w;x++) {
      const u=(x+.5)/w, v=(y+.5)/h;
      const [value, coverage]=strip?ribbon(kind,u,v):particle(kind,u,v);
      const i=4*(w*y+x);
      data[i]=data[i+1]=data[i+2]=Math.round(255*clamp(value));
      data[i+3]=Math.round(255*clamp(coverage));
    }
    const tex=new THREE.DataTexture(data,w,h);
    tex.name='Combat material: '+kind;
    tex.magFilter=THREE.LinearFilter;
    tex.minFilter=THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;
    if(kind==='crest'||kind==='wash'||kind==='echo')tex.wrapS=THREE.RepeatWrapping;
    tex.needsUpdate=true;
    this.maps.set(kind,tex);
    return tex;
  }
  dispose() { for(const map of this.maps.values()) map.dispose(); this.maps.clear(); }
}

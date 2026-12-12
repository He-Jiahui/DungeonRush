import type { DungeonLayout } from '../../core/types';
import { smoothstep, valueNoise } from '../util';
import { groundOf } from '../ground';

// The three meadow shelves reverse direction. Their trail must turn on the two ramps rather than
// point the player straight up an unwalkable lip. Coordinates and widths are in dungeon metres.
const way = [[50,17],[50,36],[51,46],[64,53],[82,56],[99,52],[108,52],[109,61],[109,77],
  [96,80],[76,84],[61,81],[44,79],[28,77],[26,86],[27,104],[46,109],[65,106],[85,108],[105,108],
  [119,107],[133,103],[151,109],[169,106],[184,110],[184,133],[181,148],[158,158],[145,160]];
export const CRAGS_LAKE_Y=-210.4*.3;
type GroundPlan = { trail: (x:number,z:number)=>number; paving: (x:number,z:number)=>number; moisture:(x:number,y:number,z:number)=>number };
const plans = new WeakMap<DungeonLayout, GroundPlan>();

/** Paint once per layout; the same raster drives grass/flower clearance and the visible ground. */
export function cragsWay(l:DungeonLayout):GroundPlan {
  const cached=plans.get(l); if(cached)return cached;
  const w=l.cols+1, trail=new Uint8Array(w*(l.rows+1)), paving=new Uint8Array(trail.length);
  const floor=(x:number,z:number)=>x>=0 && z>=0 && x<l.cols && z<l.rows && l.tiles[z*l.cols+x]===1;
  function stamp(x0:number,z0:number,x1:number,z1:number,sample:(x:number,z:number)=>number, target:Uint8Array) {
    for(let z=Math.max(0,Math.floor(z0));z<=Math.min(l.rows,Math.ceil(z1));z++)
      for(let x=Math.max(0,Math.floor(x0));x<=Math.min(l.cols,Math.ceil(x1));x++) {
        if(!floor(x,z) && !floor(x-1,z) && !floor(x,z-1) && !floor(x-1,z-1))continue;
        const i=z*w+x; target[i]=Math.max(target[i],Math.round(255*sample(x,z)));
      }
  }
  for(let i=1;i<way.length;i++) {
    const [ax,az]=way[i-1],[bx,bz]=way[i],dx=bx-ax,dz=bz-az,len=dx*dx+dz*dz;
    stamp(Math.min(ax,bx)-4, Math.min(az,bz)-4, Math.max(ax,bx)+4, Math.max(az,bz)+4,(x,z)=>{
      const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/len));
      const d=Math.hypot(x-ax-t*dx,z-az-t*dz), fringe=valueNoise(x*.24,z*.24);
      return 1-smoothstep((d-.9-fringe*.77)/1.7);
    },trail);
  }
  // Roadfoot shrine, covered cloisters, Guest-Hall, Weighing Floor and Scale Gate have different
  // extents. Ease out the broken flagstones at their edges into the grass and shingle.
  for(const [x0,z0,x1,z1] of [[31,5,69,31],[160,90,210,118],[178,118,190,146],
    [150,146,214,174],[107,141,146,180],[24,122,88,170],[79,178,122,222]])
    stamp(x0-1,z0-1,x1+1,z1+1,(x,z)=>smoothstep((1+Math.min(x-x0,x1-x,z-z0,z1-z)+valueNoise(x*.35,z*.35))/3),paving);
  const sample=(a:Uint8Array,x:number,z:number)=>{
    if(x<0||z<0||x>=l.cols||z>=l.rows)return 0;
    const ix=Math.floor(x),iz=Math.floor(z),k=iz*w+ix,fx=x-ix,fz=z-iz;
    return ((a[k]*(1-fx)+a[k+1]*fx)*(1-fz)+(a[k+w]*(1-fx)+a[k+w+1]*fx)*fz)/255;
  };
  const pool=l.props.find(p=>p.kind==='fountain');
  const poolY=pool ? groundOf(l)(pool.pos.x,pool.pos.z)+.08 : 0;
  const moisture=(x:number,y:number,z:number)=>{
    const shore=1-smoothstep((y-CRAGS_LAKE_Y-.45)/4.2);
    if(!pool)return shore;
    const footprint=Math.hypot(x-pool.pos.x,(z-pool.pos.z)*.84)-pool.scale;
    const spray=(1-smoothstep(footprint/6.5))*(1-smoothstep(Math.abs(y-poolY)/6));
    return Math.max(shore,spray);
  };
  const plan={trail:(x:number,z:number)=>sample(trail,x,z),paving:(x:number,z:number)=>sample(paving,x,z),moisture};
  plans.set(l,plan);return plan;
}

import type {DungeonLayout} from '../core/types';
import type {SceneRegion,ScenePlacement} from './worldContent';
import {dropRef,type AssetRef} from '../timeline/contentBrowser';
interface PlacementTools {
  items:ScenePlacement[];active?:string;pick:(id:string,moved:boolean)=>void;
  accepts:(id:string)=>boolean;add:(id:string,x:number,z:number)=>void;
}
export function regionMap(host:HTMLElement,layout:DungeonLayout,regions:SceneRegion[],selected:string,pick:(id:string)=>void,commit:()=>void,tools?:PlacementTools){
  const c=document.createElement('canvas');c.width=layout.cols*4;c.height=layout.rows*4;c.ariaLabel='场景区域地图';c.title='拖动区域移动中心，拖动右下角改变范围';c.style.touchAction='none';host.append(c);
  const ctx=c.getContext('2d')!,scale=4/layout.cell,px=(x:number)=>(x-layout.origin.x)*scale,pz=(z:number)=>(z-layout.origin.z)*scale;
  const floor=document.createElement('canvas');floor.width=c.width;floor.height=c.height;const g=floor.getContext('2d')!;
  for(let z=0;z<layout.rows;z++)for(let x=0;x<layout.cols;x++){g.fillStyle=['#11151c','#454a51','#273039','#37434b'][layout.tiles[z*layout.cols+x]]??'#181b22';g.fillRect(x*4,z*4,4,4);}
  function paint(){ctx.drawImage(floor,0,0);for(const r of regions){const sel=r.id===selected;ctx.fillStyle=sel?'#4ca2d554':'#72a28255';ctx.strokeStyle=sel?'#80cfff':'#93be9f';const x=px(r.x-r.width/2),y=pz(r.z-r.length/2);ctx.fillRect(x,y,r.width*scale,r.length*scale);ctx.strokeRect(x,y,r.width*scale,r.length*scale);if(sel){ctx.fillStyle='#fff';ctx.fillRect(px(r.x+r.width/2)-2,pz(r.z+r.length/2)-2,5,5);}ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.fillText(r.name,x,y-3);}ctx.fillStyle='#f7c87d';ctx.fillRect(px(layout.spawn.x)-2,pz(layout.spawn.z)-2,5,5);}
  function markers(){
    for(const p of tools?.items??[]){
      ctx.save();ctx.translate(px(p.x),pz(p.z));ctx.fillStyle=p.id===tools?.active?'#ffda75':'#f99087';
      ctx.beginPath();ctx.arc(0,0,5,0,Math.PI*2);ctx.fill();
      if(p.id===tools?.active){ctx.font='11px sans-serif';ctx.fillText(p.name,7,-5);}
      ctx.rotate(-p.yaw*Math.PI/180);ctx.fillRect(-1,4,2,6);ctx.restore();
    }
  }
  const pos=(e:MouseEvent)=>{const b=c.getBoundingClientRect();return {x:layout.origin.x+Math.max(0,Math.min(1,(e.clientX-b.left)/b.width))*c.width/scale,z:layout.origin.z+Math.max(0,Math.min(1,(e.clientY-b.top)/b.height))*c.height/scale};};
  if(tools){
    c.dataset.dropKind='unit';
    c.addEventListener('dr-drag-probe',e=>{
      const r=(e as CustomEvent<AssetRef>).detail;
      if(r.kind==='unit'&&tools.accepts(r.id))e.preventDefault();
    });
    c.ondragover=e=>e.preventDefault();
    c.ondrop=e=>{
      e.preventDefault();e.stopPropagation();const r=dropRef(e),p=pos(e);
      if(r?.kind==='unit'&&tools.accepts(r.id))tools.add(r.id,p.x,p.z);
      else host.parentElement!.querySelector('small')!.textContent='此处需要敌人、首领或召唤物模板';
    };
  }
  c.onpointerdown=e=>{
    if(e.button!==0)return;
    const p=pos(e);
    const point=tools?.items.slice().reverse().find(v=>Math.hypot(v.x-p.x,v.z-p.z)*scale<9);
    if(point&&tools){
      const start={x:point.x,z:point.z};let moved=false;
      c.setPointerCapture(e.pointerId);
      c.onpointermove=ev=>{
        const next=pos(ev);if(Math.hypot(next.x-p.x,next.z-p.z)<.1)return;
        moved=true;Object.assign(point,next);paint();markers();
      };
      const reset=()=>{c.onpointermove=c.onpointercancel=c.onpointerup=null;};
      c.onpointercancel=()=>{reset();Object.assign(point,start);paint();markers();};
      c.onpointerup=()=>{reset();tools.pick(point.id,moved);};
      return;
    }
    const r=[...regions].reverse().find(r=>Math.abs(p.x-r.x)<=r.width/2+.6&&Math.abs(p.z-r.z)<=r.length/2+.6);if(!r)return;
    const base={...r},resize=Math.abs(p.x-r.x-r.width/2)<1.2&&Math.abs(p.z-r.z-r.length/2)<1.2;let moved=false;selected=r.id;c.setPointerCapture(e.pointerId);paint();
    c.onpointermove=ev=>{const n=pos(ev),dx=n.x-p.x,dz=n.z-p.z;if(Math.abs(dx)+Math.abs(dz)<.1)return;moved=true;
      if(resize){r.width=Math.max(.5,base.width+dx);r.length=Math.max(.5,base.length+dz);r.x=base.x+(r.width-base.width)/2;r.z=base.z+(r.length-base.length)/2;}
      else{r.x=base.x+dx;r.z=base.z+dz;}paint();markers();};
    c.onpointerup=()=>{c.onpointermove=null;c.onpointercancel=null;pick(r.id);if(moved)commit();};c.onpointercancel=()=>{Object.assign(r,base);c.onpointermove=c.onpointerup=null;paint();markers();};
  };paint();markers();
}

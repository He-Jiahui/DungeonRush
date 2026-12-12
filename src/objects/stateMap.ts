import { command } from '../timeline/authorControls';
import { conditions,type Cursor,type Machine,type Edge } from './stateMachine';

const width=151,height=64;
const anchor=(x:number,y:number)=>({x,y});
export function stateMap(host:HTMLElement,graph:Machine,selected:string,cursor:Cursor|undefined,
  animation:boolean,labels:Map<string,string>,pick:(state:string)=>void,inspect:(from:string,edgeIndex:number)=>void) {
  const surface=document.createElement('div');
  surface.className='state-surface';host.append(surface);
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.innerHTML='<defs><marker id="state-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 z" fill="#95badc"/></marker></defs>';
  surface.append(svg);
  const positions=new Map<string,{x:number;y:number}>();
  function node(id:string,name:string,detail:string,x:number,y:number){
    const card=document.createElement('article'),small=document.createElement('small');
    card.dataset.state=id;
    card.classList.toggle('running',cursor?.id===id);
    const title=command(name,()=>pick(id));
    title.ariaPressed=String(id===selected);title.title=name;
    title.disabled=id==='*';
    small.textContent=detail;
    small.title=detail;
    card.append(title,small);
    const place=(x:number,y:number)=>{
      card.style.left=x+'px';card.style.top=y+'px';
      positions.set(id,anchor(x,y));
    };
    place(x,y);surface.append(card);
    const state=graph.states.find(s=>s.id===id);
    if(!state)return;
    card.onpointerdown=e=>{
      if(e.button!==0||e.target===title)return;
      card.setPointerCapture(e.pointerId);
      const start=positions.get(id)!;
      card.onpointermove=v=>{
        place(Math.max(0,start.x+v.clientX-e.clientX),Math.max(0,start.y+v.clientY-e.clientY));draw();
      };
      const reset=()=>{card.onpointermove=card.onpointerup=card.onpointercancel=null;};
      card.onpointerup=()=>{state.position=positions.get(id);reset();};
      card.onpointercancel=()=>{place(start.x,start.y);reset();draw();};
    };
  }
  graph.states.forEach((s,i)=>{
    const name=(s.id===graph.initial?'▶ ':'')+s.name;
    const ref=s.motion??s.skill;
    const idle=animation?'单位默认动作':s.approach===undefined?'等待转移':'靠近目标';
    node(s.id,name,ref?labels.get(ref.id)??'待映射':idle,s.position?.x??(14+i%2*322),s.position?.y??(18+Math.floor(i/2)*145));
  });
  if(graph.edges.some(e=>e.from==='*'))node('*','任意状态','全局转移',14,Math.max(...[...positions.values()].map(v=>v.y))+145);
  const links=graph.edges.map((edge,index)=>{
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('marker-end','url(#state-arrow)');
    const active=cursor?.edge===edge;
    path.setAttribute('stroke',active?'#72d19f':'#779abc');path.setAttribute('fill','none');
    path.setAttribute('stroke-width',active?'2.5':'1.5');
    if(edge.from==='*')path.setAttribute('stroke-dasharray','5 3');
    svg.append(path);
    const label=command(describe(edge),()=>inspect(edge.from==='*'?selected:edge.from,index));
    label.title=label.textContent+' · 优先级 '+edge.priority;
    label.className='state-wire'+(active?' traversed':'');surface.append(label);
    const lane=graph.edges.slice(0,index).filter(e=>e.from===edge.from&&e.to===edge.to).length;
    return ()=>{
      const a=positions.get(edge.from)!,b=positions.get(edge.to)!;
      const horizontal=Math.abs(b.x-a.x)>=Math.abs(b.y-a.y);
      const side=horizontal?Math.sign(b.x-a.x):Math.sign(b.y-a.y);
      const dx=horizontal?width/2*side:0,dy=horizontal?0:height/2*side;
      const x=a.x+width/2+dx,y=a.y+height/2+dy,X=b.x+width/2-dx,Y=b.y+height/2-dy;
      const bend=side*(19+lane*34);
      const midX=(x+X)/2+(horizontal?0:bend),midY=(y+Y)/2+(horizontal?bend:0);
      path.setAttribute('d',`M${x} ${y} Q${midX*2-(x+X)/2} ${midY*2-(y+Y)/2} ${X} ${Y}`);
      label.style.left=midX+'px';label.style.top=midY+'px';
    };
  });
  function draw(){
    const points=[...positions.values()];
    surface.style.width=Math.max(...points.map(p=>p.x))+width+32+'px';
    surface.style.height=Math.max(...points.map(p=>p.y))+height+48+'px';
    for(const update of links)update();
  }
  draw();
}
function describe(edge:Edge){
  return conditions[edge.when]+(['hit','casting','ready','dead'].includes(edge.when)?'':' '+edge.value);
}

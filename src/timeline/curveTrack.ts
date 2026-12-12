import { sampleCurve, type CurveKey } from '../objects/curve';
import { command } from './contentBrowser';
import { curveEditor } from './curveEditor';

export function curveRange(keys: CurveKey[], min: number, max: number): [number,number] {
  const low = Math.min(0,...keys.map(k => k.y)), high = Math.max(1,...keys.map(k => k.y));
  const pad = (high - low) * .25;
  return [Math.min(low,Math.max(min,low-pad)), Math.max(high,Math.min(max,high+pad))];
}

/** Shared controls for a track instance and a particle layer. The draft owns the serialized curve. */
export function automationControls(host: HTMLElement, name:string, keys: CurveKey[], end:number,
  min:number, max:number, recording:boolean, write:(keys:CurveKey[])=>void,
  toggle:()=>void, insert:()=>void, remove:()=>void) {
  const box = document.createElement('section'), toolbar = document.createElement('div');
  box.className = 'automation-controls';
  const arm = command(recording ? '● 停止录制' : '● 录制',toggle);
  arm.ariaPressed = String(recording);
  toolbar.append(arm, command('◆ 当前帧',insert), command('移除包络',remove));
  const points = structuredClone(keys);
  box.append(toolbar);
  curveEditor(box,points,name + ' · 局部秒',{x:[0,Math.max(end,...keys.map(k=>k.x),1/60)],
    y:curveRange(keys,min,max)},()=>write(structuredClone(points)));
  host.append(box);
}

export function drawCurveTrack(parent:HTMLElement, keys:CurveKey[], start:number, duration:number,
  end:number, seek:(time:number)=>void, change:(keys:CurveKey[])=>void) {
  const canvas = document.createElement('canvas');
  canvas.className = 'automation-plot';
  canvas.width = 1200;
  canvas.height = 92;
  canvas.title = '单击定位 · 双击添加关键帧 · 拖动调整时间和数值';
  canvas.style.left = start/end*100+'%';
  canvas.style.width = duration/end*100+'%';
  parent.append(canvas);
  const ctx = canvas.getContext('2d')!;
  const points = structuredClone(keys);
  const [low, high] = curveRange(keys,-Infinity,Infinity);
  const y = (n:number) => 84 - 76*(n-low)/(high-low);
  const draw = () => {
    ctx.clearRect(0,0,1200,92);
    ctx.strokeStyle = '#77bcff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (let i=0;i<=1200;i+=2) ctx.lineTo(i,y(sampleCurve(points,i/1200*duration)));
    ctx.stroke();
    ctx.fillStyle = '#ffbd59';
    for (const p of points) {
      ctx.beginPath();
      ctx.ellipse(p.x/duration*1200,y(p.y),Math.min(40,4800/Math.max(1,canvas.clientWidth)),8,0,0,2*Math.PI);
      ctx.fill();
    }
  };
  const coords = (ev:MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0,Math.min(duration,Math.round((ev.clientX-rect.left)/rect.width*duration*60)/60));
    const value = low + (high-low) * Math.min(1,Math.max(0,(84-(ev.clientY-rect.top)/rect.height*92)/76));
    return {x,y:+value.toFixed(4)};
  };
  canvas.onpointerdown = ev => {
    if (ev.button !== 0) return;
    const p = coords(ev);
    const k = points.find(k => Math.abs(k.x-p.x)*canvas.clientWidth/duration <= 8 && Math.abs(y(k.y)-y(p.y))<18);
    canvas.setPointerCapture(ev.pointerId);
    let moved = false;
    const reset = () => { canvas.onpointermove=null;canvas.onpointerup=null; };
    canvas.onpointermove = v => {
      if (!k || Math.hypot(v.clientX-ev.clientX,v.clientY-ev.clientY)<3) return;
      const next=coords(v);
      if(points.some(q=>q!==k&&Math.abs(q.x-next.x)<1e-6))return;
      Object.assign(k,next);
      points.sort((a,b)=>a.x-b.x);
      moved=true;
      draw();
    };
    canvas.onpointercancel = () => {reset();points.splice(0,points.length,...structuredClone(keys));draw();};
    canvas.onpointerup = () => {reset();if(moved)change(points);else seek(start+(k?.x??p.x));};
  };
  canvas.ondblclick = e => {
    const p=coords(e);
    if (points.length>=512 || points.some(k=>Math.abs(k.x-p.x)<1e-6)) return;
    points.push(p);
    change(points.sort((a,b)=>a.x-b.x));
  };
  draw();
}

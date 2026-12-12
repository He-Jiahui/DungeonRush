import { createAudio, type ScoreLayer } from '../assets/greywolf/audio.js';
import { SCORES, type Note, type Cue } from '../src/audio/music/scores';
import { CHARTS, SECTIONS, type Part } from '../src/audio/music/arrangement';
import { Conductor } from '../src/audio/music/scorePlayer';
import { prepareEnsemble } from '../src/audio/music/sampler';
import { inRoom } from '../src/audio/music/acoustics';
import { playBar } from '../src/audio/music/orchestra';
import { degreeToMidi } from '../src/audio/music/theory';

declare const EMBEDDED_AUDIO: string;
const names = ['落烬铸造厂','沉没圣物殿','月守要塞','灰风草原','脂灯关','赦罪群崖','演武庭院','荒原哨站','沉钟矿井','黄泉渡','阎罗殿','夏至巨石阵','灯镇','金线铁路','无名山谷','月下巡夜','符文术庭','元素试炼场','烛光祭仪场'];
const rows: [Part,string,string][] = [
  ['lead','主旋律','#54dfc8'],['reply','回应声部','#73cde7'],['choir','唱诗班','#c299f6'],
  ['strings','弦乐 / 管乐','#8fa7fe'],['keys','钢琴 / 拨弦','#f5c16e'],['guitar','吉他','#f18e68'],
  ['pad','Pad 铺底','#bb9ee8'],['bass','Bass','#eb7bac'],['kick','底鼓','#f38c97'],
  ['snare','军鼓','#ffba87'],['hat','踩镲','#fee28e'],['perc','杂打','#74c4fd'],
  ['fx','FX 转场','#76dc9b'],['air','环境','#6ca7c4'],
];
const group = (n: Note): Part => {
  if (n.part) return n.part;
  switch (n.voice) {
    case 'choir': case 'hat': case 'snare': case 'kick': return n.voice;
    case 'hardKick': return 'kick';
    case 'viola': case 'cello': case 'horn': case 'reed': case 'flute': return 'strings';
    case 'drive': case 'clean': return 'guitar';
    case 'bass808': case 'reese': case 'acid': return 'bass';
    case 'glassPad': case 'airPad': return 'pad';
    case 'swell': case 'noiseRise': case 'crash': case 'reverse': case 'spark': return 'fx';
    case 'wind': case 'rain': case 'surf': case 'embers': case 'steam': case 'cave': case 'lava': case 'drop': return 'air';
    case 'piano': case 'dulcimer': case 'chime': case 'bell': case 'harp': case 'pick': case 'lute': case 'chop': return 'keys';
    default: return 'perc';
  }
};
const $ = (id: string) => document.getElementById(id)!;
const select = (id: string) => $(id) as HTMLSelectElement;
const press = (parent: string,i: number) => [...$(parent).children].forEach((e,k)=>e.setAttribute('aria-pressed',String(i===k)));
const canvas = $('timeline') as HTMLCanvasElement;
const engine = createAudio();
const scores = Object.entries(SCORES);
const cues: Cue[] = ['explore','encounter','combat','boss'];
const labels = ['平静','遭遇','战斗','Boss'];
const num = (x: number) => String(x+1).padStart(2,'0');
const noteNames = ['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const muted = new Set<Part>(), solo = new Set<Part>();
const mix = new Map<Part,number>();
const buses = new Map<Part,GainNode>();
const gain = (p: Part) => muted.has(p) || solo.size && !solo.has(p) ? 0 : mix.get(p) ?? 1;
let choice=0, mode=0, phase=0, playing=false, follow=true, seek=0, jump=-1, loop=32;
let score=scores[choice][1], n=score.pulse.length;
let layer: ScoreLayer | undefined, line: Conductor | undefined, next=0, version=0;
type Frame = ReturnType<Conductor['next']>;
let plan: Frame[]=[];
const scheduled: { at:number; f:Frame }[]=[];
const target = (bar:number): Cue => mode ? cues[mode-1] : bar<6 || bar>=29 ? 'explore' : bar<10 ? 'encounter' : bar<22 ? 'combat' : 'boss';
function step(c:Conductor) {
  const cue=target(c.nextBar);
  const level = cue==='boss' ? mode ? phase : (c.nextBar<24 ? 0 : c.nextBar<26 ? 1 : 2) : cue==='combat' ? 1 : 0;
  return c.next(cue,level as 0|1|2);
}
function rebuild(){
  const c=new Conductor(score,target(0));
  plan=Array.from({length:32*n},()=>step(c));
  draw();
}
function chord(bar:number) {
  const root=(bar>=16 && bar<24?CHARTS[score.style].bridge:score.chords)[bar%8];
  const minor=bar>=24 && (score.scale==='ionian'||score.scale==='mixolydian') && root===3;
  const m=(i:number)=>degreeToMidi(minor?'aeolian':score.scale,score.root,root+i);
  return noteNames[m(0)%12]+(m(4)-m(0)===6?'°':m(4)-m(0)===8?'+':m(2)-m(0)===3?'m':'');
}
const rowHeight=()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--row'));
function draw(){
  if(!plan.length)return;
  const w=Math.max(928,$('scroll').clientWidth)*Number(select('zoom').value);
  const rh=rowHeight(),h=78+rows.length*rh;
  $('sheet').style.width=w+'px';
  const dpr=Math.min(2,devicePixelRatio);
  canvas.width=w*dpr;canvas.height=h*dpr;canvas.style.height=h+'px';
  const ctx=canvas.getContext('2d')!;ctx.scale(dpr,dpr);
  const bw=w/32, sw=bw/n;
  ctx.font='11px monospace';
  for(let bar=0;bar<32;bar++){
    const x=bar*bw;
    ctx.fillStyle=bar%8<4?'#151a25':'#1a202c';ctx.fillRect(x,0,bw,h);
    ctx.fillStyle=bar%4?'#292f3e':'#465267';ctx.fillRect(x,0,1,h);
    ctx.fillStyle='#adb7ca';ctx.fillText(num(bar),x+5,14);
    ctx.fillStyle='#dfd0b2';ctx.fillText(chord(bar),x+4,69);
  }
  ctx.beginPath();ctx.strokeStyle='#ffc379';ctx.lineWidth=1.8;
  plan.forEach((f,i)=>ctx.lineTo(i*sw,52-(f.bpm-50)*.23));ctx.stroke();
  for(let j=0;j<rows.length;j++){
    const y=78+j*rh;
    ctx.fillStyle='#323746';ctx.fillRect(0,y,w,1);
    if(j%2){ctx.fillStyle='#ffffff04';ctx.fillRect(0,y,w,rh)}
  }
  for(const [i,frame] of plan.entries())for(const ev of frame.notes){
    const p=group(ev), j=rows.findIndex(r=>r[0]===p);
    const y=78+j*rh,x=i*sw+ev.at/frame.duration*sw;
    const pitch=j>=8 ? 0 : Math.min(1,Math.max(0,(ev.midi-36)/48))-.5;
    const len=Math.max(2.1,sw*ev.duration/frame.duration-.8);
    ctx.fillStyle=rows[j][2];
    ctx.globalAlpha=gain(p)>0?.14:.036;
    ctx.fillRect(x,y+4,len,rh-8);
    ctx.globalAlpha=gain(p)>0?Math.min(1,.52+ev.gain*2.4):.15;
    ctx.fillRect(x,y+rh*.5-pitch*(rh-10)-2,len,j<8?4:5+ev.gain*24);
  }
  ctx.globalAlpha=1;
}
function updateMix(){
  rows.forEach(([p],i)=>{
    const row=$('tracks').children[i];
    row.classList.toggle('silent',!gain(p));
    row.querySelector('.mute')!.setAttribute('aria-pressed',String(muted.has(p)));
    row.querySelector('.solo')!.setAttribute('aria-pressed',String(solo.has(p)));
    const bus=buses.get(p);
    if(bus)bus.gain.setTargetAtTime(gain(p),bus.context.currentTime,.012);
  });
  draw();
}
rows.forEach(([p,label,color],i)=>{
  const row=document.createElement('div');
  row.className='label';row.style.setProperty('--c',color);
  row.innerHTML='<sub>'+num(i)+'</sub><b>'+label+'</b><button class="mute" title="静音">M</button><button class="solo" title="独奏">S</button><input type="range" aria-label="'+label+'音量" min="0" max="140" value="100">';
  for(const [cls,set] of [['mute',muted],['solo',solo]] as const){
    row.querySelector('.'+cls)!.addEventListener('click',()=>{if(set.has(p))set.delete(p);else set.add(p);updateMix()});
  }
  row.querySelector('input')!.oninput=e=>{mix.set(p,Number((e.target as HTMLInputElement).value)/100);updateMix()};
  $('tracks').appendChild(row);
});
$('reset').onclick=()=>{muted.clear();solo.clear();mix.clear();document.querySelectorAll<HTMLInputElement>('.label input').forEach(el=>el.value='100');updateMix()};
function position(f:Frame,frac=0){
  const x=(f.bar+(f.slot+frac)/n)/32;
  $('cursor').style.left=(x*100)+'%';
  $('clock').textContent=num(f.bar)+'.'+num(f.slot);
  $('tempo').textContent=f.bpm.toFixed(1)+' BPM';
  $('queue').textContent=jump>=0?'下一小节接入 '+num(jump):labels[cues.indexOf(f.cue)]+'　·　'+SECTIONS[Math.floor(f.bar/4)];
  [...$('sections').children].forEach((b,i)=>{
    b.classList.toggle('live',Math.floor(f.bar/4)===i);
    b.classList.toggle('next',jump>=0&&Math.floor(jump/4)===i);
  });
  const scroll=$('scroll'),px=x*canvas.clientWidth;
  if(follow && (px>scroll.scrollLeft+scroll.clientWidth-10 || px<scroll.scrollLeft))scroll.scrollLeft=Math.max(0,px-50);
}
function move(bar:number) {
  if(playing){jump=bar;return}
  seek=bar;position(plan[bar*n]);
}
SECTIONS.forEach((label,i)=>{
  const button=document.createElement('button');button.textContent='▶ '+label;button.onclick=()=>move(i*4);$('sections').appendChild(button);
});
const locate=(e:MouseEvent)=>Math.min(31,Math.max(0,Math.floor(e.offsetX/canvas.clientWidth*32)));
canvas.onclick=e=>move(locate(e));
canvas.onmousemove=e=>{
  const row=rows[Math.floor((e.offsetY-78)/rowHeight())],bar=locate(e);
  const slice=plan.slice(bar*n,(bar+1)*n);
  const voices=new Set(slice.flatMap(f=>f.notes.filter(ev=>row && group(ev)===row[0]).map(ev=>ev.voice)));
  $('readout').textContent='第 '+num(bar)+' 小节　'+chord(bar)+'　'+(row?row[1]+'　'+([...voices].join(' · ')||'休止'):slice[0].bpm+' BPM');
};
function schedule(){
  if(!engine.ready)return;
  engine.update(.03);
  if(!playing||!line||!layer)return;
  const now=layer.output.context.currentTime;
  if(next<now)next=now+.03;
  while(next<now+.18){
    if(line.downbeat){
      if(jump>=0){line.seek(jump);jump=-1}
      else if(loop<32 && line.nextBar%loop===0)line.seek((line.nextBar+32-loop)%32);
    }
    const f=step(line);
    for(const ev of f.notes){
      const p=group(ev), bus=buses.get(p)!;
      const part=layer;
      playBar({output:bus,bow:part.bow,fade:part.fade,hit:(name,t,v,r)=>part.hit(name,t,v*gain(p),r)},score,f.cue,next,[ev]);
    }
    scheduled.push({at:next,f});next+=f.duration;
    while(scheduled.length>8)scheduled.shift();
  }
}
function paint(){
  if(playing&&layer&&scheduled.length){
    const t=layer.output.context.currentTime;
    while(scheduled.length>1&&scheduled[1].at<=t)scheduled.shift();
    const {f,at}=scheduled[0];seek=f.bar;
    position(f,Math.min(1,Math.max(0,(t-at)/f.duration)));
    rows.forEach(([p],i)=>$('tracks').children[i].classList.toggle('hot',!!gain(p)&&f.notes.some(ev=>group(ev)===p)));
  }
  requestAnimationFrame(paint);
}
const volume=()=>engine.setVolume({master:.83,music:Number(($('vol') as HTMLInputElement).value)/100,sfx:0});
$('vol').oninput=volume;
function stop(){
  version++;playing=false;layer?.fade(.34);layer=undefined;line=undefined;scheduled.length=0;buses.clear();jump=-1;
  $('play').textContent='▶　播放';$('play').removeAttribute('disabled');
}
async function start(){
  const id=++version;
  $('play').textContent='载入中';$('play').setAttribute('disabled','');
  engine.unlock();volume();
  for(let i=0;!engine.ready&&i<100;i++)await new Promise(r=>setTimeout(r,30));
  if(id!==version)return;
  if(!engine.ready){stop();$('queue').textContent='音频未启用';return}
  layer=inRoom(engine.createScoreLayer(),score);
  const ctx=layer.output.context;
  const ok=await prepareEnsemble(ctx,EMBEDDED_AUDIO);
  if(id!==version)return;
  if(!ok)$('readout').textContent='音色包解码失败，使用合成音色';
  for(const [p] of rows){
    const g=ctx.createGain();g.gain.value=gain(p);g.connect(layer.output);buses.set(p,g);
  }
  line=new Conductor(score,target(seek));line.seek(seek);
  next=ctx.currentTime+.05;playing=true;jump=seek;
  $('play').removeAttribute('disabled');$('play').textContent='■　停止';
  schedule();
}
$('play').onclick=()=>playing?stop():void start();
$('home').onclick=()=>{const was=playing;stop();seek=0;position(plan[0]);if(was)void start()};
$('follow').onclick=()=>{follow=!follow;$('follow').setAttribute('aria-pressed',String(follow))};
select('loop').onchange=()=>{loop=Number(select('loop').value)};
select('zoom').onchange=draw;
window.onresize=draw;
function change(){
  press('cues',mode);press('levels',phase);$('levels').hidden=mode!==4;
  rebuild();if(!playing)position(plan[seek*n]);
}
[...$('cues').children].forEach((b,i)=>b.addEventListener('click',()=>{mode=i;change()}));
[...$('levels').children].forEach((b,i)=>b.addEventListener('click',()=>{phase=i;change()}));
function load(){
  const was=playing;stop();seek=0;
  const [id,s]=scores[choice];score=s;n=s.pulse.length;
  $('title').textContent=s.title;
  $('genre').textContent=CHARTS[s.style].genre+'　·　'+n+'/8　·　32 小节';
  ($('audio') as HTMLAnchorElement).href=id+'.mp3';
  ($('guide') as HTMLAnchorElement).href='arrangement-guide.html#'+id;
  $('readout').textContent='将鼠标移到音符上查看这一小节使用的音色';
  change();updateMix();if(was)void start();
}
scores.forEach(([id],i)=>select('maps').add(new Option(num(i)+'　'+names[i],id)));
choice=Math.max(0,scores.findIndex(([id])=>id===location.hash.slice(1)));
select('maps').selectedIndex=choice;
select('maps').onchange=()=>{
  choice=select('maps').selectedIndex;
  history.replaceState(null,'','#'+scores[choice][0]);
  load();
};
window.onkeydown=e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();$('play').click()}};
load();setInterval(schedule,32);paint();

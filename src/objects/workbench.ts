import {statePage} from './statePage';
import {retimeEffect} from './effectTiming';
import {
  captured,accents,
  partTimes,
  authored,
  objectKey,
  fxObject,
  frame,
  emitter,
  makeFx,
  type GameObject,
  type FxObject,
  type UnitObject,
} from './catalog';
import { units, unitParent, installObject } from './install';
import {fieldTable} from '../editor/fieldTable';
import { dependencyPack, checkObjects } from './check';
import { animatedThumb } from './fxStage';
import { ObjectPreview } from './objectPreview';
import { showWorkspace } from '../timeline/workspace';
import { iconArt } from '../ui/iconArt';
import { abilityName } from '../ui/content';
import { axes, type SkillAxis } from '../timeline/axis';
import { parts } from '../timeline/assets';
import { getAbility, hasAbility,allStatuses } from '../core/registry';
import { storeObjects } from './store';
import { fxEditor } from './fxEditor';
import {emitterModules} from './emitterStack';
import {npcInspector} from './npcInspector';
import {playerInspector} from './playerInspector';
import { unitStatsPage } from './unitStatsPage';
import {importedModels} from './importedModel';
import {battles,storeBattle,type BattleLibrary} from './battleAssets';
import {activeProject} from './project';
import {classCatalog} from '../montage/logic/classes';
import {validateClass} from '../montage/validate';
import type {NotifyClass} from '../montage/model';
import {editorModels,modelMotions} from './modelLibrary';
import {previewReplacement} from './modelReplacement';
import {sourceModel} from './modelCatalog';
import {currentAsset} from './project';
import {packModels,readPackage} from './modelPackage';
import {assetReference} from '../timeline/assetReference';
const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
export const fxIds = () => [
  ...new Set([
    ...Object.keys(parts),
    ...Object.keys(captured),
    ...Object.keys(accents),
    ...[...authored.values()].filter((o) => o.kind === 'fx').map((o) => o.id),
  ]),
].filter(id=>currentAsset('fx',id)===id);
const thumbnails = new Map<string, string>(),
  stamps = new Map<string, string>(),
  pending = new Map<string, Promise<string>>();
export async function thumb(id: string, regenerate = false) {
  const fx = fxObject(id);
  if (!fx && !regenerate && !thumbnails.has(id)) return captured[id]?.thumb ?? `objects/thumbs/${id}.webp`;
  const stamp = fx ? JSON.stringify(dependencyPack(fx)) : id;
  const key = id + stamp;
  if (!regenerate && stamps.get(id) === stamp && thumbnails.has(id)) return thumbnails.get(id)!;
  const existing = pending.get(key);
  if (existing) return existing;
  const job = animatedThumb(id)
    .then((blob) => {
      const url = URL.createObjectURL(blob);
      const old = thumbnails.get(id);
      if (old) URL.revokeObjectURL(old);
      stamps.set(id, stamp);
      thumbnails.set(id, url);
      return url;
    })
    .finally(() => pending.delete(key));
  pending.set(key, job);
  return job;
}
const favorites = new Set<string>(JSON.parse(localStorage.getItem('dr.object.favorites') ?? '[]'));
// Before the unified drawer, legacy material cards only stored the unqualified ID.
const legacyKey = (id:string) => id.replace(/^(fx|motion|battle)\//,'');
export const starred = (id: string) => favorites.has(id) || favorites.has(legacyKey(id));
export function favorite(id: string) {
  if (starred(id)) { favorites.delete(id); favorites.delete(legacyKey(id)); }
  else favorites.add(id);
  localStorage.setItem('dr.object.favorites', JSON.stringify([...favorites]));
}
let dismissContext:(()=>void)|undefined;
export function menu(e: MouseEvent, actions: [string, () => void][]) {
  e.preventDefault();
  dismissContext?.();
  const m = document.createElement('div');
  m.id = 'objectMenu';
  m.setAttribute('role', 'menu');
  for (const [name, fn] of actions) {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => {
      dismiss();
      fn();
    };
    m.append(b);
  }
  const host=e.target instanceof Element?e.target.closest('dialog[open]'):null;
  (host??document.body).append(m);
  m.style.left = Math.max(0,Math.min(e.clientX, innerWidth - m.offsetWidth-3)) + 'px';
  m.style.top = Math.max(0,Math.min(e.clientY, innerHeight - m.offsetHeight - 3)) + 'px';
  m.querySelector('button')?.focus({preventScroll:true});
  function dismiss(){m.remove();document.removeEventListener('pointerdown',close,true);dismissContext=undefined;}
  const close = (ev: Event) => {
    if (!m.contains(ev.target as Node)) dismiss();
  };
  dismissContext=dismiss;
  document.addEventListener('pointerdown', close, true);
  m.onkeydown = (ev) => {
    if (ev.key === 'Escape') {ev.preventDefault();dismiss();}
    if(ev.key==='ArrowDown'||ev.key==='ArrowUp'){
      ev.preventDefault();const rows=[...m.querySelectorAll('button')],i=rows.indexOf(document.activeElement as HTMLButtonElement);
      rows[(i+(ev.key==='ArrowDown'?1:-1)+rows.length)%rows.length]?.focus();
    }
  };
}
export function askValues(title: string, fields: [string, string][], done: (values: string[]) => void,
  controls?: (form:HTMLFormElement, inputs:HTMLInputElement[])=>void) {
  const d = document.createElement('dialog');
  d.className = 'objPrompt';
  const h = document.createElement('h3');
  h.textContent = title;
  d.append(h);
  const form = document.createElement('form');
  form.method = 'dialog';
  const inputs = fields.map(([name, value]) => {
    const l = document.createElement('label'),
      i = document.createElement('input');
    l.append(name, i);
    i.value = value;
    i.required = Boolean(value.trim());
    form.append(l);
    return i;
  });
  controls?.(form,inputs);
  const ok = document.createElement('button');
  ok.textContent = '应用';
  form.append(ok);
  form.onsubmit = (e) => {
    e.preventDefault();
    try {
      done(inputs.map((i) => i.value));
      d.close();
    } catch (err) {
      inputs[0].setCustomValidity(String(err));
      inputs[0].reportValidity();
      inputs[0].setCustomValidity('');
    }
  };
  d.append(form);
  document.body.append(d);
  d.onclose = () => d.remove();
  d.showModal();
  inputs[0]?.select();
}
export function trimValues(
  start: number,
  duration: number,
  speed: number,
  done: (start: number, duration: number) => void,
  preview?: (sourceSeconds:number)=>void,
) {
  askValues(
    '裁剪素材（秒）',
    [
      ['入点', String(start)],
      ['出点', String(start + duration * speed)],
    ],
    ([a, b]) => {
      if (![+a,+b].every(Number.isFinite)||!(Number(a) >= 0 && Number(b) > Number(a))) throw Error('出点须大于入点');
      done(+a, (+b - +a) / speed);
    },
    (_form,inputs)=>{
      const limit=start+duration*speed;
      inputs.forEach((input,i)=>{
        const row=document.createElement('div'),range=document.createElement('input');
        row.className='material-timing';
        const label=i?'出点':'入点';
        range.type='range';range.min='0';range.max=String(limit);range.step='any';
        range.value=input.value;range.ariaLabel='拖动'+label;
        const seek=(value:number)=>{
          const lo=i?Number(inputs[0].value)+1/60:0;
          const hi=i?limit:Number(inputs[1].value)-1/60;
          const at=Math.min(limit,Math.max(0,Math.max(lo,Math.min(hi,value))));
          if(!Number.isFinite(at))return;
          input.value=String(+at.toFixed(9));range.value=input.value;
          preview?.(at);
        };
        range.oninput=()=>seek(Math.round(Number(range.value)*60)/60);
        input.oninput=()=>{
          const n=Number(input.value);
          if(Number.isFinite(n)&&n>=0&&n<=limit){range.value=input.value;preview?.(n);}
        };
        const step=(dir:number)=>{
          const b=document.createElement('button');
          b.type='button';b.textContent=dir<0?'−1F':'+1F';
          b.ariaLabel=label+(dir<0?'上一帧':'下一帧');
          b.onclick=()=>seek((Math.round(Number(range.value)*60)+dir)/60);
          return b;
        };
        row.append(step(-1),range,step(1));
        input.closest('label')!.after(row);
      });
    },
  );
}
export function speedValue(old: number, done: (v: number) => void) {
  askValues('播放倍率', [['倍率', String(old === 1 ? 2 : old)]], ([v]) => {
    if (!(Number(v) > 0 && Number(v) <= 32)) throw Error('倍率应在 0 到 32 之间');
    done(+v);
  },(form,[value])=>{
    const row=document.createElement('div');row.className='material-timing';
    for(const rate of [.25,.5,1,1.5,2,3,4]){
      const b=document.createElement('button');b.type='button';b.textContent=rate+'×';
      b.onclick=()=>{value.value=String(rate);value.focus();};row.append(b);
    }
    form.append(row);
  });
}
export function fileDownload(name: string, value: unknown) {
  if(value && typeof value==='object' && 'objects' in value && Array.isArray(value.objects)){
    void packModels(value as {objects:GameObject[]}).then(blob=>downloadBlob(blob?name.replace(/\.json$/,'.zip'):name,blob??new Blob([JSON.stringify(value,null,2)],{type:'application/json'}))).catch(e=>{message(String(e));const s=document.getElementById('status');if(s)s.textContent=String(e);});return;
  }
  downloadBlob(name,new Blob([JSON.stringify(value,null,2)+'\n'],{type:'application/json'}));
}
function downloadBlob(name:string,blob:Blob){
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const labels: Record<string, string> = {
  name: '名称',
  base: '继承模板',
  model: '模型 / 骨架',
  brain: 'AI 模板',
  brainParams: 'AI 参数',
  stats: '属性',
  visual: '模型外观',
  radius: '半径',
  abilities: '可用技能',
  loadout: '技能槽',
  motions: '动作映射',
  duration: '时长 / 秒',
  loop: '循环',
  tail: '拖尾 / 秒',
  tint: '主色',
  brightness: '亮度',
  opacity: '透明度',
  frames: '变换关键帧',
  position: '位移 XYZ',
  rotation: '旋转 XYZ（度）',
  scale: '大小',
  t: '时间',
  layers: '特效层',
  asset: '素材',
  at: '起点 / 秒',
  trim: '裁入 / 秒',
  speed: '倍率',
  emitter: '粒子发射器',
  rate: '每秒发射',
  burst: '喷发数量',
  life: '粒子寿命',
  velocity: '初速度 XYZ',
  spread: '扩散',
  gravity: '重力',
  texture: '贴图路径',
  curve: '生命周期曲线',
  color: '颜色',
  size: '大小',
  alpha: '透明度',
  type: '效果类型',
  shape: '判定形状',
  range: '最远距离',
  count: '数量',
  spacing: '最小间距',
  perWave: '每波数量',
  interval: '间隔 / 秒',
  afterCast: '吟唱结束后落下',
  delay: '预警延迟 / 秒',
  onHit: '命中效果',
  onTick: '每跳效果',
  lifetime: '召唤寿命（空为本局永久）',
  enemyId: '单位模板',
  team: '阵营',
  zoom: '视野角增量',
  offset: '偏移 XYZ',
  shake: '震屏强度',
  focus: '聚焦目标',
  distance: '位移距离',
  school: '伤害元素',
  inner: '内半径',
  outer: '外半径',
  arcDeg: '角度',
  width: '宽度',
  length: '长度',
  direction: '方向',
  mode: '模式',
  affects: '影响阵营',
  amount: '威力',
  lockout: '打断锁定时长',
  target: '目标',
  power: '威力系数',
  maxHp: '最大生命',
  angle: '角度',
  speedMult: '倍率',
};
type Tree = Record<string, any>;
export function objectFields(
  parent: HTMLElement,
  obj: Tree,
  changed: () => void,
  options: {
    choices?: (key: string, value: any) => string[] | undefined;
    skip?: string[];
    depth?: number;
  } = {},
) {
  function paint(host: HTMLElement, owner: Tree, key: string, depth: number) {
    const v = owner[key];
    if (v === undefined) return;
    const title = labels[key] ?? key;
    if(typeof v==='string'&&key==='status'){assetReference(host,{kind:'status',id:v,label:'状态效果',choices:allStatuses().map(s=>[s.id,s.name]),compact:true,replace:id=>{owner[key]=id;changed();}});return;}
    if(typeof v==='string'&&(key==='enemyId'||key==='impactFx')){
      const kind=key==='enemyId'?'unit':'fx';
      const ids=kind==='unit'?[...units().values()].filter(u=>!u.player).map(u=>({id:u.id,name:u.name,kind} as const)):fxIds().map(id=>({id,name:fxObject(id)?.name??id,kind} as const));
      const set=(id:string)=>{owner[key]=id;changed();};
      assetReference(host,{kind,id:v,choices:ids.map(r=>[r.id,r.name]),label:kind==='unit'?'召唤单位':'命中特效',replace:set,compact:true});return;
    }
    if (v !== null && typeof v === 'object') {
      const details = document.createElement('details');
      details.open = depth < 1;
      const head = document.createElement('summary');
      head.textContent = title + (Array.isArray(v) ? ` (${v.length})` : '');
      details.append(head);
      host.append(details);
      for (const k of Object.keys(v)) paint(details, v, k, depth + 1);
      return;
    }
    const l = document.createElement('label');
    l.append(title);
    const choices = options.choices?.(key, v);
    if(typeof v==='number' && !choices){
      const box=document.createElement('span'),slider=document.createElement('input'),readout=document.createElement('button');
      box.className='scrub-value';slider.type='range';slider.ariaLabel=title;slider.step='any';
      const signed=v<0||['gravity','yaw','rotation','zoom'].includes(key);
      const extent=Math.max(4,Math.abs(v)*2);
      slider.min=String(signed?-extent:0);slider.max=String(extent);slider.value=String(v);
      const numeric=()=>Number(Number(slider.value).toFixed(4));
      readout.type='button';readout.textContent=String(v);readout.title='精确输入';
      slider.oninput=()=>{readout.textContent=String(numeric());};
      slider.onchange=()=>{owner[key]=numeric();changed();};
      readout.onclick=()=>askValues(title,[['数值',String(owner[key])]],([text])=>{
        const value=Number(text);if(!Number.isFinite(value))throw Error('请输入有效数值');
        owner[key]=value;slider.min=String(Math.min(value,Number(slider.min)));slider.max=String(Math.max(value,Number(slider.max)));
        slider.value=text;readout.textContent=String(value);changed();
      });
      box.append(slider,readout);l.append(box);host.append(l);return;
    }
    const i = choices ? document.createElement('select') : document.createElement('input');
    if (i instanceof HTMLSelectElement) {
      for (const x of new Set([String(v ?? ''), ...choices!])) i.add(new Option(x, x));
    } else {
      i.type =
        typeof v === 'boolean'
          ? 'checkbox'
          : typeof v === 'number' || key === 'lifetime'
            ? 'number'
            : typeof v === 'string' && /^#[\da-f]{6}$/i.test(v)
              ? 'color'
              : 'text';
      i.step = 'any';
      if (i.type === 'checkbox') i.checked = v;
    }
    i.value = v ?? '';
    i.onchange = () => {
      owner[key] =
        typeof v === 'boolean'
          ? (i as HTMLInputElement).checked
          : typeof v === 'number' || key === 'lifetime'
            ? i.value === '' && key === 'lifetime'
              ? null
              : Number(i.value)
            : i.value;
      changed();
    };
    l.append(i);
    host.append(l);
  }
  for (const k of Object.keys(obj)) if (!options.skip?.includes(k)) paint(parent, obj, k, options.depth ?? 0);
}
export function button(host: HTMLElement, text: string, fn: () => void) {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = text;
  b.onclick = fn;
  host.append(b);
  return b;
}
interface Hooks {
  saveSuite: () => Promise<boolean>;
  current: () => SkillAxis;
  skill: (id: string) => void;
  changed: () => void;
  previewUnit: (u: UnitObject) => void;
  pause: () => void;
}
let hooks: Hooks;
let viewport: ObjectPreview;
const lastObject = new Map<string,string>();
let draft: GameObject | undefined;
let kind: 'unit' | 'fx' = 'fx';
let directory: FileSystemDirectoryHandle | undefined;
const drafts = new Map<string, GameObject>();
const objectHistory=new Map<string,{current:GameObject;undo:GameObject[];redo:GameObject[]}>();
function restoreObject(redo:boolean){
  if(!draft)return;
  const state=objectHistory.get(objectKey(draft));if(!state)return;
  const old=(redo?state.redo:state.undo).pop();if(!old)return;
  (redo?state.undo:state.redo).push(state.current);state.current=structuredClone(old);
  draft=structuredClone(old);drafts.set(objectKey(old),draft);draw();message('草稿已修改');
  if(draft.kind==='fx'){
    try { previewObjectDrafts(); } catch(e) { message(String(e)); }
  }
  document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:old.kind,id:old.id,name:old.name}}));
}
export function projectObjects() {
  const objects = new Map(authored);
  for (const [key, obj] of drafts) objects.set(key, obj);
  return [...objects.values()].map((o) => structuredClone(o));
}
export function acceptSavedObjects(objects: GameObject[]) {
  for (const obj of objects) {
    const key = objectKey(obj),
      local = drafts.get(key);
    if (local && JSON.stringify(local) !== JSON.stringify(obj)) continue;
    if (JSON.stringify(authored.get(key)) !== JSON.stringify(obj)) {
      const saved = structuredClone(obj);
      authored.set(key, saved);
      installObject(saved);
    }
    drafts.delete(key);
  }
}
function message(s: string) {
  $('objStatus').textContent = s;
}
function fxDraft(id: string) {
  const existing = fxObject(id);
  return existing ? structuredClone(existing) : makeFx(id, 'native:' + id);
}
function openItem(id: string) {
  lastObject.set(kind, id);
  const existing = drafts.get(kind + '/' + id);
  draft = existing ?? (kind === 'unit' ? structuredClone(units().get(id)!) : fxDraft(id));
  if (draft.kind === 'fx' && !fxObject(id) && !existing) {
    draft.duration = captured[id]?.duration ?? partTimes[id] ?? 1;
    draft.layers[0].duration = draft.duration;
    draft.name = parts[id as keyof typeof parts] ?? id;
  }
  message(existing ? '已恢复草稿' : '');
  if(!objectHistory.has(objectKey(draft)))objectHistory.set(objectKey(draft),{current:structuredClone(draft),undo:[],redo:[]});
  draw();
}
export function openObject(type: 'unit' | 'fx', id?: string) {
  hooks.pause();
  if (kind !== type || id) $<HTMLInputElement>('objectFilter').value = '';
  kind = type;
  const all = type === 'unit' ? [...units().keys()] : fxIds();
  showWorkspace(type);
  openItem(id ?? lastObject.get(kind) ?? all[0]);
}
export function editObjectJSON(value: GameObject) {
  if (!draft || value.kind !== draft.kind || value.id !== draft.id) throw Error('保留当前对象类型和 ID');
  checkObjects([value]);
  draft = structuredClone(value);
  changed();
  draw();
}
export const currentObject = () => draft;
function changed() {
  if (draft){
    const key=objectKey(draft),state=objectHistory.get(key);
    if(state){state.undo.push(state.current);if(state.undo.length>60)state.undo.shift();state.redo=[];state.current=structuredClone(draft);}
    else objectHistory.set(key,{current:structuredClone(draft),undo:[],redo:[]});
    drafts.set(key,draft);
    document.dispatchEvent(new CustomEvent('dr-document-dirty',{detail:{kind:draft.kind,id:draft.id,name:draft.name}}));
  }
  message('草稿已修改');
}
function apply() {
  if (!draft) return;
  checkObjects([draft]);
  const copy = structuredClone(draft);
  authored.set(objectKey(copy), copy);
  installObject(copy);
  hooks.changed();
  message('已应用到预览');
}
export function previewObjectDrafts(){
  if(!draft || !drafts.has(objectKey(draft)))return;
  checkObjects([draft]);
  const o=structuredClone(draft);authored.set(objectKey(o),o);installObject(o);
}
function drawStrip(o: UnitObject | FxObject) {
  const host = $('objItems');
  host.replaceChildren();
  if (o.kind === 'unit') {
    button(host, '在场景中试放技能', () => {
      try { apply(); showWorkspace('skill'); hooks.previewUnit(o); }
      catch (e) { message(String(e)); }
    }).disabled = !o.abilities.some((id) => axes.has(id));
    for (const id of o.abilities) {
      if (!hasAbility(id)) continue;
      const def = getAbility(id);
      const b = button(host, abilityName(def), () => { showWorkspace('skill'); hooks.skill(id); });
      b.title = id;
      b.prepend(iconArt('skill.' + id, def.icon ?? '◇'));
    }
    return;
  }
  const duration = Math.max(.01, o.duration + o.tail, ...o.layers.map((l) => l.at + l.duration));
  if(o.layers.some(l=>l.emitter)){
    const palette=document.createElement('div');palette.className='emitter-palette';palette.setAttribute('role','toolbar');palette.ariaLabel='发射器模块';
    for(const type of Object.keys(emitterModules) as (keyof typeof emitterModules)[]){
      const b=button(palette,emitterModules[type].label,()=>{
        const selector=$('objectProperties').querySelector<HTMLSelectElement>('[aria-label="选择发射器"]');
        if(selector && o.layers[selector.selectedIndex]?.emitter)selector.dispatchEvent(new CustomEvent('dr-add-module',{detail:type}));
        else message('请先选中粒子发射器层');
      });
      b.draggable=true;b.ondragstart=e=>e.dataTransfer?.setData('application/x-dr-emitter-module',type);
      b.title='拖入对应阶段，或点击添加到当前发射器';
    }
    host.append(palette);
  }
  o.layers.forEach((l, i) => {
    const row = document.createElement('div'), label = document.createElement('span'), bar = document.createElement('div');
    row.className = 'fx-layer';
    label.textContent = `第 ${i+1} 层`;
    const b = button(bar, l.asset, () => {
      const select=$('objectProperties').querySelector<HTMLSelectElement>('[aria-label="选择发射器"]');
      if(select){select.selectedIndex=i;select.dispatchEvent(new Event('change'));}
      const scrub = $<HTMLElement>('objControls').querySelector('input');
      if (scrub) { scrub.value = String(l.at); scrub.dispatchEvent(new Event('input')); }
    });
    b.style.marginLeft = `${l.at / duration * 100}%`;
    b.style.width = `${l.duration / duration * 100}%`;
    b.title = `${l.asset} · ${l.at.toFixed(2)}–${(l.at + l.duration).toFixed(2)} s`;
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      const start=e.clientX,rect=b.getBoundingClientRect(),width=bar.clientWidth;
      const resize=e.clientX>rect.right-7,left=!resize&&e.clientX<rect.left+7;
      b.setPointerCapture(e.pointerId);
      b.onpointermove=v=>{if(resize)b.style.width=`${Math.max(8,rect.width+v.clientX-start)}px`;else b.style.transform=`translateX(${v.clientX-start}px)`;};
      b.onpointerup=v=>{b.onpointermove=null;b.style.transform='';const delta=Math.round((v.clientX-start)/Math.max(1,width)*duration*60)/60;
        if(Math.abs(v.clientX-start)>3){
          if(resize)l.duration=Math.max(1/60,l.duration+delta);
          else if(left){const shift=Math.max(-l.at,-l.trim/l.speed,Math.min(l.duration-1/60,delta));l.at+=shift;l.trim+=shift*l.speed;l.duration-=shift;}
          else l.at=Math.max(0,l.at+delta);
          o.duration=Math.max(o.duration,l.at+l.duration);changed();draw();}};
    };
    const solo=button(label,'S',()=>{viewport.soloLayer(o,i);drawStrip(o);});
    solo.title='单独试播此层';solo.ariaLabel=`单独试播第 ${i+1} 层`;solo.ariaPressed=String(viewport.isSolo(o.id,i));
    row.append(label, bar);
    host.append(row);
  });
}
function draw() {
  if (!draft) return;
  const o = draft;
  const list = $<HTMLSelectElement>('objectList'),
    filter = $<HTMLInputElement>('objectFilter').value.toLowerCase();
  const options =
    kind === 'unit'
      ? [...units()].map(([id, u]) => [id, u.name])
      : fxIds().map((s) => [s, fxObject(s)?.name ?? parts[s as keyof typeof parts] ?? s]);
  for (const d of drafts.values())
    if (d.kind === kind && !options.some((x) => x[0] === d.id)) options.push([d.id, d.name]);
  list.replaceChildren(
    ...options.map(([id, name]) => {
      const option = new Option(name + ' · ' + id, id);
      option.hidden = !option.text.toLowerCase().includes(filter);
      return option;
    }),
  );
  list.value = o.id;
  $('objTitle').textContent = o.name;
  $('objectLibraryName').textContent = kind === 'unit' ? '单位库' : '特效库';
  $('objStripTitle').textContent = kind === 'unit' ? '单位技能' : '特效层';
  $('objId').textContent = o.id;
  const pane = $('objectProperties');
  pane.replaceChildren();
  if (o.kind === 'unit' || o.kind === 'fx') void viewport.show(o);
  const basics = o.kind==='fx'?document.createElement('details'):pane;
  if(basics!==pane) {
    const summary=document.createElement('summary');
    summary.textContent='系统属性与变换';
    basics.append(summary);
    pane.append(basics);
  }
  objectFields(basics, o, () => {
    changed();
    $('objTitle').textContent = o.name;
    if (o.kind === 'unit' || o.kind === 'fx') {
      try { checkObjects([o]); drawStrip(o); void viewport.show(o); } catch (e) { message(String(e)); }
    }
  }, {
    skip: ['version', 'id', 'kind', 'player', 'base', 'axis','layers','parameters','attributes','modules','envelopes','model','motions','abilities','loadout','growth','contributions','stats','socketBones','npc','profession','animation','lifecycle'],
    choices: (k) =>
      k === 'model'
        ? [...units().values()].filter((u) => u.player === (o as UnitObject).player).map((u) => u.id)
        : k === 'asset'
          ? [
              'particles',
              ...fxIds().filter((id) => id !== o.id),
              ...Object.keys(captured).map((id) => 'native:' + id),
            ]
          : k === 'brain'
            ? [...new Set([...units().values()].map((u) => u.brain))]
            : undefined,
  });
  if (o.kind !== 'skill') {
    const parent=o.kind==='unit'?unitParent(o.base)??units().get(o.base):makeFx(o.id,'native:'+o.id);
    pane.append(fieldTable(o.kind,'资产字段',o,parent,v=>{
      checkObjects([v]);for(const k of Object.keys(o))Reflect.deleteProperty(o,k);
      Object.assign(o,v);changed();draw();
    },{locked:['version','kind','id']}));
    drawStrip(o);
  }
  if (o.kind === 'fx') {
    fxEditor(pane,o,rebuild=>{changed();if(rebuild)draw();else {drawStrip(o);void viewport.show(o);}},fxIds);
    button(pane, '添加引用层', () => {
      o.layers.push({ asset: 'native:slash', at: 0, trim: 0, speed: 1, duration: 0.28 });
      changed();
      draw();
    });
    button(basics, '添加变换帧', () => {
      o.frames.push({ ...structuredClone(o.frames.at(-1) ?? frame()), t: (o.frames.at(-1)?.t ?? 0) + 0.25 });
      changed();
      draw();
    });
  } else if (o.kind === 'unit') {
    (o.player?playerInspector:npcInspector)(pane,o,()=>{changed();draw();});
    button(pane,'属性与成长曲线',()=>unitStatsPage(o,changed));
    button(pane,'动作动画状态机',()=>statePage(o,'animation',modelMotions(o),()=>{changed();draw();}));
    if(!o.player)button(pane,'敌人生命周期',()=>statePage(o,'lifecycle',skills,()=>{changed();draw();}));
    const slot=(label:string,kind:'skill'|'model'|'motion',id:string,choices:[string,string][],assign:(id:string)=>void)=>{
      const set=(value:string)=>{assign(value);changed();draw();};
      assetReference(pane,{label,kind,id,choices,replace:set,compact:true,incompatible:kind==='motion'?'动作骨架与当前单位模型不兼容':`当前单位不能引用该${label}`});
    };
    const models=[...editorModels().values()].filter(u=>u.player===o.player||importedModels.has(sourceModel(u.id)));
    assetReference(pane,{label:'模型',kind:'model',id:o.model,choices:models.map(u=>[u.id,u.name]),compact:true,
      replace:id=>{const target=models.find(u=>u.id===id);if(target)void previewReplacement(o,target,()=>{changed();draw();}).catch(message);}});
    button(pane,'打开模型与骨架',()=>document.dispatchEvent(new CustomEvent('dr-open-asset',{detail:{kind:'model',id:o.model}})));
    const joints=importedModels.get(sourceModel(o.model))?.bones;
    if(joints?.length)for(const [key,name] of [['head','头部'],['weapon','武器'],['handR','右手'],['handL','左手']] as const){
      const row=document.createElement('label'),bones=document.createElement('select');row.textContent=name+'挂点';bones.ariaLabel=name+'挂点';row.append(bones);pane.append(row);
      bones.add(new Option('自动映射',''));for(const bone of joints)bones.add(new Option(bone,bone));
      bones.value=o.socketBones?.[key]??'';bones.onchange=()=>{const mapping=o.socketBones??={};if(bones.value)mapping[key]=bones.value;else delete mapping[key];changed();};
    }
    const skills:[string,string][]=[...axes.keys()].filter(id=>hasAbility(id)&&currentAsset('skill',id)===id).map(id=>[id,abilityName(getAbility(id))]);
    slot('添加技能','skill','',skills,id=>{if(!o.abilities.includes(id))o.abilities.push(id);});
    for(const [key,id] of Object.entries(o.loadout??{}))slot(key,'skill',id,skills,id=>{Object.assign(o.loadout!,{[key]:id});if(!o.abilities.includes(id))o.abilities.push(id);});
    const motions=modelMotions(o);
    for(const key of new Set(['idle','walk','run','attack','hit',...Object.keys(o.motions)]))slot(key,'motion',o.motions[key]??'',motions,id=>{o.motions[key]=id;});
  }
}
async function saveProject() {
  if (await hooks.saveSuite()) {
    message('当前资产已保存');
    return;
  }
  apply();
  const picker = (window as any).showDirectoryPicker;
  if (!picker) throw Error('请在 localhost 的 Chrome / Edge 保存，或导出对象包');
  directory ??= await picker({ mode: 'readwrite', id: 'dr-objects' });
  try {
    await directory!.getFileHandle('library.ts');
  } catch {
    directory = undefined;
    throw Error('请选择项目的 src/objects 目录');
  }
  const next = [...authored.values()];
  checkObjects(next);
  await navigator.locks.request('dr-object-library', () => storeObjects(directory!, next));
  message('已保存独立对象 JSON');
}

export function setupObjects(h: Hooks) {
  hooks = h;
  const d = document.createElement('section');
  d.id = 'objects';
  d.innerHTML = `<aside class="library"><h2 id="objectLibraryName"></h2>
    <input id="objectFilter" type="search" placeholder="搜索名称或 ID" aria-label="搜索对象"><select id="objectList" aria-label="对象列表" size="15"></select>
    <div class="buttons"><button id="objNew">新建</button><button id="objClone">复制为新对象</button></div></aside>
    <section class="stage"><div class="heading"><div><small id="objId"></small><h2 id="objTitle"></h2></div></div>
    <div class="screen" id="objPreview"></div><div class="options" id="objControls"></div></section>
    <aside class="inspector"><h2>对象属性</h2><div id="objectProperties"></div></aside>
    <section class="object-strip"><h2 id="objStripTitle"></h2><div id="objItems"></div></section>
    <footer class="objHead"><output id="objStatus" role="status"></output><button id="objUndo">撤销</button><button id="objRedo">重做</button><button id="objApply">应用并预览</button>
    <button id="objFile">导出对象</button><button id="objPack">导出依赖包</button><button id="objExample">载入守灵者示例</button>
    <button id="objLoad">导入</button><button id="objSave" class="primary">保存到项目</button><input id="objInput" type="file" accept=".json,.zip" hidden></footer>`;
  document.body.append(d);
  viewport = new ObjectPreview($('objPreview'), $('objControls'), message);
  $('objUndo').onclick=()=>restoreObject(false);$('objRedo').onclick=()=>restoreObject(true);
  $('objectFilter').oninput = () => {
    const query = $<HTMLInputElement>('objectFilter').value.toLowerCase().trim();
    for (const option of $<HTMLSelectElement>('objectList').options)
      option.hidden = !option.text.toLowerCase().includes(query);
  };
  $<HTMLSelectElement>('objectList').onchange = () => openItem($<HTMLSelectElement>('objectList').value);
  $('objApply').onclick = () => {
    try {
      apply();
      draw();
    } catch (e) {
      message(String(e));
    }
  };
  const copy = (blank: boolean) => {
    if (!draft) return;
    askValues(
      blank ? '新建对象' : '复制对象',
      [
        ['名称', blank ? '新对象' : draft.name + ' 副本'],
      ],
      ([name]) => {
        const id=`custom.${kind}.${globalThis.crypto?.randomUUID?.()??Date.now().toString(36)}`;
        if (
          authored.has(kind + '/' + id) ||
          units().has(id) ||
          fxIds().includes(id) ||
          drafts.has(kind + '/' + id)
        )
          throw Error('ID 已存在');
        const o = blank && kind === 'fx' ? makeFx(id) : structuredClone(draft!);
        o.id = id;
        o.name = name;
        draft = o;
        changed();
        draw();
      },
    );
  };
  $('objNew').onclick = () => copy(true);
  $('objClone').onclick = () => copy(false);
  $('objPack').onclick = () => {
    try {
      apply();
      fileDownload(draft!.id.replaceAll('/', '-') + '.pack.json', dependencyPack(draft!));
    } catch (e) {
      message(String(e));
    }
  };
  $('objFile').onclick = () => {
    try {
      checkObjects([draft!]);
      fileDownload(draft!.id.replaceAll('/', '-') + '.json', draft);
    } catch (e) {
      message(String(e));
    }
  };
  $('objSave').onclick = () => void saveProject().catch((e) => message(String(e)));
  $('objExample').onclick = async () => {
    try {
      const r = await fetch('./objects/examples/warden.pack.json');
      if (!r.ok) throw Error('示例读取失败');
      const rows = (await r.json()).objects as GameObject[];
      importObjects(rows);
      message('已载入守灵者示例');
    } catch (e) {
      message(String(e));
    }
  };
  $('objLoad').onclick = () => $('objInput').click();
  $<HTMLInputElement>('objInput').onchange = async (e) => {
    const input = e.target as HTMLInputElement;
    try {
      const data = await readPackage(input.files![0]),
        rows: GameObject[] = data.objects ?? [data];
      importObjects(rows,data.battleAssets);
      message('已导入 ' + rows.length + ' 个对象');
    } catch (err) {
      message(String(err));
    } finally {
      input.value = '';
    }
  };
}
export function createSkill(axis: SkillAxis, open: (id: string) => void) {
  askValues(
    '复制技能',
    [
      ['名称', (axis.display?.name??axis.rules?.name??axis.id)+' 副本'],
    ],
    ([name]) => {
      const id='custom.skill.'+(globalThis.crypto?.randomUUID?.()??Date.now().toString(36));
      if (hasAbility(id) || axes.has(id)) throw Error('技能 ID 已存在');
      const o: GameObject = {
        version: 1,
        kind: 'skill',
        id,
        name,
        base: (authored.get('skill/' + axis.id) as any)?.base ?? axis.id,
        axis: { ...structuredClone(axis), id, display:{...axis.display,name},flows:(axis.flows??[]).map(f=>({...structuredClone(f),steps:f.steps.map(s=>s===axis.id?id:s),...(f.edges?{edges:f.edges.map(e=>({...e,from:e.from===axis.id?id:e.from,to:e.to===axis.id?id:e.to}))}:{})})),rules:axis.rules?{...axis.rules,name}:undefined },
      };
      if(o.axis.montage){
        const m=o.axis.montage;m.id=id;m.defaults.name=name;m.defaults.display={...m.defaults.display,name};
        for(const t of m.triggers??[])for(const e of t.events)if(e.key===axis.id&&['pressed','released','cancelled'].includes(e.event))e.key=id;
        for(const f of m.defaults.flows??[]){
          f.steps=f.steps.map(s=>s===axis.id?id:s);
          for(const e of f.edges??[]){if(e.from===axis.id)e.from=id;if(e.to===axis.id)e.to=id;}
        }
      }
      checkObjects([o]);
      authored.set(objectKey(o), o);
      installObject(o);
      hooks.changed();
      open(id);
    },
  );
}
export async function saveSkillObject(axis: SkillAxis) {
  const o = authored.get('skill/' + axis.id);
  if (o?.kind !== 'skill') return false;
  o.axis = structuredClone(axis);
  const before = draft;
  draft = o;
  try {
    await saveProject();
  } finally {
    draft = before;
  }
  return true;
}
export function libraryTiming(id: string, what: 'trim' | 'speed', refresh: () => void) {
  if (draft?.kind!=='fx'||draft.id!==id||document.body.dataset.page!=='fx') openObject('fx',id);
  if (draft?.kind!=='fx'||draft.id!==id) return;
  const source=draft;
  const change = (rate:number,start:number,end:number) => {
    editObjectJSON(retimeEffect(source,start,end,rate));
    previewObjectDrafts();
    refresh();
  };
  if (what === 'speed') speedValue(1, (v) => change(v,0,source.duration));
  else trimValues(0,source.duration,1,(t,d)=>change(1,t,t+d),time=>{
    const range=$('objControls').querySelector<HTMLInputElement>('input[aria-label="特效预览时间"]');
    if(range){range.value=String(time);range.dispatchEvent(new Event('input'));}
  });
}

export function importObjects(rows: GameObject[],library?:BattleLibrary,classes:NotifyClass[]=[]) {
  if (!rows.length) throw Error('对象包为空');
  const next=new Map(battles);
  for(const item of library?.items??[])next.set(item.id,item);
  const merged=[...(activeProject.notifyClasses??[]).filter(c=>!classes.some(v=>v.id===c.id)),...classes];
  const refs={classes:classCatalog(merged,next),battle:next,fx:new Set(rows.filter(o=>o.kind==='fx').map(o=>o.id))};
  for(const c of classes)validateClass(c,refs);
  checkObjects(rows,undefined,undefined,next,undefined,undefined,refs);
  if(classes.length)activeProject.notifyClasses=merged;
  for(const item of library?.items??[])storeBattle(item);
  for (const o of rows) {
    authored.set(objectKey(o), o);
    drafts.delete(objectKey(o));
  }
  for (const o of rows.filter((x) => x.kind === 'skill')) installObject(o);
  for (const o of rows.filter((x) => x.kind === 'unit')) installObject(o);
  hooks.changed();
  const first = rows[0];
  if (first.kind === 'skill') {
    showWorkspace('skill');
    hooks.skill(first.id);
  } else openObject(first.kind, first.id);
}
export function packSkill(axis: SkillAxis) {
  const old = authored.get('skill/' + axis.id);
  const skill: GameObject = {
    kind: 'skill',
    version: 1,
    base: old?.kind === 'skill' ? old.base : axis.id,
    id: axis.id,
    name: getAbility(axis.id).name,
    axis,
  };
  fileDownload(axis.id + '.pack.json', dependencyPack(skill));
}

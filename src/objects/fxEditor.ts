import { curveEditor } from '../timeline/curveEditor';
import { command } from '../timeline/contentBrowser';
import { assetReference } from '../timeline/assetReference';
import { emitter, type FxObject } from './catalog';
import { askValues } from './workbench';
import { moduleEditor } from './moduleEditor';
import { emitterModules, stageNames } from './emitterStack';
import { gradientEditor } from './gradientEditor';
import { particleMasks } from '../view/vfx/materialMasks';
import { setKey } from '../timeline/automation';
import { sampleCurve, type CurveKey } from './curve';
const pages = new Map<string,string>();
const layersByAsset = new Map<string, number>();
const fieldNames = {
  rate: '每秒生成',
  burst: '起始爆发',
  life: '寿命（秒）',
  spread: '速度散布',
  gravity: '重力',
};
export function fxEditor(
  root: HTMLElement,
  fx: FxObject,
  refresh: (rebuild: boolean) => void,
  assets: () => string[],
) {
  const selectLayer = document.createElement('select'),
    panel = document.createElement('section');
  fx.layers.forEach((l, i) =>
    selectLayer.add(new Option(`${i + 1} · ${l.emitter ? '粒子发射器' : l.asset}`, String(i))),
  );
  const nav=document.createElement('nav'),timeline=document.createElement('section'),params=document.createElement('section'),
    timing=document.createElement('section');
  nav.className='axis-sections';
  timeline.append(timing);
  const sections={'粒子系统':panel,'时间轴':timeline,'参数管理':params};
  function show(name:string) {
    pages.set(fx.id,name);
    for(const [key,el] of Object.entries(sections)) el.hidden=key!==name;
    for(const btn of nav.children)btn.ariaPressed=String(btn.textContent===name);
  }
  for(const key of Object.keys(sections))nav.append(command(key,()=>show(key)));
  root.append(nav,selectLayer,panel,timeline,params);
  show(pages.get(fx.id)??'粒子系统');
  const time=()=>document.querySelector<HTMLInputElement>('#objControls input[type=range]')?.valueAsNumber??0;
  function record(host:HTMLElement,label:string,keys:CurveKey[],toLocal:(t:number)=>number,write:()=>void) {
    const row=document.createElement('label'), n=document.createElement('input');
    row.dataset.envelope=label;
    n.type='number';n.step='any';n.min='0';n.disabled=true;n.ariaLabel=label+' · 录制值';
    const set=(t:number)=>{if(document.activeElement!==n)n.value=String(+sampleCurve(keys,toLocal(t)).toFixed(5));};
    const save=()=>{
      if(!n.checkValidity()||!Number.isFinite(n.valueAsNumber))return;
      setKey(keys,toLocal(time()),n.valueAsNumber);
      write();
      row.nextElementSibling?.dispatchEvent(new Event('dr-curve-update'));
    };
    const diamond=command('◇',()=>{
      n.disabled=!n.disabled;
      diamond.ariaPressed=String(!n.disabled);
      diamond.textContent=n.disabled?'◇':'◆';
      if(!n.disabled)save();
    });
    diamond.className='keyframe';diamond.ariaLabel='录制关键帧 · '+label;
    diamond.title='开启后按预览时间录制 · 粒子按第一个粒子的生命进度取样';
    row.addEventListener('dr-fx-time',e=>set((e as CustomEvent<number>).detail));
    n.onchange=save;
    n.onkeydown=e=>{if(e.key==='Enter')n.blur();};
    row.append(label,n,diamond);
    host.append(row);set(time());
  }
  function number(host:HTMLElement,label:string,value:number,save:(n:number)=>void,min=-Infinity) {
    const row=document.createElement('label'),n=document.createElement('input');
    row.textContent=label;n.ariaLabel=label;n.type='number';n.step='any';n.value=String(value);
    if(Number.isFinite(min))n.min=String(min);
    n.onchange=()=>{if(n.checkValidity()&&Number.isFinite(n.valueAsNumber))save(n.valueAsNumber);};
    row.append(n);host.append(row);return n;
  }
  selectLayer.ariaLabel = '选择发射器';
  selectLayer.addEventListener('dr-add-module',event=>{
    const type=(event as CustomEvent<keyof typeof emitterModules>).detail;
    const em=fx.layers[selectLayer.selectedIndex]?.emitter;
    if(!em||!Object.hasOwn(emitterModules,type))return;
    (em.stack??=[]).push({type,value:emitterModules[type].initial,enabled:true});draw();refresh(false);
  });
  selectLayer.selectedIndex = Math.min(fx.layers.length - 1, layersByAsset.get(fx.id) ?? 0);
  function draw() {
    layersByAsset.set(fx.id, selectLayer.selectedIndex);
    const l = fx.layers[selectLayer.selectedIndex];
    panel.replaceChildren();
    timing.replaceChildren();
    if (!l) return;
    for(const [key,label] of [['at','层起点 / 秒'],['duration','层时长 / 秒'],['trim','裁入 / 秒'],['speed','层播放速度']] as const)
      number(timing,label,l[key],v=>{
        l[key]=v;fx.duration=Math.max(fx.duration,l.at+l.duration);refresh(true);
      },key==='speed'||key==='duration'?.001:0);
    const i=selectLayer.selectedIndex;
    const reorder=(index:number)=>{fx.layers.splice(i,1);fx.layers.splice(index,0,l);layersByAsset.set(fx.id,index);refresh(true);};
    timing.append(command('复制层',()=>{fx.layers.splice(i+1,0,structuredClone(l));layersByAsset.set(fx.id,i+1);refresh(true);}));
    if(i>0)timing.append(command('上移',()=>reorder(i-1)));
    if(i+1<fx.layers.length)timing.append(command('下移',()=>reorder(i+1)));
    if(fx.layers.length>1)timing.append(command('删除层',()=>{fx.layers.splice(i,1);refresh(true);}));
    const mute = command(l.muted ? '启用层' : '静音层', () => {
      l.muted = !l.muted;
      draw();
      refresh(false);
    });
    panel.append(mute);
    if (!l.emitter) {
      const assign = (id: string) => {
        l.asset = id;
        refresh(true);
      };
      assetReference(panel, {
        kind: 'fx',
        id: l.asset.replace(/^native:/, ''),
        label: '特效层引用',
        choices: assets()
          .filter((id) => id !== fx.id)
          .map((id) => [id, id]),
        replace: assign,
        compact: true,
        incompatible: '特效不能引用自身',
      });
      return;
    }
    const em = l.emitter;
    const groups = new Map<keyof typeof stageNames, HTMLElement>();
    const add = (key: keyof typeof emitterModules) => {
      (em.stack ??= []).push({ type: key, value: emitterModules[key].initial, enabled: true });
      draw();
      refresh(false);
    };
    for (const [stage, name] of Object.entries(stageNames) as [keyof typeof stageNames, string][]) {
      const group = document.createElement('details'),
        heading = document.createElement('summary');
      group.className = 'emitter-stage';
      group.dataset.stage = stage;
      group.open = stage === 'spawn' || stage === 'initialize';
      heading.textContent = name;
      group.append(heading);
      panel.append(group);
      groups.set(stage, group);
      group.ondragover = (e) => {
        if (e.dataTransfer?.types.includes('application/x-dr-emitter-module')) e.preventDefault();
      };
      group.ondrop = (e) => {
        const key = e.dataTransfer?.getData('application/x-dr-emitter-module') as keyof typeof emitterModules;
        if (!Object.hasOwn(emitterModules, key)) return;
        e.preventDefault();
        if (emitterModules[key].stage === stage) {
          add(key);
          panel.querySelector<HTMLDetailsElement>(`[data-stage="${stage}"]`)!.open = true;
        } else {
          const msg = document.createElement('output');
          msg.className = 'ref-error';
          msg.textContent = '该模块属于' + stageNames[emitterModules[key].stage] + '阶段';
          group.append(msg);
          group.open = true;
        }
      };
    }
    for (const op of em.stack ?? []) {
      const descriptor = emitterModules[op.type],
        group = groups.get(descriptor.stage)!;
      const row = document.createElement('div'),
        enable = document.createElement('input'),
        value = document.createElement('input');
      row.className = 'stack-operation';
      enable.type = 'checkbox';
      enable.checked = op.enabled;
      enable.ariaLabel = '启用' + descriptor.label;
      enable.onchange = () => {
        op.enabled = enable.checked;
        refresh(false);
      };
      value.type = 'number';
      value.step = op.type === 'burst' ? '1' : '.1';
      value.value = String(op.value);
      value.ariaLabel = descriptor.label;
      if (!['lift', 'gravity'].includes(op.type)) value.min = '0';
      value.onchange = () => {
        if (value.checkValidity() && Number.isFinite(value.valueAsNumber)) {
          op.value = value.valueAsNumber;
          refresh(false);
        }
      };
      row.append(
        enable,
        descriptor.label,
        value,
        descriptor.unit,
        command('×', () => {
          em.stack = em.stack!.filter((x) => x !== op);
          draw();
          refresh(false);
        }),
      );
      group.append(row);
    }
    for (const [type, label, key] of [
      ['boolean', '启用开关', 'enabledParameter'],
      ['color', '粒子颜色', 'colorParameter'],
      ['vector', '初始速度 XYZ', 'velocityParameter'],
    ] as const) {
      const row = document.createElement('label'),
        s = document.createElement('select');
      row.textContent = label;
      s.add(new Option('模块默认', ''));
      for (const p of fx.attributes ?? []) if (p.type === type) s.add(new Option(p.name, p.id));
      s.value = l[key] ?? '';
      s.onchange = () => {
        if (s.value) l[key] = s.value;
        else delete l[key];
        refresh(false);
      };
      row.append(s);
      groups.get(type === 'vector' ? 'initialize' : 'render')!.append(row);
    }
    for (const [k, label] of Object.entries(fieldNames)) {
      const field = k as keyof typeof fieldNames,
        row = document.createElement('label'),
        n = document.createElement('input'),
        binding = document.createElement('select');
      row.textContent = label;
      n.type = 'number';
      n.step = field === 'burst' ? '1' : '.1';
      n.value = String(em[field]);
      n.onchange = () => {
        if (Number.isFinite(n.valueAsNumber)) {
          em[field] = n.valueAsNumber;
          refresh(false);
        }
      };
      binding.add(new Option('固定值', ''));
      for (const p of fx.parameters ?? []) binding.add(new Option(p.name, p.id));
      binding.value = em.bindings?.[field] ?? '';
      n.disabled = !!binding.value;
      binding.onchange = () => {
        const binds = (em.bindings ??= {});
        if (binding.value) binds[field] = binding.value;
        else delete binds[field];
        draw();
        refresh(false);
      };
      row.append(n, binding);
      groups
        .get(field === 'burst' || field === 'rate' ? 'spawn' : field === 'gravity' ? 'update' : 'initialize')!
        .append(row);
    }
    for(const [i,v] of em.velocity.entries())
      number(groups.get('initialize')!,'初速度 '+'XYZ'[i],v,n=>{em.velocity[i]=n;refresh(false);}).disabled=!!l.velocityParameter;
    const texture=document.createElement('select');
    texture.ariaLabel='粒子贴图';
    texture.add(new Option('柔边圆点',''));
    for(const key of particleMasks)texture.add(new Option(key,'builtin:'+key));
    if(em.texture&&![...texture.options].some(o=>o.value===em.texture))texture.add(new Option(em.texture,em.texture));
    texture.value=em.texture;
    texture.onchange=()=>{em.texture=texture.value;refresh(false);};
    groups.get('render')!.append('粒子贴图 ',texture);
    gradientEditor(groups.get('render')!, em.curve, () => refresh(false));
    for (const [k, name] of [
      ['alpha', '透明度'],
      ['size', '尺寸'],
      ['speed', '速度倍率'],
    ] as const) {
      const curve = em.envelopes?.[k] ?? em.curve.map((c) => ({ x: c.t, y: k === 'speed' ? 1 : c[k] }));
      record(groups.get(k==='speed'?'update':'render')!,name,curve,
        t=>Math.max(0,Math.min(1,((t-l.at)*l.speed+l.trim)/em.life)),()=>{
          (em.envelopes??={})[k]=curve;
          refresh(false);
        });
      curveEditor(
        groups.get(k === 'speed' ? 'update' : 'render')!,
        curve,
        name,
        { x: [0, 1], y: [0, Math.max(k === 'alpha' ? 1 : 2, ...curve.map((v) => v.y))] },
        () => {
          (em.envelopes ??= {})[k] = curve;
          refresh(false);
        },
      );
      const modules = document.createElement('select');
      modules.add(new Option('使用包络曲线', ''));
      for (const m of fx.modules ?? []) modules.add(new Option(m.name, m.id));
      modules.value = em.modules?.[k] ?? '';
      modules.onchange = () => {
        const binds = (em.modules ??= {});
        if (modules.value) binds[k] = modules.value;
        else delete binds[k];
        refresh(false);
      };
      groups.get(k === 'speed' ? 'update' : 'render')!.append(
        modules,
        command('编辑' + name + '节点图', () =>
          moduleEditor(fx, em, k, () => {
            draw();
            refresh(false);
          }),
        ),
      );
    }
  }
  selectLayer.onchange = draw;
  draw();
  const envelopes=document.createElement('details'),heading=document.createElement('summary');heading.textContent='系统参数包络';envelopes.open=true;envelopes.append(heading);timeline.append(envelopes);
  for(const [key,label] of [['gain','整体强度'],['scale','整体缩放']] as const){
    const end=fx.duration+fx.tail,curve=structuredClone(fx.envelopes?.[key]??[{x:0,y:1},{x:end,y:1}]);
    record(envelopes,label,curve,t=>Math.min(t,end),()=>{(fx.envelopes??={})[key]=curve;refresh(false);});
    curveEditor(envelopes,curve,label+' × 时间（秒）',{x:[0,Math.max(end,...curve.map(c=>c.x))],y:[0,Math.max(3,...curve.map(c=>c.y))]},
      ()=>{(fx.envelopes??={})[key]=curve;refresh(false);});
  }
  for(const p of fx.parameters??[]) {
    const edit=command('编辑参数',()=>askValues('修改暴露参数',
      [['名称',p.name],['默认值',String(p.value)],['最小值',String(p.min)],['最大值',String(p.max)],['说明',p.description]],
      ([name,v,lo,hi,description])=>{
        const value=Number(v),min=Number(lo),max=Number(hi);
        if(!name.trim()||![value,min,max].every(Number.isFinite)||min>value||max<value)throw Error('检查名称、范围及默认值');
        Object.assign(p,{name,value,min,max,description});refresh(true);
      }));
    const n=number(params,p.name,p.value,v=>{p.value=v;refresh(false);},p.min);
    n.max=String(p.max);n.title=p.description+' · '+p.min+' – '+p.max;
    params.append(edit);
  }
  params.append(
    command('注册参数', () =>
      askValues(
        '暴露数值参数',
        [
          ['名称', '强度'],
          ['默认值', '1'],
          ['最小值', '0'],
          ['最大值', '10'],
          ['说明', ''],
        ],
        ([name, v, lo, hi, description]) => {
          const value = Number(v),
            min = Number(lo),
            max = Number(hi);
          if (!name.trim() || ![value, min, max].every(Number.isFinite) || min > value || max < value)
            throw Error('检查名称、范围及默认值');
          (fx.parameters ??= []).push({
            id: 'p-' + Date.now().toString(36),
            name,
            value,
            min,
            max,
            description,
          });
          refresh(true);
        },
      ),
    ),
  );
  root.append(
    command('＋ 发射器', () => {
      show('粒子系统');
      fx.layers.push({
        asset: 'particles',
        at: 0,
        duration: fx.duration,
        trim: 0,
        speed: 1,
        emitter: emitter(),
      });
      layersByAsset.set(fx.id, fx.layers.length - 1);
      refresh(true);
    }),
  );
  for (const [type, label] of [
    ['vector', '向量'],
    ['boolean', '布尔'],
    ['color', '颜色'],
  ] as const)
    params.append(
      command('注册' + label, () =>
        askValues(
          '注册' + label + '参数',
          [
            ['显示名称', label],
            ['说明', ''],
          ],
          ([name, description]) => {
            (fx.attributes ??= []).push({
              id: 'p-' + Date.now().toString(36),
              name,
              type,
              description,
              value: type === 'vector' ? [0, 1, 0] : type === 'color' ? '#ffffff' : true,
            });
            refresh(true);
          },
        ),
      ),
    );
  for (const a of fx.attributes ?? []) {
    const row = document.createElement('label');
    row.textContent = a.name;
    row.title = a.description;
    params.append(row);
    if (Array.isArray(a.value)) {
      const v = a.value;
      v.forEach((x, i) => {
        const n = document.createElement('input');
        n.type = 'number';
        n.step = '.1';
        n.value = String(x);
        n.onchange = () => {
          if (Number.isFinite(n.valueAsNumber)) {
            v[i] = n.valueAsNumber;
            refresh(false);
          }
        };
        row.append(n);
      });
    } else {
      const n = document.createElement('input');
      n.type = a.type === 'color' ? 'color' : 'checkbox';
      if (typeof a.value === 'boolean') n.checked = a.value;
      else n.value = a.value;
      n.onchange = () => {
        a.value = a.type === 'color' ? n.value : n.checked;
        refresh(false);
      };
      row.append(n);
    }
  }
}

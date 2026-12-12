import {
  equipmentTemplates,
  removeEquipmentOverride,
  installEquipment,
  ITEM_BASES,
  gradedItem,
  gearIconId,
  type EquipmentTemplate,
  type ItemBase,
} from '../data/items';
import { SLOT_WEIGHT, GRADE_ORDER, type Grade } from '../data/gear/budget';
import { PRIMARY, SECONDARY, ADVANCED, type AttrKey } from '../data/gear/attributes';
import { SETS, SPECIALS,editSet,editSpecial } from '../data/gear/powers';
import { command,dialogPage } from '../timeline/contentBrowser';
import { rollLoot } from '../meta/gear';
import { newProfile } from '../meta/profile';
import { makeRng } from '../core/math';
import { slotLabel, statLabel } from '../ui/format';
import { iconArt,gearIconIds } from '../ui/iconArt';
import {chooseIcon} from '../timeline/iconPicker';
import { askValues } from './workbench';
const sessions=new Map<string,{snapshot:EquipmentTemplate;native?:string;undo:EquipmentTemplate[];redo:EquipmentTemplate[];level:number;upgrade:number;depth:number}>();
export function gearPage(host: HTMLElement, base: ItemBase, changed: () => void, open: (id: string) => void) {
  const t: EquipmentTemplate = structuredClone(
    equipmentTemplates.get(base.id) ?? {
      ...base,
      drop: { source: 'any', minDepth: 1, maxDepth: 50, weight: 1 },
    },
  );
  host.innerHTML =
    '<aside><h2>装备模板</h2></aside><section><h2>属性与掉落</h2></section><aside><h2>试算</h2></aside>';
  const [meta, form, sim] = host.children as unknown as [HTMLElement, HTMLElement, HTMLElement];
  const art=command('',()=>chooseIcon('选择装备图标',gearIconIds,gearIconId(t.id),id=>{
    t.iconAsset=id;commit();art.replaceChildren(iconArt(id,t.icon));
  }));
  art.className='gear-icon-choice';art.ariaLabel=art.title='更换装备图标';art.append(iconArt(gearIconId(t.id),t.icon));meta.append(art);
  const state=sessions.get(t.id)??{snapshot:structuredClone(t),native:equipmentTemplates.has(t.id)?undefined:JSON.stringify(t),undo:[],redo:[],level:20,upgrade:0,depth:6};sessions.set(t.id,state);
  const restore=(back:boolean)=>{
    const from=back?state.undo:state.redo,to=back?state.redo:state.undo,next=from.pop();if(!next)return;
    to.push(state.snapshot);state.snapshot=structuredClone(next);
    if(state.native===JSON.stringify(next))removeEquipmentOverride(next.id);else installEquipment(structuredClone(next));
    changed();gearPage(host,next,changed,open);
  };
  const undo=command('撤销',()=>restore(true)),redo=command('重做',()=>restore(false));undo.id='gearUndo';redo.id='gearRedo';
  undo.disabled=!state.undo.length;redo.disabled=!state.redo.length;meta.append(undo,redo);
  const commit = () => {
    if(JSON.stringify(t)!==JSON.stringify(state.snapshot)){state.undo.push(state.snapshot);if(state.undo.length>60)state.undo.shift();state.redo=[];state.snapshot=structuredClone(t);}
    undo.disabled=!state.undo.length;redo.disabled=!state.redo.length;
    installEquipment(structuredClone(t));
    changed();
    preview();
  };
  // This page is replaced on every history change. Keep JSON edits in the same undo stack.
  meta.addEventListener('dr-gear-json',e=>{
    const {show}=(e as CustomEvent<{show:(draft:EquipmentTemplate,apply:(t:EquipmentTemplate)=>void)=>void}>).detail;
    show(structuredClone(t),next=>{
      for(const key of Object.keys(t))Reflect.deleteProperty(t,key);
      Object.assign(t,next);
      commit();
      gearPage(host,t,changed,open);
    });
  });
  function field(root: HTMLElement, label: string, input: HTMLElement) {
    const row = document.createElement('label');
    row.style.display = 'grid';
    row.textContent = label;
    row.append(input);
    root.append(row);
  }
  function text(label: string, val: string, set: (v: string) => void) {
    const n = document.createElement('input');
    n.value = val;
    n.onchange = () => {
      if (n.value.trim()) {
        set(n.value.trim());
        commit();
      }
    };
    field(meta, label, n);
  }
  function number(
    root: HTMLElement,
    label: string,
    v: number,
    min: number,
    max: number,
    set: (v: number) => void,
  ) {
    const n = document.createElement('input');
    n.type = 'number';
    n.value = String(v);
    n.min = String(min);
    n.max = String(max);
    n.onchange = () => {
      if (n.checkValidity() && Number.isFinite(n.valueAsNumber)) {
        set(n.valueAsNumber);
        if(root===sim)preview();else commit();
      }
    };
    field(root, label, n);
  }
  function select(
    root: HTMLElement,
    label: string,
    items: [string, string][],
    val: string,
    select: (v: string) => void,
  ) {
    const s = document.createElement('select');
    items.forEach(([v, name]) => s.add(new Option(name, v)));
    s.value = val;
    s.onchange = () => {
      select(s.value);
      commit();
    };
    field(root, label, s);
  }
  const attrs = Object.keys({ ...PRIMARY, ...SECONDARY, ...ADVANCED }) as AttrKey[];
  text('名称', t.name, (v) => (t.name = v));
  select(
    meta,
    '部位',
    Object.keys(SLOT_WEIGHT).map((v) => [v, slotLabel(v as ItemBase['slot'])]),
    t.slot,
    (v) => (t.slot = v as ItemBase['slot']),
  );
  select(
    meta,
    '穿戴定位',
    [
      ['', '通用'],
      ['tank', '坦克'],
      ['dps', '输出'],
      ['healer', '治疗'],
    ],
    t.role ?? '',
    (v) => (t.role = (v as ItemBase['role']) || undefined),
  );
  select(
    form,
    '掉落品质',
    [['', '随掉落'], ...GRADE_ORDER.map((v) => [v, v] as [string, string])],
    t.grade ?? '',
    (v) => (t.grade = (v as Grade) || undefined),
  );
  select(
    form,
    '掉落来源',
    [
      ['any', '全部'],
      ['0', '普通'],
      ['2', '精英奖励'],
      ['4', '首领奖励'],
    ],
    t.drop.source,
    (v) => (t.drop.source = v as EquipmentTemplate['drop']['source']),
  );
  number(form, '起始层', t.drop.minDepth, 1, 50, (v) => (t.drop.minDepth = v));
  number(form, '结束层', t.drop.maxDepth, 1, 50, (v) => (t.drop.maxDepth = v));
  number(form, '同部位抽取权重', t.drop.weight, 0, 100000, (v) => (t.drop.weight = v));
  for (let i = 0; i < Math.min(7, (t.lines?.length ?? 0) + 1); i++)
    select(
      form,
      `词条 ${i + 1}`,
      [['', '沿用随机词条'], ...attrs.map((v) => [v, statLabel(v)] as [string, string])],
      t.lines?.[i] ?? '',
      (v) => {
        const lines = (t.lines ??= []);
        if (v) lines[i] = v as AttrKey;
        else lines.splice(i, 1);
        installEquipment(t);
        gearPage(host, t, changed, open);
      },
    );
  select(
    form,
    '绿色套装',
    [['', '按职业匹配'], ...SETS.map((s) => [s.id, s.name] as [string, string])],
    t.setId ?? '',
    (v) => (t.setId = v || undefined),
  );
  select(
    form,
    '特殊效果',
    [['', '按品质抽取'], ...SPECIALS.map((s) => [s.id, s.name] as [string, string])],
    t.specialId ?? '',
    (v) => (t.specialId = v || undefined),
  );
  let level = state.level,upgrade = state.upgrade,depth = state.depth;
  form.append(command('编辑套装奖励',()=>{
    const def=SETS.find(s=>s.id===t.setId);
    if(!def){const d=dialogPage('套装奖励');d.append('请先在绿色套装字段选择一套装备。');return;}
    const s=structuredClone(def),d=dialogPage(s.name+' · 套装奖励');
    const extra=s.bonus2.attune.extra;
    const stat=document.createElement('select');for(const a of attrs)stat.add(new Option(statLabel(a),a));stat.value=extra.attr;stat.onchange=()=>extra.attr=stat.value as AttrKey;field(d,'两件奖励属性',stat);
    const bindNumber=(label:string,v:number,set:(n:number)=>void)=>{const n=document.createElement('input');n.type='number';n.step='any';n.min='0';n.value=String(v);n.onchange=()=>{if(n.checkValidity()&&Number.isFinite(n.valueAsNumber))set(n.valueAsNumber);};field(d,label,n);};
    bindNumber('两件奖励数值',extra.value,n=>extra.value=n);bindNumber('两件协调属性',s.bonus2.attune.attunement,n=>s.bonus2.attune.attunement=n);
    bindNumber('六件触发冷却（秒）',s.bonus6.crown.icd??0,n=>s.bonus6.crown.icd=n);
    const desc=document.createElement('p');desc.textContent=s.text.b4;d.append(desc,command('保存奖励草稿',()=>{editSet(s);changed();d.close();}));
  }),command('编辑触发效果',()=>{
    const def=SPECIALS.find(s=>s.id===t.specialId);
    if(!def){const d=dialogPage('特殊效果');d.append('请先在特殊效果字段选择效果。');return;}
    const v=structuredClone(def);
    askValues(v.name,[['效果名称',v.name],['强度',String(v.magnitude.base)],['冷却（秒）',String(v.icd??0)],['触发概率（0–1）',String(v.trigger?.chance??1)]],([name,mag,icd,chance])=>{
      if(![mag,icd,chance].every(s=>Number.isFinite(Number(s)))||+chance<0||+chance>1||+icd<0)throw Error('参数超出范围');
      v.name=name;v.magnitude.base=+mag;v.icd=+icd;if(v.trigger)v.trigger.chance=+chance;editSpecial(v);changed();
    });
  }));
  const output = document.createElement('output'),
    drops = document.createElement('p');
  const preview = () => {
    Object.assign(state,{level,upgrade,depth});
    const item = gradedItem(
      'preview',
      t,
      t.grade ?? 'blue',
      level,
      (t.lines?.length ? t.lines : ['maxHp' as const]).map((attr) => ({ attr, q: 1 })),
      upgrade,
    );
    output.textContent = item.stats.map((s) => `${statLabel(s.stat)} +${(s.add ?? 0).toFixed(2)}`).join('　');
  };
  number(sim, '物品等级', level, 1, 200, (v) => (level = v));
  number(sim, '强化次数', upgrade, 0, 10, (v) => (upgrade = v));
  number(sim, '试投层数', depth, 1, 50, (v) => (depth = v));
  sim.append(
    output,
    command('试投 100 件', () => {
      const profile = newProfile(),
        rng = makeRng(14339),
        cls = t.role === 'healer' ? 'healer' : t.role === 'dps' ? 'dps' : 'tank';
      const rolled = rollLoot(profile, rng, {
        cls,
        depth,
        count: 100,
        luck: 0,
        guaranteeRare: false,
        sources: Array(100).fill(Number(t.drop.source) || 0),
      });
      drops.textContent = `${rolled.length} 件掉落 · 本模板 ${rolled.filter((v) => v.baseId === t.id).length} 件`;
    }),
    drops,
  );
  meta.append(
    command('克隆装备', () =>
      askValues('克隆装备', [['名称', t.name + ' 副本']], ([name]) => {
        const o = structuredClone(t);
        if(!o.iconAsset && gearIconIds.includes(gearIconId(t.id)))o.iconAsset=gearIconId(t.id);
        o.id = 'gear.' + Date.now().toString(36);
        o.name = name;
        installEquipment(o);
        changed();
        open(o.id);
      }),
    ),
  );
  preview();
}
